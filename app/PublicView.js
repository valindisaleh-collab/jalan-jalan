"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SHOP_COLORS } from "@/lib/shops";
import WorldMap from "./WorldMap";
import Itinerary from "./Itinerary";
import { TipsView, PoolView, MyMapView } from "./Community";
import { TABS } from "@/lib/tabs";
import { useT, LangSwitch } from "./Lang";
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

function EventCard({ e, past }) {
  const t = useT();
  const BLN = t.months;
  const [, m, d] = (e.start || "").split("-").map(Number);
  return (
    <article className={`event${past ? " past" : ""}`}>
      <div className="event-date">
        {e.start ? <><b>{d}</b><span>{BLN[m - 1]}</span></> : <span>📅</span>}
      </div>
      <div className="event-body">
        <h4>{e.name}</h4>
        <p className="event-meta">🗓️ {e.start ? fmtRange(e.start, e.end, BLN) : e.dateText || t("Tanggal menyusul")}</p>
        {(e.venue || e.city) && <p className="event-meta">{Icon.pin} {[e.venue, e.city].filter(Boolean).join(", ")}</p>}
        {e.description && <p className="desc">{e.description}</p>}
        {e.link && <a className="btn-link" href={e.link} target="_blank" rel="noopener noreferrer">{t("Info lengkap →")}</a>}
      </div>
      {e.image && <div className="event-img" style={{ backgroundImage: `url(${e.image})` }} />}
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
      ) : <p className="empty">{t("Belum ada travel fair yang akan datang. Pantau terus ya!")}</p>}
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

function Rating({ n, by }) {
  const t = useT();
  if (!n) return null;
  return (
    <span className="rating" title={`Rating by ${by}`}>
      <b>★ {t.lang === "en" ? String(n) : String(n).replace(".", ",")}</b><span>{t("/5 · Rating by {by}", { by })}</span>
    </span>
  );
}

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

function PlaceCard({ d, by, showWhere, fallback }) {
  const t = useT();
  return (
    <article className="place">
      {d.image && <div className="place-img" style={{ backgroundImage: `url(${d.image})` }} />}
      <div className="place-body">
        <div className="place-top">
          <span className="tags">
            <span className={`kat ${d.category}`}>{t(d.category === "kuliner" ? "🍜 Kuliner" : "📍 Wisata")}</span>
            {d.recommended && <span className="kat trend">{t("✓ Pilihan {by}", { by })}</span>}
          </span>
          {showWhere && <span className="where">{d.city}, {d.country}</span>}
        </div>
        <h4>{d.name}</h4>
        {d.description && <p className="desc">{d.description}</p>}
        <Rating n={d.rating} by={by} />
        <div className="place-actions">
          {d.maps && <a className="btn-maps" href={d.maps} target="_blank" rel="noopener noreferrer">{Icon.pin} {t("Buka di Maps")}</a>}
          <ContentLinks links={linksOf(d.link).length ? d.link : fallback} />
        </div>
      </div>
    </article>
  );
}

const linksOf = (s) => String(s || "").split(/[\s,]+/).filter((u) => /^https?:\/\//i.test(u));
// Link konten terbaik untuk sekumpulan tempat: utamakan video/reel, kalau tidak ada pakai link apa saja, terakhir profil
function bestContent(list, fallback) {
  const all = list.flatMap((x) => linksOf(x.link));
  return all.find((u) => /\/(video|reel|p|shorts)\/|youtu\.be|watch\?v=/i.test(u)) || all[0] || fallback || "";
}

function AreaCard({ title, sub, image, onClick, content }) {
  const t = useT();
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
      {content && (
        <a className="area-play" href={content} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
          {t("▶ Lihat konten")}
        </a>
      )}
      <span className="area-text"><b>{title}</b><small>{sub}</small></span>
    </div>
  );
}

