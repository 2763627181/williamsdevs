import type { DmState, DmThread } from "./admin";
import { decide, findPhone, phoneDigits, type ChatLine, type Decision } from "./igAi";
import { graph } from "./igBot";
import { dbCall } from "./igLog";
import { PRIVATE_MESSAGE } from "./instagram";
import { notify } from "./push";
import { SITE_URL } from "./site";

/**
 * Bot de mensajes de Instagram: sigue la conversación que empezó el DM automático de los comentarios.
 *
 * Cada minuto (desde /api/instagram/poll) revisa las conversaciones recientes de @williamsdevs_ y, si la persona
 * respondió, la IA le contesta (lib/igAi.ts): le pregunta por su negocio, le enseña la demo que le corresponde
 * y le pide su WhatsApp. Cuando lo da, queda en "Contactos" y te llega un aviso al celular.
 *
 * El bot nunca se mete donde no debe:
 *  - Solo conversaciones que empezó el bot (las que abrió el DM de un comentario).
 *  - Si tú escribes en la conversación desde Instagram, el bot se retira para siempre de esa conversación.
 *  - Después de conseguir el WhatsApp, o si la persona pide hablar contigo, deja de responder y te avisa.
 *  - Máximo DM_RULES.maxReplies respuestas por conversación.
 */
export const DM_RULES = {
  /** Respuestas máximas del bot por conversación. Después te la pasa a ti. */
  maxReplies: 6,
  /** No responde mensajes más viejos que esto (minutos): si el bot estuvo caído, mejor respondes tú. */
  maxLateMinutes: 90,
  /** Espera a que la persona termine de escribir: su último mensaje debe tener al menos estos segundos. */
  settleSeconds: 12,
  /** Conversaciones que atiende como máximo en cada revisión. */
  maxPerRun: 4,
  /** Tiempo que puede tardar una conversación (la IA + el envío). No se empieza otra si no da el tiempo. */
  perThreadMs: 25_000,
};

type IgMsg = {
  id: string; created_time: string; from?: { id?: string; username?: string }; message?: string;
  attachments?: { data?: Record<string, unknown>[] }; shares?: unknown; story?: unknown; is_unsupported?: boolean;
};
type IgConvo = { id: string; updated_time?: string; participants?: { data?: { id: string; username?: string }[] }; messages?: { data?: IgMsg[] } };

export type DmReport = { user: string; action: string; reply?: string; decision?: Decision };

/* ---------- Acceso a la página de Facebook (las conversaciones se leen con su token) ---------- */

let pageCache: { id: string; token: string; at: number } | null = null;

export async function pageAccess() {
  if (pageCache && Date.now() - pageCache.at < 30 * 60_000) return pageCache;
  const r = await graph("me/accounts?fields=id,access_token,instagram_business_account");
  const list = (r.body?.data ?? []) as { id: string; access_token?: string; instagram_business_account?: { id: string } }[];
  const page = list.find(p => p.instagram_business_account?.id === process.env.IG_USER_ID);
  if (!page?.access_token) return null;
  pageCache = { id: page.id, token: page.access_token, at: Date.now() };
  return pageCache;
}

/** Envía un DM normal (la persona ya escribió, así que estamos dentro de las 24 horas). */
async function sendDm(igsid: string, text: string, page: { id: string; token: string }) {
  const body = { recipient: { id: igsid }, message: { text } };
  const first = await graph(`${process.env.IG_USER_ID}/messages`, body);
  // Si Meta no lo acepta desde la cuenta de Instagram, se intenta desde la página
  const r = !first.ok && first.body ? await graph(`${page.id}/messages`, body, page.token) : first;
  const error = r.ok ? undefined : String(first.body?.error?.message ?? r.body?.error?.message ?? "Instagram no respondió");
  return { ok: r.ok, mid: r.body?.message_id as string | undefined, error };
}

/* ---------- Revisión de conversaciones ---------- */

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const time = (s: string | null | undefined) => (s ? Date.parse(s) : 0);

/** El mensaje en palabras (los que no tienen texto se describen, para que la IA entienda qué pasó). */
function describe(m: IgMsg) {
  const t = (m.message ?? "").trim();
  if (t) return t;
  if (m.is_unsupported) return "[mensaje que Instagram no deja leer]";
  if (m.story) return "[respondió o mencionó una historia]";
  if (m.shares) return "[compartió una publicación]";
  const a = m.attachments?.data?.[0];
  if (a) {
    const keys = Object.keys(a).join(" ") + " " + String(a.mime_type ?? "");
    if (/audio/i.test(keys)) return "[nota de voz]";
    if (/video/i.test(keys)) return "[video]";
    if (/image/i.test(keys)) return "[foto o sticker]";
    return "[archivo]";
  }
  return "[mensaje sin texto]";
}

