"use client";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import Bit from "@/components/Bit";
import { Icon, Logo } from "@/components/ui";
import type { BotStatus, DmBot, DmState, DmThread, IgAccount, IgReply, Lead, WebChat } from "@/lib/admin";
import { logout, savePriceGuide, setDmBot, updateLead } from "./actions";
import PushCard, { PushToast } from "./PushCard";

type Props = {
  leads: Lead[];
  replies: IgReply[];
  bot: BotStatus | null;
  account: IgAccount;
  threads: DmThread[];
  dmBot: DmBot | null;
  chats: WebChat[];
  priceGuide: string | null;
  errors: { leads: boolean; replies: boolean; threads: boolean; chats: boolean };
  bots: { keywords: string[]; dm: string; publicReplies: string[]; thanks: string[]; dmDays: number; maxAgeDays: number };
};

/** Cómo va cada conversación por DM. */
const DM_STATE: Record<DmState, { label: string; cls: string }> = {
  abierto: { label: "Esperando su respuesta", cls: "bg-slate-100 text-slate-600" },
  conversando: { label: "El bot está conversando", cls: "bg-blue-100 text-blue-800" },
  lead: { label: "Dio su WhatsApp", cls: "bg-emerald-100 text-emerald-800" },
  joshua: { label: "Te toca a ti", cls: "bg-amber-100 text-amber-800" },
  humano: { label: "La llevas tú", cls: "bg-slate-200 text-slate-700" },
  cerrado: { label: "No le interesó", cls: "bg-slate-100 text-slate-600" },
};
const IG_LEAD = "Instagram (bot)";

/** Comentarios a los que el bot sí respondió (no cuenta los omitidos, los que respondiste tú ni los que están en proceso). */
const isAnswered = (r: IgReply) => !!(r.dm_ok || r.reply_ok) && !/^(omitido|procesando|ya tenía)/.test(r.source ?? "");

const TABS = [["resumen", "Resumen"], ["contactos", "Contactos"], ["instagram", "Instagram"], ["chat", "Chat web"], ["enlaces", "Enlaces"]] as const;
type Tab = (typeof TABS)[number][0];

const STATUS: Record<string, { label: string; cls: string }> = {
  nuevo: { label: "Nuevo", cls: "bg-blue-100 text-blue-800" },
  contactado: { label: "Contactado", cls: "bg-amber-100 text-amber-800" },
  cerrado: { label: "Cerrado", cls: "bg-emerald-100 text-emerald-800" },
  descartado: { label: "Descartado", cls: "bg-slate-200 text-slate-700" },
};

