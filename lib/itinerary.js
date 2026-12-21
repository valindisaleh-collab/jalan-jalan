// Itinerary + budget: satu baris di tab "Itinerary" = satu kegiatan/pengeluaran dalam satu hari.
export const TIERS = [
  { key: "hemat", label: "Hemat", icon: "🎒", desc: "Hostel, transport umum, jajan lokal" },
  { key: "standar", label: "Standar", icon: "🧳", desc: "Hotel bintang 3, sesekali taksi" },
  { key: "mewah", label: "Mewah", icon: "💎", desc: "Hotel bagus, fine dining, private tour" },
];

export const COST_CATS = [
  { key: "penginapan", label: "Penginapan", icon: "🏨", color: "#0f766e", re: /inap|hotel|hostel|stay|airbnb|villa|ryokan/i },
  { key: "transport", label: "Transport", icon: "🚆", color: "#2563eb", re: /transp|kereta|pesawat|tiket pesawat|bus|taksi|taxi|grab|mrt|pass|sewa/i },
  { key: "makan", label: "Makan", icon: "🍜", color: "#f2704e", re: /makan|kuliner|food|resto|jajan|minum/i },
  { key: "tiket", label: "Tiket & Aktivitas", icon: "🎟️", color: "#9333ea", re: /tiket|aktiv|wisata|tour|masuk|atraksi/i },
  { key: "lainnya", label: "Lainnya", icon: "🛍️", color: "#6b7a80", re: /./ },
];

export const costCat = (v) => (COST_CATS.find((c) => c.re.test(String(v || ""))) || COST_CATS[4]).key;

// "Rp1.500.000", "1500000", "1,5jt", "150rb", "150k" → angka rupiah
export function money(v) {
  let s = String(v || "").toLowerCase().replace(/rp|idr|\s/g, "");
  if (!s || s === "-") return 0;
  const mult = /(jt|juta)$/.test(s) ? 1e6 : /(rb|ribu|k)$/.test(s) ? 1e3 : 1;
  s = s.replace(/(jt|juta|rb|ribu|k)$/, "");
  if (mult > 1) s = s.replace(",", ".");
  else s = s.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * mult) : 0;
}

export const rupiah = (n) => "Rp" + Math.round(n || 0).toLocaleString("id-ID");

export const slugify = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// rows: objek dengan key sudah dinormalisasi (trip, negara, hari, ...)
export function buildTrips(rows, { pick, img }) {
  const trips = new Map();
  rows.forEach((r, i) => {
    const title = pick(r, "trip", "nama_trip", "judul_trip") || [pick(r, "negara"), "Itinerary"].filter(Boolean).join(" ");
    const activity = pick(r, "kegiatan", "aktivitas", "nama");
    if (!title || !activity) return;
    const slug = slugify(title);
    if (!trips.has(slug)) trips.set(slug, { slug, title, country: "", city: "", image: "", free: true, buyLink: "", note: "", items: [], order: trips.size });
    const t = trips.get(slug);
    t.country ||= pick(r, "negara");
    t.city ||= pick(r, "kota");
    t.image ||= img(pick(r, "foto_trip", "foto"));
    t.note ||= pick(r, "catatan_trip");
    const akses = pick(r, "akses", "gratis");
    if (akses) t.free = !/bayar|premium|paid|tidak|no|^0$/i.test(akses);
    t.buyLink ||= pick(r, "link_beli", "link_lengkap");
    const cost = {}, links = {};
    const generic = pick(r, "link_affiliate", "link");
    for (const tier of ["hemat", "standar", "mewah"]) {
      cost[tier] = money(pick(r, tier, `biaya_${tier}`));
      links[tier] = pick(r, `link_${tier}`) || generic;
    }
    const kat = pick(r, "kategori_biaya", "kategori");
    t.items.push({
      id: "i" + i,
      day: parseInt(pick(r, "hari"), 10) || 1,
      dayTitle: pick(r, "judul_hari", "tema_hari"),
      time: pick(r, "jam", "waktu"),
      activity,
      description: pick(r, "deskripsi", "detail", "catatan"),
      category: costCat(kat),
      categoryText: kat,
      cost,
      links,
      linkLabel: pick(r, "label_link", "nama_link"),
      maps: pick(r, "link_maps", "maps"),
    });
  });
  return [...trips.values()].map((t) => {
    const days = [...new Set(t.items.map((x) => x.day))].sort((a, b) => a - b);
    return { ...t, days: days.length, totals: totals(t.items) };
  });
}

export function totals(items) {
  const out = {};
  for (const tier of ["hemat", "standar", "mewah"]) {
    const byCat = Object.fromEntries(COST_CATS.map((c) => [c.key, 0]));
    for (const x of items) byCat[x.category] += x.cost[tier] || 0;
    out[tier] = { total: Object.values(byCat).reduce((a, b) => a + b, 0), byCat };
  }
  return out;
}
