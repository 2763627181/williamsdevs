"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { DemoShell, fmtTime, useDemoView, useLang, useRdClock, WaChat, type L } from "./kit";

/**
 * Demo completa de préstamos (/demo/prestamos): el cobrador sigue su ruta del día en el celular y registra
 * cada pago (con recibo por WhatsApp); el dueño ve al instante lo cobrado, la mora y la cartera, y calcula
 * préstamos nuevos. Todo pasa en el navegador: no se guarda ni se envía nada.
 */

const C = { pine: "#0E3B2E", leaf: "#1F7A55", mint: "#DDF1E6", amber: "#D9930F", rust: "#B8430F", paper: "#EFF3EE", ink: "#10231C", soft: "#5D6F66", line: "#D5E0D8" };

/** Los montos de ejemplo están en pesos; en inglés se muestran en dólares (más o menos 50 a 1). */
const amt = (l: L, rd: number) => (l === "es" ? rd : Math.round(rd / 50));
const money = (l: L, rd: number) => `${l === "es" ? "RD$" : "$"}${amt(l, rd).toLocaleString("en-US")}`;

type Client = { name: string; place: string; loan: number; paid: number; late: number; doneAt?: number; method?: "cash" | "transfer"; got?: number };
const N = 12; // cuotas semanales
const cuotaOf = (loan: number) => Math.round((loan * 1.2) / N); // 20 % de interés en 12 semanas

const ROUTE: Client[] = [
  { name: "Ramón Peña", place: "Los Mina, calle 8", loan: 25000, paid: 6, late: 0, doneAt: 9 * 60 + 20, method: "cash" },
  { name: "Yolanda Cruz", place: "Los Mina, calle 3", loan: 15000, paid: 9, late: 0, doneAt: 9 * 60 + 45, method: "transfer" },
  { name: "Pedro Martínez", place: "Villa Duarte", loan: 30000, paid: 4, late: 2 },
  { name: "Luisa Reyes", place: "Villa Duarte, manzana 4", loan: 10000, paid: 7, late: 0 },
  { name: "Colmado Hermanos Díaz", place: "Ensanche Ozama", loan: 50000, paid: 2, late: 0 },
  { name: "Marcos Jiménez", place: "Ensanche Ozama", loan: 20000, paid: 10, late: 1 },
  { name: "Ana Vásquez", place: "Los Mina Viejo", loan: 8000, paid: 5, late: 0 },
  { name: "Taller El Primo", place: "Sabana Perdida", loan: 40000, paid: 3, late: 0 },
];

