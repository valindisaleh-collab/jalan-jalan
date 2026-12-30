// Membuat public/world.svg (peta dasar). Jalankan: node scripts/make-world.mjs
import { writeFileSync } from "fs";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { createRequire } from "module";
const req = createRequire(import.meta.url);
const world = req("world-atlas/countries-110m.json");
const world50 = req("world-atlas/countries-50m.json");
const W = 960;
const base = feature(world, world.objects.countries).features.filter((f) => f.properties.name !== "Antarctica");
// negara kecil dari peta 50m (sama seperti lib/geo.js)
const names = new Set(base.map((f) => f.properties.name));
const extra = feature(world50, world50.objects.countries).features.filter((f) => !names.has(f.properties.name) && f.properties.name !== "Siachen Glacier");
const all = [...base, ...extra];
const projection = geoNaturalEarth1().fitWidth(W - 12, { type: "FeatureCollection", features: base });
{
  const b = geoPath(projection).bounds({ type: "FeatureCollection", features: base });
  const [tx, ty] = projection.translate();
  projection.translate([tx + 6 - b[0][0], ty + 6 - b[0][1]]);
}
const H = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: base })[1][1] + 6);
const path = geoPath(projection).digits(1);
const dot = (f, r = 1.2) => {
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  if (x1 - x0 > 3 || y1 - y0 > 3) return "";
  const cx = +((x0 + x1) / 2).toFixed(1), cy = +((y0 + y1) / 2).toFixed(1);
  return `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
};
const d = all.map((f) => (path(f) || "") + dot(f)).join("");
writeFileSync("public/world.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="#d9d9d9" stroke="#f5f5f5" stroke-width=".6"/></svg>`);
console.log("ok", d.length);
