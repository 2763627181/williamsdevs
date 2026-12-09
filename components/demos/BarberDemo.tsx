"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { WHATSAPP } from "@/lib/dict";
import { useI18n } from "../I18n";

/**
 * Demo completa de barbería (/demo/barberia): a la izquierda lo que ve el cliente (reserva su cita)
 * y a la derecha lo que ve el dueño (la cita le llega al instante, con el recordatorio por WhatsApp).
 * Todo pasa en el navegador: no se guarda ni se envía nada.
 */

type L = "es" | "en";

const C = { red: "#C8322F", navy: "#1E3A6E", brass: "#B98B46", ink: "#17191D", soft: "#5B6270", tile: "#EEF1F5", chrome: "#D9DEE5" };

const SERVICES = [
  { es: "Corte clásico", en: "Classic cut", min: 30, rd: 500, us: 30 },
  { es: "Corte + barba", en: "Cut + beard", min: 45, rd: 700, us: 40 },
  { es: "Perfilado de barba", en: "Beard trim", min: 20, rd: 300, us: 20 },
  { es: "Corte de niño", en: "Kids cut", min: 30, rd: 400, us: 25 },
  { es: "Diseño en el pelo", en: "Hair design", min: 15, rd: 200, us: 10 },
];

const BARBERS = [
  { name: "Dylan", es: "El dueño, 12 años cortando", en: "The owner, 12 years cutting", color: C.navy },
  { name: "Kelvin", es: "Especialista en degradados", en: "Fade specialist", color: C.red },
  { name: "Junior", es: "Barbas y diseños", en: "Beards and designs", color: C.brass },
];

const CLIENTS = ["Luis R.", "Miguel A.", "José P.", "Ángel M.", "Ramón T.", "Wilson D.", "Yeison C.", "Frank B.", "Héctor V.", "Enmanuel G.", "Joel S.", "Rafael N."];

/** Turnos de 9:00 a. m. a 7:30 p. m., cada 30 minutos (en minutos desde medianoche). */
const SLOTS = Array.from({ length: 22 }, (_, i) => 9 * 60 + i * 30);
const OPEN_FROM = 9 * 60, OPEN_TO = 20 * 60;

