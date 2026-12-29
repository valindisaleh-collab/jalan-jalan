"use client";
import { useState } from "react";
import Link from "next/link";
import { useT } from "./Lang";

const SOURCES = ["TikTok", "Instagram", "YouTube", "Teman", "Google", "Lainnya"];
const TOPICS = ["Makanan", "Transport", "Penginapan", "Uang", "Aplikasi", "Lainnya"];

export default function JoinView({ profile }) {
  const t = useT();
  const [f, setF] = useState({ nama: "", email: "", instagram: "", sumber: "", destinasi: "", tips: "", negara: "", topik: "", setuju: false, website: "" });
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const bonusTitle = profile.bonusTitle || t("Contoh itinerary lengkap + biayanya");
  const bonusDesc = profile.bonusDesc || t("Rencana per hari dengan pilihan budget Hemat, Standar, dan Mewah. Bisa disimpan jadi PDF.");
  const bonusLink = profile.bonusLink || "/itinerary";
  const first = (profile.name || "").split(" ")[0];

  const submit = async (e) => {
    e.preventDefault();
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/daftar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const j = await r.json().catch(() => ({}));
      if (j.ok) { setState("done"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      setErr(j.error === "invalid" ? t("Cek lagi nama, email, dan tips kamu (minimal 10 huruf).") : j.error === "too_many" ? t("Terlalu sering kirim. Coba lagi sebentar lagi ya.") : t("Maaf, lagi ada gangguan. Coba lagi sebentar lagi ya."));
    } catch { setErr(t("Maaf, lagi ada gangguan. Coba lagi sebentar lagi ya.")); }
    setState("error");
  };

  const bonus = (
    <aside className="join-bonus">
      {profile.bonusImage ? <img src={profile.bonusImage} alt="" /> : (
        <div className="bonus-ticket" aria-hidden>
          <small>{t("BONUS GRATIS")}</small>
          <b>{bonusTitle}</b>
          <span>{t("dari {name}", { name: first })}</span>
        </div>
      )}
      <p className="bonus-meta">{t("Gratis, langsung dapat setelah isi form")}</p>
    </aside>
  );

  if (state === "done") {
    return (
      <div className="join-wrap">
        <div className="join-card join-done">
          <p className="join-kicker">{t("Terima kasih, {name}!", { name: f.nama.split(" ")[0] })}</p>
          <h3>{t("Bonusmu sudah siap")}</h3>
          <p>{bonusDesc}</p>
          <a className="btn-solid" data-track="ambil_bonus" href={bonusLink} target={bonusLink.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{t("Ambil bonusnya")}</a>
          <p className="join-note">{t("Tips kamu akan dicek dulu, lalu muncul di halaman Tips dari Teman bersama username IG kamu.")}</p>
          <Link href="/tips" className="sec-more">{t("Lihat Tips dari Teman")}</Link>
        </div>
        {bonus}
      </div>
    );
  }

  return (
    <div className="join-wrap">
      <form className="join-card" onSubmit={submit}>
        <h3 className="join-title">{t("Ambil bonus gratis")}</h3>
        <p className="join-sub">{t("Isi form ini, bagikan satu tips, lalu bonusnya langsung bisa kamu ambil.")}</p>

        <h4 className="step-title"><span>1</span>{t("Tentang kamu")}</h4>
        <div className="join-grid">
          <label className="field">{t("Nama")}<input required maxLength={80} value={f.nama} onChange={set("nama")} autoComplete="name" /></label>
          <label className="field">{t("Email")}<input required type="email" maxLength={120} value={f.email} onChange={set("email")} autoComplete="email" /></label>
          <label className="field">{t("Username Instagram")}<input maxLength={60} value={f.instagram} onChange={set("instagram")} placeholder="@username" /></label>
          <label className="field">{t("Tahu website ini dari mana?")}
            <select value={f.sumber} onChange={set("sumber")}>
              <option value="">{t("Pilih salah satu")}</option>
              {SOURCES.map((s) => <option key={s} value={s}>{t(s)}</option>)}
            </select>
          </label>
          <label className="field wide">{t("Destinasi impianmu tahun depan")}<input maxLength={120} value={f.destinasi} onChange={set("destinasi")} placeholder={t("mis. Labuan Bajo, Kyoto")} /></label>
        </div>

        <h4 className="step-title"><span>2</span>{t("Bagikan satu tips")}</h4>
        <p className="join-box">{t("Website ini tumbuh dari tips teman-teman. Ceritain satu hal yang beneran membantu kamu waktu jalan atau cari makan: tempat makan, cara hemat, aplikasi, apa aja.")}</p>
        <label className="field">{t("Tips kamu")}<textarea required minLength={10} maxLength={500} rows={4} value={f.tips} onChange={set("tips")} placeholder={t("mis. Di Osaka, antre ramen jam 3 sore, jauh lebih sepi.")} /></label>
        <div className="join-grid">
          <label className="field">{t("Tips ini buat negara mana?")}<input maxLength={60} value={f.negara} onChange={set("negara")} placeholder={t("mis. Jepang")} /></label>
          <label className="field">{t("Soal apa?")}
            <select value={f.topik} onChange={set("topik")}>
              <option value="">{t("Pilih salah satu")}</option>
              {TOPICS.map((s) => <option key={s} value={s}>{t(s)}</option>)}
            </select>
          </label>
        </div>
        <p className="join-heads">{t("Tips kamu bisa ditampilkan di halaman Tips dari Teman bersama username IG kamu. Email tidak akan pernah ditampilkan.")}</p>
        <label className="join-check"><input type="checkbox" checked={f.setuju} onChange={set("setuju")} /> {t("Aku mau dikabari soal open trip, travel fair, dan bonus baru lewat email.")}</label>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} aria-hidden />
        {err && <p className="join-err" role="alert">{err}</p>}
        <button className="btn-solid" type="submit" data-track="kirim_form_ikutan" disabled={state === "sending"}>{state === "sending" ? t("Mengirim…") : t("Kirim dan ambil bonus")}</button>
      </form>
      {bonus}
    </div>
  );
}