const T = {
  es: {
    bar: "Demo hecha por WilliamsDevs", want: "Quiero esto para mis préstamos", wantShort: "Lo quiero",
    title: "Tu cobrador cobra en la calle y tú lo ves al momento",
    sub: "Registra un pago en el celular del cobrador, a la izquierda, y mira cómo se actualizan la cartera, la mora y lo cobrado hoy.",
    subMobile: "Registra un pago como si fueras el cobrador y después mira cómo le llega al dueño.",
    tabClient: "Tu cobrador", tabOwner: "Tú, el dueño", seeClient: "Lo que ve tu cobrador", seeYou: "Lo que ves tú",
    route: "Ruta de hoy: Los Mina", collector: "Cobrador: Luis", collected: "Cobrado hoy", of: "de", clientsDone: (a: number, b: number) => `${a} de ${b} clientes`,
    pending: "Pendiente", paidAt: (t: string) => `Pagó a las ${t}`, lateTag: (k: number) => `${k} ${k === 1 ? "cuota atrasada" : "cuotas atrasadas"}`,
    weekly: "semanal", loanLbl: "Préstamo", cuotaLbl: "Cuota", balance: "Saldo", cuotaN: (a: number, b: number) => `Cuota ${a} de ${b}`,
    howMuch: "¿Cuánto paga?", full: "La cuota", fullLate: "Cuota y atraso", method: "¿Cómo paga?", cash: "Efectivo", transfer: "Transferencia",
    register: "Registrar pago", back: "Volver a la ruta", demoNote: "Es una demo: no se guarda ni se envía nada.",
    receipt: "Recibo", receiptNo: "No.", date: "Fecha", client: "Cliente", paidLbl: "Pagó", newBalance: "Saldo nuevo",
    waFrom: "Cumbre Préstamos", wa: (n: string, a: string, c: string, b: string) => `Hola, ${n}. Recibimos tu pago de ${a} (${c}). Tu saldo ahora es ${b}. ¡Gracias por pagar a tiempo!`,
    seeOwner: "Ver cómo le llegó al dueño", toRoute: "Seguir con la ruta",
    panel: "Panel de Cumbre Préstamos", sample: "Datos de ejemplo",
    kPortfolio: "Cartera en la calle", kToday: "Cobrado hoy", kLate: "Clientes en mora", kActive: "Préstamos activos",
    toast: (c: string, a: string, n: string) => `${c} cobró ${a} a ${n}`,
    goal: "Meta de cobro de hoy", payments: "Pagos de hoy", lateList: "En mora",
    reminder: "Recordatorio enviado por WhatsApp", noLate: "Nadie está en mora en esta ruta.",
    calc: "Calcula un préstamo", amount: "Monto", weeks: "Semanas", interest: "Interés", perWeek: "Cuota semanal", totalPay: "Total a pagar", gain: "Ganancia",
    now: "ahora",
    ctaTitle: "¿Lo quieres con tus clientes, tus cobradores y tus intereses?",
    ctaSub: "Joshua te prepara una demo con tu negocio, sin compromiso.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: "Hola Joshua, vi la demo de préstamos y quiero algo así para mi negocio.",
  },
  en: {
    bar: "Demo made by WilliamsDevs", want: "I want this for my lending business", wantShort: "I want this",
    title: "Your collector collects on the street and you see it right away",
    sub: "Record a payment on the collector's phone on the left and watch the portfolio, late payments and today's collections update.",
    subMobile: "Record a payment as if you were the collector, then see how it reaches the owner.",
    tabClient: "Your collector", tabOwner: "You, the owner", seeClient: "What your collector sees", seeYou: "What you see",
    route: "Today's route: Los Mina", collector: "Collector: Luis", collected: "Collected today", of: "of", clientsDone: (a: number, b: number) => `${a} of ${b} clients`,
    pending: "Pending", paidAt: (t: string) => `Paid at ${t}`, lateTag: (k: number) => `${k} late ${k === 1 ? "payment" : "payments"}`,
    weekly: "weekly", loanLbl: "Loan", cuotaLbl: "Payment", balance: "Balance", cuotaN: (a: number, b: number) => `Payment ${a} of ${b}`,
    howMuch: "How much are they paying?", full: "The payment", fullLate: "Payment and late", method: "How are they paying?", cash: "Cash", transfer: "Transfer",
    register: "Record payment", back: "Back to the route", demoNote: "This is a demo: nothing is saved or sent.",
    receipt: "Receipt", receiptNo: "No.", date: "Date", client: "Client", paidLbl: "Paid", newBalance: "New balance",
    waFrom: "Cumbre Loans", wa: (n: string, a: string, c: string, b: string) => `Hi ${n}. We got your ${a} payment (${c}). Your balance is now ${b}. Thanks for paying on time!`,
    seeOwner: "See how the owner got it", toRoute: "Continue the route",
    panel: "Cumbre Loans dashboard", sample: "Sample data",
    kPortfolio: "Money on the street", kToday: "Collected today", kLate: "Clients behind", kActive: "Active loans",
    toast: (c: string, a: string, n: string) => `${c} collected ${a} from ${n}`,
    goal: "Today's collection goal", payments: "Today's payments", lateList: "Behind on payments",
    reminder: "WhatsApp reminder sent", noLate: "Nobody on this route is behind.",
    calc: "Work out a loan", amount: "Amount", weeks: "Weeks", interest: "Interest", perWeek: "Weekly payment", totalPay: "Total to pay", gain: "Profit",
    now: "now",
    ctaTitle: "Want it with your clients, your collectors and your rates?",
    ctaSub: "Joshua will prepare a demo with your business, no strings attached.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: "Hi Joshua, I saw the lending demo and I'd like something like this for my business.",
  },
};

type Payment = { client: number; amount: number; method: "cash" | "transfer"; at: number; isNew?: boolean };

const owed = (c: Client) => cuotaOf(c.loan) * (1 + c.late);
const balanceOf = (c: Client, paidNow = 0) => cuotaOf(c.loan) * N - cuotaOf(c.loan) * c.paid - paidNow;

/* ---------- Piezas ---------- */