const T = {
  es: {
    bar: "Demo hecha por WilliamsDevs", want: "Quiero esto para mi barbería", wantShort: "Lo quiero",
    title: "Así reservan tus clientes y así lo ves tú",
    sub: "Haz una cita en el celular de la izquierda y mira cómo le llega al barbero al instante, con su recordatorio por WhatsApp.",
    subMobile: "Haz una cita como si fueras un cliente y después mira cómo le llega al barbero.",
    tabClient: "Tu cliente", tabOwner: "Tú, el dueño", seeClient: "Lo que ve tu cliente", seeYou: "Lo que ves tú",
    city: "Santiago de los Caballeros", open: "Abierto hasta las 8:00 p. m.",
    steps: ["Servicio", "Barbero", "Día y hora", "Tus datos", "Listo"],
    q0: "¿Qué te vas a hacer?", q1: "¿Con quién?", q2: "¿Cuándo te viene bien?", q3: "Confirma tu cita",
    any: "El primero disponible", anySub: "Te damos el turno más cercano", next: "Próximo turno", none: "Sin turnos hoy",
    today: "Hoy", tomorrow: "Mañana", noSlots: "Ese día ya no quedan turnos. Prueba otro día.",
    name: "Tu nombre", phone: "Tu WhatsApp", demoNote: "Es una demo: no se guarda ni se envía nada.",
    confirm: "Confirmar cita", back: "Atrás", with: "con",
    done: "¡Cita confirmada!", doneSub: "Te llegó la confirmación por WhatsApp y te recordamos una hora antes.",
    waFrom: "Dylan Barbershop",
    wa: (n: string, d: string, t: string, b: string) => `¡Listo, ${n}! ✂️ Tu cita quedó para ${d} a las ${t} con ${b}. Te escribo una hora antes. Si necesitas cambiarla, responde CAMBIAR.`,
    stamps: (k: number) => `Llevas ${k} de 10 cortes. El 10 es gratis.`, loyalty: "Tarjeta de fidelidad",
    seeOwner: "Ver cómo le llegó a Dylan", again: "Hacer otra cita",
    panel: "Panel de Dylan Barbershop", sample: "Datos de ejemplo",
    kAppts: "Citas", kMoney: "Ingresos del día", kSent: "Recordatorios enviados", kNew: "Clientes nuevos esta semana",
    agenda: "Agenda", newAppt: "Nueva", toast: (n: string, b: string, t: string) => `${n} reservó con ${b} a las ${t}`,
    msgs: "WhatsApp automático",
    mConfirm: (n: string) => `Confirmación enviada a ${n}`, mRemind: (n: string) => `Recordatorio enviado a ${n}`, mBack: (n: string) => `Mensaje de regreso enviado a ${n}`,
    now: "ahora", ago: (m: number) => (m < 60 ? `hace ${m} min` : `hace ${Math.round(m / 60)} h`),
    regulars: "Clientes frecuentes", visits: (k: number) => `${k} de 10 cortes`,
    noAppts: "No hay citas este día.", more: (k: number) => `y ${k} citas más`,
    ctaTitle: "¿Lo quieres con el nombre, los barberos y los precios de tu barbería?",
    ctaSub: "Joshua te prepara una demo con tu negocio, sin compromiso.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: "Hola Joshua, vi la demo de la barbería y quiero algo así para mi negocio.",
    money: "RD$",
  },
  en: {
    bar: "Demo made by WilliamsDevs", want: "I want this for my barbershop", wantShort: "I want this",
    title: "How your clients book, and how you see it",
    sub: "Book an appointment on the phone on the left and watch it reach the barber instantly, with its WhatsApp reminder.",
    subMobile: "Book an appointment as if you were a client, then see how it reaches the barber.",
    tabClient: "Your client", tabOwner: "You, the owner", seeClient: "What your client sees", seeYou: "What you see",
    city: "Lawrence, MA", open: "Open until 8:00 PM",
    steps: ["Service", "Barber", "Day and time", "Your details", "Done"],
    q0: "What are you getting?", q1: "With who?", q2: "When works for you?", q3: "Confirm your appointment",
    any: "First available", anySub: "We give you the closest slot", next: "Next slot", none: "No slots today",
    today: "Today", tomorrow: "Tomorrow", noSlots: "No slots left that day. Try another day.",
    name: "Your name", phone: "Your WhatsApp", demoNote: "This is a demo: nothing is saved or sent.",
    confirm: "Confirm appointment", back: "Back", with: "with",
    done: "Appointment confirmed!", doneSub: "Your confirmation arrived on WhatsApp, and we'll remind you an hour before.",
    waFrom: "Dylan Barbershop",
    wa: (n: string, d: string, t: string, b: string) => `All set, ${n}! ✂️ Your appointment is ${d} at ${t} with ${b}. I'll text you an hour before. To change it, reply CHANGE.`,
    stamps: (k: number) => `You have ${k} of 10 cuts. The 10th is free.`, loyalty: "Loyalty card",
    seeOwner: "See how Dylan got it", again: "Book another",
    panel: "Dylan Barbershop dashboard", sample: "Sample data",
    kAppts: "Appointments", kMoney: "Today's income", kSent: "Reminders sent", kNew: "New clients this week",
    agenda: "Schedule", newAppt: "New", toast: (n: string, b: string, t: string) => `${n} booked with ${b} at ${t}`,
    msgs: "Automatic WhatsApp",
    mConfirm: (n: string) => `Confirmation sent to ${n}`, mRemind: (n: string) => `Reminder sent to ${n}`, mBack: (n: string) => `Come-back message sent to ${n}`,
    now: "now", ago: (m: number) => (m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`),
    regulars: "Regular clients", visits: (k: number) => `${k} of 10 cuts`,
    noAppts: "No appointments this day.", more: (k: number) => `and ${k} more`,
    ctaTitle: "Want it with your barbershop's name, barbers and prices?",
    ctaSub: "Joshua will prepare a demo with your business, no strings attached.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: "Hi Joshua, I saw the barbershop demo and I'd like something like this for my business.",
    money: "$",
  },
};

/* ---------- Tiempo (la barbería está en RD) ---------- */

const TZ = "America/Santo_Domingo";
function rdNow() {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find(x => x.type === t)?.value ?? 0);
  return { date: new Date(Date.UTC(g("year"), g("month") - 1, g("day"), 12)), minutes: g("hour") * 60 + g("minute") };
}
const dayDate = (base: Date, i: number) => new Date(base.getTime() + i * 86_400_000);
const fmtTime = (l: L, m: number) => new Intl.DateTimeFormat(l === "es" ? "es-DO" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, Math.floor(m / 60), m % 60)));
const fmtDay = (l: L, d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(l === "es" ? "es-DO" : "en-US", { timeZone: "UTC", ...opts }).format(d);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Turnos ocupados (siempre los mismos para un barbero y un día, para que la demo se vea igual). */
function taken(barber: number, day: number, slot: number) {
  const h = (barber * 7919 + day * 104729 + slot * 1299709) % 97;
  return h % 10 < 4;
}

type Appt = { barber: number; slot: number; name: string; service: number; isNew?: boolean };

function agendaFor(day: number): Appt[] {
  const out: Appt[] = [];
  BARBERS.forEach((_, b) => SLOTS.forEach((m, s) => {
    if (taken(b, day, s)) out.push({ barber: b, slot: m, name: CLIENTS[(b * 5 + day * 3 + s) % CLIENTS.length], service: (b + s + day) % SERVICES.length });
  }));
  return out;
}

/* ---------- Piezas ---------- */

function Pole({ className = "", moving = true }: { className?: string; moving?: boolean }) {
  return <div className={`bb-pole ${moving ? "bb-pole-move" : ""} ${className}`} aria-hidden="true" />;
}

function Avatar({ name, color, size = 44 }: { name: string; color: string; size?: number }) {
  return (
    <span className="grid flex-none place-items-center rounded-full font-bb text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.42, fontWeight: 800 }}>
      {name[0]}
    </span>
  );
}

function Stamps({ have, fresh }: { have: number; fresh: boolean }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {Array.from({ length: 10 }).map((_, i) => {
        const on = i < have, isNew = fresh && i === have - 1;
        return (
          <motion.span key={i} initial={isNew ? { scale: 0.2, rotate: -30 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 14 }}
            className="grid aspect-square place-items-center rounded-full border-2" style={{ borderColor: on ? C.brass : C.chrome, background: on ? C.brass : "transparent" }}>
            {on && <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="#fff" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" /></svg>}
          </motion.span>
        );
      })}
    </div>
  );
}

/* ---------- La app del cliente ---------- */

type Booking = { service: number; barber: number; day: number; slot: number; name: string };

function ClientApp({ l, onBooked, onSeeOwner, booking, reset, base, now }: {
  l: L; onBooked: (b: Booking) => void; onSeeOwner: () => void; booking: Booking | null; reset: () => void; base: Date; now: number;
}) {
  const t = T[l];
  const [step, setStep] = useState(0);
  const [service, setService] = useState<number | null>(null);
  const [barber, setBarber] = useState<number | null>(null); // -1 = el primero disponible
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  const free = (b: number, d: number) => SLOTS.filter((m, s) => !taken(b, d, s) && (d > 0 || m > now + 15));
  const firstDay = free(0, 0).length || free(1, 0).length || free(2, 0).length ? 0 : 1;

  useEffect(() => { scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => { if (!booking) { setStep(0); setService(null); setBarber(null); setSlot(null); setDay(firstDay); } }, [booking]); // eslint-disable-line react-hooks/exhaustive-deps

  const slotsFor = (d: number) => {
    const list = barber === -1 || barber === null ? [...new Set(BARBERS.flatMap((_, b) => free(b, d)))].sort((a, b) => a - b) : free(barber, d);
    return SLOTS.map(m => ({ m, ok: list.includes(m) && (d > 0 || m > now + 15) }));
  };
  const pickBarber = (d: number, m: number) => (barber !== null && barber >= 0 ? barber : BARBERS.findIndex((_, b) => free(b, d).includes(m)));

  const go = (s: number) => setTimeout(() => setStep(s), 180);
  const days = Array.from({ length: 7 }, (_, i) => dayDate(base, i));
  const dayLabel = (i: number) => (i === 0 ? t.today : i === 1 ? t.tomorrow : cap(fmtDay(l, days[i], { weekday: "short" })));
  const longDay = (i: number) => (i === 0 ? t.today.toLowerCase() : i === 1 ? t.tomorrow.toLowerCase() : fmtDay(l, days[i], { weekday: "long", day: "numeric", month: "long" }));
  const price = (s: number) => `${t.money}${(l === "es" ? SERVICES[s].rd : SERVICES[s].us).toLocaleString("en-US")}`;

  const confirm = () => {
    if (service === null || slot === null) return;
    const b = pickBarber(day, slot);
    onBooked({ service, barber: b, day, slot, name: name.trim().split(/\s+/)[0] || "Carlos" });
    setStep(4);
  };

  return (
    <div className="flex h-full flex-col bg-white font-barlow text-[15px]" style={{ color: C.ink }}>
      {/* Encabezado de la barbería */}
      <div className="relative flex-none overflow-hidden py-5 pl-5 pr-16 text-white" style={{ background: C.navy }}>
        <div className="font-bb text-[34px] font-black uppercase leading-[.9] tracking-wide">Dylan<br />Barbershop</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
          <span>{t.city}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{t.open}</span>
        </div>
        <div className="absolute right-5 top-5 flex flex-col items-center" aria-hidden="true">
          <span className="h-2.5 w-6 rounded-t-full" style={{ background: C.chrome }} />
          <Pole className="h-16 w-4" />
          <span className="h-2.5 w-6 rounded-b-full" style={{ background: C.chrome }} />
        </div>
      </div>

      {/* Progreso: un poste de barbería que se va llenando */}
      <div className="flex-none bg-white px-5 pt-3">
        <div className="h-2.5 overflow-hidden rounded-full" style={{ background: C.tile }} role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label={t.steps[step]}>
          <motion.div className="relative h-full overflow-hidden rounded-full" animate={{ width: `${((step + 1) / 5) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }}>
            <Pole className="absolute inset-y-0 left-0 w-[480px]" />
          </motion.div>
        </div>
        <div className="mt-1.5 flex justify-between text-xs" style={{ color: C.soft }}>
          <span>{t.steps[step]}</span><span>{step + 1}/5</span>
        </div>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.2 }}>
            {step > 0 && step < 4 && (
              <button onClick={() => setStep(step - 1)} className="mb-2 inline-flex items-center gap-1 rounded-lg py-1 text-sm font-semibold" style={{ color: C.navy }}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>{t.back}
              </button>
            )}

            {step === 0 && (
              <>
                <h3 className="font-bb text-[28px] font-extrabold leading-none">{t.q0}</h3>
                <div className="mt-4 divide-y" style={{ borderColor: C.chrome }}>
                  {SERVICES.map((s, i) => (
                    <button key={s.es} onClick={() => { setService(i); go(1); }} aria-pressed={service === i}
                      className="flex w-full items-center justify-between gap-3 py-3.5 text-left transition hover:pl-1" style={{ borderColor: C.chrome }}>
                      <span><span className="block text-[17px] font-semibold">{s[l]}</span><span className="text-sm" style={{ color: C.soft }}>{s.min} min</span></span>
                      <span className="font-bb text-[26px] font-extrabold" style={{ color: service === i ? C.red : C.ink }}>{price(i)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h3 className="font-bb text-[28px] font-extrabold leading-none">{t.q1}</h3>
                <div className="mt-4 space-y-2.5">
                  {BARBERS.map((b, i) => {
                    const first = free(i, 0)[0];
                    return (
                      <button key={b.name} onClick={() => { setBarber(i); setDay(free(i, 0).length ? 0 : 1); setSlot(null); go(2); }} aria-pressed={barber === i}
                        className="flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition" style={{ borderColor: barber === i ? C.ink : C.chrome }}>
                        <Avatar name={b.name} color={b.color} />
                        <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">{b.name}</span><span className="block truncate text-sm" style={{ color: C.soft }}>{b[l]}</span></span>
                        <span className="flex-none text-right text-xs" style={{ color: C.soft }}>{first ? <>{t.next}<b className="block text-sm" style={{ color: C.ink }}>{fmtTime(l, first)}</b></> : t.none}</span>
                      </button>
                    );
                  })}
                  <button onClick={() => { setBarber(-1); setDay(firstDay); setSlot(null); go(2); }} aria-pressed={barber === -1}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed p-3 text-left" style={{ borderColor: barber === -1 ? C.ink : C.chrome }}>
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-full" style={{ background: C.tile }}>
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>
                    </span>
                    <span><span className="block text-[17px] font-semibold">{t.any}</span><span className="text-sm" style={{ color: C.soft }}>{t.anySub}</span></span>
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h3 className="font-bb text-[28px] font-extrabold leading-none">{t.q2}</h3>
                <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
                  {days.map((d, i) => (
                    <button key={i} onClick={() => { setDay(i); setSlot(null); }} aria-pressed={day === i}
                      className="flex w-[62px] flex-none flex-col items-center rounded-2xl border-2 py-2 transition"
                      style={{ borderColor: day === i ? C.ink : C.chrome, background: day === i ? C.ink : "#fff", color: day === i ? "#fff" : C.ink }}>
                      <span className="text-xs font-semibold">{dayLabel(i)}</span>
                      <span className="font-bb text-2xl font-extrabold leading-tight">{fmtDay(l, d, { day: "numeric" })}</span>
                    </button>
                  ))}
                </div>
                {slotsFor(day).some(s => s.ok) ? (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {slotsFor(day).filter(s => day > 0 || s.m > now + 15).map(({ m, ok }) => (
                      <button key={m} disabled={!ok} onClick={() => { setSlot(m); go(3); }} aria-pressed={slot === m}
                        className="rounded-xl border-2 py-2.5 text-sm font-semibold transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:line-through"
                        style={{ borderColor: slot === m ? C.red : ok ? C.chrome : "transparent", background: slot === m ? C.red : ok ? "#fff" : C.tile, color: slot === m ? "#fff" : ok ? C.ink : "#A3A9B3" }}>
                        {fmtTime(l, m)}
                      </button>
                    ))}
                  </div>
                ) : <p className="mt-5 rounded-xl p-4 text-sm" style={{ background: C.tile }}>{t.noSlots}</p>}
              </>
            )}

            {step === 3 && service !== null && slot !== null && (
              <>
                <h3 className="font-bb text-[28px] font-extrabold leading-none">{t.q3}</h3>
                <div className="mt-4 rounded-2xl p-4" style={{ background: C.tile }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[17px] font-semibold">{SERVICES[service][l]}</div>
                      <div className="text-sm" style={{ color: C.soft }}>{t.with} {BARBERS[pickBarber(day, slot)].name}</div>
                    </div>
                    <div className="font-bb text-[26px] font-extrabold">{price(service)}</div>
                  </div>
                  <div className="mt-3 border-t pt-3 text-[15px] font-semibold" style={{ borderColor: C.chrome }}>{cap(longDay(day))}, {fmtTime(l, slot)}</div>
                </div>
                <label className="mt-4 block text-sm font-semibold" htmlFor="bb-name">{t.name}</label>
                <input id="bb-name" value={name} onChange={e => setName(e.target.value.slice(0, 40))} placeholder="Carlos" autoComplete="off"
                  className="mt-1.5 w-full rounded-xl border-2 px-3.5 py-3 text-[16px] outline-none focus:border-current" style={{ borderColor: C.chrome }} />
                <label className="mt-3 block text-sm font-semibold" htmlFor="bb-phone">{t.phone}</label>
                <input id="bb-phone" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d\s()+-]/g, "").slice(0, 20))} placeholder="809-000-0000" inputMode="tel" autoComplete="off"
                  className="mt-1.5 w-full rounded-xl border-2 px-3.5 py-3 text-[16px] outline-none focus:border-current" style={{ borderColor: C.chrome }} />
                <p className="mt-2 text-xs" style={{ color: C.soft }}>{t.demoNote}</p>
                <button onClick={confirm} data-track="Demo: reservó" data-track-info="barberia"
                  className="mt-4 w-full rounded-2xl py-4 font-bb text-[22px] font-extrabold uppercase tracking-wide text-white transition hover:brightness-110 active:scale-[.99]" style={{ background: C.red }}>
                  {t.confirm}
                </button>
              </>
            )}

            {step === 4 && booking && (
              <>
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full" style={{ background: C.red }}>
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </motion.div>
                <h3 className="mt-3 text-center font-bb text-[30px] font-extrabold leading-none">{t.done}</h3>
                <p className="mt-2 text-center text-sm" style={{ color: C.soft }}>{t.doneSub}</p>

                {/* Lo que le llega por WhatsApp */}
                <div className="mt-4 rounded-2xl p-3 wa-bg">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold" style={{ color: "#3b4a54" }}>
                    <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] text-white" style={{ background: C.navy }}>D</span>{t.waFrom}
                  </div>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[14px] leading-snug shadow-sm" style={{ color: "#111b21" }}>
                    {t.wa(booking.name, longDay(booking.day), fmtTime(l, booking.slot), BARBERS[booking.barber].name)}
                    <div className="mt-1 text-right text-[11px]" style={{ color: "#667781" }}>{fmtTime(l, booking.day === 0 ? now : 9 * 60)}</div>
                  </motion.div>
                </div>

                {/* Tarjeta de fidelidad */}
                <div className="mt-4 rounded-2xl border-2 p-4" style={{ borderColor: C.chrome }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bb text-xl font-extrabold uppercase">{t.loyalty}</span>
                    <Pole className="h-3 w-14 rounded-full" moving={false} />
                  </div>
                  <div className="mt-3"><Stamps have={4} fresh /></div>
                  <p className="mt-3 text-sm" style={{ color: C.soft }}>{t.stamps(4)}</p>
                </div>

                <button onClick={onSeeOwner} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white lg:hidden" style={{ background: C.navy }}>{t.seeOwner}</button>
                <button onClick={reset} className="mt-2 w-full rounded-2xl border-2 py-3 font-semibold" style={{ borderColor: C.chrome }}>{t.again}</button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- El panel del dueño ---------- */

function OwnerPanel({ l, booking, base, now, fresh }: { l: L; booking: Booking | null; base: Date; now: number; fresh: boolean }) {
  const t = T[l];
  const [day, setDay] = useState(0);
  useEffect(() => { if (booking) setDay(booking.day); }, [booking]);
  const d = dayDate(base, day);

  const appts = useMemo(() => {
    const list = agendaFor(day).filter(a => !(booking && booking.day === day && a.barber === booking.barber && a.slot === booking.slot));
    if (booking && booking.day === day) list.push({ barber: booking.barber, slot: booking.slot, name: booking.name, service: booking.service, isNew: true });
    return list.sort((a, b) => a.slot - b.slot || a.barber - b.barber);
  }, [day, booking]);

  // En el celular se ven 8 citas: alrededor de la nueva, o desde la próxima de hoy
  const shortList = useMemo(() => {
    const k = appts.findIndex(a => a.isNew);
    const from = k >= 0 ? Math.max(0, k - 2) : day === 0 ? Math.max(0, appts.findIndex(a => a.slot > now)) : 0;
    return appts.slice(from, from + 8);
  }, [appts, day, now]);

  const money = appts.reduce((s, a) => s + (l === "es" ? SERVICES[a.service].rd : SERVICES[a.service].us), 0);
  const sent = day === 0 ? appts.filter(a => a.slot - 60 <= now).length : 0;
  const recent = useMemo(() => {
    const today = agendaFor(0).filter(a => a.slot - 60 <= now).slice(-3).reverse();
    // Recordatorio: una hora antes de cada cita de hoy
    const list = today.map(a => ({ text: t.mRemind(a.name), when: t.ago(Math.max(2, now - (a.slot - 60))) }));
    list.push({ text: t.mBack("Wilson D."), when: t.ago(180) });
    if (booking) list.unshift({ text: t.mConfirm(booking.name), when: t.now });
    return list.slice(0, 4);
  }, [booking, now, t]);

  const kpis = [
    [t.kAppts, String(appts.length)],
    [t.kMoney, `${t.money}${money.toLocaleString("en-US")}`],
    [t.kSent, day === 0 ? String(sent) : "—"],
    [t.kNew, booking ? "5" : "4"],
  ];

  return (
    <div className="font-barlow" style={{ color: C.ink }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-bb text-[30px] font-extrabold uppercase leading-none sm:text-[34px]">{t.panel}</div>
          <div className="mt-1 text-sm" style={{ color: C.soft }}>{t.sample}</div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-sm">
          <button onClick={() => setDay(Math.max(0, day - 1))} disabled={day === 0} aria-label="‹" className="grid h-9 w-9 place-items-center rounded-full disabled:opacity-30 enabled:hover:bg-black/5">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span className="min-w-[150px] text-center text-sm font-semibold">{cap(day === 0 ? `${t.today}, ${fmtDay(l, d, { day: "numeric", month: "long" })}` : fmtDay(l, d, { weekday: "long", day: "numeric", month: "long" }))}</span>
          <button onClick={() => setDay(Math.min(6, day + 1))} disabled={day === 6} aria-label="›" className="grid h-9 w-9 place-items-center rounded-full disabled:opacity-30 enabled:hover:bg-black/5">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      {/* Aviso de la cita nueva */}
      <AnimatePresence>
        {booking && fresh && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 }}
            className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-white" style={{ background: C.red }} role="status">
            <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
            <span className="text-[15px] font-semibold">{t.toast(booking.name, BARBERS[booking.barber].name, fmtTime(l, booking.slot))}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {kpis.map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-3.5">
            <div className="text-xs leading-tight" style={{ color: C.soft }}>{k}</div>
            <div className="mt-1 font-bb text-[28px] font-extrabold leading-none">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {/* Agenda: columnas por barbero */}
        <div className="rounded-2xl bg-white p-4">
          <div className="mb-3 font-bb text-xl font-extrabold uppercase">{t.agenda}</div>
          {appts.length === 0 ? <p className="text-sm" style={{ color: C.soft }}>{t.noAppts}</p> : (
            <>
              <div className="hidden sm:block"><Timeline l={l} appts={appts} /></div>
              <ul className="space-y-1.5 sm:hidden">
                {shortList.map(a => (
                  <li key={`${a.barber}-${a.slot}`} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${a.isNew ? "bb-new" : ""}`} style={{ background: a.isNew ? "#FBE9E8" : C.tile }}>
                    <span className="w-[68px] flex-none text-sm font-semibold">{fmtTime(l, a.slot)}</span>
                    <span className="h-8 w-1 flex-none rounded-full" style={{ background: BARBERS[a.barber].color }} />
                    <span className="min-w-0 flex-1"><b className="block truncate text-[15px]">{a.name}</b><span className="block truncate text-xs" style={{ color: C.soft }}>{SERVICES[a.service][l]}, {BARBERS[a.barber].name}</span></span>
                    {a.isNew && <span className="flex-none rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: C.red }}>{t.newAppt}</span>}
                  </li>
                ))}
                {appts.length > shortList.length && <li className="pt-1 text-center text-sm" style={{ color: C.soft }}>{t.more(appts.length - shortList.length)}</li>}
              </ul>
            </>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-bb text-xl font-extrabold uppercase">{t.msgs}</div>
            <ul className="space-y-2.5">
              {recent.map((m, i) => (
                <motion.li key={m.text + i} layout initial={i === 0 && booking ? { opacity: 0, x: 12 } : false} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full" style={{ background: "#D9FDD3" }}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#1f7a4d" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" /></svg>
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug"><span className="block font-semibold">{m.text}</span><span className="text-xs" style={{ color: C.soft }}>{m.when}</span></span>
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-bb text-xl font-extrabold uppercase">{t.regulars}</div>
            <ul className="space-y-3">
              {[["Miguel A.", 8], [booking?.name ?? "Carlos", booking ? 4 : 3], ["Ángel M.", 6]].map(([n, k]) => (
                <li key={n as string}>
                  <div className="flex items-baseline justify-between gap-2"><span className="truncate text-sm font-semibold">{n}</span><span className="flex-none text-xs" style={{ color: C.soft }}>{t.visits(Number(k))}</span></div>
                  <div className="mt-1.5 flex gap-1" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, i) => <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i < Number(k) ? C.brass : C.tile }} />)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Timeline({ l, appts }: { l: L; appts: Appt[] }) {
  const H = 26; // alto de 30 minutos
  const hours = Array.from({ length: (OPEN_TO - OPEN_FROM) / 60 }, (_, i) => OPEN_FROM + i * 60);
  return (
    <div className="grid grid-cols-[72px_repeat(3,minmax(0,1fr))] gap-2">
      <div />
      {BARBERS.map(b => (
        <div key={b.name} className="flex items-center gap-2 pb-1 text-sm font-semibold"><Avatar name={b.name} color={b.color} size={24} />{b.name}</div>
      ))}
      <div className="relative" style={{ height: ((OPEN_TO - OPEN_FROM) / 30) * H }}>
        {hours.map(h => <div key={h} className="absolute right-1 whitespace-nowrap text-[11px]" style={{ top: ((h - OPEN_FROM) / 30) * H - 6, color: C.soft }}>{fmtTime(l, h)}</div>)}
      </div>
      {BARBERS.map((b, bi) => (
        <div key={b.name} className="relative rounded-xl" style={{ height: ((OPEN_TO - OPEN_FROM) / 30) * H, background: `repeating-linear-gradient(to bottom, ${C.tile} 0 1px, transparent 1px ${H * 2}px)` }}>
          {appts.filter(a => a.barber === bi).map(a => (
            <motion.div key={a.slot} initial={a.isNew ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: a.isNew ? 0.35 : 0 }}
              className={`absolute inset-x-1 overflow-hidden rounded-lg px-2 py-1 text-white ${a.isNew ? "bb-new-block" : ""}`}
              style={{ top: ((a.slot - OPEN_FROM) / 30) * H + 1, height: H - 2, background: a.isNew ? C.red : b.color, opacity: a.isNew ? 1 : 0.9 }}>
              <div className="truncate text-[12px] font-semibold leading-[22px]">{a.isNew ? `★ ${a.name}` : a.name}</div>
            </motion.div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- La página ---------- */

export default function BarberDemo() {
  const { lang } = useI18n();
  const l: L = lang === "en" ? "en" : "es";
  const t = T[l];
  const [view, setView] = useState<"client" | "owner">("client");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [fresh, setFresh] = useState(false);
  const [{ base, now }, setClock] = useState(() => ({ base: new Date(Date.UTC(2026, 0, 1, 12)), now: 12 * 60 }));
  const stage = useRef<HTMLDivElement>(null);

  // La hora de RD se calcula en el navegador (así la demo siempre muestra "hoy")
  useEffect(() => {
    const tick = () => { const r = rdNow(); setClock({ base: r.date, now: r.minutes }); };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.waText)}`;
  const onBooked = (b: Booking) => { setBooking(b); setFresh(true); setTimeout(() => setFresh(false), 9000); };
  const seeOwner = () => { setView("owner"); stage.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const reset = () => { setBooking(null); setFresh(false); setView("client"); };

  return (
    <div className="min-h-screen font-barlow" style={{ background: C.tile, color: C.ink }}>
      {/* Barra de WilliamsDevs: deja claro que es una demo */}
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur" style={{ borderColor: C.chrome }}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="font-display text-lg font-bold text-brand">&lt;WD/&gt;</span>
            <span className="truncate text-sm font-semibold" style={{ color: C.soft }}>{t.bar}</span>
          </Link>
          <a href={wa} target="_blank" rel="noopener" className="flex-none rounded-xl px-3.5 py-2 text-sm font-bold text-white transition hover:brightness-110" style={{ background: "#1f7a4d" }}>
            <span className="hidden sm:inline">{t.want}</span><span className="sm:hidden">{t.wantShort}</span>
          </a>
        </div>
      </header>

      <main>
        <section id="demo-barberia" className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:pt-12">
          <h1 className="max-w-3xl font-bb text-[44px] font-black uppercase leading-[1.06] sm:text-[64px]">{t.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] lg:hidden" style={{ color: C.soft }}>{t.subMobile}</p>
          <p className="mt-3 hidden max-w-2xl text-lg lg:block" style={{ color: C.soft }}>{t.sub}</p>

          {/* Celular: cambiar entre la vista del cliente y la del dueño */}
          <div ref={stage} className="sticky top-14 z-20 -mx-4 mt-6 px-4 py-2 lg:hidden" style={{ background: C.tile }}>
            <div className="grid grid-cols-2 rounded-2xl bg-white p-1" role="tablist">
              {(["client", "owner"] as const).map(v => (
                <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                  className="relative rounded-xl py-2.5 text-[15px] font-bold transition" style={{ color: view === v ? "#fff" : C.ink }}>
                  {view === v && <motion.span layoutId="bb-tab" className="absolute inset-0 rounded-xl" style={{ background: C.ink }} transition={{ type: "spring", stiffness: 320, damping: 30 }} />}
                  <span className="relative">{v === "client" ? t.tabClient : t.tabOwner}</span>
                  {v === "owner" && booking && fresh && view !== "owner" && <span className="absolute right-3 top-2 h-2.5 w-2.5 rounded-full" style={{ background: C.red }} />}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-[390px_minmax(0,1fr)] lg:items-start">
            {/* Lo que ve el cliente: en la computadora, dentro de un celular */}
            <div className={`${view === "client" ? "block" : "hidden"} min-w-0 lg:block`}>
              <div className="hidden text-[15px] font-semibold lg:mb-3 lg:block" style={{ color: C.soft }}>{t.seeClient}</div>
              <div className="-mx-4 overflow-hidden border-y bg-white sm:mx-0 sm:rounded-3xl sm:border lg:h-[760px] lg:rounded-[44px] lg:border-[10px] lg:shadow-[0_40px_80px_-40px_rgba(23,25,29,.55)]" style={{ borderColor: C.ink }}>
                <div className="lg:h-full"><ClientApp l={l} booking={booking} onBooked={onBooked} onSeeOwner={seeOwner} reset={reset} base={base} now={now} /></div>
              </div>
            </div>

            {/* Lo que ve el dueño */}
            <div className={`${view === "owner" ? "block" : "hidden"} min-w-0 lg:block`}>
              <div className="hidden text-[15px] font-semibold lg:mb-3 lg:block" style={{ color: C.soft }}>{t.seeYou}</div>
              <OwnerPanel l={l} booking={booking} base={base} now={now} fresh={fresh} />
            </div>
          </div>
        </section>

        <section id="quiero" className="text-white" style={{ background: C.navy }}>
          <Pole className="h-3 w-full" />
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-bb text-[36px] font-black uppercase leading-[1.08] sm:text-[48px]">{t.ctaTitle}</h2>
              <p className="mt-3 text-lg text-white/80">{t.ctaSub}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noopener" className="rounded-2xl px-6 py-4 text-[17px] font-bold text-white transition hover:brightness-110" style={{ background: "#1f7a4d" }}>{t.ctaBtn}</a>
              <Link href="/" className="rounded-2xl border-2 border-white/30 px-6 py-4 text-[17px] font-bold transition hover:border-white">{t.home}</Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
