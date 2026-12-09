import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Panel /admin — sesión y acceso a datos privados.
 *
 * Variables de entorno (Vercel):
 *   ADMIN_USER, ADMIN_PASSWORD   usuario y contraseña del panel
 *   ADMIN_SESSION_SECRET         firma de la cookie de sesión
 *   ADMIN_DB_TOKEN               token que piden las funciones admin_* de Supabase
 */

export const COOKIE = "wd_admin";
const SESSION_DAYS = 7;

function sign(value: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "").update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ha = createHmac("sha256", "cmp").update(a).digest();
  const hb = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(user: string, pass: string) {
  const u = process.env.ADMIN_USER, p = process.env.ADMIN_PASSWORD;
  if (!u || !p || !process.env.ADMIN_SESSION_SECRET) return false;
  return safeEqual(user.trim().toLowerCase(), u.toLowerCase()) && safeEqual(pass, p);
}

export function newSessionValue() {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  return { value: `${exp}.${sign(String(exp))}`, maxAge: SESSION_DAYS * 86400 };
}

export async function isLoggedIn() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v || !process.env.ADMIN_SESSION_SECRET) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

/** Llama una función admin_* de Supabase (RPC) con el token del servidor. */
export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_KEY;
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: process.env.ADMIN_DB_TOKEN, ...args }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}

export type Lead = {
  id: string; created_at: string; name: string | null; phone: string | null; email: string | null;
  business: string | null; service: string | null; message: string | null; lang: string | null;
  status: string; notes: string | null;
};

export type IgReply = {
  id: number; comment_id: string; media_id: string | null; username: string | null; comment_text: string | null;
  dm_ok: boolean | null; reply_ok: boolean | null; source: string | null; created_at: string;
};

export type BotStatus = { last_run: string | null; last_status: string | null; runs_24h: number; fails_24h: number; last_error?: string | null };

/** Bot de mensajes (DM) de Instagram: encendido o pausado, y su última revisión. */
export type DmBot = { enabled: boolean; last_run: string | null; last_error: string | null };

export type DmState = "abierto" | "conversando" | "lead" | "joshua" | "humano" | "cerrado";

/** Una conversación por DM que siguió el bot (tabla ig_threads). */
export type DmThread = {
  igsid: string; username: string | null; thread_id: string | null; state: DmState;
  business: string | null; demos: string[]; phone: string | null; lang: string | null; replies: number;
  summary: string | null; name: string | null; followup_at: string | null; followups: number;
  comment_text: string | null; opened_at: string | null; handled_at: string | null; claimed_at: string | null;
  last_in: string | null; last_in_at: string | null; last_out: string | null; last_out_at: string | null;
  bot_mids: string[];
  /** Historial corto: lo que escribió la persona (in) y las burbujas que mandó el bot (outs). */
  log: { at: string; in?: string | null; out?: string | null; outs?: string[]; via?: string; model?: string; error?: string }[];
  lead_id: string | null; created_at: string; updated_at: string;
};

export type IgAccount = { username?: string; followers_count?: number; media_count?: number; ok: boolean };

export async function igAccount(): Promise<IgAccount> {
  const id = process.env.IG_USER_ID, token = process.env.IG_ACCESS_TOKEN;
  if (!id || !token) return { ok: false };
  try {
    const host = process.env.IG_GRAPH_HOST || "graph.instagram.com";
    const r = await fetch(`https://${host}/v26.0/${id}?fields=username,followers_count,media_count`, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
    });
    if (!r.ok) return { ok: false };
    return { ok: true, ...(await r.json()) };
  } catch {
    return { ok: false };
  }
}

/** Una conversación del chat de la web con Bit (tabla web_chats). */
export type WebChat = {
  id: string; lang: string | null; messages: { role: "user" | "bot"; text: string; at?: string }[];
  summary: string | null; business: string | null; name: string | null; phone: string | null;
  user_msgs: number; off_topic: number; lead_id: string | null; created_at: string; updated_at: string;
};
