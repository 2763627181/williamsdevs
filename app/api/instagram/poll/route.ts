import { matchesKeyword, pick, PRIVATE_MESSAGE, PUBLIC_REPLIES } from "@/lib/instagram";
import { logReply, wasReplied } from "@/lib/igLog";

/**
 * Plan B mientras Meta no envía los webhooks de comentarios:
 * revisa los comentarios recientes de @williamsdevs_ y responde a los que tengan la palabra clave.
 * Se llama cada minuto desde un cron (Supabase pg_cron). Protegido con IG_VERIFY_TOKEN.
 * GET /api/instagram/poll?key=IG_VERIFY_TOKEN
 *
 * Para no responder dos veces, revisa si @williamsdevs_ ya dejó una respuesta en ese comentario.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VERSION = "v26.0";
const MAX_AGE_MS = 6 * 24 * 60 * 60 * 1000; // Instagram permite el DM privado hasta 7 días después

type Reply = { username?: string };
type Comment = { id: string; text?: string; username?: string; timestamp?: string; from?: { id: string }; replies?: { data?: Reply[] } };
type Media = { id: string; comments?: { data?: Comment[] } };

const host = () => process.env.IG_GRAPH_HOST || "graph.instagram.com";

async function api(path: string, init?: RequestInit) {
  const r = await fetch(`https://${host()}/${VERSION}/${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.IG_ACCESS_TOKEN}` },
    cache: "no-store",
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) console.error("[instagram-poll]", path, r.status, JSON.stringify(body));
  return { ok: r.ok, body };
}

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!process.env.IG_VERIFY_TOKEN || key !== process.env.IG_VERIFY_TOKEN) return new Response("Forbidden", { status: 403 });
  const me = process.env.IG_USER_ID;
  if (!me || !process.env.IG_ACCESS_TOKEN) return Response.json({ ok: false, error: "not configured" });

  const res = await api(`${me}/media?fields=id,comments.limit(50){id,text,username,timestamp,from,replies{username}}&limit=10`);
  if (!res.ok) return Response.json({ ok: false }, { status: 502 });

  const myName = (await api(`${me}?fields=username`)).body?.username as string | undefined;
  const now = Date.now();
  const answered: string[] = [];
  const logged: string[] = [];

  for (const m of (res.body?.data ?? []) as Media[]) {
    for (const c of m.comments?.data ?? []) {
      if (!matchesKeyword(c.text)) continue;
      if (c.from?.id === me || (myName && c.username === myName)) continue;
      if (c.timestamp && now - new Date(c.timestamp).getTime() > MAX_AGE_MS) continue;
      const answeredOnIg = (c.replies?.data ?? []).some(r => r.username === myName);
      if (await wasReplied(c.id)) continue; // ya está en el registro
      if (answeredOnIg) {
        // Ya tiene respuesta de @williamsdevs_ pero no está en el registro (p. ej. respondido antes de existir el registro):
        // se anota sin volver a escribirle.
        await logReply({ commentId: c.id, mediaId: m.id, username: c.username, text: c.text, dmOk: null, replyOk: true, source: "respondido (registro posterior)", at: c.timestamp });
        logged.push(c.username ?? c.id);
        continue;
      }

      const dm = await api(`${me}/messages`, { method: "POST", body: JSON.stringify({ recipient: { comment_id: c.id }, message: { text: PRIVATE_MESSAGE } }) });
      const reply = await api(`${c.id}/replies`, { method: "POST", body: JSON.stringify({ message: pick(PUBLIC_REPLIES) }) });
      await logReply({ commentId: c.id, mediaId: m.id, username: c.username, text: c.text, dmOk: dm.ok, replyOk: reply.ok, source: "revisión automática" });
      if (reply.ok || dm.ok) { answered.push(c.username ?? c.id); console.log("[instagram-poll] respondido a @%s", c.username); }
    }
  }
  return Response.json({ ok: true, answered, logged });
}
