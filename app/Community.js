"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "./Lang";
import { SITE_HOST, SITE_URL } from "@/lib/site";
import usePanZoom from "./usePanZoom";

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
const TINTS = ["#e9ffbf", "#f5f5f5", "#f5f5f5", "#e9ffbf", "#f5f5f5", "#f5f5f5"];
const tintOf = (s) => TINTS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export function TipsView({ tips, q }) {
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
        <p>{tr("Tips singkat dari orang yang udah pernah ke sana. Pilih negaranya, lalu baca tipsnya.")}</p>
        <a className="btn-lime" href="/ikutan?dari=tips" data-track="klik_bagikan_tips">{tr("+ Bagikan tipsmu")}</a>
      </div>
      {regions.length > 1 && (
        <div className="chips" role="group" aria-label={tr("Pilih negara")}>
          <button className={region === "Semua" ? "active" : ""} onClick={() => setRegion("Semua")}>{tr("Semua")} <span className="chip-n">{tips.length}</span></button>
          {regions.map(([r, n]) => (
            <button key={r} className={region === r ? "active" : ""} onClick={() => setRegion(r)}>{tr(r)} <span className="chip-n">{n}</span></button>
          ))}
        </div>
      )}
      {!list.length && <p className="empty">{q ? tr("Tips “{q}” tidak ditemukan.", { q }) : tr("Belum ada tips.")}</p>}
      <div className="tip-wall">
        {list.map((t) => (
          <article key={t.id} className="tip-card" style={{ "--tint": tintOf(t.category) }}>
            <p className="tip-meta"><b>{tr(t.region)}</b><span>{tr(t.category)}</span></p>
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
        <p>{tr("Mau jalan tapi nggak ada teman? Pilih trip di bawah, klik Gabung buat masuk grup, terus kenalan dulu sama host dan peserta lain sebelum bayar.")}</p>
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
      ) : <p className="empty">{q ? tr("Trip “{q}” tidak ditemukan.", { q }) : tr("Belum ada open trip. Nanti aku update di sini.")}</p>}
      <p className="disclaimer">{tr("Selalu kenalan dulu lewat grup sebelum berangkat, bayar lewat cara yang aman, dan kabari keluarga soal rencana perjalananmu.")}</p>
    </>
  );
}

/* ---------------- Peta + wishlist audience (tersimpan di HP/browser) ---------------- */
const KEY = "peta-saya-v1";
const YEAR = 2027;

