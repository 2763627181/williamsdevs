import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { matchesKeyword, pick, PRIVATE_MESSAGE, PUBLIC_REPLIES } from "@/lib/instagram";
import { logReply, wasReplied } from "@/lib/igLog";

/**
 * Webhook de Instagram.
 * GET  → Meta verifica la URL (hub.challenge).
 * POST → llega un comentario nuevo; si tiene la palabra clave, se responde en público y por DM.
 *
 * Variables de entorno (en Vercel):
 *   IG_VERIFY_TOKEN  texto secreto que también se pone en Meta al configurar el webhook
 *   IG_APP_SECRET    "App secret" de la app de Meta (para comprobar que el aviso viene de Meta)
 *   IG_ACCESS_TOKEN  token de acceso de la cuenta de Instagram
 *   IG_USER_ID       ID de la cuenta de Instagram (@williamsdevs_)
 *   IG_GRAPH_HOST    graph.instagram.com (por defecto) o graph.facebook.com, según el tipo de token
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VERSION = "v26.0";
const host = () => process.env.IG_GRAPH_HOST || "graph.instagram.com";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  console.log("[instagram] verificación de Meta:", p.get("hub.mode"));
  const ok = p.get("hub.mode") === "subscribe" && !!process.env.IG_VERIFY_TOKEN && p.get("hub.verify_token") === process.env.IG_VERIFY_TOKEN;
  return ok ? new Response(p.get("hub.challenge") ?? "", { status: 200 }) : new Response("Forbidden", { status: 403 });
}

function validSignature(raw: string, header: string | null) {
  const secret = process.env.IG_APP_SECRET;
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const got = header.slice(7);
  return got.length === expected.length && timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

type CommentValue = { id: string; text?: string; from?: { id: string; username?: string }; parent_id?: string; media?: { id: string } };
type Payload = { object?: string; entry?: { id: string; changes?: { field: string; value: CommentValue }[] }[] };

async function graph(path: string, body: Record<string, unknown>, token = process.env.IG_ACCESS_TOKEN) {
  const r = await fetch(`https://${host()}/${VERSION}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!r.ok) console.error("[instagram]", path, r.status, await r.text());
  return r.ok;
}

/** DM privado al que comentó (probado: funciona con el token de usuario del sistema en graph.facebook.com). */
async function sendPrivateReply(commentId: string, text: string) {
  return graph(`${process.env.IG_USER_ID}/messages`, { recipient: { comment_id: commentId }, message: { text } });
}

async function handleComment(c: CommentValue) {
  const me = process.env.IG_USER_ID;
  if (!c.id || !c.from?.id || c.from.id === me) return; // nunca respondernos a nosotros mismos
  if (c.parent_id) return; // solo comentarios principales, no respuestas dentro de un hilo
  if (!matchesKeyword(c.text)) return;

  if (await wasReplied(c.id)) return;

  // 1) DM privado (Instagram permite uno por comentario, dentro de 7 días)
  const dmOk = await sendPrivateReply(c.id, PRIVATE_MESSAGE);
  // 2) Respuesta pública debajo del comentario
  const replyOk = await graph(`${c.id}/replies`, { message: pick(PUBLIC_REPLIES) });
  await logReply({ commentId: c.id, mediaId: c.media?.id, username: c.from.username, text: c.text, dmOk, replyOk, source: "aviso de Meta" });
  console.log("[instagram] respondido a @%s", c.from.username ?? c.from.id);
}

export async function POST(req: Request) {
  const raw = await req.text();
  console.log("[instagram] aviso recibido:", raw.slice(0, 500));
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"))) { console.warn("[instagram] firma inválida"); return new Response("Invalid signature", { status: 401 }); }
  if (!process.env.IG_ACCESS_TOKEN || !process.env.IG_USER_ID) return new Response("Not configured", { status: 200 });

  let data: Payload;
  try { data = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }

  const comments = (data.entry ?? []).flatMap(e => (e.changes ?? []).filter(ch => ch.field === "comments").map(ch => ch.value));
  // Responder a Meta enseguida y hacer el trabajo justo después
  after(async () => { for (const c of comments) await handleComment(c).catch(err => console.error("[instagram]", err)); });
  return new Response("EVENT_RECEIVED", { status: 200 });
}
