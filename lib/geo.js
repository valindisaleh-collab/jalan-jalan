import { geoNaturalEarth1, geoPath, geoArea } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import world50 from "world-atlas/countries-50m.json";
import { locateCity } from "./locate";
import { FLAG } from "./flags";

const W = 960;

// Nama negara (Indonesia / singkatan / kota populer) → nama di peta
const ALIAS = {
  jepang: "Japan", japan: "Japan", tokyo: "Japan", osaka: "Japan", kyoto: "Japan",
  "korea selatan": "South Korea", korsel: "South Korea", korea: "South Korea", seoul: "South Korea",
  "korea utara": "North Korea",
  tiongkok: "China", cina: "China", china: "China", beijing: "China", shanghai: "China",
  taiwan: "Taiwan", mongolia: "Mongolia",
  "amerika serikat": "United States of America", amerika: "United States of America", as: "United States of America", usa: "United States of America", "united states": "United States of America",
  inggris: "United Kingdom", uk: "United Kingdom", "united kingdom": "United Kingdom", london: "United Kingdom", skotlandia: "United Kingdom",
  prancis: "France", perancis: "France", france: "France", paris: "France",
  jerman: "Germany", germany: "Germany", italia: "Italy", italy: "Italy", spanyol: "Spain", spain: "Spain",
  belanda: "Netherlands", netherlands: "Netherlands", belgia: "Belgium", belgium: "Belgium",
  swiss: "Switzerland", swis: "Switzerland", switzerland: "Switzerland", austria: "Austria",
  ceko: "Czechia", "republik ceko": "Czechia", czechia: "Czechia", hungaria: "Hungary", polandia: "Poland",
  yunani: "Greece", greece: "Greece", turki: "Turkey", turkey: "Turkey", turkiye: "Turkey",
  portugal: "Portugal", kroasia: "Croatia", slovenia: "Slovenia", norwegia: "Norway", swedia: "Sweden",
  denmark: "Denmark", finlandia: "Finland", islandia: "Iceland", irlandia: "Ireland", rusia: "Russia",
  mesir: "Egypt", maroko: "Morocco", tunisia: "Tunisia", "afrika selatan": "South Africa", kenya: "Kenya", tanzania: "Tanzania",
  "arab saudi": "Saudi Arabia", "saudi arabia": "Saudi Arabia", mekkah: "Saudi Arabia", makkah: "Saudi Arabia", madinah: "Saudi Arabia",
  "uni emirat arab": "United Arab Emirates", uea: "United Arab Emirates", uae: "United Arab Emirates", dubai: "United Arab Emirates", "abu dhabi": "United Arab Emirates",
  qatar: "Qatar", oman: "Oman", yordania: "Jordan", jordan: "Jordan", israel: "Israel", palestina: "Palestine",
  iran: "Iran", irak: "Iraq", uzbekistan: "Uzbekistan", kazakhstan: "Kazakhstan", georgia: "Georgia",
  india: "India", nepal: "Nepal", bhutan: "Bhutan", "sri lanka": "Sri Lanka", bangladesh: "Bangladesh", pakistan: "Pakistan",
  thailand: "Thailand", bangkok: "Thailand", vietnam: "Vietnam", malaysia: "Malaysia", "kuala lumpur": "Malaysia",
  filipina: "Philippines", philippines: "Philippines", kamboja: "Cambodia", cambodia: "Cambodia", laos: "Laos",
  myanmar: "Myanmar", brunei: "Brunei", "timor leste": "Timor-Leste", "timor-leste": "Timor-Leste",
  australia: "Australia", "selandia baru": "New Zealand", "new zealand": "New Zealand",
  kanada: "Canada", canada: "Canada", meksiko: "Mexico", mexico: "Mexico", brasil: "Brazil", brazil: "Brazil",
  argentina: "Argentina", peru: "Peru", chili: "Chile", chile: "Chile", kolombia: "Colombia", kuba: "Cuba",
  indonesia: "Indonesia",
};

// Daerah di Indonesia
const ID_REGIONS = ["bali", "jawa", "java", "sumatera", "sumatra", "kalimantan", "sulawesi", "papua", "maluku", "ntt", "ntb",
  "nusa tenggara", "lombok", "flores", "labuan bajo", "jakarta", "yogyakarta", "jogja", "bandung", "surabaya", "malang",
  "aceh", "medan", "riau", "batam", "bangka", "belitung", "raja ampat", "toba", "bromo", "komodo", "makassar", "manado", "banten", "lampung"];

