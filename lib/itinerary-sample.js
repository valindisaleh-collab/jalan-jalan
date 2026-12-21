// Contoh isi tab "Itinerary" (dipakai untuk mode demo dan template Sheet).
export const ITINERARY_HEADER = ["Trip", "Negara", "Kota", "Akses", "Link Beli", "Foto Trip", "Hari", "Judul Hari", "Jam", "Kegiatan", "Deskripsi", "Kategori Biaya", "Hemat", "Standar", "Mewah", "Link", "Link Hemat", "Link Standar", "Link Mewah", "Label Link"];

const J = "Jepang 5 Hari (Tokyo–Kyoto)";
const B = "Labuan Bajo 3 Hari";
const IMG_J = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&q=80";
const IMG_B = "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=900&q=80";

export const ITINERARY_SAMPLE = [
  [J, "Jepang", "Tokyo", "Gratis", "", IMG_J, 1, "Tiba di Tokyo", "", "Tiket pesawat PP Jakarta–Tokyo", "Cari promo di travel fair, biasanya lebih murah 20–30%.", "Transport", "7jt", "9jt", "18jt", "https://www.traveloka.com/id-id/flight", "", "", "", "Cari tiket"],
  [J, "Jepang", "Tokyo", "", "", "", 1, "Tiba di Tokyo", "", "Penginapan Tokyo (2 malam)", "Hemat: hostel kapsul di Asakusa. Standar: hotel bisnis dekat stasiun. Mewah: hotel view Tokyo Tower.", "Penginapan", "900rb", "2,4jt", "7jt", "", "https://www.agoda.com/", "https://www.agoda.com/", "https://www.agoda.com/", "Cek hotel"],
  [J, "Jepang", "Tokyo", "", "", "", 1, "Tiba di Tokyo", "16:00", "Shibuya Crossing & Shibuya Sky", "Datang sebelum sunset biar dapat golden hour.", "Tiket", "350rb", "350rb", "350rb", "", "", "", "", ""],
  [J, "Jepang", "Tokyo", "", "", "", 1, "Tiba di Tokyo", "19:00", "Makan malam Ichiran Shibuya", "", "Makan", "150rb", "250rb", "1,2jt", "", "", "", "", ""],
  [J, "Jepang", "Tokyo", "", "", "", 2, "Tokyo klasik", "08:00", "Senso-ji & Nakamise", "Gratis masuk. Jajan melon pan di Nakamise.", "Makan", "200rb", "350rb", "800rb", "", "", "", "", ""],
  [J, "Jepang", "Tokyo", "", "", "", 2, "Tokyo klasik", "", "Kartu Suica + transport dalam kota", "", "Transport", "250rb", "400rb", "1,5jt", "", "", "", "", ""],
  [J, "Jepang", "Kyoto", "", "", "", 3, "Pindah ke Kyoto", "09:00", "Shinkansen Tokyo–Kyoto", "Duduk di sisi kanan (kursi E) buat lihat Gunung Fuji.", "Transport", "1,6jt", "1,6jt", "2,4jt", "https://www.klook.com/", "", "", "", "Pesan tiket"],
  [J, "Jepang", "Kyoto", "", "", "", 3, "Pindah ke Kyoto", "", "Penginapan Kyoto (2 malam)", "Mewah: coba ryokan dengan onsen pribadi.", "Penginapan", "800rb", "2,2jt", "9jt", "", "https://www.agoda.com/", "https://www.agoda.com/", "https://www.agoda.com/", "Cek hotel"],
  [J, "Jepang", "Kyoto", "", "", "", 4, "Kyoto pagi-pagi", "07:00", "Fushimi Inari Taisha", "Datang jam 7 pagi biar sepi.", "Tiket", "0", "0", "1,5jt", "", "", "", "https://www.klook.com/", "Private tour"],
  [J, "Jepang", "Kyoto", "", "", "", 4, "Kyoto pagi-pagi", "12:00", "Kuliner Nishiki Market", "", "Makan", "250rb", "400rb", "1,5jt", "", "", "", "", ""],
  [J, "Jepang", "Kyoto", "", "", "", 5, "Pulang", "", "Oleh-oleh & ke bandara Kansai", "Haruka Express + ICOCA lebih hemat.", "Lainnya", "500rb", "1jt", "3jt", "", "", "", "", ""],
  [B, "Indonesia", "Labuan Bajo", "Berbayar", "https://example.com", IMG_B, 1, "Tiba & sunset", "", "Tiket pesawat PP Jakarta–Labuan Bajo", "", "Transport", "2,5jt", "3,5jt", "6jt", "https://www.traveloka.com/id-id/flight", "", "", "", "Cari tiket"],
  [B, "Indonesia", "Labuan Bajo", "", "", "", 2, "Sailing Komodo", "", "Open trip / private boat", "", "Tiket", "1,2jt", "3jt", "12jt", "", "", "", "", ""],
  [B, "Indonesia", "Labuan Bajo", "", "", "", 3, "Pulang", "", "Seafood Kampung Ujung", "", "Makan", "150rb", "300rb", "800rb", "", "", "", "", ""],
];

export function sampleRows() {
  const keys = ITINERARY_HEADER.map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
  return ITINERARY_SAMPLE.map((r) => Object.fromEntries(keys.map((k, i) => [k, String(r[i] ?? "")])));
}
