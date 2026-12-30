// Salin tampilan web ke Figma. Dijalankan di tab browser yang membuka jalan-jalan-eight.vercel.app:
// fetch file ini, eval, lalu POST window.__doc ke submitUrl dari Figma MCP html_to_figma (cssSelector .fig-page).
window.__imgs = window.__imgs || {};
window.__toData = async (u) => {
  if (window.__imgs[u]) return window.__imgs[u];
  try {
    const r = await fetch(u); const b = await r.blob();
    if (b.type.includes("svg")) { const t = await b.text(); return window.__imgs[u] = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(t))); }
    const bm = await createImageBitmap(b);
    const s = Math.min(1, 1200 / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
    c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    return window.__imgs[u] = c.toDataURL("image/jpeg", 0.8);
  } catch (e) { return ""; }
};
window.__worldD = window.__worldD || null;
window.__capture = async (path, w, name) => {
  if (!window.__worldD) { const t = await (await fetch("/world.svg")).text(); window.__worldD = t.match(/ d="([^"]+)"/)[1]; }
  const f = document.createElement("iframe");
  f.style.cssText = `position:fixed;left:-5000px;top:0;width:${w}px;height:1000px;border:0`;
  document.body.appendChild(f);
  await new Promise((r) => { f.onload = r; f.src = path; });
  await new Promise((r) => setTimeout(r, 2500));
  const win = f.contentWindow, doc = f.contentDocument;
  const st = doc.createElement("style"); st.textContent = "*{transition:none!important;animation:none!important}"; doc.head.appendChild(st);
  for (let y = 0; y < doc.body.scrollHeight; y += 500) { win.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }
  win.scrollTo(0, 0);
  doc.querySelectorAll(".reveal").forEach((e) => e.classList.remove("pre"));
  doc.querySelectorAll("video").forEach((v) => { const im = doc.createElement("img"); im.src = v.poster || "/hero-beranda.jpg"; im.className = v.className; im.style.cssText = v.style.cssText + ";object-fit:cover;width:100%;height:100%"; v.replaceWith(im); });
  await new Promise((r) => setTimeout(r, 800));
  doc.querySelectorAll("script,noscript,iframe,dialog:not([open])").forEach((e) => e.remove());
  const sandbox = doc.createElement("iframe"); sandbox.style.display = "none"; doc.body.appendChild(sandbox);
  const sd = sandbox.contentDocument; const defs = {};
  const defFor = (tag) => { if (defs[tag]) return defs[tag]; const e = sd.createElement(tag); sd.body.appendChild(e); const cs = sandbox.contentWindow.getComputedStyle(e); const o = {}; for (const p of cs) o[p] = cs.getPropertyValue(p); e.remove(); return defs[tag] = o; };
  const skip = /^(transition|animation|will-change|cursor|pointer-events|user-select|-webkit-user|touch-action|caret|outline|scroll|view-transition|-webkit-tap|speak|orphans|widows|page-break|break-|counter|quotes|block-size|inline-size|min-block|min-inline|max-block|max-inline|inset-|margin-block|margin-inline|padding-block|padding-inline|border-block|border-inline|perspective-origin|transform-origin)/;
  const walk = async (src, dst) => {
    if (src.nodeType !== 1) return;
    const tag = src.tagName.toLowerCase();
    const cs = win.getComputedStyle(src); const d = defFor(tag); let s = "";
    if (cs.display === "none" && tag !== "body") { dst.remove(); return; }
    for (const p of cs) { if (skip.test(p)) continue; const v = cs.getPropertyValue(p); if (v !== d[p]) s += `${p}:${v};`; }
    s += `text-decoration:${cs.textDecorationLine} ${cs.textDecorationStyle} ${cs.textDecorationColor};`;
    if (cs.position === "fixed" || cs.position === "sticky") s += "position:relative;top:auto;";
    if (/url\(/.test(cs.backgroundImage)) {
      const m = cs.backgroundImage.match(/url\("?(.*?)"?\)/); const data = await window.__toData(m[1]);
      s = s.replace(/background-image:[^;]*;/, "") + (data ? `background-image:url("${data}");` : "background-color:#e8e8e8;");
    }
    dst.removeAttribute("class"); dst.setAttribute("style", s);
    if (["path", "circle", "rect", "g"].includes(tag)) { dst.setAttribute("fill", cs.fill); dst.setAttribute("stroke", cs.stroke); dst.setAttribute("stroke-width", cs.strokeWidth); }
    if (tag === "img") { const data = await window.__toData(src.currentSrc || src.src); dst.setAttribute("src", data); dst.removeAttribute("srcset"); dst.removeAttribute("loading"); }
    if (tag === "image") {
      const href = src.getAttribute("href") || "";
      if (href.includes("world.svg")) { const p = doc.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", window.__worldD); p.setAttribute("fill", "#d9d9d9"); p.setAttribute("stroke", "#f5f5f5"); p.setAttribute("stroke-width", ".6"); dst.replaceWith(p); return; }
      dst.setAttribute("href", await window.__toData(new URL(href, f.src).href));
    }
    const sc = [...src.children], dc = [...dst.children];
    for (let i = 0; i < sc.length; i++) await walk(sc[i], dc[i]);
  };
  const clone = doc.body.cloneNode(true);
  await walk(doc.body, clone);
  sandbox.remove();
  const h = doc.documentElement.scrollHeight;
  const html = `<div class="fig-page" data-name="${name}" style="width:${w}px;height:${h}px;overflow:hidden;position:relative;background:#fff">${clone.innerHTML.replace(/<iframe[\s\S]*?<\/iframe>/g, "")}</div>`;
  f.remove();
  window.__pages = window.__pages || {}; window.__pages[name] = html;
  return [name, w, h, html.length];
};
window.__SPECS = [["/", 1440, "01 Beranda – Desktop"], ["/", 390, "01 Beranda – HP"], ["/destinasi", 1440, "02 Destinasi – Desktop"], ["/destinasi?negara=Singapore", 1440, "03 Negara (Singapore) – Desktop"], ["/destinasi?negara=Singapore", 390, "03 Negara (Singapore) – HP"], ["/destinasi?negara=Malaysia", 1440, "04 Negara banyak kota (Malaysia) – Desktop"], ["/barang", 1440, "05 Barang – Desktop"], ["/event", 1440, "06 Travel Fair – Desktop"], ["/itinerary", 1440, "07 Itinerary (coming soon) – Desktop"]];
window.__runAll = async () => { window.__pages = {}; window.__status = "running"; for (const [p, w, n] of window.__SPECS) { await window.__capture(p, w, n); window.__status = "done " + Object.keys(window.__pages).length; }
  const body = window.__SPECS.map(([, , n]) => window.__pages[n]).join('<div style="height:200px"></div>');
  window.__doc = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font-family:"Inter Tight",system-ui,sans-serif;display:flex;flex-direction:column;align-items:flex-start}</style></head><body>${body}</body></html>`;
  window.__status = "ready " + window.__doc.length; };
window.__runAll(); "started";
