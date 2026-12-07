"use client";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { Icon } from "./ui";

export default function AgentChat() {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState(false);
  const msgs = t.agent.chat;

  useEffect(() => {
    if (!inView) return;
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const next = (n: number) => {
      if (!alive) return;
      if (n > msgs.length) { timers.push(setTimeout(() => { setStep(0); next(1); }, 4500)); return; }
      if (msgs[n - 1][0] === "out") {
        setTyping(true);
        timers.push(setTimeout(() => { setTyping(false); setStep(n); next(n + 1); }, 1300));
      } else timers.push(setTimeout(() => { setStep(n); next(n + 1); }, 900));
    };
    setStep(0); next(1);
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [inView, lang, msgs]);

  return (
    <section id="agentes" className="relative overflow-hidden bg-paper py-24 sm:py-32">
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionTitle title={t.agent.title} sub={t.agent.sub} />
          <ul className="mt-8 space-y-3">
            {t.agent.points.map(p => (
              <li key={p} className="flex items-center gap-4 text-lg font-medium text-ink">
                <span className="grid h-8 w-8 flex-none place-items-center bg-brand text-white"><Icon name="check" className="h-4 w-4" /></span>{p}
              </li>
            ))}
          </ul>
        </div>

        <div ref={ref} className="mx-auto w-full max-w-[360px]">
          <div className="phone">
            <div className="flex items-center gap-3 bg-[#075e54] px-4 pb-3 pt-8 text-white">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-300 text-sm font-bold text-emerald-950">IA</div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{t.agent.business}</div>
                <div className="text-xs text-emerald-100">{typing ? t.agent.typing : t.agent.online}</div>
              </div>
              <div className="text-sm font-bold">3:07 AM</div>
            </div>
            <div className="wa-bg relative flex h-[440px] flex-col justify-end gap-2 overflow-hidden p-3">
              <AnimatePresence>
                {step >= msgs.length && (
                  <motion.div initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 20 }}
                    className="absolute inset-x-3 top-3 z-10 flex items-center gap-3 rounded-2xl bg-ink p-3 text-white shadow-xl">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-amber-400 text-ink"><Icon name="bell" className="h-5 w-5" /></span>
                    <span className="text-sm font-semibold">{t.agent.alert}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              {msgs.slice(0, step).map(([dir, text], i) => (
                <motion.div key={lang + i} layout initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug shadow-sm ${dir === "in" ? "self-start rounded-tl-sm bg-white" : "self-end rounded-tr-sm bg-[#d9fdd3]"}`}>
                  {dir === "out" && <span className="mb-0.5 block text-[11px] font-bold text-emerald-700">{t.agent.agent}</span>}
                  {text}
                </motion.div>
              ))}
              {typing && (
                <motion.div layout className="flex gap-1 self-end rounded-2xl bg-[#d9fdd3] px-4 py-3">
                  {[0, 1, 2].map(k => <span key={k} className="typing-dot h-2 w-2 rounded-full bg-emerald-600" style={{ animationDelay: `${k * 0.15}s` }} />)}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <h2 className="h-display text-[2.4rem] text-ink sm:text-6xl">{title}</h2>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">{sub}</p>
    </>
  );
}
