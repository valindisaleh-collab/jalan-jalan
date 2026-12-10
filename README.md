# Website Travel Creator + Link Affiliate

Semua isi website diambil dari **Google Sheet**: profil, destinasi yang sudah dikunjungi, rekomendasi destinasi, dan produk affiliate. Website mengambil ulang data dari Sheet langsung setiap kali halaman dibuka.

## Setup Google Sheet
1. Upload `template/template-google-sheet.xlsx` ke Google Drive, buka dengan Google Sheets, lalu **File → Simpan sebagai Google Spreadsheet**.
2. Klik **Bagikan** → Akses umum: **Siapa saja yang memiliki link** → **Viewer**.
3. Salin ID Sheet (bagian di antara `/d/` dan `/edit` pada link).
4. Di Vercel: **Settings → Environment Variables** → `GOOGLE_SHEET_ID` = ID tadi → Redeploy.

## Isi Sheet
- **Profil**: kolom kiri jangan diubah, isi kolom kanan.
- **Destinasi**: satu baris = satu tempat. Kolom: `Jenis` (Sudah/Rekomendasi), `Negara`, `Kota`, `Kategori` (Wisata/Kuliner), `Nama`, `Deskripsi`, `Link Maps`, `Rating` (1–5, boleh 4.5), `Foto`, `Link Konten`. Website mengelompokkan otomatis: Negara → Kota → Wisata/Kuliner. Pin di peta diambil dari koordinat di link Google Maps (kalau ada), kalau tidak pakai titik tengah negara.
- **Profil** `rating_by`: nama yang tampil di "Rating by …" (default Aldo).
- **Produk**: `Nama` dan `Link Affiliate` wajib. `Toko` boleh kosong (dideteksi dari link).
- Foto bisa berupa link gambar biasa atau link Google Drive (file harus dibagikan "Siapa saja yang memiliki link").
- Nama tab (Profil, Destinasi, Produk) dan judul kolom jangan diganti.

## Jalankan lokal
```bash
npm install
GOOGLE_SHEET_ID=xxxx npm run dev
```
