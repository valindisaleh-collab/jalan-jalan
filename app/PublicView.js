"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import WorldMap from "./WorldMap";
import Itinerary from "./Itinerary";
import { TipsView, PoolView, MyMapView } from "./Community";
import JoinView from "./Join";
import { TABS } from "@/lib/tabs";
import { useT } from "./Lang";
import SiteNav from "./SiteNav";
import { rupiah } from "@/lib/itinerary";

const Icon = {
  instagram: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.6V9a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z"/></svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
  ),
};



function fmtRange(start, end, BLN) {
  if (!start) return "";
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = (end || start).split("-").map(Number);
  if (start === end || !end) return `${d1} ${BLN[m1 - 1]} ${y1}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${BLN[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${BLN[m1 - 1]} – ${d2} ${BLN[m2 - 1]} ${y1}`;
  return `${d1} ${BLN[m1 - 1]} ${y1} – ${d2} ${BLN[m2 - 1]} ${y2}`;
}
// Hari ini di WIB, format YYYY-MM-DD
const todayWIB = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

const WEEKDAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function EventCard({ e, past }) {
  const t = useT();
  const BLN = t.months;
  const [y, m, d] = (e.start || "").split("-").map(Number);
  const ref = useRef(null);
  const where = [e.venue, e.city].filter(Boolean).join(", ");
  const maps = e.maps || (where ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}` : "");
  return (
    <article className={`event${past ? " past" : ""}${e.image ? " has-poster" : ""}`}>
      <div className="event-cal" aria-hidden={!!e.start}>
        {e.start ? (
          <>
            <span className="cal-m">{BLN[m - 1]} {y}</span>
            <b className="cal-d">{d}{e.end && e.end !== e.start ? <small>–{Number(e.end.split("-")[2])}</small> : null}</b>
            <span className="cal-w">{[e.start, e.end && e.end !== e.start ? e.end : ""].filter(Boolean).map((x) => { const [yy, mm, dd] = x.split("-").map(Number); return t(WEEKDAYS[new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()]); }).join(" – ")}</span>
          </>
        ) : <b className="cal-d">📅</b>}
      </div>
      <div className="event-body">
        <h4>{e.name}</h4>
        <p className="event-meta">🗓️ {e.start ? fmtRange(e.start, e.end, BLN) : e.dateText || t("Tanggal menyusul")}</p>
        {where && <p className="event-meta"><a className="event-loc" href={maps} target="_blank" rel="noopener noreferrer">{Icon.pin} {where}</a></p>}
        {e.description && <p className="desc">{e.description}</p>}
        <div className="event-actions">
          {where && <a className="btn-solid" href={maps} target="_blank" rel="noopener noreferrer">{Icon.pin} {t("Buka di Maps")}</a>}
          {e.image && <button type="button" className="btn-ghost" onClick={() => ref.current?.showModal()}>{t("Lihat poster")}</button>}
          {e.link && <a className="btn-ghost" href={e.link} target="_blank" rel="noopener noreferrer">{t("Info lengkap →")}</a>}
        </div>
      </div>
      {e.image && (
        <button type="button" className="event-poster" onClick={() => ref.current?.showModal()} aria-label={t("Lihat poster")}>
          <img src={e.image} alt={t("Poster {name}", { name: e.name })} loading="lazy" />
        </button>
      )}
      {e.image && (
        <dialog ref={ref} className="vmodal pmodal" onClick={(ev) => ev.target === ref.current && ref.current.close()}>
          <div className="vmodal-in">
            <button type="button" className="vmodal-x" onClick={() => ref.current.close()} aria-label={t("Tutup")}>×</button>
            <img src={e.image} alt={t("Poster {name}", { name: e.name })} />
          </div>
        </dialog>
      )}
    </article>
  );
}

function EventList({ events, q }) {
  const t = useT();
  const [showPast, setShowPast] = useState(false);
  const today = todayWIB();
  const sq = q.trim().toLowerCase();
  const list = events.filter((e) => !sq || `${e.name} ${e.city} ${e.venue} ${e.description}`.toLowerCase().includes(sq));
  const upcoming = list.filter((e) => !e.end || e.end >= today);
  const past = list.filter((e) => e.end && e.end < today).reverse();
  if (!list.length) return <p className="empty">{q ? t("Event “{q}” tidak ditemukan.", { q }) : t("Belum ada info travel fair.")}</p>;
  return (
    <>
      {upcoming.length ? (
        <div className="event-list">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
      ) : <p className="empty">{t("Belum ada travel fair yang akan datang. Nanti aku update di sini.")}</p>}
      {past.length > 0 && (
        <>
          <button className="past-toggle" onClick={() => setShowPast(!showPast)}>
            {t(showPast ? "Sembunyikan event yang sudah lewat ({n})" : "Lihat event yang sudah lewat ({n})", { n: past.length })}
          </button>
          {showPast && <div className="event-list">{past.map((e) => <EventCard key={e.id} e={e} past />)}</div>}
        </>
      )}
    </>
  );
}

function EduCard({ k }) {
  return (
    <article className="place edu">
      {k.image && <div className="place-img" style={{ backgroundImage: `url(${k.image})` }} />}
      <div className="place-body">
        <span className="tags"><span className="kat edu-kat">{k.category}</span>{k.price && <span className="kat trend">{k.price}</span>}</span>
        <h4>{k.title}</h4>
        {k.description && <p className="desc">{k.description}</p>}
        <div className="place-actions">
          {k.download && <a className="btn-maps" href={k.download} target="_blank" rel="noopener noreferrer">⬇ Download</a>}
          {linksOf(k.link).length > 0 && <ContentLinks links={k.link} />}
        </div>
      </div>
    </article>
  );
}

export function fmtDate(d) {
  if (!d) return "";
  if (!/^\d{4}-\d{1,2}/.test(d)) return d;
  const [y, m] = d.split("-");
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${bulan[Number(m) - 1] || ""} ${y}`;
}

