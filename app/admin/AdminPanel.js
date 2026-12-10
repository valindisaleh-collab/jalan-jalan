"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SHOPS, SHOP_COLORS, detectShop } from "@/lib/shops";
import {
  saveProduct, deleteProduct, saveDestination, deleteDestination, saveProfile, fetchProductInfo, logout,
} from "./actions";

const emptyProduct = { url: "", title: "", image: "", price: "", shop: "", category: "", note: "" };
const emptyDest = { type: "visited", name: "", location: "", image: "", date: "", rating: 5, description: "", link: "" };

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function useSaver() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState(null);
  const run = (fn, okText, after) =>
    start(async () => {
      const r = await fn();
      if (r?.ok === false) setMsg({ err: true, text: r.error });
      else {
        setMsg({ text: okText });
        after?.();
        router.refresh();
      }
    });
  return { pending, msg, setMsg, run };
}

function Msg({ msg }) {
  if (!msg) return null;
  return <p className={msg.err ? "err" : "okmsg"}>{msg.text}</p>;
}

function ProductsTab({ products, clicks }) {
  const [form, setForm] = useState(emptyProduct);
  const [fetching, setFetching] = useState(false);
  const { pending, msg, setMsg, run } = useSaver();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));

  async function autofill() {
    setFetching(true);
    setMsg(null);
    const r = await fetchProductInfo(form.url);
    setFetching(false);
    if (r?.ok === false) return setMsg({ err: true, text: "Gagal ambil data otomatis: " + r.error + ". Isi manual ya." });
    setForm((f) => ({
      ...f,
      title: f.title || r.title,
      image: f.image || r.image,
      price: f.price || r.price,
      shop: f.shop || r.shop,
    }));
    setMsg({ text: r.title || r.image ? "Data terisi otomatis — cek lagi sebelum simpan." : "Toko tidak memberi data. Isi manual ya." });
  }

  const submit = (e) => {
    e.preventDefault();
    run(() => saveProduct({ ...form, shop: form.shop || detectShop(form.url) }), form.id ? "Produk diperbarui." : "Produk ditambahkan!", () => setForm(emptyProduct));
  };

  const sorted = [...products].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return (
    <div className="admin-grid">
      <form className="card" onSubmit={submit}>
        <h2>{form.id ? "Edit produk" : "Tambah produk dari link affiliate"}</h2>
        <Field label="Link affiliate *" hint="Tempel link dari Shopee / Tokopedia / TikTok Shop / Lazada, dll.">
          <div className="row">
            <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value, shop: form.shop || detectShop(e.target.value) })} placeholder="https://s.shopee.co.id/xxxx" required />
            <button type="button" className="btn" onClick={autofill} disabled={!form.url || fetching}>{fetching ? "…" : "Ambil info"}</button>
          </div>
        </Field>
        <Field label="Nama produk *"><input value={form.title} onChange={set("title")} required /></Field>
        <Field label="URL gambar" hint="Klik kanan gambar produk di toko → Copy image address.">
          <input value={form.image} onChange={set("image")} placeholder="https://…jpg" />
        </Field>
        {form.image && <img src={form.image} alt="" className="preview" />}
        <div className="row2">
          <Field label="Harga"><input value={form.price} onChange={set("price")} placeholder="Rp150.000" /></Field>
          <Field label="Toko">
            <select value={form.shop || detectShop(form.url)} onChange={set("shop")}>
              {SHOPS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Kategori">
          <input value={form.category} onChange={set("category")} list="cats" placeholder="Koper & Tas, Gadget, Skincare…" />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Catatan singkat (opsional)"><input value={form.note} onChange={set("note")} placeholder="Kenapa kamu suka produk ini" /></Field>
        <Msg msg={msg} />
        <div className="row">
          <button className="btn primary" disabled={pending}>{pending ? "Menyimpan…" : "Simpan"}</button>
          {form.id && <button type="button" className="btn" onClick={() => setForm(emptyProduct)}>Batal</button>}
        </div>
      </form>

      <div className="list">
        <h2>{products.length} produk</h2>
        {sorted.map((p) => (
          <div key={p.id} className="item">
            {p.image ? <img src={p.image} alt="" /> : <div className="ph">🧳</div>}
            <div className="grow">
              <b>{p.title}</b>
              <small>
                <span className="tag" style={{ background: SHOP_COLORS[p.shop] }}>{p.shop}</span> {p.price} · {p.category || "—"} · {clicks[p.id] || 0} klik
              </small>
            </div>
            <button className="btn sm" onClick={() => { setForm(p); setMsg(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
            <button className="btn sm danger" onClick={() => confirm(`Hapus "${p.title}"?`) && run(() => deleteProduct(p.id), "Produk dihapus.")}>Hapus</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DestinationsTab({ destinations }) {
  const [form, setForm] = useState(emptyDest);
  const { pending, msg, setMsg, run } = useSaver();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    run(() => saveDestination(form), form.id ? "Destinasi diperbarui." : "Destinasi ditambahkan!", () => setForm({ ...emptyDest, type: form.type }));
  };
  return (
    <div className="admin-grid">
      <form className="card" onSubmit={submit}>
        <h2>{form.id ? "Edit destinasi" : "Tambah destinasi"}</h2>
        <div className="seg">
          <button type="button" className={form.type === "visited" ? "active" : ""} onClick={() => setForm({ ...form, type: "visited" })}>🗺️ Sudah dikunjungi</button>
          <button type="button" className={form.type === "recommended" ? "active" : ""} onClick={() => setForm({ ...form, type: "recommended" })}>⭐ Rekomendasi</button>
        </div>
        <Field label="Nama tempat *"><input value={form.name} onChange={set("name")} placeholder="Labuan Bajo" required /></Field>
        <Field label="Lokasi" hint="Kata terakhir setelah koma dipakai untuk hitung jumlah negara/provinsi.">
          <input value={form.location} onChange={set("location")} placeholder="NTT, Indonesia" />
        </Field>
        <Field label="URL foto"><input value={form.image} onChange={set("image")} placeholder="https://…jpg" /></Field>
        {form.image && <img src={form.image} alt="" className="preview" />}
        <div className="row2">
          <Field label="Bulan kunjungan"><input type="month" value={form.date} onChange={set("date")} /></Field>
          <Field label="Rating">
            <select value={form.rating} onChange={set("rating")}>
              {[5, 4, 3, 2, 1, 0].map((n) => <option key={n} value={n}>{n ? "★".repeat(n) : "Tanpa rating"}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Cerita / tips"><textarea rows={4} value={form.description} onChange={set("description")} /></Field>
        <Field label="Link konten (opsional)" hint="Video TikTok / Reels / YouTube / Google Maps."><input value={form.link} onChange={set("link")} placeholder="https://…" /></Field>
        <Msg msg={msg} />
        <div className="row">
          <button className="btn primary" disabled={pending}>{pending ? "Menyimpan…" : "Simpan"}</button>
          {form.id && <button type="button" className="btn" onClick={() => setForm(emptyDest)}>Batal</button>}
        </div>
      </form>

      <div className="list">
        {["visited", "recommended"].map((t) => (
          <div key={t}>
            <h2>{t === "visited" ? "Sudah dikunjungi" : "Rekomendasi"} ({destinations.filter((d) => d.type === t).length})</h2>
            {destinations.filter((d) => d.type === t).map((d) => (
              <div key={d.id} className="item">
                {d.image ? <img src={d.image} alt="" /> : <div className="ph">📍</div>}
                <div className="grow"><b>{d.name}</b><small>{d.location} {d.date && "· " + d.date}</small></div>
                <button className="btn sm" onClick={() => { setForm(d); setMsg(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                <button className="btn sm danger" onClick={() => confirm(`Hapus "${d.name}"?`) && run(() => deleteDestination(d.id), "Destinasi dihapus.")}>Hapus</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileTab({ profile }) {
  const [form, setForm] = useState(profile);
  const { pending, msg, run } = useSaver();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const fields = [
    ["name", "Nama"], ["handle", "Username"], ["location", "Domisili"],
    ["avatar", "URL foto profil"], ["cover", "URL foto sampul"],
    ["instagram", "Link Instagram"], ["tiktok", "Link TikTok"], ["youtube", "Link YouTube"], ["email", "Email kerja sama"],
  ];
  return (
    <form className="card narrow" onSubmit={(e) => { e.preventDefault(); run(() => saveProfile(form), "Profil disimpan!"); }}>
      <h2>Profil</h2>
      {fields.slice(0, 3).map(([k, l]) => <Field key={k} label={l}><input value={form[k] || ""} onChange={set(k)} /></Field>)}
      <Field label="Bio"><textarea rows={3} value={form.bio || ""} onChange={set("bio")} /></Field>
      {fields.slice(3).map(([k, l]) => <Field key={k} label={l}><input value={form[k] || ""} onChange={set(k)} /></Field>)}
      <Msg msg={msg} />
      <button className="btn primary" disabled={pending}>{pending ? "Menyimpan…" : "Simpan profil"}</button>
    </form>
  );
}

export default function AdminPanel({ data, clicks, warn }) {
  const [tab, setTab] = useState("products");
  return (
    <main className="admin">
      <header className="admin-top">
        <b>Admin · {data.profile.name}</b>
        <div className="row">
          <a className="btn sm" href="/" target="_blank">Lihat website ↗</a>
          <button className="btn sm" onClick={() => logout()}>Keluar</button>
        </div>
      </header>
      {warn && <p className="err banner">Database belum terhubung, jadi perubahan tidak bisa disimpan. Di Vercel: Storage → Upstash for Redis → Connect, lalu Redeploy.</p>}
      <nav className="seg big">
        <button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}>🛍️ Produk</button>
        <button className={tab === "dest" ? "active" : ""} onClick={() => setTab("dest")}>🗺️ Destinasi</button>
        <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>👤 Profil</button>
      </nav>
      {tab === "products" && <ProductsTab products={data.products} clicks={clicks} />}
      {tab === "dest" && <DestinationsTab destinations={data.destinations} />}
      {tab === "profile" && <ProfileTab profile={data.profile} />}
    </main>
  );
}
