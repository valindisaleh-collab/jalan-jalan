"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { tr, MONTHS } from "@/lib/i18n";

const Ctx = createContext("id");

export function LangProvider({ lang, children }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}

// t("teks Indonesia", { var }) → teks sesuai bahasa yang dipilih
export function useT() {
  const lang = useContext(Ctx);
  const t = (s, vars) => tr(lang, s, vars);
  t.lang = lang;
  t.months = MONTHS[lang] || MONTHS.id;
  return t;
}

export function LangSwitch() {
  const lang = useContext(Ctx);
  const router = useRouter();
  const set = (l) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  return (
    <span className="lang-switch" role="group" aria-label={tr(lang, "Ganti bahasa")}>
      <button className={lang === "id" ? "active" : ""} onClick={() => set("id")} aria-pressed={lang === "id"}>ID</button>
      <button className={lang === "en" ? "active" : ""} onClick={() => set("en")} aria-pressed={lang === "en"}>EN</button>
    </span>
  );
}
