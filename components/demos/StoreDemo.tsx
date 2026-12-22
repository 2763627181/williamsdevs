"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { StoreCfg } from "@/lib/demos12";
import { Glyph } from "./glyphs";
import { DemoShell, fmtMoney, fmtTime, useDemoView, useLang, useRdClock, WaChat, type L } from "./kit";

/**
 * Demo de tienda (ferretería, ropa, colmado, súper, farmacia, perfumería, repuestos, distribuidora, celulares):
 * en el celular se arma un pedido y en el panel le llega al dueño al instante. Todo pasa en el navegador.
 */

const UI = {
  es: {
    bar: "Demo hecha por WilliamsDevs", wantShort: "Lo quiero", tabClient: "Tu cliente", tabOwner: "Tú, el dueño", seeClient: "Lo que ve tu cliente", seeYou: "Lo que ves tú",
    tabSeller: "Tu vendedor", seeSeller: "Lo que ve tu vendedor",
    all: "Todo", search: "Buscar productos", add: "Agregar", order: "Ver pedido", items: (k: number) => `${k} ${k === 1 ? "producto" : "productos"}`,
    q1: "Tu pedido", how: "¿Cómo lo quieres?", free: "Gratis", data: "Tus datos", name: "Nombre", phone: "WhatsApp", addr: "Dirección", pay: "Forma de pago",
    sub: "Subtotal", fee: "Envío", total: "Total", send: "Enviar pedido", back: "Atrás", demo: "Es una demo: no se cobra ni se envía nada.",
    recipe: "Subir foto de la receta", recipeOk: "Receta adjuntada", buyer: "Cliente", done: "¡Pedido recibido!", num: "Pedido", eta: "Llega",
    seeOwner: (n: string) => `Ver cómo le llegó a ${n}`, again: "Hacer otro pedido",
    wa: (n: string, k: string, eta: string, total: string) => `¡Hola, ${n}! Recibimos tu pedido ${k} por ${total}. Te llega ${eta}. Te escribimos por aquí cuando salga.`,
    panel: (n: string) => `Panel de ${n}`, sample: "Datos de ejemplo", kSales: "Ventas de hoy", kOrders: "Pedidos hoy", kAvg: "Ticket promedio", kPending: "Por despachar",
    orders: "Pedidos", fresh: "Nuevo", low: "Inventario bajo", top: "Lo más vendido", toast: (n: string, t: string) => `Pedido nuevo de ${n} por ${t}`,
    steps: ["Nuevo", "Preparando", "En camino"], b2bNote: "Pedido tomado en la ruta",
    ctaTitle: (k: string) => `¿Quieres esto para tu ${k.toLowerCase()}?`, ctaSub: "Joshua te prepara una demo con tus productos, tus precios y tu nombre.", ctaBtn: "Escríbele a Joshua", home: "Ver WilliamsDevs",
    waText: (k: string) => `Hola Joshua, vi la demo de ${k.toLowerCase()} y quiero algo así para mi negocio.`,
  },
  en: {
    bar: "Demo made by WilliamsDevs", wantShort: "I want this", tabClient: "Your customer", tabOwner: "You, the owner", seeClient: "What your customer sees", seeYou: "What you see",
    tabSeller: "Your sales rep", seeSeller: "What your rep sees",
    all: "All", search: "Search products", add: "Add", order: "View order", items: (k: number) => `${k} ${k === 1 ? "item" : "items"}`,
    q1: "Your order", how: "How do you want it?", free: "Free", data: "Your details", name: "Name", phone: "WhatsApp", addr: "Address", pay: "Payment",
    sub: "Subtotal", fee: "Delivery", total: "Total", send: "Send order", back: "Back", demo: "This is a demo: nothing is charged or sent.",
    recipe: "Upload prescription photo", recipeOk: "Prescription attached", buyer: "Customer", done: "Order received!", num: "Order", eta: "Arrives",
    seeOwner: (n: string) => `See how ${n} got it`, again: "Place another order",
    wa: (n: string, k: string, eta: string, total: string) => `Hi ${n}! We got your order ${k} for ${total}. It arrives ${eta}. We'll message you here when it leaves.`,
    panel: (n: string) => `${n} dashboard`, sample: "Sample data", kSales: "Sales today", kOrders: "Orders today", kAvg: "Average ticket", kPending: "To dispatch",
    orders: "Orders", fresh: "New", low: "Low stock", top: "Best sellers", toast: (n: string, t: string) => `New order from ${n} for ${t}`,
    steps: ["New", "Preparing", "On the way"], b2bNote: "Order taken on the route",
    ctaTitle: (k: string) => `Want this for your ${k.toLowerCase()}?`, ctaSub: "Joshua builds you a demo with your products, prices and name.", ctaBtn: "Message Joshua", home: "See WilliamsDevs",
    waText: (k: string) => `Hi Joshua, I saw the ${k.toLowerCase()} demo and I want something like it for my business.`,
  },
};

