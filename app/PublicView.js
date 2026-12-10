"use client";
import { useMemo, useState } from "react";
import { SHOP_COLORS } from "@/lib/shops";
import WorldMap from "./WorldMap";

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

const TABS = [
  { key: "visited", icon: "🗺️", label: "Sudah Dikunjungi", short: "Dikunjungi", title: "Jejak Perjalanan", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "recommended", icon: "🔥", label: "Rekomendasi", short: "Rekomendasi", title: "Rekomendasi Lagi Trending", ph: "Cari negara, kota, kuliner, tempat wisata…" },
  { key: "products", icon: "🛍️", label: "Barang Favorit", short: "Barang", title: "Barang Favorit", ph: "Cari barang… (koper, adapter, sunscreen)" },
];

export function fmtDate(d) {
  if (!d) return "";
  if (!/^\d{4}-\d{1,2}/.test(d)) return d;
  const [y, m] = d.split("-");
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${bulan[Number(m) - 1] || ""} ${y}`;
}

const hide = (e) => (e.currentTarget.style.visibility = "hidden");

function Rating({ n, by }) {
  if (!n) return null;
  return (
    <span className="rating" title={`Rating by ${by}`}>
      <b>★ {String(n).replace(".", ",")}</b><span>/5 · Rating by {by}</span>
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
  return linksOf(links).map((u, i) => {
    const p = platform(u);
    return (
      <a key={i} className={`btn-link ${p.cls}`} href={u} target="_blank" rel="noopener noreferrer">
        {p.icon}{p.icon ? (p.profile ? `Lihat ${p.name}` : `Tonton di ${p.name}`) : "Lihat konten →"}
      </a>
    );
  });
}

function PlaceCard({ d, by, showWhere, fallback }) {
  return (
    <article className="place">
      {d.image && <div className="place-img" style={{ backgroundImage: `url(${d.image})` }} />}
      <div className="place-body">
        <div className="place-top">
          <span className="tags">
            <span className={`kat ${d.category}`}>{d.category === "kuliner" ? "🍜 Kuliner" : "📍 Wisata"}</span>
            {d.recommended && <span className="kat trend">🔥 Trending</span>}
          </span>
          {showWhere && <span className="where">{d.city}, {d.country}</span>}
        </div>
        <h4>{d.name}</h4>
        {d.description && <p className="desc">{d.description}</p>}
        <Rating n={d.rating} by={by} />
        <div className="place-actions">
          {d.maps && <a className="btn-maps" href={d.maps} target="_blank" rel="noopener noreferrer">{Icon.pin} Buka di Maps</a>}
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
          ▶ Lihat konten
        </a>
      )}
      <span className="area-text"><b>{title}</b><small>{sub}</small></span>
    </div>
  );
}

function DestBrowser({ items, nav, setNav, q, by, fallback }) {
  const { country, city, sub } = nav;
  if (q) {
    const t = q.trim().toLowerCase();
    const res = items.filter((d) => `${d.name} ${d.city} ${d.country} ${d.description}`.toLowerCase().includes(t));
    return res.length ? (
      <div className="place-grid">{res.map((d) => <PlaceCard key={d.id} d={d} by={by} fallback={fallback} showWhere />)}</div>
    ) : <p className="empty">Tidak ada hasil untuk “{q}”.</p>;
  }
  if (!items.length) return <p className="empty">Belum ada destinasi.</p>;

  const crumbs = (
    <div className="crumbs">
      <button onClick={() => setNav({})}>🌏 Semua Negara</button>
      {country && <><span>›</span><button onClick={() => setNav({ country })} disabled={!city}>{country}</button></>}
      {city && <><span>›</span><b>{city}</b></>}
    </div>
  );

  if (!country) {
    return (
      <div className="area-grid">
        {groupBy(items, "country").map(([c, list]) => {
          const nCity = new Set(list.map((x) => x.city)).size;
          return <AreaCard key={c} title={c} sub={`${nCity} kota · ${list.length} tempat`} image={firstImage(list)} content={bestContent(list, fallback)} onClick={() => setNav({ country: c })} />;
        })}
      </div>
    );
  }

  const inCountry = items.filter((x) => x.country === country);
  if (!city) {
    return (
      <>
        {crumbs}
        <div className="area-grid">
          {groupBy(inCountry, "city").map(([c, list]) => {
            const k = list.filter((x) => x.category === "kuliner").length;
            return <AreaCard key={c} title={c} sub={`${k} kuliner · ${list.length - k} wisata`} image={firstImage(list)} content={bestContent(list, fallback)} onClick={() => setNav({ country, city: c })} />;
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
      {crumbs}
      <div className="subtabs">
        <button className={active === "wisata" ? "active" : ""} onClick={() => setNav({ country, city, sub: "wisata" })}>📍 Destinasi Wisata <span>{wisata.length}</span></button>
        <button className={active === "kuliner" ? "active" : ""} onClick={() => setNav({ country, city, sub: "kuliner" })}>🍜 Kuliner <span>{kuliner.length}</span></button>
      </div>
      {list.length ? (
        <div className="place-grid">{list.map((d) => <PlaceCard key={d.id} d={d} by={by} fallback={fallback} />)}</div>
      ) : <p className="empty">Belum ada {active === "kuliner" ? "kuliner" : "destinasi wisata"} di {city}.</p>}
    </>
  );
}

function ProductCard({ p }) {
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
          <span className="buy" style={{ background: color }}>Beli di {p.shop === "Lainnya" ? "Toko" : p.shop}</span>
        </div>
      </div>
    </a>
  );
}

export default function PublicView({ data, map }) {
  const { profile, products, destinations } = data;
  const visited = destinations.filter((d) => d.visited ?? d.type === "visited");
  const recommended = destinations.filter((d) => d.recommended ?? d.type === "recommended");

  const [tab, setTab] = useState("visited");
  const [queries, setQueries] = useState({ visited: "", recommended: "", products: "" });
  const [cat, setCat] = useState("Semua");
  const q = queries[tab];
  const setQ = (v) => setQueries((s) => ({ ...s, [tab]: v }));

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products]
  );
  const match = (text) => !q || text.toLowerCase().includes(q.trim().toLowerCase());
  const filteredProducts = products.filter(
    (p) => (cat === "Semua" || p.category === cat) && match(`${p.title} ${p.category} ${p.shop} ${p.note}`)
  );
  const [nav, setNavAll] = useState({ visited: {}, recommended: {} });
  const setNavFor = (key) => (v) => setNavAll((s) => ({ ...s, [key]: v }));
  const by = profile.ratingBy || "Aldo";
  const fallback = [profile.tiktok, profile.instagram].filter((u) => u && !/^https?:\/\/(www\.)?(tiktok|instagram)\.com\/?$/i.test(u)).join(" ");

  const socials = ["instagram", "tiktok", "youtube"].filter((k) => profile[k]);
  const current = TABS.find((t) => t.key === tab);

  const go = (key) => {
    setTab(key);
    document.getElementById("konten")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pickCountry = (c) => {
    const type = c.s === "recommended" ? "recommended" : "visited";
    setQueries((s) => ({ ...s, [type]: "" }));
    setNavAll((s) => ({ ...s, [type]: { country: c.label } }));
    setTab(type);
  };
  const pickPin = (p) => {
    setQueries((s) => ({ ...s, [p.type]: "" }));
    setNavAll((s) => ({ ...s, [p.type]: { country: p.country, city: p.city } }));
    go(p.type);
  };

  const cityCount = (list) => new Set(list.map((d) => `${d.country}|${d.city}`.trim().toLowerCase())).size;
  const count = { visited: cityCount(visited), recommended: cityCount(recommended), products: products.length };

  return (
    <main>
      {data.error && <p className="sheet-err">{data.error}</p>}

      <nav className="topnav" aria-label="Menu">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? "active" : ""} onClick={() => go(t.key)}>
            <span aria-hidden>{t.icon}</span>
            <span className="lbl-long">{t.label}</span>
            <span className="lbl-short">{t.short}</span>
          </button>
        ))}
      </nav>

      <header className="hero" style={{ backgroundImage: profile.cover ? `url(${profile.cover})` : undefined }}>
        <div className="hero-shade" />
      </header>

      <section className="profile wrap">
        <img className="avatar" src={profile.avatar} alt="" onError={hide} />
        <h1>{profile.name}</h1>
        {profile.handle && <p className="handle">{profile.handle}</p>}
        {profile.bio && <p className="bio">{profile.bio}</p>}
        {profile.location && <p className="home">{Icon.pin} {profile.location}</p>}
        <div className="socials">
          {socials.map((k) => (
            <a key={k} href={profile[k]} target="_blank" rel="noopener noreferrer" aria-label={k}>{Icon[k]}</a>
          ))}
          {profile.email && <a href={`mailto:${profile.email}`} aria-label="email">{Icon.email}</a>}
        </div>
        <div className="stats">
          <div><b>{map.countryCount}</b><span>Negara</span></div>
          <div><b>{count.visited}</b><span>Kota</span></div>
          <div><b>{products.length}</b><span>Rekomendasi Produk</span></div>
        </div>
      </section>

      <WorldMap map={map} onPickCity={pickPin} onPickCountry={pickCountry} />

      <section id="konten" className="wrap content">
        <div className="content-head">
          <h2>{current.icon} {current.title} <span className="count">{count[tab]} {tab === "products" ? "produk" : "kota"}</span></h2>
        </div>
        <label className="search">
          {Icon.search}
          <input placeholder={current.ph} value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="clear" onClick={() => setQ("")} aria-label="Hapus pencarian">×</button>}
        </label>

        {tab === "visited" && <DestBrowser items={visited} nav={nav.visited} setNav={setNavFor("visited")} q={q} by={by} fallback={fallback} />}
        {tab === "recommended" && <DestBrowser items={recommended} nav={nav.recommended} setNav={setNavFor("recommended")} q={q} by={by} fallback={fallback} />}

        {tab === "products" && (
          <>
            <div className="chips">
              {categories.map((c) => (
                <button key={c} className={cat === c ? "active" : ""} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            {filteredProducts.length ? (
              <div className="prod-grid">{filteredProducts.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            ) : <p className="empty">{q ? `Produk “${q}” tidak ditemukan.` : "Belum ada produk."}</p>}
            <p className="disclaimer">Beberapa link di atas adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏</p>
          </>
        )}
      </section>

      <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}</footer>
    </main>
  );
}
