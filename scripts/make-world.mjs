// Membuat public/world.svg (peta dasar). Jalankan: node scripts/make-world.mjs
import { writeFileSync } from "fs";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { createRequire } from "module";
const world = createRequire(import.meta.url)("world-atlas/countries-110m.json");
const W = 960;
const all = feature(world, world.objects.countries).features.filter((f) => f.properties.name !== "Antarctica");
const projection = geoNaturalEarth1().fitWidth(W - 12, { type: "FeatureCollection", features: all });
{
  const b = geoPath(projection).bounds({ type: "FeatureCollection", features: all });
  const [tx, ty] = projection.translate();
  projection.translate([tx + 6 - b[0][0], ty + 6 - b[0][1]]);
}
const H = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: all })[1][1] + 6);
const path = geoPath(projection).digits(1);
const d = all.map((f) => path(f)).join("");
writeFileSync("public/world.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="#dcd3c4" stroke="#eaf3f3" stroke-width=".6"/></svg>`);
console.log("ok", d.length);
