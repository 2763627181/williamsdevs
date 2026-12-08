import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { handleComment } from "@/lib/igBot";

/**
 * Webhook de Instagram.
 * GET  → Meta verifica la URL (hub.challenge).
 * POST → llega un comentario nuevo y se responde en público y por DM (reglas en lib/igBot.ts).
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

async function onComment(c: CommentValue) {
  const me = process.env.IG_USER_ID;
  if (!c.id || !c.from?.id || c.from.id === me) return; // nunca respondernos a nosotros mismos
  if (c.parent_id) return; // solo comentarios principales, no respuestas dentro de un hilo
  const outcome = await handleComment({ id: c.id, text: c.text, username: c.from.username, mediaId: c.media?.id }, "aviso de Meta");
  console.log("[instagram] @%s → %s", c.from.username ?? c.from.id, outcome);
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
  after(async () => { for (const c of comments) await onComment(c).catch(err => console.error("[instagram]", err)); });
  return new Response("EVENT_RECEIVED", { status: 200 });
}
