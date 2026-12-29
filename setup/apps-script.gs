/** @OnlyCurrentDoc */
/**
 * Otomatisasi Google Sheet website Aldo.
 *
 * 1. doPost: simpan data form "Ikutan Berbagi" dari website ke tab "Pendaftar".
 * 2. onEdit: kalau kolom "Status cek" di tab Pendaftar diubah jadi "Tampilkan di web",
 *    tipsnya otomatis disalin ke tab "Tips" (langsung tampil di website) dan statusnya
 *    berubah jadi "Sudah masuk Tips". Kalau diubah jadi "Jangan tampilkan", tips yang
 *    sudah masuk otomatis disembunyikan (centang Tampil dihapus).
 * 3. Menu "Website" di atas Sheet: tombol cadangan untuk memindahkan semua tips sekaligus.
 *
 * Cara pasang (sekali saja):
 * 1. Buka Google Sheet website → Extensions → Apps Script.
 * 2. Hapus isi Code.gs dan tempel semua kode ini, lalu Save.
 * 3. Untuk form website: Deploy → New deployment → "Web app".
 *    Execute as: Me. Who has access: Anyone. Salin "Web app URL" (berakhiran /exec)
 *    ke tab Profil, baris form_webhook.
 */
const RAHASIA = ""; // isi kalau memakai SHEET_WEBHOOK_SECRET di Vercel
const KOLOM = ["Waktu", "Nama", "Email", "Instagram", "Tahu dari", "Destinasi impian", "Tips", "Negara tips", "Topik tips", "Setuju dihubungi", "Status cek", "Dicek oleh", "Tanggal dicek"];
const STATUS = { baru: "Belum dicek", tampil: "Tampilkan di web", jangan: "Jangan tampilkan", masuk: "Sudah masuk Tips" };

function doPost(e) {
  const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const d = JSON.parse(e.postData.contents);
    if (RAHASIA && d.secret !== RAHASIA) return out({ ok: false, error: "secret" });
    if (!d.nama || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || "") || String(d.tips || "").length < 10) return out({ ok: false, error: "invalid" });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName("Pendaftar");
    if (!sh) { sh = ss.insertSheet("Pendaftar"); sh.appendRow(KOLOM); sh.setFrozenRows(1); sh.getRange(1, 1, 1, KOLOM.length).setFontWeight("bold"); }
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    // Tanda ' di depan supaya teks tidak dibaca sebagai rumus
    const t = (v) => "'" + String(v || "");
    sh.appendRow([new Date(), t(d.nama), t(d.email), t(d.instagram), t(d.sumber), t(d.destinasi_impian), t(d.tips), t(d.tips_negara), t(d.tips_topik), d.setuju_dihubungi ? "Ya" : "Tidak", STATUS.baru]);
    lock.releaseLock();
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Website")
    .addItem("Pindahkan semua tips yang sudah dicek ke tab Tips", "prosesSemua")
    .addToUi();
}

// Jalan sendiri setiap kali ada yang mengubah isi Sheet
function onEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== "Pendaftar") return;
  const head = kepala(sh);
  const col = head["status cek"];
  if (!col) return;
  const r0 = e.range.getRow(), c0 = e.range.getColumn();
  if (col < c0 || col > c0 + e.range.getNumColumns() - 1) return;
  for (let r = Math.max(2, r0); r < r0 + e.range.getNumRows(); r++) prosesBaris(sh, head, r);
}

function prosesSemua() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Pendaftar");
  if (!sh) return;
  const head = kepala(sh);
  let n = 0;
  for (let r = 2; r <= sh.getLastRow(); r++) if (prosesBaris(sh, head, r) === "masuk") n++;
  SpreadsheetApp.getActiveSpreadsheet().toast(n + " tips dipindahkan ke tab Tips", "Website", 5);
}

function kepala(sh) {
  const h = {};
  sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].forEach((v, i) => { h[String(v).trim().toLowerCase()] = i + 1; });
  return h;
}

function prosesBaris(sh, head, r) {
  const row = sh.getRange(r, 1, 1, sh.getLastColumn()).getValues()[0];
  const ambil = (k) => (head[k] ? String(row[head[k] - 1] || "").trim() : "");
  const status = ambil("status cek");
  const tgl = head["tanggal dicek"];
  if (tgl) sh.getRange(r, tgl).setValue(status && status !== STATUS.baru ? (row[tgl - 1] || new Date()) : "");
  if (!ambil("tips")) return "";

  const kode = "Form Ikutan · " + ambil("nama") + " · " + Utilities.formatDate(new Date(row[head["waktu"] - 1] || new Date()), SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), "d MMM yyyy HH:mm");
  const tips = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Tips");
  if (!tips) return "";
  const th = kepala(tips);
  const ada = cariTips(tips, th, kode);

  if (status === STATUS.tampil) {
    if (ada) tips.getRange(ada, th["tampil"]).setValue(true);
    else {
      const baru = new Array(tips.getLastColumn()).fill("");
      const isi = (k, v) => { if (th[k]) baru[th[k] - 1] = v; };
      const negara = ambil("negara tips");
      const ig = ambil("instagram");
      isi("region", negara || "Umum");
      isi("negara", negara);
      isi("kategori", ambil("topik tips") || "Lainnya");
      isi("tips", ambil("tips"));
      isi("dari", ig ? (ig.startsWith("@") ? ig : "@" + ig) : ambil("nama"));
      isi("tampil", true);
      isi("masuk dari", kode);
      // Baris kosong pertama setelah tips terakhir (kolom centang Tampil membuat appendRow lompat ke bawah)
      const isiTips = tips.getRange(1, th["tips"], tips.getMaxRows(), 1).getValues();
      let akhir = isiTips.length;
      while (akhir > 1 && !String(isiTips[akhir - 1][0]).trim()) akhir--;
      if (akhir + 1 > tips.getMaxRows()) tips.insertRowAfter(tips.getMaxRows());
      tips.getRange(akhir + 1, 1, 1, baru.length).setValues([baru]);
    }
    sh.getRange(r, head["status cek"]).setValue(STATUS.masuk);
    return "masuk";
  }
  if (status === STATUS.jangan && ada) tips.getRange(ada, th["tampil"]).setValue(false);
  return "";
}

function cariTips(tips, th, kode) {
  if (!th["masuk dari"] || tips.getLastRow() < 2) return 0;
  const vals = tips.getRange(2, th["masuk dari"], tips.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (String(vals[i][0]) === kode) return i + 2;
  return 0;
}
