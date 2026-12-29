"use client";
import { useEffect } from "react";

// Hitung klik tombol penting di Google Analytics. Tombol ditandai dengan atribut data-track (nama event)
// dan data-label (opsional, mis. nama produk).
export default function Track() {
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target.closest?.("[data-track]");
      if (!el || typeof window.gtag !== "function") return;
      window.gtag("event", el.dataset.track, {
        label: el.dataset.label || el.textContent.trim().slice(0, 80),
        link_url: el.getAttribute("href") || "",
        page: location.pathname,
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
