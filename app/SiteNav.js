"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useT, LangSwitch } from "./Lang";

// Menu dikelompokkan biar tidak berderet panjang: tiap kelompok punya isi + satu kalimat penjelasan
export const GROUPS = [
  { key: "jelajah", label: "Makan & Jalan", keys: ["places", "itinerary"] },
  { key: "barang", label: "Barang", keys: ["products"] },
  { key: "komunitas", label: "Buat Kamu", keys: ["tips", "pool", "mymap", "join"] },
  { key: "info", label: "Info Lain", keys: ["events", "edu"] },
];

const Caret = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
);

export default function SiteNav({ tabs, tab, profile }) {
  const t = useT();
  const [open, setOpen] = useState(""); // kelompok dropdown yang terbuka (desktop)
  const [sheet, setSheet] = useState(false); // panel menu (HP)
  const ref = useRef(null);
  const [barH, setBarH] = useState(65);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(""); };
    const esc = (e) => { if (e.key === "Escape") { setOpen(""); setSheet(false); } };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, []);
  useEffect(() => { setOpen(""); setSheet(false); }, [tab]);
  // Kunci scroll di <html> (bukan <body>), biar header sticky tetap di tempatnya walau sudah scroll ke bawah
  useEffect(() => { document.documentElement.style.overflow = sheet ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [sheet]);

  // Di beranda langsung scroll halus ke bagian kontak; dari halaman lain pindah ke /#collab
  const goCollab = (e) => {
    const el = document.getElementById("collab");
    setSheet(false);
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", "#collab"); }
  };
  const groups = GROUPS.map((g) => ({ ...g, items: g.keys.map((k) => tabs.find((x) => x.key === k)).filter(Boolean) })).filter((g) => g.items.length);
  const item = (x) => (
    <Link key={x.key} href={`/${x.slug}`} className={"nav-item" + (tab === x.key ? " active" : "")} aria-current={tab === x.key ? "page" : undefined}>
      <span className="nav-ic" aria-hidden>{x.icon}</span>
      <span><b>{t(x.label)}</b>{x.desc && <small>{t(x.desc)}</small>}</span>
    </Link>
  );

  return (
    <>
    <header className="sitebar" ref={ref}>
      <div className="sitebar-in">
        <Link href="/" className="brand" aria-current={tab === "home" ? "page" : undefined}>
          <img src="/logo-jjj.svg" alt="" width="37" height="36" />
          <b>{profile.siteName || profile.name}</b>
        </Link>

        <nav className="navgroups" aria-label="Menu">
          <Link href="/" className={"ng-btn" + (tab === "home" ? " on" : "")}>{t("Beranda")}</Link>
          {groups.map((g) => {
            const on = g.items.some((x) => x.key === tab);
            if (g.items.length === 1) {
              const x = g.items[0];
              return <Link key={g.key} href={`/${x.slug}`} className={"ng-btn" + (on ? " on" : "")}>{t(g.key === "info" ? x.label : g.label)}</Link>;
            }
            return (
              <div key={g.key} className={"ng" + (open === g.key ? " open" : "")}
                onMouseEnter={() => setOpen(g.key)} onMouseLeave={() => setOpen((o) => (o === g.key ? "" : o))}>
                <button type="button" className={"ng-btn" + (on ? " on" : "")} aria-expanded={open === g.key} onClick={() => setOpen((o) => (o === g.key ? "" : g.key))}>
                  {t(g.label)} <Caret />
                </button>
                <div className="ng-drop">{g.items.map(item)}</div>
              </div>
            );
          })}
        </nav>

        <div className="sitebar-end">
          <a href="/#collab" className="collab-btn" onClick={goCollab} data-track="klik_collab">{t("Collab")}</a>
          <LangSwitch />
          <button type="button" className="menu-btn" aria-expanded={sheet} onClick={() => { if (ref.current) setBarH(Math.round(ref.current.getBoundingClientRect().bottom)); setSheet((s) => !s); }}>
            {sheet ? t("Tutup") : t("Menu")}
          </button>
        </div>
      </div>

    </header>
      {sheet && <div className="nav-backdrop" style={{ "--bar-h": barH + "px" }} onClick={() => setSheet(false)} aria-hidden />}
      {sheet && (
        <div className="nav-sheet" style={{ "--bar-h": barH + "px" }} role="dialog" aria-label={t("Menu")}>
          <Link href="/" className={"nav-item home" + (tab === "home" ? " active" : "")}>
            <span className="nav-ic" aria-hidden>🏠</span><span><b>{t("Beranda")}</b></span>
          </Link>
          <a href="/#collab" className="nav-item collab-item" onClick={goCollab} data-track="klik_collab">
            <span className="nav-ic" aria-hidden>🤝</span><span><b>{t("Collab")}</b><small>{t("Kerja sama, endorse, atau kontak lainnya")}</small></span>
          </a>
          {groups.map((g) => (
            <div key={g.key} className="sheet-group">
              <p className="sheet-label">{t(g.key === "info" && g.items.length === 1 ? g.items[0].label : g.label)}</p>
              {g.items.map(item)}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
