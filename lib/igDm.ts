import type { DmState, DmThread } from "./admin";
import { decide, findPhone, phoneDigits, rdHour, type ChatLine, type Decision } from "./igAi";
import { graph } from "./igBot";
import { dbCall } from "./igLog";
import { PRIVATE_MESSAGE } from "./instagram";
import { notify } from "./push";

/**
 * Bot de mensajes de Instagram: sigue la conversación que empezó el DM automático de los comentarios.
 *
 * Cada minuto (desde /api/instagram/poll) revisa las conversaciones recientes de @williamsdevs_. Si la persona
 * escribió, la IA le contesta (lib/igAi.ts) como alguien del equipo: conoce su negocio, entiende qué necesita y le
 * pide su WhatsApp para que Joshua le prepare una demo. Cuando lo da, queda en "Contactos" y te llega un aviso.
 * Si deja de responder, le escribe UN seguimiento unas horas después (solo de día y dentro de las 24 horas
 * que permite Instagram).
 *
 * El bot nunca se mete donde no debe:
 *  - Solo conversaciones que empezó el bot (las que abrió el DM de un comentario).
 *  - Si tú escribes en la conversación desde Instagram, el bot se retira para siempre de esa conversación.
 *  - Si la persona pide hablar contigo, deja de responder y te avisa.
 *  - Máximo DM_RULES.maxReplies respuestas por conversación.
 */
export const DM_RULES = {
  /** Respuestas máximas del bot por conversación (seguimientos incluidos). Después te la pasa a ti. */
  maxReplies: 25,
  /** No responde mensajes más viejos que esto (minutos): si el bot estuvo apagado o caído, te avisa a ti. */
  maxLateMinutes: 90,
  /** Espera a que la persona termine de escribir: su último mensaje debe tener al menos estos segundos. */
  settleSeconds: 12,
  /** Seguimiento: horas de silencio (después de la última respuesta del bot) antes de escribirle de nuevo. */
  followUpAfterHours: 4,
  /** Instagram solo deja escribir hasta 24 h después del último mensaje de la persona (se deja margen). */
  followUpWindowHours: 23,
  /** Horario de RD en que se mandan seguimientos (no de madrugada). */
  followUpFrom: 9,
  followUpUntil: 20.5,
  /** Conversaciones que atiende como máximo en cada revisión. */
  maxPerRun: 10,
  /** Tiempo que puede tardar una conversación (la IA + "escribiendo…" + los mensajes). */
  perThreadMs: 35_000,
};

type IgMsg = {
  id: string; created_time: string; from?: { id?: string; username?: string }; message?: string;
  attachments?: { data?: Record<string, unknown>[] }; shares?: unknown; story?: unknown; is_unsupported?: boolean;
};
type IgConvo = { id: string; updated_time?: string; participants?: { data?: { id: string; username?: string }[] }; messages?: { data?: IgMsg[] } };
type Page = { id: string; token: string };

export type DmReport = { user: string; action: string; messages?: string[]; decision?: Decision };

/** Si la IA no respondió en esta revisión (sin créditos, caída…): se anota y se te avisa. */
let aiFailure: string | null = null;

/* ---------- Acceso a la página de Facebook (las conversaciones se leen con su token) ---------- */

let pageCache: (Page & { at: number }) | null = null;

export async function pageAccess() {
  if (pageCache && Date.now() - pageCache.at < 30 * 60_000) return pageCache;
  const r = await graph("me/accounts?fields=id,access_token,instagram_business_account");
  const list = (r.body?.data ?? []) as { id: string; access_token?: string; instagram_business_account?: { id: string } }[];
  const page = list.find(p => p.instagram_business_account?.id === process.env.IG_USER_ID);
  if (!page?.access_token) return null;
  pageCache = { id: page.id, token: page.access_token, at: Date.now() };
  return pageCache;
}

