// Simpan data form "Ikutan" ke Google Sheet (lewat Apps Script) dan/atau Supabase.
// Diatur lewat Environment Variables di Vercel:
//   SHEET_WEBHOOK_URL, SHEET_WEBHOOK_SECRET  → Google Sheet (lihat setup/apps-script.gs)
//   SUPABASE_URL, SUPABASE_SERVICE_KEY       → Supabase (lihat setup/supabase.sql)
import { getData } from "@/lib/sheet";

export const dynamic = "force-dynamic";

const clean = (v, n = 300) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const hits = new Map(); // batas sederhana: 5 kiriman per 10 menit per IP

export async function POST(req) {
  let b;
  try { b = await req.json(); } catch { return Response.json({ ok: false, error: "bad_request" }, { status: 400 }); }
  if (b.website) return Response.json({ ok: true }); // jebakan bot (field tersembunyi)

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (list.length >= 5) return Response.json({ ok: false, error: "too_many" }, { status: 429 });
  hits.set(ip, [...list, now]);

  const row = {
    nama: clean(b.nama, 80),
    email: clean(b.email, 120).toLowerCase(),
    instagram: clean(b.instagram, 60).replace(/^@?/, b.instagram ? "@" : ""),
    sumber: clean(b.sumber, 40),
    destinasi_impian: clean(b.destinasi, 120),
    tips: clean(b.tips, 500),
    tips_negara: clean(b.negara, 60),
    tips_topik: clean(b.topik, 40),
    setuju_dihubungi: !!b.setuju,
  };
  if (!row.nama || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) || row.tips.length < 10)
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });

  const jobs = [];
  // Link Apps Script bisa dari env Vercel, atau dari baris form_webhook di tab Profil
  let hook = process.env.SHEET_WEBHOOK_URL;
  if (!hook) { try { const w = (await getData({ withSecrets: true })).formWebhook || ""; if (/^https:\/\/script\.google\.com\//.test(w)) hook = w; } catch {} }
  if (hook) {
    jobs.push(fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: process.env.SHEET_WEBHOOK_SECRET || "", ...row }),
      redirect: "follow",
    }).then(async (r) => { const t = await r.text(); if (!r.ok || !/"ok":true/.test(t)) throw new Error("sheet " + r.status + " " + t.slice(0, 120)); }));
  }
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY) {
    const key = process.env.SUPABASE_SERVICE_KEY;
    jobs.push(fetch(`${process.env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/pendaftar`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    }).then(async (r) => { if (!r.ok) throw new Error("supabase " + r.status + " " + (await r.text()).slice(0, 120)); }));
  }
  if (!jobs.length) return Response.json({ ok: false, error: "not_configured" }, { status: 503 });

  const res = await Promise.allSettled(jobs);
  res.filter((r) => r.status === "rejected").forEach((r) => console.error("[daftar]", r.reason?.message));
  // Berhasil kalau minimal satu tempat menyimpan datanya
  if (res.some((r) => r.status === "fulfilled")) return Response.json({ ok: true });
  return Response.json({ ok: false, error: "save_failed" }, { status: 502 });
}
