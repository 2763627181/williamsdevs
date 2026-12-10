"use client";
import { useI18n } from "./I18n";
import { Icon, Logo } from "./ui";
import Bit from "./Bit";
import { WHATSAPP } from "@/lib/dict";

export default function Footer() {
  const { t } = useI18n();
  return (
    <>
      <footer className="relative overflow-hidden bg-ink pt-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <Logo className="text-3xl [&>span]:text-bit" />
              <p className="mt-4 max-w-sm text-lg text-sky-100/80">{t.footer.tagline}</p>
              <div className="mt-6 flex gap-3">
                {[["ig", "https://instagram.com/williamsdevs_", "Instagram"], ["tt", "https://www.tiktok.com/@williamsdevs_", "TikTok"], ["wa", `https://wa.me/${WHATSAPP}`, "WhatsApp"]].map(([i, h, l]) => (
                  <a key={l} href={h} target="_blank" rel="noopener" aria-label={l} className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 text-sky-100 transition hover:border-bit hover:text-white"><Icon name={i} className="h-5 w-5" /></a>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-4">
              <div className="text-left md:text-right">
                <a href="/joshua-steven-williams" className="block font-display text-2xl font-bold underline-offset-4 hover:underline sm:text-3xl">Joshua Steven Williams</a>
                <div className="text-bit">{t.footer.role}, WilliamsDevs</div>
              </div>
              <div className="hidden sm:block"><Bit size={90} /></div>
            </div>
          </div>
          <div className="mt-14 select-none font-display text-[19vw] font-extrabold leading-[.8] tracking-tighter text-white/[.06] md:text-[15vw]" aria-hidden="true">williamsdevs</div>
          <p className="flex flex-wrap justify-between gap-3 border-t border-white/10 py-6 text-sm text-sky-100/60"><span>© {new Date().getFullYear()} WilliamsDevs. {t.footer.rights}</span><a href="/privacidad" className="underline-offset-4 hover:text-white hover:underline">{t.footer.privacy}</a></p>
        </div>
      </footer>
      <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" aria-label="WhatsApp" className="wa-float fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_10px_30px_rgba(16,185,129,.45)] sm:h-16 sm:w-16">
        <Icon name="wa" className="h-7 w-7 sm:h-8 sm:w-8" />
      </a>
    </>
  );
}
