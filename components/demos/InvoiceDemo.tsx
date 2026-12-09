"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { cap, dayDate, DemoShell, fmtDay, fmtTime, useDemoView, useLang, useRdClock, WaChat, type L } from "./kit";

/**
 * Demo completa de facturación electrónica (/demo/facturacion): en el celular se hace la factura (cliente,
 * productos, forma de pago) y se emite el e-CF; en el panel se ven al instante las ventas, el ITBIS, los
 * comprobantes, los reportes y el inventario. Todo pasa en el navegador: no se envía nada a la DGII.
 */

const C = { teal: "#0F5E63", tealSoft: "#DCEDEC", ink: "#1B2430", soft: "#5E6A75", paper: "#F1F2EE", line: "#DADDD5", stamp: "#1E8E3E", amber: "#B7791F" };
const ITBIS = 0.18;

const PRODUCTS = [
  { es: "Cemento gris (funda)", en: "Gray cement (bag)", rd: 520, stock: 14 },
  { es: "Varilla de 3/8\"", en: "3/8\" rebar", rd: 310, stock: 120 },
  { es: "Pintura blanca (galón)", en: "White paint (gallon)", rd: 1450, stock: 9 },
  { es: "Tubo PVC de 1/2\"", en: "1/2\" PVC pipe", rd: 185, stock: 60 },
  { es: "Clavos (libra)", en: "Nails (pound)", rd: 95, stock: 80 },
  { es: "Bloques de 6\"", en: "6\" blocks", rd: 38, stock: 900 },
];

const CUSTOMERS = [
  { name: { es: "Consumidor final", en: "End consumer" }, rnc: null as string | null, type: "E32" as const },
  { name: { es: "Constructora Bloque SRL", en: "Constructora Bloque SRL" }, rnc: "131-00000-2", type: "E31" as const },
  { name: { es: "Pinturas del Este SRL", en: "Pinturas del Este SRL" }, rnc: "130-00000-5", type: "E31" as const },
];

const METHODS = ["cash", "card", "transfer", "credit"] as const;
type Method = (typeof METHODS)[number];