const hide = (e) => (e.currentTarget.style.visibility = "hidden");


const firstImage = (list) => list.find((x) => x.image)?.image;

function groupBy(list, key) {
  const m = new Map();
  for (const x of list) {
    const k = x[key] || "Lainnya";
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return [...m.entries()];
}

function platform(u) {
  const profile = !/\/(video|reel|p)\//i.test(u);
  if (/tiktok\.com/i.test(u)) return { name: "TikTok", icon: Icon.tiktok, cls: "tt", profile };
  if (/instagram\.com/i.test(u)) return { name: "Instagram", icon: Icon.instagram, cls: "ig", profile };
  if (/youtu\.?be/i.test(u)) return { name: "YouTube", icon: Icon.youtube, cls: "yt" };
  return { name: "konten", icon: null, cls: "" };
}

function ContentLinks({ links }) {
  const t = useT();
  return linksOf(links).map((u, i) => {
    const p = platform(u);
    return (
      <a key={i} className={`btn-link ${p.cls}`} href={u} target="_blank" rel="noopener noreferrer">
        {p.icon}{p.icon ? t(p.profile ? "Lihat {p}" : "Tonton di {p}", { p: p.name }) : t("Lihat konten →")}
      </a>
    );
  });
}

// Link video jadi alamat player yang bisa diputar langsung di website
function embedOf(u) {
  let m;
  if ((m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i))) return { src: `https://www.tiktok.com/player/v1/${m[1]}?rel=0`, tall: true };
  if ((m = u.match(/instagram\.com\/(?:[^/]+\/)?(reel|p|tv)\/([\w-]+)/i))) return { src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, tall: true };
  if ((m = u.match(/youtube\.com\/shorts\/([\w-]{11})/i))) return { src: `https://www.youtube.com/embed/${m[1]}`, tall: true };
  if ((m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/i))) return { src: `https://www.youtube.com/embed/${m[1]}`, tall: false };
  return null;
}

// Video highlight trip per negara: tombol di atas daftar tempat, videonya diputar di pop-up
function CountryVideo({ links, country, name }) {
  const t = useT();
  const ref = useRef(null);
  const [i, setI] = useState(0);
  if (!links.length) return null;
  const vids = links.map((u) => ({ u, e: embedOf(u), p: platform(u) }));
  const v = vids[i] || vids[0];
  const open = () => {
    if (!vids.some((x) => x.e)) return window.open(links[0], "_blank", "noopener");
    setI(Math.max(0, vids.findIndex((x) => x.e)));
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="hl" onClick={open} data-track="tonton_highlight" data-label={country}>
        <span className="hl-play" aria-hidden>▶</span>
        <span className="hl-text">
          <b>{t("Konten {name} di {country}", { name, country: t(country) })}</b>
          <small>{t("Video singkat highlight trip-nya. Detail semua tempatnya ada di bawah.")}</small>
        </span>
      </button>
      <dialog ref={ref} className="vmodal" onClick={(e) => e.target === ref.current && close()} onClose={() => setI(-1)}>
        <div className="vmodal-in">
          <button type="button" className="vmodal-x" onClick={close} aria-label={t("Tutup")}>×</button>
          {v?.e && i >= 0 && <iframe key={v.u} src={v.e.src} className={v.e.tall ? "tall" : "wide"} title={t("Konten {name} di {country}", { name, country: t(country) })} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />}
          <div className="vmodal-foot">
            {vids.length > 1 && vids.map((x, k) => (
              <button key={k} type="button" className={k === i ? "active" : ""} onClick={() => (x.e ? setI(k) : window.open(x.u, "_blank", "noopener"))}>{t("Video {n}", { n: k + 1 })}</button>
            ))}
            {v && <a href={v.u} target="_blank" rel="noopener noreferrer">{v.p.icon ? t("Tonton di {p}", { p: v.p.name }) : t("Buka videonya")} ↗</a>}
          </div>
        </div>
      </dialog>
    </>
  );
}

const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const placeHref = (d) => `/destinasi?negara=${encodeURIComponent(d.country)}&kota=${encodeURIComponent(d.city)}&buka=${slug(d.name)}`;