function DestBrowser({ items, nav, setNav, q, by, fallback }) {
  const t = useT();
  const { country, city, sub } = nav;
  if (q) {
    const sq = q.trim().toLowerCase();
    const res = items.filter((d) => `${d.name} ${d.city} ${d.country} ${d.description}`.toLowerCase().includes(sq));
    return res.length ? (
      <div className="place-grid">{res.map((d) => <PlaceCard key={d.id} d={d} by={by} fallback={fallback} showWhere />)}</div>
    ) : <p className="empty">{t("Tidak ada hasil untuk “{q}”.", { q })}</p>;
  }
  if (!items.length) return <p className="empty">{t("Belum ada destinasi.")}</p>;


  if (!country) {
    return (
      <div className="area-grid">
        {groupBy(items, "country").map(([c, list]) => {
          const nCity = new Set(list.map((x) => x.city)).size;
          return <AreaCard key={c} title={c} sub={t("{n} kota · {m} tempat", { n: nCity, m: list.length })} image={firstImage(list)} onClick={() => setNav({ country: c })} />;
        })}
      </div>
    );
  }

  const inCountry = items.filter((x) => x.country === country);
  if (!city) {
    return (
      <>
        <div className="area-grid">
          {groupBy(inCountry, "city").map(([c, list]) => {
            const k = list.filter((x) => x.category === "kuliner").length;
            return <AreaCard key={c} title={c} sub={t("{k} kuliner · {w} wisata", { k, w: list.length - k })} image={firstImage(list)} content={bestContent(list, fallback)} onClick={() => setNav({ country, city: c })} />;
          })}
        </div>
      </>
    );
  }

  const inCity = inCountry.filter((x) => x.city === city);
  const kuliner = inCity.filter((x) => x.category === "kuliner");
  const wisata = inCity.filter((x) => x.category !== "kuliner");
  const active = sub || (wisata.length ? "wisata" : "kuliner");
  const list = active === "kuliner" ? kuliner : wisata;
  return (
    <>
      <div className="subtabs">
        <button className={active === "wisata" ? "active" : ""} onClick={() => setNav({ country, city, sub: "wisata" })}>{t("📍 Destinasi Wisata")} <span>{wisata.length}</span></button>
        <button className={active === "kuliner" ? "active" : ""} onClick={() => setNav({ country, city, sub: "kuliner" })}>{t("🍜 Kuliner")} <span>{kuliner.length}</span></button>
      </div>
      {list.length ? (
        <div className="place-grid">{list.map((d) => <PlaceCard key={d.id} d={d} by={by} fallback={fallback} />)}</div>
      ) : <p className="empty">{t(active === "kuliner" ? "Belum ada kuliner di {city}." : "Belum ada destinasi wisata di {city}.", { city })}</p>}
    </>
  );
}

function ProductCard({ p }) {
  const t = useT();
  const color = SHOP_COLORS[p.shop] || SHOP_COLORS.Lainnya;
  return (
    <a className="prod" href={p.url} target="_blank" rel="nofollow sponsored noopener">
      <div className="prod-img">
        {p.image ? <img src={p.image} alt="" loading="lazy" onError={hide} /> : <div className="noimg">🧳</div>}
        <span className="shop-badge" style={{ background: color }}>{p.shop}</span>
      </div>
      <div className="prod-body">
        <h4>{p.title}</h4>
        {p.note && <p className="note">“{p.note}”</p>}
        <div className="prod-foot">
          {p.price && <strong>{p.price}</strong>}
          <span className="buy" style={{ background: color }}>{t("Beli di {s}", { s: p.shop === "Lainnya" ? t("Toko") : p.shop })}</span>
        </div>
      </div>
    </a>
  );
}

// ---------- Beranda: overview singkat per fitur, tiap section menuju halamannya ----------
const DEFAULT_WHY = "Aku suka cari makanan enak sampai ke seluruh dunia. Website ini aku buat supaya kamu bisa merencanakan perjalanan sendiri dengan lebih gampang: lihat tempat yang sudah aku datangi, pakai itinerary dan budget yang sudah aku coba, dan bawa barang yang memang berguna.";
const DEFAULT_PARTNER = "Terbuka untuk kerja sama dengan brand, hotel, tourism board, dan travel agent. Kirim pesan, aku balas secepatnya.";

function SecHead({ title, text, href, more, vars }) {
  const t = useT();
  return (
    <div className="sec-head">
      <div>
        <h2>{t(title)}</h2>
        {text && <p>{t(text, vars)}</p>}
      </div>
      {href && <Link className="sec-more" href={href}>{t(more)}</Link>}
    </div>
  );
}

// Pembatas antar section: garis rute penerbangan putus-putus (motif ketiga, DESIGN.md)
function RouteDivider({ flip }) {
  return (
    <div className="route-div wrap" aria-hidden>
      <svg viewBox="0 0 1000 48" preserveAspectRatio="none">
        <path d={flip ? "M0 12 C 250 52, 750 -8, 1000 34" : "M0 34 C 250 -8, 750 52, 1000 12"} />
      </svg>
      <span className="route-plane">
        <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" transform="rotate(90 12 12)"/></svg>
      </span>
    </div>
  );
}