const TZ = "America/Santo_Domingo";
const fmtDate = (s: string) => new Date(s).toLocaleString("es-DO", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
function ago(s: string | null) {
  if (!s) return "nunca";
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  if (m < 1) return "hace menos de 1 min";
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
}
/** El error que guardó la última revisión del bot, en palabras. */
function botError(raw: string) {
  let msg = raw;
  try { const j = JSON.parse(raw); msg = String(j.error ?? j.message ?? raw); } catch {}
  if (/access blocked/i.test(msg)) return "Meta bloqueó el acceso de la app (API access blocked). Hay que revisarlo en el panel de Meta.";
  if (msg === '{"ok":false}') return "Instagram no respondió.";
  return msg.length > 160 ? msg.slice(0, 160) + "…" : msg;
}

function waLink(phone: string | null, name: string | null, fromInstagram = false) {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.length === 10 && /^[2-9]/.test(d)) d = "1" + d; // RD y EE. UU. (+1)
  else if (d.length === 9 && /^[6-9]/.test(d)) d = "34" + d; // España
  if (!d) return null;
  const text = fromInstagram
    ? `¡Hola${name ? `, ${name.split(" ")[0]}` : ""}! Te escribo de WilliamsDevs por tu mensaje en Instagram, para prepararte la demo de tu sistema. ¿Cuándo podemos hablar?`
    : `Hola${name ? " " + name.split(" ")[0] : ""}, te escribo de WilliamsDevs por tu mensaje en la web. ¿Cuándo podemos hablar?`;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export default function AdminApp({ leads, replies, bot, account, threads, dmBot, chats, priceGuide, errors, bots }: Props) {
  const [tab, setTab] = useState<Tab>("resumen");
  useEffect(() => {
    // ?tab=contactos (lo usan los avisos al celular) o la última pestaña abierta
    const fromUrl = new URLSearchParams(window.location.search).get("tab");
    let t = fromUrl;
    if (!t) try { t = localStorage.getItem("wd-admin-tab"); } catch {}
    if (t && TABS.some(([k]) => k === t)) setTab(t as Tab);
  }, []);
  const go = (t: Tab) => { setTab(t); try { localStorage.setItem("wd-admin-tab", t); } catch {} };

  const newLeads = leads.filter(l => l.status === "nuevo").length;
  const answered = replies.filter(isAnswered).length;
  const waitingDms = threads.filter(t => t.state === "joshua").length;
  const botOk = !!bot?.last_run && Date.now() - new Date(bot.last_run).getTime() < 5 * 60000 && bot.last_status === "200";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <PushToast />
      <header className="flex items-center justify-between gap-3 py-5">
        <a href="/admin" className="flex items-center gap-2.5"><Logo className="text-2xl" /><span className="font-display text-lg font-bold">Panel</span></a>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" className="btn btn-ghost h-10 px-4 text-sm">Ver web</a>
          <form action={logout}><button className="btn btn-ghost h-10 px-4 text-sm">Salir</button></form>
        </div>
      </header>

      <nav className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => go(k)}
            className={`flex flex-none items-center gap-2 rounded-full border-2 px-5 py-2.5 text-sm font-bold transition ${tab === k ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
            {label}
            {k === "contactos" && newLeads > 0 && <span className={`rounded-full px-2 py-0.5 text-xs ${tab === k ? "bg-white text-ink" : "bg-brand text-white"}`}>{newLeads}</span>}
          </button>
        ))}
      </nav>

      {tab === "resumen" && (
        <section className="grid gap-5">
          <div className="flex flex-col items-start gap-5 rounded-[22px] border border-line bg-white p-6 sm:flex-row sm:items-center">
            <Bit size={80} wave={false} />
            <div>
              <h1 className="h-display text-3xl sm:text-4xl">Hola, Joshua</h1>
              <p className="mt-2 text-ink-soft">
                {newLeads > 0 ? <>Tienes <b className="text-ink">{newLeads} {newLeads === 1 ? "contacto nuevo" : "contactos nuevos"}</b> esperando respuesta.</> : "No hay contactos nuevos por responder."}{" "}
                {waitingDms > 0 && <><button onClick={() => go("instagram")} className="font-bold text-brand underline-offset-2 hover:underline">{waitingDms} {waitingDms === 1 ? "conversación de Instagram te espera" : "conversaciones de Instagram te esperan"}</button>.{" "}</>}
                El bot de Instagram {botOk ? "está activo" : "no ha revisado en los últimos minutos"}.
              </p>
            </div>
          </div>
          <PushCard />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Contactos nuevos" value={newLeads} onClick={() => go("contactos")} />
            <Stat label="Contactos en total" value={leads.length} onClick={() => go("contactos")} />
            <Stat label="Respondidos en Instagram" value={answered} onClick={() => go("instagram")} />
            <Stat label="Seguidores @williamsdevs_" value={account.followers_count ?? "—"} onClick={() => go("instagram")} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Últimos contactos" action={<button onClick={() => go("contactos")} className="text-sm font-bold text-brand">Ver todos</button>}>
              {leads.slice(0, 4).map(l => (
                <div key={l.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                  <div className="min-w-0"><div className="truncate font-semibold">{l.name}</div><div className="truncate text-sm text-ink-soft">{l.service || l.business || l.phone}</div></div>
                  <StatusPill s={l.status} />
                </div>
              ))}
              {leads.length === 0 && <Empty text="Cuando alguien llene el formulario de la web, aparece aquí." />}
            </Panel>
            <Panel title="Últimos comentarios en Instagram" action={<button onClick={() => go("instagram")} className="text-sm font-bold text-brand">Ver todos</button>}>
              {replies.slice(0, 4).map(r => (
                <div key={r.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                  <div className="min-w-0"><div className="truncate font-semibold">@{r.username}</div><div className="truncate text-sm text-ink-soft">“{r.comment_text}”</div></div>
                  <span className="flex-none text-xs text-ink-soft">{ago(r.created_at)}</span>
                </div>
              ))}
              {replies.length === 0 && <Empty text="Cuando alguien comente en tus publicaciones de Instagram, aparece aquí." />}
            </Panel>
          </div>
        </section>
      )}

      {tab === "contactos" && <Leads leads={leads} error={errors.leads} />}

      {tab === "chat" && (
        <section className="grid gap-5">
          <PriceGuidePanel initial={priceGuide ?? ""} />
          <Panel title={`Chat de la web con Bit (${chats.length})`}>
            <p className="max-w-3xl text-[15px] text-ink-soft">
              Bit flota en la esquina de la página y contesta dudas sobre lo que hacen. Solo habla de WilliamsDevs: si le piden tareas, recetas u otras cosas, responde que solo ayuda con eso,
              y si alguien insiste 3 veces deja de usar la IA en esa conversación. Cuando alguien da su WhatsApp, queda en Contactos y te llega un aviso.
            </p>
            {errors.chats && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">No se pudieron cargar las conversaciones.</p>}
            <div className="mt-2 divide-y divide-line">
              {chats.map(c => <WebChatRow key={c.id} c={c} />)}
            </div>
            {chats.length === 0 && !errors.chats && <Empty text="Cuando alguien le escriba a Bit en la web, la conversación aparece aquí." />}
          </Panel>
        </section>
      )}

      {tab === "instagram" && (
        <section className="grid gap-5">
          <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
            <Panel title="Estado del bot">
              <div className="flex items-center gap-3 py-2">
                <span className={`h-3 w-3 flex-none rounded-full ${botOk ? "bg-emerald-500" : "bg-amber-500"}`} />
                <b>{botOk ? "Activo" : "Revisar"}</b>
              </div>
              <Row k="Última revisión" v={ago(bot?.last_run ?? null)} />
              <Row k="Revisiones recientes (6 h)" v={String(bot?.runs_24h ?? 0)} />
              <Row k="Fallos recientes (6 h)" v={String(bot?.fails_24h ?? 0)} />
              {!botOk && bot?.last_error && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Último error: {botError(bot.last_error)}</p>}
              <Row k="Cuenta" v={account.ok ? `@${account.username}` : "sin conexión"} />
              <Row k="Publicaciones" v={String(account.media_count ?? "—")} />
              <Row k="Bot de mensajes" v={!dmBot ? "sin datos" : dmBot.enabled ? `Encendido · revisó ${ago(dmBot.last_run)}` : "Pausado"} />
              {dmBot?.enabled && dmBot.last_error && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Bot de mensajes: {botError(dmBot.last_error)}</p>}
              <p className="mt-3 text-sm text-ink-soft">Revisa los comentarios de tus 10 publicaciones más recientes y los mensajes privados cada minuto.</p>
            </Panel>
            <Panel title="Cómo responde">
              <div className="text-sm font-semibold text-ink-soft">A quién</div>
              {bots.keywords.length === 0 ? (
                <p className="mt-1.5 text-[15px]">A <b>todos</b> los que comentan en tus publicaciones, digan lo que digan.</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">{bots.keywords.map(k => <span key={k} className="rounded-full bg-mist px-3 py-1 text-sm font-semibold text-brand">{k}</span>)}</div>
              )}
              <div className="mt-4 text-sm font-semibold text-ink-soft">Mensaje privado</div>
              <p className="mt-2 whitespace-pre-line rounded-2xl rounded-tl-sm bg-[#d9fdd3] px-4 py-3 text-[15px]">{bots.dm}</p>
              <div className="mt-4 text-sm font-semibold text-ink-soft">Respuesta en el comentario (una al azar)</div>
              <ul className="mt-2 space-y-1.5 text-[15px]">{bots.publicReplies.map(r => <li key={r}>{r}</li>)}</ul>
              <div className="mt-4 text-sm font-semibold text-ink-soft">Si ya le escribió por DM en los últimos {bots.dmDays} días, solo le da las gracias</div>
              <ul className="mt-2 space-y-1.5 text-[15px]">{bots.thanks.map(r => <li key={r}>{r}</li>)}</ul>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                <li>Cada persona recibe el DM una sola vez cada {bots.dmDays} días, para que Instagram no lo tome como spam.</li>
                <li>Si alguien comenta varias veces en la misma publicación, se le responde una sola vez.</li>
                <li>Si tú ya le respondiste, el bot no se mete.</li>
                <li>No responde comentarios de más de {bots.maxAgeDays} días: Instagram no deja enviar el DM después de 7.</li>
              </ul>
              <p className="mt-4 text-sm text-ink-soft">Para cambiar los mensajes o las reglas, pídeselo a Claude.</p>
            </Panel>
          </div>
          <Panel title={`Conversaciones por DM (${threads.length})`} action={dmBot && <DmSwitch enabled={dmBot.enabled} />}>
            <p className="max-w-3xl text-[15px] text-ink-soft">
              Cuando alguien responde el DM automático, el asistente conversa con la persona: le pregunta por su negocio y qué necesita, y le pide su WhatsApp para que le prepares una demo.
              Si deja de responder, le escribe un seguimiento unas horas después (solo de día). Te llega un aviso cuando da su número o pide hablar contigo, y si tú escribes en la conversación, el bot se retira.
            </p>
            {errors.threads && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">No se pudieron cargar las conversaciones.</p>}
            <div className="mt-2 divide-y divide-line">
              {threads.map(t => <ThreadRow key={t.igsid} t={t} />)}
            </div>
            {threads.length === 0 && !errors.threads && <Empty text="Cuando alguien responda el DM automático, la conversación aparece aquí." />}
          </Panel>
          <Panel title={`Comentarios (${replies.length})`}>
            {errors.replies && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">No se pudieron cargar los comentarios.</p>}
            <div className="divide-y divide-line">
              {replies.map(r => (
                <div key={r.id} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
                  <div className="min-w-0">
                    <a href={`https://instagram.com/${r.username}`} target="_blank" rel="noopener" className="font-semibold text-brand">@{r.username}</a>
                    <span className="ml-2 text-ink">“{r.comment_text}”</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Outcome r={r} />
                    <span className="text-ink-soft">{fmtDate(r.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
            {replies.length === 0 && !errors.replies && <Empty text="Todavía no hay comentarios." />}
          </Panel>
        </section>
      )}

      {tab === "enlaces" && (
        <section className="grid gap-4 sm:grid-cols-2">
          {[
            ["Web pública", "williamsdevs.vercel.app", "https://williamsdevs.vercel.app"],
            ["Vercel", "Publicaciones, variables y registros", "https://vercel.com/joshuasteven486-6512s-projects/williamsdevs"],
            ["Supabase", "Base de datos (joshuasteven487@gmail.com)", "https://supabase.com/dashboard/project/wxinplrgvrcyilhwgiys"],
            ["GitHub", "Código de la web", "https://github.com/2763627181/williamsdevs"],
            ["App de Meta", "WilliamsDevs Bot", "https://developers.facebook.com/apps/1488300286717916/"],
            ["Instagram", "@williamsdevs_", "https://instagram.com/williamsdevs_"],
            ["Business Suite", "Mensajes y publicaciones", "https://business.facebook.com/"],
            ["Política de privacidad", "/privacidad", "https://williamsdevs.vercel.app/privacidad"],
          ].map(([t, d, h]) => (
            <a key={h} href={h} target="_blank" rel="noopener" className="group flex items-center justify-between gap-4 rounded-[22px] border border-line bg-white p-5 transition hover:border-ink">
              <span className="min-w-0"><span className="block font-display text-xl font-bold">{t}</span><span className="block truncate text-sm text-ink-soft">{d}</span></span>
              <Icon name="arrow" className="h-5 w-5 flex-none text-ink-soft transition group-hover:translate-x-1 group-hover:text-ink" />
            </a>
          ))}
        </section>
      )}
    </div>
  );
}

