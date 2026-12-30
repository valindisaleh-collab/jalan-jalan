// Struktur isian panel admin (/admin). Kolomnya sama dengan tab Destinasi di Google Sheet,
// jadi tempat dari Sanity dan dari Sheet tampil bareng di web.
export const HARGA = ["Gratis", "< Rp 25.000", "Rp 25.000 – 50.000", "Rp 50.000 – 100.000", "Rp 100.000 – 200.000", "Rp 200.000 – 500.000", "> Rp 500.000"];

export const tempat = {
  name: "tempat",
  title: "Destinasi & Kuliner",
  type: "document",
  fields: [
    { name: "nama", title: "Nama tempat", type: "string", validation: (r) => r.required() },
    { name: "negara", title: "Negara", type: "string", description: "Tulis sama persis kayak di Sheet, mis. Singapore, Malaysia", validation: (r) => r.required() },
    { name: "kota", title: "Kota", type: "string" },
    { name: "kategori", title: "Kategori", type: "string", options: { list: ["Kuliner", "Destinasi Wisata"], layout: "radio", direction: "horizontal" }, initialValue: "Kuliner", validation: (r) => r.required() },
    { name: "mustVisit", title: "Wajib didatangi", type: "boolean", initialValue: false },
    { name: "deskripsi", title: "Deskripsi", type: "text", rows: 3 },
    { name: "kisaranHarga", title: "Kisaran harga", type: "string", options: { list: HARGA } },
    { name: "foto", title: "Foto", type: "image", options: { hotspot: true } },
    { name: "linkFoto", title: "Atau link foto", type: "url", description: "Isi ini kalau fotonya dari link (Google Drive juga bisa)", validation: (r) => r.uri({ allowRelative: false, scheme: ["http", "https"] }) },
    { name: "linkMaps", title: "Link Google Maps", type: "url", description: "Kosongkan kalau mau dicarikan otomatis" },
    { name: "videoHighlight", title: "Video highlight negara", type: "url", description: "Cukup diisi di satu tempat per negara (TikTok / IG / YouTube)" },
  ],
  orderings: [{ title: "Terbaru", name: "baru", by: [{ field: "_createdAt", direction: "desc" }] }],
  preview: {
    select: { title: "nama", kota: "kota", negara: "negara", media: "foto", must: "mustVisit" },
    prepare: ({ title, kota, negara, media, must }) => ({ title: (must ? "★ " : "") + (title || "(tanpa nama)"), subtitle: [kota, negara].filter(Boolean).join(", "), media }),
  },
};

export const schemaTypes = [tempat];