const T = {
  es: {
    bar: "Demo hecha por WilliamsDevs", want: "Quiero facturar así", wantShort: "Lo quiero",
    title: "Factura desde el celular y mira tus ventas al momento",
    sub: "Haz una factura en el celular de la izquierda, emite el comprobante electrónico (e-CF) y mira cómo se actualizan tus ventas, el ITBIS y el inventario.",
    subMobile: "Haz una factura como si estuvieras en la caja y después mira cómo le llega al panel.",
    tabClient: "Tu caja", tabOwner: "Tu panel", seeClient: "Lo que ves en la caja", seeYou: "Lo que ves en el panel",
    biz: "Ferretería La Esquina", rnc: "RNC", sub2: "Facturación electrónica",
    steps: ["Cliente", "Productos", "Pago", "Comprobante"],
    q0: "¿A quién le facturas?", q1: "Agrega los productos", q2: "¿Cómo paga?",
    e31: "Crédito fiscal (E31)", e32: "Factura de consumo (E32)",
    subtotal: "Subtotal", itbis: "ITBIS 18%", total: "Total", cont: "Continuar", items: (k: number) => `${k} ${k === 1 ? "producto" : "productos"}`,
    methods: { cash: "Efectivo", card: "Tarjeta", transfer: "Transferencia", credit: "A crédito (30 días)" } as Record<Method, string>,
    issue: "Emitir e-CF", back: "Atrás", demoNote: "Es una demo: no se envía nada a la DGII.",
    stages: ["Firmando el comprobante", "Enviando a la DGII", "Respuesta: aceptado"],
    invoice: "Factura electrónica", encf: "e-NCF", date: "Fecha", client: "Cliente", payment: "Pago", security: "Código de seguridad",
    accepted: "Aceptado",
    waFrom: "Ferretería La Esquina", wa: (n: string, e: string, a: string) => `Hola${n ? `, ${n}` : ""}. Te enviamos tu factura electrónica ${e} por ${a}. Te la adjuntamos en PDF. ¡Gracias por tu compra!`,
    seeOwner: "Ver cómo le llegó al panel", again: "Nueva factura",
    panel: "Panel de Ferretería La Esquina", sample: "Datos de ejemplo",
    kSales: "Ventas de hoy", kItbis: "ITBIS de este mes", kCount: "e-CF este mes", kCredit: "Por cobrar (a crédito)",
    toast: (e: string, a: string) => `Comprobante ${e} por ${a} emitido y aceptado`,
    week: "Ventas de los últimos 7 días", recent: "Últimos comprobantes", reports: "Reportes para la DGII",
    r606: "606 de compras", r607: "607 de ventas", rIt1: "ITBIS a pagar este mes", ready: "Listo", download: "Descargar",
    stock: "Inventario", low: "Bajo", units: (k: number, u: string) => `${k} ${u}`,
    unit: ["fundas", "varillas", "galones", "tubos", "libras", "bloques"],
    ctaTitle: "¿Quieres facturar así en tu negocio?",
    ctaSub: "Joshua te prepara una demo con tus productos y te explica cómo empezar con la facturación electrónica.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: "Hola Joshua, vi la demo de facturación electrónica y quiero algo así para mi negocio.",
  },
  en: {
    bar: "Demo made by WilliamsDevs", want: "I want to invoice like this", wantShort: "I want this",
    title: "Invoice from your phone and see your sales right away",
    sub: "Make an invoice on the phone on the left, issue the Dominican electronic receipt (e-CF) and watch your sales, tax and stock update.",
    subMobile: "Make an invoice as if you were at the register, then see how it reaches the dashboard.",
    tabClient: "Your register", tabOwner: "Your dashboard", seeClient: "What you see at the register", seeYou: "What you see on the dashboard",
    biz: "Ferretería La Esquina", rnc: "Tax ID", sub2: "Electronic invoicing (Dominican Republic)",
    steps: ["Customer", "Products", "Payment", "Receipt"],
    q0: "Who are you invoicing?", q1: "Add the products", q2: "How are they paying?",
    e31: "Tax credit invoice (E31)", e32: "Consumer invoice (E32)",
    subtotal: "Subtotal", itbis: "ITBIS (sales tax) 18%", total: "Total", cont: "Continue", items: (k: number) => `${k} ${k === 1 ? "product" : "products"}`,
    methods: { cash: "Cash", card: "Card", transfer: "Transfer", credit: "On credit (30 days)" } as Record<Method, string>,
    issue: "Issue e-CF", back: "Back", demoNote: "This is a demo: nothing is sent to the tax office (DGII).",
    stages: ["Signing the receipt", "Sending to the DGII", "Response: accepted"],
    invoice: "Electronic invoice", encf: "e-NCF", date: "Date", client: "Customer", payment: "Payment", security: "Security code",
    accepted: "Accepted",
    waFrom: "Ferretería La Esquina", wa: (n: string, e: string, a: string) => `Hi${n ? ` ${n}` : ""}. Here is your electronic invoice ${e} for ${a}, attached as a PDF. Thanks for your purchase!`,
    seeOwner: "See how the dashboard got it", again: "New invoice",
    panel: "Ferretería La Esquina dashboard", sample: "Sample data",
    kSales: "Today's sales", kItbis: "Sales tax this month", kCount: "e-CF this month", kCredit: "To collect (credit)",
    toast: (e: string, a: string) => `Receipt ${e} for ${a} issued and accepted`,
    week: "Sales in the last 7 days", recent: "Latest receipts", reports: "Reports for the DGII",
    r606: "606 purchases report", r607: "607 sales report", rIt1: "Sales tax to pay this month", ready: "Ready", download: "Download",
    stock: "Stock", low: "Low", units: (k: number, u: string) => `${k} ${u}`,
    unit: ["bags", "bars", "gallons", "pipes", "pounds", "blocks"],
    ctaTitle: "Want to invoice like this in your business?",
    ctaSub: "Joshua will prepare a demo with your products and explain how to get started with electronic invoicing.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: "Hi Joshua, I saw the electronic invoicing demo and I'd like something like this for my business.",
  },
};