// Negara kecil yang tidak ada di peta: [lat, lng]
const SMALL = {
  singapura: [1.35, 103.82], singapore: [1.35, 103.82], "hong kong": [22.32, 114.17], hongkong: [22.32, 114.17],
  makau: [22.19, 113.54], macau: [22.19, 113.54], maladewa: [3.2, 73.22], maldives: [3.2, 73.22],
  bahrain: [26.07, 50.55], malta: [35.9, 14.5], monako: [43.74, 7.42], monaco: [43.74, 7.42], vatikan: [41.9, 12.45],
  mauritius: [-20.3, 57.58], seychelles: [-4.68, 55.49], andorra: [42.5, 1.52], liechtenstein: [47.16, 9.55], "san marino": [43.94, 12.46],
};

// Nama sama untuk negara kecil (supaya "Singapura" dan "Singapore" dihitung satu)
const SMALL_NAME = { singapura: "singapore", hongkong: "hong kong", makau: "macao", macau: "macao", maladewa: "maldives", monako: "monaco", vatikan: "vatican" };

const base = feature(world, world.objects.countries).features.filter((f) => f.properties.name !== "Antarctica");
// Negara/pulau kecil (Singapore, Hong Kong, Malta, Maldives, dll.) tidak ada di peta 110m: ambil bentuknya dari peta 50m
const baseNames = new Set(base.map((f) => f.properties.name));
const extra = feature(world50, world50.objects.countries).features.filter((f) => !baseNames.has(f.properties.name) && f.properties.name !== "Siachen Glacier");
const all = [...base, ...extra];
const projection = geoNaturalEarth1().fitWidth(W - 12, { type: "FeatureCollection", features: base });
{
  const b = geoPath(projection).bounds({ type: "FeatureCollection", features: base });
  const [tx, ty] = projection.translate();
  projection.translate([tx + 6 - b[0][0], ty + 6 - b[0][1]]);
}
const H = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: base })[1][1] + 6);
const path = geoPath(projection).digits(1);
export const MAP_SIZE = { W, H };