function Leads({ leads, error }: { leads: Lead[]; error: boolean }) {
  const [filter, setFilter] = useState("todos");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return leads.filter(l => (filter === "todos" || l.status === filter) &&
      (!s || [l.name, l.phone, l.email, l.business, l.service, l.message].some(v => v?.toLowerCase().includes(s))));
  }, [leads, filter, q]);

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {["todos", ...Object.keys(STATUS)].map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`flex-none rounded-full px-4 py-2 text-sm font-semibold transition ${filter === s ? "bg-ink text-white" : "bg-white text-ink-soft hover:text-ink"}`}>
              {s === "todos" ? `Todos (${leads.length})` : `${STATUS[s].label} (${leads.filter(l => l.status === s).length})`}
            </button>
          ))}
        </div>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar nombre, teléfono, negocio…" className="w-full rounded-xl border-2 border-line bg-white px-4 py-2.5 outline-none focus:border-brand sm:w-72" />
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">No se pudieron cargar los contactos.</p>}
      <div className="grid gap-4">
        {list.map(l => <LeadCard key={l.id} lead={l} />)}
        {list.length === 0 && !error && <div className="rounded-[22px] border border-line bg-white p-6"><Empty text={leads.length ? "Ningún contacto coincide con ese filtro." : "Cuando alguien llene el formulario de la web, aparece aquí."} /></div>}
      </div>
    </section>
  );
}