export default function StoreDemo({ cfg }: { cfg: StoreCfg }) {
  const l: L = useLang(); const u = UI[l]; const C = cfg.look;
  const { view, setView, stage, seeOwner } = useDemoView();
  const { now } = useRdClock();
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState<string | null>(null);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [ship, setShip] = useState(true);
  const [pay, setPay] = useState(0);
  const [recipe, setRecipe] = useState(false);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [addr, setAddr] = useState(cfg.customer.address);
  const [sent, setSent] = useState<null | { num: string; total: number; who: string; at: number }>(null);
  const [stat, setStat] = useState(0);

  const lines = cfg.products.map((p, idx) => ({ ...p, idx, q: qty[idx] ?? 0 })).filter(x => x.q > 0);
  const count = lines.reduce((s, x) => s + x.q, 0);
  const subtotal = lines.reduce((s, x) => s + x.q * x.p, 0);
  const fee = ship ? cfg.delivery.fee : 0;
  const total = subtotal + fee;
  const shown = cfg.products.map((p, idx) => ({ ...p, idx })).filter(p => !cat || p.c === cat);
  const add = (i: number, d: number) => setQty(q => ({ ...q, [i]: Math.max(0, (q[i] ?? 0) + d) }));
  const who = cfg.b2b ? cfg.b2b.buyer : (name.trim() || cfg.customer.name);
  const send = () => { setSent({ num: `#${1042 + Math.floor(Math.random() * 40)}`, total, who, at: now }); setStat(0); setStep(2); };
  const reset = () => { setQty({}); setStep(0); setName(""); setPhone(""); setRecipe(false); };
  const money = (n: number) => fmtMoney(l, l === "en" ? Math.round(n / 50) : n);
  const dark = isDark(C.bg);
  const needsRecipe = cfg.note && lines.some(x => x.tag === "Con receta" || x.tag === "Prescription");

  const client = (
    <div className={`flex h-full flex-col ${C.body}`} style={{ background: dark ? C.bg : "#fff", color: C.ink }}>
      {/* Cabecera del negocio */}
      <div className="relative flex-none overflow-hidden px-5 pb-5 pt-6" style={{ background: C.brand, color: C.brandInk }}>
        <div className={`text-[30px] leading-[1] ${C.head}`}>{cfg.name}</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm opacity-80">
          <span>{cfg.place}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />{cfg.hours}</span>
        </div>
        <div className="absolute -right-6 -top-6 opacity-15" aria-hidden="true"><Glyph k={cfg.products[0].i} className="h-28 w-28" stroke={1.4} /></div>
      </div>
      {cfg.b2b && (
        <div className="flex-none border-b px-5 py-2.5 text-[13px]" style={{ borderColor: C.line, background: C.tile }}>
          <b>{u.buyer}: {cfg.b2b.buyer}</b><span className="block opacity-75">{cfg.b2b.terms}</span>
        </div>
      )}

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="cat" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }} className="px-5 pb-28 pt-4">
              <div className="flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-sm" style={{ borderColor: C.line, color: C.soft }}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>{u.search}
              </div>
              <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
                {[null, ...cfg.cats].map(c => (
                  <button key={c ?? "all"} onClick={() => setCat(c)} className="flex-none rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition"
                    style={cat === c ? { background: C.ink, color: dark ? C.bg : "#fff", borderColor: C.ink } : { borderColor: C.line }}>{c ?? u.all}</button>
                ))}
              </div>
              <ul className="mt-3 space-y-2">
                {shown.map(p => {
                  const q = qty[p.idx] ?? 0;
                  return (
                    <li key={p.idx} className="flex items-center gap-3 rounded-2xl border p-2.5" style={{ borderColor: q ? C.brand : C.line }}>
                      <span className="grid h-12 w-12 flex-none place-items-center rounded-xl" style={{ background: C.tile, color: C.ink }}><Glyph k={p.i} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{p.n}</span>
                        <span className="flex items-center gap-1.5 text-xs" style={{ color: C.soft }}>
                          {p.u}{p.tag && <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: C.accent, color: isDark(C.accent) ? "#fff" : "#111" }}>{p.tag}</span>}
                        </span>
                        <span className="text-[15px] font-bold">{money(p.p)}</span>
                      </span>
                      {q === 0 ? (
                        <button onClick={() => add(p.idx, 1)} aria-label={`+ ${p.n}`} className="grid h-10 w-10 flex-none place-items-center rounded-xl text-xl font-bold" style={{ background: C.brand, color: C.brandInk }}>+</button>
                      ) : (
                        <span className="flex flex-none items-center gap-1 rounded-xl" style={{ background: C.tile }}>
                          <button onClick={() => add(p.idx, -1)} aria-label={`- ${p.n}`} className="grid h-10 w-9 place-items-center text-xl font-bold">−</button>
                          <motion.b key={q} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="w-5 text-center">{q}</motion.b>
                          <button onClick={() => add(p.idx, 1)} aria-label={`+ ${p.n}`} className="grid h-10 w-9 place-items-center text-xl font-bold">+</button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="cart" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }} className="px-5 pb-8 pt-4">
              <button onClick={() => setStep(0)} className="text-sm font-semibold" style={{ color: C.soft }}>‹ {u.back}</button>
              <h3 className={`mt-1 text-[26px] leading-none ${C.head}`}>{u.q1}</h3>
              <ul className="mt-3 divide-y rounded-2xl border px-3" style={{ borderColor: C.line }}>
                {lines.map(x => (
                  <li key={x.idx} className="flex items-center justify-between gap-3 py-2.5 text-[14px]" style={{ borderColor: C.line }}>
                    <span className="min-w-0 truncate"><b>{x.q} ×</b> {x.n}</span><b className="flex-none">{money(x.q * x.p)}</b>
                  </li>
                ))}
              </ul>
              <div className="mt-4 text-sm font-bold">{u.how}</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[true, false].map(s => (
                  <button key={String(s)} onClick={() => setShip(s)} className="rounded-2xl border-2 p-3 text-left text-[13px] leading-snug"
                    style={{ borderColor: ship === s ? C.brand : C.line, background: ship === s ? C.tile : "transparent" }}>
                    <b className="block">{s ? cfg.delivery.label : cfg.pickup}</b>
                    <span style={{ color: C.soft }}>{s ? (cfg.delivery.fee ? money(cfg.delivery.fee) : u.free) : u.free}</span>
                  </button>
                ))}
              </div>
              {needsRecipe && (
                <button onClick={() => setRecipe(r => !r)} className="mt-3 flex w-full items-center gap-2 rounded-2xl border-2 border-dashed p-3 text-left text-[13px] font-semibold"
                  style={{ borderColor: recipe ? "#1f7a4d" : C.brand, color: recipe ? "#1f7a4d" : C.ink }}>
                  <Glyph k="pill" className="h-5 w-5" />{recipe ? u.recipeOk : u.recipe}
                </button>
              )}
              {!cfg.b2b && <>
                <div className="mt-4 text-sm font-bold">{u.data}</div>
                <div className="mt-2 space-y-2">
                  <input id="st-name" value={name} onChange={e => setName(e.target.value)} placeholder={`${u.name} (${cfg.customer.name})`} className="w-full rounded-xl border px-3.5 py-3 text-[16px] outline-none" style={{ borderColor: C.line, background: "transparent" }} />
                  <input id="st-phone" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" placeholder={`${u.phone} (${cfg.customer.phone})`} className="w-full rounded-xl border px-3.5 py-3 text-[16px] outline-none" style={{ borderColor: C.line, background: "transparent" }} />
                  {ship && <input id="st-addr" value={addr} onChange={e => setAddr(e.target.value)} placeholder={u.addr} className="w-full rounded-xl border px-3.5 py-3 text-[16px] outline-none" style={{ borderColor: C.line, background: "transparent" }} />}
                </div>
              </>}
              <div className="mt-4 text-sm font-bold">{u.pay}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {cfg.pay.map((p, i) => (
                  <button key={p} onClick={() => setPay(i)} className="rounded-full border px-3.5 py-2 text-[13px] font-semibold"
                    style={pay === i ? { background: C.ink, color: dark ? C.bg : "#fff", borderColor: C.ink } : { borderColor: C.line }}>{p}</button>
                ))}
              </div>
              <dl className="mt-4 space-y-1 text-[14px]">
                <div className="flex justify-between"><dt style={{ color: C.soft }}>{u.sub}</dt><dd>{money(subtotal)}</dd></div>
                <div className="flex justify-between"><dt style={{ color: C.soft }}>{u.fee}</dt><dd>{fee ? money(fee) : u.free}</dd></div>
                <div className="flex justify-between text-[17px] font-bold"><dt>{u.total}</dt><dd>{money(total)}</dd></div>
              </dl>
              <button onClick={send} className="mt-4 w-full rounded-2xl py-4 text-[16px] font-bold" style={{ background: C.brand, color: C.brandInk }}>{u.send}</button>
              <p className="mt-2 text-center text-xs" style={{ color: C.soft }}>{u.demo}</p>
            </motion.div>
          )}

          {step === 2 && sent && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }} className="px-5 pb-8 pt-6">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="grid h-16 w-16 place-items-center rounded-full" style={{ background: C.brand, color: C.brandInk }}>
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </motion.div>
              <h3 className={`mt-4 text-[28px] leading-none ${C.head}`}>{u.done}</h3>
              <div className="mt-3 rounded-2xl border p-3.5 text-[14px]" style={{ borderColor: C.line }}>
                <div className="flex justify-between"><span style={{ color: C.soft }}>{u.num}</span><b>{sent.num}</b></div>
                <div className="flex justify-between"><span style={{ color: C.soft }}>{u.total}</span><b>{money(sent.total)}</b></div>
                <div className="flex justify-between gap-3"><span style={{ color: C.soft }}>{u.eta}</span><b className="text-right">{ship ? cfg.delivery.eta : cfg.pickup}</b></div>
              </div>
              <div className="mt-4">
                <WaChat from={cfg.name} initial={cfg.name[0]} color={C.brand} time={fmtTime(l, sent.at)}>
                  {u.wa(cfg.b2b ? cfg.b2b.buyer : (name.trim() || cfg.customer.name), sent.num, ship ? cfg.delivery.eta : cfg.pickup.toLowerCase(), money(sent.total))}
                </WaChat>
              </div>
              <button onClick={seeOwner} className="mt-4 w-full rounded-2xl py-3.5 text-[15px] font-bold" style={{ background: C.ink, color: dark ? C.bg : "#fff" }}>{u.seeOwner(cfg.name)}</button>
              <button onClick={reset} className="mt-2 w-full py-2 text-sm font-semibold" style={{ color: C.soft }}>{u.again}</button>
            </motion.div>
          )}
        </AnimatePresence>

        {step === 0 && count > 0 && (
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} className="sticky bottom-0 px-4 pb-4">
            <button onClick={() => setStep(1)} className="flex w-full items-center justify-between rounded-2xl px-5 py-4 text-[16px] font-bold shadow-lg" style={{ background: C.brand, color: C.brandInk }}>
              <span>{u.order} · {u.items(count)}</span><span>{money(subtotal)}</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );

  const base = cfg.owner;
  const orders = base.orders;
  const sales = base.sales + (sent?.total ?? 0);
  const n = base.count + (sent ? 1 : 0);
  const owner = (
    <div className={C.body} style={{ color: C.ink }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className={`text-[30px] leading-none sm:text-[38px] ${C.head}`}>{u.panel(cfg.name)}</div>
          <div className="mt-1 text-sm" style={{ color: C.soft }}>{u.sample}</div>
        </div>
      </div>
      <AnimatePresence>
        {sent && (
          <motion.div key={sent.num} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold"
            style={{ background: C.brand, color: C.brandInk }}>
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" /><span className="relative h-2.5 w-2.5 rounded-full bg-white" /></span>
            {u.toast(sent.who, money(sent.total))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {[[u.kSales, money(sales)], [u.kOrders, String(n)], [u.kAvg, money(Math.round(sales / n))], [u.kPending, String(2 + (sent && stat < 2 ? 1 : 0))]].map(([k, v]) => (
          <div key={k} className="rounded-2xl p-3.5" style={{ background: dark ? C.tile : "#fff" }}>
            <div className="text-xs" style={{ color: C.soft }}>{k}</div>
            <motion.div key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="mt-1 text-[24px] font-bold leading-none">{v}</motion.div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl p-4" style={{ background: dark ? C.tile : "#fff" }}>
          <div className={`mb-3 text-[22px] leading-none ${C.head}`}>{u.orders}</div>
          <ul className="space-y-2">
            {sent && (
              <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="rounded-xl border-2 p-3" style={{ borderColor: C.brand }}>
                <div className="flex items-center justify-between gap-3 text-[14px]">
                  <span className="min-w-0"><b className="block truncate">{sent.who}</b><span className="text-xs" style={{ color: C.soft }}>{fmtTime(l, sent.at)} · {sent.num}{cfg.b2b ? ` · ${u.b2bNote}` : ""}</span></span>
                  <b className="flex-none">{money(sent.total)}</b>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {u.steps.map((s, i) => (
                    <button key={s} onClick={() => setStat(i)} className="rounded-lg py-1.5 text-[12px] font-bold"
                      style={i <= stat ? { background: C.brand, color: C.brandInk } : { background: dark ? C.bg : C.tile, color: C.soft }}>{s}</button>
                  ))}
                </div>
              </motion.li>
            )}
            {orders.map(([t, w, a, s]) => (
              <li key={w} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[14px]" style={{ background: dark ? C.bg : C.tile }}>
                <span className="min-w-0"><b className="block truncate">{w}</b><span className="text-xs" style={{ color: C.soft }}>{t}</span></span>
                <span className="flex-none text-right"><b className="block">{money(a)}</b><span className="text-xs" style={{ color: C.soft }}>{s}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl p-4" style={{ background: dark ? C.tile : "#fff" }}>
            <div className={`mb-3 text-[22px] leading-none ${C.head}`}>{u.low}</div>
            <ul className="space-y-2 text-[14px]">
              {base.low.map(([p, q]) => (
                <li key={p} className="flex items-center justify-between gap-2"><span className="min-w-0 truncate">{p}</span>
                  <span className="flex-none rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: "#FDE8E4", color: "#B42318" }}>{q}</span></li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl p-4" style={{ background: dark ? C.tile : "#fff" }}>
            <div className={`mb-3 text-[22px] leading-none ${C.head}`}>{u.top}</div>
            <ul className="space-y-2.5 text-[13px]">
              {base.top.map(([p, v]) => (
                <li key={p}><div className="flex justify-between"><span className="truncate">{p}</span></div>
                  <div className="mt-1 h-2 rounded-full" style={{ background: dark ? C.bg : C.tile }}>
                    <motion.div initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="h-2 rounded-full" style={{ background: C.brand }} />
                  </div></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const kind = l === "es" ? cfg.kind_es : cfg.kind_en;
  return (
    <DemoShell id={`demo-${cfg.slug}`} theme={{
      bg: dark ? C.bg : C.bg, ink: C.ink, soft: C.soft, line: C.line, frame: dark ? "#000" : C.ink, cta: C.brand, ctaInk: C.brandInk, dot: C.accent, body: C.body, heading: C.head, tab: dark ? "#111" : undefined,
      titleSize: C.upper ? "text-[38px] sm:text-[56px]" : undefined, ctaSize: C.upper ? "text-[30px] sm:text-[40px]" : undefined,
    }} view={view} setView={setView} stage={stage} alert={!!sent}
      t={{
        bar: u.bar, want: l === "es" ? cfg.want : `I want this for my ${cfg.kind_en.toLowerCase()}`, wantShort: u.wantShort,
        title: cfg.title[l === "es" ? 0 : 1], sub: cfg.sub[l === "es" ? 0 : 1], subMobile: cfg.sub[l === "es" ? 0 : 1],
        tabClient: cfg.b2b ? u.tabSeller : u.tabClient, tabOwner: u.tabOwner, seeClient: cfg.b2b ? u.seeSeller : u.seeClient, seeYou: u.seeYou,
        ctaTitle: u.ctaTitle(kind), ctaSub: u.ctaSub, ctaBtn: u.ctaBtn, home: u.home, waText: u.waText(kind),
      }}
      client={client} owner={owner} />
  );
}

export function isDark(hex: string) {
  const h = hex.replace("#", ""); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 110;
}
