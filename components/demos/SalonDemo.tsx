"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { cap, dayDate, DemoShell, fmtDay, fmtMoney, fmtTime, useDemoView, useLang, useRdClock, WaChat, type L } from "./kit";

/**
 * Demo completa de salón de belleza (/demo/salon): la clienta elige uno o varios servicios, su estilista,
 * el día y la hora, y separa la cita con un depósito; la dueña lo ve al instante en la agenda de cada estilista,
 * con la ficha de la clienta y los mensajes automáticos. Todo pasa en el navegador: no se guarda ni se envía nada.
 */

const C = { plum: "#3A1F3D", malva: "#9C5B95", lacquer: "#D83A56", gold: "#C49A55", nude: "#E3B9A5", petal: "#F8ECF1", ink: "#2B1A2E", soft: "#7A6878", line: "#EAD7E2" };
const SWATCHES = [C.malva, C.lacquer, C.gold, C.nude, C.plum];

type Cat = "unas" | "pelo" | "cara";
const SERVICES: { cat: Cat; es: string; en: string; min: number; rd: number; us: number }[] = [
  { cat: "unas", es: "Manicure en gel", en: "Gel manicure", min: 60, rd: 800, us: 35 },
  { cat: "unas", es: "Pedicure spa", en: "Spa pedicure", min: 60, rd: 1000, us: 45 },
  { cat: "pelo", es: "Blower", en: "Blowout", min: 45, rd: 600, us: 40 },
  { cat: "pelo", es: "Tinte completo", en: "Full color", min: 120, rd: 2500, us: 110 },
  { cat: "pelo", es: "Alisado", en: "Keratin treatment", min: 180, rd: 4000, us: 200 },
  { cat: "cara", es: "Diseño de cejas", en: "Brow design", min: 30, rd: 500, us: 25 },
  { cat: "cara", es: "Lifting de pestañas", en: "Lash lift", min: 60, rd: 1500, us: 70 },
];
const CATS: Record<Cat, { es: string; en: string }> = { unas: { es: "Uñas", en: "Nails" }, pelo: { es: "Cabello", en: "Hair" }, cara: { es: "Cejas y pestañas", en: "Brows and lashes" } };

const STYLISTS: { name: string; cat: Cat; es: string; en: string; color: string }[] = [
  { name: "Paola", cat: "pelo", es: "Cabello y color", en: "Hair and color", color: C.malva },
  { name: "Mery", cat: "unas", es: "Uñas", en: "Nails", color: C.lacquer },
  { name: "Yaritza", cat: "cara", es: "Cejas y pestañas", en: "Brows and lashes", color: C.gold },
];

const CLIENTS = ["Laura M.", "Carolina P.", "Yokasta R.", "Mabel S.", "Rosanna T.", "Katherine V.", "Nicole A.", "Esmeralda C.", "Paloma D.", "Wendy F.", "Arisleidy G.", "Stephanie J."];
const OPEN_FROM = 9 * 60, OPEN_TO = 19 * 60, STEP = 30;
const DEPOSIT = { rd: 500, us: 20 };

