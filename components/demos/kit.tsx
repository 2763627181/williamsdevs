"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { WHATSAPP } from "@/lib/dict";
import { useI18n } from "../I18n";

/**
 * Piezas comunes de las demos completas (/demo/…): el marco de la página (barra de WilliamsDevs,
 * título, celular + panel, pestañas en el celular y llamada final), la hora de RD y la burbuja de WhatsApp.
 * Cada demo pone su propio negocio, colores y letras.
 */

export type L = "es" | "en";

export function useLang(): L {
  const { lang } = useI18n();
  return lang === "en" ? "en" : "es";
}

/* ---------- Tiempo (los negocios de ejemplo están en RD) ---------- */

const TZ = "America/Santo_Domingo";
export function rdNow() {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find(x => x.type === t)?.value ?? 0);
  return { date: new Date(Date.UTC(g("year"), g("month") - 1, g("day"), 12)), minutes: g("hour") * 60 + g("minute") };
}
export const dayDate = (base: Date, i: number) => new Date(base.getTime() + i * 86_400_000);
export const fmtTime = (l: L, m: number) => new Intl.DateTimeFormat(l === "es" ? "es-DO" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, Math.floor(m / 60), m % 60)));
export const fmtDay = (l: L, d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(l === "es" ? "es-DO" : "en-US", { timeZone: "UTC", ...opts }).format(d);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const fmtMoney = (l: L, n: number, decimals = 0) => `${l === "es" ? "RD$" : "$"}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

/**
 * Fecha y minutos de "ahora" en RD. Empieza con un valor fijo (igual en el servidor y en el navegador)
 * y se pone al día apenas carga la página.
 */
export function useRdClock() {
  const [clock, setClock] = useState(() => ({ base: new Date(Date.UTC(2026, 0, 1, 12)), now: 12 * 60, ready: false }));
  useEffect(() => {
    const tick = () => { const r = rdNow(); setClock({ base: r.date, now: r.minutes, ready: true }); };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

/* ---------- Vista del celular (cliente) o del dueño ---------- */

export function useDemoView() {
  const [view, setView] = useState<"client" | "owner">("client");
  const stage = useRef<HTMLDivElement>(null);
  const seeOwner = () => { setView("owner"); stage.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return { view, setView, stage, seeOwner };
}

/* ---------- Burbuja de WhatsApp ---------- */

export function WaChat({ from, initial, color, children, time }: { from: string; initial: string; color: string; children: ReactNode; time: string }) {
  return (
    <div className="wa-bg rounded-2xl p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold" style={{ color: "#3b4a54" }}>
        <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] text-white" style={{ background: color }}>{initial}</span>{from}
      </div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[14px] leading-snug shadow-sm" style={{ color: "#111b21" }}>
        {children}
        <div className="mt-1 text-right text-[11px]" style={{ color: "#667781" }}>{time}</div>
      </motion.div>
    </div>
  );
}

/* ---------- El marco de la página ---------- */

export type ShellText = {
  bar: string; want: string; wantShort: string;
  title: string; sub: string; subMobile: string;
  tabClient: string; tabOwner: string; seeClient: string; seeYou: string;
  ctaTitle: string; ctaSub: string; ctaBtn: string; home: string; waText: string;
};

export type Theme = {
  bg: string;        // fondo de la página
  ink: string;       // texto
  soft: string;      // texto suave
  line: string;      // bordes de la barra
  frame: string;     // borde del celular
  cta: string;       // fondo de la llamada final
  ctaInk?: string;   // texto de la llamada final (blanco por defecto)
  dot: string;       // aviso en la pestaña del dueño
  body: string;      // clase de la letra del texto
  heading: string;   // clases de los títulos grandes (letra, peso, mayúsculas…)
  titleSize?: string; // tamaño del título (por defecto text-[44px] sm:text-[64px])
  ctaSize?: string;   // tamaño del título final (por defecto text-[36px] sm:text-[48px])
  tab?: string;       // color de las pestañas del celular (por defecto el del texto; útil en fondos oscuros)
};

const WA_GREEN = "#1f7a4d";

/** Botón para pasar toda la demo a inglés o a español (se recuerda en el navegador). */
export function LangSwitch() {
  const { lang, setLang } = useI18n();
  const next = lang === "en" ? "es" : "en";
  return (
    <button type="button" onClick={() => setLang(next)} aria-label={next === "en" ? "Translate this demo to English" : "Traducir esta demo al español"}
      title={next === "en" ? "Translate to English" : "Traducir al español"}
      className="flex flex-none items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 transition hover:border-slate-500">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>
      <span className="hidden sm:inline">{next === "en" ? "English" : "Español"}</span><span className="sm:hidden">{next === "en" ? "EN" : "ES"}</span>
    </button>
  );
}

export function DemoShell({ id, t, theme, view, setView, stage, alert, client, owner, ctaTop }: {
  id: string; t: ShellText; theme: Theme;
  view: "client" | "owner"; setView: (v: "client" | "owner") => void; stage: React.RefObject<HTMLDivElement | null>;
  alert: boolean; client: ReactNode; owner: ReactNode; ctaTop?: ReactNode;
}) {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.waText)}`;
  return (
    <div className={`min-h-screen ${theme.body}`} style={{ background: theme.bg, color: theme.ink }}>
      {/* Barra de WilliamsDevs: deja claro que es una demo */}
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur" style={{ borderColor: theme.line }}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="font-display text-lg font-bold text-brand">&lt;WD/&gt;</span>
            <span className="truncate text-sm font-semibold" style={{ color: theme.soft }}>{t.bar}</span>
          </Link>
          <div className="flex flex-none items-center gap-2">
            <LangSwitch />
            <a href={wa} target="_blank" rel="noopener" className="flex-none rounded-xl px-3.5 py-2 text-sm font-bold text-white transition hover:brightness-110" style={{ background: WA_GREEN }}>
              <span className="hidden sm:inline">{t.want}</span><span className="sm:hidden">{t.wantShort}</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section id={id} className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:pt-12">
          <h1 className={`max-w-3xl leading-[1.06] ${theme.titleSize ?? "text-[44px] sm:text-[64px]"} ${theme.heading}`}>{t.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] lg:hidden" style={{ color: theme.soft }}>{t.subMobile}</p>
          <p className="mt-3 hidden max-w-2xl text-lg lg:block" style={{ color: theme.soft }}>{t.sub}</p>

          {/* Celular: cambiar entre las dos vistas */}
          <div ref={stage} className="sticky top-14 z-20 -mx-4 mt-6 px-4 py-2 lg:hidden" style={{ background: theme.bg }}>
            <div className="grid grid-cols-2 rounded-2xl bg-white p-1" role="tablist">
              {(["client", "owner"] as const).map(v => (
                <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                  className="relative rounded-xl py-2.5 text-[15px] font-bold transition" style={{ color: view === v ? "#fff" : (theme.tab ?? theme.ink) }}>
                  {view === v && <motion.span layoutId={`${id}-tab`} className="absolute inset-0 rounded-xl" style={{ background: theme.tab ?? theme.ink }} transition={{ type: "spring", stiffness: 320, damping: 30 }} />}
                  <span className="relative">{v === "client" ? t.tabClient : t.tabOwner}</span>
                  {v === "owner" && alert && view !== "owner" && <span className="absolute right-3 top-2 h-2.5 w-2.5 rounded-full" style={{ background: theme.dot }} />}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-[390px_minmax(0,1fr)] lg:items-start">
            {/* En la computadora, la app va dentro de un celular */}
            <div className={`${view === "client" ? "block" : "hidden"} min-w-0 lg:block`}>
              <div className="hidden text-[15px] font-semibold lg:mb-3 lg:block" style={{ color: theme.soft }}>{t.seeClient}</div>
              <div data-demo-pane="client" className="-mx-4 overflow-hidden border-y bg-white sm:mx-0 sm:rounded-3xl sm:border lg:h-[760px] lg:rounded-[44px] lg:border-[10px] lg:shadow-[0_40px_80px_-40px_rgba(23,25,29,.55)]" style={{ borderColor: theme.frame }}>
                <div className="lg:h-full">{client}</div>
              </div>
            </div>
            <div className={`${view === "owner" ? "block" : "hidden"} min-w-0 lg:block`}>
              <div className="hidden text-[15px] font-semibold lg:mb-3 lg:block" style={{ color: theme.soft }}>{t.seeYou}</div>
              <div data-demo-pane="owner">{owner}</div>
            </div>
          </div>
        </section>

        <section id="quiero" style={{ background: theme.cta, color: theme.ctaInk ?? "#fff" }}>
          {ctaTop}
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className={`leading-[1.08] ${theme.ctaSize ?? "text-[36px] sm:text-[48px]"} ${theme.heading}`}>{t.ctaTitle}</h2>
              <p className="mt-3 text-lg opacity-80">{t.ctaSub}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noopener" className="rounded-2xl px-6 py-4 text-[17px] font-bold text-white transition hover:brightness-110" style={{ background: WA_GREEN }}>{t.ctaBtn}</a>
              <Link href="/" className="rounded-2xl border-2 border-current/30 px-6 py-4 text-[17px] font-bold transition hover:border-current">{t.home}</Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
