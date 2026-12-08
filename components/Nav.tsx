"use client";
import { useEffect, useState } from "react";
import { useI18n } from "./I18n";
import { Logo, Icon } from "./ui";
import { WHATSAPP } from "@/lib/dict";

export default function Nav() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links: [string, string][] = [["#servicios", t.nav.services], ["#agentes", t.nav.agents], ["#automatizaciones", t.nav.flows], ["#demos", t.nav.demos], ["#proyectos", t.nav.projects], ["#contacto", t.nav.contact]];

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? "border-b border-line bg-white/85 backdrop-blur-xl" : ""}`}>
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#inicio" className="flex items-center gap-2.5 text-ink">
          <Logo className="text-2xl" />
          <span className="hidden font-display text-lg font-bold min-[380px]:inline lg:hidden xl:inline">WilliamsDevs</span>
        </a>
        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {links.map(([h, l]) => <a key={h} href={h} className="whitespace-nowrap text-[15px] font-medium text-ink-soft transition hover:text-ink">{l}</a>)}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === "es" ? "en" : "es")} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
            className="relative flex h-10 w-[84px] items-center rounded-full border border-line bg-paper p-1 text-sm font-bold">
            <span className={`absolute top-1 h-8 w-[38px] rounded-full bg-ink transition-all duration-300 ${lang === "es" ? "left-1" : "left-[42px]"}`} />
            <span className={`relative z-10 w-[38px] text-center ${lang === "es" ? "text-white" : "text-ink-soft"}`}>ES</span>
            <span className={`relative z-10 w-[38px] text-center ${lang === "en" ? "text-white" : "text-ink-soft"}`}>EN</span>
          </button>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="btn btn-primary hidden h-10 px-5 text-sm sm:inline-flex">{t.nav.cta}</a>
          <button className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink lg:hidden" onClick={() => setOpen(!open)} aria-label="Menú" aria-expanded={open}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </div>
      </nav>
      {open && (
        <div className="px-4 pb-6 lg:hidden">
          {links.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 font-display text-2xl font-bold text-ink">{l}</a>)}
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="btn btn-primary mt-5 h-12 w-full"><Icon name="wa" className="h-5 w-5" />{t.nav.cta}</a>
        </div>
      )}
    </header>
  );
}
