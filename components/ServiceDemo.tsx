"use client";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useI18n } from "./I18n";

// Video corto de la demo real (grabada en el celular) para cada servicio
type Look = { clip: string; color: string; glow: string; href: string; chips: { es: [string, string]; en: [string, string] } };
const LOOKS: Record<string, Look> = {
  web: { clip: "web", color: "#1d4ed8", glow: "#38bdf8", href: "/#demos", chips: { es: ["Cada negocio, su diseño", "Lista para el celular"], en: ["Every business, its own design", "Built for phones"] } },
  barber: { clip: "barber", color: "#1E3A6E", glow: "#C8322F", href: "/demo/barberia", chips: { es: ["Cita confirmada", "Recordatorio por WhatsApp"], en: ["Appointment confirmed", "WhatsApp reminder"] } },
  salon: { clip: "salon", color: "#3A1F3D", glow: "#D83A56", href: "/demo/salon", chips: { es: ["Depósito recibido", "Nueva cita para Mery"], en: ["Deposit received", "New booking for Mery"] } },
  loan: { clip: "loan", color: "#0E3B2E", glow: "#1F7A55", href: "/demo/prestamos", chips: { es: ["Pago registrado", "Recibo por WhatsApp"], en: ["Payment logged", "Receipt on WhatsApp"] } },
  ai: { clip: "ai", color: "#1d4ed8", glow: "#38bdf8", href: "/#agentes", chips: { es: ["Contestó a las 3:01 a. m.", "3 citas nuevas"], en: ["Replied at 3:01 a.m.", "3 new bookings"] } },
  invoice: { clip: "invoice", color: "#0F5E63", glow: "#1E8E3E", href: "/demo/facturacion", chips: { es: ["e-CF aceptado", "ITBIS calculado solo"], en: ["e-CF accepted", "Tax calculated for you"] } },
};

export function ServiceDemo({ kind, compact = false }: { kind: string; compact?: boolean }) {
  const { lang } = useI18n();
  const calm = useReducedMotion();
  const L = LOOKS[kind] ?? LOOKS.web;
  const [c1, c2] = L.chips[lang];
  const bob = (d: number) => (calm ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const, delay: d } });
  const w = compact ? 210 : 248;

  return (
    <div className="relative mx-auto flex flex-col items-center" style={{ maxWidth: 380 }}>
      {/* brillo del color de la demo */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[44%] h-[78%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${L.glow}, ${L.color} 55%, transparent)` }} />

      <div className="relative" style={{ width: w }}>
        <span className="absolute -top-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-md ring-1 ring-black/5">
          <span className="relative flex h-2 w-2">
            {!calm && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-70" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
          {lang === "es" ? "Demo real, en vivo" : "Real demo, live"}
        </span>
        <div className="relative overflow-hidden rounded-[38px] border-[8px] bg-white shadow-[0_40px_70px_-30px_rgba(11,27,58,.6)]" style={{ borderColor: "#0a0d14" }}>
          <video key={L.clip} className="block w-full" style={{ aspectRatio: "360 / 780" }} autoPlay muted loop playsInline preload="metadata" poster={`/demos/vid/${L.clip}.jpg`} aria-label={lang === "es" ? "Video de la demo funcionando" : "Video of the demo working"}>
            <source src={`/demos/vid/${L.clip}.webm`} type="video/webm" />
            <source src={`/demos/vid/${L.clip}.mp4`} type="video/mp4" />
          </video>
        </div>

        <motion.div className="absolute -left-14 top-[30%] z-20" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }}>
          <motion.div {...bob(0)} className="flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white px-3 py-2 text-[13px] font-semibold text-ink shadow-lg ring-1 ring-black/5">
            <span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: "#1f7a4d" }} aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </span>
            {c1}
          </motion.div>
        </motion.div>
        <motion.div className="absolute -right-12 top-[62%] z-20" initial={{ opacity: 0, x: 14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.45 }}>
          <motion.div {...bob(1.2)} className="whitespace-nowrap rounded-2xl px-3 py-2 text-[13px] font-semibold text-white shadow-lg" style={{ background: L.color }}>
            {c2}
          </motion.div>
        </motion.div>
      </div>

      <Link href={L.href} data-track="Servicio: demo" data-track-info={kind}
        className="relative mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition hover:brightness-110" style={{ background: L.color }}>
        {kind === "ai" ? (lang === "es" ? "Ver el agente" : "See the agent") : kind === "web" ? (lang === "es" ? "Ver las demos" : "See the demos") : (lang === "es" ? "Probar la demo" : "Try the demo")}
      </Link>
    </div>
  );
}

// Tres flechas hacia abajo que caen en cascada cuando el servicio está abierto
export function Chevrons({ on }: { on: boolean }) {
  const calm = useReducedMotion();
  return (
    <span className={`flex h-10 w-9 flex-none flex-col items-center justify-center ${on ? "text-brand" : "text-ink/35 group-hover:text-ink/70"}`} aria-hidden="true">
      {[0, 1, 2].map(i => (
        <motion.svg key={i} viewBox="0 0 24 12" className="-my-[3px] h-3 w-6" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
          animate={on && !calm ? { opacity: [0.15, 1, 0.15], y: [-3, 2, -3] } : { opacity: on ? 1 : 0.6 - i * 0.15, y: 0 }}
          transition={on && !calm ? { duration: 1.2, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" } : { duration: 0.2 }}>
          <path d="M3 2l9 8 9-8" />
        </motion.svg>
      ))}
    </span>
  );
}