const T = {
  es: {
    bar: "Demo hecha por WilliamsDevs", want: "Quiero esto para mi salón", wantShort: "Lo quiero",
    title: "Tus clientas reservan solas y tú lo ves todo",
    sub: "Reserva una cita en el celular de la izquierda, con su depósito, y mira cómo le llega a la estilista al instante.",
    subMobile: "Reserva una cita como si fueras una clienta y después mira cómo le llega al salón.",
    tabClient: "Tu clienta", tabOwner: "Tú, la dueña", seeClient: "Lo que ve tu clienta", seeYou: "Lo que ves tú",
    place: "Piantini, Santo Domingo", open: "Abierto hasta las 7:00 p. m.",
    steps: ["Servicios", "Estilista", "Día y hora", "Depósito", "Lista"],
    q0: "¿Qué te vas a hacer hoy?", q0sub: "Puedes elegir más de uno, hasta 4 horas por cita.", q1: "¿Quién te atiende?", q2: "¿Cuándo vienes?", q3: "Separa tu cita",
    cont: "Continuar", total: "Total", minutes: (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`),
    any: "La primera disponible", anySub: "Te asignamos la estilista libre", match: "Ideal para lo que elegiste",
    today: "Hoy", tomorrow: "Mañana", noSlots: "Ese día no hay espacio para todo lo que elegiste. Prueba otro día.",
    name: "Tu nombre", phone: "Tu WhatsApp",
    depositTitle: (a: string) => `Depósito de ${a}`, depositSub: "Se descuenta del total. Así separas tu turno y nadie te lo quita.",
    paid: "Ya hice la transferencia", paidOk: "Comprobante recibido", demoNote: "Es una demo: no se guarda ni se envía nada.",
    confirm: "Reservar mi cita", back: "Atrás", with: "con",
    done: "¡Te esperamos!", doneSub: "Te llegó la confirmación por WhatsApp. Te recordamos un día antes.",
    waFrom: "Malva Studio",
    wa: (n: string, d: string, t: string, s: string, w: string, a: string) => `¡Hola, ${n}! 💅 Tu cita quedó para ${d} a las ${t} con ${s}: ${w}. Recibimos tu depósito de ${a}. Te recordamos un día antes.`,
    seeOwner: "Ver cómo le llegó al salón", again: "Hacer otra reserva",
    panel: "Panel de Malva Studio", sample: "Datos de ejemplo",
    kAppts: "Citas", kMoney: "Ingresos del día", kDeposits: "Depósitos recibidos", kNew: "Clientas nuevas esta semana",
    agenda: "Agenda", newAppt: "Nueva", toast: (n: string, s: string, t: string) => `${n} reservó con ${s} a las ${t} y pagó su depósito`,
    card: "Ficha de la clienta", newClient: "Clienta nueva", lastVisit: "Última visita", formula: "Fórmula de color", prefers: "Prefiere",
    sampleCard: { name: "Laura M.", last: "12 de noviembre", formula: "Tinte 6.34 con oxidante de 20 vol., 35 min", prefers: "Esmalte nude y blower en ondas" },
    msgs: "WhatsApp automático",
    mConfirm: (n: string) => `Confirmación enviada a ${n}`, mRemind: (k: number) => `Recordatorio de mañana enviado a ${k} clientas`, mMiss: (n: string) => `"Te extrañamos" enviado a ${n} (6 semanas sin venir)`,
    now: "ahora", ago: (m: number) => (m < 60 ? `hace ${m} min` : `hace ${Math.round(m / 60)} h`),
    noAppts: "No hay citas este día.", more: (k: number) => `y ${k} citas más`,
    ctaTitle: "¿Lo quieres con el nombre, las estilistas y los precios de tu salón?",
    ctaSub: "Joshua te prepara una demo con tu negocio, sin compromiso.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: "Hola Joshua, vi la demo del salón y quiero algo así para mi negocio.",
  },
  en: {
    bar: "Demo made by WilliamsDevs", want: "I want this for my salon", wantShort: "I want this",
    title: "Your clients book on their own and you see everything",
    sub: "Book an appointment on the phone on the left, with its deposit, and watch it reach the stylist instantly.",
    subMobile: "Book an appointment as if you were a client, then see how it reaches the salon.",
    tabClient: "Your client", tabOwner: "You, the owner", seeClient: "What your client sees", seeYou: "What you see",
    place: "Lawrence, MA", open: "Open until 7:00 PM",
    steps: ["Services", "Stylist", "Day and time", "Deposit", "Done"],
    q0: "What are you getting today?", q0sub: "You can pick more than one, up to 4 hours per visit.", q1: "Who will see you?", q2: "When are you coming?", q3: "Hold your appointment",
    cont: "Continue", total: "Total", minutes: (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`),
    any: "First available", anySub: "We assign the free stylist", match: "Great for what you picked",
    today: "Today", tomorrow: "Tomorrow", noSlots: "There's no room that day for everything you picked. Try another day.",
    name: "Your name", phone: "Your WhatsApp",
    depositTitle: (a: string) => `${a} deposit`, depositSub: "It comes off your total. It holds your slot so nobody takes it.",
    paid: "I already sent the transfer", paidOk: "Receipt received", demoNote: "This is a demo: nothing is saved or sent.",
    confirm: "Book my appointment", back: "Back", with: "with",
    done: "See you soon!", doneSub: "Your confirmation arrived on WhatsApp. We'll remind you a day before.",
    waFrom: "Malva Studio",
    wa: (n: string, d: string, t: string, s: string, w: string, a: string) => `Hi ${n}! 💅 Your appointment is ${d} at ${t} with ${s}: ${w}. We got your ${a} deposit. We'll remind you a day before.`,
    seeOwner: "See how the salon got it", again: "Book another",
    panel: "Malva Studio dashboard", sample: "Sample data",
    kAppts: "Appointments", kMoney: "Today's income", kDeposits: "Deposits received", kNew: "New clients this week",
    agenda: "Schedule", newAppt: "New", toast: (n: string, s: string, t: string) => `${n} booked with ${s} at ${t} and paid the deposit`,
    card: "Client card", newClient: "New client", lastVisit: "Last visit", formula: "Color formula", prefers: "Likes",
    sampleCard: { name: "Laura M.", last: "November 12", formula: "Color 6.34 with 20 vol developer, 35 min", prefers: "Nude polish and wavy blowout" },
    msgs: "Automatic WhatsApp",
    mConfirm: (n: string) => `Confirmation sent to ${n}`, mRemind: (k: number) => `Tomorrow's reminder sent to ${k} clients`, mMiss: (n: string) => `"We miss you" sent to ${n} (6 weeks without coming)`,
    now: "now", ago: (m: number) => (m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`),
    noAppts: "No appointments this day.", more: (k: number) => `and ${k} more`,
    ctaTitle: "Want it with your salon's name, stylists and prices?",
    ctaSub: "Joshua will prepare a demo with your business, no strings attached.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: "Hi Joshua, I saw the salon demo and I'd like something like this for my business.",
  },
};

/* ---------- Agenda de ejemplo (la misma cada vez que se abre la demo) ---------- */

type Appt = { stylist: number; start: number; min: number; name: string; service: number; isNew?: boolean };
/** Número "al azar" pero siempre igual para los mismos datos. */
const hash = (...n: number[]) => {
  let h = 2166136261;
  for (const x of n) { h ^= x; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; }
  return h >>> 0;
};
/** Cada estilista tiene siempre 4 horas libres (a distintas horas), y una cita dura hasta 4 horas: así siempre se puede reservar. */
const FREE: [number, number][] = [[14 * 60, 18 * 60], [9 * 60, 13 * 60], [15 * 60, 19 * 60]];
const MAX_MIN = 240;

function agendaFor(day: number): Appt[] {
  const out: Appt[] = [];
  STYLISTS.forEach((st, s) => {
    const mine = SERVICES.map((x, i) => ({ x, i })).filter(({ x }) => x.cat === st.cat);
    let t = OPEN_FROM, k = 0;
    while (t < OPEN_TO - STEP) {
      const h = hash(s, day, t);
      const pick = mine[h % mine.length];
      const min = Math.min(pick.x.min, OPEN_TO - t);
      const hitsFree = t < FREE[s][1] && t + min > FREE[s][0];
      if (h % 10 < 4 && !hitsFree) {
        out.push({ stylist: s, start: t, min, name: CLIENTS[(s * 4 + day * 5 + k) % CLIENTS.length], service: pick.i });
        t += min; k++;
      } else t += STEP;
    }
  });
  return out;
}

/** ¿Está libre esa estilista de `start` a `start + min`? */
function isFree(s: number, day: number, start: number, min: number) {
  if (start + min > OPEN_TO) return false;
  return !agendaFor(day).some(a => a.stylist === s && a.start < start + min && start < a.start + a.min);
}

/* ---------- Piezas ---------- */

/** Progreso: cinco esmaltes que se van llenando. */
function Swatches({ step, labels }: { step: number; labels: string[] }) {
  return (
    <div className="flex items-center gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label={labels[step]}>
      {SWATCHES.map((c, i) => (
        <motion.span key={i} className="h-5 w-5 rounded-full border-2" animate={{ background: i <= step ? c : "#fff", scale: i === step ? 1.15 : 1 }}
          style={{ borderColor: i <= step ? c : C.line }} transition={{ type: "spring", stiffness: 300, damping: 18 }} />
      ))}
      <span className="ml-1 text-sm font-medium" style={{ color: C.soft }}>{labels[step]}</span>
    </div>
  );
}

function Avatar({ name, color, size = 44 }: { name: string; color: string; size?: number }) {
  return <span className="grid flex-none place-items-center rounded-full font-isd italic text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.5 }}>{name[0]}</span>;
}

/* ---------- La app de la clienta ---------- */

type Booking = { services: number[]; stylist: number; day: number; start: number; min: number; name: string };

function ClientApp({ l, booking, onBooked, onSeeOwner, reset, base, now }: {
  l: L; booking: Booking | null; onBooked: (b: Booking) => void; onSeeOwner: () => void; reset: () => void; base: Date; now: number;
}) {
  const t = T[l];
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [stylist, setStylist] = useState<number | null>(null); // -1 = la primera disponible
  const [day, setDay] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paid, setPaid] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => { scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => { if (!booking) { setStep(0); setPicked([]); setStylist(null); setStart(null); setPaid(false); } }, [booking]);

  const dur = picked.reduce((s, i) => s + SERVICES[i].min, 0);
  const price = picked.reduce((s, i) => s + (l === "es" ? SERVICES[i].rd : SERVICES[i].us), 0);
  const dep = l === "es" ? DEPOSIT.rd : DEPOSIT.us;
  const days = Array.from({ length: 7 }, (_, i) => dayDate(base, i));
  const dayLabel = (i: number) => (i === 0 ? t.today : i === 1 ? t.tomorrow : cap(fmtDay(l, days[i], { weekday: "short" })));
  const longDay = (i: number) => (i === 0 ? t.today.toLowerCase() : i === 1 ? t.tomorrow.toLowerCase() : fmtDay(l, days[i], { weekday: "long", day: "numeric", month: "long" }));
  const starts = Array.from({ length: (OPEN_TO - OPEN_FROM) / STEP }, (_, i) => OPEN_FROM + i * STEP);
  // Quién puede atender a esa hora: la estilista elegida, o la primera libre (-1 = nadie)
  const whoFor = (st: number | null, d: number, m: number) => (st !== null && st >= 0 ? (isFree(st, d, m, dur) ? st : -1) : STYLISTS.findIndex((_, s) => isFree(s, d, m, dur)));
  const slotsFor = (st: number | null, d: number) => starts.filter(m => d > 0 || m > now + 30).map(m => ({ m, ok: whoFor(st, d, m) >= 0 }));
  const firstDayFor = (st: number | null) => { for (let d = 0; d < 7; d++) if (slotsFor(st, d).some(s => s.ok)) return d; return 0; };
  const who = (d: number, m: number) => whoFor(stylist, d, m);
  const slots = (d: number) => slotsFor(stylist, d);
  const cats = [...new Set(picked.map(i => SERVICES[i].cat))];
  const go = (s: number) => setTimeout(() => setStep(s), 160);

  const confirm = () => {
    if (start === null || !picked.length) return;
    onBooked({ services: picked, stylist: who(day, start), day, start, min: dur, name: name.trim().split(/\s+/)[0] || "Carolina" });
    setStep(4);
  };

  return (
    <div className="flex h-full flex-col bg-white font-jost text-[15px]" style={{ color: C.ink }}>
      <div className="relative flex-none overflow-hidden px-5 pb-5 pt-6 text-white" style={{ background: C.plum }}>
        <div className="font-isd text-[42px] italic leading-none">Malva Studio</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
          <span>{t.place}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{t.open}</span>
        </div>
        <div className="absolute right-4 top-5 flex gap-1.5" aria-hidden="true">
          {SWATCHES.slice(0, 4).map(c => <span key={c} className="h-7 w-3.5 rounded-full" style={{ background: c }} />)}
        </div>
      </div>

      <div className="flex-none px-5 pt-4"><Swatches step={step} labels={t.steps} /></div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            {step > 0 && step < 4 && (
              <button onClick={() => setStep(step - 1)} className="mb-2 inline-flex items-center gap-1 py-1 text-sm font-semibold" style={{ color: C.malva }}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>{t.back}
              </button>
            )}

            {step === 0 && (
              <>
                <h3 className="font-isd text-[32px] leading-none">{t.q0}</h3>
                <p className="mt-1 text-sm" style={{ color: C.soft }}>{t.q0sub}</p>
                {(Object.keys(CATS) as Cat[]).map(cat => (
                  <div key={cat} className="mt-4">
                    <div className="mb-1.5 font-isd text-[21px] italic leading-none" style={{ color: C.malva }}>{CATS[cat][l]}</div>
                    <div className="space-y-2">
                      {SERVICES.map((s, i) => s.cat !== cat ? null : (
                        <button key={s.es} onClick={() => setPicked(p => (p.includes(i) ? p.filter(x => x !== i) : [...p, i]))} aria-pressed={picked.includes(i)}
                          disabled={!picked.includes(i) && dur + s.min > MAX_MIN}
                          className="flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition disabled:opacity-40" style={{ borderColor: picked.includes(i) ? C.ink : C.line, background: picked.includes(i) ? C.petal : "#fff" }}>
                          <span className="grid h-6 w-6 flex-none place-items-center rounded-full border-2" style={{ borderColor: picked.includes(i) ? C.ink : C.line, background: picked.includes(i) ? C.ink : "#fff" }}>
                            {picked.includes(i) && <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                          </span>
                          <span className="min-w-0 flex-1"><span className="block text-[16px] font-medium">{s[l]}</span><span className="text-sm" style={{ color: C.soft }}>{t.minutes(s.min)}</span></span>
                          <span className="flex-none text-[16px] font-semibold">{fmtMoney(l, l === "es" ? s.rd : s.us)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="sticky bottom-0 -mx-5 mt-4 bg-white/95 px-5 pb-1 pt-3 backdrop-blur">
                  <button disabled={!picked.length} onClick={() => { setStylist(null); setStart(null); setStep(1); }}
                    className="flex w-full items-center justify-between rounded-2xl px-5 py-4 text-white transition enabled:hover:brightness-110 disabled:opacity-40" style={{ background: C.plum }}>
                    <span className="text-[17px] font-semibold">{t.cont}</span>
                    <span className="text-sm text-white/80">{picked.length ? `${t.minutes(dur)}, ${fmtMoney(l, price)}` : ""}</span>
                  </button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h3 className="font-isd text-[32px] leading-none">{t.q1}</h3>
                <div className="mt-4 space-y-2.5">
                  {STYLISTS.map((s, i) => (
                    <button key={s.name} onClick={() => { setStylist(i); setDay(firstDayFor(i)); setStart(null); go(2); }} aria-pressed={stylist === i}
                      className="flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition" style={{ borderColor: stylist === i ? C.ink : C.line }}>
                      <Avatar name={s.name} color={s.color} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-medium">{s.name}</span>
                        <span className="block text-sm" style={{ color: C.soft }}>{s[l]}</span>
                      </span>
                      {cats.includes(s.cat) && <span className="flex-none rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: C.petal, color: C.malva }}>{t.match}</span>}
                    </button>
                  ))}
                  <button onClick={() => { setStylist(-1); setDay(firstDayFor(-1)); setStart(null); go(2); }} aria-pressed={stylist === -1}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed p-3 text-left" style={{ borderColor: stylist === -1 ? C.ink : C.line }}>
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-full" style={{ background: C.petal }}>
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>
                    </span>
                    <span><span className="block text-[17px] font-medium">{t.any}</span><span className="text-sm" style={{ color: C.soft }}>{t.anySub}</span></span>
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h3 className="font-isd text-[32px] leading-none">{t.q2}</h3>
                <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
                  {days.map((d, i) => (
                    <button key={i} onClick={() => { setDay(i); setStart(null); }} aria-pressed={day === i}
                      className="flex w-[62px] flex-none flex-col items-center rounded-2xl border-2 py-2 transition"
                      style={{ borderColor: day === i ? C.plum : C.line, background: day === i ? C.plum : "#fff", color: day === i ? "#fff" : C.ink }}>
                      <span className="text-xs font-medium">{dayLabel(i)}</span>
                      <span className="font-isd text-[26px] leading-tight">{fmtDay(l, d, { day: "numeric" })}</span>
                    </button>
                  ))}
                </div>
                {slots(day).some(s => s.ok) ? (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {slots(day).map(({ m, ok }) => (
                      <button key={m} disabled={!ok} onClick={() => { setStart(m); go(3); }} aria-pressed={start === m}
                        className="rounded-xl border-2 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:line-through"
                        style={{ borderColor: start === m ? C.lacquer : ok ? C.line : "transparent", background: start === m ? C.lacquer : ok ? "#fff" : C.petal, color: start === m ? "#fff" : ok ? C.ink : "#B9A8B5" }}>
                        {fmtTime(l, m)}
                      </button>
                    ))}
                  </div>
                ) : <p className="mt-5 rounded-xl p-4 text-sm" style={{ background: C.petal }}>{t.noSlots}</p>}
              </>
            )}

            {step === 3 && start !== null && (
              <>
                <h3 className="font-isd text-[32px] leading-none">{t.q3}</h3>
                <div className="mt-4 rounded-2xl p-4" style={{ background: C.petal }}>
                  {picked.map(i => (
                    <div key={i} className="flex justify-between gap-3 py-0.5 text-[15px]"><span>{SERVICES[i][l]}</span><span>{fmtMoney(l, l === "es" ? SERVICES[i].rd : SERVICES[i].us)}</span></div>
                  ))}
                  <div className="mt-2 flex justify-between gap-3 border-t pt-2 font-semibold" style={{ borderColor: C.line }}><span>{t.total}</span><span>{fmtMoney(l, price)}</span></div>
                  <div className="mt-2 text-sm" style={{ color: C.soft }}>{cap(longDay(day))}, {fmtTime(l, start)}, {t.with} {STYLISTS[Math.max(0, who(day, start))].name}</div>
                </div>
                <label className="mt-4 block text-sm font-medium" htmlFor="sl-name">{t.name}</label>
                <input id="sl-name" value={name} onChange={e => setName(e.target.value.slice(0, 40))} placeholder="Carolina" autoComplete="off"
                  className="mt-1.5 w-full rounded-xl border-2 px-3.5 py-3 text-[16px] outline-none focus:border-current" style={{ borderColor: C.line }} />
                <label className="mt-3 block text-sm font-medium" htmlFor="sl-phone">{t.phone}</label>
                <input id="sl-phone" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d\s()+-]/g, "").slice(0, 20))} placeholder="829-000-0000" inputMode="tel" autoComplete="off"
                  className="mt-1.5 w-full rounded-xl border-2 px-3.5 py-3 text-[16px] outline-none focus:border-current" style={{ borderColor: C.line }} />

                <div className="mt-4 rounded-2xl border-2 p-4" style={{ borderColor: paid ? "#1f7a4d" : C.line }}>
                  <div className="font-isd text-[24px] leading-none">{t.depositTitle(fmtMoney(l, dep))}</div>
                  <p className="mt-1.5 text-sm" style={{ color: C.soft }}>{t.depositSub}</p>
                  <button onClick={() => setPaid(true)} aria-pressed={paid}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition"
                    style={{ background: paid ? "#E6F4EA" : C.petal, color: paid ? "#1f7a4d" : C.ink }}>
                    {paid ? <><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t.paidOk}</> : t.paid}
                  </button>
                </div>
                <p className="mt-2 text-xs" style={{ color: C.soft }}>{t.demoNote}</p>
                <button onClick={confirm} disabled={!paid} data-track="Demo usada" data-track-info="salon"
                  className="mt-4 w-full rounded-2xl py-4 text-[18px] font-semibold text-white transition enabled:hover:brightness-110 disabled:opacity-40" style={{ background: C.lacquer }}>
                  {t.confirm}
                </button>
              </>
            )}

            {step === 4 && booking && (
              <>
                <div className="flex justify-center gap-2 pt-2" aria-hidden="true">
                  {SWATCHES.map((c, i) => (
                    <motion.span key={c} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08, type: "spring", stiffness: 260, damping: 14 }}
                      className="h-10 w-5 rounded-full" style={{ background: c }} />
                  ))}
                </div>
                <h3 className="mt-4 text-center font-isd text-[40px] italic leading-none">{t.done}</h3>
                <p className="mt-2 text-center text-sm" style={{ color: C.soft }}>{t.doneSub}</p>
                <div className="mt-4">
                  <WaChat from={t.waFrom} initial="M" color={C.plum} time={fmtTime(l, booking.day === 0 ? now : 10 * 60)}>
                    {t.wa(booking.name, longDay(booking.day), fmtTime(l, booking.start), STYLISTS[booking.stylist].name, booking.services.map(i => SERVICES[i][l].toLowerCase()).join(" + "), fmtMoney(l, dep))}
                  </WaChat>
                </div>
                <button onClick={onSeeOwner} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white lg:hidden" style={{ background: C.plum }}>{t.seeOwner}</button>
                <button onClick={reset} className="mt-2 w-full rounded-2xl border-2 py-3 font-semibold" style={{ borderColor: C.line }}>{t.again}</button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- El panel de la dueña ---------- */

function OwnerPanel({ l, booking, base, now, fresh }: { l: L; booking: Booking | null; base: Date; now: number; fresh: boolean }) {
  const t = T[l];
  const [day, setDay] = useState(0);
  useEffect(() => { if (booking) setDay(booking.day); }, [booking]);
  const d = dayDate(base, day);

  const appts = useMemo(() => {
    const list: Appt[] = agendaFor(day);
    if (booking && booking.day === day) list.push({ stylist: booking.stylist, start: booking.start, min: booking.min, name: booking.name, service: booking.services[0], isNew: true });
    return list.sort((a, b) => a.start - b.start || a.stylist - b.stylist);
  }, [day, booking]);

  const shortList = useMemo(() => {
    const k = appts.findIndex(a => a.isNew);
    const from = k >= 0 ? Math.max(0, k - 2) : day === 0 ? Math.max(0, appts.findIndex(a => a.start > now)) : 0;
    return appts.slice(from, from + 7);
  }, [appts, day, now]);

  const money = appts.reduce((s, a) => s + (a.isNew && booking ? booking.services.reduce((x, i) => x + (l === "es" ? SERVICES[i].rd : SERVICES[i].us), 0) : l === "es" ? SERVICES[a.service].rd : SERVICES[a.service].us), 0);
  const deposits = appts.filter((_, i) => i % 3 === 0).length + (booking && booking.day === day ? 1 : 0);
  const tomorrowCount = agendaFor(1).length;

  const kpis: [string, string][] = [
    [t.kAppts, String(appts.length)],
    [t.kMoney, fmtMoney(l, money)],
    [t.kDeposits, String(deposits)],
    [t.kNew, booking ? "4" : "3"],
  ];

  const recent = [
    ...(booking ? [{ text: t.mConfirm(booking.name), when: t.now }] : []),
    { text: t.mRemind(tomorrowCount), when: t.ago(Math.max(5, now - 10 * 60)) },
    { text: t.mMiss("Carolina P."), when: t.ago(Math.max(30, now - 9 * 60)) },
  ];

  return (
    <div className="font-jost" style={{ color: C.ink }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-isd text-[34px] leading-none sm:text-[40px]">{t.panel}</div>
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

      <AnimatePresence>
        {booking && fresh && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 }}
            className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-white" style={{ background: C.lacquer }} role="status">
            <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
            <span className="text-[15px] font-medium">{t.toast(booking.name, STYLISTS[booking.stylist].name, fmtTime(l, booking.start))}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {kpis.map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-3.5">
            <div className="text-xs leading-tight" style={{ color: C.soft }}>{k}</div>
            <div className="mt-1 font-isd text-[32px] leading-none">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl bg-white p-4">
          <div className="mb-3 font-isd text-[26px] leading-none">{t.agenda}</div>
          {appts.length === 0 ? <p className="text-sm" style={{ color: C.soft }}>{t.noAppts}</p> : (
            <>
              <div className="hidden sm:block"><Timeline l={l} appts={appts} /></div>
              <ul className="space-y-1.5 sm:hidden">
                {shortList.map(a => (
                  <li key={`${a.stylist}-${a.start}`} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${a.isNew ? "bb-new" : ""}`} style={{ background: a.isNew ? "#FBE3E8" : C.petal }}>
                    <span className="w-[78px] flex-none whitespace-nowrap text-sm font-semibold">{fmtTime(l, a.start)}</span>
                    <span className="h-8 w-1 flex-none rounded-full" style={{ background: STYLISTS[a.stylist].color }} />
                    <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{a.name}</b><span className="block truncate text-xs" style={{ color: C.soft }}>{SERVICES[a.service][l]}, {STYLISTS[a.stylist].name}</span></span>
                    {a.isNew && <span className="flex-none rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: C.lacquer }}>{t.newAppt}</span>}
                  </li>
                ))}
                {appts.length > shortList.length && <li className="pt-1 text-center text-sm" style={{ color: C.soft }}>{t.more(appts.length - shortList.length)}</li>}
              </ul>
            </>
          )}
        </div>

        <div className="space-y-4">
          {/* Ficha de la clienta */}
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-isd text-[26px] leading-none">{t.card}</div>
            <AnimatePresence mode="wait" initial={false}>
              {booking ? (
                <motion.div key="new" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3">
                  <Avatar name={booking.name} color={C.lacquer} size={40} />
                  <div className="min-w-0 text-sm">
                    <div className="text-[16px] font-semibold">{booking.name} <span className="ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: C.petal, color: C.malva }}>{t.newClient}</span></div>
                    <div className="mt-1" style={{ color: C.soft }}>{booking.services.map(i => SERVICES[i][l]).join(" + ")}</div>
                    <div className="mt-1" style={{ color: C.soft }}>{t.kDeposits}: {fmtMoney(l, l === "es" ? DEPOSIT.rd : DEPOSIT.us)} ✓</div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="sample" initial={false} className="flex items-start gap-3">
                  <Avatar name={t.sampleCard.name} color={C.malva} size={40} />
                  <dl className="min-w-0 space-y-1 text-sm">
                    <dt className="text-[16px] font-semibold">{t.sampleCard.name}</dt>
                    <dd style={{ color: C.soft }}>{t.lastVisit}: {t.sampleCard.last}</dd>
                    <dd><span style={{ color: C.soft }}>{t.formula}:</span> {t.sampleCard.formula}</dd>
                    <dd><span style={{ color: C.soft }}>{t.prefers}:</span> {t.sampleCard.prefers}</dd>
                  </dl>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-isd text-[26px] leading-none">{t.msgs}</div>
            <ul className="space-y-2.5">
              {recent.map((m, i) => (
                <motion.li key={m.text} layout initial={i === 0 && booking ? { opacity: 0, x: 12 } : false} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full" style={{ background: "#D9FDD3" }}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#1f7a4d" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" /></svg>
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug"><span className="block font-medium">{m.text}</span><span className="text-xs" style={{ color: C.soft }}>{m.when}</span></span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Timeline({ l, appts }: { l: L; appts: Appt[] }) {
  const H = 24; // alto de 30 minutos
  const hours = Array.from({ length: (OPEN_TO - OPEN_FROM) / 60 }, (_, i) => OPEN_FROM + i * 60);
  const total = ((OPEN_TO - OPEN_FROM) / 30) * H;
  return (
    <div className="grid grid-cols-[72px_repeat(3,minmax(0,1fr))] gap-2">
      <div />
      {STYLISTS.map(s => (
        <div key={s.name} className="flex items-center gap-2 pb-1 text-sm font-semibold"><Avatar name={s.name} color={s.color} size={24} />{s.name}</div>
      ))}
      <div className="relative" style={{ height: total }}>
        {hours.map(h => <div key={h} className="absolute right-1 whitespace-nowrap text-[11px]" style={{ top: ((h - OPEN_FROM) / 30) * H - 6, color: C.soft }}>{fmtTime(l, h)}</div>)}
      </div>
      {STYLISTS.map((s, si) => (
        <div key={s.name} className="relative rounded-xl" style={{ height: total, background: `repeating-linear-gradient(to bottom, ${C.petal} 0 1px, transparent 1px ${H * 2}px)` }}>
          {appts.filter(a => a.stylist === si).map(a => (
            <motion.div key={a.start} initial={a.isNew ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: a.isNew ? 0.35 : 0 }}
              className={`absolute inset-x-1 overflow-hidden rounded-lg px-2 py-1 text-white ${a.isNew ? "sl-new-block" : ""}`}
              style={{ top: ((a.start - OPEN_FROM) / 30) * H + 1, height: (a.min / 30) * H - 2, background: a.isNew ? C.lacquer : s.color, opacity: a.isNew ? 1 : 0.88 }}>
              <div className="truncate text-[12px] font-semibold leading-[20px]">{a.isNew ? `★ ${a.name}` : a.name}</div>
              {a.min >= 60 && <div className="truncate text-[11px] opacity-90">{SERVICES[a.service][l]}</div>}
            </motion.div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- La página ---------- */

const THEME = { bg: C.petal, ink: C.ink, soft: C.soft, line: C.line, frame: C.plum, cta: C.plum, dot: C.lacquer, body: "font-jost", heading: "font-isd font-normal" };

export default function SalonDemo() {
  const l = useLang();
  const t = T[l];
  const { view, setView, stage, seeOwner } = useDemoView();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [fresh, setFresh] = useState(false);
  const { base, now } = useRdClock();
  const onBooked = (b: Booking) => { setBooking(b); setFresh(true); setTimeout(() => setFresh(false), 9000); };
  const reset = () => { setBooking(null); setFresh(false); setView("client"); };

  return (
    <DemoShell id="demo-salon" t={t} theme={THEME} view={view} setView={setView} stage={stage} alert={!!booking && fresh}
      client={<ClientApp l={l} booking={booking} onBooked={onBooked} onSeeOwner={seeOwner} reset={reset} base={base} now={now} />}
      owner={<OwnerPanel l={l} booking={booking} base={base} now={now} fresh={fresh} />}
      ctaTop={<div className="flex h-3" aria-hidden="true">{SWATCHES.map(c => <span key={c} className="flex-1" style={{ background: c }} />)}</div>} />
  );
}
