import { createHash } from "node:crypto";
import { after } from "next/server";
import { dbCall } from "@/lib/igLog";
import { notify } from "@/lib/push";
import { BIT_TEXT, bitReply, type Lang, type WebMsg } from "@/lib/webChat";

/**
 * Chat de Bit en la página web.
 * POST /api/chat { id, text, lang } → { reply }
 * - Solo acepta mensajes desde la misma página (no desde otros sitios).
 * - Límites por IP, por conversación y del sitio completo (función admin_chat_allow).
 * - La conversación se guarda en la base de datos (web_chats); el navegador solo manda el mensaje nuevo.
 * - Si alguien insiste en temas que no son de WilliamsDevs (3 veces), Bit deja de usar la IA en esa conversación.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type WebChat = {
  id: string; messages: WebMsg[]; summary: string | null; business: string | null; name: string | null;
  phone: string | null; user_msgs: number; off_topic: number; lead_id: string | null;
};

const MAX_TEXT = 600;
const MAX_STORED = 40;
const MAX_OFF_TOPIC = 3;

export async function POST(req: Request) {
  // Solo desde la página (el navegador manda Origin en los POST)
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let sameSite = false;
  try { sameSite = !!origin && !!host && new URL(origin).host === host; } catch {}
  if (!sameSite) return Response.json({ error: "forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null) as { id?: unknown; text?: unknown; lang?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  const lang: Lang = body?.lang === "en" ? "en" : "es";
  if (!/^[\w-]{8,64}$/.test(id) || !text) return Response.json({ error: "bad request" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "desconocida";
  const ipHash = createHash("sha256").update(`${ip}|${process.env.ADMIN_SESSION_SECRET ?? "wd"}`).digest("hex").slice(0, 32);

  const allow = await dbCall<string | null>("admin_chat_allow", { p_ip: ipHash, p_session: id });
  if (!allow.ok) return Response.json({ reply: BIT_TEXT.down[lang] });
  if (allow.data) return Response.json({ reply: allow.data === "minuto" ? BIT_TEXT.fast[lang] : BIT_TEXT.enough[lang], limited: true });

  const row = (await dbCall<WebChat[]>("admin_chat_get", { p_id: id })).data?.[0] ?? null;
  const now = new Date().toISOString();
  const history: WebMsg[] = [...(row?.messages ?? []), { role: "user", text, at: now }];

  // Insistió con temas que no son de WilliamsDevs: ya no se usa la IA en esta conversación
  if ((row?.off_topic ?? 0) >= MAX_OFF_TOPIC) {
    const reply = BIT_TEXT.stop[lang];
    await save(id, ipHash, lang, [...history, { role: "bot", text: reply, at: now }], { add_user: 1, add_off: 1 });
    return Response.json({ reply });
  }

  const d = await bitReply(history, { summary: row?.summary, phone: row?.phone, lang });
  await save(id, ipHash, d.lang, [...history, { role: "bot", text: d.reply, at: new Date().toISOString() }], {
    add_user: 1, add_off: d.onTopic ? 0 : 1,
    ...(d.summary ? { summary: d.summary } : {}), ...(d.business ? { business: d.business } : {}),
    ...(d.name ? { name: d.name } : {}), ...(d.phone ? { phone: d.phone } : {}),
  });

  // Dio su WhatsApp: contacto en el panel + aviso al celular (después de responder)
  if (d.phone && !row?.phone) {
    const phone = d.phone;
    after(async () => {
      const name = d.name ?? row?.name ?? null;
      const business = d.business ?? row?.business ?? null;
      const transcript = history.map(m => `${m.role === "user" ? "Cliente" : "Bit"}: ${m.text}`).join("\n").slice(-1500);
      await dbCall("admin_chat_lead", {
        p_id: id, p_name: name ?? "Chat de la web", p_phone: phone, p_business: business, p_lang: d.lang,
        p_message: [d.summary ? `Resumen: ${d.summary}` : null, `Conversación en el chat de la web:\n${transcript}`].filter(Boolean).join("\n\n"),
      });
      await notify({
        title: "Nuevo contacto por el chat de la web",
        body: `${name ?? "Alguien"}${d.summary ? `: ${d.summary}` : business ? ` — ${business}` : ""}. WhatsApp: ${phone}`.slice(0, 200),
        url: "/admin?tab=contactos",
        tag: "lead",
      }).catch(() => {});
    });
  }

  return Response.json({ reply: d.reply });
}

async function save(id: string, ipHash: string, lang: Lang, messages: WebMsg[], extra: Record<string, unknown>) {
  await dbCall("admin_chat_save", { p_id: id, p: { ip_hash: ipHash, lang, messages: messages.slice(-MAX_STORED), ...extra } });
}
