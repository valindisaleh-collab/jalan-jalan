import { unstable_cache } from "next/cache";

const DAY = 60 * 60 * 24;
const UA = { "User-Agent": "jalan-jalan-travel-site/1.0", "Accept-Language": "en" };
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export function parseCoord(...texts) {
  for (const t of texts) {
    const s = decodeURIComponent(String(t || ""));
    const m =
      s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ||
      s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      s.match(/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ||
      s.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (m) {
      const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return [lat, lng];
    }
  }
  return null;
}

// Link pendek Google Maps (maps.app.goo.gl / goo.gl/maps) → ikuti redirect sampai ketemu koordinat
const resolveShortLink = unstable_cache(
  async (url) => {
    let cur = url;
    for (let i = 0; i < 4; i++) {
      const res = await fetch(cur, { redirect: "manual", headers: UA, signal: AbortSignal.timeout(5000) });
      const loc = res.headers.get("location");
      if (!loc) break;
      const c = parseCoord(loc);
      if (c) return { c };
      cur = new URL(loc, cur).toString();
    }
    return { c: null };
  },
  ["maps-short-link-v1"],
  { revalidate: 30 * DAY }
);

// Nama kota/tempat → koordinat (Open-Meteo, cadangan OpenStreetMap)
const geocode = unstable_cache(
  async (place, country, countryEn) => {
    const r = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=10&language=en&format=json`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!r.ok) throw new Error("open-meteo " + r.status);
    const results = (await r.json()).results || [];
    const want = [norm(countryEn), norm(country)].filter(Boolean);
    const hit = want.length
      ? results.find((x) => want.some((w) => norm(x.country).includes(w) || w.includes(norm(x.country))))
      : results[0];
    if (hit) return { c: [hit.latitude, hit.longitude] };

    const q = [place, countryEn || country].filter(Boolean).join(", ");
    const n = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`, {
      headers: UA,
      signal: AbortSignal.timeout(6000),
    });
    if (!n.ok) throw new Error("nominatim " + n.status);
    const j = await n.json();
    return { c: j[0] ? [parseFloat(j[0].lat), parseFloat(j[0].lon)] : null };
  },
  ["geocode-v1"],
  { revalidate: 30 * DAY }
);

const isShort = (u) => /^(https?:\/\/)?(maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(String(u || "").trim());

/** Cari koordinat sebuah kota. places = baris-baris tempat di kota itu. */
export async function locateCity({ city, country, countryEn, places }) {
  // 1. Koordinat langsung (kolom Koordinat / link Maps panjang)
  const direct = places.map((p) => parseCoord(p.coords, p.autoMaps ? "" : p.maps)).filter(Boolean);
  if (direct.length) {
    return [direct.reduce((a, p) => a + p[0], 0) / direct.length, direct.reduce((a, p) => a + p[1], 0) / direct.length];
  }
  // 2. Link Maps pendek
  for (const p of places.filter((p) => isShort(p.maps)).slice(0, 2)) {
    try {
      const { c } = await resolveShortLink(p.maps.trim());
      if (c) return c;
    } catch (e) { console.error("short link", p.maps, e.message); }
  }
  // 3. Nama kota
  if (city && city !== "Lainnya") {
    try {
      const { c } = await geocode(city, country, countryEn || "");
      if (c) return c;
    } catch (e) { console.error("geocode", city, e.message); }
  }
  return null;
}

/** Titik tiap tempat (buat pop-up peta): koordinat langsung, atau ikuti link Maps pendek (di-cache 30 hari). */
export async function locatePlaces(list) {
  return Promise.all(
    list.map(async (d) => {
      let ll = parseCoord(d.coords, d.autoMaps ? "" : d.maps);
      if (!ll && isShort(d.maps)) {
        try { ll = (await resolveShortLink(String(d.maps).trim())).c; } catch { ll = null; }
      }
      return ll ? { ...d, ll } : d;
    })
  );
}
