/** @OnlyCurrentDoc */
/**
 * Simpan data form "Ikutan" dari website ke tab "Pendaftar".
 * Cara pasang (sekali saja):
 * 1. Buka Google Sheet website → Extensions → Apps Script.
 * 2. Hapus isi Code.gs dan tempel semua kode ini.
 * 3. Klik Deploy → New deployment → pilih "Web app".
 *    Execute as: Me. Who has access: Anyone. Klik Deploy, izinkan aksesnya.
 * 4. Salin "Web app URL" (berakhiran /exec).
 * 5. Tempel URL itu di tab Profil, baris form_webhook. Selesai.
 */
const RAHASIA = ""; // isi kalau memakai SHEET_WEBHOOK_SECRET di Vercel
const KOLOM = ["Waktu", "Nama", "Email", "Instagram", "Tahu dari", "Destinasi impian", "Tips", "Negara tips", "Topik tips", "Setuju dihubungi", "Tampilkan di web?"];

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
    sh.appendRow([new Date(), t(d.nama), t(d.email), t(d.instagram), t(d.sumber), t(d.destinasi_impian), t(d.tips), t(d.tips_negara), t(d.tips_topik), d.setuju_dihubungi ? "Ya" : "Tidak", "Belum dicek"]);
    lock.releaseLock();
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
