# Website Travel Creator + Link Affiliate

Website untuk content creator jalan-jalan:
- **Sudah Dikunjungi**: daftar destinasi yang sudah didatangi (foto, bulan, rating, cerita, link video)
- **Rekomendasi Destinasi**
- **Barang Favorit**: produk dari link affiliate (Shopee, Tokopedia, TikTok Shop, Lazada, dll). Ada pencarian dan filter kategori. Klik → diarahkan ke toko online lewat `/go/<id>` (jumlah klik dihitung).
- **Admin** di `/admin`: tambah/edit/hapus produk (tempel link affiliate → "Ambil info" mencoba isi otomatis nama/gambar/harga), destinasi, dan profil.

## Deploy ke Vercel
1. Import repo ini di https://vercel.com/new
2. Di **Settings → Environment Variables** tambahkan `ADMIN_PASSWORD` (password untuk /admin).
3. Di tab **Storage** → **Create / Marketplace → Upstash for Redis** (gratis) → **Connect** ke project ini.
4. **Redeploy**. Buka `https://<domain>/admin` untuk mulai isi konten.

## Jalankan lokal
```bash
npm install
npm run dev
```
Buka http://localhost:3000/admin (password default lokal: `admin123`). Tanpa Redis, data lokal disimpan di `data/db.json`.