function transcript(lines: ChatLine[], max = 1500) {
  const s = lines.map(l => `${l.from === "cliente" ? "Cliente" : "Bot"}: ${l.text}`).join("\n");
  return s.length > max ? "…" + s.slice(-max) : s;
}

/** deadline = hora límite (ms) para terminar; la función de Vercel se corta a los 60 s. */
type Opts = { dry?: boolean; late?: boolean; deadline?: number };

/** Revisa y responde las conversaciones. dry = solo dice qué haría (sin enviar ni guardar nada). */
export async function pollDms(opts: Opts = {}): Promise<{ ok: boolean; off?: boolean; error?: string; done: DmReport[] }> {
  const started = Date.now();
  const deadline = opts.deadline ?? started + 55_000;
  const done: DmReport[] = [];
  const me = process.env.IG_USER_ID;
  const fail = async (error: string) => {
    if (!opts.dry) {
      await dbCall("admin_dm_ran", { p_error: error });
      await notify({ title: "El bot de mensajes está detenido", body: error, url: "/admin?tab=instagram", tag: "bot-dm" }, { key: "ig_dm", minutes: 360 }).catch(() => {});
    }
    return { ok: false, error, done };
  };
  if (!me || !process.env.IG_ACCESS_TOKEN) return { ok: false, error: "Instagram no está configurado", done };

  const status = await dbCall<{ enabled: boolean }[]>("admin_dm_bot", {});
  if (!status.ok) return { ok: false, error: "registro no disponible", done };
  if (status.data?.[0]?.enabled === false && !opts.dry) return { ok: true, off: true, done };

  const page = await pageAccess();
  if (!page) return fail("No se pudo acceder a la página de Facebook conectada a Instagram.");

  const fields = "id,updated_time,participants,messages.limit(15){id,created_time,from,message,attachments,shares,story,is_unsupported}";
  const r = await graph(`${page.id}/conversations?platform=instagram&fields=${fields}&limit=20`, undefined, page.token);
  if (!r.ok) {
    pageCache = null;
    return fail(`Instagram no dejó leer los mensajes: ${String(r.body?.error?.message ?? "sin respuesta")}`);
  }

  const windowMs = (opts.late ? 24 * 60 : DM_RULES.maxLateMinutes) * 60_000;
  const convos = ((r.body?.data ?? []) as IgConvo[])
    .filter(c => started - time(c.updated_time) < windowMs)
    .map(c => ({ c, user: c.participants?.data?.find(p => p.id !== me) }))
    .filter((x): x is { c: IgConvo; user: { id: string; username?: string } } => !!x.user?.id);

  const rows = await dbCall<DmThread[]>("admin_ig_threads_get", { p_ids: convos.map(x => x.user.id) });
  if (!rows.ok) return fail("No se pudo leer el registro de conversaciones.");
  const byId = new Map((rows.data ?? []).map(t => [t.igsid, t]));

  let handled = 0;
  for (const { c, user } of convos) {
    if (handled >= DM_RULES.maxPerRun || Date.now() + DM_RULES.perThreadMs > deadline) break;
    try {
      const rep = await handleThread(c, user, byId.get(user.id) ?? null, page, opts);
      if (rep) { done.push(rep); if (rep.reply !== undefined) handled++; }
    } catch (e) {
      console.error("[ig-dm] @%s", user.username, e);
      done.push({ user: user.username ?? user.id, action: `error: ${e instanceof Error ? e.message : e}` });
    }
  }
  if (!opts.dry) await dbCall("admin_dm_ran", { p_error: null });
  for (const d of done) console.log("[ig-dm] @%s → %s", d.user, d.action);
  return { ok: true, done };
}

