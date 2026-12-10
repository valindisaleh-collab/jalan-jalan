import { seed } from "./seed";
import { detectShop, SHOPS } from "./shops";
import { exampleLinks } from "./example-links";

// ID Google Sheet: bagian di antara /d/ dan /edit pada link Sheet.
// Bisa diisi lewat Environment Variable GOOGLE_SHEET_ID di Vercel, atau langsung di sini.
const SHEET_ID = process.env.GOOGLE_SHEET_ID || "";


function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const norm = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

async function readTab(name) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal membaca tab "${name}" (${res.status})`);
  const [header = [], ...rows] = parseCSV(await res.text());
  const keys = header.map(norm);
  return rows
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])))
    .filter((o) => Object.values(o).some(Boolean));
}

// Link Google Drive → link gambar langsung
export function img(u = "") {
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]+)/);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}` : u;
}

const isMaps = (u) => /(maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.google\.)/i.test(u || "");

function pick(o, ...keys) {
  for (const k of keys) if (o[k]) return o[k];
  return "";
}

// Jenis: "Sudah", "Rekomendasi", atau "Sudah + Rekomendasi" (kolom Trending = Ya juga dihitung rekomendasi)
function flags(jenis, trending) {
  const j = String(jenis || "");
  const recommended = /rekom|trend/i.test(j) || /^(ya|y|yes|true|✓|✔|v|x|1)$/i.test(String(trending || "").trim());
  const visited = /sudah|pernah|visited|dikunjungi/i.test(j) || (!/rekom|trend/i.test(j));
  return { visited, recommended, type: visited ? "visited" : "recommended" };
}

function rating(v) {
  if (!v) return 0;
  const stars = (v.match(/★|⭐/g) || []).length;
  const n = stars || parseFloat(String(v).replace(",", ".")) || 0;
  return Math.max(0, Math.min(5, Math.round(n * 10) / 10));
}

export async function getData() {
  if (!SHEET_ID) return { ...seed, demo: true };
  try {
    const [profRows, destRows, prodRows] = await Promise.all([
      readTab("Profil"), readTab("Destinasi"), readTab("Produk"),
    ]);

    const p = {};
    for (const r of profRows) {
      const vals = Object.values(r);
      if (vals[0]) p[norm(vals[0])] = vals[1] || "";
    }
    const profile = {
      name: pick(p, "nama", "name") || "Nama Kamu",
      handle: pick(p, "username", "handle"),
      bio: pick(p, "bio"),
      location: pick(p, "lokasi", "domisili"),
      avatar: img(pick(p, "foto_profil", "avatar")),
      cover: img(pick(p, "foto_sampul", "cover")),
      instagram: pick(p, "instagram"),
      tiktok: pick(p, "tiktok"),
      youtube: pick(p, "youtube"),
      email: pick(p, "email"),
      ratingBy: pick(p, "rating_by", "nama_rating") || "Aldo",
    };

    const destinations = destRows
      .filter((d) => pick(d, "nama", "nama_tempat"))
      .map((d, i) => {
        const loc = pick(d, "lokasi");
        const parts = loc.split(",").map((x) => x.trim()).filter(Boolean);
        const kat = pick(d, "kategori", "tipe_tempat");
        return {
          id: "d" + i,
          ...flags(pick(d, "jenis", "tipe", "status"), pick(d, "trending", "rekomendasi")),
          country: pick(d, "negara", "country") || parts[parts.length - 1] || "Lainnya",
          city: pick(d, "kota", "city") || (parts.length > 1 ? parts[0] : pick(d, "nama", "nama_tempat")),
          category: /kuliner|makan|food|resto|cafe|kafe|kopi/i.test(kat) ? "kuliner" : "wisata",
          name: pick(d, "nama", "nama_tempat"),
          description: pick(d, "deskripsi", "penjelasan", "cerita", "cerita_tips"),
          maps: pick(d, "link_maps", "maps", "google_maps") || (isMaps(pick(d, "link")) ? pick(d, "link") : ""),
          link: pick(d, "link_konten") || (isMaps(pick(d, "link")) ? "" : pick(d, "link")),
          image: img(pick(d, "foto", "link_foto")),
          date: pick(d, "bulan", "tanggal", "waktu"),
          rating: rating(pick(d, "rating", "rating_by_aldo")),
          coords: pick(d, "koordinat", "coordinates", "lat_lng"),
          order: i,
        };
      })
      .map((d) => ({
        ...d,
        // Link Maps otomatis kalau kolom Link Maps kosong
        maps: d.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([d.name, d.city, d.country].filter(Boolean).join(", "))}`,
        autoMaps: !d.maps,
        link: d.link || exampleLinks(d.country),
      }));

    const products = prodRows
      .filter((r) => pick(r, "link_affiliate", "link") && pick(r, "nama", "nama_produk"))
      .map((r, i) => {
        const url = pick(r, "link_affiliate", "link");
        const shop = pick(r, "toko");
        return {
          id: "p" + i,
          title: pick(r, "nama", "nama_produk"),
          url,
          image: img(pick(r, "foto", "link_foto", "gambar")),
          price: pick(r, "harga"),
          shop: SHOPS.find((s) => s.toLowerCase() === shop.toLowerCase()) || detectShop(url),
          category: pick(r, "kategori"),
          note: pick(r, "catatan"),
          order: i,
        };
      });

    return { profile, destinations, products };
  } catch (e) {
    console.error(e);
    return { ...seed, error: "Data Google Sheet tidak bisa dibaca. Pastikan Sheet dibagikan: 'Siapa saja yang memiliki link' → Viewer." };
  }
}