/* ---------- Enviar como una persona: "visto", "escribiendo…" y mensajes cortos ---------- */

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** "Visto" o "escribiendo…" en el chat de la persona (si Instagram no lo acepta, no pasa nada). */
async function senderAction(igsid: string, action: "mark_seen" | "typing_on" | "typing_off") {
  await graph(`${process.env.IG_USER_ID}/messages`, { recipient: { id: igsid }, sender_action: action }).catch(() => null);
}

/** Envía un DM normal (la persona ya escribió, así que estamos dentro de las 24 horas). */
async function sendDm(igsid: string, text: string, page: Page) {
  const body = { recipient: { id: igsid }, message: { text } };
  const first = await graph(`${process.env.IG_USER_ID}/messages`, body);
  // Si Meta no lo acepta desde la cuenta de Instagram, se intenta desde la página
  const r = !first.ok && first.body ? await graph(`${page.id}/messages`, body, page.token) : first;
  const error = r.ok ? undefined : String(first.body?.error?.message ?? r.body?.error?.message ?? "Instagram no respondió");
  return { ok: r.ok, mid: r.body?.message_id as string | undefined, error };
}

/** Manda las burbujas una por una, con "escribiendo…" y una pausa según lo largo de cada mensaje. */
async function sendBubbles(igsid: string, bubbles: string[], page: Page) {
  const sent: string[] = [];
  const mids: string[] = [];
  for (const [i, text] of bubbles.entries()) {
    if (i > 0) {
      await senderAction(igsid, "typing_on");
      await sleep(Math.min(3500, 700 + text.length * 28));
    }
    const r = await sendDm(igsid, text, page);
    if (!r.ok) return { ok: sent.length > 0, sent, mids, error: r.error };
    sent.push(text);
    if (r.mid) mids.push(r.mid);
  }
  return { ok: true, sent, mids, error: undefined as string | undefined };
}

/* ---------- Revisión de conversaciones ---------- */

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const time = (s: string | null | undefined) => (s ? Date.parse(s) : 0);

/** El mensaje en palabras (los que no tienen texto se describen, para que la IA entienda qué pasó). null = mensaje vacío. */
function describe(m: IgMsg): string | null {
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
  return null; // Instagram a veces crea mensajes vacíos (al mandar un número, por ejemplo): se ignoran
}

function transcript(lines: ChatLine[], max = 1500) {
  const s = lines.map(l => `${l.from === "cliente" ? "Cliente" : "Bot"}: ${l.text}`).join("\n");
  return s.length > max ? "…" + s.slice(-max) : s;
}

