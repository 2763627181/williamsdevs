"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dict, type Dict, type Lang } from "@/lib/dict";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const I18nCtx = createContext<Ctx>({ lang: "es", t: dict.es, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("wd-lang"); } catch {}
    if (saved === "es" || saved === "en") setLangState(saved);
    else if (typeof navigator !== "undefined" && !navigator.language.toLowerCase().startsWith("es")) setLangState("en");
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("wd-lang", l); } catch {}
  };

  return <I18nCtx.Provider value={{ lang, t: dict[lang], setLang }}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);
