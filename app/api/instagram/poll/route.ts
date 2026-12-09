import { after } from "next/server";
import { graph, handleComment } from "@/lib/igBot";
import { pollDms } from "@/lib/igDm";
import { knownIds } from "@/lib/igLog";
import { MAX_AGE_DAYS, shouldRespond } from "@/lib/instagram";
import { notify } from "@/lib/push";

/**
 * Plan B mientras Meta no envía los webhooks de comentarios: revisa los comentarios recientes de @williamsdevs_
 * y responde los nuevos. Se llama cada minuto desde un cron (Supabase pg_cron). Protegido con IG_VERIFY_TOKEN.
 * Después de responder, en segundo plano, el bot de mensajes sigue las conversaciones por DM (lib/igDm.ts).
 *   GET /api/instagram/poll?key=IG_VERIFY_TOKEN          revisa y responde
 *   GET /api/instagram/poll?key=IG_VERIFY_TOKEN&dry=1    solo dice a quién respondería, sin responder
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_PER_RUN = 30; // si hay más, el resto se responde en la revisión siguiente (al minuto)
const TIME_BUDGET_MS = 50_000;

type Comment = { id: string; text?: string; username?: string; timestamp?: string; from?: { id: string }; replies?: { data?: { username?: string }[] } };
type Media = { id: string; comments?: { data?: Comment[] } };

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  if (!process.env.IG_VERIFY_TOKEN || params.get("key") !== process.env.IG_VERIFY_TOKEN) return new Response("Forbidden", { status: 403 });
  const me = process.env.IG_USER_ID;
  if (!me || !process.env.IG_ACCESS_TOKEN) return Response.json({ ok: false, error: "not configured" });
  const started = Date.now();
  // Los DMs se atienden después de responder al cron (la IA puede tardar unos segundos)
  if (!params.get("dry")) after(() => pollDms({ deadline: started + 110_000 }).then(() => {}, e => console.error("[ig-dm]", e)));

  const res = await graph(`${me}/media?fields=id,comments.limit(50){id,text,username,timestamp,from,replies{username}}&limit=10`);
  if (!res.ok) {
    const error = String(res.body?.error?.message ?? "Instagram no respondió");
    // Aviso al celular, máximo uno cada 6 horas mientras siga fallando
    await notify(
      { title: "El bot de Instagram está detenido", body: /access blocked/i.test(error) ? "Meta bloqueó el acceso de la app. Abre el panel para ver qué hacer." : `Instagram respondió con error: ${error}`, url: "/admin?tab=instagram", tag: "bot" },
      { key: "ig_api", minutes: 360 },
    ).catch(() => {});
    return Response.json({ ok: false, error }, { status: 502 });
  }
  const myName = (await graph(`${me}?fields=username`)).body?.username as string | undefined;

  const time = (c: Comment) => (c.timestamp ? new Date(c.timestamp).getTime() : started);
  const fresh = ((res.body?.data ?? []) as Media[])
    .flatMap(m => (m.comments?.data ?? []).map(c => ({ ...c, mediaId: m.id })))
    .filter(c => c.from?.id !== me && !(myName && c.username === myName)) // nunca respondernos a nosotros mismos
    .filter(c => started - time(c) <= MAX_AGE_DAYS * 864e5)
    .filter(c => shouldRespond(c.text));

  const known = await knownIds(fresh.map(c => c.id));
  if (!known) return Response.json({ ok: false, error: "registro no disponible" }, { status: 503 });
  // Del más viejo al más nuevo, para que el primer comentario de cada persona sea el que recibe el DM
  const todo = fresh.filter(c => !known.has(c.id)).sort((a, b) => time(a) - time(b));

  if (params.get("dry")) return Response.json({ ok: true, dry: true, pending: todo.map(c => ({ username: c.username, text: c.text, at: c.timestamp })) });

  const done: string[] = [];
  for (const c of todo.slice(0, MAX_PER_RUN)) {
    if (Date.now() - started > TIME_BUDGET_MS) break;
    const answeredOnIg = !!myName && (c.replies?.data ?? []).some(r => r.username === myName);
    const outcome = await handleComment({ id: c.id, text: c.text, username: c.username, mediaId: c.mediaId, at: c.timestamp, answeredOnIg }, "revisión automática");
    done.push(`@${c.username ?? c.id}: ${outcome}`);
    console.log("[instagram-poll] @%s → %s", c.username, outcome);
  }
  return Response.json({ ok: true, pending: todo.length - done.length, done });
}
