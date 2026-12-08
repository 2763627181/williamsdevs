import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { matchesKeyword, pick, PRIVATE_MESSAGE, PUBLIC_REPLIES } from "@/lib/instagram";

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

type CommentValue = { id: string; text?: string; from?: { id: string; username?: string }; parent_id?: string };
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

/**
 * Con graph.facebook.com los mensajes se envían desde la página de Facebook unida al Instagram,
 * con el token de esa página (se obtiene del token del usuario del sistema y se guarda en memoria).
 */
let pageCache: { id: string; token: string } | null = null;
async function getPage() {
  if (pageCache) return pageCache;
  const r = await fetch(`https://graph.facebook.com/${VERSION}/me/accounts?fields=id,access_token,instagram_business_account`, {
    headers: { Authorization: `Bearer ${process.env.IG_ACCESS_TOKEN}` }, cache: "no-store",
  });
  if (!r.ok) { console.error("[instagram] me/accounts", r.status, await r.text()); return null; }
  const data = (await r.json()) as { data?: { id: string; access_token?: string; instagram_business_account?: { id: string } }[] };
  const page = data.data?.find(p => p.instagram_business_account?.id === process.env.IG_USER_ID && p.access_token);
  if (page?.access_token) pageCache = { id: page.id, token: page.access_token };
  return pageCache;
}

async function sendPrivateReply(commentId: string, text: string) {
  const body = { recipient: { comment_id: commentId }, message: { text } };
  if (host() === "graph.facebook.com") {
    const page = await getPage();
    if (page && (await graph(`${page.id}/messages`, body, page.token))) return true;
  }
  return graph(`${process.env.IG_USER_ID}/messages`, body);
}

async function handleComment(c: CommentValue) {
  const me = process.env.IG_USER_ID;
  if (!c.id || !c.from?.id || c.from.id === me) return; // nunca respondernos a nosotros mismos
  if (c.parent_id) return; // solo comentarios principales, no respuestas dentro de un hilo
  if (!matchesKeyword(c.text)) return;

  // 1) DM privado (Instagram permite uno por comentario, dentro de 7 días)
  await sendPrivateReply(c.id, PRIVATE_MESSAGE);
  // 2) Respuesta pública debajo del comentario
  await graph(`${c.id}/replies`, { message: pick(PUBLIC_REPLIES) });
  console.log("[instagram] respondido a @%s", c.from.username ?? c.from.id);
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"))) return new Response("Invalid signature", { status: 401 });
  if (!process.env.IG_ACCESS_TOKEN || !process.env.IG_USER_ID) return new Response("Not configured", { status: 200 });

  let data: Payload;
  try { data = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }

  const comments = (data.entry ?? []).flatMap(e => (e.changes ?? []).filter(ch => ch.field === "comments").map(ch => ch.value));
  // Responder a Meta enseguida y hacer el trabajo justo después
  after(async () => { for (const c of comments) await handleComment(c).catch(err => console.error("[instagram]", err)); });
  return new Response("EVENT_RECEIVED", { status: 200 });
}
