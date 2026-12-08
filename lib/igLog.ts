/** Registro de comentarios de Instagram (tabla ig_replies vía funciones admin_* de Supabase). */

/** Llama una función admin_* de Supabase sin lanzar errores: { ok, data }. */
export const dbCall = <T = unknown,>(fn: string, args: Record<string, unknown>) => call<T>(fn, args);

async function call<T>(fn: string, args: Record<string, unknown>): Promise<{ ok: boolean; data: T | null }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_KEY, token = process.env.ADMIN_DB_TOKEN;
  if (!url || !key || !token) return { ok: false, data: null };
  try {
    const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_token: token, ...args }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const text = await r.text();
    if (!r.ok) { console.error("[ig-log]", fn, r.status, text); return { ok: false, data: null }; }
    return { ok: true, data: text ? (JSON.parse(text) as T) : null };
  } catch (e) {
    console.error("[ig-log]", fn, e);
    return { ok: false, data: null };
  }
}

/** De estos comentarios, los que ya están en el registro. null = el registro no respondió (mejor no responder nada). */
export async function knownIds(ids: string[]): Promise<Set<string> | null> {
  if (ids.length === 0) return new Set();
  const r = await call<string[]>("admin_ig_known", { p_ids: ids });
  return r.ok && Array.isArray(r.data) ? new Set(r.data) : null;
}

/** Aparta el comentario antes de responderlo para que nunca se responda dos veces. true = hay que responderlo. */
export async function claim(c: { id: string; mediaId?: string; username?: string; text?: string; at?: string }): Promise<boolean> {
  const r = await call<boolean>("admin_ig_claim", {
    p_comment_id: c.id, p_media_id: c.mediaId ?? null, p_username: c.username ?? null, p_text: c.text ?? null, p_at: c.at ?? null,
  });
  return r.ok && r.data === true;
}

/** Historial de la persona: si ya se le respondió en esta publicación y si ya recibió el DM hace poco. null = no se pudo revisar. */
export async function personSeen(p: { username?: string; mediaId?: string; commentId: string; at?: string; dmDays: number }) {
  const r = await call<{ on_media: boolean; dm_recent: boolean }[]>("admin_ig_person", {
    p_username: p.username ?? null, p_media_id: p.mediaId ?? null, p_comment_id: p.commentId, p_at: p.at ?? null, p_dm_days: p.dmDays,
  });
  const row = r.ok && Array.isArray(r.data) ? r.data[0] : null;
  return row ? { onMedia: !!row.on_media, dmRecent: !!row.dm_recent } : null;
}

/** Guarda el resultado. dmOk/replyOk = null cuando no aplica o no se sabe. `at` = hora del comentario. Reintenta una vez. */
export async function logReply(r: { commentId: string; mediaId?: string; username?: string; text?: string; dmOk: boolean | null; replyOk: boolean | null; source: string; at?: string }) {
  const args = {
    p_comment_id: r.commentId, p_media_id: r.mediaId ?? null, p_username: r.username ?? null, p_text: r.text ?? null,
    p_dm_ok: r.dmOk, p_reply_ok: r.replyOk, p_source: r.source, p_at: r.at ?? null,
  };
  if ((await call("admin_log_ig_reply", args)).ok) return true;
  return (await call("admin_log_ig_reply", args)).ok;
}
