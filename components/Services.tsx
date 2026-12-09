"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useI18n } from "./I18n";
import { SectionHead } from "./ui";
import { ServiceDemo, Chevrons } from "./ServiceDemo";

export default function Services() {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const items = t.services.items;

  return (
    <section id="servicios" className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.services.title} sub={t.services.sub} />
        <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <ul className="border-t border-line">
            {items.map(([k, title, desc], i) => {
              const on = active === i;
              return (
                <li key={k} className="border-b border-line">
                  <button onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-expanded={on}
                    className="group flex w-full items-center justify-between gap-4 py-6 text-left sm:py-7">
                    <span className={`font-display text-3xl font-bold tracking-tight transition-colors sm:text-5xl ${on ? "text-brand" : "text-ink"}`}>{title}</span>
                    <Chevrons on={on} />
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <p className="max-w-xl pb-6 text-lg leading-relaxed text-ink-soft">{desc}</p>
                        <div className="pb-10 pt-4 lg:hidden"><ServiceDemo kind={k} compact /></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          <div className="relative hidden lg:block">
            <div className="sticky top-24 grid min-h-[680px] place-items-center overflow-hidden rounded-[28px] bg-paper px-10 py-12">
              <AnimatePresence mode="wait">
                <motion.div key={active} className="w-full max-w-[380px]" initial={{ opacity: 0, y: 16, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                  <ServiceDemo kind={items[active][0]} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