function PlaceCard({ d, by, showWhere }) {
  const t = useT();
  const mref = useRef(null);
  const dref = useRef(null);
  const aref = useRef(null);
  const [detail, setDetail] = useState(false);
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("buka");
    if (!want || want !== slug(d.name) || dref.current?.open) return;
    aref.current?.scrollIntoView({ block: "center" });
    setDetail(true);
    dref.current?.showModal();
  }, [d.name]);
  const closeDetail = () => {
    setDetail(false);
    const u = new URL(window.location.href);
    if (u.searchParams.get("buka") === slug(d.name)) {
      u.searchParams.delete("buka");
      window.history.replaceState(window.history.state, "", u.pathname + u.search);
    }
  };
  const food = d.category === "kuliner";
  const mapSrc = d.ll ? `https://www.google.com/maps?q=${d.ll[0]},${d.ll[1]}&z=16&output=embed` : `https://www.google.com/maps?q=${encodeURIComponent([d.name, d.city, t(d.country)].filter(Boolean).join(", "))}&output=embed`;
  const tags = (
    <span className="tags">
      <span className={`kat ${d.category}`}>{t(food ? "🍜 Kuliner" : "📍 Wisata")}</span>
      {d.recommended && <span className="kat trend">{t("★ Wajib Didatangi")}</span>}
    </span>
  );
  const openDetail = (ev) => {
    if (ev.target.closest("button, a, dialog")) return;
    setDetail(true);
    dref.current?.showModal();
  };
  return (
    <article ref={aref} className="place clickable" onClick={openDetail} onKeyDown={(ev) => ev.key === "Enter" && ev.target === ev.currentTarget && openDetail(ev)} tabIndex={0} role="button" aria-label={t("Lihat detail {name}", { name: d.name })}>
      {d.image && <div className="place-img" style={{ backgroundImage: `url(${d.image})` }} />}
      <div className="place-body">
        <div className="place-top">
          {tags}
          {showWhere && <span className="where">{d.city}, {t(d.country)}</span>}
        </div>
        <h4>{d.name}</h4>
        {d.description && <p className="desc">{d.description}</p>}
        <Price v={d.price} />
        <div className="place-actions">
          {d.maps && <button type="button" className="btn-maps" onClick={() => mref.current?.showModal()}>{Icon.pin} {t("Buka di Maps")}</button>}
        </div>
      </div>
      {d.maps && (
        <dialog ref={mref} className="vmodal mmodal" onClick={(ev) => ev.target === mref.current && mref.current.close()}>
          <div className="vmodal-in">
            <button type="button" className="vmodal-x" onClick={() => mref.current.close()} aria-label={t("Tutup")}>×</button>
            <iframe className="map-frame" src={mapSrc} title={t("Peta {name}", { name: d.name })} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <div className="vmodal-foot">
              <a href={d.maps} target="_blank" rel="noopener noreferrer">{t("Buka di aplikasi Google Maps")}</a>
            </div>
          </div>
        </dialog>
      )}
      <dialog ref={dref} className="vmodal dmodal" onClick={(ev) => ev.target === dref.current && dref.current.close()} onClose={closeDetail}>
        <div className="vmodal-in dmodal-in">
          <button type="button" className="vmodal-x" onClick={() => dref.current.close()} aria-label={t("Tutup")}>×</button>
          {d.image && <img className="dmodal-img" src={d.image} alt={d.name} />}
          <div className="dmodal-body">
            {tags}
            <h3>{d.name}</h3>
            <p className="where">{[d.city, t(d.country)].filter(Boolean).join(", ")}</p>
            {d.description && <p className="desc">{d.description}</p>}
            <Price v={d.price} />
            {d.maps && detail && <iframe className="dmodal-map" src={mapSrc} title={t("Peta {name}", { name: d.name })} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
            {d.maps && <a className="btn-maps" href={d.maps} target="_blank" rel="noopener noreferrer">{Icon.pin} {t("Buka di aplikasi Google Maps")}</a>}
          </div>
        </div>
      </dialog>
    </article>
  );
}

function Price({ v }) {
  const t = useT();
  if (!v) return null;
  return <span className="price" title={t("Kisaran harga")}><b>{v}</b></span>;
}