function HomeView({ profile, map, pickPin, recommended, trips, products, tabs, count, socials, by, tips = [], pool = [] }) {
  const t = useT();
  const en = t.lang === "en";
  const has = (k) => tabs.some((x) => x.key === k);
  const picks = [...recommended].sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (b.rating || 0) - (a.rating || 0)).slice(0, 5);
  const [lead, ...rest] = picks;
  const trip = trips.find((x) => x.free) || trips[0];
  const prods = products.slice(0, 4);
  const others = [
    { key: "tips", text: "Tips dari teman-teman yang sudah ke sana, dikelompokkan per negara dan region." },
    { key: "pool", text: "Cari teman jalan buat open trip berikutnya, atau buka trip sendiri." },
    { key: "mymap", text: "Tandai negara yang sudah kamu datangi dan wishlist 2027, lalu bagikan petanya." },
    { key: "events", text: "Jadwal travel fair terdekat, biar nggak ketinggalan promo tiket." },
    { key: "edu", text: "Tips kamera, gaya foto, dan preset buat konten jalan-jalanmu." },
  ].filter((o) => has(o.key)).map((o) => ({ ...o, tab: TABS.find((x) => x.key === o.key) }));
  const mail = profile.partnerEmail || profile.email;
  const ig = (profile.instagram || "").match(/instagram\.com\/([^/?#]+)/i)?.[1];
  const contact = mail ? `mailto:${mail}?subject=${encodeURIComponent("Partnership")}` : ig ? `https://ig.me/m/${ig}` : profile.instagram || profile.tiktok;
  const why = (en && profile.whyEn) || profile.why || t(DEFAULT_WHY);
  const about = (en && (profile.aboutEn || profile.bioEn)) || profile.about || profile.bio;
  const partner = (en && profile.partnerEn) || profile.partner || t(DEFAULT_PARTNER);
  const bio = (en && profile.bioEn) || profile.bio;
  const first = profile.name.split(" ")[0];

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
      <header className="hero" style={{ backgroundImage: profile.cover ? `url(${profile.cover})` : undefined }}>
        <div className="hero-shade" />
      </header>

      <section className="profile wrap">
        <img className="avatar" src={profile.avatar} alt="" width="128" height="128" onError={hide} />
        <h1>{profile.name}</h1>
        {profile.handle && <p className="handle">{profile.handle}</p>}
        {bio && <p className="bio">{bio}</p>}
        {profile.location && <p className="home">{Icon.pin} {profile.location}</p>}
        <div className="socials">
          {socials.map((k) => (
            <a key={k} href={profile[k]} target="_blank" rel="noopener noreferrer" aria-label={k}>{Icon[k]}</a>
          ))}
          {profile.email && <a href={`mailto:${profile.email}`} aria-label="email">{Icon.email}</a>}
        </div>
      </section>

      <section className="intro wrap">
        <div className="intro-main">
          <p className="intro-why">{why}</p>
        </div>
        <div className="intro-side">
          <h2>{t("Jejak {name} sejauh ini", { name: first })}</h2>
          <p>{t("Angkanya bertambah sendiri setiap ada tempat baru di peta.")}</p>
        <dl className="intro-stats">
          <div><dd>{map.countryCount}</dd><dt>{t("negara")}</dt></div>
          <div><dd>{count.visited}</dd><dt>{t("kota")}</dt></div>
          <div><dd>{count.food}</dd><dt>{t("kuliner pilihan")}</dt></div>
        </dl>
        </div>
      </section>

      <RouteDivider />
      <WorldMap map={map} onPickCity={pickPin} head={<SecHead title="Peta perjalanan" text="Setiap titik adalah tempat yang sudah aku datangi. Klik negaranya untuk lihat kota dan tempatnya." href="/dikunjungi" more="Lihat semua jejak" />} />

      <RouteDivider flip />
      {lead && (
        <section className="home-sec wrap reveal">
          <SecHead title="Rekomendasi tempat" text="Wisata dan kuliner yang sudah aku coba sendiri dan lolos seleksi {by}." vars={{ by }} href="/rekomendasi" more="Lihat semua rekomendasi" />
          <div className={`picks${rest.length ? "" : " solo"}`}>
            <Link className="pick-lead" href={`/rekomendasi?negara=${encodeURIComponent(lead.country)}&kota=${encodeURIComponent(lead.city)}`}>
              <div className="pick-img" style={{ backgroundImage: lead.image ? `url(${lead.image})` : undefined }} />
              <div className="pick-lead-body">
                <small>{t(lead.category === "kuliner" ? "Kuliner" : "Wisata")} · {[lead.city, lead.country].filter(Boolean).join(", ")}</small>
                <h3>{lead.name}</h3>
                {lead.description && <p>{lead.description}</p>}
                <Rating n={lead.rating} by={by} />
              </div>
            </Link>
            {rest.length > 0 && (
              <ol className="pick-list">
                {rest.map((d) => (
                  <li key={d.id}>
                    <Link href={`/rekomendasi?negara=${encodeURIComponent(d.country)}&kota=${encodeURIComponent(d.city)}`}>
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

      {trip && <RouteDivider />}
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

      {prods.length > 0 && <RouteDivider flip />}
      {prods.length > 0 && (
        <section className="home-sec wrap reveal">
          <SecHead title="Barang favorit" text="Barang yang selalu aku bawa waktu traveling. Beberapa link-nya affiliate." href="/barang" more="Lihat semua barang" />
          <div className="shelf">
            {prods.map((p) => (
              <a key={p.id} className="shelf-item" href={p.url} target="_blank" rel="nofollow sponsored noopener">
                <div className="shelf-img">
                  {p.image && <img src={p.image} alt="" loading="lazy" width="240" height="240" onError={hide} />}
                  {p.shop && <span className="shelf-shop" style={{ background: SHOP_COLORS[p.shop] || SHOP_COLORS.Lainnya }}>{p.shop}</span>}
                </div>
                <span>{p.title}</span>
                {p.price && <b>{p.price}</b>}
              </a>
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && <RouteDivider />}
      {others.length > 0 && (
        <section className="home-sec wrap reveal">
          <SecHead title="Fitur lainnya" text="Buat kamu yang mau ikut jalan-jalan, bukan cuma nonton." />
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
                      <small>{t("Sudah · Wishlist 2027")}</small>
                    </div>
                  )}
                  <span className="feat-go">{t(o.key === "mymap" ? "Bikin petaku" : o.key === "pool" ? "Lihat open trip" : o.key === "tips" ? "Baca semua tips" : "Buka")}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <RouteDivider flip />
      <section className="about wrap reveal" id="tentang">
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
            {contact && <a className="btn-solid" href={contact} target="_blank" rel="noopener noreferrer">{t(mail ? "Kirim email" : "Kirim DM Instagram")}</a>}
            {mail && <small>{mail}</small>}
          </div>
        </div>
      </section>
    </>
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

export default function PublicView({ data, map, world, page = "home", initialNav = {} }) {
  const { profile, products, destinations } = data;
  const events = data.events || [];
  const edu = data.edu || [];
  const trips = data.trips || [];
  const tips = data.tips || [];
  const pool = data.pool || [];
  const visited = destinations.filter((d) => d.visited ?? d.type === "visited");
  const recommended = destinations.filter((d) => d.recommended ?? d.type === "recommended");
  const router = useRouter();
  const t = useT();
  const tt = t; // dipakai di dalam .map((t) => ...) yang menamai tab "t"

  const tab = page;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");
  const [eduCat, setEduCat] = useState("Semua");
  const [nav, setNav] = useState(initialNav);
  const [tripOpen, setTripOpen] = useState(initialNav.trip || "");
  const openTrip = (slug) => {
    setTripOpen(slug);
    window.history.replaceState(null, "", slug ? `?trip=${encodeURIComponent(slug)}` : window.location.pathname);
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
  const fallback = [profile.tiktok, profile.instagram].filter((u) => u && !/^https?:\/\/(www\.)?(tiktok|instagram)\.com\/?$/i.test(u)).join(" ");

  const socials = ["instagram", "tiktok", "youtube"].filter((k) => profile[k]);
  const current = TABS.find((t) => t.key === tab);
  const tabs = TABS.filter((t) => (t.key !== "events" || events.length) && (t.key !== "edu" || edu.length) && (t.key !== "itinerary" || trips.length) && (t.key !== "tips" || tips.length || profile.formTips) && (t.key !== "pool" || pool.length || profile.formTrip));
  const navTabs = tabs.filter((t) => !t.more);

  const pickPin = (p) => {
    const slug = TABS.find((t) => t.key === p.type)?.slug || "dikunjungi";
    router.push(`/${slug}?negara=${encodeURIComponent(p.country)}&kota=${encodeURIComponent(p.city)}`);
  };

  // Kuliner yang di-approve (ditandai Rekomendasi / Pilihan) dan sudah didatangi
  const foodPicks = destinations.filter((d) => d.category === "kuliner" && d.recommended).length;
  const cityCount = (list) => new Set(list.map((d) => `${d.country}|${d.city}`.trim().toLowerCase())).size;
  const count = { food: foodPicks, visited: cityCount(visited), recommended: cityCount(recommended), products: products.length, events: events.filter((e) => !e.end || e.end >= todayWIB()).length, edu: edu.length, itinerary: trips.length, tips: tips.length, pool: pool.length };
  const unit = { tips: "tips", pool: "open trip", mymap: "", itinerary: "trip", products: "produk", events: "event", edu: "materi" };

  // Isi breadcrumb untuk halaman selain beranda
  const crumbs = [{ label: t("Beranda"), href: "/" }];
  if (current) {
    const destPage = tab === "visited" || tab === "recommended";
    const deeper = (destPage && nav.country) || (tab === "itinerary" && trips.some((x) => x.slug === tripOpen));
    crumbs.push({ label: t(current.label), href: `/${current.slug}`, onClick: deeper ? () => (destPage ? setNav({}) : openTrip("")) : undefined });
    if (destPage && nav.country) {
      crumbs.push({ label: nav.country, onClick: nav.city ? () => setNav({ country: nav.country }) : undefined });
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

      <nav className="topnav" aria-label="Menu">
        <Link href="/" className={tab === "home" ? "active" : ""}>
          <span aria-hidden>🏠</span>
          <span className="lbl-long">{t("Beranda")}</span>
          <span className="lbl-short">{t("Beranda")}</span>
        </Link>
        {navTabs.concat(current?.more ? [current] : []).map((t) => (
          <Link key={t.key} href={`/${t.slug}`} className={tab === t.key ? "active" : ""}>
            <span aria-hidden>{t.icon}</span>
            <span className="lbl-long">{tt(t.label)}</span>
            <span className="lbl-short">{tt(t.short)}</span>
          </Link>
        ))}
        <LangSwitch />
      </nav>

      {tab === "home" ? (
        <HomeView profile={profile} map={map} pickPin={pickPin} recommended={recommended} trips={trips} products={products} tabs={tabs} count={count} socials={socials} by={by} tips={tips} pool={pool} />
      ) : (
        <>
          <header className="page-head wrap">
            <Link href="/" className="mini-profile">
              <img src={profile.avatar} alt="" onError={hide} />
              <span><b>{profile.name}</b>{profile.handle && <small>{profile.handle}</small>}</span>
            </Link>
          </header>

          <section className="wrap content page">
            <Breadcrumb items={crumbs} />
            <div className="content-head">
              <h2>{current.icon} {t(current.title, { by })} {tab !== "mymap" && <span className="count">{count[tab]} {t(unit[tab] || "kota")}</span>}</h2>
            </div>
            {!current.noSearch && <label className="search">
              {Icon.search}
              <input placeholder={t(current.ph)} value={q} onChange={(e) => setQ(e.target.value)} />
              {q && <button type="button" className="clear" onClick={() => setQ("")} aria-label={t("Hapus pencarian")}>×</button>}
            </label>}

            {tab === "visited" && <DestBrowser items={visited} nav={nav} setNav={setNav} q={q} by={by} fallback={fallback} />}
            {tab === "recommended" && <p className="page-intro">{t("Cuma tempat wisata dan kuliner yang udah dicoba dan di-approve {by}.", { by })}</p>}
            {tab === "recommended" && <DestBrowser items={recommended} nav={nav} setNav={setNav} q={q} by={by} fallback={fallback} />}

            {tab === "products" && (
              <>
                <div className="chips">
                  {categories.map((c) => (
                    <button key={c} className={cat === c ? "active" : ""} onClick={() => setCat(c)}>{c === "Semua" ? t(c) : c}</button>
                  ))}
                </div>
                {filteredProducts.length ? (
                  <div className="prod-grid">{filteredProducts.map((p) => <ProductCard key={p.id} p={p} />)}</div>
                ) : <p className="empty">{q ? t("Produk “{q}” tidak ditemukan.", { q }) : t("Belum ada produk.")}</p>}
                <p className="disclaimer">{t("Beberapa link di atas adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏")}</p>
              </>
            )}

            {tab === "itinerary" && <Itinerary trips={trips} q={q} by={by} open={tripOpen} onOpen={openTrip} />}

            {tab === "tips" && <TipsView tips={tips} q={q} formLink={profile.formTips} />}
            {tab === "pool" && <PoolView pool={pool} q={q} formLink={profile.formTrip} />}
            {tab === "mymap" && world && <MyMapView world={world} />}

            {tab === "events" && <EventList events={events} q={q} />}

            {tab === "edu" && (
              <>
                {eduCats.length > 2 && (
                  <div className="chips">
                    {eduCats.map((c) => (
                      <button key={c} className={eduCat === c ? "active" : ""} onClick={() => setEduCat(c)}>{c === "Semua" ? t(c) : c}</button>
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
