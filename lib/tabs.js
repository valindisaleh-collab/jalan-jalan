// Menu website: tiap tombol punya halaman sendiri (/dikunjungi, /barang, dst)
export const TABS = [
  { key: "visited", intro: "Semua tempat yang sudah aku datangi. Pilih negara, lalu kota, lalu lihat tempat wisata dan kulinernya.", slug: "dikunjungi", icon: "🗺️", label: "Sudah Dikunjungi", short: "Dikunjungi", title: "Jejak Perjalanan", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "recommended", intro: "Cuma tempat wisata dan kuliner yang udah dicoba dan di-approve {by}.", slug: "rekomendasi", icon: "⭐", label: "Rekomendasi", short: "Rekomendasi", title: "Rekomendasi Pilihan {by}", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "itinerary", intro: "Pilih trip untuk lihat rencana per hari. Ganti pilihan budget Hemat, Standar, atau Mewah untuk lihat perkiraan biayanya.", slug: "itinerary", icon: "🧳", label: "Itinerary", short: "Itinerary", title: "Itinerary & Budget", ph: "Cari negara atau trip…" },
  { key: "products", intro: "Barang yang aku pakai sendiri waktu traveling. Klik barangnya untuk beli langsung di toko.", slug: "barang", icon: "🛍️", label: "Barang Favorit", short: "Barang", title: "Barang Favorit", ph: "Cari barang… (koper, bantal leher, obat mual)" },
  { key: "events", intro: "Jadwal travel fair terdekat. Klik untuk info lengkap dari penyelenggara.", slug: "event", icon: "🎪", label: "Travel Fair", short: "Event", title: "Info Travel Fair", ph: "Cari event, kota…" },
  { key: "edu", intro: "Tips bikin konten traveling: kamera, gaya foto, dan preset.", slug: "edukasi", icon: "📸", label: "Edukasi Konten", short: "Edukasi", title: "Edukasi Konten", ph: "Cari tips kamera, gaya foto, preset…" },
  { key: "tips", slug: "tips", icon: "💡", label: "Tips per Region", short: "Tips", title: "Tips Traveling per Region", ph: "Cari tips, negara… (Jepang, Korea, Eropa)", more: true },
  { key: "pool", slug: "trip-bareng", icon: "🤝", label: "Trip Bareng", short: "Trip Bareng", title: "Trip Bareng Strangers", ph: "Cari open trip…", more: true },
  { key: "mymap", slug: "peta-saya", icon: "📍", label: "Peta & Wishlist Kamu", short: "Peta Saya", title: "Peta & Wishlist 2027 Kamu", ph: "", more: true, noSearch: true },
];
