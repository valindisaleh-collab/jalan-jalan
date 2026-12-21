// Dua bahasa: teks di kode ditulis dalam Bahasa Indonesia, terjemahan Inggris ada di EN.
// Isi dari Google Sheet tidak diterjemahkan otomatis.
export const LANGS = ["id", "en"];

const EN = {
  // menu
  "Beranda": "Home",
  "Sudah Dikunjungi": "Visited", "Dikunjungi": "Visited", "Jejak Perjalanan": "Travel Journal",
  "Rekomendasi": "Recommended", "Rekomendasi Lagi Trending": "Trending Recommendations",
  "Itinerary": "Itinerary", "Itinerary & Budget": "Itinerary & Budget",
  "Barang Favorit": "Favorite Gear", "Barang": "Gear",
  "Travel Fair": "Travel Fair", "Event": "Events", "Info Travel Fair": "Travel Fair Info",
  "Edukasi Konten": "Content Tips", "Edukasi": "Content",
  "Tips per Region": "Tips by Region", "Tips": "Tips", "Tips Traveling per Region": "Travel Tips by Region",
  "Trip Bareng": "Group Trips", "Trip Bareng Strangers": "Travel with New Friends",
  "Peta & Wishlist Kamu": "Your Map & Wishlist", "Peta Saya": "My Map", "Peta & Wishlist 2027 Kamu": "Your Map & 2027 Wishlist",
  "Cari negara, kota, kuliner, tempat wisata…": "Search countries, cities, food, places…",
  "Cari negara atau trip…": "Search countries or trips…",
  "Cari barang… (koper, bantal leher, obat mual)": "Search gear… (suitcase, neck pillow, motion sickness pills)",
  "Cari event, kota…": "Search events, cities…",
  "Cari tips kamera, gaya foto, preset…": "Search camera tips, poses, presets…",
  "Cari tips, negara… (Jepang, Korea, Eropa)": "Search tips, countries… (Japan, Korea, Europe)",
  "Cari open trip…": "Search group trips…",
  // beranda & umum
  "Negara": "Countries", "Kota": "Cities", "Rekomendasi Produk": "Product Picks",
  "kota": "cities", "produk": "products", "event": "events", "materi": "lessons", "trip": "trips", "tips": "tips", "open trip": "group trips",
  "Tandai negaramu": "Mark your countries",
  "Hapus pencarian": "Clear search",
  "Ganti bahasa": "Change language",
  "Data Google Sheet tidak bisa dibaca. Pastikan Sheet dibagikan: 'Siapa saja yang memiliki link' → Viewer.": "The Google Sheet can't be read. Make sure it's shared as 'Anyone with the link' → Viewer.",
  "Beberapa link di atas adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏": "Some links above are affiliate links. I earn a small commission at no extra cost to you 🙏",
  "Rekomendasi Pilihan {by}": "{by}'s Picks", "Rekomendasi Kuliner": "Food Picks", "Mau lihat apa?": "What do you want to see?",
  "✓ Pilihan {by}": "✓ {by}'s pick", "Pilihan": "Pick",
  "Cuma tempat wisata dan kuliner yang udah dicoba dan di-approve {by}.": "Only places and food spots {by} has tried and approved.",
  // peta beranda
  "Peta Perjalanan": "Travel Map", "Sudah dikunjungi": "Visited",
  "Scroll / cubit untuk zoom · geser untuk pindah · klik negara untuk zoom ke sana": "Scroll / pinch to zoom · drag to move · click a country to zoom in",
  "Perbesar": "Zoom in", "Perkecil": "Zoom out", "Lihat seluruh dunia": "Show whole world", "Peta dunia destinasi": "World map of destinations",
  "Tutup": "Close", "{n} tempat · {f} kuliner": "{n} places · {f} food", "Lihat tempat →": "See places →", "Seluruh dunia": "Whole world",
  "Tahan Ctrl / ⌘ sambil scroll untuk zoom peta": "Hold Ctrl / ⌘ while scrolling to zoom the map", "Pilih negara": "Choose a country",
  "Klik negara atau pin kota · geser untuk pindah · tombol + / − untuk zoom": "Click a country or city pin · drag to move · use + / − to zoom",
  // destinasi
  "Tidak ada hasil untuk “{q}”.": "No results for “{q}”.",
  "Belum ada destinasi.": "No destinations yet.",
  "🌏 Semua Negara": "🌏 All Countries",
  "{n} kota · {m} tempat": "{n} cities · {m} places",
  "{k} kuliner · {w} wisata": "{k} food · {w} sights",
  "📍 Destinasi Wisata": "📍 Sights", "🍜 Kuliner": "🍜 Food", "📍 Wisata": "📍 Sight",
  "Belum ada kuliner di {city}.": "No food spots in {city} yet.",
  "Belum ada destinasi wisata di {city}.": "No sights in {city} yet.",
  "Buka di Maps": "Open in Maps", "▶ Lihat konten": "▶ Watch content",
  "Lihat {p}": "View {p}", "Tonton di {p}": "Watch on {p}", "Lihat konten →": "View content →",
  "/5 · Rating by {by}": "/5 · Rated by {by}",
  // produk
  "Semua": "All", "Beli di {s}": "Buy at {s}", "Toko": "Store",
  "Produk “{q}” tidak ditemukan.": "No products found for “{q}”.", "Belum ada produk.": "No products yet.",
  // event & edukasi
  "Info lengkap →": "More info →", "Tanggal menyusul": "Date TBA",
  "Event “{q}” tidak ditemukan.": "No events found for “{q}”.", "Belum ada info travel fair.": "No travel fair info yet.",
  "Belum ada travel fair yang akan datang. Pantau terus ya!": "No upcoming travel fairs yet. Stay tuned!",
  "Sembunyikan event yang sudah lewat ({n})": "Hide past events ({n})", "Lihat event yang sudah lewat ({n})": "Show past events ({n})",
  "“{q}” tidak ditemukan.": "“{q}” not found.", "Belum ada materi.": "No lessons yet.",
  // itinerary
  "Gratis": "Free", "Premium": "Premium", "Mulai": "From", "/orang": "/person",
  "{n} hari": "{n} days", "Hari {n}": "Day {n}",
  "← Semua itinerary": "← All itineraries",
  "Budget kamu per orang": "Your budget per person", "(contoh: 15jt atau 15.000.000)": "(e.g. 15000000 or 15jt)",
  "Jumlah orang": "Travelers",
  "{a} untuk {n} orang": "{a} for {n} people",
  "Cocok buat budget kamu": "Fits your budget",
  "Hemat": "Budget", "Standar": "Standard", "Mewah": "Luxury",
  "Hostel, transport umum, jajan lokal": "Hostels, public transport, street food",
  "Hotel bintang 3, sesekali taksi": "3-star hotels, the odd taxi",
  "Hotel bagus, fine dining, private tour": "Nice hotels, fine dining, private tours",
  "Budget kamu cukup buat versi {tier}. Sisa {left}/orang bisa buat dana darurat atau oleh-oleh.": "Your budget covers the {tier} version. The remaining {left}/person can go to emergencies or souvenirs.",
  "Budget kamu kurang {short}/orang buat versi {tier}. Coba versi yang lebih hemat atau kurangi pengeluaran di bawah.": "You're {short}/person short for the {tier} version. Try a cheaper version or cut some costs below.",
  "💰 Alokasi budget · {tier}": "💰 Budget allocation · {tier}",
  "Pos": "Category", "Perkiraan biaya": "Estimated cost", "Alokasi budget kamu": "Your budget split", "Total": "Total",
  "Penginapan": "Accommodation", "Transport": "Transport", "Makan": "Food", "Tiket & Aktivitas": "Tickets & Activities", "Lainnya": "Other",
  "🗓️ Itinerary hari per hari": "🗓️ Day-by-day itinerary",
  "Cek hotel": "Check hotels", "Lihat": "View", "📍 Maps": "📍 Maps",
  "🔒 Hari 2–{n} ada di versi lengkap.": "🔒 Days 2–{n} are in the full version.",
  "Dapatkan itinerary lengkap": "Get the full itinerary",
  "⬇ Download PDF ({tier})": "⬇ Download PDF ({tier})",
  "Harga perkiraan per orang dan bisa berubah. Beberapa link adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏": "Prices are estimates per person and may change. Some links are affiliate links. I earn a small commission at no extra cost to you 🙏",
  "Itinerary “{q}” tidak ditemukan.": "No itineraries found for “{q}”.", "Belum ada itinerary.": "No itineraries yet.",
  // tips
  "Tips dari teman-teman yang udah pernah ke sana, dirapikan per negara/region.": "Tips from people who've been there, organized by country and region.",
  "✍️ Kirim tips kamu": "✍️ Share your tip", "sumber": "source",
  "Tips “{q}” tidak ditemukan.": "No tips found for “{q}”.", "Belum ada tips.": "No tips yet.",
  // trip bareng
  "Mau jalan tapi nggak ada teman? Gabung open trip di bawah, atau ajukan trip kamu sendiri.": "Want to travel but have no one to go with? Join a group trip below, or propose your own.",
  "➕ Ajukan trip": "➕ Propose a trip", "Host: {h}": "Host: {h}",
  "{j}/{q} orang": "{j}/{q} people", "Penuh": "Full", "sisa {n} slot": "{n} spots left",
  "Gabung trip": "Join trip", "Pendaftaran ditutup": "Registration closed",
  "Trip “{q}” tidak ditemukan.": "No trips found for “{q}”.", "Belum ada open trip. Pantau terus ya!": "No group trips yet. Stay tuned!",
  "Selalu kenalan dulu lewat grup sebelum berangkat, bayar lewat cara yang aman, dan kabari keluarga soal rencana perjalananmu.": "Always get to know the group before you go, pay through a safe method, and tell your family about your travel plans.",
  // peta saya
  "Ini peta perjalanan {name}. Mau bikin punyamu sendiri?": "This is {name}'s travel map. Want to make your own?",
  "teman kamu": "your friend", "Bikin petaku": "Make my map",
  "Tandai negara yang udah kamu datangi dan wishlist {y}-mu. Datanya tersimpan di HP/browser kamu, tanpa login.": "Mark the countries you've visited and your {y} wishlist. Everything is saved on your phone/browser, no login needed.",
  "✅ Sudah dikunjungi": "✅ Visited", "✨ Wishlist {y}": "✨ {y} Wishlist", "Cari negara…": "Search countries…",
  "Peta negara": "Country map",
  "negara dikunjungi · {p}% dunia": "countries visited · {p}% of the world",
  "wishlist {y}": "{y} wishlist",
  "✅ Sudah:": "✅ Visited:", "✨ Wishlist {y}:": "✨ {y} Wishlist:",
  "Nama kamu (buat judul gambar)": "Your name (for the image title)", "mis. Rina": "e.g. Rina",
  "⬇ Simpan gambar": "⬇ Save image", "Link disalin ✓": "Link copied ✓", "🔗 Salin link": "🔗 Copy link", "Reset": "Reset",
  "Salin link ini:": "Copy this link:",
  "Peta {name}": "{name}'s Map", "Peta Perjalananku": "My Travel Map",
  "✅ {n} negara dikunjungi": "✅ {n} countries visited", "✨ {n} negara wishlist {y}": "✨ {n} countries on my {y} wishlist",
};

export function tr(lang, s, vars) {
  let out = lang === "en" ? EN[s] ?? s : s;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}

export const MONTHS = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