function LeadCard({ lead: l }: { lead: Lead }) {
  const [state, action, pending] = useActionState(updateLead, undefined);
  const ig = l.service === IG_LEAD;
  const igUser = ig ? l.name?.match(/@([\w.]+)/)?.[1] ?? null : null;
  const igName = ig && l.name && !l.name.startsWith("@") ? l.name.split(" (@")[0] : null;
  const wa = waLink(l.phone, ig ? igName : l.name === "Chat de la web" ? null : l.name, ig);
  return (
    <article className="rounded-[22px] border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold">{l.name}</h3>
          <p className="text-sm text-ink-soft">{[l.business, l.service].filter(Boolean).join(" — ") || "Sin negocio indicado"}</p>
        </div>
        <div className="flex items-center gap-2"><StatusPill s={l.status} /><span className="text-xs text-ink-soft">{fmtDate(l.created_at)}</span></div>
      </div>
      {l.message && <p className="mt-4 whitespace-pre-line rounded-2xl bg-paper p-4 text-[15px] leading-relaxed">{l.message}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {wa && <a href={wa} target="_blank" rel="noopener" className="btn h-10 bg-emerald-500 px-4 text-sm text-white hover:bg-emerald-600"><Icon name="wa" className="h-4 w-4" />WhatsApp {l.phone}</a>}
        {igUser && <a href={`https://ig.me/m/${igUser}`} target="_blank" rel="noopener" className="btn btn-ghost h-10 px-4 text-sm"><Icon name="ig" className="h-4 w-4" />Ver chat en Instagram</a>}
        {l.email && <a href={`mailto:${l.email}`} className="btn btn-ghost h-10 px-4 text-sm">{l.email}</a>}
        {l.lang && <span className="self-center text-xs font-semibold uppercase text-ink-soft">Idioma: {l.lang}</span>}
      </div>
      <form action={action} className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-[180px_1fr_auto] sm:items-start">
        <input type="hidden" name="id" value={l.id} />
        <select name="status" defaultValue={l.status} aria-label="Estado" className="rounded-xl border-2 border-line bg-white px-3 py-2.5 font-semibold outline-none focus:border-brand">
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <textarea name="notes" defaultValue={l.notes ?? ""} rows={1} placeholder="Notas (ej. le mandé la demo el lunes)" aria-label="Notas" className="min-h-[46px] resize-y rounded-xl border-2 border-line px-3 py-2.5 outline-none focus:border-brand" />
        <button disabled={pending} className="btn btn-primary h-[46px] px-5 text-sm">{pending ? "Guardando…" : state?.ok ? "Guardado ✓" : "Guardar"}</button>
        {state?.error && <p className="text-sm font-semibold text-red-700 sm:col-span-3">{state.error}</p>}
      </form>
    </article>
  );
}

/** Encender o pausar el bot de mensajes. */
function DmSwitch({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useState(enabled);
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  useEffect(() => setOn(enabled), [enabled]);
  const toggle = () => start(async () => {
    const next = !on;
    setOn(next); setFailed(false);
    const r = await setDmBot(next);
    if (!r.ok) { setOn(!next); setFailed(true); }
  });
  return (
    <button role="switch" aria-checked={on} onClick={toggle} disabled={pending}
      className="flex flex-none items-center gap-2.5 rounded-full border-2 border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold transition hover:border-ink disabled:opacity-60">
      <span className={`relative h-6 w-11 rounded-full transition ${on ? "bg-emerald-500" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
      {failed ? "No se pudo cambiar" : on ? "Bot encendido" : "Bot pausado"}
    </button>
  );
}

/** Una conversación por DM: lo último que escribió la persona y lo que le respondió el bot. */
function ThreadRow({ t }: { t: DmThread }) {
  const [open, setOpen] = useState(false);
  const s = DM_STATE[t.state] ?? DM_STATE.abierto;
  const wa = waLink(t.phone, t.name, true);
  const chat = t.log.filter(e => e.in || e.out);
  const outs = (e: DmThread["log"][number]) => (e.outs?.length ? e.outs : e.out ? [e.out] : []);
  const lastOuts = chat.length ? outs(chat[chat.length - 1]) : [];
  const lastIn = [...chat].reverse().find(e => e.in)?.in ?? t.last_in;
  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <a href={t.username ? `https://ig.me/m/${t.username}` : undefined} target="_blank" rel="noopener" className="font-semibold text-brand">@{t.username ?? "sin usuario"}</a>
          {(t.name || t.business) && <span className="ml-2 text-ink-soft">{[t.name, t.business].filter(Boolean).join(" · ")}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-1 font-semibold ${s.cls}`}>{s.label}</span>
          <span className="text-ink-soft">{ago(t.last_out_at && t.last_out_at > (t.last_in_at ?? "") ? t.last_out_at : t.last_in_at ?? t.updated_at)}</span>
        </div>
      </div>
      {t.summary && <p className="mt-2 max-w-3xl text-sm text-ink-soft"><span className="font-semibold text-ink">Lo que sabe el bot:</span> {t.summary}</p>}
      {open ? (
        <div className="mt-3 grid gap-1.5">
          {chat.map((e, i) => (
            <div key={i} className="grid gap-1.5">
              {e.in && <Bubble who="in">{e.in}</Bubble>}
              {e.via === "seguimiento" && <span className="justify-self-end text-xs text-ink-soft">Seguimiento automático</span>}
              {outs(e).map((o, j) => <Bubble key={j} who="out">{o}</Bubble>)}
              {!e.out && e.via && e.via !== "seguimiento" && <span className="text-xs text-ink-soft">{e.error ? `No se envió: ${e.error}` : `Sin respuesta del bot (${e.via})`}</span>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-3 grid gap-1.5">
          {lastIn && <Bubble who="in">{lastIn}</Bubble>}
          {lastOuts.map((o, j) => <Bubble key={j} who="out">{o}</Bubble>)}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {wa && <a href={wa} target="_blank" rel="noopener" className="btn h-9 bg-emerald-500 px-3.5 text-sm text-white hover:bg-emerald-600"><Icon name="wa" className="h-4 w-4" />WhatsApp {t.phone}</a>}
        {t.username && <a href={`https://ig.me/m/${t.username}`} target="_blank" rel="noopener" className="btn btn-ghost h-9 px-3.5 text-sm"><Icon name="ig" className="h-4 w-4" />Responder en Instagram</a>}
        {chat.length > 1 && <button onClick={() => setOpen(!open)} className="btn btn-ghost h-9 px-3.5 text-sm">{open ? "Ver solo lo último" : `Ver conversación (${chat.length})`}</button>}
      </div>
    </div>
  );
}
function Bubble({ who, children }: { who: "in" | "out"; children: React.ReactNode }) {
  return who === "in"
    ? <p className="max-w-[85%] justify-self-start whitespace-pre-line break-words rounded-2xl rounded-tl-sm bg-paper px-3.5 py-2 text-[15px]">{children}</p>
    : <p className="max-w-[85%] justify-self-end whitespace-pre-line break-words rounded-2xl rounded-tr-sm bg-mist px-3.5 py-2 text-[15px]">{children}</p>;
}

/** Precios aproximados que pueden dar Bit y el bot de Instagram. */
function PriceGuidePanel({ initial }: { initial: string }) {
  const [state, action, pending] = useActionState(savePriceGuide, undefined);
  return (
    <Panel title="Precios que pueden dar los bots">
      <p className="max-w-3xl text-[15px] text-ink-soft">
        Bit (web) y el bot de Instagram usan estos precios como “desde” o “más o menos”, y siempre aclaran que el precio exacto lo das tú.
        Si lo dejas vacío, dicen que depende del negocio y piden el WhatsApp. Escribe un precio por línea.
      </p>
      <form action={action} className="mt-3 grid gap-3">
        <textarea name="guide" defaultValue={initial} rows={6} maxLength={4000}
          placeholder={"Página web sencilla: desde RD$ …\nSistema de citas para barbería o salón: desde RD$ … + RD$ … al mes\nAgente de IA para WhatsApp: desde RD$ …"}
          className="w-full rounded-xl border-2 border-line bg-white px-3.5 py-3 text-[15px] leading-relaxed outline-none focus:border-ink" />
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={pending} className="btn btn-primary h-11 px-5 text-sm">{pending ? "Guardando…" : "Guardar precios"}</button>
          {state?.ok && <span className="text-sm font-semibold text-emerald-700">Guardado. Los bots ya los usan.</span>}
          {state?.error && <span className="text-sm font-semibold text-red-700">{state.error}</span>}
        </div>
      </form>
    </Panel>
  );
}

/** Una conversación del chat de la web. */
function WebChatRow({ c }: { c: WebChat }) {
  const [open, setOpen] = useState(false);
  const firstUser = c.messages.find(m => m.role === "user")?.text;
  const shown = open ? c.messages : c.messages.slice(-2);
  const wa = waLink(c.phone, c.name, false);
  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 font-semibold">
          {c.name || c.business || (firstUser ? `“${firstUser.slice(0, 60)}${firstUser.length > 60 ? "…" : ""}”` : "Visitante")}
          {c.name && c.business && <span className="ml-2 font-normal text-ink-soft">{c.business}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {c.phone && <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">Dio su WhatsApp</span>}
          {c.off_topic > 0 && <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">Fuera de tema ×{c.off_topic}</span>}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">{c.user_msgs} {c.user_msgs === 1 ? "mensaje" : "mensajes"}</span>
          <span className="text-ink-soft">{ago(c.updated_at)}</span>
        </div>
      </div>
      {c.summary && <p className="mt-2 max-w-3xl text-sm text-ink-soft"><span className="font-semibold text-ink">Lo que sabe Bit:</span> {c.summary}</p>}
      <div className="mt-3 grid gap-1.5">
        {shown.map((m, i) => <Bubble key={i} who={m.role === "user" ? "in" : "out"}>{m.text}</Bubble>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {wa && <a href={wa} target="_blank" rel="noopener" className="btn h-9 bg-emerald-500 px-3.5 text-sm text-white hover:bg-emerald-600"><Icon name="wa" className="h-4 w-4" />WhatsApp {c.phone}</a>}
        {c.messages.length > 2 && <button onClick={() => setOpen(!open)} className="btn btn-ghost h-9 px-3.5 text-sm">{open ? "Ver solo lo último" : `Ver conversación (${c.messages.length})`}</button>}
      </div>
    </div>
  );
}

function Stat({ label, value, onClick }: { label: string; value: number | string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-[22px] border border-line bg-white p-5 text-left transition hover:border-ink">
      <div className="font-display text-4xl font-bold">{value}</div>
      <div className="mt-1 text-sm text-ink-soft">{label}</div>
    </button>
  );
}
function Panel({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] border border-line bg-white p-5 sm:p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">{title}</h2>{action}</div>
      {children}
    </div>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-3 border-b border-line py-2.5 text-[15px] last:border-0"><span className="text-ink-soft">{k}</span><b className="text-right">{v}</b></div>;
}
function StatusPill({ s }: { s: string }) {
  const v = STATUS[s] ?? STATUS.nuevo;
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${v.cls}`}>{v.label}</span>;
}
/** Qué hizo el bot con el comentario, según cómo quedó en el registro. */
function Outcome({ r }: { r: IgReply }) {
  const s = r.source ?? "";
  if (s === "procesando") return <Note>Respondiendo…</Note>;
  if (s.startsWith("omitido")) return <Note>Ya se le respondió en este post</Note>;
  if (s.startsWith("ya tenía")) return <Note>Ya le habías respondido tú</Note>;
  if (s.startsWith("solo gracias")) return <><Check ok={r.reply_ok} label="Gracias" /><Note>DM ya enviado antes</Note></>;
  return <><Check ok={r.dm_ok} label="DM" /><Check ok={r.reply_ok} label="Respuesta" /></>;
}
function Note({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">{children}</span>;
}
function Check({ ok, label }: { ok: boolean | null; label: string }) {
  if (ok === null) return <Note>{label} sin confirmar</Note>;
  return <span className={`rounded-full px-2.5 py-1 font-semibold ${ok ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>{ok ? "✓" : "✕"} {label}</span>;
}
function Empty({ text }: { text: string }) {
  return <p className="py-4 text-ink-soft">{text}</p>;
}