// Poster hasil Peta Saya (1080x1350, pas buat feed/story)
async function drawPoster({ svgEl, W, H, tr, name, visited, places, total, flags = [] }) {
  try { await Promise.all([document.fonts.load("700 80px 'Inter Tight'"), document.fonts.load("800 30px 'Inter Tight'"), document.fonts.load("600 30px 'Inter Tight'")]); } catch {}
  const svg = svgEl.cloneNode(true);
  svg.querySelectorAll("g").forEach((g) => g.removeAttribute("style"));
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", W); svg.setAttribute("height", H);
  const st = document.createElementNS("http://www.w3.org/2000/svg", "style");
  st.textContent = "path{fill:#e9e1d3;stroke:#fff;stroke-width:.6}path.v{fill:#c6f56f}";
  svg.prepend(st);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  const im = new Image();
  await new Promise((r) => { im.onload = r; im.onerror = r; im.src = url; });
  URL.revokeObjectURL(url);
  // Bendera negara yang sudah didatangi (file lokal, jadi aman digambar ke canvas)
  const FMAX = 8;
  const fl = flags.slice(0, FMAX);
  const fimg = await Promise.all(fl.map((f) => new Promise((r) => { if (!f.iso) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `/flags/${f.iso}.svg`; })));

  const S = 1080, SH = 1350, INK = "#161616", TEAL = "#161616", RUST = "#161616", BG = "#ffffff", MUTED = "#666666";
  const SERIF = "'Inter Tight', system-ui, sans-serif", SANS = "'Inter Tight', system-ui, sans-serif";
  const cv = document.createElement("canvas"); cv.width = S; cv.height = SH;
  const g = cv.getContext("2d");
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const fit = (t, max) => { if (g.measureText(t).width <= max) return t; while (t && g.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; };
  g.fillStyle = BG; g.fillRect(0, 0, S, SH);

  // Judul
  g.textAlign = "left"; g.fillStyle = RUST; g.font = `800 24px ${SANS}`;
  g.letterSpacing = "4px"; g.fillText(tr("PETA PERJALANAN").toUpperCase(), 70, 112); g.letterSpacing = "0px";
  g.fillStyle = INK; g.font = `700 78px ${SERIF}`;
  g.fillText(fit(name ? tr("Peta {name}", { name }) : tr("Peta Perjalananku"), 760), 66, 196);

  // Cap tahun (kayak stempel paspor)
  g.save(); g.translate(950, 150); g.rotate(-0.2); g.strokeStyle = RUST; g.fillStyle = RUST;
  g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 74, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  g.textAlign = "center"; g.font = `800 15px ${SANS}`; g.fillText(tr("WISHLIST"), 0, -20);
  g.font = `700 40px ${SERIF}`; g.fillText(String(YEAR), 0, 22); g.restore();

  // Peta
  const done = places.filter((p) => p.done), want = places.filter((p) => !p.done);
  const PMAX = fl.length ? 6 : 8;
  const plist = [...want, ...done].slice(0, PMAX), prow = Math.ceil(plist.length / 2);
  const frow = Math.ceil(fl.length / 4);
  const flagH = fl.length ? 52 + frow * 56 : 0;
  const tickH = places.length ? 96 + prow * 52 + 26 : 0;
  const used = 250 + 40 + 30 + 150 + 30 + (flagH ? flagH + 30 : 0) + (tickH ? tickH + 30 : 0) + 90;
  const mx = 60, mw = S - 120, mh = Math.max(200, Math.min(mw * (H / W), 520, SH - used)), my = 250;
  rr(mx, my, mw, mh + 40, 28); g.fillStyle = "#fff"; g.fill();
  const iw = Math.min(mw - 40, (mh) * (W / H));
  g.drawImage(im, mx + (mw - iw) / 2, my + 20, iw, iw * (H / W));

  // Angka dalam cap
  let y = my + mh + 70;
  const stats = [[visited, tr("negara dikunjungi"), TEAL], [Math.round((visited / total) * 100) + "%", tr("dunia sudah dijelajah"), INK], [want.length, tr("destinasi impian"), RUST]];
  const bw = (S - 120 - 40) / 3;
  stats.forEach(([n, l, c], i) => {
    const x = 60 + i * (bw + 20);
    rr(x, y, bw, 150, 22); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
    rr(x + 8, y + 8, bw - 16, 134, 16); g.lineWidth = 1.5; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]);
    g.textAlign = "center"; g.fillStyle = c; g.font = `700 58px ${SERIF}`; g.fillText(String(n), x + bw / 2, y + 78);
    g.font = `600 21px ${SANS}`; g.fillStyle = MUTED; g.fillText(fit(l, bw - 30), x + bw / 2, y + 114);
  });
  y += 180;

  // Bendera negara yang sudah didatangi
  if (fl.length) {
    g.textAlign = "left"; g.fillStyle = INK; g.font = `800 20px ${SANS}`; g.letterSpacing = "3px";
    g.fillText(tr("SUDAH KE SINI"), 64, y + 22); g.letterSpacing = "0px";
    if (flags.length > fl.length) { g.textAlign = "right"; g.fillStyle = MUTED; g.font = `600 20px ${SANS}`; g.fillText(tr("+{n} negara lagi", { n: flags.length - fl.length }), S - 64, y + 22); }
    const cw3 = (S - 120 - 36) / 4;
    fl.forEach((f, i) => {
      const cx = 60 + (i % 4) * (cw3 + 12), cy = y + 40 + Math.floor(i / 4) * 56;
      rr(cx, cy, cw3, 48, 14); g.fillStyle = "#f4f4f2"; g.fill();
      if (fimg[i]) { g.save(); rr(cx + 12, cy + 9, 40, 30, 5); g.clip(); g.drawImage(fimg[i], cx + 12, cy + 9, 40, 30); g.restore(); rr(cx + 12, cy + 9, 40, 30, 5); g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 1; g.stroke(); }
      g.textAlign = "left"; g.fillStyle = INK; g.font = `700 20px ${SANS}`; g.fillText(fit(f.n, cw3 - 70), cx + 60, cy + 31);
    });
    y += flagH + 30;
  }

  // Tiket destinasi impian
  if (places.length) {
    const list = plist, rows = prow;
    const th = 96 + rows * 52 + 26, tx = 60, tw = S - 120;
    rr(tx, y, tw, th, 26); g.fillStyle = INK; g.fill();
    g.fillStyle = BG; [[tx, y + 64], [tx + tw, y + 64]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(tx + 30, y + 64); g.lineTo(tx + tw - 30, y + 64); g.stroke(); g.setLineDash([]);
    g.textAlign = "left"; g.fillStyle = "#e9ffbf"; g.font = `800 20px ${SANS}`; g.letterSpacing = "3px";
    g.fillText(tr("DESTINASI IMPIAN {y}", { y: YEAR }), tx + 36, y + 42); g.letterSpacing = "0px";
    if (places.length > list.length) { g.textAlign = "right"; g.fillStyle = "rgba(255,255,255,.6)"; g.font = `600 20px ${SANS}`; g.fillText(`+${places.length - list.length}`, tx + tw - 36, y + 42); }
    const cw = (tw - 72) / 2;
    list.forEach((p, i) => {
      const cx = tx + 36 + (i % 2) * cw, cy = y + 112 + Math.floor(i / 2) * 52;
      g.textAlign = "left";
      if (p.done) { g.fillStyle = "#c6f56f"; g.font = `800 24px ${SANS}`; g.fillText("✓", cx, cy); }
      else { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; g.beginPath(); g.arc(cx + 9, cy - 8, 9, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = p.done ? "rgba(255,255,255,.55)" : "#fff"; g.font = `${p.done ? 500 : 700} 28px ${SANS}`;
      g.fillText(fit(p.n, cw - 60), cx + 34, cy);
    });
  }

  g.textAlign = "center"; g.fillStyle = MUTED; g.font = `600 24px ${SANS}`;
  g.fillText(tr("Bikin punyamu di {url}", { url: SITE_HOST + window.location.pathname }), S / 2, SH - 52);
  return cv;
}

export function MyMapView({ world }) {
  const tr = useT();
  const cname = (c) => (tr.lang === "en" ? c.id : c.name);
  const { width: W, height: H, countries } = world;
  const [marks, setMarks] = useState({}); // id → "v" (sudah dikunjungi)
  const [places, setPlaces] = useState([]); // destinasi impian: [{ n: "Danau Toba", done: false }]
  const [draft, setDraft] = useState("");
  const [name, setName] = useState("");
  const [find, setFind] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [shared, setShared] = useState(false);
  const [preview, setPreview] = useState("");
  const zoomRef = useRef(null);
  const svgRef = useRef(null);
  const pz = usePanZoom(svgRef, W, H);
  const zk = pz.t.k, zoomedMap = zk > 1.01;
  // Di HP peta dunia terlalu kecil: mulai dengan zoom ke Asia
  useEffect(() => { if (window.innerWidth <= 640) pz.apply({ k: 2.4, x: W / 2 - 2.4 * W * 0.74, y: H / 2 - 2.4 * H * 0.56 }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const idx = useMemo(() => Object.fromEntries(countries.map((c, i) => [c.id, i])), [countries]);
  const onlyVisited = (m) => Object.fromEntries(Object.entries(m || {}).filter(([, v]) => v === "v"));

  // Muat dari link bagikan (#v=..&p=..) atau dari penyimpanan browser
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    if (h.get("v") || h.get("p")) {
      const m = {};
      for (const n of (h.get("v") || "").split(".").filter(Boolean)) if (countries[+n]) m[countries[+n].id] = "v";
      setMarks(m);
      setName(h.get("n") || "");
      setPlaces((h.get("p") || "").split("|").filter(Boolean).map((x) => ({ n: x.replace(/^\+/, ""), done: x.startsWith("+") })));
      setShared(true);
    } else {
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || "{}");
        setMarks(onlyVisited(s.marks));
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
    setMarks((m) => { const n = { ...m }; if (n[id]) delete n[id]; else n[id] = "v"; return n; });
  };

  const visited = countries.filter((c) => marks[c.id] === "v");
  const pct = Math.round((visited.length / countries.length) * 100);
  const want = places.filter((x) => !x.done);
  const hasAny = visited.length > 0 || places.length > 0;

  const shareUrl = () => {
    const p = new URLSearchParams({ v: visited.map((c) => idx[c.id]).join(".") });
    if (name) p.set("n", name);
    if (places.length) p.set("p", places.map((x) => (x.done ? "+" : "") + x.n.replace(/\|/g, "/")).join("|"));
    return `${SITE_URL}${window.location.pathname}#${p}`;
  };
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt(tr("Salin link ini:"), shareUrl()); }
  };

  const poster = () => drawPoster({ svgEl: svgRef.current, W, H, tr, name, visited: visited.length, places, total: countries.length, flags: visited.map((c) => ({ n: cname(c), iso: c.iso })) });
  // Pratinjau gambar ikut berubah setiap ada perubahan
  useEffect(() => {
    if (!loaded || !hasAny || !svgRef.current) { setPreview(""); return; }
    let live = true;
    const id = setTimeout(async () => { const cv = await poster(); if (live) setPreview(cv.toDataURL("image/jpeg", 0.85)); }, 350);
    return () => { live = false; clearTimeout(id); };
  }, [marks, places, name, loaded, tr.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveImage = async () => {
    const cv = await poster();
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
        {!shared && <h3 className="step-title"><span>1</span>{tr("Tandai negara yang sudah kamu datangi")}</h3>}
        {!shared && (
          <>
            <p className="step-help"><span className="hint-desk">{tr("Klik negaranya di peta, atau cari namanya. Pakai tombol + / − atau geser buat lihat lebih dekat. Klik sekali lagi untuk batal.")}</span><span className="hint-touch">{tr("Ketuk negaranya di peta, atau cari namanya. Cubit atau pakai tombol + / − buat zoom. Ketuk lagi untuk batal.")}</span></p>
            <div className="mymap-tools">
              <label className="search small">
                <input placeholder={tr("Cari negara…")} value={find} onChange={(e) => setFind(e.target.value)} aria-label={tr("Cari negara…")} />
              </label>
            </div>
            {matches.length > 0 && (
              <div className="chips">
                {matches.map((c) => (
                  <button key={c.id} className={marks[c.id] ? "active v" : ""} onClick={() => { toggle(c.id); setFind(""); }}>
                    {marks[c.id] ? "✓ " : "+ "}{cname(c)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className="map-card mymap-card">
          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr("Peta negara")} className={zoomedMap ? "zoomed" : ""}
            onPointerDown={pz.onDown} onPointerMove={pz.onMove} onPointerUp={pz.onUp} onPointerCancel={pz.onUp}
            onDoubleClick={(e) => { const [px, py] = pz.toSvg(e.clientX, e.clientY); pz.zoomAt(px, py, 2); }}>
            <g style={{ transform: `translate(${pz.t.x}px, ${pz.t.y}px) scale(${zk})`}}>
              {countries.map((c) => (
                <path key={c.id} d={c.d} className={marks[c.id] || ""} onClick={() => { if (!pz.wasDrag()) toggle(c.id); }}>
                  <title>{cname(c)}</title>
                </path>
              ))}
            </g>
          </svg>
          {pz.wheelHint && <div className="map-wheel-hint">{tr("Tahan Ctrl / ⌘ sambil scroll untuk zoom peta")}</div>}
          <div className="map-ctrl">
            <button type="button" aria-label={tr("Perbesar")} title={tr("Perbesar")} onClick={() => pz.zoomAt(W / 2, H / 2, 1.8)}>+</button>
            <button type="button" aria-label={tr("Perkecil")} title={tr("Perkecil")} onClick={() => pz.zoomAt(W / 2, H / 2, 1 / 1.8)} disabled={!zoomedMap}>−</button>
            <button type="button" aria-label={tr("Lihat seluruh dunia")} title={tr("Lihat seluruh dunia")} onClick={() => pz.animateTo({ k: 1, x: 0, y: 0 }, 0.12)} disabled={!zoomedMap}>🌏</button>
          </div>
        </div>
        <div className="mymap-stats">
          <div><b>{visited.length}</b><span>{tr("negara dikunjungi · {p}% dunia", { p: pct })}</span></div>
          <div className="pl"><b>{want.length}</b><span>{tr("destinasi impian {y}", { y: YEAR })}</span></div>
        </div>
        {visited.length > 0 && (
          <div className="mymap-lists"><p><b>{tr("Sudah:")}</b></p><div className="flag-chips">{visited.map((c) => <span key={c.id}>{c.iso && <img src={`/flags/${c.iso}.svg`} alt="" width="24" height="18" loading="lazy" />}{cname(c)}</span>)}</div></div>
        )}
      </section>

      <section className="step">
        {!shared && <h3 className="step-title"><span>2</span>{tr("Tulis destinasi impianmu {y}", { y: YEAR })}</h3>}
        {shared && places.length > 0 && <h3 className="step-title">{tr("Destinasi impian {y}", { y: YEAR })}</h3>}
        {!shared && (
          <>
            <p className="step-help">{tr("Bebas: negara, kota, danau, pulau, atau tempat terpencil. Centang kalau sudah kesampaian.")}</p>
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
                <small>{tr(p.done ? "sudah ke sini" : "impian {y}", { y: YEAR })}</small>
                {!shared && <button type="button" className="place-del" onClick={() => removePlace(i)} aria-label={tr("Hapus {n}", { n: p.n })}>×</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {!shared && (
        <section className="step">
          <h3 className="step-title"><span>3</span>{tr("Simpan dan bagikan")}</h3>
          <p className="step-help">{tr("Ini gambar yang akan kamu dapat. Simpan buat story atau feed, atau salin link supaya temanmu bisa lihat.")}</p>
          <div className="mymap-out">
            <div className="poster-prev">
              {preview ? (
                <button type="button" className="poster-open" onClick={() => zoomRef.current?.showModal()} aria-label={tr("Lihat gambar lebih besar")}>
                  <img src={preview} alt={tr("Pratinjau gambar peta")} />
                  <span className="poster-zoom">{tr("Klik buat lihat besar")}</span>
                </button>
              ) : <p>{tr("Tandai negara atau tulis destinasi dulu, nanti gambarnya muncul di sini.")}</p>}
            </div>
            {preview && (
              <dialog ref={zoomRef} className="vmodal pmodal poster-modal" onClick={(ev) => ev.target === zoomRef.current && zoomRef.current.close()}>
                <div className="vmodal-in">
                  <button type="button" className="vmodal-x" onClick={() => zoomRef.current.close()} aria-label={tr("Tutup")}>×</button>
                  <img src={preview} alt={tr("Pratinjau gambar peta")} />
                  <div className="vmodal-foot">
                    <button type="button" className="active" onClick={saveImage}>{tr("Simpan gambar")}</button>
                    <button type="button" onClick={copyLink}>{tr(copied ? "Link disalin" : "Salin link")}</button>
                  </div>
                </div>
              </dialog>
            )}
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
          </div>
        </section>
      )}
    </div>
  );
}