const rd = (n: number) => `RD$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Invoice = { encf: string; customer: number; lines: [number, number][]; method: Method; subtotal: number; tax: number; total: number; at: number; code: string; isNew?: boolean };

function totals(lines: [number, number][]) {
  const subtotal = lines.reduce((s, [p, q]) => s + PRODUCTS[p].rd * q, 0);
  const tax = Math.round(subtotal * ITBIS * 100) / 100;
  return { subtotal, tax, total: subtotal + tax };
}

/** Un código QR de adorno (no se puede escanear). */
function FakeQr({ seed, size = 84 }: { seed: number; size?: number }) {
  const n = 21;
  const cells = useMemo(() => {
    const out: [number, number][] = [];
    let h = seed * 9301 + 49297;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const finder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      h = (h * 9301 + 49297) % 233280;
      if (!finder && h / 233280 > 0.52) out.push([x, y]);
    }
    return out;
  }, [seed]);
  const finder = (x: number, y: number) => (
    <g key={`${x}${y}`}><rect x={x} y={y} width={7} height={7} fill="#111" /><rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" /><rect x={x + 2} y={y + 2} width={3} height={3} fill="#111" /></g>
  );
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
      <rect width={n} height={n} fill="#fff" />
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#111" />)}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  );
}

/* ---------- La caja (celular) ---------- */

function Register({ l, onIssued, onSeeOwner, base, last, reset, nextEncf }: {
  l: L; onIssued: (inv: Omit<Invoice, "encf" | "at" | "code">) => void; onSeeOwner: () => void; base: Date; last: Invoice | null; reset: () => void; nextEncf: (type: "E31" | "E32") => string;
}) {
  const t = T[l];
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<number | null>(null);
  const [qty, setQty] = useState<number[]>(() => PRODUCTS.map(() => 0));
  const [method, setMethod] = useState<Method>("cash");
  const [stage, setStage] = useState(-1);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => { if (!last) { setStep(0); setCustomer(null); setQty(PRODUCTS.map(() => 0)); setMethod("cash"); setStage(-1); } }, [last]);

  const lines = qty.map((q, p) => [p, q] as [number, number]).filter(([, q]) => q > 0);
  const tot = totals(lines);
  const count = qty.reduce((a, b) => a + b, 0);

  const issue = () => {
    if (customer === null || !lines.length) return;
    setStep(3); setStage(0);
    setTimeout(() => setStage(1), 700);
    setTimeout(() => setStage(2), 1500);
    setTimeout(() => { setStage(3); onIssued({ customer, lines, method, ...tot }); }, 2200);
  };

  const preview = customer !== null ? nextEncf(CUSTOMERS[customer].type) : "";

  return (
    <div className="flex h-full flex-col bg-white font-plex text-[15px]" style={{ color: C.ink }}>
      <div className="flex-none px-5 pb-4 pt-5 text-white" style={{ background: C.teal }}>
        <div className="text-[24px] font-bold leading-tight">{t.biz}</div>
        <div className="mt-1 text-sm text-white/75">{t.sub2}</div>
        <div className="mt-0.5 font-plexmono text-xs text-white/60">{t.rnc} 101-00000-1</div>
      </div>
      {/* Pasos */}
      <div className="flex flex-none gap-1.5 px-5 pt-3" aria-label={t.steps[Math.min(step, 3)]}>
        {t.steps.map((s, i) => (
          <div key={s} className="min-w-0 flex-1">
            <motion.div className="h-1.5 rounded-full" animate={{ background: i <= step ? C.teal : C.line }} />
            <div className="mt-1 truncate text-[11px] font-medium" style={{ color: i <= step ? C.ink : C.soft }}>{s}</div>
          </div>
        ))}
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.2 }}>
            {step > 0 && step < 3 && (
              <button onClick={() => setStep(step - 1)} className="mb-2 inline-flex items-center gap-1 py-1 text-sm font-semibold" style={{ color: C.teal }}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>{t.back}
              </button>
            )}

            {step === 0 && (
              <>
                <h3 className="text-[24px] font-bold leading-tight">{t.q0}</h3>
                <div className="mt-4 space-y-2.5">
                  {CUSTOMERS.map((c, i) => (
                    <button key={c.name.es} onClick={() => { setCustomer(i); setTimeout(() => setStep(1), 160); }} aria-pressed={customer === i}
                      className="flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition" style={{ borderColor: customer === i ? C.teal : C.line, background: customer === i ? C.tealSoft : "#fff" }}>
                      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl text-sm font-bold" style={{ background: C.paper }}>{c.rnc ? "SRL" : "CF"}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{c.name[l]}</span>
                        <span className="block text-sm" style={{ color: C.soft }}>{c.type === "E31" ? t.e31 : t.e32}{c.rnc && <span className="font-plexmono">{`, ${t.rnc} ${c.rnc}`}</span>}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h3 className="text-[24px] font-bold leading-tight">{t.q1}</h3>
                <ul className="mt-3 divide-y" style={{ borderColor: C.line }}>
                  {PRODUCTS.map((p, i) => (
                    <li key={p.es} className="flex items-center gap-3 py-3" style={{ borderColor: C.line }}>
                      <span className="min-w-0 flex-1"><span className="block font-medium">{p[l]}</span><span className="font-plexmono text-sm" style={{ color: C.soft }}>{rd(p.rd)}</span></span>
                      <span className="flex flex-none items-center gap-1">
                        <button onClick={() => setQty(q => q.map((x, k) => (k === i ? Math.max(0, x - 1) : x)))} disabled={!qty[i]} aria-label={`- ${p[l]}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border-2 text-lg font-bold disabled:opacity-30" style={{ borderColor: C.line }}>−</button>
                        <span className="w-8 text-center font-plexmono text-[16px] font-semibold">{qty[i]}</span>
                        <button onClick={() => setQty(q => q.map((x, k) => (k === i ? Math.min(99, x + (i === 5 ? 10 : 1)) : x)))} aria-label={`+ ${p[l]}`}
                          className="grid h-9 w-9 place-items-center rounded-lg text-lg font-bold text-white" style={{ background: C.teal }}>+</button>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="sticky bottom-0 -mx-5 mt-2 border-t bg-white/95 px-5 pb-1 pt-3 backdrop-blur" style={{ borderColor: C.line }}>
                  <div className="flex justify-between text-sm" style={{ color: C.soft }}><span>{t.items(count)}</span><span className="font-plexmono">{t.itbis}: {rd(tot.tax)}</span></div>
                  <button disabled={!lines.length} onClick={() => setStep(2)}
                    className="mt-2 flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-white transition enabled:hover:brightness-110 disabled:opacity-40" style={{ background: C.teal }}>
                    <span className="text-[17px] font-semibold">{t.cont}</span><span className="font-plexmono font-semibold">{rd(tot.total)}</span>
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h3 className="text-[24px] font-bold leading-tight">{t.q2}</h3>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {METHODS.map(m => (
                    <button key={m} onClick={() => setMethod(m)} aria-pressed={method === m}
                      className="rounded-xl border-2 px-3 py-3 text-left text-sm font-semibold leading-tight transition" style={{ borderColor: method === m ? C.teal : C.line, background: method === m ? C.tealSoft : "#fff" }}>
                      {t.methods[m]}
                    </button>
                  ))}
                </div>
                <dl className="mt-4 space-y-1 rounded-2xl p-4 font-plexmono text-[14px]" style={{ background: C.paper }}>
                  <div className="flex justify-between"><dt>{t.subtotal}</dt><dd>{rd(tot.subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>{t.itbis}</dt><dd>{rd(tot.tax)}</dd></div>
                  <div className="flex justify-between border-t pt-1.5 text-[16px] font-semibold" style={{ borderColor: C.line }}><dt>{t.total}</dt><dd>{rd(tot.total)}</dd></div>
                </dl>
                <div className="mt-2 text-sm" style={{ color: C.soft }}>{customer !== null && (CUSTOMERS[customer].type === "E31" ? t.e31 : t.e32)}: <span className="font-plexmono">{preview}</span></div>
                <p className="mt-2 text-xs" style={{ color: C.soft }}>{t.demoNote}</p>
                <button onClick={issue} data-track="Demo usada" data-track-info="facturacion"
                  className="mt-3 w-full rounded-2xl py-4 text-[18px] font-bold text-white transition hover:brightness-110 active:scale-[.99]" style={{ background: C.teal }}>
                  {t.issue}
                </button>
              </>
            )}

            {step === 3 && (
              <>
                {stage < 3 || !last ? (
                  <ul className="space-y-3 pt-2">
                    {t.stages.map((s, i) => (
                      <li key={s} className="flex items-center gap-3 text-[16px]">
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-full" style={{ background: stage > i ? C.stamp : C.paper }}>
                          {stage > i ? <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                            : stage === i ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: C.teal, borderTopColor: "transparent" }} /> : null}
                        </span>
                        <span style={{ color: stage >= i ? C.ink : C.soft }}>{s}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    {/* La factura */}
                    <div className="zz-bottom relative rounded-t-2xl border px-4 pt-4" style={{ background: "#fff", borderColor: C.line }}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[15px] font-bold">{t.biz}</div>
                          <div className="font-plexmono text-[11px]" style={{ color: C.soft }}>{t.rnc} 101-00000-1</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.soft }}>{t.invoice}</div>
                          <div className="font-plexmono text-[13px] font-semibold">{last.encf}</div>
                        </div>
                      </div>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12px]">
                        <dt style={{ color: C.soft }}>{t.date}</dt><dd className="font-plexmono">{fmtDay(l, base, { day: "2-digit", month: "2-digit", year: "numeric" })} {fmtTime(l, last.at)}</dd>
                        <dt style={{ color: C.soft }}>{t.client}</dt><dd>{CUSTOMERS[last.customer].name[l]}{CUSTOMERS[last.customer].rnc && <span className="font-plexmono">{` (${CUSTOMERS[last.customer].rnc})`}</span>}</dd>
                        <dt style={{ color: C.soft }}>{t.payment}</dt><dd>{t.methods[last.method]}</dd>
                      </dl>
                      <ul className="mt-3 border-t border-dashed pt-2 text-[12px]" style={{ borderColor: C.line }}>
                        {last.lines.map(([p, q]) => (
                          <li key={p} className="flex justify-between gap-2 py-0.5"><span>{q} × {PRODUCTS[p][l]}</span><span className="font-plexmono">{rd(PRODUCTS[p].rd * q)}</span></li>
                        ))}
                      </ul>
                      <dl className="mt-2 space-y-0.5 border-t border-dashed pt-2 font-plexmono text-[12px]" style={{ borderColor: C.line }}>
                        <div className="flex justify-between"><dt>{t.subtotal}</dt><dd>{rd(last.subtotal)}</dd></div>
                        <div className="flex justify-between"><dt>{t.itbis}</dt><dd>{rd(last.tax)}</dd></div>
                        <div className="flex justify-between text-[14px] font-semibold"><dt>{t.total}</dt><dd>{rd(last.total)}</dd></div>
                      </dl>
                      <div className="mt-3 flex items-end justify-between gap-3">
                        <FakeQr seed={last.total} />
                        <div className="flex flex-col items-end gap-3">
                          {/* Sello */}
                          <motion.div initial={{ scale: 2.2, opacity: 0, rotate: -24 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.2 }}
                            className="rounded-lg border-[3px] px-3 py-1 text-[17px] font-bold uppercase tracking-widest" style={{ borderColor: C.stamp, color: C.stamp }}>
                            {t.accepted}
                          </motion.div>
                          <div className="text-right text-[11px]" style={{ color: C.soft }}>{t.security}<div className="font-plexmono text-[13px] font-semibold" style={{ color: C.ink }}>{last.code}</div></div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <WaChat from={t.waFrom} initial="F" color={C.teal} time={fmtTime(l, last.at)}>
                        {t.wa(CUSTOMERS[last.customer].rnc ? CUSTOMERS[last.customer].name[l].replace(" SRL", "") : "", last.encf, rd(last.total))}
                      </WaChat>
                    </div>
                    <button onClick={onSeeOwner} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white lg:hidden" style={{ background: C.teal }}>{t.seeOwner}</button>
                    <button onClick={reset} className="mt-2 w-full rounded-2xl border-2 py-3 font-semibold" style={{ borderColor: C.line }}>{t.again}</button>
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- El panel ---------- */

const BASE_INVOICES: Omit<Invoice, "subtotal" | "tax" | "total" | "code">[] = [
  { encf: "E320000000145", customer: 0, lines: [[4, 3], [3, 4]], method: "cash", at: 11 * 60 + 40 },
  { encf: "E310000000057", customer: 1, lines: [[0, 20], [1, 30]], method: "credit", at: 10 * 60 + 15 },
  { encf: "E320000000144", customer: 0, lines: [[2, 2]], method: "card", at: 9 * 60 + 30 },
];

function OwnerPanel({ l, invoices, fresh, base }: { l: L; invoices: Invoice[]; fresh: boolean; base: Date }) {
  const t = T[l];
  const last = invoices.find(i => i.isNew);
  const today = invoices.reduce((s, i) => s + i.total, 0);
  const credit = invoices.filter(i => i.method === "credit").reduce((s, i) => s + i.total, 0) + 48200;
  const monthTax = 61840 + invoices.reduce((s, i) => s + i.tax, 0);
  const week = [41200, 38950, 52300, 47800, 39900, 56100];
  const max = Math.max(...week, today) * 1.1;
  const sold = (p: number) => invoices.filter(i => i.isNew !== undefined).reduce((s, i) => s + (i.lines.find(([x]) => x === p)?.[1] ?? 0), 0);

  return (
    <div className="font-plex" style={{ color: C.ink }}>
      <div>
        <div className="text-[28px] font-bold leading-tight sm:text-[32px]">{t.panel}</div>
        <div className="mt-1 text-sm" style={{ color: C.soft }}>{t.sample}</div>
      </div>

      <AnimatePresence>
        {last && fresh && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 }}
            className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-white" style={{ background: C.stamp }} role="status">
            <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            <span className="text-[15px] font-semibold">{t.toast(last.encf, rd(last.total))}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {([[t.kSales, rd(today)], [t.kItbis, rd(monthTax)], [t.kCount, String(212 + invoices.length)], [t.kCredit, rd(credit)]] as [string, string][]).map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-3.5">
            <div className="text-xs leading-tight" style={{ color: C.soft }}>{k}</div>
            <motion.div key={v} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-1 break-words font-plexmono text-[16px] font-semibold leading-tight sm:text-[18px]">{v}</motion.div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 text-[17px] font-bold">{t.week}</div>
            <div className="flex h-40 items-end gap-2">
              {[...week, today].map((v, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <motion.div className="w-full rounded-t-md" style={{ background: i === 6 ? C.teal : C.tealSoft }} initial={false} animate={{ height: `${(v / max) * 100}%` }} transition={{ type: "spring", stiffness: 80, damping: 16 }} />
                  <span className="text-[11px]" style={{ color: i === 6 ? C.ink : C.soft }}>{cap(fmtDay(l, dayDate(base, i - 6), { weekday: "short" })).replace(".", "")}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 text-[17px] font-bold">{t.recent}</div>
            <ul className="space-y-1.5">
              {invoices.map(i => (
                <motion.li key={i.encf} layout initial={i.isNew ? { opacity: 0, x: 14 } : false} animate={{ opacity: 1, x: 0 }}
                  className={`rounded-xl px-3 py-2.5 ${i.isNew ? "bb-new" : ""}`} style={{ background: i.isNew ? C.tealSoft : C.paper }}>
                  <div className="flex items-baseline justify-between gap-3 font-plexmono text-[13px] font-semibold"><span>{i.encf}</span><span>{rd(i.total)}</span></div>
                  <div className="mt-0.5 flex items-center justify-between gap-3">
                    <span className="truncate text-sm" style={{ color: C.soft }}>{CUSTOMERS[i.customer].name[l]}, {t.methods[i.method].toLowerCase()}</span>
                    <span className="flex-none rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: "#E3F4E7", color: C.stamp }}>{t.accepted}</span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 text-[17px] font-bold">{t.reports}</div>
            <ul className="space-y-2.5 text-sm">
              {[t.r607, t.r606].map(r => (
                <li key={r} className="flex items-center justify-between gap-3">
                  <span><b className="block">{r}</b><span style={{ color: C.stamp }}>✓ {t.ready}</span></span>
                  <button disabled title="Demo" className="flex-none rounded-lg border-2 px-3 py-1.5 text-xs font-semibold opacity-70" style={{ borderColor: C.line }}>{t.download}</button>
                </li>
              ))}
              <li className="flex items-center justify-between gap-3 border-t pt-2.5" style={{ borderColor: C.line }}><span>{t.rIt1}</span><b className="font-plexmono">{rd(monthTax)}</b></li>
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="mb-3 text-[17px] font-bold">{t.stock}</div>
            <ul className="space-y-2 text-sm">
              {[0, 2, 1].map(p => {
                const left = PRODUCTS[p].stock - sold(p);
                const low = left <= 12;
                return (
                  <li key={p} className="flex items-center justify-between gap-3">
                    <span className="truncate">{PRODUCTS[p][l]}</span>
                    <span className="flex flex-none items-center gap-2">
                      <motion.b key={left} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="font-plexmono">{t.units(left, t.unit[p])}</motion.b>
                      {low && <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: "#FBF0DC", color: C.amber }}>{t.low}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- La página ---------- */

const THEME = { bg: C.paper, ink: C.ink, soft: C.soft, line: C.line, frame: C.ink, cta: C.teal, dot: C.stamp, body: "font-plex", heading: "font-plex font-bold tracking-tight" };

const withTotals = (i: Omit<Invoice, "subtotal" | "tax" | "total" | "code">, code: string): Invoice => ({ ...i, ...totals(i.lines), code });

export default function InvoiceDemo() {
  const l = useLang();
  const t = T[l];
  const { view, setView, stage, seeOwner } = useDemoView();
  const { base, now } = useRdClock();
  const [invoices, setInvoices] = useState<Invoice[]>(() => BASE_INVOICES.map((i, k) => withTotals(i, ["K7Q2PX", "M3D9TA", "B5R1ZW"][k])));
  const [last, setLast] = useState<Invoice | null>(null);
  const [fresh, setFresh] = useState(false);
  const seq = useRef({ E31: 58, E32: 146 });

  const nextEncf = (type: "E31" | "E32") => `${type}${String(seq.current[type]).padStart(10, "0")}`;
  const onIssued = (inv: Omit<Invoice, "encf" | "at" | "code">) => {
    const type = CUSTOMERS[inv.customer].type;
    const encf = nextEncf(type);
    seq.current[type]++;
    const code = Math.abs(Math.round(inv.total * 7919)).toString(36).toUpperCase().slice(-6).padStart(6, "X");
    const full: Invoice = { ...inv, encf, at: Math.max(now, 12 * 60), code, isNew: true };
    setInvoices(list => [full, ...list.map(x => ({ ...x, isNew: x.isNew === undefined ? undefined : false }))]);
    setLast(full);
    setFresh(true); setTimeout(() => setFresh(false), 9000);
  };
  const reset = () => { setLast(null); setFresh(false); setView("client"); };

  return (
    <DemoShell id="demo-facturacion" t={t} theme={THEME} view={view} setView={setView} stage={stage} alert={fresh}
      client={<Register l={l} onIssued={onIssued} onSeeOwner={seeOwner} base={base} last={last} reset={reset} nextEncf={nextEncf} />}
      owner={<OwnerPanel l={l} invoices={invoices} fresh={fresh} base={base} />}
      ctaTop={<div className="h-3" style={{ background: `repeating-linear-gradient(90deg, ${C.teal} 0 10px, transparent 10px 16px)` }} aria-hidden="true" />} />
  );
}
