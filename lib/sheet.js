import { readSanityPlaces, validProjectId } from "./cms";
import { seed } from "./seed";
import { detectShop, SHOPS } from "./shops";
import { buildTrips } from "./itinerary";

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

async function readTab(name, expect) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal membaca tab "${name}" (${res.status})`);
  const [header = [], ...rows] = parseCSV(await res.text());
  const keys = header.map(norm);
  // Kalau tab tidak ada, Google mengirim tab pertama (Profil). Cek judul kolom supaya tidak salah baca.
  if (expect && !expect.some((k) => keys.includes(k))) return [];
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

// Semua tempat di tab Destinasi sudah dikurasi Aldo, jadi semuanya tampil.
// Kolom "Must Visit" (dulu "Pilihan Aldo") dicentang = tempat wajib didatangi.
function flags(must) {
  const recommended = /^(ya|y|yes|true|✓|✔|v|x|1)$/i.test(String(must || "").trim());
  return { visited: true, recommended, type: "visited" };
}

// Kisaran harga kuliner dalam rupiah. "25000-50000" jadi "Rp 25.000 – 50.000"; teks lain dibiarkan apa adanya.
function priceRange(v) {
  let s = String(v || "").trim();
  if (!s) return "";
  s = s.replace(/\d{4,}/g, (n) => Number(n).toLocaleString("id-ID")).replace(/\s*[-–]\s*/g, " – ");
  if (/^\d/.test(s)) s = "Rp " + s;
  return s;
}

// Status halaman dari tab Profil: Tampil / Coming soon / Sembunyi
function sectionStatus(v) {
  const s = String(v || "").trim().toLowerCase();
  if (/coming|soon|segera/.test(s)) return "soon";
  if (/sembunyi|hide|hidden|tidak|off|mati/.test(s)) return "hidden";
  return "show";
}

function rating(v) {
  if (!v) return 0;
  const stars = (v.match(/★|⭐/g) || []).length;
  const n = stars || parseFloat(String(v).replace(",", ".")) || 0;
  return Math.max(0, Math.min(5, Math.round(n * 10) / 10));
}

// Tab tambahan (Event, Edukasi): kalau belum dibuat / gagal dibaca, website tetap jalan.
const optionalTab = (name, expect) => readTab(name, expect).catch((e) => { console.error(e); return []; });

const BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
const pad = (n) => String(n).padStart(2, "0");
// Tanggal dari Sheet → "YYYY-MM-DD". Bisa 2027-01-15, 15/01/2027 (hari/bulan/tahun), atau 15 Januari 2027.
export function parseDate(v) {
  const s = String(v || "").trim();
  let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/))) {
    // Sheet berformat Amerika (bulan/hari) kalau angka kedua > 12
    const [d, mo] = Number(m[2]) > 12 ? [m[2], m[1]] : [m[1], m[2]];
    return `${m[3]}-${pad(mo)}-${pad(d)}`;
  }
  if ((m = s.match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})/i)) && BULAN[m[2].slice(0, 3).toLowerCase()])
    return `${m[3]}-${pad(BULAN[m[2].slice(0, 3).toLowerCase()])}-${pad(m[1])}`;
  return "";
}

export async function getData({ withSecrets = false } = {}) {
  if (!SHEET_ID) return { ...seed, demo: true };
  try {
    const [profRows, destRows, prodRows, eventRows, eduRows, itinRows, tipRows, poolRows] = await Promise.all([
      readTab("Profil"), readTab("Destinasi"), readTab("Produk"),
      optionalTab("Event", ["tanggal_mulai", "tanggal"]), optionalTab("Edukasi", ["judul"]),
      optionalTab("Itinerary", ["kegiatan", "aktivitas"]),
      optionalTab("Tips", ["tips", "tip"]),
      optionalTab("Open Trip", ["kuota", "link_gabung"]),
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
      bioEn: pick(p, "bio_en", "bio_english"),
      location: pick(p, "lokasi", "domisili"),
      avatar: img(pick(p, "foto_profil", "avatar")),
      cover: img(pick(p, "foto_sampul", "cover")),
      instagram: pick(p, "instagram"),
      tiktok: pick(p, "tiktok"),
      youtube: pick(p, "youtube"),
      email: pick(p, "email"),
      ratingBy: pick(p, "rating_by", "nama_rating") || "Aldo",
      formTips: pick(p, "form_tips", "link_form_tips"),
      formTrip: pick(p, "form_open_trip", "form_trip", "link_form_trip"),
      gaId: (pick(p, "google_analytics", "ga_id", "measurement_id").match(/G-[A-Z0-9]+/i) || [""])[0].toUpperCase(),
      bonusTitle: pick(p, "bonus_judul", "judul_bonus"),
      bonusDesc: pick(p, "bonus_deskripsi", "deskripsi_bonus"),
      bonusLink: pick(p, "link_bonus", "bonus_link"),
      bonusImage: img(pick(p, "foto_bonus", "bonus_foto")),
      siteName: pick(p, "nama_website", "judul_website"),
      heroTitle: pick(p, "hero_judul", "judul_sampul"),
      heroTitleEn: pick(p, "hero_judul_en"),
      heroText: pick(p, "hero_teks", "teks_sampul"),
      heroTextEn: pick(p, "hero_teks_en"),
      heroVideo: pick(p, "video_sampul", "hero_video"),
      why: pick(p, "alasan_website", "kenapa_website"),
      whyEn: pick(p, "alasan_website_en"),
      about: pick(p, "tentang", "tentang_aldo"),
      aboutEn: pick(p, "tentang_en"),
      partner: pick(p, "partnership", "teks_partnership"),
      partnerEn: pick(p, "partnership_en"),
      partnerEmail: pick(p, "email_partnership"),
      sanityProjectId: validProjectId(pick(p, "sanity_project_id", "sanity_project")),
      // Halaman yang bisa ditahan dulu: datanya tetap di Sheet, cuma tidak ditampilkan
      sections: {
        itinerary: sectionStatus(pick(p, "status_itinerary")),
        pool: sectionStatus(pick(p, "status_open_trip", "status_trip_bareng")),
        edu: sectionStatus(pick(p, "status_edukasi", "status_belajar_konten")),
        events: sectionStatus(pick(p, "status_event", "status_travel_fair")),
      },
    };

    // Tempat dari panel admin Sanity ikut digabung, dibentuk seperti baris Sheet
    const cmsRows = (await readSanityPlaces(profile.sanityProjectId)).map((d) => ({
      must_visit: d.mustVisit ? "ya" : "",
      negara: d.negara || "", kota: d.kota || "", kategori: d.kategori || "", nama: d.nama || "",
      deskripsi: d.deskripsi || "", link_maps: d.linkMaps || "", video_highlight: d.videoHighlight || "",
      kisaran_harga: d.kisaranHarga === "Gratis" ? "Gratis" : (d.kisaranHarga || ""),
      foto: d.fotoUrl ? `${d.fotoUrl}?w=1200&auto=format` : (d.linkFoto || ""),
    }));
    const destinations = [...destRows, ...cmsRows]
      .filter((d) => pick(d, "nama", "nama_tempat"))
      .map((d, i) => {
        const loc = pick(d, "lokasi");
        const parts = loc.split(",").map((x) => x.trim()).filter(Boolean);
        const kat = pick(d, "kategori", "tipe_tempat");
        return {
          id: "d" + i,
          ...flags(pick(d, "must_visit", "pilihan_aldo", "approved", "rekomendasi", "trending")),
          country: pick(d, "negara", "country") || parts[parts.length - 1] || "Lainnya",
          city: pick(d, "kota", "city") || (parts.length > 1 ? parts[0] : pick(d, "nama", "nama_tempat")),
          category: /kuliner|makan|food|resto|cafe|kafe|kopi/i.test(kat) ? "kuliner" : "wisata",
          name: pick(d, "nama", "nama_tempat"),
          description: pick(d, "deskripsi", "penjelasan", "cerita", "cerita_tips"),
          maps: pick(d, "link_maps", "maps", "google_maps") || (isMaps(pick(d, "link")) ? pick(d, "link") : ""),
          // Video highlight trip per negara (cukup diisi di satu baris per negara)
          link: pick(d, "video_highlight", "video_highlight_negara", "link_video", "link_konten") || (isMaps(pick(d, "link")) ? "" : pick(d, "link")),
          price: priceRange(pick(d, "kisaran_harga", "harga", "range_harga")),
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

    const events = eventRows
      .filter((r) => pick(r, "nama", "nama_event"))
      .map((r, i) => {
        const start = parseDate(pick(r, "tanggal_mulai", "tanggal"));
        return {
          id: "e" + i,
          name: pick(r, "nama", "nama_event"),
          start,
          end: parseDate(pick(r, "tanggal_selesai")) || start,
          dateText: start ? "" : pick(r, "tanggal_mulai", "tanggal"),
          city: pick(r, "kota"),
          venue: pick(r, "tempat", "lokasi", "venue"),
          description: pick(r, "deskripsi", "catatan"),
          link: pick(r, "link", "link_info"),
          maps: pick(r, "link_maps", "maps", "google_maps"),
          image: img(pick(r, "foto", "poster")),
        };
      })
      .sort((a, b) => (a.start || "9999").localeCompare(b.start || "9999"));

    const edu = eduRows
      .filter((r) => pick(r, "judul"))
      .map((r, i) => ({
        id: "k" + i,
        title: pick(r, "judul"),
        category: pick(r, "kategori") || "Lainnya",
        description: pick(r, "deskripsi", "isi", "tips"),
        image: img(pick(r, "foto", "gambar")),
        link: pick(r, "link_konten", "link_video", "link"),
        download: pick(r, "link_download", "download", "link_preset"),
        price: pick(r, "harga"),
      }));

    const trips = buildTrips(itinRows, { pick, img });

    // Tips dari audience, dikelompokkan per region (Jepang, Korea, Eropa, ...)
    const tips = tipRows
      .filter((r) => pick(r, "tips", "tip", "isi"))
      .map((r, i) => ({
        id: "t" + i,
        region: pick(r, "region", "negara") || "Umum",
        country: pick(r, "negara"),
        category: pick(r, "kategori") || "Lainnya",
        text: pick(r, "tips", "tip", "isi"),
        from: pick(r, "dari", "nama", "pengirim"),
        link: pick(r, "link"),
        show: !/^(tidak|no|hide|sembunyi|0|false)$/i.test(pick(r, "tampil", "tampilkan")),
      }))
      .filter((t) => t.show);

    // Open trip bareng strangers
    const pool = poolRows
      .filter((r) => pick(r, "judul", "nama", "trip"))
      .map((r, i) => {
        const start = parseDate(pick(r, "tanggal_mulai", "tanggal"));
        return {
          id: "o" + i,
          title: pick(r, "judul", "nama", "trip"),
          destination: pick(r, "tujuan", "destinasi", "negara"),
          start,
          end: parseDate(pick(r, "tanggal_selesai")) || start,
          dateText: start ? "" : pick(r, "tanggal_mulai", "tanggal"),
          quota: parseInt(pick(r, "kuota"), 10) || 0,
          joined: parseInt(pick(r, "terisi", "peserta"), 10) || 0,
          price: pick(r, "biaya", "harga", "estimasi_biaya"),
          host: pick(r, "host", "penyelenggara"),
          description: pick(r, "deskripsi", "catatan"),
          link: pick(r, "link_gabung", "link", "link_daftar"),
          image: img(pick(r, "foto")),
          status: pick(r, "status"),
        };
      })
      .sort((a, b) => (a.start || "9999").localeCompare(b.start || "9999"));

    // Alamat webhook form tidak dimasukkan ke profile supaya tidak ikut terkirim ke browser pengunjung
    const formWebhook = pick(p, "form_webhook", "link_form_webhook");
    const joinReady = !!(process.env.SHEET_WEBHOOK_URL || /^https:\/\/script\.google\.com\//.test(formWebhook) || (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY));
    const previewCode = pick(p, "kode_preview");
    return { profile, destinations, products, events, edu, trips, tips, pool, joinReady, ...(withSecrets ? { formWebhook, previewCode } : {}) };
  } catch (e) {
    console.error(e);
    return { ...seed, error: "Data Google Sheet tidak bisa dibaca. Pastikan Sheet dibagikan: 'Siapa saja yang memiliki link' → Viewer." };
  }
}
