"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "./Lang";

function fmtRange(start, end, BLN) {
  if (!start) return "";
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = (end || start).split("-").map(Number);
  if (start === end || !end) return `${d1} ${BLN[m1 - 1]} ${y1}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${BLN[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${BLN[m1 - 1]} – ${d2} ${BLN[m2 - 1]} ${y1}`;
  return `${d1} ${BLN[m1 - 1]} ${y1} – ${d2} ${BLN[m2 - 1]} ${y2}`;
}
const todayWIB = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

/* ---------------- Tips dari audience per region ---------------- */
export function TipsView({ tips, q, formLink }) {
  const tr = useT();
  const regions = useMemo(() => {
    const m = new Map();
    for (const t of tips) m.set(t.region, (m.get(t.region) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([r]) => r);
  }, [tips]);
  const [region, setRegion] = useState("Semua");
  const s = q.trim().toLowerCase();
  const list = tips.filter((t) => (region === "Semua" || t.region === region) && (!s || `${t.region} ${t.country} ${t.category} ${t.text} ${t.from}`.toLowerCase().includes(s)));

  // Region → kategori → tips
  const grouped = useMemo(() => {
    const m = new Map();
    for (const t of list) {
      if (!m.has(t.region)) m.set(t.region, new Map());
      const c = m.get(t.region);
      if (!c.has(t.category)) c.set(t.category, []);
      c.get(t.category).push(t);
    }
    return [...m.entries()];
  }, [list]);

  return (
    <>
      <div className="cta-row">
        <p>{tr("Tips dari teman-teman yang udah pernah ke sana, dirapikan per negara/region.")}</p>
        {formLink && <a className="btn primary" href={formLink} target="_blank" rel="noopener noreferrer">{tr("✍️ Kirim tips kamu")}</a>}
      </div>
      {regions.length > 1 && (
        <div className="chips">
          {["Semua", ...regions].map((r) => (
            <button key={r} className={region === r ? "active" : ""} onClick={() => setRegion(r)}>{r === "Semua" ? tr(r) : r}</button>
          ))}
        </div>
      )}
      {!grouped.length && <p className="empty">{q ? tr("Tips “{q}” tidak ditemukan.", { q }) : tr("Belum ada tips.")}</p>}
      {grouped.map(([r, cats]) => (
        <section key={r} className="tip-region">
          <h3>{r}</h3>
          <div className="tip-cats">
            {[...cats.entries()].map(([c, items]) => (
              <div key={c} className="tip-cat">
                <h4>{c} <span>{items.length}</span></h4>
                <ul>
                  {items.map((t) => (
                    <li key={t.id}>
                      {t.text}
                      {(t.from || t.link) && (
                        <small>
                          {t.from && <>— {t.from}</>}
                          {t.link && <> · <a href={t.link} target="_blank" rel="noopener noreferrer">{tr("sumber")}</a></>}
                        </small>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/* ---------------- Trip bareng strangers ---------------- */
export function PoolView({ pool, q, formLink }) {
  const tr = useT();
  const today = todayWIB();
  const s = q.trim().toLowerCase();
  const list = pool.filter((o) => !s || `${o.title} ${o.destination} ${o.host} ${o.description}`.toLowerCase().includes(s));
  const upcoming = list.filter((o) => !o.end || o.end >= today);
  return (
    <>
      <div className="cta-row">
        <p>{tr("Mau jalan tapi nggak ada teman? Gabung open trip di bawah, atau ajukan trip kamu sendiri.")}</p>
        {formLink && <a className="btn primary" href={formLink} target="_blank" rel="noopener noreferrer">{tr("➕ Ajukan trip")}</a>}
      </div>
      {upcoming.length ? (
        <div className="pool-grid">
          {upcoming.map((o) => {
            const full = o.quota > 0 && o.joined >= o.quota;
            const closed = full || /tutup|penuh|closed|full/i.test(o.status);
            const pct = o.quota ? Math.min(100, (o.joined / o.quota) * 100) : 0;
            return (
              <article key={o.id} className="pool">
                {o.image && <div className="place-img" style={{ backgroundImage: `url(${o.image})` }} />}
                <div className="pool-body">
                  <h4>{o.title}</h4>
                  {o.destination && <p className="event-meta">📍 {o.destination}</p>}
                  <p className="event-meta">🗓️ {o.start ? fmtRange(o.start, o.end, tr.months) : o.dateText || tr("Tanggal menyusul")}</p>
                  {o.price && <p className="event-meta">💰 {o.price}</p>}
                  {o.host && <p className="event-meta">🙋 {tr("Host: {h}", { h: o.host })}</p>}
                  {o.description && <p className="desc">{o.description}</p>}
                  {o.quota > 0 && (
                    <div className="slots">
                      <div className="slot-bar"><span style={{ width: `${pct}%` }} /></div>
                      <small>{tr("{j}/{q} orang", { j: o.joined, q: o.quota })} · {closed ? tr("Penuh") : tr("sisa {n} slot", { n: o.quota - o.joined })}</small>
                    </div>
                  )}
                  {o.link && !closed && <a className="btn primary" href={o.link} target="_blank" rel="noopener noreferrer">{tr("Gabung trip")}</a>}
                  {closed && <span className="kat">{tr("Pendaftaran ditutup")}</span>}
                </div>
              </article>
            );
          })}
        </div>
      ) : <p className="empty">{q ? tr("Trip “{q}” tidak ditemukan.", { q }) : tr("Belum ada open trip. Pantau terus ya!")}</p>}
      <p className="disclaimer">{tr("Selalu kenalan dulu lewat grup sebelum berangkat, bayar lewat cara yang aman, dan kabari keluarga soal rencana perjalananmu.")}</p>
    </>
  );
}

/* ---------------- Peta + wishlist audience (tersimpan di HP/browser) ---------------- */
const KEY = "peta-saya-v1";
const YEAR = 2027;

export function MyMapView({ world }) {
  const tr = useT();
  const cname = (c) => (tr.lang === "en" ? c.id : c.name);
  const { width: W, height: H, countries } = world;
  const [marks, setMarks] = useState({}); // id → "v" (sudah) | "w" (wishlist)
  const [mode, setMode] = useState("v");
  const [name, setName] = useState("");
  const [find, setFind] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [shared, setShared] = useState(false);
  const svgRef = useRef(null);

  const idx = useMemo(() => Object.fromEntries(countries.map((c, i) => [c.id, i])), [countries]);

  // Muat dari link bagikan (#v=..&w=..) atau dari penyimpanan browser
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    if (h.get("v") || h.get("w")) {
      const m = {};
      for (const [k, t] of [["v", "v"], ["w", "w"]])
        for (const n of (h.get(k) || "").split(".").filter(Boolean)) if (countries[+n]) m[countries[+n].id] = t;
      setMarks(m);
      setName(h.get("n") || "");
      setShared(true);
    } else {
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || "{}");
        setMarks(s.marks || {});
        setName(s.name || "");
      } catch {}
    }
    setLoaded(true);
  }, [countries]);
  useEffect(() => {
    if (loaded && !shared) localStorage.setItem(KEY, JSON.stringify({ marks, name }));
  }, [marks, name, loaded, shared]);

  const toggle = (id) => {
    if (shared) return;
    setMarks((m) => {
      const n = { ...m };
      if (n[id] === mode) delete n[id];
      else n[id] = mode;
      return n;
    });
  };

  const visited = countries.filter((c) => marks[c.id] === "v");
  const wish = countries.filter((c) => marks[c.id] === "w");
  const pct = Math.round((visited.length / countries.length) * 100);

  const shareUrl = () => {
    const enc = (list) => list.map((c) => idx[c.id]).join(".");
    const p = new URLSearchParams({ v: enc(visited), w: enc(wish) });
    if (name) p.set("n", name);
    return `${window.location.origin}${window.location.pathname}#${p}`;
  };
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt(tr("Salin link ini:"), shareUrl()); }
  };

  // Simpan sebagai gambar (buat story / feed)
  const saveImage = async () => {
    const svg = svgRef.current.cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = "path{fill:#e7dfd2;stroke:#fff;stroke-width:.5}path.v{fill:#0f766e}path.w{fill:#f2704e}";
    svg.prepend(style);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
    const im = new Image();
    await new Promise((r) => { im.onload = r; im.src = url; });
    const S = 1080, cv = document.createElement("canvas");
    cv.width = S; cv.height = 1350;
    const g = cv.getContext("2d");
    g.fillStyle = "#faf6ef"; g.fillRect(0, 0, S, 1350);
    g.fillStyle = "#1d2a2f"; g.textAlign = "center";
    g.font = "800 64px 'Plus Jakarta Sans', sans-serif";
    g.fillText(name ? tr("Peta {name}", { name }) : tr("Peta Perjalananku"), S / 2, 230);
    const mh = (S - 80) * (H / W);
    g.drawImage(im, 40, 320, S - 80, mh);
    URL.revokeObjectURL(url);
    g.font = "700 44px 'Plus Jakarta Sans', sans-serif";
    g.fillStyle = "#0f766e"; g.fillText(tr("✅ {n} negara dikunjungi", { n: visited.length }), S / 2, 320 + mh + 110);
    g.fillStyle = "#f2704e"; g.fillText(tr("✨ {n} negara wishlist {y}", { n: wish.length, y: YEAR }), S / 2, 320 + mh + 180);
    g.fillStyle = "#6b7a80"; g.font = "500 30px 'Plus Jakarta Sans', sans-serif";
    g.fillText(window.location.host + window.location.pathname, S / 2, 1350 - 60);
    const a = document.createElement("a");
    a.download = "peta-perjalanan.png";
    a.href = cv.toDataURL("image/png");
    a.click();
  };

  const s = find.trim().toLowerCase();
  const matches = s ? countries.filter((c) => c.name.toLowerCase().includes(s) || c.id.toLowerCase().includes(s)).slice(0, 8) : [];

  return (
    <div className="mymap">
      {shared ? (
        <div className="cta-row">
          <p>{tr("Ini peta perjalanan {name}. Mau bikin punyamu sendiri?", { name: name || tr("teman kamu") })}</p>
          <a className="btn primary" href={window.location.pathname} onClick={() => { window.location.hash = ""; }}>{tr("Bikin petaku")}</a>
        </div>
      ) : (
        <>
          <p className="mymap-intro">{tr("Tandai negara yang udah kamu datangi dan wishlist {y}-mu. Datanya tersimpan di HP/browser kamu, tanpa login.", { y: YEAR })}</p>
          <div className="mymap-tools">
            <div className="seg">
              <button className={mode === "v" ? "active" : ""} onClick={() => setMode("v")}>{tr("✅ Sudah dikunjungi")}</button>
              <button className={mode === "w" ? "active w" : ""} onClick={() => setMode("w")}>{tr("✨ Wishlist {y}", { y: YEAR })}</button>
            </div>
            <label className="search small">
              <input placeholder={tr("Cari negara…")} value={find} onChange={(e) => setFind(e.target.value)} />
            </label>
          </div>
          {matches.length > 0 && (
            <div className="chips">
              {matches.map((c) => (
                <button key={c.id} className={marks[c.id] ? `active ${marks[c.id]}` : ""} onClick={() => { toggle(c.id); setFind(""); }}>
                  {marks[c.id] === "v" ? "✅ " : marks[c.id] === "w" ? "✨ " : "+ "}{cname(c)}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="map-card mymap-card">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr("Peta negara")}>
          {countries.map((c) => (
            <path key={c.id} d={c.d} className={marks[c.id] || ""} onClick={() => toggle(c.id)}>
              <title>{cname(c)}</title>
            </path>
          ))}
        </svg>
      </div>

      <div className="mymap-stats">
        <div><b>{visited.length}</b><span>{tr("negara dikunjungi · {p}% dunia", { p: pct })}</span></div>
        <div className="w"><b>{wish.length}</b><span>{tr("wishlist {y}", { y: YEAR })}</span></div>
      </div>

      {(visited.length > 0 || wish.length > 0) && (
        <div className="mymap-lists">
          {visited.length > 0 && <p><b>{tr("✅ Sudah:")}</b> {visited.map(cname).join(", ")}</p>}
          {wish.length > 0 && <p><b>{tr("✨ Wishlist {y}:", { y: YEAR })}</b> {wish.map(cname).join(", ")}</p>}
        </div>
      )}

      {!shared && (
        <div className="mymap-share">
          <label className="field">
            <span>{tr("Nama kamu (buat judul gambar)")}</span>
            <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={tr("mis. Rina")} />
          </label>
          <div className="mymap-btns">
            <button className="btn primary" onClick={saveImage} disabled={!visited.length && !wish.length}>{tr("⬇ Simpan gambar")}</button>
            <button className="btn" onClick={copyLink} disabled={!visited.length && !wish.length}>{tr(copied ? "Link disalin ✓" : "🔗 Salin link")}</button>
            {(visited.length > 0 || wish.length > 0) && <button className="btn" onClick={() => setMarks({})}>{tr("Reset")}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
