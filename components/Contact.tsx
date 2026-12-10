"use client";
import { track } from "@vercel/analytics";
import { gEvent } from "@/lib/gtag";
import { useState, type FormEvent } from "react";
import { useI18n } from "./I18n";
import { Icon } from "./ui";
import Bit from "./Bit";
import { WHATSAPP, WHATSAPP_LABEL } from "@/lib/dict";

export default function Contact() {
  const { t, lang } = useI18n();
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, lang }) });
      if (!r.ok) throw new Error();
      setState("ok"); form.reset();
      track("Formulario enviado"); gEvent("generate_lead", { method: "formulario" });
    } catch { setState("err"); }
  }

  const field = "w-full rounded-xl border-2 border-line bg-white px-4 py-3.5 text-ink placeholder:text-ink-soft/70 outline-none transition focus:border-brand";
  return (
    <section id="contacto" className="relative overflow-hidden bg-white py-24 sm:py-32">
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <h2 className="h-display text-[2.4rem] text-ink sm:text-6xl">{t.contact.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{t.contact.sub}</p>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="mt-8 flex items-center gap-4 rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5">
            <span className="grid h-14 w-14 flex-none place-items-center rounded-xl bg-emerald-500 text-white"><Icon name="wa" className="h-7 w-7" /></span>
            <span className="min-w-0"><span className="block text-sm text-ink-soft">WhatsApp</span><span className="font-display text-xl font-bold text-ink sm:text-2xl">{WHATSAPP_LABEL}</span></span>
          </a>
          <div className="mt-10 hidden lg:block"><Bit size={150} wave /></div>
        </div>
        <form onSubmit={submit} className="grid gap-4 rounded-[22px] bg-paper p-5 sm:grid-cols-2 sm:p-8">
          <label className="sr-only" htmlFor="f-name">{t.contact.name}</label>
          <input id="f-name" name="name" required maxLength={120} placeholder={t.contact.name} className={field} />
          <label className="sr-only" htmlFor="f-phone">{t.contact.phone}</label>
          <input id="f-phone" name="phone" required maxLength={40} inputMode="tel" placeholder={t.contact.phone} className={field} />
          <label className="sr-only" htmlFor="f-email">{t.contact.email}</label>
          <input id="f-email" name="email" type="email" maxLength={160} placeholder={t.contact.email} className={field} />
          <label className="sr-only" htmlFor="f-biz">{t.contact.business}</label>
          <input id="f-biz" name="business" maxLength={160} placeholder={t.contact.business} className={field} />
          <label className="sr-only" htmlFor="f-svc">{t.contact.service}</label>
          <select id="f-svc" name="service" defaultValue="" className={`${field} sm:col-span-2`}>
            <option value="" disabled>{t.contact.service}</option>
            {t.contact.options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-msg">{t.contact.message}</label>
          <textarea id="f-msg" name="message" rows={4} maxLength={2000} placeholder={t.contact.message} className={`${field} resize-none sm:col-span-2`} />
          <button disabled={state === "sending"} className="btn btn-primary h-14 text-base sm:col-span-2">{state === "sending" ? t.contact.sending : t.contact.send}</button>
          {state === "ok" && <p className="rounded-xl bg-emerald-100 p-4 text-center font-semibold text-emerald-800 sm:col-span-2" role="status">{t.contact.ok}</p>}
          {state === "err" && <p className="rounded-xl bg-red-100 p-4 text-center font-semibold text-red-800 sm:col-span-2" role="alert">{t.contact.err}</p>}
        </form>
      </div>
    </section>
  );
}