/** Anillo de lo cobrado contra la meta del día. */
function Ring({ value, size = 92, stroke = 10, color, track }: { value: number; size?: number; stroke?: number; color: string; track: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }} transition={{ type: "spring", stiffness: 60, damping: 16 }} />
    </svg>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone: "ok" | "late" | "wait" }) {
  const s = tone === "ok" ? { background: C.mint, color: C.leaf } : tone === "late" ? { background: "#FBE7DC", color: C.rust } : { background: "#F1F3EF", color: C.soft };
  return <span className="inline-flex flex-none items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold" style={s}>{children}</span>;
}

/* ---------- La app del cobrador ---------- */

function CollectorApp({ l, route, onPaid, onSeeOwner, now, lastReceipt, clearReceipt }: {
  l: L; route: Client[]; onPaid: (i: number, amount: number, method: "cash" | "transfer") => void; onSeeOwner: () => void; now: number;
  lastReceipt: { client: number; amount: number; method: "cash" | "transfer"; no: number } | null; clearReceipt: () => void;
}) {
  const t = T[l];
  const [open, setOpen] = useState<number | null>(null);
  const [choice, setChoice] = useState<"full" | "late">("full");
  const [method, setMethod] = useState<"cash" | "transfer">("cash");
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); }, [open, lastReceipt]);

  const goal = route.reduce((s, c) => s + cuotaOf(c.loan), 0) + route.reduce((s, c) => s + cuotaOf(c.loan) * c.late, 0);
  const got = route.reduce((s, c) => s + (c.doneAt !== undefined ? c.got ?? cuotaOf(c.loan) : 0), 0);
  const done = route.filter(c => c.doneAt !== undefined).length;
  const c = open !== null ? route[open] : null;

  return (
    <div className="flex h-full flex-col bg-white font-arch text-[15px]" style={{ color: C.ink }}>
      <div className="flex-none px-5 pb-5 pt-5 text-white" style={{ background: C.pine }}>
        <div className="font-arch-wide text-[24px] font-extrabold uppercase leading-none tracking-tight">{t.waFrom.split(" ")[0]}<br />{t.waFrom.split(" ").slice(1).join(" ")}</div>
        <div className="mt-2 text-sm text-white/75">{t.route}</div>
        <div className="mt-4 flex items-center gap-4">
          <div className="relative">
            <Ring value={goal ? got / goal : 0} color="#7BE0A8" track="rgba(255,255,255,.15)" />
            <span className="absolute inset-0 grid place-items-center text-sm font-bold">{goal ? Math.round((got / goal) * 100) : 0}%</span>
          </div>
          <div>
            <div className="text-xs text-white/70">{t.collected}</div>
            <div className="font-arch-wide text-[26px] font-extrabold leading-none">{money(l, got)}</div>
            <div className="mt-1 text-sm text-white/75">{t.of} {money(l, goal)}, {t.clientsDone(done, route.length)}</div>
          </div>
        </div>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-4">
        <AnimatePresence mode="wait" initial={false}>
          {lastReceipt ? (
            <motion.div key="receipt" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Recibo de papel */}
              <div className="zz-bottom rounded-t-2xl px-5 pt-5" style={{ background: C.paper }}>
                <div className="flex items-center justify-between">
                  <div className="font-arch-wide text-[20px] font-extrabold uppercase">{t.receipt}</div>
                  <div className="text-sm" style={{ color: C.soft }}>{t.receiptNo} {String(lastReceipt.no).padStart(6, "0")}</div>
                </div>
                <dl className="mt-3 space-y-1.5 text-[15px]">
                  {[[t.client, route[lastReceipt.client].name], [t.paidLbl, `${money(l, lastReceipt.amount)} (${lastReceipt.method === "cash" ? t.cash : t.transfer})`],
                    [t.newBalance, money(l, balanceOf(route[lastReceipt.client]))], [t.date, fmtTime(l, now)]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 border-b border-dashed pb-1.5" style={{ borderColor: C.line }}><dt style={{ color: C.soft }}>{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                  ))}
                </dl>
                <div className="mt-3 text-center text-xs" style={{ color: C.soft }}>{t.collector}</div>
              </div>
              <div className="mt-4">
                <WaChat from={t.waFrom} initial="C" color={C.pine} time={fmtTime(l, now)}>
                  {t.wa(route[lastReceipt.client].name.split(" ")[0], money(l, lastReceipt.amount), t.cuotaN(route[lastReceipt.client].paid, N).toLowerCase(), money(l, balanceOf(route[lastReceipt.client])))}
                </WaChat>
              </div>
              <button onClick={onSeeOwner} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white lg:hidden" style={{ background: C.pine }}>{t.seeOwner}</button>
              <button onClick={() => { clearReceipt(); setOpen(null); }} className="mt-2 w-full rounded-2xl border-2 py-3 font-semibold" style={{ borderColor: C.line }}>{t.toRoute}</button>
            </motion.div>
          ) : c && open !== null ? (
            <motion.div key={`c${open}`} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.2 }}>
              <button onClick={() => setOpen(null)} className="mb-2 inline-flex items-center gap-1 py-1 text-sm font-semibold" style={{ color: C.leaf }}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>{t.back}
              </button>
              <div className="font-arch-wide text-[24px] font-extrabold leading-tight">{c.name}</div>
              <div className="text-sm" style={{ color: C.soft }}>{c.place}</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[[t.loanLbl, money(l, c.loan)], [t.cuotaLbl, money(l, cuotaOf(c.loan))], [t.balance, money(l, balanceOf(c))]].map(([k, v]) => (
                  <div key={k} className="rounded-xl p-2.5" style={{ background: C.paper }}><div className="text-[11px]" style={{ color: C.soft }}>{k}</div><div className="mt-0.5 text-[15px] font-bold">{v}</div></div>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone="wait">{t.cuotaN(c.paid + 1, N)}</Badge>
                {c.late > 0 && <Badge tone="late">{t.lateTag(c.late)}</Badge>}
              </div>

              <div className="mt-5 text-sm font-semibold">{t.howMuch}</div>
              <div className="mt-2 grid gap-2">
                {([["full", t.full, cuotaOf(c.loan)], ...(c.late > 0 ? [["late", t.fullLate, owed(c)]] : [])] as [("full" | "late"), string, number][]).map(([k, label, v]) => (
                  <button key={k} onClick={() => setChoice(k)} aria-pressed={choice === k}
                    className="flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition" style={{ borderColor: choice === k ? C.pine : C.line, background: choice === k ? C.mint : "#fff" }}>
                    <span className="font-semibold">{label}</span><span className="font-arch-wide text-[18px] font-extrabold">{money(l, v)}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 text-sm font-semibold">{t.method}</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["cash", "transfer"] as const).map(m => (
                  <button key={m} onClick={() => setMethod(m)} aria-pressed={method === m}
                    className="rounded-xl border-2 py-2.5 font-semibold transition" style={{ borderColor: method === m ? C.pine : C.line, background: method === m ? C.pine : "#fff", color: method === m ? "#fff" : C.ink }}>
                    {m === "cash" ? t.cash : t.transfer}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs" style={{ color: C.soft }}>{t.demoNote}</p>
              <button onClick={() => { onPaid(open, choice === "late" && c.late > 0 ? owed(c) : cuotaOf(c.loan), method); setChoice("full"); }} data-track="Demo usada" data-track-info="prestamos"
                className="mt-3 w-full rounded-2xl py-4 font-arch-wide text-[18px] font-extrabold uppercase text-white transition hover:brightness-110 active:scale-[.99]" style={{ background: C.leaf }}>
                {t.register}
              </button>
            </motion.div>
          ) : (
            <motion.ul key="route" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
              {route.map((r, i) => (
                <li key={r.name}>
                  <button onClick={() => { if (r.doneAt === undefined) { setOpen(i); setChoice(r.late ? "late" : "full"); } }} disabled={r.doneAt !== undefined}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition enabled:hover:-translate-y-0.5" style={{ borderColor: r.doneAt !== undefined ? "transparent" : r.late ? "#F2C9B2" : C.line, background: r.doneAt !== undefined ? C.paper : "#fff" }}>
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-full text-sm font-bold" style={{ background: r.doneAt !== undefined ? C.mint : r.late ? "#FBE7DC" : C.paper, color: r.doneAt !== undefined ? C.leaf : r.late ? C.rust : C.ink }}>
                      {r.doneAt !== undefined ? "✓" : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{r.name}</span>
                      <span className="block truncate text-sm" style={{ color: C.soft }}>{r.place}</span>
                    </span>
                    <span className="flex flex-none flex-col items-end gap-1">
                      <span className="text-[15px] font-bold">{money(l, r.late ? owed(r) : cuotaOf(r.loan))}</span>
                      {r.doneAt !== undefined ? <Badge tone="ok">{t.paidAt(fmtTime(l, r.doneAt))}</Badge> : r.late ? <Badge tone="late">{t.lateTag(r.late)}</Badge> : <Badge tone="wait">{t.pending}</Badge>}
                    </span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- El panel del dueño ---------- */

function OwnerPanel({ l, route, payments, fresh }: { l: L; route: Client[]; payments: Payment[]; fresh: boolean }) {
  const t = T[l];
  const last = payments.find(p => p.isNew);
  const today = payments.reduce((s, p) => s + p.amount, 0) + 14200; // + lo que cobró la otra ruta
  const late = route.filter(c => c.late > 0 && c.doneAt === undefined);
  const goalA = route.reduce((s, c) => s + cuotaOf(c.loan) * (1 + c.late), 0);
  const gotA = payments.reduce((s, p) => s + p.amount, 0);

  const kpis: [string, string, string?][] = [
    [t.kPortfolio, money(l, 1245000)],
    [t.kToday, money(l, today), C.leaf],
    [t.kLate, String(late.length + 5), late.length + 5 > 5 ? C.rust : undefined],
    [t.kActive, "48"],
  ];

  // Calculadora
  const [loan, setLoan] = useState(25000);
  const [weeks, setWeeks] = useState(12);
  const [rate, setRate] = useState(20);
  const total = Math.round(loan * (1 + rate / 100));
  const per = Math.round(total / weeks);

  return (
    <div className="font-arch" style={{ color: C.ink }}>
      <div>
        <div className="font-arch-wide text-[28px] font-extrabold uppercase leading-none tracking-tight sm:text-[32px]">{t.panel}</div>
        <div className="mt-1 text-sm" style={{ color: C.soft }}>{t.sample}</div>
      </div>

      <AnimatePresence>
        {last && fresh && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 }}
            className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-white" style={{ background: C.leaf }} role="status">
            <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
            <span className="text-[15px] font-semibold">{t.toast("Luis", money(l, last.amount), route[last.client].name)}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {kpis.map(([k, v, color]) => (
          <div key={k} className="rounded-2xl bg-white p-3.5">
            <div className="text-xs leading-tight" style={{ color: C.soft }}>{k}</div>
            <motion.div key={v} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-1 text-[22px] font-extrabold leading-none tracking-tight" style={{ color: color ?? C.ink }}>{v}</motion.div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          {/* Meta del día por cobrador */}
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-arch-wide text-[17px] font-extrabold uppercase">{t.goal}</div>
            {[["Luis", "Los Mina", gotA, goalA], ["Ramona", "Villa Mella", 14200, 18000]].map(([n, z, a, b]) => (
              <div key={n as string} className="mb-3 last:mb-0">
                <div className="flex items-baseline justify-between gap-2 text-sm"><span><b>{n}</b> <span style={{ color: C.soft }}>{z}</span></span><span className="font-semibold">{money(l, a as number)} <span style={{ color: C.soft }}>{t.of} {money(l, b as number)}</span></span></div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full" style={{ background: C.paper }}>
                  <motion.div className="h-full rounded-full" style={{ background: C.leaf }} initial={false} animate={{ width: `${Math.min(100, ((a as number) / (b as number)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Pagos de hoy */}
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-arch-wide text-[17px] font-extrabold uppercase">{t.payments}</div>
            <ul className="space-y-1.5">
              {payments.map(p => (
                <motion.li key={`${p.client}-${p.at}`} layout initial={p.isNew ? { opacity: 0, x: 14 } : false} animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${p.isNew ? "bb-new" : ""}`} style={{ background: p.isNew ? C.mint : C.paper }}>
                  <span className="w-[78px] flex-none whitespace-nowrap text-sm font-semibold">{fmtTime(l, p.at)}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-[15px]">{route[p.client].name}</b><span className="text-xs" style={{ color: C.soft }}>{p.method === "cash" ? t.cash : t.transfer}</span></span>
                  <span className="flex-none font-bold" style={{ color: C.leaf }}>+{money(l, p.amount)}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          {/* Mora */}
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-arch-wide text-[17px] font-extrabold uppercase">{t.lateList}</div>
            {late.length === 0 ? <p className="text-sm" style={{ color: C.soft }}>{t.noLate}</p> : (
              <ul className="space-y-2.5">
                {late.map(c => (
                  <li key={c.name} className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 flex-none rounded-full" style={{ background: C.rust }} />
                    <span className="min-w-0 flex-1 text-sm"><b className="block text-[15px]">{c.name}</b><span style={{ color: C.soft }}>{t.lateTag(c.late)}, {money(l, cuotaOf(c.loan) * c.late)}</span><span className="mt-0.5 block text-xs" style={{ color: C.leaf }}>✓ {t.reminder}</span></span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Calculadora */}
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 font-arch-wide text-[17px] font-extrabold uppercase">{t.calc}</div>
            <label className="flex items-baseline justify-between text-sm" htmlFor="ln-amount"><span style={{ color: C.soft }}>{t.amount}</span><b className="text-[16px]">{money(l, loan)}</b></label>
            <input id="ln-amount" type="range" min={5000} max={100000} step={5000} value={loan} onChange={e => setLoan(Number(e.target.value))} className="mt-1 w-full accent-[#1F7A55]" />
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div style={{ color: C.soft }}>{t.weeks}</div>
                <div className="mt-1 flex gap-1">{[8, 12, 16].map(w => <button key={w} onClick={() => setWeeks(w)} aria-pressed={weeks === w} className="flex-1 rounded-lg border-2 py-1 font-semibold" style={{ borderColor: weeks === w ? C.pine : C.line, background: weeks === w ? C.pine : "#fff", color: weeks === w ? "#fff" : C.ink }}>{w}</button>)}</div>
              </div>
              <div>
                <div style={{ color: C.soft }}>{t.interest}</div>
                <div className="mt-1 flex gap-1">{[15, 20, 25].map(r => <button key={r} onClick={() => setRate(r)} aria-pressed={rate === r} className="flex-1 rounded-lg border-2 py-1 font-semibold" style={{ borderColor: rate === r ? C.pine : C.line, background: rate === r ? C.pine : "#fff", color: rate === r ? "#fff" : C.ink }}>{r}%</button>)}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[[t.perWeek, money(l, per)], [t.totalPay, money(l, total)], [t.gain, money(l, total - loan)]].map(([k, v]) => (
                <div key={k} className="rounded-xl p-2" style={{ background: C.paper }}><div className="text-[11px] leading-tight" style={{ color: C.soft }}>{k}</div><div className="mt-0.5 text-[15px] font-bold">{v}</div></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- La página ---------- */

const THEME = { bg: C.paper, ink: C.ink, soft: C.soft, line: C.line, frame: C.pine, cta: C.pine, dot: C.leaf, body: "font-arch", heading: "font-arch-wide font-extrabold uppercase tracking-tight", titleSize: "text-[32px] sm:text-[50px]", ctaSize: "text-[28px] sm:text-[38px]" };

export default function LoansDemo() {
  const l = useLang();
  const t = T[l];
  const { view, setView, stage, seeOwner } = useDemoView();
  const { now } = useRdClock();
  const [route, setRoute] = useState<Client[]>(ROUTE);
  const [payments, setPayments] = useState<Payment[]>(() => ROUTE.flatMap((c, i) => (c.doneAt !== undefined ? [{ client: i, amount: cuotaOf(c.loan), method: c.method ?? "cash", at: c.doneAt }] : [])).reverse());
  const [receipt, setReceipt] = useState<{ client: number; amount: number; method: "cash" | "transfer"; no: number } | null>(null);
  const [fresh, setFresh] = useState(false);
  const counter = useRef(146);

  const onPaid = (i: number, amount: number, method: "cash" | "transfer") => {
    const c = route[i];
    const cuotas = Math.max(1, Math.round(amount / cuotaOf(c.loan)));
    const at = Math.max(now, 10 * 60);
    setRoute(r => r.map((x, k) => (k === i ? { ...x, paid: Math.min(N, x.paid + cuotas), late: Math.max(0, x.late - (cuotas - 1)), doneAt: at, method, got: amount } : x)));
    setPayments(p => [{ client: i, amount, method, at, isNew: true }, ...p.map(x => ({ ...x, isNew: false }))]);
    setReceipt({ client: i, amount, method, no: ++counter.current });
    setFresh(true); setTimeout(() => setFresh(false), 9000);
  };

  return (
    <DemoShell id="demo-prestamos" t={t} theme={THEME} view={view} setView={setView} stage={stage} alert={fresh}
      client={<CollectorApp l={l} route={route} onPaid={onPaid} onSeeOwner={seeOwner} now={Math.max(now, 10 * 60)} lastReceipt={receipt} clearReceipt={() => setReceipt(null)} />}
      owner={<OwnerPanel l={l} route={route} payments={payments} fresh={fresh} />}
      ctaTop={<div className="h-3" style={{ background: `repeating-linear-gradient(90deg, ${C.leaf} 0 24px, ${C.mint} 24px 48px)` }} aria-hidden="true" />} />
  );
}
