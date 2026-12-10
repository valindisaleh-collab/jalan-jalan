"use server";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { getData, saveData } from "@/lib/store";
import { isAdmin, adminPassword, setSession, clearSession } from "@/lib/auth";
import { detectShop } from "@/lib/shops";

async function guard() {
  if (!(await isAdmin())) throw new Error("Sesi habis, silakan login ulang.");
}

function done() {
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

function wrap(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  };
}

const clean = (v) => (typeof v === "string" ? v.trim() : v);

export async function login(_prev, formData) {
  const pw = adminPassword();
  if (!pw) return { error: "ADMIN_PASSWORD belum diset di Environment Variables Vercel." };
  const given = String(formData.get("password") || "");
  const a = Buffer.from(given), b = Buffer.from(pw);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { error: "Password salah." };
  await setSession();
  revalidatePath("/admin");
  return { ok: true };
}

export async function logout() {
  await clearSession();
  revalidatePath("/admin");
}

export const saveProduct = wrap(async (p) => {
  await guard();
  if (!p.url || !/^https?:\/\//i.test(p.url)) throw new Error("Link affiliate harus diawali http:// atau https://");
  if (!p.title) throw new Error("Nama produk wajib diisi.");
  const data = await getData();
  const item = {
    id: p.id || crypto.randomUUID().slice(0, 8),
    title: clean(p.title),
    image: clean(p.image || ""),
    price: clean(p.price || ""),
    shop: p.shop || detectShop(p.url),
    url: clean(p.url),
    category: clean(p.category || ""),
    note: clean(p.note || ""),
    createdAt: p.createdAt || Date.now(),
  };
  const i = data.products.findIndex((x) => x.id === item.id);
  if (i >= 0) data.products[i] = item;
  else data.products.push(item);
  await saveData(data);
  return done();
});

export const deleteProduct = wrap(async (id) => {
  await guard();
  const data = await getData();
  data.products = data.products.filter((x) => x.id !== id);
  await saveData(data);
  return done();
});

export const saveDestination = wrap(async (d) => {
  await guard();
  if (!d.name) throw new Error("Nama destinasi wajib diisi.");
  const data = await getData();
  const item = {
    id: d.id || crypto.randomUUID().slice(0, 8),
    type: d.type === "recommended" ? "recommended" : "visited",
    name: clean(d.name),
    location: clean(d.location || ""),
    image: clean(d.image || ""),
    date: clean(d.date || ""),
    rating: Number(d.rating) || 0,
    description: clean(d.description || ""),
    link: clean(d.link || ""),
    createdAt: d.createdAt || Date.now(),
  };
  const i = data.destinations.findIndex((x) => x.id === item.id);
  if (i >= 0) data.destinations[i] = item;
  else data.destinations.push(item);
  await saveData(data);
  return done();
});

export const deleteDestination = wrap(async (id) => {
  await guard();
  const data = await getData();
  data.destinations = data.destinations.filter((x) => x.id !== id);
  await saveData(data);
  return done();
});

export const saveProfile = wrap(async (profile) => {
  await guard();
  const data = await getData();
  data.profile = Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, clean(v)]));
  await saveData(data);
  return done();
});

function meta(html, keys) {
  for (const k of keys) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']+)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${k}["']`, "i");
    const m = html.match(re1) || html.match(re2);
    if (m) return m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }
  return "";
}

// Coba ambil nama, gambar & harga otomatis dari link affiliate (tidak semua toko mengizinkan).
export const fetchProductInfo = wrap(async (url) => {
  await guard();
  if (!/^https?:\/\//i.test(url || "")) throw new Error("Link tidak valid.");
  const res = await fetch(url, {
    redirect: "follow",
    headers: { "User-Agent": "facebookexternalhit/1.1", Accept: "text/html" },
    signal: AbortSignal.timeout(8000),
  });
  const finalUrl = res.url || url;
  const html = (await res.text()).slice(0, 400000);
  let title = meta(html, ["og:title", "twitter:title"]);
  if (!title) title = (html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || "";
  const image = meta(html, ["og:image", "twitter:image"]);
  let price = meta(html, ["product:price:amount", "og:price:amount"]);
  if (price && /^\d+(\.\d+)?$/.test(price)) price = "Rp" + Number(price).toLocaleString("id-ID");
  return { ok: true, title: title.trim(), image, price, shop: detectShop(finalUrl + " " + url) };
});
