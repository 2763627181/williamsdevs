/** Registro de comentarios de Instagram respondidos (tabla ig_replies vía funciones admin_* de Supabase). */

async function call(fn: string, args: Record<string, unknown>) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_KEY, token = process.env.ADMIN_DB_TOKEN;
  if (!url || !key || !token) return null;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_token: token, ...args }),
      cache: "no-store",
    });
    if (!r.ok) { console.error("[ig-log]", fn, r.status, await r.text()); return null; }
    const text = await r.text();
    return text ? JSON.parse(text) : null;
  } catch (e) {
    console.error("[ig-log]", fn, e);
    return null;
  }
}

export async function wasReplied(commentId: string): Promise<boolean> {
  return (await call("admin_ig_replied", { p_comment_id: commentId })) === true;
}

/** Guarda un comentario respondido. dmOk = null cuando no se sabe si salió el DM. `at` = hora del comentario (opcional). */
export async function logReply(r: { commentId: string; mediaId?: string; username?: string; text?: string; dmOk: boolean | null; replyOk: boolean; source: string; at?: string }) {
  await call("admin_log_ig_reply", {
    p_comment_id: r.commentId, p_media_id: r.mediaId ?? null, p_username: r.username ?? null, p_text: r.text ?? null,
    p_dm_ok: r.dmOk, p_reply_ok: r.replyOk, p_source: r.source, p_at: r.at ?? null,
  });
}
