"use client";
import { motion } from "framer-motion";
import { useI18n } from "./I18n";
import { SectionHead } from "./ui";

export default function Process() {
  const { t } = useI18n();
  return (
    <section className="relative bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.process.title} />
        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          <motion.span aria-hidden="true" className="absolute left-0 right-0 top-[30px] hidden h-1 origin-left bg-bit md:block"
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: "easeInOut" }} />
          {t.process.steps.map(([title, desc], i) => (
            <li key={title} className="relative">
              <span className="relative z-10 grid h-16 w-16 place-items-center bg-brand font-display text-3xl font-extrabold text-white shadow-[4px_4px_0_var(--color-ink)]">{i + 1}</span>
              <h3 className="mt-6 font-display text-2xl font-bold text-ink">{title}</h3>
              <p className="mt-2 max-w-[260px] leading-relaxed text-ink-soft">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
