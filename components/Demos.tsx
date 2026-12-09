"use client";
import Link from "next/link";
import { useI18n } from "./I18n";
import { Icon, SectionHead } from "./ui";
import { DEMOS12 } from "@/lib/demos12";
import { Glyph } from "./demos/glyphs";

/**
 * Demos completas: cada tarjeta lleva a su página (/demo/…), que funciona de verdad y se puede mandar por link.
 * Las capturas del celular (public/demos/*.webp) se sacan de las mismas demos; cada tarjeta usa los colores
 * de su negocio de ejemplo.
 */

/** Claves de cada demo (también se usan en /?demo=… , que redirige a la demo completa). */
export const DEMO_KEYS = ["barberia", "salon", "prestamos", "facturacion"] as const;

const LOOK: Record<(typeof DEMO_KEYS)[number], { bg: string; strip: string }> = {
  barberia: { bg: "#1E3A6E", strip: "repeating-linear-gradient(-45deg, #C8322F 0 10px, #fff 10px 16px, #1E3A6E 16px 26px, #fff 26px 32px)" },
  salon: { bg: "#3A1F3D", strip: "linear-gradient(90deg, #9C5B95 0 25%, #D83A56 25% 50%, #C49A55 50% 75%, #E3B9A5 75%)" },
  prestamos: { bg: "#0E3B2E", strip: "repeating-linear-gradient(90deg, #1F7A55 0 24px, #DDF1E6 24px 48px)" },
  facturacion: { bg: "#0F5E63", strip: "repeating-linear-gradient(90deg, #DCEDEC 0 10px, transparent 10px 16px)" },
};

export default function Demos() {
  const { t, lang } = useI18n();
  return (
    <section id="demos" className="relative bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.demos.title} sub={t.demos.sub} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {DEMO_KEYS.map((key, i) => {
            const [kind, title, desc] = t.demos.items[i];
            const look = LOOK[key];
            return (
              <Link key={key} href={`/demo/${key}`} data-track="Demo" data-track-info={key}
                className="group relative flex w-[86%] flex-none snap-start flex-col overflow-hidden rounded-[28px] text-white focus-visible:outline-offset-4 md:w-auto lg:min-h-[440px] lg:flex-row"
                style={{ background: look.bg }}>
                <span className="absolute inset-x-0 top-0 h-2" style={{ background: look.strip }} aria-hidden="true" />
                <div className="px-6 pt-8 sm:px-8 lg:w-[54%] lg:pb-8 lg:pr-2">
                  <div className="text-sm font-semibold text-white/65">{kind}</div>
                  <h3 className="mt-1.5 font-display text-[28px] font-bold leading-[1.05] tracking-tight sm:text-[32px]">{title}</h3>
                  <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/80">{desc}</p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold transition group-hover:gap-3" style={{ color: look.bg }}>
                    {t.demos.try}<Icon name="arrow" className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-8 flex flex-1 items-end justify-center px-6 lg:mt-6 lg:w-[46%] lg:pl-0">
                  <div className="w-[min(72%,250px)] translate-y-2 overflow-hidden rounded-t-[28px] border-[7px] border-b-0 border-black/85 bg-white shadow-[0_-24px_60px_-34px_rgba(0,0,0,.8)] transition duration-300 group-hover:translate-y-0 lg:w-full lg:max-w-[230px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/demos/${key}.webp`} width={780} height={1100} loading="lazy" decoding="async" alt={`${t.demos.try}: ${kind}`} className="block w-full" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-16">
          <h3 className="font-display text-[26px] font-bold tracking-tight sm:text-[32px]">{t.demos.more}</h3>
          <p className="mt-1 text-ink-soft">{t.demos.moreSub}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {DEMOS12.map(d => {
              const first = d.type === "store" ? d.products[0].i : d.items[0].i;
              return (
                <Link key={d.slug} href={`/demo/${d.slug}`} data-track="Demo" data-track-info={d.slug}
                  className="group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-[22px] p-4 transition hover:-translate-y-1 sm:p-5"
                  style={{ background: d.look.brand, color: d.look.brandInk }}>
                  <Glyph k={first} className="absolute -bottom-3 -right-3 h-24 w-24 opacity-20 transition group-hover:rotate-6 group-hover:opacity-30" stroke={1.5} />
                  <span className="relative text-xs font-semibold opacity-75">{d.name}</span>
                  <span className="relative">
                    <span className="block font-display text-[20px] font-bold leading-tight sm:text-[22px]">{lang === "en" ? d.kind_en : d.kind_es}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-sm font-bold opacity-90 transition group-hover:gap-2">{t.demos.try}<Icon name="arrow" className="h-3.5 w-3.5" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
