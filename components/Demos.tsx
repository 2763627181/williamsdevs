"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "./I18n";

const item = { hidden: { opacity: 0, y: 10 }, show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.07 } }) };

function Barber({ en }: { en: boolean }) {
  const [stamps, setStamps] = useState(3);
  useEffect(() => { const id = setInterval(() => setStamps(s => (s >= 10 ? 3 : s + 1)), 1100); return () => clearInterval(id); }, []);
  return (
    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">
      <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-amber-600 p-5 text-white sm:p-6">
        <div className="text-sm font-semibold opacity-85">{en ? "Loyalty card" : "Tarjeta de fidelidad"}</div>
        <div className="mt-1 font-display text-2xl font-bold">Dylan Barbershop</div>
        <div className="mt-5 grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div key={i} animate={{ scale: i < stamps ? 1 : 0.85, opacity: i < stamps ? 1 : 0.35 }} className="grid aspect-square place-items-center rounded-full bg-white">
              {i < stamps && <span className="h-3 w-3 rounded-full bg-orange-500" />}
            </motion.div>
          ))}
        </div>
        <div className="mt-5 font-semibold">{stamps >= 10 ? (en ? "Free cut unlocked" : "¡Corte gratis desbloqueado!") : en ? `${stamps}/10 — ${10 - stamps} to go` : `${stamps}/10 — faltan ${10 - stamps}`}</div>
      </div>
      <div className="space-y-2.5">
        <div className="px-1 text-sm font-semibold text-ink-soft">{en ? "Today's appointments" : "Citas de hoy"}</div>
        {[["Carlos M.", "10:00 AM"], ["Luis R.", "10:45 AM"], ["Miguel A.", "11:30 AM"], ["José P.", "12:15 PM"]].map(([n, h], i) => (
          <motion.div key={n} custom={i} variants={item} initial="hidden" animate="show" className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-3.5">
            <div className="min-w-0"><div className="truncate font-semibold text-ink">{n}</div><div className="text-sm text-ink-soft">{en ? "Haircut + beard" : "Corte + barba"}</div></div>
            <span className="flex-none rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">{h}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Salon({ en }: { en: boolean }) {
  const cols = [["Ana", "bg-pink-500"], ["Carla", "bg-fuchsia-500"], ["Luisa", "bg-orange-500"]];
  const aps = [[0, 0, 1, "María"], [1, 0.5, 1.5, "Laura"], [2, 1, 1, "Sofía"], [0, 1.6, 1, "Paola"], [1, 2.4, 1, "Rosa"], [2, 2.4, 1.2, "Carmen"]] as const;
  const H = 58;
  return (
    <div className="grid grid-cols-[34px_repeat(3,minmax(0,1fr))] gap-2 p-4 sm:grid-cols-[50px_repeat(3,minmax(0,1fr))] sm:gap-3 sm:p-6">
      <div className="pt-9 text-[11px] text-ink-soft sm:text-xs">{["9:00", "10:00", "11:00", "12:00"].map(h => <div key={h} style={{ height: H }}>{h}</div>)}</div>
      {cols.map(([n, c], ci) => (
        <div key={n} className="min-w-0">
          <div className="mb-2 flex items-center gap-1.5 truncate text-sm font-semibold text-ink sm:text-base"><span className={`h-5 w-5 flex-none rounded-full ${c}`} />{n}</div>
          <div className="relative rounded-2xl bg-paper" style={{ height: H * 4 }}>
            {aps.filter(a => a[0] === ci).map((a, k) => (
              <motion.div key={a[3]} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + (ci * 2 + k) * 0.12, type: "spring" }}
                className={`absolute inset-x-1 overflow-hidden rounded-xl ${c} p-1.5 text-white sm:p-2`} style={{ top: a[1] * H + 3, height: a[2] * H - 6 }}>
                <b className="block truncate text-[13px] sm:text-sm">{a[3]}</b><div className="truncate text-[11px] opacity-90 sm:text-xs">✓ {en ? "Confirmed" : "Confirmada"}</div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Loans({ en }: { en: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => { let x = 0; const id = setInterval(() => { x += 0.04; setV(Math.min(1, x)); if (x >= 1) clearInterval(id); }, 30); return () => clearInterval(id); }, []);
  const rows = [["Ramón Peña", 0.5, false], ["Pedro Martínez", 0.3, true], ["Yolanda Cruz", 0.83, false], ["Luis Reyes", 0.33, false]] as const;
  return (
    <div className="p-4 sm:p-6">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[[en ? "Lent" : "Prestado", `${Math.round(485 * v)}K`, "text-ink"], [en ? "Collected" : "Cobrado", `${Math.round(126 * v)}K`, "text-emerald-600"], [en ? "Late" : "Atrasados", `${Math.round(3 * v)}`, "text-red-600"]].map(([l, n, c]) => (
          <div key={l} className="rounded-2xl bg-paper p-3 sm:p-4"><div className="text-xs text-ink-soft sm:text-sm">{l}</div><div className={`mt-1 font-display text-xl font-bold sm:text-3xl ${c}`}>{l === (en ? "Late" : "Atrasados") ? n : `RD$ ${n}`}</div></div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {rows.map(([n, p, late], i) => (
          <motion.div key={n} custom={i} variants={item} initial="hidden" animate="show" className={`rounded-2xl p-3 ${late ? "late-row bg-red-50" : "bg-paper"}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-ink">{n}</span>
              <span className={`flex-none rounded-full px-2.5 py-0.5 text-xs font-semibold ${late ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>{late ? (en ? "Reminder sent" : "Recordatorio enviado") : en ? "On time" : "Al día"}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><motion.div className={`h-full ${late ? "bg-red-400" : "bg-emerald-500"}`} initial={{ width: 0 }} animate={{ width: `${p * 100}%` }} transition={{ delay: 0.4 + i * 0.1, duration: 0.8 }} /></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Invoice({ en }: { en: boolean }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOk(true), 1600); return () => clearTimeout(id); }, []);
  const bars = [0.45, 0.6, 0.4, 0.75, 0.9, 1];
  return (
    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">
      <div className="rounded-2xl border border-line p-4 sm:p-5">
        <div className="font-display text-lg font-bold text-ink">{en ? "New invoice" : "Nueva factura"}</div>
        {[["2 × Corte", "1,000"], ["1 × Tratamiento", "1,500"], ["3 × Gel", "750"]].map(([a, b], i) => (
          <motion.div key={a} custom={i} variants={item} initial="hidden" animate="show" className="flex justify-between border-b border-dashed border-line py-2 text-sm"><span>{a}</span><b>RD$ {b}</b></motion.div>
        ))}
        <div className="mt-2 flex justify-between text-sm text-ink-soft"><span>ITBIS 18%</span><span>RD$ 585</span></div>
        <div className="mt-1 flex justify-between font-display text-xl font-bold text-ink"><span>Total</span><span>RD$ 3,835</span></div>
        <motion.div animate={{ backgroundColor: ok ? "#dcfce7" : "#e8f0fe", color: ok ? "#166534" : "#1d4ed8" }} className="mt-4 rounded-xl px-3 py-2.5 text-sm font-semibold">
          {ok ? (en ? "✓ e-CF accepted" : "✓ e-CF aceptado") : en ? "Sending e-CF…" : "Enviando e-CF…"}
        </motion.div>
      </div>
      <div className="rounded-2xl bg-paper p-4 sm:p-5">
        <div className="font-semibold text-ink">{en ? "Sales this week" : "Ventas de la semana"}</div>
        <div className="mt-4 flex h-36 items-end gap-2 sm:h-44">
          {bars.map((b, i) => <motion.div key={i} className={`flex-1 rounded-t-lg ${i === 5 ? "bg-brand" : "bg-bit/40"}`} initial={{ height: 0 }} animate={{ height: `${b * 100}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 0.7 }} />)}
        </div>
        <div className="mt-4 font-display text-2xl font-bold text-ink">RD$ 184,250</div>
      </div>
    </div>
  );
}

/** Página de la demo completa de cada pestaña (las que ya existen). */
const FULL: (string | null)[] = ["/demo/barberia", null, null, null];

/** Claves de cada demo, en el mismo orden que las pestañas. */
export const DEMO_KEYS = ["barberia", "salon", "prestamos", "facturacion"];

export default function Demos() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState(0);
  // Enlace directo a una demo: /?demo=barberia#demos (barberia, salon, prestamos, facturacion)
  useEffect(() => {
    const i = DEMO_KEYS.indexOf(new URLSearchParams(window.location.search).get("demo") ?? "");
    if (i > 0) setTab(i);
  }, []);
  const en = lang === "en";
  const views = [<Barber key="b" en={en} />, <Salon key="s" en={en} />, <Loans key="l" en={en} />, <Invoice key="i" en={en} />];
  const urls = ["dylan-barbershop.app", "studio-bella.app", "prestamos-panel.app", "facturacion-ecf.app"];
  return (
    <section id="demos" className="relative bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="h-display text-[2.4rem] text-ink sm:text-6xl">{t.demos.title}</h2>
          <p className="mt-5 text-lg text-ink-soft">{t.demos.sub}</p>
        </div>
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist">
          {t.demos.tabs.map((l, i) => (
            <button key={l} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} data-track="Demo" data-track-info={DEMO_KEYS[i]}
              className={`relative flex-none rounded-full border-2 px-5 py-2.5 text-sm font-bold transition ${tab === i ? "border-ink text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
              {tab === i && <motion.span layoutId="tabpill" className="absolute inset-[-2px] rounded-full bg-ink" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
        <div className="overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_30px_70px_-40px_rgb(11_27_58/.35)]">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="h-3 w-3 flex-none rounded-full bg-[#ff6b6b]" /><span className="h-3 w-3 flex-none rounded-full bg-[#ffd166]" /><span className="h-3 w-3 flex-none rounded-full bg-[#06d6a0]" />
            <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-paper px-4 py-1.5 text-center text-xs text-ink-soft">{urls[tab]}</span>
          </div>
          <div className="min-h-[340px]">
            <AnimatePresence mode="wait">
              <motion.div key={tab + lang} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
                {views[tab]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        {/* Demos completas (página propia que se puede mandar por link) */}
        {FULL[tab] && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={FULL[tab]!} className="btn btn-primary h-12 px-6">{en ? "Try the full demo" : "Probar la demo completa"}</Link>
            <span className="text-sm text-ink-soft">{en ? "Book an appointment and see how it reaches the owner." : "Haz una cita y mira cómo le llega al dueño."}</span>
          </div>
        )}
      </div>
    </section>
  );
}