// Negara yang terlalu kecil untuk kelihatan di peta dunia dapat titik bulat kecil, supaya tetap kelihatan dan bisa diklik
export function shapePath(f, r = 1.2) {
  const d = path(f) || "";
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  if (x1 - x0 > 3 || y1 - y0 > 3) return d;
  const cx = +((x0 + x1) / 2).toFixed(1), cy = +((y0 + y1) / 2).toFixed(1);
  return `${d}M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
}

// Titik tengah dari pulau/daratan terbesar sebuah negara
function mainCentroid(f) {
  const g = f.geometry;
  if (g.type !== "MultiPolygon") return path.centroid(f);
  let best = null, area = -1;
  for (const coords of g.coordinates) {
    const poly = { type: "Polygon", coordinates: coords };
    const a = geoArea(poly);
    if (a > area) { area = a; best = poly; }
  }
  return path.centroid(best);
}
// Poligon-poligon yang dekat dengan daratan utama (untuk kotak zoom negara)
function mainPolygonsNear(f) {
  const polys = f.geometry.coordinates.map((c) => ({ type: "Polygon", coordinates: c }));
  const biggest = polys.reduce((a, p) => (geoArea(p) > geoArea(a) ? p : a));
  const [[bx0, by0], [bx1, by1]] = path.bounds(biggest);
  const pad = Math.max(bx1 - bx0, by1 - by0) * 1.2;
  const keep = polys.filter((p) => {
    const [[x0, y0], [x1, y1]] = path.bounds(p);
    return x1 > bx0 - pad && x0 < bx1 + pad && y1 > by0 - pad && y0 < by1 + pad;
  });
  return { type: "MultiPolygon", coordinates: keep.map((p) => p.coordinates) };
}
const byName = Object.fromEntries(all.map((f) => [f.properties.name, f]));

function resolve(text) {
  const parts = String(text || "").toLowerCase().split(/[,/()-]/).map((s) => s.trim()).filter(Boolean).reverse();
  for (const p of parts) {
    if (ALIAS[p]) return { country: ALIAS[p] };
    if (SMALL[p]) {
      const f = all.find((x) => x.properties.name.toLowerCase() === (SMALL_NAME[p] || p));
      return f ? { country: f.properties.name, small: SMALL[p] } : { small: SMALL[p], label: SMALL_NAME[p] || p };
    }
    if (ID_REGIONS.some((r) => p.includes(r))) return { country: "Indonesia" };
    const direct = all.find((f) => f.properties.name.toLowerCase() === p);
    if (direct) return { country: direct.properties.name };
  }
  for (const p of parts) for (const k of Object.keys(ALIAS)) if (k.length > 3 && p.includes(k)) return { country: ALIAS[k] };
  return null;
}

export function resolveCountry(text) {
  return resolve(text)?.country || "";
}

// Satu pin per kota. Lokasi dicari otomatis (lihat lib/locate.js); kalau gagal pakai titik tengah negara.
export async function buildMap(places) {
  const status = {};
  const labels = {};
  const cities = new Map();
  for (const d of places) {
    const r = resolve(d.country) || resolve(d.city);
    if (r?.country && (d.visited || !status[r.country])) status[r.country] = d.visited ? "visited" : "recommended";
    if (r?.country && !labels[r.country]) labels[r.country] = d.country;
    const key = `${d.country}|${d.city}`;
    if (!cities.has(key)) cities.set(key, { visited: false, recommended: false, country: d.country, city: d.city, r, places: [] });
    const c = cities.get(key);
    c.places.push(d);
    c.visited ||= !!d.visited;
    c.recommended ||= !!d.recommended;
  }
  const located = await Promise.all(
    [...cities.values()].map(async (c) => {
      let ll = null;
      try {
        ll = await locateCity({ city: c.city, country: c.country, countryEn: c.r?.country, places: c.places });
      } catch {}
      let xy = null;
      if (ll) xy = projection([ll[1], ll[0]]);
      else if (c.r?.small) xy = projection([c.r.small[1], c.r.small[0]]);
      else if (c.r?.country && byName[c.r.country]) xy = mainCentroid(byName[c.r.country]);
      return xy && {
        x: +xy[0].toFixed(1), y: +xy[1].toFixed(1),
        type: c.visited ? "visited" : "recommended", visited: c.visited, recommended: c.recommended,
        country: c.country, city: c.city, exact: !!ll,
        n: c.places.length, food: c.places.filter((d) => d.category === "kuliner").length,
      };
    })
  );
  return {
    width: W, height: H,
    countries: Object.entries(status).filter(([n]) => byName[n]).map(([n, s]) => {
      const f = byName[n];
      // kotak zoom: pakai daratan utama supaya wilayah seberang laut (mis. Guyana Prancis) tidak ikut
      const main = f.geometry.type === "MultiPolygon" ? { type: "Feature", geometry: mainPolygonsNear(f) } : f;
      let [[x0, y0], [x1, y1]] = path.bounds(main);
      // negara kecil: kotak zoom minimal supaya tidak zoom terlalu dalam
      const MIN = 24, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (x1 - x0 < MIN) { x0 = cx - MIN / 2; x1 = cx + MIN / 2; }
      if (y1 - y0 < MIN) { y0 = cy - MIN / 2; y1 = cy + MIN / 2; }
      return { d: shapePath(f, 1.4), s, label: labels[n] || n, b: [x0, y0, x1, y1].map((v) => +v.toFixed(1)) };
    }),
    pins: located.filter(Boolean),
    // Hitungan negara langsung dari Sheet (termasuk negara kecil seperti Singapura)
    countryCount: new Set(
      places.filter((d) => d.visited).map((d) => {
        const r = resolve(d.country);
        return r?.country || r?.label || String(d.country || "").trim().toLowerCase();
      }).filter(Boolean)
    ).size,
  };
}

// Semua negara untuk peta audience (/peta-saya). Nama Indonesia diambil dari ALIAS kalau ada.
const ID_NAME = {};
for (const [k, v] of Object.entries(ALIAS)) if (!ID_NAME[v] && k.length > 3) ID_NAME[v] = k.replace(/\b\w/g, (c) => c.toUpperCase());
let _all;
export function allCountries() {
  _all ||= {
    width: W, height: H,
    countries: all
      .map((f) => {
        const main = f.geometry.type === "MultiPolygon" ? { type: "Feature", geometry: mainPolygonsNear(f) } : f;
        const c = path.centroid(main);
        return { id: f.properties.name, name: ID_NAME[f.properties.name] || f.properties.name, iso: FLAG[f.properties.name] || "", d: shapePath(f), c: [Math.round(c[0]), Math.round(c[1])] };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "id")),
  };
  return _all;
}
