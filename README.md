# Website Travel Creator + Link Affiliate

Semua isi website diambil dari **Google Sheet**: profil, destinasi yang sudah dikunjungi, rekomendasi destinasi, dan produk affiliate. Website mengambil ulang data dari Sheet langsung setiap kali halaman dibuka.

## Setup Google Sheet
1. Upload `template/template-google-sheet.xlsx` ke Google Drive, buka dengan Google Sheets, lalu **File → Simpan sebagai Google Spreadsheet**.
2. Klik **Bagikan** → Akses umum: **Siapa saja yang memiliki link** → **Viewer**.
3. Salin ID Sheet (bagian di antara `/d/` dan `/edit` pada link).
4. Di Vercel: **Settings → Environment Variables** → `GOOGLE_SHEET_ID` = ID tadi → Redeploy.

## Isi Sheet
- **Profil**: kolom kiri jangan diubah, isi kolom kanan.
- **Destinasi**: satu baris = satu tempat. Kolom: `Jenis` (`Sudah` / `Rekomendasi` / `Sudah + Rekomendasi` — tab Rekomendasi hanya menampilkan yang ditandai Rekomendasi = lagi trending), `Negara`, `Kota`, `Kategori` (Wisata/Kuliner), `Nama`, `Deskripsi`, `Link Maps`, `Rating` (1–5, boleh 4.5), `Foto`, `Link Konten` (boleh lebih dari satu link, pisahkan dengan spasi). Website mengelompokkan otomatis: Negara → Kota → Wisata/Kuliner. Pin di peta dicari otomatis: dari kolom Koordinat / link Google Maps (panjang atau pendek), kalau tidak ada dari nama kota (Open-Meteo / OpenStreetMap, di-cache 30 hari). Kalau `Link Maps` kosong, link pencarian Google Maps dibuat otomatis dari nama tempat + kota + negara. Hitungan Negara/Kota/Produk dihitung langsung dari Sheet.
- **Profil** `rating_by`: nama yang tampil di "Rating by …" (default Aldo).
- **Produk**: `Nama` dan `Link Affiliate` wajib. `Toko` boleh kosong (dideteksi dari link).
- Foto bisa berupa link gambar biasa atau link Google Drive (file harus dibagikan "Siapa saja yang memiliki link").
- **Event** (opsional, info Travel Fair): `Nama`, `Tanggal Mulai`, `Tanggal Selesai`, `Kota`, `Tempat`, `Deskripsi`, `Link`, `Foto`. Tanggal boleh `2027-03-12`, `12/03/2027`, atau `12 Mar 2027`. Event yang sudah lewat otomatis pindah ke "event yang sudah lewat".
- **Edukasi** (opsional): `Judul`, `Kategori` (misal Settingan Kamera / Gaya Foto / Preset), `Deskripsi`, `Foto`, `Link Konten`, `Link Download` (preset), `Harga`.
- **Itinerary** (opsional): satu baris = satu kegiatan. `Trip`, `Negara`, `Kota`, `Akses` (Gratis/Berbayar), `Link Beli`, `Foto Trip`, `Hari`, `Judul Hari`, `Jam`, `Kegiatan`, `Deskripsi`, `Kategori Biaya` (Penginapan/Transport/Makan/Tiket/Lainnya), `Hemat`, `Standar`, `Mewah` (biaya per orang, boleh `1,5jt` / `150rb`), `Link`, `Link Hemat`, `Link Standar`, `Link Mewah`, `Label Link`. Halaman /itinerary menghitung total per versi, alokasi budget pengunjung, dan tombol Download PDF (lewat print browser).
- **Tips** (opsional): `Region`, `Negara`, `Kategori`, `Tips`, `Dari`, `Link`, `Tampil` (Ya/Tidak). Halaman /tips mengelompokkan per region lalu kategori. Link Google Form untuk kirim tips: baris `form_tips` di tab Profil.
- **Open Trip** (opsional): `Judul`, `Tujuan`, `Tanggal Mulai`, `Tanggal Selesai`, `Kuota`, `Terisi`, `Biaya`, `Host`, `Deskripsi`, `Link Gabung`, `Foto`, `Status` (Buka/Penuh/Tutup). Halaman /trip-bareng. Link form ajukan trip: baris `form_open_trip` di tab Profil.
- /peta-saya: audience menandai negara yang sudah dikunjungi + wishlist 2027, tersimpan di browser (tanpa login), bisa disimpan jadi gambar 1080×1350 atau dibagikan lewat link.
- Menu Travel Fair / Edukasi / Itinerary baru muncul kalau tabnya ada dan berisi minimal satu baris.
- Tiap menu punya halaman sendiri: `/dikunjungi`, `/rekomendasi`, `/barang`, `/event`, `/edukasi`.
- Nama tab (Profil, Destinasi, Produk, Event, Edukasi, Itinerary, Tips, Open Trip) dan judul kolom jangan diganti.

## Jalankan lokal
```bash
npm install
GOOGLE_SHEET_ID=xxxx npm run dev
```
