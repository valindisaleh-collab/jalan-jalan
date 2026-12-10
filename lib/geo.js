import { geoNaturalEarth1, geoPath, geoArea } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";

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

const all = feature(world, world.objects.countries).features.filter((f) => f.properties.name !== "Antarctica");
const projection = geoNaturalEarth1().fitWidth(W - 12, { type: "FeatureCollection", features: all });
{
  const b = geoPath(projection).bounds({ type: "FeatureCollection", features: all });
  const [tx, ty] = projection.translate();
  projection.translate([tx + 6 - b[0][0], ty + 6 - b[0][1]]);
}
const H = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: all })[1][1] + 6);
const path = geoPath(projection).digits(1);
export const MAP_SIZE = { W, H };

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
const byName = Object.fromEntries(all.map((f) => [f.properties.name, f]));

function resolve(text) {
  const parts = String(text || "").toLowerCase().split(/[,/()-]/).map((s) => s.trim()).filter(Boolean).reverse();
  for (const p of parts) {
    if (ALIAS[p]) return { country: ALIAS[p] };
    if (SMALL[p]) return { small: SMALL[p], label: p };
    if (ID_REGIONS.some((r) => p.includes(r))) return { country: "Indonesia" };
    const direct = all.find((f) => f.properties.name.toLowerCase() === p);
    if (direct) return { country: direct.properties.name };
  }
  for (const p of parts) for (const k of Object.keys(ALIAS)) if (k.length > 3 && p.includes(k)) return { country: ALIAS[k] };
  return null;
}

function parseCoord(...texts) {
  for (const t of texts) {
    const s = String(t || "");
    const m =
      s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ||
      s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      s.match(/[?&](?:q|ll|query|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/) ||
      s.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (m) return [parseFloat(m[1]), parseFloat(m[2])];
  }
  return null;
}

export function resolveCountry(text) {
  return resolve(text)?.country || "";
}

// Satu pin per kota. Koordinat diambil dari kolom Koordinat / link Google Maps, kalau tidak ada pakai titik tengah negara.
export function buildMap(places) {
  const status = {};
  const cities = new Map();
  for (const d of places) {
    const r = resolve(d.country) || resolve(d.city);
    if (r?.country && (d.type === "visited" || !status[r.country])) status[r.country] = d.type;
    const key = `${d.type}|${d.country}|${d.city}`;
    if (!cities.has(key)) cities.set(key, { type: d.type, country: d.country, city: d.city, r, pts: [] });
    const c = parseCoord(d.coords, d.maps);
    if (c) cities.get(key).pts.push(c);
  }
  const pins = [];
  for (const c of cities.values()) {
    let xy = null;
    if (c.pts.length) {
      const lat = c.pts.reduce((a, p) => a + p[0], 0) / c.pts.length;
      const lng = c.pts.reduce((a, p) => a + p[1], 0) / c.pts.length;
      xy = projection([lng, lat]);
    } else if (c.r?.small) xy = projection([c.r.small[1], c.r.small[0]]);
    else if (c.r?.country && byName[c.r.country]) xy = mainCentroid(byName[c.r.country]);
    if (!xy) continue;
    pins.push({ x: +xy[0].toFixed(1), y: +xy[1].toFixed(1), type: c.type, country: c.country, city: c.city });
  }
  return {
    width: W, height: H,
    countries: Object.entries(status).filter(([n]) => byName[n]).map(([n, s]) => ({ d: path(byName[n]), s })),
    pins,
    countryCount: Object.values(status).filter((s) => s === "visited").length,
  };
}