/** deadline = hora límite (ms) para terminar; la función de Vercel se corta a los 120 s. */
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

  // Instagram a veces responde "Please reduce the amount of data" cuando hay muchas conversaciones con fotos o videos:
  // entonces se pide menos (menos conversaciones y menos mensajes por conversación) hasta que conteste.
  let r: Awaited<ReturnType<typeof graph>> = { ok: false, body: null } as Awaited<ReturnType<typeof graph>>;
  for (const [convos, msgs] of [[25, 20], [12, 12], [6, 8], [3, 6]]) {
    const fields = `id,updated_time,participants,messages.limit(${msgs}){id,created_time,from,message,attachments,shares,story,is_unsupported}`;
    r = await graph(`${page.id}/conversations?platform=instagram&fields=${fields}&limit=${convos}`, undefined, page.token);
    // También se pide menos si Instagram no contestó a tiempo (body vacío = se agotó la espera de 15 s)
    if (r.ok || (r.body && !/reduce the amount of data/i.test(String(r.body?.error?.message ?? "")))) break;
    if (Date.now() > deadline - 20_000) break;
  }
  if (!r.ok) {
    pageCache = null;
    // Una sola vez sin respuesta suele ser Instagram lento: se anota y se reintenta en el próximo minuto sin avisar al celular
    if (!r.body) {
      if (!opts.dry) await dbCall("admin_dm_ran", { p_error: "Instagram tardó en responder; se reintenta en el próximo minuto" });
      return { ok: false, error: "Instagram tardó en responder", done };
    }
    return fail(`Instagram no dejó leer los mensajes: ${String(r.body?.error?.message ?? "sin respuesta")}`);
  }

  // Últimas 24 h: para responder y para los seguimientos
  const convos = ((r.body?.data ?? []) as IgConvo[])
    .filter(c => started - time(c.updated_time) < 24 * 3_600_000)
    .map(c => ({ c, user: c.participants?.data?.find(p => p.id !== me) }))
    .filter((x): x is { c: IgConvo; user: { id: string; username?: string } } => !!x.user?.id);

  const rows = await dbCall<DmThread[]>("admin_ig_threads_get", { p_ids: convos.map(x => x.user.id) });
  if (!rows.ok) return fail("No se pudo leer el registro de conversaciones.");
  const byId = new Map((rows.data ?? []).map(t => [t.igsid, t]));

  // Varias conversaciones a la vez (cada una tarda por el "escribiendo…"), hasta maxPerRun respuestas por revisión
  let handled = 0;
  aiFailure = null;
  const queue = [...convos];
  const worker = async () => {
    while (queue.length && handled < DM_RULES.maxPerRun && Date.now() + DM_RULES.perThreadMs <= deadline) {
      const { c, user } = queue.shift()!;
      try {
        const rep = await handleThread(c, user, byId.get(user.id) ?? null, page, opts);
        if (rep) { done.push(rep); if (rep.messages) handled++; }
      } catch (e) {
        console.error("[ig-dm] @%s", user.username, e);
        done.push({ user: user.username ?? user.id, action: `error: ${e instanceof Error ? e.message : e}` });
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  if (!opts.dry) {
    const aiError = aiFailure ? "La IA no respondió y el bot usó respuestas básicas. Revisa los créditos de AI Gateway en Vercel." : null;
    await dbCall("admin_dm_ran", { p_error: aiError });
    if (aiError) await notify({ title: "La IA del bot de mensajes no responde", body: "El bot sigue con respuestas básicas. Revisa los créditos de AI Gateway en Vercel.", url: "/admin?tab=instagram", tag: "bot-dm" }, { key: "ig_ai", minutes: 360 }).catch(() => {});
  }
  for (const d of done) console.log("[ig-dm] @%s → %s", d.user, d.action);
  return { ok: true, done };
}

async function handleThread(c: IgConvo, user: { id: string; username?: string }, row: DmThread | null, page: Page, opts: Opts): Promise<DmReport | null> {
  const me = process.env.IG_USER_ID;
  const handle = user.username ?? user.id;
  const msgs = [...(c.messages?.data ?? [])]
    .filter(m => describe(m) !== null)
    .sort((a, b) => time(a.created_time) - time(b.created_time));
  const opening = norm(PRIVATE_MESSAGE);
  const botMids = new Set(row?.bot_mids ?? []);
  const botTexts = new Set([opening, ...(row?.log ?? []).flatMap(e => [e.out, ...(e.outs ?? [])]).map(norm).filter(Boolean)]);
  const ours = (m: IgMsg) => m.from?.id === me;
  const isBot = (m: IgMsg) => botMids.has(m.id) || botTexts.has(norm(m.message));

  const open = msgs.find(m => ours(m) && norm(m.message) === opening);
  if (!row && !open) return null; // no la empezó el bot: no se mete
  if (row?.state === "humano") return null;
  // Otra revisión la está atendiendo ahora mismo (su respuesta todavía no está anotada): no tocarla
  if (!opts.dry && row?.claimed_at && Date.now() - time(row.claimed_at) < 120_000) return null;

  const save = (p: Record<string, unknown>) => dbCall("admin_ig_dm_save", { p_igsid: user.id, p });
  const tell = (title: string, body: string, key: string, minutes = 30, url = "/admin?tab=instagram") =>
    notify({ title, body: body.slice(0, 170), url, tag: `dm-${user.id}` }, { key, minutes }).catch(() => {});

  // Tú escribiste en la conversación: el bot se retira
  if (msgs.some(m => ours(m) && !isBot(m))) {
    if (opts.dry) return { user: handle, action: "la llevas tú (escribiste en la conversación): el bot no responde" };
    if (!row) await dbCall("admin_ig_dm_claim", { p_igsid: user.id, p_username: user.username ?? null, p_thread_id: c.id, p_upto: new Date().toISOString() });
    await save({ state: "humano", release: true });
    return { user: handle, action: "la llevas tú: el bot se retiró" };
  }

  const lines: ChatLine[] = msgs.map(m => ({ from: ours(m) ? "nosotros" : "cliente", text: describe(m)!, at: m.created_time }));
  const state: DmState = row?.state ?? "abierto";
  const since = Math.max(time(row?.handled_at), time(open?.created_time ?? row?.opened_at));
  const fresh = msgs.filter(m => !ours(m) && time(m.created_time) > since);
  const ctxBase = {
    username: user.username, name: row?.name ?? null, comment: row?.comment_text, summary: row?.summary ?? null,
    business: row?.business ?? null, phone: row?.phone ?? null, replies: row?.replies ?? 0, lines,
  };

  if (fresh.length === 0) return followUp(c, user, row, page, opts, msgs, ctxBase, isBot);

  const newest = fresh[fresh.length - 1];
  const age = Date.now() - time(newest.created_time);
  const freshText = fresh.map(m => describe(m)!).join("\n");
  if (!opts.dry && age < DM_RULES.settleSeconds * 1000) return { user: handle, action: "esperando a que termine de escribir" };
  const claim = () => dbCall<boolean>("admin_ig_dm_claim", {
    p_igsid: user.id, p_username: user.username ?? null, p_thread_id: c.id, p_upto: newest.created_time,
  }).then(r => r.ok && r.data === true);
  const now = new Date().toISOString();

  // Mensajes viejos (el bot estuvo apagado o caído): no responde tarde, te avisa a ti
  if (age > (opts.late ? 24 * 60 : DM_RULES.maxLateMinutes) * 60_000) {
    if (opts.dry) return { user: handle, action: "mensaje viejo: no respondería" };
    if (!(await claim())) return null;
    await save({ last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "sin respuesta (mensaje viejo)" }, release: true });
    await tell(`@${handle} te escribió por Instagram`, freshText, `dm:${user.id}`, 60);
    return { user: handle, action: "mensaje viejo: te avisó a ti" };
  }

  // Pidió hablar contigo: el bot no responde, te avisa (y si manda su número, lo guarda)
  if (state === "joshua") {
    if (opts.dry) return { user: handle, action: "te toca a ti: te avisaría sin responder" };
    if (!(await claim())) return null;
    const phone = !row?.phone ? findPhone(fresh.map(m => m.message ?? "").join("\n")) : null;
    await save({ last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "aviso a Joshua" }, release: true, ...(phone ? { phone } : {}) });
    if (phone) await createLead(user, row, { phone, business: row?.business ?? null, lang: row?.lang ?? "es", name: row?.name ?? null, summary: row?.summary ?? null }, lines);
    else await tell(`@${handle} te escribió por Instagram`, freshText, `dm:${user.id}`);
    return { user: handle, action: phone ? "dio su WhatsApp: guardado en Contactos" : "te avisó (la conversación es tuya)" };
  }

  // Tope de respuestas: te la pasa a ti
  if ((row?.replies ?? 0) >= DM_RULES.maxReplies) {
    if (opts.dry) return { user: handle, action: "llegó al tope de respuestas: te la pasaría a ti" };
    if (!(await claim())) return null;
    await save({ state: "joshua", last_in: freshText, last_in_at: newest.created_time, add_log: { at: now, in: freshText, out: null, via: "tope de respuestas" }, release: true });
    await tell(`@${handle} te necesita en Instagram`, `El bot ya respondió ${DM_RULES.maxReplies} veces. Último mensaje: ${freshText}`, `dm:${user.id}`);
    return { user: handle, action: "tope de respuestas: te la pasó" };
  }

  // Apartarla antes de pensar la respuesta (para no responder dos veces), y que vea "visto" y "escribiendo…"
  if (!opts.dry) {
    if (!(await claim())) return null;
    await senderAction(user.id, "mark_seen");
    await senderAction(user.id, "typing_on");
  }

  const decision = await decide({ ...ctxBase, mode: "responder", pending: fresh.map(m => describe(m)!) });
  if (decision.via === "reglas" && decision.error) aiFailure = decision.error;
  // El número ya viene revisado: solo vale si la persona lo escribió (lib/igAi.ts)
  const phone = !row?.phone && phoneDigits(decision.phone) ? decision.phone : null;
  const bubbles = decision.messages;
  const nextState: DmState = phone ? "lead"
    : decision.next === "joshua" ? "joshua"
    : state === "lead" ? "lead" // ya es contacto: sigue siéndolo
    : decision.next === "terminar" ? "cerrado" : "conversando";

  if (opts.dry) return { user: handle, action: `respondería (${decision.via}${decision.model ? ` · ${decision.model}` : ""}) → ${nextState}`, messages: bubbles, decision };

  const sent = bubbles.length ? await sendBubbles(user.id, bubbles, page) : null;
  if (!sent) await senderAction(user.id, "typing_off");
  const ok = !sent || sent.ok;
  const out = sent?.sent.join("\n\n") ?? null;
  await save({
    ...(ok ? { state: nextState } : {}),
    ...(decision.business ? { business: decision.business } : {}),
    ...(decision.summary ? { summary: decision.summary } : {}),
    ...(decision.name ? { name: decision.name } : {}),
    ...(phone ? { phone } : {}),
    lang: decision.lang, thread_id: c.id, username: user.username ?? null,
    last_in: freshText, last_in_at: newest.created_time,
    ...(sent?.sent.length ? { last_out: out, last_out_at: new Date().toISOString(), add_reply: 1, add_mids: sent.mids } : {}),
    add_log: {
      at: now, in: freshText, out, outs: sent?.sent ?? [], via: decision.via, ...(decision.model ? { model: decision.model } : {}),
      ...(sent?.error ? { error: sent.error } : decision.error ? { error: decision.error.slice(0, 200) } : {}),
    },
    release: true,
  });

  if (!ok) {
    await tell(`No pude responderle a @${handle}`, `Instagram dijo: ${sent?.error}. Respóndele tú desde Instagram.`, `dm-fail:${user.id}`, 60);
    return { user: handle, action: `no se pudo enviar: ${sent?.error}` };
  }
  const who = decision.name ? `${decision.name} (@${handle})` : `@${handle}`;
  if (phone) {
    await createLead(user, row, { phone, business: decision.business ?? row?.business ?? null, lang: decision.lang, name: decision.name ?? row?.name ?? null, summary: decision.summary ?? row?.summary ?? null },
      [...lines, ...(sent?.sent ?? []).map(text => ({ from: "nosotros" as const, text }))]);
  } else if (nextState === "joshua") {
    await tell(`${who} te necesita en Instagram`, `${freshText}${decision.summary ? ` — ${decision.summary}` : ""}`, `dm:${user.id}`);
  } else if (state === "lead") {
    await tell(`${who} te escribió por Instagram`, `${freshText} (ya te dio su WhatsApp: ${row?.phone})`, `dm:${user.id}`);
  }
  const what = sent?.sent.length ? `respondió (${sent.sent.length} ${sent.sent.length === 1 ? "mensaje" : "mensajes"})` : nextState === "joshua" ? "te la pasó a ti sin responder" : "no hacía falta responder";
  return { user: handle, action: `${what} (${decision.via}) → ${nextState}`, messages: sent?.sent ?? [] };
}

