// Menu website: tiap tombol punya halaman sendiri (/dikunjungi, /barang, dst)
export const TABS = [
  { key: "visited", slug: "dikunjungi", icon: "🗺️", label: "Sudah Dikunjungi", short: "Dikunjungi", title: "Jejak Perjalanan", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "recommended", slug: "rekomendasi", icon: "🔥", label: "Rekomendasi", short: "Rekomendasi", title: "Rekomendasi Lagi Trending", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "itinerary", slug: "itinerary", icon: "🧳", label: "Itinerary", short: "Itinerary", title: "Itinerary & Budget", ph: "Cari negara atau trip…" },
  { key: "products", slug: "barang", icon: "🛍️", label: "Barang Favorit", short: "Barang", title: "Barang Favorit", ph: "Cari barang… (koper, bantal leher, obat mual)" },
  { key: "events", slug: "event", icon: "🎪", label: "Travel Fair", short: "Event", title: "Info Travel Fair", ph: "Cari event, kota…" },
  { key: "edu", slug: "edukasi", icon: "📸", label: "Edukasi Konten", short: "Edukasi", title: "Edukasi Konten", ph: "Cari tips kamera, gaya foto, preset…" },
  { key: "tips", slug: "tips", icon: "💡", label: "Tips per Region", short: "Tips", title: "Tips Traveling per Region", ph: "Cari tips, negara… (Jepang, Korea, Eropa)", more: true },
  { key: "pool", slug: "trip-bareng", icon: "🤝", label: "Trip Bareng", short: "Trip Bareng", title: "Trip Bareng Strangers", ph: "Cari open trip…", more: true },
  { key: "mymap", slug: "peta-saya", icon: "📍", label: "Peta & Wishlist Kamu", short: "Peta Saya", title: "Peta & Wishlist 2027 Kamu", ph: "", more: true, noSearch: true },
];
