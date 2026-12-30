"use client";
import { useEffect, useRef, useState } from "react";

const MAX = 14;

// Mesin zoom & geser peta (dipakai peta beranda dan Bikin Petamu)
export default function usePanZoom(svgRef, W, H) {
  const [t, setT] = useState({ k: 1, x: 0, y: 0 });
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
    if (!el) return;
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

  return { t, setT, apply, stop, zoomAt, fitBox, zoomTo, animateTo, onDown, onMove, onUp, wasDrag, wheelHint, toSvg };
}
