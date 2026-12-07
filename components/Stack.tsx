"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { SectionHead } from "./ui";

export default function Stack() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setP(v => (v >= 130 ? 0 : v + 1)), 40);
    return () => clearInterval(id);
  }, [inView]);
  const phase = p < 50 ? 0 : p < 100 ? 1 : 2;

  return (
    <section className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.stack.title} sub={t.stack.sub} />
        <dl className="grid border-t border-line sm:grid-cols-3">
          {t.stack.items.map(([name, desc]) => (
            <div key={name} className="border-b border-line py-7 sm:border-b-0 sm:pr-8">
              <dt className="font-display text-3xl font-bold text-ink">{name}</dt>
              <dd className="mt-2 leading-relaxed text-ink-soft">{desc}</dd>
            </div>
          ))}
        </dl>
        <div ref={ref} className="mt-12 rounded-[22px] bg-ink p-5 text-white sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-xl font-bold">{t.stack.deploy[phase]}</span>
            <span className="text-sm text-sky-200">williamsdevs.vercel.app</span>
          </div>
          <div className="mt-4 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="h-4 transition-colors duration-200 sm:h-5" style={{ background: i / 24 < Math.min(1, p / 100) ? (phase === 2 ? "#22c55e" : "#38bdf8") : "rgb(255 255 255 / .1)" }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