const linksOf = (s) => String(s || "").split(/[\s,]+/).filter((u) => /^https?:\/\//i.test(u));

function AreaCard({ title, sub, image, onClick }) {
  return (
    <div
      className="area"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      style={{ backgroundImage: image ? `url(${image})` : undefined }}
    >
      <span className="area-shade" />
      <span className="area-text"><b>{title}</b><small>{sub}</small></span>
    </div>
  );
}

// Angka terendah dari teks harga, buat urutan & dropdown ("Rp 25.000 – 50.000" → 25000, "< Rp 25.000" → 0)
function priceLow(s) {
  const t = String(s || "").toLowerCase();
  if (!t) return Infinity;
  if (/^\s*(<|di bawah|dibawah|under|gratis|free)/.test(t)) return 0;
  const m = t.replace(/(\d)[.,](?=\d{3})/g, "$1").match(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?/);
  if (!m) return Infinity;
  const n = parseFloat(m[1].replace(",", "."));
  return m[2] === "jt" || m[2] === "juta" ? n * 1e6 : m[2] ? n * 1000 : n;
}

// Pilihan Kisaran harga tetap (sama dengan dropdown di Sheet); harga tiap tempat dipetakan ke salah satunya
const PRICE_BUCKETS = [
  ["gratis", "Gratis", 0],
  ["lt25", "< Rp 25.000", 25000],
  ["25-50", "Rp 25.000 – 50.000", 50000],
  ["50-100", "Rp 50.000 – 100.000", 100000],
  ["100-200", "Rp 100.000 – 200.000", 200000],
  ["200-500", "Rp 200.000 – 500.000", 500000],
  ["gt500", "> Rp 500.000", Infinity],
];
function priceBucket(s) {
  const raw = String(s || "").trim().toLowerCase();
  if (!raw) return "";
  if (/gratis|free/.test(raw)) return "gratis";
  const under = /^(<|di ?bawah|under)/.test(raw);
  const n = priceLow(raw.replace(/^(<|>|di ?bawah|di ?atas|under|over)\s*/, ""));
  if (n === Infinity) return "";
  if (n === 0) return "gratis";
  const v = under ? n - 1 : n;
  return (PRICE_BUCKETS.find(([k, , max], i) => i > 0 && v < max) || [])[0] || "";
}

// "< Rp 25.000" ikut menampilkan yang Gratis (gratis juga di bawah 25rb).
function priceMatch(v, key) {
  const b = priceBucket(v);
  return b === key || (key === "lt25" && b === "gratis");
}

const SORTS = [
  ["", "Urutan dari Aldo"],
  ["murah", "Harga termurah"],
  ["mahal", "Harga termahal"],
  ["az", "Nama A–Z"],
];

function applyFilters(list, nav) {
  const { cat, must, price, sort, city } = nav;
  const out = list.filter((d) => (!city || d.city === city) && (!cat || d.category === cat) && (!must || d.recommended) && (!price || priceMatch(d.price, price)));
  if (sort === "murah") out.sort((a, b) => priceLow(a.price) - priceLow(b.price));
  if (sort === "mahal") out.sort((a, b) => (priceLow(b.price) === Infinity ? -1 : priceLow(b.price)) - (priceLow(a.price) === Infinity ? -1 : priceLow(a.price)));
  if (sort === "az") out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

// Filter di halaman negara (dan hasil pencarian): tombol Wisata / Kuliner / Must Visit + dropdown kota, harga, urutan
function Filters({ list, nav, setNav, shown }) {
  const t = useT();
  const { cat, must, price, sort, city } = nav;
  const set = (next) => setNav({ ...nav, ...next });
  const n = (c, m) => applyFilters(list, { city, price, cat: c, must: m }).length;
  const active = cat || must || price || sort || city;
  const btn = (key, label, count, on, next) => (
    <button key={key} type="button" className={on ? "active" : ""} aria-pressed={!!on} onClick={() => set(next)}>
      {t(label)} <span>{count}</span>
    </button>
  );
  return (
    <div className="fbar" role="group" aria-label={t("Filter")}>
      <div className="subtabs filters">
        {btn("w", "📍 Destinasi Wisata", n("wisata", must), cat === "wisata", { cat: cat === "wisata" ? "" : "wisata" })}
        {btn("k", "🍜 Kuliner", n("kuliner", must), cat === "kuliner", { cat: cat === "kuliner" ? "" : "kuliner" })}
        {btn("m", "★ Wajib Didatangi", n(cat, true), !!must, { must: !must })}
        <select className={`fpill${price ? " on" : ""}`} aria-label={t("Kisaran harga")} value={price || ""} onChange={(e) => set({ price: e.target.value })}>
          <option value="">{t("Semua harga")}</option>
          {PRICE_BUCKETS.map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}
        </select>
        <select className={`fpill${sort ? " on" : ""}`} aria-label={t("Urutkan")} value={sort || ""} onChange={(e) => set({ sort: e.target.value })}>
          {SORTS.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
        </select>
        <span className="fcount">{t("{m} tempat", { m: shown })}</span>
        {active && <button type="button" className="linkbtn" onClick={() => setNav({ country: nav.country })}>{t("Hapus filter")}</button>}
      </div>
    </div>
  );
}

// Kota di satu negara: dibuat kelihatan jelas sebagai tab, bukan disembunyikan di dropdown
function CityTabs({ list, nav, setNav }) {
  const t = useT();
  const cities = groupBy(list, "city").filter(([c]) => c);
  if (cities.length < 2) return null;
  const go = (c) => setNav({ ...nav, city: c });
  return (
    <nav className="city-tabs" aria-label={t("Kota")}>
      <p className="city-tabs-label">{t("{n} kota di {c}", { n: cities.length, c: t(nav.country) })}</p>
      <div className="city-tabs-row">
        <button type="button" className={!nav.city ? "on" : ""} aria-pressed={!nav.city} onClick={() => go("")}>
          {t("Semua kota")} <span>{list.length}</span>
        </button>
        {cities.map(([c, l]) => (
          <button key={c} type="button" className={nav.city === c ? "on" : ""} aria-pressed={nav.city === c} onClick={() => go(c)}>
            {c} <span>{l.length}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function DestBrowser({ items, nav, setNav, q, by, name }) {
  const t = useT();
  const { country, city, sort } = nav;
  const clear = () => setNav({ country });
  const none = <p className="empty">{t("Belum ada tempat yang cocok sama filter ini.")} <button type="button" className="linkbtn" onClick={clear}>{t("Lihat semua")}</button></p>;
  if (q) {
    const sq = q.trim().toLowerCase();
    const found = items.filter((d) => `${d.name} ${d.city} ${d.country} ${t(d.country)} ${d.description}`.toLowerCase().includes(sq));
    const res = applyFilters(found, nav);
    if (!found.length) return <p className="empty">{t("Tidak ada hasil untuk “{q}”.", { q })}</p>;
    return (
      <>
        <Filters list={found} nav={nav} setNav={setNav} shown={res.length} />
        {res.length ? <div className="place-grid">{res.map((d) => <PlaceCard key={d.id} d={d} by={by} showWhere />)}</div> : none}
      </>
    );
  }
  if (!items.length) return <p className="empty">{t("Belum ada destinasi.")}</p>;

  // Halaman awal: pilih negara dulu, filter baru muncul setelah negara dipilih
  if (!country) {
    return (
      <div className="area-grid">
        {groupBy(items, "country").map(([c, list]) => {
          const nCity = new Set(list.map((x) => x.city)).size;
          return <AreaCard key={c} title={t(c)} sub={t("{n} kota · {m} tempat", { n: nCity, m: list.length })} image={firstImage(list)} onClick={() => setNav({ country: c })} />;
        })}
      </div>
    );
  }

  const inCountry = items.filter((x) => x.country === country);
  const list = applyFilters(inCountry, nav);
  const videos = [...new Set(inCountry.flatMap((x) => linksOf(x.link)))];
  const multiCity = new Set(list.map((x) => x.city)).size > 1;
  const grouped = !city && !sort && multiCity;
  return (
    <>
      <CountryVideo links={videos} country={country} name={name} />
      <CityTabs list={inCountry} nav={nav} setNav={setNav} />
      <Filters list={inCountry} nav={nav} setNav={setNav} shown={list.length} />
      {!list.length ? none : grouped ? (
        groupBy(list, "city").map(([c, l]) => (
          <section key={c} className="city-group">
            <h3><span className="city-pin" aria-hidden>{Icon.pin}</span>{c} <small>{t("{m} tempat", { m: l.length })}</small></h3>
            <div className="place-grid">{l.map((d) => <PlaceCard key={d.id} d={d} by={by} />)}</div>
          </section>
        ))
      ) : (
        <div className="place-grid">{list.map((d) => <PlaceCard key={d.id} d={d} by={by} showWhere={!!sort && !city && multiCity} />)}</div>
      )}
    </>
  );
}

function ProductCard({ p }) {
  const t = useT();
  return (
    <a className="prod" href={p.url} target="_blank" rel="nofollow sponsored noopener" data-track="klik_affiliate" data-label={p.title}>
      <div className="prod-img">
        {p.image ? <img src={p.image} alt="" loading="lazy" onError={hide} /> : <div className="noimg" aria-hidden />}
        <span className="shop-badge">{p.shop}</span>
      </div>
      <div className="prod-body">
        <h4>{p.title}</h4>
        {p.note && <p className="note">“{p.note}”</p>}
        <div className="prod-foot">
          {p.price && <strong>{p.price}</strong>}
          <span className="buy">{t("Beli di {s}", { s: p.shop === "Lainnya" ? t("Toko") : p.shop })}</span>
        </div>
      </div>
    </a>
  );
}

// ---------- Beranda: overview singkat per fitur, tiap section menuju halamannya ----------
const DEFAULT_HERO = "Mencari Makan Enak dan Tempat Bagus";
const DEFAULT_HERO_TEXT = "Di sini, kamu bisa liat list rekomendasi, bikin itinerary berdasarkan budget, sampai tips and trick traveling!";
const DEFAULT_PARTNER = "Terbuka untuk kerja sama dengan brand, hotel, tourism board, dan travel agent. Kirim pesan, aku balas secepatnya.";

function SecHead({ title, text, href, more, vars }) {
  const t = useT();
  return (
    <div className="sec-head">
      <div>
        <h2>{t(title, vars)}</h2>
        {text && <p>{t(text, vars)}</p>}
      </div>
      {href && <Link className="sec-more" href={href}>{t(more)}</Link>}
    </div>
  );
}

function seeded(s) {
  let a = s >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
function shuffle(list, rnd) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function HomeView({ profile, map, pickPin, recommended, all = [], itinSoon, trips, products, tabs, count, socials, by, tips = [], pool = [], seed = 1 }) {
  const t = useT();
  const en = t.lang === "en";
  const has = (k) => tabs.some((x) => x.key === k);
  // Acak tiap halaman dibuka (seed dari server, jadi server & browser sama), lalu ambil bergiliran per negara.
  const rnd = seeded(seed);
  // Foto besar tetap: tempat Must Visit paling atas di Sheet (yang ada fotonya). Yang kecil di kanan diacak.
  const fixedLead = recommended.find((d) => d.image) || recommended[0] || all.find((d) => d.image) || all[0];
  const pickPool = shuffle((all.length ? all : recommended).filter((d) => d !== fixedLead), rnd).sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0));
  const byCountry = [];
  for (const d of pickPool) { let g = byCountry.find((x) => x.c === d.country); if (!g) byCountry.push(g = { c: d.country, items: [] }); g.items.push(d); }
  const picks = fixedLead ? [fixedLead] : [];
  for (let i = 0; picks.length < 5 && byCountry.some((g) => g.items[i]); i++) for (const g of byCountry) if (g.items[i] && picks.length < 5) picks.push(g.items[i]);
  const [lead, ...rest] = picks;
  const trip = itinSoon ? null : trips.find((x) => x.free) || trips[0];
  const prods = products.slice(0, 4);
  const others = [
    { key: "tips", text: "Tips singkat dari orang yang udah ke sana, dikelompokkan per negara." },
    { key: "pool", text: "Gabung open trip bareng orang baru, atau buka trip kamu sendiri." },
    { key: "mymap", text: "Tandai negara yang udah kamu datangi, tulis tempat impianmu buat 2027, lalu bagikan petanya." },
    { key: "events", text: "Jadwal travel fair terdekat, biar nggak ketinggalan tiket murah." },
    { key: "edu", text: "Tips kamera, gaya foto, dan preset buat konten makanan dan jalan-jalanmu." },
  ].filter((o) => has(o.key)).map((o) => ({ ...o, tab: TABS.find((x) => x.key === o.key) }));
  const mail = profile.partnerEmail || profile.email;
  const ig = (profile.instagram || "").match(/instagram\.com\/([^/?#]+)/i)?.[1];
  const contact = mail ? `mailto:${mail}?subject=${encodeURIComponent("Partnership")}` : ig ? `https://ig.me/m/${ig}` : profile.instagram || profile.tiktok;
  const heroTitle = (en && profile.heroTitleEn) || profile.heroTitle || t(DEFAULT_HERO);
  const heroText = (en && profile.heroTextEn) || profile.heroText || t(DEFAULT_HERO_TEXT);
  const heroRef = useRef(null);
  // Tulisan Aldo sendiri (Tentang + bio) sengaja tidak diterjemahkan, tampil apa adanya di kedua bahasa.
  const about = profile.about || profile.bio;
  const partner = (en && profile.partnerEn) || profile.partner || t(DEFAULT_PARTNER);
  const bio = profile.bio;
  const first = profile.name.split(" ")[0];

  // Video sampul jalan terus (muted, loop). Kalau pengunjung minta gerakan dikurangi, video berhenti di gambar pertama.
  useEffect(() => {
    const v = heroRef.current;
    if (v && window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, []);

  // Muncul pelan saat discroll (sekali saja). Tanpa JS atau dengan reduced-motion, semua langsung tampil.
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll(".reveal")].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    els.forEach((el) => el.classList.add("pre"));
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className="hero-v">
        <video ref={heroRef} className="hero-video" autoPlay muted loop playsInline preload="metadata" poster="/hero-beranda.jpg" aria-hidden>
          {!profile.heroVideo && <source src="/hero-beranda-hp.mp4" type="video/mp4" media="(max-width: 640px)" />}
          <source src={profile.heroVideo || "/hero-beranda.mp4"} type="video/mp4" />
        </video>
        <div className="hero-v-shade" />
        <div className="hero-v-in">
          <h1>{heroTitle}</h1>
          <p>{heroText}</p>
          <Link className="btn-lime big" href="/destinasi">{t("Buka List Tempat")}</Link>
        </div>
      </header>

      <section className="me wrap">
        <div className="me-text">
          <h2 className="me-name">{profile.name}</h2>
          {profile.handle && <p className="handle">{profile.handle}</p>}
          {bio && <p className="bio">{bio}</p>}
          {profile.location && <p className="home">{Icon.pin} {profile.location}</p>}
          <div className="socials left">
            {socials.map((k) => (
              <a key={k} href={profile[k]} target="_blank" rel="noopener noreferrer" aria-label={k}>{Icon[k]}</a>
            ))}
            {profile.email && <a href={`mailto:${profile.email}`} aria-label="email">{Icon.email}</a>}
          </div>
          <div className="intro-side">
            <h2>{t("Jejakku sejauh ini", { name: first })}</h2>
            <p>{t("Angkanya nambah sendiri tiap ada tempat baru.")}</p>
            <dl className="intro-stats">
              <div><dd>{map.countryCount}</dd><dt>{t("negara")}</dt></div>
              <div><dd>{count.visited}</dd><dt>{t("kota")}</dt></div>
              <div><dd>{count.food}</dd><dt>{t("tempat makan")}</dt></div>
            </dl>
          </div>
        </div>
        {profile.avatar && <img className="me-photo" src={profile.avatar} alt={profile.name} width="440" height="440" onError={hide} />}
      </section>

      <WorldMap map={map} onPickCity={pickPin} head={<SecHead title="Peta makan & jalan-jalan" text="Setiap titik itu kota yang udah aku datangi. Klik negaranya buat lihat tempat makan dan tempat serunya." href="/destinasi" more="Lihat semua" />} />

      {lead && (
        <section className="home-sec wrap reveal band">
          <SecHead title="Pilihan {by}" text="Tempat makan dan tempat seru yang udah {by} datangi. Ganti-ganti tiap kamu buka halaman ini." vars={{ by }} href="/destinasi" more="Lihat semua" />
          <div className={`picks${rest.length ? "" : " solo"}`}>
            <Link className="pick-lead" href={placeHref(lead)}>
              <div className="pick-img" style={{ backgroundImage: lead.image ? `url(${lead.image})` : undefined }} />
              <div className="pick-lead-body">
                <small>{t(lead.category === "kuliner" ? "Kuliner" : "Wisata")} · {[lead.city, lead.country].filter(Boolean).join(", ")}</small>
                <h3>{lead.name}</h3>
                {lead.description && <p>{lead.description}</p>}
              </div>
            </Link>
            {rest.length > 0 && (
              <ol className="pick-list">
                {rest.map((d) => (
                  <li key={d.id}>
                    <Link href={placeHref(d)}>
                      <span className="pick-thumb" style={{ backgroundImage: d.image ? `url(${d.image})` : undefined }} />
                      <span><b>{d.name}</b><small>{t(d.category === "kuliner" ? "Kuliner" : "Wisata")} · {d.city}</small></span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      )}

      {trip && (
        <section className="home-sec wrap reveal">
          <Link className="ticket" href={`/itinerary?trip=${trip.slug}`}>
            <div className="ticket-main">
              <p className="ticket-kicker">{t("Itinerary & Budget")}</p>
              <h2>{trip.title}</h2>
              <p className="ticket-desc">{t("Rencana perjalanan per hari dengan pilihan budget Hemat, Standar, dan Mewah. Bisa disimpan jadi PDF.")}</p>
              <dl className="ticket-fields">
                <div><dt>{t("Tujuan")}</dt><dd>{[trip.city, trip.country].filter(Boolean).join(", ") || "-"}</dd></div>
                <div><dt>{t("Durasi")}</dt><dd>{t("{n} hari", { n: trip.days })}</dd></div>
                <div><dt>{t("Mulai dari")}</dt><dd>{rupiah(trip.totals.hemat.total)}</dd></div>
              </dl>
            </div>
            <div className="ticket-stub">
              <span className="btn-solid">{t("Lihat itinerary")}</span>
              {trips.length > 1 && <small>{t("+{n} trip lainnya", { n: trips.length - 1 })}</small>}
            </div>
          </Link>
        </section>
      )}

      {itinSoon && (
        <section className="home-sec wrap reveal">
          <Link className="ticket soon-ticket" href="/itinerary">
            <div className="ticket-main">
              <p className="ticket-kicker">{t("Itinerary & Budget")}</p>
              <h2>{t("Contoh itinerary lagi aku siapin")}</h2>
              <p className="ticket-desc">{t("Rencana perjalanan per hari dengan pilihan budget Hemat, Standar, dan Mewah. Sebentar lagi bisa kamu pakai.")}</p>
            </div>
            <div className="ticket-stub">
              <span className="soon-badge">{t("Coming soon")}</span>
            </div>
          </Link>
        </section>
      )}

      {prods.length > 0 && (
        <section className="home-sec wrap reveal band sand">
          <SecHead title="Barang bawaanku" text="Barang yang selalu aku bawa pas jalan. Beberapa link-nya affiliate." href="/barang" more="Lihat semua" />
          <div className="shelf">
            {prods.map((p) => (
              <a key={p.id} className="shelf-item" href={p.url} target="_blank" rel="nofollow sponsored noopener" data-track="klik_affiliate" data-label={p.title}>
                <div className="shelf-img">
                  {p.image && <img src={p.image} alt="" loading="lazy" width="240" height="240" onError={hide} />}
                  {p.shop && <span className="shelf-shop">{p.shop}</span>}
                </div>
                <span>{p.title}</span>
                {p.price && <b>{p.price}</b>}
              </a>
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="home-sec wrap reveal">
          <SecHead title="Buat kamu" text="Bisa kamu pakai sendiri buat rencanain trip berikutnya." />
          <div className="feat-grid">
            {others.map((o) => {
              const tip = o.key === "tips" && tips[0];
              const next = o.key === "pool" && (pool.find((x) => !x.end || x.end >= todayWIB()) || pool[0]);
              return (
                <Link key={o.key} href={`/${o.tab.slug}`} className={`feat feat-${o.key}`}>
                  <div className="feat-top">
                    <b>{t(o.tab.label)}</b>
                    {o.key !== "mymap" && count[o.key] > 0 && <em>{count[o.key]} {t(o.key === "tips" ? "tips" : o.key === "pool" ? "open trip" : o.key === "events" ? "event" : "materi")}</em>}
                  </div>
                  <p>{t(o.text)}</p>
                  {tip && (
                    <blockquote>
                      <span>{tip.text}</span>
                      <small>{[tip.from, tip.region].filter(Boolean).join(" · ")}</small>
                    </blockquote>
                  )}
                  {next && (
                    <div className="feat-trip">
                      <span>{t("Trip terdekat")}</span>
                      <b>{next.title}</b>
                      <small>{[next.start ? fmtRange(next.start, next.end, t.months) : next.dateText, next.quota > 0 ? t("{n} kursi lagi", { n: Math.max(0, next.quota - next.joined) }) : ""].filter(Boolean).join(" · ")}</small>
                    </div>
                  )}
                  {o.key === "mymap" && (
                    <div className="feat-map" aria-hidden>
                      <span className="fm-dot v" /><span className="fm-dot w" /><span className="fm-dot v" /><span className="fm-dot w" /><span className="fm-dot" />
                      <small>{t("Negara yang udah didatangi")}</small>
                    </div>
                  )}
                  <span className="feat-go">{t(o.key === "mymap" ? "Bikin petaku" : o.key === "pool" ? "Lihat open trip" : o.key === "tips" ? "Baca semua tips" : "Buka")}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="about wrap reveal band" id="collab">
        <div className="about-me">
          <img className="about-avatar" src={profile.avatar} alt={profile.name} width="120" height="120" onError={hide} />
          <div>
            <h2>{t("Tentang {name}", { name: first })}</h2>
            {about && <p>{about}</p>}
            {profile.location && <p className="home">{Icon.pin} {profile.location}</p>}
            <div className="socials left">
              {socials.map((k) => (
                <a key={k} href={profile[k]} target="_blank" rel="noopener noreferrer" aria-label={k}>{Icon[k]}</a>
              ))}
              {profile.email && <a href={`mailto:${profile.email}`} aria-label="email">{Icon.email}</a>}
            </div>
          </div>
        </div>
        <div className="ticket light partner">
          <div className="ticket-main">
            <p className="ticket-kicker">{t("Partnership")}</p>
            <h3>{t("Mau kerja sama?")}</h3>
            <p>{partner}</p>
          </div>
          <div className="ticket-stub">
            {contact && <a className="btn-solid" href={contact} target="_blank" rel="noopener noreferrer" data-track="klik_kerja_sama">{t(mail ? "Kirim email" : "Kirim DM Instagram")}</a>}
            {mail && <small>{mail}</small>}
          </div>
        </div>
      </section>
    </>
  );
}

// Halaman yang sedang disiapkan (status "Coming soon" di tab Profil)
function ComingSoon({ tab }) {
  const t = useT();
  return (
    <div className="soon">
      <p className="soon-kicker">{t("Coming soon")}</p>
      <h3>{t("{label} lagi aku siapin", { label: t(tab.label) })}</h3>
      <p>{t("Sabar ya, isinya lagi dirapihin biar langsung josjis pas dipakai. Sambil nunggu, lihat dulu tempat makan dan tempat seru yang udah aku datangi.")}</p>
      <Link className="btn-solid" href={`/destinasi?dari=${tab.slug}`}>{t("Lihat Destinasi & Kuliner")}</Link>
    </div>
  );
}

// Breadcrumb situs: Beranda › Halaman › Negara › Kota (atau nama trip)
function Breadcrumb({ items }) {
  const t = useT();
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, ...(it.href ? { item: it.href } : {}) })),
  };
  return (
    <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i}>
              {last ? <span aria-current="page">{it.label}</span>
                : it.onClick ? <button type="button" onClick={it.onClick}>{it.label}</button>
                : <Link href={it.href}>{it.label}</Link>}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}

export default function PublicView({ data, map, world, page = "home", initialNav = {}, seed = 1, from = "" }) {
  const { profile, products, destinations } = data;
  const events = data.events || [];
  const edu = data.edu || [];
  const trips = data.trips || [];
  const tips = data.tips || [];
  const pool = data.pool || [];
  const recommended = destinations.filter((d) => d.recommended);
  const sections = profile.sections || {};
  const soon = (k) => sections[k] === "soon";
  const router = useRouter();
  const t = useT();
  const tt = t; // dipakai di dalam .map((t) => ...) yang menamai tab "t"

  const tab = page;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");
  const [eduCat, setEduCat] = useState("Semua");
  const [nav, setNavState] = useState(initialNav);
  // Simpan negara/kota/filter di alamat halaman, supaya bisa dibagikan dan tombol Back tetap wajar
  const setNav = (n) => {
    setNavState(n);
    const sp = new URLSearchParams();
    if (n.country) sp.set("negara", n.country);
    if (n.city) sp.set("kota", n.city);
    if (n.cat) sp.set("filter", n.cat);
    if (n.must) sp.set("must", "1");
    if (n.price) sp.set("harga", n.price);
    if (n.sort) sp.set("urut", n.sort);
    if (from) sp.set("dari", from);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    if (n.country !== nav.country) window.scrollTo(0, 0);
  };
  const [tripOpen, setTripOpen] = useState(initialNav.trip || "");
  const openTrip = (slug) => {
    setTripOpen(slug);
    const sp = new URLSearchParams();
    if (slug) sp.set("trip", slug);
    if (from) sp.set("dari", from);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    window.scrollTo(0, 0);
  };

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products]
  );
  const eduCats = ["Semua", ...Array.from(new Set(edu.map((k) => k.category)))];
  const match = (text) => !q || text.toLowerCase().includes(q.trim().toLowerCase());
  const filteredProducts = products.filter(
    (p) => (cat === "Semua" || p.category === cat) && match(`${p.title} ${p.category} ${p.shop} ${p.note}`)
  );
  const filteredEdu = edu.filter(
    (k) => (eduCat === "Semua" || k.category === eduCat) && match(`${k.title} ${k.category} ${k.description}`)
  );
  const by = profile.ratingBy || "Aldo";

  const socials = ["instagram", "tiktok", "youtube"].filter((k) => profile[k]);
  const current = TABS.find((t) => t.key === tab);
  const tabs = TABS.filter((t) => sections[t.key] !== "hidden" && (t.key !== "events" || events.length) && (t.key !== "edu" || edu.length) && (t.key !== "itinerary" || trips.length || soon("itinerary")) && (t.key !== "tips" || tips.length || profile.formTips) && (t.key !== "pool" || pool.length || profile.formTrip) && (t.key !== "join" || data.joinReady));
  const navTabs = tabs.filter((t) => !t.more);

  const pickPin = (p) => {
    router.push(`/destinasi?negara=${encodeURIComponent(p.country)}&kota=${encodeURIComponent(p.city)}`);
  };

  // Semua tempat di Sheet sudah dikurasi, jadi semua kuliner dihitung
  const foodPicks = destinations.filter((d) => d.category === "kuliner").length;
  const cityCount = (list) => new Set(list.map((d) => `${d.country}|${d.city}`.trim().toLowerCase())).size;
  const count = { food: foodPicks, visited: cityCount(destinations), places: destinations.length, products: products.length, events: events.filter((e) => !e.end || e.end >= todayWIB()).length, edu: edu.length, itinerary: trips.length, tips: tips.length, pool: pool.length };
  const unit = { places: "tempat", tips: "tips", pool: "open trip", mymap: "", itinerary: "trip", products: "produk", events: "event", edu: "materi" };

  // Isi breadcrumb untuk halaman selain beranda
  const crumbs = [{ label: t("Beranda"), href: "/" }];
  // Breadcrumb ikut alur: kalau datang dari halaman lain lewat tombol di halaman itu (?dari=<slug>), halaman asalnya ikut tampil
  const origin = current && from && from !== current.slug ? tabs.find((x) => x.slug === from) : null;
  if (origin) crumbs.push({ label: t(origin.label), href: `/${origin.slug}` });
  if (current) {
    const destPage = tab === "places";
    const deeper = (destPage && nav.country) || (tab === "itinerary" && trips.some((x) => x.slug === tripOpen));
    crumbs.push({ label: t(current.label), href: `/${current.slug}${origin ? `?dari=${origin.slug}` : ""}`, onClick: deeper ? () => (destPage ? setNav({}) : openTrip("")) : undefined });
    if (destPage && nav.country) {
      crumbs.push({ label: t(nav.country), onClick: nav.city ? () => setNav({ ...nav, city: "" }) : undefined });
      if (nav.city) crumbs.push({ label: nav.city });
    }
    if (tab === "itinerary") {
      const tp = trips.find((x) => x.slug === tripOpen);
      if (tp) crumbs.push({ label: tp.title });
    }
  }

  return (
    <main>
      {data.error && <p className="sheet-err">{t(data.error)}</p>}

      <SiteNav tabs={tabs} tab={tab} profile={profile} />

      {tab === "home" ? (
        <HomeView profile={profile} map={map} pickPin={pickPin} recommended={recommended} all={destinations} itinSoon={soon("itinerary") && tabs.some((x) => x.key === "itinerary")} trips={trips} products={products} tabs={tabs} count={count} socials={socials} by={by} tips={tips} pool={pool} seed={seed} />
      ) : (
        <>
          <section className="wrap content page">
            <Breadcrumb items={crumbs} />
            <div className="content-head">
              <h2>{current.icon} {t(current.title, { by })} {tab !== "mymap" && tab !== "join" && !soon(tab) && <span className="count">{count[tab]} {t(unit[tab] || "kota")}</span>}</h2>
            </div>
            {current.intro && !soon(tab) && <p className="page-intro">{t(current.intro, { by })}</p>}
            {!current.noSearch && !soon(tab) && <label className="search">
              {Icon.search}
              <input placeholder={t(current.ph)} value={q} onChange={(e) => setQ(e.target.value)} />
              {q && <button type="button" className="clear" onClick={() => setQ("")} aria-label={t("Hapus pencarian")}>×</button>}
            </label>}

            {tab === "places" && <DestBrowser items={destinations} nav={nav} setNav={setNav} q={q} by={by} name={profile.name} />}

            {tab === "products" && (
              <>
                <div className="chips">
                  {categories.map((c) => (
                    <button key={c} className={cat === c ? "active" : ""} onClick={() => setCat(c)}>{t(c)}</button>
                  ))}
                </div>
                {filteredProducts.length ? (
                  <div className="prod-grid">{filteredProducts.map((p) => <ProductCard key={p.id} p={p} />)}</div>
                ) : <p className="empty">{q ? t("Produk “{q}” tidak ditemukan.", { q }) : t("Belum ada produk.")}</p>}
                <p className="disclaimer">{t("Link di atas adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏")}</p>
              </>
            )}

            {soon(tab) && <ComingSoon tab={current} />}
            {tab === "itinerary" && !soon(tab) && <Itinerary trips={trips} q={q} by={by} open={tripOpen} onOpen={openTrip} />}

            {tab === "tips" && <TipsView tips={tips} q={q} />}
            {tab === "pool" && <PoolView pool={pool} q={q} formLink={profile.formTrip} />}
            {tab === "mymap" && world && <MyMapView world={world} />}
            {tab === "join" && <JoinView profile={profile} />}

            {tab === "events" && <EventList events={events} q={q} />}

            {tab === "edu" && (
              <>
                {eduCats.length > 2 && (
                  <div className="chips">
                    {eduCats.map((c) => (
                      <button key={c} className={eduCat === c ? "active" : ""} onClick={() => setEduCat(c)}>{t(c)}</button>
                    ))}
                  </div>
                )}
                {filteredEdu.length ? (
                  <div className="place-grid">{filteredEdu.map((k) => <EduCard key={k.id} k={k} />)}</div>
                ) : <p className="empty">{q ? t("“{q}” tidak ditemukan.", { q }) : t("Belum ada materi.")}</p>}
              </>
            )}
          </section>
        </>
      )}

      <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}</footer>
    </main>
  );
}
