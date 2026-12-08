import { DM_COOLDOWN_DAYS, PRIVATE_MESSAGE, PUBLIC_REPLIES, PUBLIC_THANKS, pick, shouldRespond } from "./instagram";
import { claim, dbCall, logReply, personSeen } from "./igLog";

/** Lógica del bot de Instagram, compartida por el webhook de Meta y la revisión de cada minuto. */

const VERSION = "v26.0";
const host = () => process.env.IG_GRAPH_HOST || "graph.instagram.com";

/**
 * Llamada a la Graph API. GET si no hay body, POST si lo hay.
 * Usa el token del sistema; `token` permite usar otro (el de la página, para leer y enviar DMs).
 */
export async function graph(path: string, body?: Record<string, unknown>, token = process.env.IG_ACCESS_TOKEN) {
  try {
    const r = await fetch(`https://${host()}/${VERSION}/${path}`, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) console.error("[instagram]", path.split("?")[0], r.status, JSON.stringify(data));
    return { ok: r.ok, body: data };
  } catch (e) {
    console.error("[instagram]", path.split("?")[0], e);
    return { ok: false, body: null };
  }
}

/** Cómo queda anotado cada caso en el registro (el panel /admin los muestra). */
export const SOURCE = {
  thanks: "solo gracias (ya tenía DM)",
  skipped: "omitido (ya se le respondió en esta publicación)",
  manual: "ya tenía respuesta en Instagram",
};

export type IncomingComment = {
  id: string;
  text?: string;
  username?: string;
  mediaId?: string;
  /** Hora del comentario (ISO). */
  at?: string;
  /** @williamsdevs_ ya dejó una respuesta debajo de este comentario. */
  answeredOnIg?: boolean;
};

/**
 * Responde un comentario: DM privado + respuesta pública.
 * Para que Instagram no lo vea como spam:
 *  - El DM llega una sola vez por persona cada DM_COOLDOWN_DAYS días; si vuelve a comentar en otra publicación, solo se le dan las gracias.
 *  - Si la misma persona comenta varias veces en la misma publicación, se le responde una sola vez.
 *  - Si @williamsdevs_ ya le respondió a mano, no se le vuelve a responder.
 * Devuelve qué pasó, en pocas palabras.
 */
export async function handleComment(c: IncomingComment, via: string): Promise<string> {
  if (!shouldRespond(c.text)) return "no aplica";
  if (!(await claim(c))) return "ya en el registro";
  const base = { commentId: c.id, mediaId: c.mediaId, username: c.username, text: c.text, at: c.at };

  if (c.answeredOnIg) {
    await logReply({ ...base, dmOk: null, replyOk: true, source: SOURCE.manual });
    return "ya tenía respuesta";
  }

  const seen = await personSeen({ username: c.username, mediaId: c.mediaId, commentId: c.id, at: c.at, dmDays: DM_COOLDOWN_DAYS });
  if (!seen) return "no se pudo revisar el historial (se reintenta en unos minutos)";

  if (seen.onMedia) {
    await logReply({ ...base, dmOk: null, replyOk: null, source: SOURCE.skipped });
    return "omitido: ya se le respondió en esta publicación";
  }

  if (seen.dmRecent) {
    const reply = await graph(`${c.id}/replies`, { message: pick(PUBLIC_THANKS) });
    await logReply({ ...base, dmOk: null, replyOk: reply.ok, source: SOURCE.thanks });
    return `solo gracias ${reply.ok ? "✓" : "✕"}`;
  }

  // Instagram permite un solo DM por comentario, dentro de los 7 días siguientes
  const dm = await graph(`${process.env.IG_USER_ID}/messages`, { recipient: { comment_id: c.id }, message: { text: PRIVATE_MESSAGE } });
  // Se anota la conversación para que el bot de mensajes la siga cuando la persona responda (lib/igDm.ts)
  const igsid = dm.body?.recipient_id as string | undefined;
  if (dm.ok && igsid) {
    await dbCall("admin_ig_dm_open", { p_igsid: igsid, p_username: c.username ?? null, p_comment: c.text ?? null, p_mid: dm.body?.message_id ?? null, p_at: null });
  }
  const reply = await graph(`${c.id}/replies`, { message: pick(PUBLIC_REPLIES) });
  await logReply({ ...base, dmOk: dm.ok, replyOk: reply.ok, source: via });
  return `DM ${dm.ok ? "✓" : "✕"} · respuesta ${reply.ok ? "✓" : "✕"}`;
}
