"use client";
import { track } from "@vercel/analytics";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { WHATSAPP, WHATSAPP_LABEL } from "@/lib/dict";
import Bit from "./Bit";
import { useI18n } from "./I18n";
import { Icon } from "./ui";

/**
 * Bit flotando en la esquina de la página: al tocarlo se abre un chat con el asistente (POST /api/chat).
 * Solo responde temas de WilliamsDevs (el filtro está en el servidor, lib/webChat.ts).
 */

type Msg = { role: "user" | "bot"; text: string };
const STORE = "wd-bit-chat";
const HINT = "wd-bit-hint";
const MAX = 500;

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`);
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** El número de WhatsApp dentro de una respuesta se vuelve enlace. */
function withWhatsApp(text: string) {
  const parts = text.split(WHATSAPP_LABEL);
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="font-semibold text-brand underline underline-offset-2">{WHATSAPP_LABEL}</a>}
    </Fragment>
  ));
}

export default function BitChat() {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [id, setId] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrote = useRef(false);

  // Conversación guardada en este navegador
  useEffect(() => {
    let saved: { id?: string; msgs?: Msg[] } | null = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) ?? "null"); } catch {}
    setId(saved?.id && /^[\w-]{8,64}$/.test(saved.id) ? saved.id : newId());
    if (Array.isArray(saved?.msgs)) setMsgs(saved.msgs.filter(m => (m.role === "user" || m.role === "bot") && typeof m.text === "string").slice(-40));
  }, []);
  useEffect(() => {
    if (!id) return;
    try { localStorage.setItem(STORE, JSON.stringify({ id, msgs: msgs.slice(-40) })); } catch {}
  }, [id, msgs]);

  // Globo "¿Tienes un negocio? Pregúntame" una sola vez por navegador
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(HINT) === "1"; } catch {}
    if (seen) return;
    const show = setTimeout(() => setHint(true), 5000);
    const hide = setTimeout(() => setHint(false), 19000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);
  const dismissHint = () => {
    setHint(false);
    try { localStorage.setItem(HINT, "1"); } catch {}
  };

  // Al abrir: foco en el campo; en el celular el chat ocupa la pantalla
  useEffect(() => {
    if (!open) return;
    dismissHint();
    track("Abrió Bit");
    const small = window.matchMedia("(max-width: 639px)").matches;
    const prev = document.documentElement.style.overflow;
    if (small) document.documentElement.style.overflow = "hidden";
    // En el celular no se abre el teclado solo, para que se vean las preguntas rápidas
    const f = small ? 0 : setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", esc);
    return () => { if (f) clearTimeout(f); window.removeEventListener("keydown", esc); document.documentElement.style.overflow = prev; };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Siempre mostrar lo último
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, busy, open, reduce]);

  function close() {
    setOpen(false);
    setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), 50);
  }

  async function send(raw: string) {
    const text = raw.trim().slice(0, MAX);
    if (!text || busy || !id) return;
    const typing = document.activeElement === inputRef.current;
    if (!wrote.current) { wrote.current = true; track("Escribió a Bit"); }
    setMsgs(m => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    const started = Date.now();
    let reply = t.bit.error;
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, text, lang }) });
      const data = await r.json().catch(() => null);
      if (data && typeof data.reply === "string" && data.reply) reply = data.reply;
    } catch {}
    await sleep(Math.max(0, 900 - (Date.now() - started))); // que se vea "escribiendo…" un momento
    setMsgs(m => [...m, { role: "bot", text: reply }]);
    setBusy(false);
    if (typing || !window.matchMedia("(max-width: 639px)").matches) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30);
  }

  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };
  const reset = () => { setMsgs([]); setId(newId()); setInput(""); };

  return (
    <>
      {/* Bit flotando */}
      <AnimatePresence>
        {!open && (
          <motion.div
            key="float"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-3 left-2 z-50 sm:bottom-4 sm:left-4"
          >
            <AnimatePresence>
              {hint && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, scale: 0.9, x: -6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-[58px] left-[62px] flex w-max max-w-[210px] items-start gap-1 rounded-2xl rounded-bl-sm border-2 border-ink bg-white py-2 pl-3 pr-1.5 text-sm font-semibold leading-snug text-ink shadow-[3px_3px_0_var(--color-ink)] sm:max-w-none sm:items-center sm:whitespace-nowrap"
                >
                  <button onClick={() => setOpen(true)} className="text-left">{t.bit.hint}</button>
                  <button onClick={dismissHint} aria-label={t.bit.hideHint} className="grid h-6 w-6 flex-none place-items-center rounded-full text-ink-soft hover:bg-paper hover:text-ink">
                    <Icon name="x" className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              ref={buttonRef}
              onClick={() => setOpen(true)}
              aria-label={t.bit.open}
              aria-expanded={open}
              className="group block rounded-2xl p-1 transition-transform hover:-translate-y-0.5 [filter:drop-shadow(0_8px_14px_rgba(11,27,58,.28))]"
            >
              <Bit size={58} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat */}
      <AnimatePresence>
        {open && (
          <motion.section
            key="chat"
            role="dialog"
            aria-label={`${t.bit.title} · ${t.bit.sub}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformOrigin: "bottom left" }}
            className="fixed inset-0 z-[60] flex h-[100dvh] flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-5 sm:left-5 sm:h-[min(620px,calc(100dvh-40px))] sm:w-[390px] sm:rounded-[22px] sm:border-2 sm:border-ink sm:shadow-[6px_6px_0_var(--color-ink)]"
          >
            {/* Encabezado */}
            <header className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-white/10"><Bit size={30} wave={false} /></span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-bold leading-tight">{t.bit.title}</div>
                <div className="flex items-center gap-1.5 truncate text-xs text-sky-100/75">
                  <span className="h-2 w-2 flex-none bg-emerald-400" aria-hidden="true" />{t.bit.sub}
                </div>
              </div>
              {msgs.length > 0 && (
                <button onClick={reset} aria-label={t.bit.reset} title={t.bit.reset} className="grid h-10 w-10 place-items-center rounded-xl text-sky-100/80 hover:bg-white/10 hover:text-white">
                  <Icon name="refresh" className="h-5 w-5" />
                </button>
              )}
              <button onClick={close} aria-label={t.bit.close} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-white/10">
                <Icon name="x" className="h-6 w-6" />
              </button>
            </header>

            {/* Mensajes */}
            <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain bg-paper px-4 py-4" aria-live="polite">
              <Bubble who="bot">{t.bit.hello}</Bubble>
              {msgs.map((m, i) => <Bubble key={i} who={m.role}>{m.role === "bot" ? withWhatsApp(m.text) : m.text}</Bubble>)}
              {busy && (
                <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-white px-4 py-3" aria-label={t.bit.typing} role="status">
                  {[0, 1, 2].map(i => <span key={i} className="h-2 w-2 bg-brand" style={{ animation: reduce ? undefined : `tdot 1s ${i * 0.15}s infinite` }} />)}
                </div>
              )}
              {msgs.length === 0 && !busy && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.bit.chips.map(c => (
                    <button key={c} onClick={() => send(c)} className="rounded-full border-2 border-ink bg-white px-3.5 py-1.5 text-left text-sm font-semibold text-ink transition hover:bg-mist">{c}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Escribir */}
            <form onSubmit={onSubmit} className="border-t border-line bg-white px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
              <div className="flex items-end gap-2">
                <label className="sr-only" htmlFor="bit-input">{t.bit.placeholder}</label>
                <textarea
                  id="bit-input"
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value.slice(0, MAX))}
                  onKeyDown={onKey}
                  rows={1}
                  maxLength={MAX}
                  enterKeyHint="send"
                  placeholder={t.bit.placeholder}
                  className="max-h-28 min-h-[46px] flex-1 resize-none rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-[16px] leading-snug text-ink outline-none transition placeholder:text-ink-soft/70 focus:border-ink"
                  style={{ fieldSizing: "content" } as React.CSSProperties}
                />
                <button type="submit" disabled={busy || !input.trim()} aria-label={t.bit.send} onMouseDown={e => e.preventDefault()}
                  className="grid h-[46px] w-[46px] flex-none place-items-center rounded-xl bg-brand text-white shadow-[3px_3px_0_var(--color-ink)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40 disabled:shadow-none">
                  <Icon name="send" className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-ink-soft">
                {t.bit.human}{" "}
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="font-semibold text-emerald-700 underline-offset-2 hover:underline">{t.bit.wa}</a>
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function Bubble({ who, children }: { who: "user" | "bot"; children: React.ReactNode }) {
  return who === "bot"
    ? <p className="w-fit max-w-[88%] whitespace-pre-line break-words rounded-2xl rounded-tl-sm border border-line bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-ink">{children}</p>
    : <p className="ml-auto w-fit max-w-[88%] whitespace-pre-line break-words rounded-2xl rounded-tr-sm bg-brand px-3.5 py-2.5 text-[15px] leading-relaxed text-white">{children}</p>;
}
