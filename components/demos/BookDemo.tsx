"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { BookCfg } from "@/lib/demos12";
import { Glyph } from "./glyphs";
import { cap, dayDate, DemoShell, fmtDay, fmtMoney, fmtTime, useDemoView, useLang, useRdClock, WaChat, type L } from "./kit";
import { isDark } from "./StoreDemo";

/**
 * Demo de reservas (taller mecánico, gimnasio, rent a car): en el celular se escoge el servicio, plan o vehículo,
 * el día y la hora (o los días), y en el panel le llega al dueño al instante. Todo pasa en el navegador.
 */

const CLASSES = ["Spinning", "Funcional", "Crossfit", "Yoga", "Zumba"];
const UI = {
  es: {
    bar: "Demo hecha por WilliamsDevs", wantShort: "Lo quiero", tabClient: "Tu cliente", tabOwner: "Tú, el dueño", seeClient: "Lo que ve tu cliente", seeYou: "Lo que ves tú",
    cont: "Continuar", back: "Atrás", when: "¿Cuándo?", from: "Desde", days: "Días", perDay: "por día", data: "Tus datos", name: "Nombre", phone: "WhatsApp",
    total: "Total", deposit: "Depósito para reservar", confirm: "Confirmar reserva", demo: "Es una demo: no se cobra ni se envía nada.", today: "Hoy", tomorrow: "Mañana",
    seeOwner: (n: string) => `Ver cómo le llegó a ${n}`, again: "Hacer otra reserva", panel: (n: string) => `Panel de ${n}`, sample: "Datos de ejemplo",
    toast: (w: string, i: string) => `Nueva reserva: ${w}, ${i}`, fresh: "Nueva", spots: (k: number) => `${k} cupos`, full: "Lleno",
    ctaTitle: (k: string) => `¿Quieres esto para tu ${k.toLowerCase()}?`, ctaSub: "Joshua te prepara una demo con tus servicios, tus precios y tu nombre.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: (k: string) => `Hola Joshua, vi la demo de ${k.toLowerCase()} y quiero algo así para mi negocio.`, nights: (k: number) => `${k} ${k === 1 ? "día" : "días"}`,
  },
  en: {
    bar: "Demo made by WilliamsDevs", wantShort: "I want this", tabClient: "Your customer", tabOwner: "You, the owner", seeClient: "What your customer sees", seeYou: "What you see",
    cont: "Continue", back: "Back", when: "When?", from: "From", days: "Days", perDay: "per day", data: "Your details", name: "Name", phone: "WhatsApp",
    total: "Total", deposit: "Deposit to book", confirm: "Confirm booking", demo: "This is a demo: nothing is charged or sent.", today: "Today", tomorrow: "Tomorrow",
    seeOwner: (n: string) => `See how ${n} got it`, again: "Make another booking", panel: (n: string) => `${n} dashboard`, sample: "Sample data",
    toast: (w: string, i: string) => `New booking: ${w}, ${i}`, fresh: "New", spots: (k: number) => `${k} spots`, full: "Full",
    ctaTitle: (k: string) => `Want this for your ${k.toLowerCase()}?`, ctaSub: "Joshua builds you a demo with your services, prices and name.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: (k: string) => `Hi Joshua, I saw the ${k.toLowerCase()} demo and I want something like it for my business.`, nights: (k: number) => `${k} ${k === 1 ? "day" : "days"}`,
  },
};

