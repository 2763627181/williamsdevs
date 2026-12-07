"use client";
import { useInView } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { Icon } from "./ui";

type Id = "trigger" | "agent" | "model" | "memory" | "tools" | "check" | "owner" | "save" | "reply";
type Box = { x: number; y: number; w: number; h: number; shape: "square" | "wide" | "circle" | "trigger" };
type Layout = { W: number; H: number; nodes: Record<Id, Box>; vertical: boolean };

const sq = (cx: number, cy: number, s = 92, shape: Box["shape"] = "square"): Box => ({ x: cx - s / 2, y: cy - s / 2, w: s, h: s, shape });
const circ = (cx: number, cy: number, s = 58): Box => ({ x: cx - s / 2, y: cy - s / 2, w: s, h: s, shape: "circle" });

const DESK: Layout = {
  W: 1120, H: 450, vertical: false,
  nodes: {
    trigger: sq(80, 160, 92, "trigger"),
    agent: { x: 220, y: 114, w: 250, h: 92, shape: "wide" },
    model: circ(255, 350), memory: circ(345, 350), tools: circ(435, 350),
    check: sq(610, 160),
    owner: sq(810, 80), save: sq(1020, 80),
    reply: sq(810, 300),
  },
};
const MOB: Layout = {
  W: 360, H: 880, vertical: true,
  nodes: {
    trigger: sq(90, 60, 80, "trigger"),
    agent: { x: 20, y: 190, w: 185, h: 80, shape: "wide" },
    model: circ(305, 140, 50), memory: circ(305, 230, 50), tools: circ(305, 320, 50),
    check: sq(90, 440, 80),
    owner: sq(90, 620, 80), save: sq(90, 790, 80),
    reply: sq(290, 620, 80),
  },
};

const meta: Record<Id, { icon: string; color: string }> = {
  trigger: { icon: "wa", color: "#16a34a" }, agent: { icon: "bot", color: "#0b1b3a" },
  model: { icon: "brain", color: "#7c3aed" }, memory: { icon: "db", color: "#0891b2" }, tools: { icon: "wrench", color: "#ea580c" },
  check: { icon: "split", color: "#059669" }, owner: { icon: "bell", color: "#d97706" }, save: { icon: "db", color: "#1d4ed8" }, reply: { icon: "send", color: "#16a34a" },
};

const MAIN: [Id, Id, "true" | "false" | null][] = [["trigger", "agent", null], ["agent", "check", null], ["check", "owner", "true"], ["owner", "save", null], ["check", "reply", "false"]];
const SUBS: Id[] = ["model", "memory", "tools"];

type St = "idle" | "run" | "ok" | "skip";

