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
const TINTS = ["#e3efec", "#f7e3da", "#efe6d3", "#e6e7f2", "#f2e4ec", "#e4eedd"];
const tintOf = (s) => TINTS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export function TipsView({ tips, q, formLink }) {
  const tr = useT();
  const regions = useMemo(() => {
    const m = new Map();
    for (const t of tips) m.set(t.region, (m.get(t.region) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [tips]);
  const [region, setRegion] = useState("Semua");
  const s = q.trim().toLowerCase();
  const list = tips.filter((t) => (region === "Semua" || t.region === region) && (!s || `${t.region} ${t.country} ${t.category} ${t.text} ${t.from}`.toLowerCase().includes(s)));

  return (
    <>
      <div className="howto">
        <p>{tr("Tips singkat dari orang yang sudah pernah ke sana. Pilih negara di bawah, lalu baca kartunya satu per satu.")}</p>
        {formLink && <a className="btn primary" href={formLink} target="_blank" rel="noopener noreferrer">{tr("Kirim tips kamu")}</a>}
      </div>
      {regions.length > 1 && (
        <div className="chips" role="group" aria-label={tr("Pilih negara")}>
          <button className={region === "Semua" ? "active" : ""} onClick={() => setRegion("Semua")}>{tr("Semua")} <span className="chip-n">{tips.length}</span></button>
          {regions.map(([r, n]) => (
            <button key={r} className={region === r ? "active" : ""} onClick={() => setRegion(r)}>{r} <span className="chip-n">{n}</span></button>
          ))}
        </div>
      )}
      {!list.length && <p className="empty">{q ? tr("Tips “{q}” tidak ditemukan.", { q }) : tr("Belum ada tips.")}</p>}
      <div className="tip-wall">
        {list.map((t) => (
          <article key={t.id} className="tip-card" style={{ "--tint": tintOf(t.category) }}>
            <p className="tip-meta"><b>{t.region}</b><span>{t.category}</span></p>
            <p className="tip-text">{t.text}</p>
            {(t.from || t.link) && (
              <p className="tip-from">
                {t.from && <span>{t.from}</span>}
                {t.link && <a href={t.link} target="_blank" rel="noopener noreferrer">{tr("sumber")}</a>}
              </p>
            )}
          </article>
        ))}
      </div>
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
  const B = tr.months;
  return (
    <>
      <div className="howto">
        <p>{tr("Mau jalan tapi nggak ada teman? Pilih trip di bawah, klik Gabung untuk masuk grup, lalu kenalan dulu sama host dan peserta lain sebelum bayar.")}</p>
        {formLink && <a className="btn" href={formLink} target="_blank" rel="noopener noreferrer">{tr("Ajukan trip kamu")}</a>}
      </div>
      {upcoming.length ? (
        <div className="trips-list">
          {upcoming.map((o) => {
            const full = o.quota > 0 && o.joined >= o.quota;
            const closed = full || /tutup|penuh|closed|full/i.test(o.status);
            const left = o.quota > 0 ? Math.max(0, o.quota - o.joined) : null;
            const [y, m, d] = (o.start || "").split("-").map(Number);
            return (
              <article key={o.id} className={`trip-row${closed ? " closed" : ""}`}>
                <div className="trip-date" aria-hidden={!o.start}>
                  {o.start ? <><b>{d}</b><span>{B[m - 1]} {y}</span></> : <span>{tr("Tanggal menyusul")}</span>}
                </div>
                <div className="trip-info">
                  <h4>{o.title}</h4>
                  <p className="trip-sub">{[o.destination, o.start ? fmtRange(o.start, o.end, B) : o.dateText].filter(Boolean).join(" · ")}</p>
                  {o.description && <p className="trip-desc">{o.description}</p>}
                  {o.host && <p className="trip-host">{tr("Host: {h}", { h: o.host })}</p>}
                </div>
                <div className="trip-act">
                  {o.price && <p className="trip-price"><span>{tr("Perkiraan biaya")}</span><b>{o.price}</b></p>}
                  {left !== null && (
                    <div className="seats" aria-label={tr("{j} dari {q} kursi terisi", { j: o.joined, q: o.quota })}>
                      <div className="seat-dots">{Array.from({ length: Math.min(o.quota, 16) }, (_, i) => <i key={i} className={i < o.joined ? "on" : ""} />)}</div>
                      <small>{closed ? tr("Penuh") : tr("{n} kursi lagi", { n: left })}</small>
                    </div>
                  )}
                  {o.link && !closed ? <a className="btn-solid" href={o.link} target="_blank" rel="noopener noreferrer">{tr("Gabung trip")}</a> : closed && <span className="trip-closed">{tr("Pendaftaran ditutup")}</span>}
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
  const [places, setPlaces] = useState([]); // [{ n: "Danau Toba", done: false }]
  const [draft, setDraft] = useState("");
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
    if (h.get("v") || h.get("w") || h.get("p")) {
      const m = {};
      for (const [k, t] of [["v", "v"], ["w", "w"]])
        for (const n of (h.get(k) || "").split(".").filter(Boolean)) if (countries[+n]) m[countries[+n].id] = t;
      setMarks(m);
      setName(h.get("n") || "");
      setPlaces((h.get("p") || "").split("|").filter(Boolean).map((x) => ({ n: x.replace(/^\+/, ""), done: x.startsWith("+") })));
      setShared(true);
    } else {
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || "{}");
        setMarks(s.marks || {});
        setName(s.name || "");
        setPlaces(Array.isArray(s.places) ? s.places : []);
      } catch {}
    }
    setLoaded(true);
  }, [countries]);
  useEffect(() => {
    if (loaded && !shared) localStorage.setItem(KEY, JSON.stringify({ marks, name, places }));
  }, [marks, name, places, loaded, shared]);

  const addPlace = (n) => {
    const v = String(n || "").trim().slice(0, 40);
    if (!v) return;
    setPlaces((ps) => (ps.some((p) => p.n.toLowerCase() === v.toLowerCase()) ? ps : [...ps, { n: v, done: false }]));
    setDraft("");
  };
  const togglePlace = (i) => setPlaces((ps) => ps.map((p, j) => (j === i ? { ...p, done: !p.done } : p)));
  const removePlace = (i) => setPlaces((ps) => ps.filter((_, j) => j !== i));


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
  const hasAny = visited.length > 0 || wish.length > 0 || places.length > 0;

  const shareUrl = () => {
    const enc = (list) => list.map((c) => idx[c.id]).join(".");
    const p = new URLSearchParams({ v: enc(visited), w: enc(wish) });
    if (name) p.set("n", name);
    if (places.length) p.set("p", places.map((x) => (x.done ? "+" : "") + x.n.replace(/\|/g, "/")).join("|"));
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
    const want = places.filter((x) => !x.done).map((x) => x.n);
    if (want.length) {
      g.fillStyle = "#1d2a2f"; g.font = "600 32px 'Plus Jakarta Sans', sans-serif";
      const line = want.slice(0, 6).join(" · ") + (want.length > 6 ? ` +${want.length - 6}` : "");
      const words = line.split(" "); let row = "", yy = 320 + mh + 250;
      for (const w of words) { const t2 = row ? row + " " + w : w; if (g.measureText(t2).width > S - 140) { g.fillText(row, S / 2, yy); row = w; yy += 46; } else row = t2; }
      if (row) g.fillText(row, S / 2, yy);
    }
    g.fillStyle = "#5f6e73"; g.font = "500 30px 'Plus Jakarta Sans', sans-serif";
    g.fillText(window.location.host + window.location.pathname, S / 2, 1350 - 60);
    const a = document.createElement("a");
    a.download = "peta-perjalanan.png";
    a.href = cv.toDataURL("image/png");
    a.click();
  };

  const s = find.trim().toLowerCase();
  const matches = s ? countries.filter((c) => c.name.toLowerCase().includes(s) || c.id.toLowerCase().includes(s)).slice(0, 8) : [];

  const SUGGEST = ["Danau Toba", "Labuan Bajo", "Raja Ampat", "Bromo", "Kyoto", "Cappadocia"].filter((x) => !places.some((p) => p.n.toLowerCase() === x.toLowerCase()));

  return (
    <div className="mymap">
      {shared ? (
        <div className="howto">
          <p>{tr("Ini peta perjalanan {name}. Mau bikin punyamu sendiri?", { name: name || tr("teman kamu") })}</p>
          <a className="btn primary" href={window.location.pathname} onClick={() => { window.location.hash = ""; }}>{tr("Bikin petaku")}</a>
        </div>
      ) : (
        <p className="page-intro">{tr("Bikin peta perjalananmu sendiri dalam 3 langkah. Semua tersimpan di HP/browser kamu, tanpa login.")}</p>
      )}

      <section className="step">
        {!shared && <h3 className="step-title"><span>1</span>{tr("Tandai negara di peta")}</h3>}
        {!shared && (
          <>
            <p className="step-help">{tr("Pilih mode dulu, lalu klik negaranya di peta atau cari namanya.")}</p>
            <div className="mymap-tools">
              <div className="seg">
                <button className={mode === "v" ? "active" : ""} onClick={() => setMode("v")}>{tr("Sudah dikunjungi")}</button>
                <button className={mode === "w" ? "active w" : ""} onClick={() => setMode("w")}>{tr("Wishlist {y}", { y: YEAR })}</button>
              </div>
              <label className="search small">
                <input placeholder={tr("Cari negara…")} value={find} onChange={(e) => setFind(e.target.value)} aria-label={tr("Cari negara…")} />
              </label>
            </div>
            {matches.length > 0 && (
              <div className="chips">
                {matches.map((c) => (
                  <button key={c.id} className={marks[c.id] ? `active ${marks[c.id]}` : ""} onClick={() => { toggle(c.id); setFind(""); }}>
                    {marks[c.id] === "v" ? "✓ " : marks[c.id] === "w" ? "★ " : "+ "}{cname(c)}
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
          <div className="w"><b>{wish.length}</b><span>{tr("negara wishlist {y}", { y: YEAR })}</span></div>
          <div className="pl"><b>{places.filter((x) => !x.done).length}</b><span>{tr("tempat impian")}</span></div>
        </div>
        {(visited.length > 0 || wish.length > 0) && (
          <div className="mymap-lists">
            {visited.length > 0 && <p><b>{tr("Sudah:")}</b> {visited.map(cname).join(", ")}</p>}
            {wish.length > 0 && <p><b>{tr("Wishlist {y}:", { y: YEAR })}</b> {wish.map(cname).join(", ")}</p>}
          </div>
        )}
      </section>

      <section className="step">
        {!shared && <h3 className="step-title"><span>2</span>{tr("Tulis tempat impianmu")}</h3>}
        {shared && places.length > 0 && <h3 className="step-title">{tr("Tempat impian")}</h3>}
        {!shared && (
          <>
            <p className="step-help">{tr("Nggak cuma negara: tulis kota, danau, pulau, atau tempat terpencil yang mau kamu datangi.")}</p>
            <form className="place-add" onSubmit={(e) => { e.preventDefault(); addPlace(draft); }}>
              <input value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} placeholder={tr("mis. Danau Toba")} aria-label={tr("Nama tempat")} />
              <button className="btn primary" type="submit" disabled={!draft.trim()}>{tr("Tambah")}</button>
            </form>
            {SUGGEST.length > 0 && (
              <div className="chips small">
                <span className="chips-label">{tr("Ide:")}</span>
                {SUGGEST.map((x) => <button key={x} type="button" onClick={() => addPlace(x)}>+ {x}</button>)}
              </div>
            )}
          </>
        )}
        {places.length > 0 && (
          <ul className="place-list">
            {places.map((p, i) => (
              <li key={p.n} className={p.done ? "done" : ""}>
                <label>
                  <input type="checkbox" checked={p.done} disabled={shared} onChange={() => togglePlace(i)} />
                  <span>{p.n}</span>
                </label>
                <small>{tr(p.done ? "sudah ke sini" : "wishlist {y}", { y: YEAR })}</small>
                {!shared && <button type="button" className="place-del" onClick={() => removePlace(i)} aria-label={tr("Hapus {n}", { n: p.n })}>×</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {!shared && (
        <section className="step">
          <h3 className="step-title"><span>3</span>{tr("Simpan dan bagikan")}</h3>
          <p className="step-help">{tr("Simpan jadi gambar buat story, atau salin link supaya temanmu bisa lihat petamu.")}</p>
          <div className="mymap-share">
            <label className="field">
              <span>{tr("Nama kamu (buat judul gambar)")}</span>
              <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={tr("mis. Rina")} />
            </label>
            <div className="mymap-btns">
              <button className="btn primary" onClick={saveImage} disabled={!hasAny}>{tr("Simpan gambar")}</button>
              <button className="btn" onClick={copyLink} disabled={!hasAny}>{tr(copied ? "Link disalin" : "Salin link")}</button>
              {hasAny && <button className="btn" onClick={() => { setMarks({}); setPlaces([]); }}>{tr("Reset")}</button>}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