/** Si la persona dejó de responder: UN seguimiento después de unas horas, de día y dentro de las 24 h de Instagram. */
async function followUp(
  c: IgConvo, user: { id: string; username?: string }, row: DmThread | null, page: Page, opts: Opts,
  msgs: IgMsg[], ctxBase: Omit<Parameters<typeof decide>[0], "pending" | "mode">, isBot: (m: IgMsg) => boolean,
): Promise<DmReport | null> {
  if (!row || row.state !== "conversando" || row.replies >= DM_RULES.maxReplies) return null;
  const last = msgs[msgs.length - 1];
  const lastTheirs = [...msgs].reverse().find(m => m.from?.id !== process.env.IG_USER_ID);
  if (!last || !lastTheirs || last.from?.id !== process.env.IG_USER_ID || !isBot(last)) return null;
  const now = Date.now();
  const hour = 3_600_000;
  if (now - time(last.created_time) < DM_RULES.followUpAfterHours * hour) return null;
  if (now - time(lastTheirs.created_time) > DM_RULES.followUpWindowHours * hour) return null;
  if (row.followup_at && time(row.followup_at) >= time(lastTheirs.created_time)) return null; // ya se le escribió desde la última vez
  const h = rdHour();
  if (h < DM_RULES.followUpFrom || h > DM_RULES.followUpUntil) return null;

  const handle = user.username ?? user.id;
  if (opts.dry) {
    const d = await decide({ ...ctxBase, mode: "seguimiento", pending: [] });
    return { user: handle, action: `le haría un seguimiento (${d.via})`, messages: d.messages.slice(0, 2), decision: d };
  }
  const claimed = await dbCall<boolean>("admin_ig_dm_followup_claim", { p_igsid: user.id }).then(r => r.ok && r.data === true);
  if (!claimed) return null;
  const decision = await decide({ ...ctxBase, mode: "seguimiento", pending: [] });
  const bubbles = decision.via === "ia" ? decision.messages.slice(0, 2) : [];
  if (bubbles.length) await senderAction(user.id, "typing_on");
  const sent = bubbles.length ? await sendBubbles(user.id, bubbles, page) : null;
  await dbCall("admin_ig_dm_save", {
    p_igsid: user.id,
    p: {
      ...(sent?.sent.length ? { last_out: sent.sent.join("\n\n"), last_out_at: new Date().toISOString(), add_reply: 1, add_followup: 1, add_mids: sent.mids } : {}),
      ...(decision.summary ? { summary: decision.summary } : {}),
      add_log: { at: new Date().toISOString(), in: null, out: sent?.sent.join("\n\n") ?? null, outs: sent?.sent ?? [], via: "seguimiento", ...(sent?.error ? { error: sent.error } : {}) },
      release: true,
    },
  });
  return { user: handle, action: sent?.sent.length ? "le escribió un seguimiento" : "seguimiento sin enviar", messages: sent?.sent ?? [] };
}