async function handleThread(c: IgConvo, user: { id: string; username?: string }, row: DmThread | null, page: { id: string; token: string }, opts: Opts): Promise<DmReport | null> {
  const me = process.env.IG_USER_ID;
  const name = user.username ?? user.id;
  const msgs = [...(c.messages?.data ?? [])].sort((a, b) => time(a.created_time) - time(b.created_time));
  const opening = norm(PRIVATE_MESSAGE);
  const botMids = new Set(row?.bot_mids ?? []);
  const botTexts = new Set([opening, ...(row?.log ?? []).map(e => norm(e.out)).filter(Boolean)]);
  const ours = (m: IgMsg) => m.from?.id === me;
  const isBot = (m: IgMsg) => botMids.has(m.id) || botTexts.has(norm(m.message));

  const open = msgs.find(m => ours(m) && norm(m.message) === opening);
  if (!row && !open) return null; // no la empezó el bot: no se mete
  if (row?.state === "humano") return null;
  // Otra revisión la está atendiendo ahora mismo (su respuesta todavía no está anotada): no tocarla
  if (!opts.dry && row?.claimed_at && Date.now() - time(row.claimed_at) < 120_000) return null;

  const save = (p: Record<string, unknown>) => dbCall("admin_ig_dm_save", { p_igsid: user.id, p });

  // Tú escribiste en la conversación: el bot se retira
  if (msgs.some(m => ours(m) && !isBot(m))) {
    if (opts.dry) return { user: name, action: "la llevas tú (escribiste en la conversación): el bot no responde" };
    if (!row) await dbCall("admin_ig_dm_claim", { p_igsid: user.id, p_username: user.username ?? null, p_thread_id: c.id, p_upto: new Date().toISOString() });
    await save({ state: "humano", release: true });
    return { user: name, action: "la llevas tú: el bot se retiró" };
  }

  const since = Math.max(time(row?.handled_at), time(open?.created_time ?? row?.opened_at));
  const fresh = msgs.filter(m => !ours(m) && time(m.created_time) > since);
  if (fresh.length === 0) return null;
  const newest = fresh[fresh.length - 1];
  const age = Date.now() - time(newest.created_time);
  const freshText = fresh.map(describe).join("\n");
  const state: DmState = row?.state ?? "abierto";

  if (!opts.dry && age < DM_RULES.settleSeconds * 1000) return { user: name, action: "esperando a que termine de escribir" };
  const claim = () => dbCall<boolean>("admin_ig_dm_claim", {
    p_igsid: user.id, p_username: user.username ?? null, p_thread_id: c.id, p_upto: newest.created_time,
  }).then(r => r.ok && r.data === true);
  const now = new Date().toISOString();
  const lines: ChatLine[] = msgs.map(m => ({ from: ours(m) ? "nosotros" : "cliente", text: describe(m) }));

  // Mensajes viejos (el bot estuvo apagado o caído): no responde tarde, te avisa a ti
  if (age > (opts.late ? 24 * 60 : DM_RULES.maxLateMinutes) * 60_000) {
    if (opts.dry) return { user: name, action: "mensaje viejo: no respondería" };
    if (!(await claim())) return null;
    await save({ last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "sin respuesta (mensaje viejo)" }, release: true });
    await notify({ title: `@${name} te escribió por Instagram`, body: freshText.slice(0, 140), url: "/admin?tab=instagram", tag: `dm-${user.id}` }, { key: `dm:${user.id}`, minutes: 60 }).catch(() => {});
    return { user: name, action: "mensaje viejo: te avisó a ti" };
  }

  // Ya dio su WhatsApp o pidió hablar contigo: el bot no responde, te avisa
  if (state === "lead" || state === "joshua") {
    if (opts.dry) return { user: name, action: `estado ${state}: te avisaría a ti sin responder` };
    if (!(await claim())) return null;
    const phone = state === "joshua" && !row?.phone ? findPhone(fresh.map(m => m.message ?? "").join("\n")) : null;
    await save({ last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "aviso a Joshua" }, release: true, ...(phone ? { phone } : {}) });
    if (phone) await createLead(user, row, phone, row?.business ?? null, row?.lang === "en" ? "en" : "es", lines);
    else await notify({ title: `@${name} te escribió por Instagram`, body: freshText.slice(0, 140), url: "/admin?tab=instagram", tag: `dm-${user.id}` }, { key: `dm:${user.id}`, minutes: 30 }).catch(() => {});
    return { user: name, action: phone ? "dio su WhatsApp: guardado en Contactos" : "te avisó (la conversación ya es tuya)" };
  }

  // Tope de respuestas: te la pasa a ti
  if ((row?.replies ?? 0) >= DM_RULES.maxReplies) {
    if (opts.dry) return { user: name, action: "llegó al tope de respuestas: te la pasaría a ti" };
    if (!(await claim())) return null;
    await save({ state: "joshua", last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "tope de respuestas" }, release: true });
    await notify({ title: `@${name} te necesita en Instagram`, body: `El bot ya respondió ${DM_RULES.maxReplies} veces. Último mensaje: ${freshText.slice(0, 100)}`, url: "/admin?tab=instagram", tag: `dm-${user.id}` }, { key: `dm:${user.id}`, minutes: 30 }).catch(() => {});
    return { user: name, action: "tope de respuestas: te la pasó" };
  }

  // Apartarla antes de pensar la respuesta, para no responder dos veces
  if (!opts.dry && !(await claim())) return null;

  const decision = await decide({
    username: user.username, comment: row?.comment_text, business: row?.business ?? null,
    demosSent: row?.demos ?? [], replies: row?.replies ?? 0, lines, pending: fresh.map(describe),
  });

  const sentDemos = row?.demos ?? [];
  const demo = decision.demo && !sentDemos.includes(decision.demo) ? decision.demo : null;
  // El número ya viene revisado: solo vale si la persona lo escribió (lib/igAi.ts)
  const phone = !row?.phone && phoneDigits(decision.phone) ? decision.phone : null;
  let text = decision.reply;
  if (text && demo) text += `\n\n👉 ${SITE_URL}/?demo=${demo}#demos`;
  const nextState: DmState = phone ? "lead" : decision.next === "joshua" ? "joshua" : decision.next === "terminar" ? "cerrado" : "conversando";

  if (opts.dry) return { user: name, action: `respondería (${decision.via}) → ${nextState}`, reply: text, decision };

  const sent = text ? await sendDm(user.id, text, page) : null;
  const ok = !sent || sent.ok;
  await save({
    ...(ok ? { state: nextState } : {}),
    ...(decision.business ? { business: decision.business } : {}),
    lang: decision.lang, thread_id: c.id, username: user.username ?? null,
    last_in: freshText, last_in_at: newest.created_time,
    ...(sent?.ok ? { last_out: text, last_out_at: new Date().toISOString(), add_reply: 1, ...(sent.mid ? { add_mid: sent.mid } : {}), ...(demo ? { add_demo: demo } : {}) } : {}),
    ...(phone ? { phone } : {}),
    add_log: { at: now, in: freshText, out: sent?.ok ? text : null, via: decision.via, ...(sent && !sent.ok ? { error: sent.error } : decision.error ? { error: decision.error.slice(0, 200) } : {}) },
    release: true,
  });

  if (!ok) {
    await notify({ title: `No pude responderle a @${name}`, body: `Instagram dijo: ${sent?.error}. Respóndele tú desde Instagram.`, url: "/admin?tab=instagram", tag: `dm-${user.id}` }, { key: `dm-fail:${user.id}`, minutes: 60 }).catch(() => {});
    return { user: name, action: `no se pudo enviar: ${sent?.error}` };
  }
  if (phone) await createLead(user, row, phone, decision.business ?? row?.business ?? null, decision.lang, [...lines, ...(text ? [{ from: "nosotros" as const, text }] : [])]);
  else if (nextState === "joshua") {
    await notify({ title: `@${name} te necesita en Instagram`, body: freshText.slice(0, 140), url: "/admin?tab=instagram", tag: `dm-${user.id}` }, { key: `dm:${user.id}`, minutes: 30 }).catch(() => {});
  }
  const what = text ? "respondió" : nextState === "joshua" ? "te la pasó a ti sin responder" : "no hacía falta responder";
  return { user: name, action: `${what} (${decision.via}) → ${nextState}`, reply: text };
}

/** Guarda el contacto en "Contactos" y te avisa al celular. */
async function createLead(user: { id: string; username?: string }, row: DmThread | null, phone: string, business: string | null, lang: string, lines: ChatLine[]) {
  const name = user.username ? `@${user.username}` : "Instagram";
  const comment = row?.comment_text ? `Comentó: «${row.comment_text}»\n\n` : "";
  await dbCall("admin_ig_dm_lead", {
    p_igsid: user.id, p_name: name, p_phone: phone, p_business: business, p_lang: lang,
    p_message: `${comment}Conversación por Instagram:\n${transcript(lines.filter(l => norm(l.text) !== norm(PRIVATE_MESSAGE)))}`,
  });
  await notify({
    title: "Nuevo contacto por Instagram",
    body: `${name}${business ? ` — ${business}` : ""}. WhatsApp: ${phone}`,
    url: "/admin?tab=contactos",
    tag: "lead",
  }).catch(() => {});
}
