# Panduan pasang form "Ikutan Berbagi"

Form di halaman `/ikutan` menyimpan data ke **Google Sheet** dan/atau **Supabase**. Pasang salah satu dulu atau dua-duanya. Menu "Ikutan Berbagi" baru muncul di website setelah minimal satu sudah dipasang.

## A. Google Sheet (±5 menit)

1. Buka Google Sheet website → menu **Extensions → Apps Script**.
2. Hapus semua isi `Code.gs`, lalu tempel isi file `setup/apps-script.gs`.
3. Di baris `const RAHASIA = "ganti-dengan-kata-acak";` ganti teksnya dengan kata acak buatanmu sendiri, misalnya `jalan-aldo-8k2p`. Simpan (ikon disket).
4. Klik **Deploy → New deployment** → ikon gerigi → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Klik **Deploy**. Kalau Google minta izin, klik **Authorize access** → pilih akunmu → Advanced → Go to (unsafe) → Allow. Itu wajar, karena skripnya buatan kamu sendiri.
6. Salin **Web app URL** (akhirannya `/exec`).
7. Buka Vercel → project **jalan-jalan** → **Settings → Environment Variables**. Tambahkan:
   - `SHEET_WEBHOOK_URL` = URL dari langkah 6
   - `SHEET_WEBHOOK_SECRET` = kata acak dari langkah 3
8. Buka tab **Deployments** → titik tiga di deployment paling atas → **Redeploy**.

Data masuk ke tab baru **Pendaftar** (dibuat otomatis waktu ada data pertama).

## B. Supabase (±10 menit)

1. Daftar di supabase.com → **New project**. Pilih region **Singapore**. Simpan password database-nya di tempat aman.
2. Setelah project jadi, buka **SQL Editor → New query**, tempel isi file `setup/supabase.sql`, lalu klik **Run**.
3. Buka **Project Settings → API**. Salin:
   - **Project URL**
   - **service_role** key (bukan anon). Key ini rahasia, jangan dibagikan ke siapa pun.
4. Di Vercel → **Settings → Environment Variables**, tambahkan:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_KEY` = service_role key
5. **Redeploy** seperti langkah A8.

Data bisa dilihat di Supabase → **Table Editor → pendaftar**.

## Bonus yang dibagikan

Atur di tab **Profil** di Sheet:
- `bonus_judul`: nama bonusnya, misalnya "Itinerary Jepang 5 hari (PDF)"
- `bonus_deskripsi`: satu kalimat isi bonusnya
- `link_bonus`: link file, misalnya link Google Drive PDF yang aksesnya "Anyone with the link"
- `foto_bonus`: gambar sampul bonus (boleh kosong)

Kalau dikosongkan, bonusnya otomatis berupa link ke halaman Contoh Itinerary.

## Menampilkan tips pendaftar di website

Tips dari form tidak langsung tampil. Cek dulu di tab Pendaftar. Kalau bagus, salin ke tab **Tips** seperti biasa.
