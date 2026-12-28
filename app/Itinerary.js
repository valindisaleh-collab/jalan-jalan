"use client";
import { useEffect, useMemo, useState } from "react";
import { TIERS, COST_CATS, rupiah, money, totals } from "@/lib/itinerary";
import { useT } from "./Lang";

const CAT = Object.fromEntries(COST_CATS.map((c) => [c.key, c]));

function TripCard({ t, onOpen }) {
  const tr = useT();
  return (
    <button className="trip-card" onClick={onOpen}>
      <div className="trip-img" style={{ backgroundImage: t.image ? `url(${t.image})` : undefined }}>
        <span className={`trip-badge ${t.free ? "free" : "paid"}`}>{tr(t.free ? "Gratis" : "Premium")}</span>
      </div>
      <div className="trip-body">
        <h4>{t.title}</h4>
        <p className="loc">📍 {[t.city, t.country].filter(Boolean).join(", ")} · {tr("{n} hari", { n: t.days })}</p>
        <p className="trip-from">{tr("Mulai")} <b>{rupiah(t.totals.hemat.total)}</b><span>{tr("/orang")}</span></p>
      </div>
    </button>
  );
}

function Allocation({ tot, budget }) {
  const tr = useT();
  const total = tot.total || 1;
  const cats = COST_CATS.filter((c) => tot.byCat[c.key] > 0);
  return (
    <div className="alloc">
      <div className="alloc-bar" aria-hidden>
        {cats.map((c) => (
          <span key={c.key} style={{ width: `${(tot.byCat[c.key] / total) * 100}%`, background: c.color }} />
        ))}
      </div>
      <table className="alloc-table">
        <thead>
          <tr><th>{tr("Pos")}</th><th>%</th><th>{tr("Perkiraan biaya")}</th>{budget > 0 && <th>{tr("Alokasi budget kamu")}</th>}</tr>
        </thead>
        <tbody>
          {cats.map((c) => {
            const share = tot.byCat[c.key] / total;
            return (
              <tr key={c.key}>
                <td><i style={{ background: c.color }} />{c.icon} {tr(c.label)}</td>
                <td>{Math.round(share * 100)}%</td>
                <td>{rupiah(tot.byCat[c.key])}</td>
                {budget > 0 && <td><b>{rupiah(share * budget)}</b></td>}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr><td>{tr("Total")}</td><td>100%</td><td>{rupiah(tot.total)}</td>{budget > 0 && <td><b>{rupiah(budget)}</b></td>}</tr>
        </tfoot>
      </table>
    </div>
  );
}

function TripDetail({ t, by, onBack }) {
  const tr = useT();
  const [tier, setTier] = useState("standar");
  const [budgetText, setBudgetText] = useState("");
  const [people, setPeople] = useState(1);
  const budget = money(budgetText);

  // Saran tier: yang paling nyaman tapi masih masuk budget
  const fits = TIERS.filter((x) => t.totals[x.key].total <= budget);
  const suggested = budget ? (fits.length ? fits[fits.length - 1].key : "hemat") : null;
  useEffect(() => { if (suggested) setTier(suggested); }, [suggested]);

  const days = useMemo(() => {
    const m = new Map();
    for (const x of t.items) {
      if (!m.has(x.day)) m.set(x.day, { day: x.day, title: "", items: [] });
      const d = m.get(x.day);
      d.title ||= x.dayTitle;
      d.items.push(x);
    }
    return [...m.values()].sort((a, b) => a.day - b.day);
  }, [t]);

  const visibleDays = t.free ? days : days.slice(0, 1);
  const tot = t.totals[tier];
  const tierInfo = TIERS.find((x) => x.key === tier);
  const diff = budget ? budget - tot.total : 0;

  return (
    <div className="trip-detail">
      <button className="back-link no-print" onClick={onBack}>{tr("← Semua itinerary")}</button>

      <div className="trip-hero" style={{ backgroundImage: t.image ? `url(${t.image})` : undefined }}>
        <div>
          <span className={`trip-badge ${t.free ? "free" : "paid"}`}>{tr(t.free ? "Gratis" : "Premium")}</span>
          <h3>{t.title}</h3>
          <p>📍 {[t.city, t.country].filter(Boolean).join(", ")} · {tr("{n} hari", { n: t.days })} · by {by}</p>
        </div>
      </div>

      <div className="budget-box no-print">
        <label className="field">
          <span>{tr("Budget kamu per orang")} <small>{tr("(contoh: 15jt atau 15.000.000)")}</small></span>
          <input inputMode="numeric" placeholder="Rp…" value={budgetText} onChange={(e) => setBudgetText(e.target.value)} />
        </label>
        <label className="field people">
          <span>{tr("Jumlah orang")}</span>
          <input type="number" min="1" max="20" value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} />
        </label>
      </div>

      <div className="tier-grid">
        {TIERS.map((x) => (
          <button key={x.key} className={`tier ${tier === x.key ? "active" : ""} ${tier !== x.key ? "no-print" : ""}`} onClick={() => setTier(x.key)}>
            <span className="tier-name">{x.icon} {tr(x.label)}{suggested === x.key && <em>{tr("Cocok buat budget kamu")}</em>}</span>
            <b>{rupiah(t.totals[x.key].total)}</b>
            <small>{tr("/orang")}{people > 1 ? ` · ${tr("{a} untuk {n} orang", { a: rupiah(t.totals[x.key].total * people), n: people })}` : ""}</small>
            <small className="tier-desc">{tr(x.desc)}</small>
          </button>
        ))}
      </div>

      {budget > 0 && (
        <p className={`budget-note ${diff >= 0 ? "ok" : "short"}`}>
          {diff >= 0
            ? tr("Budget kamu cukup buat versi {tier}. Sisa {left}/orang bisa buat dana darurat atau oleh-oleh.", { tier: tr(tierInfo.label), left: rupiah(diff) })
            : tr("Budget kamu kurang {short}/orang buat versi {tier}. Coba versi yang lebih hemat atau kurangi pengeluaran di bawah.", { tier: tr(tierInfo.label), short: rupiah(-diff) })}
        </p>
      )}

      <h3 className="sec-title">{tr("💰 Alokasi budget · {tier}", { tier: tr(tierInfo.label) })}</h3>
      <Allocation tot={tot} budget={budget} />

      <h3 className="sec-title">{tr("🗓️ Itinerary hari per hari")}</h3>
      <div className="days">
        {visibleDays.map((d) => {
          const dayTot = totals(d.items)[tier].total;
          return (
            <section key={d.day} className="day">
              <header>
                <span className="day-no">{tr("Hari {n}", { n: d.day })}</span>
                <h4>{d.title}</h4>
                <span className="day-cost">{rupiah(dayTot)}</span>
              </header>
              <ul>
                {d.items.map((x) => {
                  const link = x.links[tier];
                  const c = CAT[x.category];
                  return (
                    <li key={x.id}>
                      <span className="it-ico" style={{ background: c.color }} title={tr(c.label)}>{c.icon}</span>
                      <div className="it-main">
                        <b>{x.time && <span className="it-time">{x.time}</span>}{x.activity}</b>
                        {x.description && <p>{x.description}</p>}
                        <div className="it-links">
                          {link && <a className="btn-aff" href={link} target="_blank" rel="noopener noreferrer sponsored">{x.linkLabel || tr(x.category === "penginapan" ? "Cek hotel" : "Lihat")} →</a>}
                          {x.maps && <a className="btn-maps" href={x.maps} target="_blank" rel="noopener noreferrer">{tr("📍 Maps")}</a>}
                        </div>
                      </div>
                      <span className="it-cost">{x.cost[tier] ? rupiah(x.cost[tier]) : tr("Gratis")}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {!t.free && (
        <div className="locked">
          <p>{tr("🔒 Hari 2–{n} ada di versi lengkap.", { n: t.days })}</p>
          {t.buyLink && <a className="btn primary" href={t.buyLink} target="_blank" rel="noopener noreferrer">{tr("Dapatkan itinerary lengkap")}</a>}
        </div>
      )}

      <div className="trip-actions no-print">
        {t.free && <button className="btn primary" onClick={() => window.print()}>{tr("⬇ Download PDF ({tier})", { tier: tr(tierInfo.label) })}</button>}
      </div>
      <p className="disclaimer">{tr("Harga perkiraan per orang dan bisa berubah. Beberapa link adalah link affiliate. Aku dapat komisi kecil tanpa biaya tambahan buat kamu 🙏")}</p>
    </div>
  );
}

export default function Itinerary({ trips, q, by, initialTrip, open: openProp, onOpen }) {
  const tr = useT();
  const [openState, setOpenState] = useState(initialTrip || "");
  const open = onOpen ? openProp : openState;
  const setOpen = onOpen || setOpenState;
  const trip = trips.find((t) => t.slug === open);

  const go = (slug) => {
    setOpen(slug);
    const url = slug ? `?trip=${encodeURIComponent(slug)}` : window.location.pathname;
    window.history.replaceState(null, "", url);
    window.scrollTo(0, 0);
  };

  if (trip) return <TripDetail t={trip} by={by} onBack={() => go("")} />;

  const s = q.trim().toLowerCase();
  const list = trips.filter((t) => !s || `${t.title} ${t.country} ${t.city}`.toLowerCase().includes(s));
  if (!list.length) return <p className="empty">{q ? tr("Itinerary “{q}” tidak ditemukan.", { q }) : tr("Belum ada itinerary.")}</p>;
  return <div className="trip-grid">{list.map((t) => <TripCard key={t.slug} t={t} onOpen={() => go(t.slug)} />)}</div>;
}