export default function Workflow() {
  const { t, lang } = useI18n();
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [st, setSt] = useState<Partial<Record<Id, St>>>({});
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);
  const [elapsed, setElapsed] = useState<string | null>(null);
  const inView = useInView(wrap, { once: true, margin: "-120px" });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  const L = width && width < 700 ? MOB : DESK;
  const scale = width ? Math.min(width / L.W, L.vertical ? 1.25 : 1) : 1;

  const bigSale = round % 2 === 0;
  const sample = bigSale
    ? (lang === "es" ? "Quiero 50 unidades para mi empresa" : "I need 50 units for my company")
    : (lang === "es" ? "¿Cuánto cuesta el corte?" : "How much is a haircut?");

  const [last, setLast] = useState("");
  const run = useCallback(() => {
    timers.current.forEach(clearTimeout); timers.current = [];
    setLast(sample);
    setBusy(true); setElapsed(null); setSt({});
    const path: Id[][] = bigSale ? [["trigger"], ["agent", "model", "memory", "tools"], ["check"], ["owner"], ["save"]] : [["trigger"], ["agent", "model", "memory", "tools"], ["check"], ["reply"]];
    const skipped: Id[] = bigSale ? ["reply"] : ["owner", "save"];
    let tm = 150;
    path.forEach((group, i) => {
      const dur = group.length > 1 ? 1300 : 700;
      timers.current.push(setTimeout(() => setSt(s => ({ ...s, ...Object.fromEntries(group.map(g => [g, "run"])) })), tm));
      tm += dur;
      timers.current.push(setTimeout(() => {
        setSt(s => ({ ...s, ...Object.fromEntries(group.map(g => [g, "ok"])), ...(i === 2 ? Object.fromEntries(skipped.map(g => [g, "skip"])) : {}) }));
      }, tm));
      tm += 120;
    });
    timers.current.push(setTimeout(() => { setBusy(false); setElapsed(bigSale ? "2.4 s" : "1.9 s"); setRound(r => r + 1); }, tm));
  }, [bigSale, sample]);

  useEffect(() => { if (inView) run(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [inView]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const n = L.nodes;
  const out = (id: Id, port: "true" | "false" | null) => {
    const b = n[id];
    if (L.vertical) {
      if (port === "true") return { x: b.x + b.w * 0.3, y: b.y + b.h };
      if (port === "false") return { x: b.x + b.w * 0.7, y: b.y + b.h };
      return { x: b.x + b.w / 2, y: b.y + b.h };
    }
    if (port === "true") return { x: b.x + b.w, y: b.y + b.h * 0.3 };
    if (port === "false") return { x: b.x + b.w, y: b.y + b.h * 0.7 };
    return { x: b.x + b.w, y: b.y + b.h / 2 };
  };
  const inp = (id: Id) => { const b = n[id]; return L.vertical ? { x: b.x + b.w / 2, y: b.y } : { x: b.x, y: b.y + b.h / 2 }; };
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }, vertical: boolean) => {
    if (vertical) { const d = Math.max(40, (b.y - a.y) / 2); return `M${a.x},${a.y} C${a.x},${a.y + d} ${b.x},${b.y - d} ${b.x},${b.y}`; }
    const d = Math.max(40, (b.x - a.x) / 2); return `M${a.x},${a.y} C${a.x + d},${a.y} ${b.x - d},${b.y} ${b.x},${b.y}`;
  };

  return (
    <section id="automatizaciones" className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="h-display text-[2.4rem] text-ink sm:text-6xl">{t.flow.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{t.flow.sub}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_30px_70px_-40px_rgb(11_27_58/.35)]">
          {/* editor toolbar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
            <span className="font-display text-base font-bold text-ink">{lang === "es" ? "Atender WhatsApp" : "Handle WhatsApp"}</span>
            <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <span className="relative h-3.5 w-6 rounded-full bg-emerald-500"><span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-white" /></span>
              {lang === "es" ? "Activo" : "Active"}
            </span>
            <button onClick={run} disabled={busy} className="btn btn-primary ml-auto h-10 px-4 text-sm disabled:opacity-70">
              <Icon name="play" className="h-4 w-4" />{busy ? t.flow.running : t.flow.run}
            </button>
          </div>

          <div className="flex items-center gap-3 border-b border-line bg-paper px-4 py-2.5 sm:px-5">
            <span className="flex-none text-[12px] font-semibold text-emerald-700">{lang === "es" ? "Mensaje de prueba" : "Test message"}</span>
            <span key={busy || !elapsed ? sample : last} className="word-in min-w-0 truncate rounded-xl rounded-tl-sm border border-line bg-white px-3 py-1.5 text-[13px] text-ink">{busy || !elapsed ? sample : last}</span>
          </div>

          <div ref={wrap} className="canvas-dots relative" style={{ height: width ? L.H * scale + 64 : 460 }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: L.W, height: L.H, transform: `scale(${scale})`, marginTop: 10 }}>
              <svg width={L.W} height={L.H} className="absolute inset-0 overflow-visible" aria-hidden="true">
                {SUBS.map(s => {
                  const a = L.vertical ? { x: n.agent.x + n.agent.w, y: n.agent.y + n.agent.h / 2 } : { x: n[s].x + n[s].w / 2, y: n.agent.y + n.agent.h };
                  const b = L.vertical ? { x: n[s].x, y: n[s].y + n[s].h / 2 } : { x: n[s].x + n[s].w / 2, y: n[s].y };
                  const on = st[s] === "run";
                  return <path key={s} d={curve(a, b, !L.vertical)} fill="none" stroke={st[s] === "ok" ? "#22c55e" : on ? "#38bdf8" : "#b8c3d4"} strokeWidth={2} strokeDasharray="5 6" className={on ? "edge-flow" : ""} />;
                })}
                {MAIN.map(([a, b, port]) => {
                  const p1 = out(a, port), p2 = inp(b);
                  const live = st[b] === "run";
                  const ok = st[a] === "ok" && (st[b] === "ok" || st[b] === "run");
                  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
                  return (
                    <g key={a + b}>
                      <path d={curve(p1, p2, L.vertical)} fill="none" stroke={ok ? "#22c55e" : "#b8c3d4"} strokeWidth={ok ? 3 : 2.2} style={{ transition: "stroke .3s" }} />
                      {live && <path d={curve(p1, p2, L.vertical)} fill="none" stroke="#38bdf8" strokeWidth={3} className="edge-flow" />}
                      <polygon points={L.vertical ? `${p2.x - 5},${p2.y - 8} ${p2.x + 5},${p2.y - 8} ${p2.x},${p2.y - 1}` : `${p2.x - 8},${p2.y - 5} ${p2.x - 8},${p2.y + 5} ${p2.x - 1},${p2.y}`} fill={ok ? "#22c55e" : "#b8c3d4"} />
                      {ok && st[b] === "ok" && <text x={L.vertical ? mid.x + 8 : mid.x} y={L.vertical ? mid.y + 4 : mid.y - 8} textAnchor={L.vertical ? "start" : "middle"} className="fill-emerald-700 text-[12px] font-semibold">{t.flow.item}</text>}
                      {port && <text x={p1.x + (L.vertical ? (port === "true" ? -10 : 10) : 8)} y={p1.y + (L.vertical ? 16 : port === "true" ? -6 : 16)} textAnchor={L.vertical ? (port === "true" ? "end" : "start") : "start"} className="fill-ink-soft text-[12px] font-semibold">{port === "true" ? t.flow.yes : t.flow.no}</text>}
                    </g>
                  );
                })}
              </svg>

              {(Object.keys(n) as Id[]).map(id => <Node key={id} id={id} box={n[id]} st={st[id] ?? "idle"} label={t.flow.nodes[id]} vertical={L.vertical} />)}
            </div>

            {elapsed && (
              <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-800 sm:bottom-4 sm:left-4" role="status">
                <Icon name="check" className="h-4 w-4" />{lang === "es" ? `Ejecución exitosa en ${elapsed}` : `Succeeded in ${elapsed}`}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Node({ id, box, st, label, vertical }: { id: Id; box: Box; st: St; label: string[]; vertical: boolean }) {
  const m = meta[id];
  const wide = box.shape === "wide";
  const circle = box.shape === "circle";
  const radius = circle ? "9999px" : box.shape === "trigger" ? (vertical ? "40px 40px 12px 12px" : "40px 12px 12px 40px") : "14px";
  const border = st === "ok" ? "#22c55e" : st === "run" ? "#38bdf8" : "#c5cfdd";
  return (
    <div className="absolute" style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: st === "skip" ? 0.45 : 1, transition: "opacity .3s" }}>
      <div className={`relative flex h-full w-full items-center bg-white ${wide ? "gap-3 px-4" : "justify-center"} ${st === "run" ? "node-run" : ""}`}
        style={{ borderRadius: radius, border: `2px solid ${border}`, transition: "border-color .25s", boxShadow: "0 2px 0 rgb(11 27 58 / .04)" }}>
        <span style={{ color: m.color }} className={wide ? "grid h-12 w-12 flex-none place-items-center rounded-xl bg-paper" : ""}>
          <Icon name={m.icon} className={circle ? "h-6 w-6" : wide ? "h-7 w-7" : "h-9 w-9"} />
        </span>
        {wide && <span className="min-w-0"><b className="block truncate font-display text-[17px] text-ink">{label[0]}</b><span className="block truncate text-[12px] text-ink-soft">{label[1]}</span></span>}
        {st === "ok" && <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white shadow"><Icon name="check" className="h-3.5 w-3.5" /></span>}
        {st === "run" && <span className="absolute -right-2 -top-2 h-6 w-6 animate-spin rounded-full border-[3px] border-sky-200 border-t-sky-500 bg-white" />}
        {!circle && <span className={`absolute h-3 w-3 rounded-full border-2 bg-white ${vertical ? "-bottom-[7px] left-1/2 -translate-x-1/2" : "-right-[7px] top-1/2 -translate-y-1/2"}`} style={{ borderColor: border }} />}
      </div>
      {!wide && (vertical && !circle && id !== "reply" ? (
        <div className="absolute left-full top-1/2 ml-3 w-[110px] -translate-y-1/2 text-left">
          <b className="block font-display text-[14px] leading-tight text-ink">{label[0]}</b>
          <span className="block text-[12px] leading-tight text-ink-soft">{label[1]}</span>
        </div>
      ) : (
        <div className={`absolute left-1/2 top-full mt-2 -translate-x-1/2 text-center ${circle ? "w-[110px]" : "w-[150px]"}`}>
          <b className="block font-display text-[14px] leading-tight text-ink">{label[0]}</b>
          {!(vertical && circle) && <span className="block text-[12px] leading-tight text-ink-soft">{label[1]}</span>}
        </div>
      ))}
    </div>
  );
}
