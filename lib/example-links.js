// CONTOH link konten Aldo Jusman, dipakai hanya kalau kolom "Link Konten" di Sheet kosong.
// Begitu kolom Link Konten diisi di Sheet, link dari Sheet yang dipakai.
// Untuk mematikan semua contoh: ubah AKTIF jadi false.
export const AKTIF = true;

const JEPANG = [
  "https://www.tiktok.com/@aldo.jusman/video/7444157066907847991", // kuliner Osaka
  "https://www.tiktok.com/@aldo.jusman/video/7562156784366963975", // Obihiro nikudon
];
const PROFIL = ["https://www.tiktok.com/@aldo.jusman", "https://www.instagram.com/aldojusman/"];

export function exampleLinks(country = "") {
  if (!AKTIF) return "";
  if (/jepang|japan/i.test(country)) return JEPANG.join(" ");
  return PROFIL.join(" ");
}
