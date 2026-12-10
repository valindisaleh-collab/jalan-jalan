"use client";
import { useMemo, useState } from "react";
import { SHOP_COLORS } from "@/lib/shops";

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
};

function fmtDate(d) {
  if (!d) return "";
  const [y, m] = d.split("-");
  if (!m) return y;
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${bulan[Number(m) - 1] || ""} ${y}`;
}

function Stars({ n }) {
  if (!n) return null;
  return <span className="stars" aria-label={`${n} dari 5`}>{"★".repeat(n)}<span className="dim">{"★".repeat(5 - n)}</span></span>;
}

function DestCard({ d }) {
  const Wrap = d.link ? "a" : "div";
  const props = d.link ? { href: d.link, target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Wrap className="dest" {...props}>
      <div className="dest-img" style={{ backgroundImage: `url(${d.image})` }}>
        {d.date && <span className="chip-date">{fmtDate(d.date)}</span>}
      </div>
      <div className="dest-body">
        <h3>{d.name}</h3>
        <p className="loc">{Icon.pin} {d.location}</p>
        <Stars n={Number(d.rating)} />
        {d.description && <p className="desc">{d.description}</p>}
        {d.link && <span className="more">Lihat konten →</span>}
      </div>
    </Wrap>
  );
}

function ProductCard({ p }) {
  const color = SHOP_COLORS[p.shop] || SHOP_COLORS.Lainnya;
  return (
    <a className="prod" href={`/go/${p.id}`} target="_blank" rel="nofollow sponsored noopener">
      <div className="prod-img">
        {p.image ? <img src={p.image} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = "hidden")} /> : <div className="noimg">🧳</div>}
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

export default function PublicView({ data }) {
  const { profile, products, destinations } = data;
  const visited = destinations.filter((d) => d.type === "visited").sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const recommended = destinations.filter((d) => d.type === "recommended");
  const sortedProducts = [...products].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const [tab, setTab] = useState("visited");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products]
  );
  const filtered = sortedProducts.filter(
    (p) =>
      (cat === "Semua" || p.category === cat) &&
      (!q || `${p.title} ${p.category} ${p.shop}`.toLowerCase().includes(q.toLowerCase()))
  );

  const places = new Set(visited.map((d) => (d.location || "").split(",").pop().trim()).filter(Boolean));
  const socials = ["instagram", "tiktok", "youtube"].filter((k) => profile[k]);

  return (
    <main>
      <header className="hero" style={{ backgroundImage: `url(${profile.cover})` }}>
        <div className="hero-shade" />
      </header>

      <section className="profile wrap">
        <img className="avatar" src={profile.avatar} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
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
          <div><b>{visited.length}</b><span>Destinasi</span></div>
          <div><b>{places.size}</b><span>Negara/Provinsi</span></div>
          <div><b>{products.length}</b><span>Rekomendasi Produk</span></div>
        </div>
      </section>

      <nav className="tabs wrap">
        {[
          ["visited", "🗺️ Sudah Dikunjungi"],
          ["recommended", "⭐ Rekomendasi Destinasi"],
          ["products", "🛍️ Barang Favorit"],
        ].map(([k, label]) => (
          <button key={k} className={tab === k ? "active" : ""} onClick={() => setTab(k)}>{label}</button>
        ))}
      </nav>

      <section className="wrap content">
        {tab === "visited" && (
          visited.length ? (
            <div className="timeline">{visited.map((d) => <DestCard key={d.id} d={d} />)}</div>
          ) : <p className="empty">Belum ada destinasi.</p>
        )}

        {tab === "recommended" && (
          recommended.length ? (
            <div className="dest-grid">{recommended.map((d) => <DestCard key={d.id} d={d} />)}</div>
          ) : <p className="empty">Belum ada rekomendasi.</p>
        )}

        {tab === "products" && (
          <>
            <input className="search" placeholder="Cari barang… (koper, adapter, sunscreen)" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="chips">
              {categories.map((c) => (
                <button key={c} className={cat === c ? "active" : ""} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            {filtered.length ? (
              <div className="prod-grid">{filtered.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            ) : <p className="empty">Produk tidak ditemukan.</p>}
            <p className="disclaimer">Beberapa link di atas adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏</p>
          </>
        )}
      </section>

      <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}</footer>
    </main>
  );
}