/** Guarda el contacto en "Contactos" y te avisa al celular. */
async function createLead(
  user: { id: string; username?: string }, row: DmThread | null,
  info: { phone: string; business: string | null; lang: string; name: string | null; summary: string | null },
  lines: ChatLine[],
) {
  const handle = user.username ? `@${user.username}` : "Instagram";
  const display = info.name ? `${info.name} (${handle})` : handle;
  const parts = [
    info.summary ? `Resumen: ${info.summary}` : null,
    row?.comment_text ? `Comentó: «${row.comment_text}»` : null,
    `Conversación por Instagram:\n${transcript(lines.filter(l => norm(l.text) !== norm(PRIVATE_MESSAGE)))}`,
  ].filter(Boolean);
  await dbCall("admin_ig_dm_lead", {
    p_igsid: user.id, p_name: display, p_phone: info.phone, p_business: info.business, p_lang: info.lang === "en" ? "en" : "es",
    p_message: parts.join("\n\n"),
  });
  await notify({
    title: "Nuevo contacto por Instagram",
    body: `${display}${info.summary ? `: ${info.summary}` : info.business ? ` — ${info.business}` : ""}. WhatsApp: ${info.phone}`.slice(0, 200),
    url: "/admin?tab=contactos",
    tag: "lead",
  }).catch(() => {});
}