export default function BookDemo({ cfg }: { cfg: BookCfg }) {
  const l: L = useLang(); const u = UI[l]; const C = cfg.look; const dark = isDark(C.bg);
  const { view, setView, stage, seeOwner } = useDemoView();
  const { base, now } = useRdClock();
  const [step, setStep] = useState(0);
  const [item, setItem] = useState<number | null>(null);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState<number | null>(null);
  const [nDays, setNDays] = useState(3);
  const [extras, setExtras] = useState<Record<number, boolean>>({ 0: true });
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [extra, setExtra] = useState(cfg.customer.extra);
  const [booked, setBooked] = useState<null | { at: number; who: string; label: string; when: string }>(null);

  const money = (n: number) => fmtMoney(l, l === "en" ? Math.round(n / 50) : n);
  const it = item === null ? null : cfg.items[item];
  const extraSum = cfg.extras.reduce((s, e, i) => s + (extras[i] ? e.p : 0), 0);
  const total = it ? (cfg.perDay ? it.p * nDays : it.p) + extraSum : 0;
  const days = [0, 1, 2, 3, 4].map(i => dayDate(base, i + 1));
  const dayLabel = (i: number) => i === 0 ? u.tomorrow : cap(fmtDay(l, days[i], { weekday: "short", day: "numeric" }));
  const busy = (d: number, t: number) => ((d * 7 + t / 60) % 5) === 1;
  const who = name.trim() || cfg.customer.name;
  const whenTxt = cfg.mode === "days" ? `${cap(fmtDay(l, days[day], { weekday: "long", day: "numeric", month: "long" }))} · ${u.nights(nDays)}` : `${dayLabel(day).toLowerCase()} ${fmtTime(l, time ?? 0)}`;
  const confirm = () => { if (!it) return; setBooked({ at: now, who, label: it.n, when: whenTxt }); setStep(3); };
  const waMsg = it ? cfg.wa.replace("{n}", who).replace("{i}", it.n.toLowerCase()).replace("{d}", cfg.mode === "days" ? cap(fmtDay(l, days[day], { weekday: "long", day: "numeric" })) : dayLabel(day).toLowerCase()).replace("{t}", fmtTime(l, time ?? 0)) : "";
  const canNext = step === 0 ? item !== null : step === 1 ? (cfg.mode === "days" || time !== null) : true;
  const fieldStyle = { borderColor: C.line, background: "transparent" };
  const ink2 = dark ? C.bg : "#fff";

  const client = (
    <div className={`flex h-full flex-col ${C.body}`} style={{ background: dark ? C.bg : "#fff", color: C.ink }}>
      <div className="relative flex-none overflow-hidden px-5 pb-5 pt-6" style={{ background: C.brand, color: C.brandInk }}>
        <div className={`text-[30px] leading-[1] ${C.head}`}>{cfg.name}</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm opacity-80">
          <span>{cfg.place}</span><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{cfg.hours}</span>
        </div>
        <div className="absolute -right-6 -top-6 opacity-15" aria-hidden="true"><Glyph k={cfg.items[0].i} className="h-28 w-28" stroke={1.4} /></div>
      </div>
      <div className="flex flex-none gap-1.5 px-5 pt-4" aria-hidden="true">
        {[0, 1, 2, 3].map(i => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= step ? C.brand : C.line }} />)}
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }} className="px-5 pb-28 pt-4">
              <h3 className={`text-[26px] leading-none ${C.head}`}>{cfg.q1}</h3>
              <ul className="mt-3 space-y-2">
                {cfg.items.map((x, i) => (
                  <li key={x.n}>
                    <button onClick={() => setItem(i)} className="flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left" style={{ borderColor: item === i ? C.brand : C.line, background: item === i ? C.tile : "transparent" }}>
                      <span className="grid h-12 w-12 flex-none place-items-center rounded-xl" style={{ background: item === i ? C.brand : C.tile, color: item === i ? C.brandInk : C.ink }}><Glyph k={x.i} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">{x.n}</span>
                        <span className="flex flex-wrap items-center gap-1.5 text-xs" style={{ color: C.soft }}>{x.meta}
                          {x.tag && <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: C.accent, color: isDark(C.accent) ? "#fff" : "#111" }}>{x.tag}</span>}</span>
                      </span>
                      <span className="flex-none text-right text-[15px] font-bold">{money(x.p)}{cfg.perDay && <span className="block text-[11px] font-normal" style={{ color: C.soft }}>{u.perDay}</span>}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }} className="px-5 pb-28 pt-4">
              <button onClick={() => setStep(0)} className="text-sm font-semibold" style={{ color: C.soft }}>‹ {u.back}</button>
              <h3 className={`mt-1 text-[26px] leading-none ${C.head}`}>{cfg.mode === "classes" ? cfg.q2 : cfg.mode === "days" ? u.from : u.when}</h3>
              <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
                {days.map((d, i) => (
                  <button key={i} onClick={() => { setDay(i); setTime(null); }} className="flex w-[62px] flex-none flex-col items-center rounded-2xl border-2 py-2"
                    style={day === i ? { background: C.brand, color: C.brandInk, borderColor: C.brand } : { borderColor: C.line }}>
                    <span className="text-[11px] font-semibold uppercase opacity-80">{i === 0 ? u.tomorrow : fmtDay(l, d, { weekday: "short" })}</span>
                    <span className="text-[20px] font-bold leading-tight">{fmtDay(l, d, { day: "numeric" })}</span>
                  </button>
                ))}
              </div>
              {cfg.mode === "slots" && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {cfg.times.map(t => {
                    const off = busy(day, t);
                    return <button key={t} disabled={off} onClick={() => setTime(t)} className="rounded-xl border py-3 text-[14px] font-semibold disabled:opacity-30"
                      style={time === t ? { background: C.brand, color: C.brandInk, borderColor: C.brand } : { borderColor: C.line }}>{fmtTime(l, t)}</button>;
                  })}
                </div>
              )}
              {cfg.mode === "classes" && (
                <ul className="mt-4 space-y-2">
                  {cfg.times.map((t, i) => {
                    const left = (t / 60 + day * 3) % 7; const full = left === 0;
                    return (
                      <li key={t}><button disabled={full} onClick={() => setTime(t)} className="flex w-full items-center justify-between rounded-2xl border-2 px-3.5 py-3 text-left disabled:opacity-40"
                        style={time === t ? { borderColor: C.brand, background: C.tile } : { borderColor: C.line }}>
                        <span><b className="block text-[15px]">{CLASSES[i % CLASSES.length]}</b><span className="text-xs" style={{ color: C.soft }}>{fmtTime(l, t)} · 50 min</span></span>
                        <span className="text-xs font-bold" style={{ color: full ? C.soft : C.ink }}>{full ? u.full : u.spots(left + 1)}</span>
                      </button></li>
                    );
                  })}
                </ul>
              )}
              {cfg.mode === "days" && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border-2 p-3" style={{ borderColor: C.line }}>
                  <span className="text-[15px] font-bold">{u.days}</span>
                  <span className="flex items-center gap-1">
                    <button aria-label="−" onClick={() => setNDays(n => Math.max(1, n - 1))} className="grid h-10 w-10 place-items-center rounded-xl text-xl font-bold" style={{ background: C.tile }}>−</button>
                    <motion.b key={nDays} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="w-8 text-center text-lg">{nDays}</motion.b>
                    <button aria-label="+" onClick={() => setNDays(n => Math.min(14, n + 1))} className="grid h-10 w-10 place-items-center rounded-xl text-xl font-bold" style={{ background: C.tile }}>+</button>
                  </span>
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && it && (
            <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }} className="px-5 pb-8 pt-4">
              <button onClick={() => setStep(1)} className="text-sm font-semibold" style={{ color: C.soft }}>‹ {u.back}</button>
              <div className="mt-1 rounded-2xl p-3.5 text-[14px]" style={{ background: C.tile }}>
                <b className="block text-[16px]">{it.n}</b><span style={{ color: C.soft }}>{whenTxt}</span>
              </div>
              <div className="mt-4 text-sm font-bold">{u.data}</div>
              <div className="mt-2 space-y-2">
                <input id="bk-name" value={name} onChange={e => setName(e.target.value)} placeholder={`${u.name} (${cfg.customer.name})`} className="w-full rounded-xl border px-3.5 py-3 text-[16px] outline-none" style={fieldStyle} />
                <input id="bk-phone" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" placeholder={`${u.phone} (${cfg.customer.phone})`} className="w-full rounded-xl border px-3.5 py-3 text-[16px] outline-none" style={fieldStyle} />
                <label className="block text-xs font-semibold" style={{ color: C.soft }}>{cfg.customer.extraLabel}
                  <input value={extra} onChange={e => setExtra(e.target.value)} className="mt-1 w-full rounded-xl border px-3.5 py-3 text-[16px] font-normal outline-none" style={{ ...fieldStyle, color: C.ink }} /></label>
              </div>
              <div className="mt-4 text-sm font-bold">Extras</div>
              <div className="mt-2 space-y-2">
                {cfg.extras.map((e, i) => (
                  <button key={e.n} onClick={() => setExtras(x => ({ ...x, [i]: !x[i] }))} className="flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-[14px]" style={{ borderColor: extras[i] ? C.brand : C.line }}>
                    <span className="flex items-center gap-2.5">
                      <span className="grid h-5 w-5 place-items-center rounded-md border-2" style={{ borderColor: extras[i] ? C.brand : C.line, background: extras[i] ? C.brand : "transparent", color: C.brandInk }}>
                        {extras[i] && <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="4"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                      </span>{e.n}</span>
                    <b>{e.p ? `+${money(e.p)}` : (l === "es" ? "Gratis" : "Free")}</b>
                  </button>
                ))}
              </div>
              <dl className="mt-4 space-y-1 text-[14px]">
                {cfg.perDay && <div className="flex justify-between"><dt style={{ color: C.soft }}>{money(it.p)} × {u.nights(nDays)}</dt><dd>{money(it.p * nDays)}</dd></div>}
                <div className="flex justify-between text-[17px] font-bold"><dt>{u.total}</dt><dd>{money(total)}</dd></div>
                {cfg.deposit && <div className="flex justify-between"><dt style={{ color: C.soft }}>{u.deposit}</dt><dd className="font-bold">{money(cfg.deposit)}</dd></div>}
              </dl>
              <button onClick={confirm} className="mt-4 w-full rounded-2xl py-4 text-[16px] font-bold" style={{ background: C.brand, color: C.brandInk }}>{u.confirm}</button>
              <p className="mt-2 text-center text-xs" style={{ color: C.soft }}>{u.demo}</p>
            </motion.div>
          )}

          {step === 3 && booked && it && (
            <motion.div key="s3" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }} className="px-5 pb-8 pt-5">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="grid h-16 w-16 place-items-center rounded-full" style={{ background: C.brand, color: C.brandInk }}>
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </motion.div>
              <h3 className={`mt-4 text-[28px] leading-none ${C.head}`}>{cfg.done}</h3>
              <div className="mt-3 rounded-2xl border p-3.5 text-[14px]" style={{ borderColor: C.line }}>
                <b className="block">{it.n}</b><span style={{ color: C.soft }}>{booked.when}</span>
                <div className="mt-1 flex justify-between"><span style={{ color: C.soft }}>{u.total}</span><b>{money(total)}</b></div>
              </div>
              {cfg.qr && (
                <div className="mt-3 flex items-center gap-3 rounded-2xl p-3.5" style={{ background: C.brand, color: C.brandInk }}>
                  <QrBox color={C.brandInk} />
                  <span><span className="block text-xs font-semibold opacity-80">{cfg.qr}</span><b className="block text-[17px]">{who}</b><span className="text-xs opacity-80">{it.n}</span></span>
                </div>
              )}
              <div className="mt-4"><WaChat from={cfg.name} initial={cfg.name[0]} color={C.brand === "#C6FF00" ? "#4d7c0f" : C.brand} time={fmtTime(l, booked.at)}>{waMsg}</WaChat></div>
              <button onClick={seeOwner} className="mt-4 w-full rounded-2xl py-3.5 text-[15px] font-bold" style={{ background: C.ink, color: ink2 }}>{u.seeOwner(cfg.name)}</button>
              <button onClick={() => { setStep(0); setItem(null); setTime(null); }} className="mt-2 w-full py-2 text-sm font-semibold" style={{ color: C.soft }}>{u.again}</button>
            </motion.div>
          )}
        </AnimatePresence>
        {step < 2 && canNext && (
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} className="sticky bottom-0 px-4 pb-4">
            <button onClick={() => setStep(s => s + 1)} className="flex w-full items-center justify-between rounded-2xl px-5 py-4 text-[16px] font-bold shadow-lg" style={{ background: C.brand, color: C.brandInk }}>
              <span>{u.cont}</span><span>{it ? money(cfg.perDay ? it.p * nDays : it.p) : ""}</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );

  const O = cfg.owner;
  const panelBg = dark ? C.tile : "#fff";
  const owner = (
    <div className={C.body} style={{ color: C.ink }}>
      <div className={`text-[30px] leading-none sm:text-[38px] ${C.head}`}>{u.panel(cfg.name)}</div>
      <div className="mt-1 text-sm" style={{ color: C.soft }}>{u.sample}</div>
      <AnimatePresence>
        {booked && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold" style={{ background: C.brand, color: C.brandInk }}>
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" style={{ background: C.brandInk }} /><span className="relative h-2.5 w-2.5 rounded-full" style={{ background: C.brandInk }} /></span>
            {u.toast(booked.who, booked.label.toLowerCase())}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {O.kpis.map(([k, v]) => (
          <div key={k} className="rounded-2xl p-3.5" style={{ background: panelBg }}>
            <div className="text-xs" style={{ color: C.soft }}>{k}</div><div className="mt-1 text-[22px] font-bold leading-none">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl p-4" style={{ background: panelBg }}>
          <div className={`mb-3 text-[22px] leading-none ${C.head}`}>{O.listTitle}</div>
          <ul className="space-y-2">
            {booked && (
              <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2.5 text-[14px]" style={{ borderColor: C.brand }}>
                <span className="min-w-0"><b className="block truncate">{booked.who} · {booked.label}</b><span className="text-xs" style={{ color: C.soft }}>{booked.when}</span></span>
                <span className="flex-none rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: C.brand, color: C.brandInk }}>{u.fresh}</span>
              </motion.li>
            )}
            {O.rows.map(([t, w, d, s]) => (
              <li key={w + t} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[14px]" style={{ background: dark ? C.bg : C.tile }}>
                <span className="min-w-0"><b className="block truncate">{w}</b><span className="text-xs" style={{ color: C.soft }}>{t} · {d}</span></span>
                <span className="flex-none text-xs font-bold">{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl p-4" style={{ background: panelBg }}>
          <div className={`mb-3 text-[22px] leading-none ${C.head}`}>{O.sideTitle}</div>
          <ul className="space-y-2.5">
            {O.side.map(([a, b, s]) => (
              <li key={a} className="flex items-start gap-2.5 text-sm leading-snug">
                <span className="mt-1 h-2.5 w-2.5 flex-none rounded-full" style={{ background: s === "ok" ? "#1f7a4d" : s === "warn" ? "#D97706" : C.brand === "#C6FF00" ? "#65a30d" : C.brand }} />
                <span><span className="block font-medium">{a}</span><span className="text-xs" style={{ color: C.soft }}>{b}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const kind = l === "es" ? cfg.kind_es : cfg.kind_en;
  return (
    <DemoShell id={`demo-${cfg.slug}`} theme={{
      bg: C.bg, ink: C.ink, soft: C.soft, line: C.line, frame: dark ? "#000" : C.ink, cta: C.brand, ctaInk: C.brandInk, dot: C.accent, body: C.body, heading: C.head, tab: dark ? "#111" : undefined,
      titleSize: C.upper ? "text-[38px] sm:text-[56px]" : undefined, ctaSize: C.upper ? "text-[30px] sm:text-[40px]" : undefined,
    }} view={view} setView={setView} stage={stage} alert={!!booked}
      t={{
        bar: u.bar, want: l === "es" ? cfg.want : `I want this for my ${cfg.kind_en.toLowerCase()}`, wantShort: u.wantShort,
        title: cfg.title[l === "es" ? 0 : 1], sub: cfg.sub[l === "es" ? 0 : 1], subMobile: cfg.sub[l === "es" ? 0 : 1],
        tabClient: u.tabClient, tabOwner: u.tabOwner, seeClient: u.seeClient, seeYou: u.seeYou,
        ctaTitle: u.ctaTitle(kind), ctaSub: u.ctaSub, ctaBtn: u.ctaBtn, home: u.home, waText: u.waText(kind),
      }} client={client} owner={owner} />
  );
}

function QrBox({ color }: { color: string }) {
  const cells: [number, number][] = [];
  let s = 7;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { s = (s * 16807) % 2147483647; if (s % 3 === 0) cells.push([x, y]); }
  const finder = (x: number, y: number) => <g key={`${x}${y}`}><rect x={x} y={y} width="3" height="3" fill="none" stroke={color} strokeWidth=".7" /><rect x={x + 1} y={y + 1} width="1" height="1" fill={color} /></g>;
  return (
    <svg viewBox="-.5 -.5 10 10" className="h-16 w-16 flex-none rounded-lg p-1" style={{ background: color === "#fff" ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.08)" }} aria-hidden="true">
      {cells.filter(([x, y]) => !((x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5))).map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />)}
      {finder(0, 0)}{finder(6, 0)}{finder(0, 6)}
    </svg>
  );
}
