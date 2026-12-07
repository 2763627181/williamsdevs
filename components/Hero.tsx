"use client";
import { useEffect, useState } from "react";
import { useI18n } from "./I18n";
import Bit from "./Bit";
import { Icon } from "./ui";
import { WHATSAPP } from "@/lib/dict";

const pixels = [
  [6, 18, 10], [12, 70, 14], [44, 9, 8], [88, 14, 12], [93, 58, 10], [70, 84, 14], [52, 92, 8], [30, 80, 10], [80, 36, 8],
];

const businesses = {
  es: ["Barberías", "Salones", "Prestamistas", "Tiendas de ropa", "Restaurantes", "Talleres", "Inmobiliarias", "Heladerías", "Firmas de taxes"],
  en: ["Barbershops", "Salons", "Lenders", "Clothing stores", "Restaurants", "Auto shops", "Real estate", "Ice cream shops", "Tax firms"],
};

export default function Hero() {
  const { t, lang } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI(v => v + 1), 2400); return () => clearInterval(id); }, []);
  const word = t.hero.rotate[i % t.hero.rotate.length];
  const bubble = t.hero.bit[i % t.hero.bit.length];
  const list = businesses[lang];

  return (
    <section id="inicio" className="relative overflow-hidden bg-white pt-28 sm:pt-36">
      {pixels.map(([x, y, s], k) => (
        <span key={k} className="pixel hidden sm:block" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${k * 0.37}s` }} aria-hidden="true" />
      ))}
      <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-4 sm:px-6 lg:grid-cols-[1.25fr_.75fr]">
        <div className="pb-4">
          <h1 className="h-display text-[3.1rem] text-ink min-[400px]:text-[3.6rem] sm:text-7xl lg:text-[5.6rem]">
            {t.hero.title1}
            <span className="relative block h-[1.18em] overflow-hidden text-brand">
              <span key={word} className="word-in absolute left-0 whitespace-nowrap">{word}</span>
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">{t.hero.sub}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="btn btn-primary h-14 px-7 text-base"><Icon name="wa" className="h-5 w-5" />{t.hero.primary}</a>
            <a href="#automatizaciones" className="btn btn-ghost h-14 px-7 text-base">{t.hero.secondary}</a>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-[360px] flex-col items-center lg:max-w-none">
          <div key={bubble} className="word-in relative z-10 mb-3 rounded-2xl border-2 border-ink bg-white px-5 py-3 font-display text-lg font-bold text-ink shadow-[4px_4px_0_var(--color-ink)]">
            {bubble}
            <span className="absolute -bottom-[9px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink bg-white" />
          </div>
          <Bit size={240} />
          {/* pixel pedestal */}
          <div className="-mt-3 grid grid-cols-8 gap-1" aria-hidden="true">
            {Array.from({ length: 16 }).map((_, k) => (
              <span key={k} className={`h-5 w-5 sm:h-6 sm:w-6 ${k < 8 ? "bg-brand" : "bg-mist"} ${k === 0 || k === 7 ? "opacity-0" : ""}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-16 overflow-hidden border-y border-line bg-paper py-5" aria-label={lang === "es" ? "Tipos de negocios" : "Business types"}>
        <div className="marquee flex w-max items-center gap-8 whitespace-nowrap">
          {[...list, ...list].map((b, k) => (
            <span key={k} className="flex items-center gap-8 font-display text-2xl font-bold text-ink">
              {b}<span className="h-3 w-3 bg-bit" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
