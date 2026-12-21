import { buildTrips } from "./itinerary";
import { sampleRows } from "./itinerary-sample";

const pick = (o, ...keys) => { for (const k of keys) if (o[k]) return o[k]; return ""; };

export const seed = {
  trips: buildTrips(sampleRows(), { pick, img: (u) => u }),
  tips: [
    { id: "t1", region: "Jepang", category: "Transport", text: "Beli Suica di aplikasi Wallet iPhone, nggak perlu antre di mesin.", from: "@rina.jalan", link: "" },
    { id: "t2", region: "Jepang", category: "Uang", text: "Banyak toko kecil cuma terima cash. Tarik yen di ATM 7-Eleven, kursnya oke.", from: "@budi", link: "" },
    { id: "t3", region: "Korea", category: "Aplikasi", text: "Google Maps kurang akurat di Korea, pakai Naver Map atau KakaoMap.", from: "@sasa", link: "" },
    { id: "t4", region: "Eropa", category: "Transport", text: "Cek harga kereta di Trainline dan bus FlixBus, kadang selisihnya jauh.", from: "@dimas", link: "" },
  ],
  pool: [
    { id: "o1", title: "Open trip Jepang musim sakura", destination: "Tokyo – Kyoto", start: "2027-03-28", end: "2027-04-03", quota: 10, joined: 6, price: "± Rp18jt/orang", host: "Aldo", description: "Itinerary santai, banyak kuliner. Tiket pesawat beli sendiri.", link: "https://example.com", image: "" },
  ],
  events: [
    { id: "e1", name: "Astindo Travel Fair 2027", start: "2027-03-12", end: "2027-03-14", city: "Jakarta", venue: "JCC Senayan", description: "Banyak promo tiket pesawat & paket tour.", link: "https://example.com", image: "" },
    { id: "e2", name: "Garuda Travel Fair", start: "2026-10-03", end: "2026-10-05", city: "Jakarta", venue: "ICE BSD", description: "", link: "", image: "" },
  ],
  edu: [
    { id: "k1", title: "Settingan kamera HP buat sunset", category: "Settingan Kamera", description: "Turunkan exposure -0.7, kunci fokus di langit, pakai mode Pro ISO 100.", image: "", link: "", download: "" },
    { id: "k2", title: "Preset Lightroom 'Golden Trip'", category: "Preset", description: "Warna hangat buat foto pantai & kota.", image: "", link: "", download: "https://example.com", price: "Gratis" },
  ],
  profile: {
    name: "Nama Kamu",
    handle: "@namakamu",
    bio: "Content creator jalan-jalan ✈️ Berbagi cerita perjalanan, tips hemat & barang bawaan favorit.",
    location: "Jakarta, Indonesia",
    avatar: "/profile.jpg",
    cover: "/banner.jpg",
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    youtube: "https://youtube.com/",
    email: "",
    ratingBy: "Aldo",
  },
  products: [
    {
      id: "p1",
      title: "Koper Kabin 20 inch Ringan Anti Gores",
      image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=600&q=80",
      price: "Rp289.000",
      shop: "Shopee",
      url: "https://shopee.co.id/",
      category: "Koper & Tas",
      note: "Koper andalan aku tiap trip 3–5 hari.",
      createdAt: 1,
    },
    {
      id: "p2",
      title: "Travel Organizer Pouch Set 6 in 1",
      image: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?w=600&q=80",
      price: "Rp79.000",
      shop: "Tokopedia",
      url: "https://www.tokopedia.com/",
      category: "Koper & Tas",
      note: "Bikin isi koper rapi banget.",
      createdAt: 2,
    },
    {
      id: "p3",
      title: "Universal Travel Adapter All-in-One",
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80",
      price: "Rp125.000",
      shop: "TikTok Shop",
      url: "https://www.tiktok.com/",
      category: "Gadget",
      note: "Wajib buat ke luar negeri.",
      createdAt: 3,
    },
  ],
  destinations: [
    { id: "d0", type: "visited", visited: true, recommended: false, country: "Jepang", city: "Kyoto", category: "wisata", name: "Fushimi Inari Taisha", description: "Ribuan gerbang torii merah. Datang jam 7 pagi biar sepi.", maps: "https://maps.google.com/?q=34.9671,135.7727", link: "https://www.tiktok.com/@contoh/video/1 https://www.instagram.com/reel/contoh/", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&q=80", date: "", rating: 5, coords: "" },
    { id: "d1", type: "visited", visited: true, recommended: false, country: "Jepang", city: "Kyoto", category: "kuliner", name: "Nishiki Market", description: "Pasar kuliner 400 m, wajib coba tamagoyaki & tako tamago.", maps: "https://maps.google.com/?q=35.0050,135.7649", link: "", image: "", date: "", rating: 4.5, coords: "" },
    { id: "d2", type: "visited", visited: true, recommended: false, country: "Jepang", city: "Tokyo", category: "kuliner", name: "Ichiran Shibuya", description: "Ramen tonkotsu bilik sendiri, buka 24 jam.", maps: "https://maps.google.com/?q=35.6611,139.7010", link: "", image: "", date: "", rating: 4.5, coords: "" },
    { id: "d3", type: "visited", visited: true, recommended: true, country: "Indonesia", city: "Labuan Bajo", category: "wisata", name: "Pulau Padar", description: "Trekking 30 menit untuk view 3 teluk. Paling bagus saat sunrise.", maps: "https://maps.google.com/?q=-8.6533,119.5683", link: "", image: "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=900&q=80", date: "", rating: 5, coords: "" },
    { id: "d4", type: "visited", visited: true, recommended: false, country: "Indonesia", city: "Labuan Bajo", category: "kuliner", name: "Kampung Ujung Seafood", description: "Pilih ikan segar langsung, dibakar di tempat. Murah & enak.", maps: "https://maps.google.com/?q=-8.4972,119.8781", link: "", image: "", date: "", rating: 4, coords: "" },
    { id: "d5", type: "recommended", visited: false, recommended: true, country: "Indonesia", city: "Danau Toba", category: "wisata", name: "Pulau Samosir", description: "Sewa motor keliling Samosir, mampir Desa Tomok & Huta Siallagan.", maps: "https://maps.google.com/?q=2.6000,98.8000", link: "", image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=900&q=80", date: "", rating: 5, coords: "" },
  ],
};
