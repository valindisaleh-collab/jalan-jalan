"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "./Lang";

const MAX = 14;

export default function WorldMap({ map, onPickCity, onPickCountry, head }) {
  const tr = useT();
  const W = map.width, H = map.height;
  const svgRef = useRef(null);
  const [t, setT] = useState({ k: 1, x: 0, y: 0 });
  const [hover, setHover] = useState(null);
  const [sel, setSel] = useState(null); // pin kota yang diklik → kartu kecil
  const [focus, setFocus] = useState(""); // nama negara yang sedang di-zoom
  const [wheelHint, setWheelHint] = useState(false);
  const hintTimer = useRef(null);
  const tRef = useRef(t);
  tRef.current = t;
  const drag = useRef({ pointers: new Map(), moved: 0, start: null, dist: 0 });

  const clamp = ({ k, x, y }) => {
    k = Math.min(MAX, Math.max(1, k));
    return { k, x: Math.min(0, Math.max(W - W * k, x)), y: Math.min(0, Math.max(H - H * k, y)) };
  };
  const toSvg = (clientX, clientY) => {
    const r = svgRef.current.getBoundingClientRect();
    return [((clientX - r.left) / r.width) * W, ((clientY - r.top) / r.height) * H];
  };
  // Mesin animasi halus (requestAnimationFrame): zoom & pindah meluncur pelan ke tujuan, geseran punya efek meluncur (momentum)
  const raf = useRef(0);
  const lastTs = useRef(0);
  const goal = useRef(null);
  const speed = useRef(0.16);
  const vel = useRef(null);
  const toView = ({ k, x, y }) => ({ lk: Math.log(k), cx: (W / 2 - x) / k, cy: (H / 2 - y) / k });
  const fromView = ({ lk, cx, cy }) => { const k = Math.exp(lk); return { k, x: W / 2 - cx * k, y: H / 2 - cy * k }; };
  const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0; goal.current = null; vel.current = null; };
  const apply = (next) => { tRef.current = next; setT(next); };
  const tick = (now) => {
    const dt = Math.min(48, lastTs.current ? now - lastTs.current : 16.7);
    lastTs.current = now;
    const cur = tRef.current;
    let next = cur, alive = false;
    if (goal.current) {
      const a = toView(cur), b = toView(goal.current);
      const f = 1 - Math.pow(1 - speed.current, dt / 16.7);
      const m = { lk: a.lk + (b.lk - a.lk) * f, cx: a.cx + (b.cx - a.cx) * f, cy: a.cy + (b.cy - a.cy) * f };
      const done = Math.abs(b.lk - m.lk) < 0.002 && Math.hypot(b.cx - m.cx, b.cy - m.cy) < 0.05;
      next = done ? goal.current : clamp(fromView(m));
      if (done) goal.current = null; else alive = true;
    } else if (vel.current) {
      const v = vel.current;
      const moved = clamp({ ...cur, x: cur.x + v.vx * dt, y: cur.y + v.vy * dt });
      if (moved.x === cur.x) v.vx = 0;
      if (moved.y === cur.y) v.vy = 0;
      const decay = Math.pow(0.92, dt / 16.7);
      v.vx *= decay; v.vy *= decay;
      next = moved;
      if (Math.hypot(v.vx, v.vy) > 0.01) alive = true; else vel.current = null;
    }
    apply(next);
    if (alive) raf.current = requestAnimationFrame(tick);
    else { raf.current = 0; lastTs.current = 0; }
  };
  const run = () => { if (!raf.current) { lastTs.current = 0; raf.current = requestAnimationFrame(tick); } };
  const animateTo = (g, sp = 0.14) => { vel.current = null; goal.current = clamp(g); speed.current = sp; run(); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // mode: "smooth" (tombol), "wheel" (scroll, lebih cepat), "direct" (cubit dua jari, langsung ikut jari)
  const zoomAt = (px, py, factor, mode = "smooth") => {
    const base = mode !== "direct" && goal.current ? goal.current : tRef.current;
    const { k, x, y } = base;
    const nk = Math.min(MAX, Math.max(1, k * factor));
    const next = clamp({ k: nk, x: px - ((px - x) * nk) / k, y: py - ((py - y) * nk) / k });
    if (mode === "direct") { stop(); apply(next); }
    else animateTo(next, mode === "wheel" ? 0.28 : 0.16);
  };
  const fitBox = ([x0, y0, x1, y1]) => {
    const k = Math.min(MAX, Math.max(1, 0.8 * Math.min(W / (x1 - x0 || 1), H / (y1 - y0 || 1))));
    return clamp({ k, x: W / 2 - k * ((x0 + x1) / 2), y: H / 2 - k * ((y0 + y1) / 2) });
  };
  const zoomTo = (box) => animateTo(fitBox(box), 0.1);

  // Ctrl/⌘ + scroll (atau cubit trackpad) = zoom. Scroll biasa tetap menggulung halaman, jadi peta tidak "menjebak" scroll.
  useEffect(() => {
    const el = svgRef.current;
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) {
        setWheelHint(true);
        clearTimeout(hintTimer.current);
        hintTimer.current = setTimeout(() => setWheelHint(false), 1400);
        return;
      }
      e.preventDefault();
      setWheelHint(false);
      const [px, py] = toSvg(e.clientX, e.clientY);
      zoomAt(px, py, Math.exp(-e.deltaY * 0.0022), "wheel");
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onDown = (e) => {
    const d = drag.current;
    d.pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (d.pointers.size === 1) { d.moved = 0; d.v = { vx: 0, vy: 0 }; d.ts = performance.now(); }
    stop();
    if (d.pointers.size === 2) {
      const [a, b] = [...d.pointers.values()];
      d.dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.pointers.has(e.pointerId)) return;
    const prev = d.pointers.get(e.pointerId);
    d.pointers.set(e.pointerId, [e.clientX, e.clientY]);
    const r = svgRef.current.getBoundingClientRect();
    const s = W / r.width;
    if (d.pointers.size === 1) {
      const dx = (e.clientX - prev[0]) * s, dy = (e.clientY - prev[1]) * s;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.moved > 6 && !svgRef.current.hasPointerCapture(e.pointerId)) svgRef.current.setPointerCapture(e.pointerId);
      if (tRef.current.k > 1) {
        const c = tRef.current;
        apply(clamp({ ...c, x: c.x + dx, y: c.y + dy }));
        const now = performance.now(), el = Math.max(1, now - d.ts);
        d.ts = now;
        d.v = { vx: d.v.vx * 0.6 + (dx / el) * 0.4, vy: d.v.vy * 0.6 + (dy / el) * 0.4 };
      }
    } else if (d.pointers.size === 2) {
      const [a, b] = [...d.pointers.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const [px, py] = toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (d.dist) zoomAt(px, py, dist / d.dist, "direct");
      d.dist = dist;
      d.moved += 10;
    }
  };
  const onUp = (e) => {
    const d = drag.current;
    const wasSingle = d.pointers.size === 1;
    d.pointers.delete(e.pointerId);
    d.dist = 0;
    // lepas jari/mouse sambil masih bergerak → peta meluncur pelan lalu berhenti
    if (wasSingle && d.moved > 6 && tRef.current.k > 1 && d.v && performance.now() - d.ts < 90 && Math.hypot(d.v.vx, d.v.vy) > 0.05) {
      vel.current = { ...d.v };
      run();
    }
  };
  const wasDrag = () => drag.current.moved > 6;

  // Di HP peta dunia terlalu kecil: langsung zoom ke negara-negara yang sudah didatangi
  useEffect(() => {
    if (window.innerWidth > 640 || !map.countries.length) return;
    const bs = map.countries.map((c) => c.b).filter(Boolean);
    if (!bs.length) return;
    const pad = 30;
    apply(fitBox([Math.min(...bs.map((b) => b[0])) - pad, Math.min(...bs.map((b) => b[1])) - pad, Math.max(...bs.map((b) => b[2])) + pad, Math.max(...bs.map((b) => b[3])) + pad]));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { k, x, y } = t;
  const zoomed = k > 1.01;
  const reset = () => { animateTo({ k: 1, x: 0, y: 0 }, 0.12); setFocus(""); setSel(null); };
  const goCountry = (c) => { zoomTo(c.b); setFocus(c.label); setSel(null); onPickCountry?.(c); };
  const countries = [...map.countries].sort((a, b) => (a.s === b.s ? a.label.localeCompare(b.label) : a.s === "visited" ? -1 : 1));

  return (
    <section className={`wrap mapwrap${head ? " home-sec" : ""}`} id={head ? "peta" : undefined}>
      {head}
      <div className="map-head">
        {!head && <h2>{tr("Peta Perjalanan")}</h2>}
        <div className="legend">
          <span><i className="lg visited" /> {tr("Kota yang udah aku datangi")}</span>
          <span><i className="lg must" /> {tr("Ada tempat wajib didatangi")}</span>
        </div>
      </div>
      {countries.length > 1 && (
        <div className="map-chips" role="group" aria-label={tr("Pilih negara")}>
          {countries.map((c) => (
            <button key={c.label} className={`${c.s}${focus === c.label ? " active" : ""}`} onClick={() => goCountry(c)}>{c.label}</button>
          ))}
        </div>
      )}
      <div className="map-card">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tr("Peta dunia destinasi")}
          className={zoomed ? "zoomed" : ""}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onDoubleClick={(e) => { const [px, py] = toSvg(e.clientX, e.clientY); zoomAt(px, py, 2); }}
        >
          <g style={{ transform: `translate(${x}px, ${y}px) scale(${k})` }}>
            <image href="/world.svg" x="0" y="0" width={W} height={H} />
            <g className="land" style={{ strokeWidth: 0.6 / k }}>
              {map.countries.map((c, i) => (
                <path
                  key={i}
                  d={c.d}
                  className={c.s}
                  onClick={() => { if (wasDrag()) return; goCountry(c); }}
                >
                  <title>{c.label}</title>
                </path>
              ))}
            </g>
            {map.pins.map((p, i) => (
              <g
                key={i}
                className={`mpin ${p.type}${p.visited && p.recommended ? " both" : ""}`}
                transform={`translate(${p.x} ${p.y}) scale(${1 / k})`}
                onMouseEnter={() => setHover(p)}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => { e.stopPropagation(); if (!wasDrag()) setSel(p); }}
              >
                <circle className="halo" r="9" />
                <circle r="5" />
              </g>
            ))}
          </g>
        </svg>
        {hover && (
          <div className="map-tip" style={{ left: `${((hover.x * k + x) / W) * 100}%`, top: `${((hover.y * k + y) / H) * 100}%` }}>
            {hover.city}, {tr(hover.country)}{hover.recommended ? ` · ★ ${tr("Wajib Didatangi")}` : ""}
          </div>
        )}
        {sel && (
          <div className="map-pop" style={{ left: `${Math.min(85, Math.max(15, ((sel.x * k + x) / W) * 100))}%`, top: `${((sel.y * k + y) / H) * 100}%` }}>
            <button className="map-pop-x" onClick={() => setSel(null)} aria-label={tr("Tutup")}>×</button>
            <b>{sel.city}</b>
            <small>{tr(sel.country)}{sel.recommended ? ` · ★ ${tr("Wajib Didatangi")}` : ""}</small>
            {sel.n > 0 && <small>{tr("{n} tempat · {f} kuliner", { n: sel.n, f: sel.food })}</small>}
            <button className="map-pop-go" onClick={() => onPickCity(sel)}>{tr("Lihat tempat →")}</button>
          </div>
        )}
        {zoomed && (
          <button className="map-back" onClick={reset}>← {tr("Seluruh dunia")}{focus ? <span> · {focus}</span> : null}</button>
        )}
        {wheelHint && <div className="map-wheel-hint">{tr("Tahan Ctrl / ⌘ sambil scroll untuk zoom peta")}</div>}
        <div className="map-ctrl">
          <button aria-label={tr("Perbesar")} title={tr("Perbesar")} onClick={() => zoomAt(W / 2, H / 2, 1.8)}>+</button>
          <button aria-label={tr("Perkecil")} title={tr("Perkecil")} onClick={() => zoomAt(W / 2, H / 2, 1 / 1.8)} disabled={!zoomed}>−</button>
          <button aria-label={tr("Lihat seluruh dunia")} title={tr("Lihat seluruh dunia")} onClick={reset} disabled={!zoomed}>🌏</button>
        </div>
        <p className="map-hint"><span className="hint-desk">{tr("Klik negara atau pin kota · geser untuk pindah · tombol + / − untuk zoom")}</span><span className="hint-touch">{tr("Ketuk titik kota untuk lihat tempatnya. Geser untuk pindah, cubit atau pakai tombol untuk zoom.")}</span></p>
      </div>
    </section>
  );
}
