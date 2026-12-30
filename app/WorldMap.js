"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "./Lang";
import usePanZoom from "./usePanZoom";

export default function WorldMap({ map, onPickCity, onPickCountry, head }) {
  const tr = useT();
  const W = map.width, H = map.height;
  const svgRef = useRef(null);
  const [hover, setHover] = useState(null);
  const [sel, setSel] = useState(null); // pin kota yang diklik → kartu kecil
  const [focus, setFocus] = useState(""); // nama negara yang sedang di-zoom
  const { t, apply, zoomAt, fitBox, zoomTo, animateTo, onDown, onMove, onUp, wasDrag, wheelHint, toSvg } = usePanZoom(svgRef, W, H);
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
                className="mpin visited"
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
            {hover.city}, {tr(hover.country)}
          </div>
        )}
        {sel && (
          <div className="map-pop" style={{ left: `${Math.min(85, Math.max(15, ((sel.x * k + x) / W) * 100))}%`, top: `${((sel.y * k + y) / H) * 100}%` }}>
            <button className="map-pop-x" onClick={() => setSel(null)} aria-label={tr("Tutup")}>×</button>
            <b>{sel.city}</b>
            <small>{tr(sel.country)}</small>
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
