import { after } from "next/server";
import { notify } from "@/lib/push";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY;

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : null) || null;

export async function POST(req: Request) {
  if (!URL || !KEY) return Response.json({ ok: false }, { status: 500 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }

  const lead = {
    name: clip(body.name, 120),
    phone: clip(body.phone, 40),
    email: clip(body.email, 160),
    business: clip(body.business, 160),
    service: clip(body.service, 80),
    message: clip(body.message, 2000),
    lang: body.lang === "en" ? "en" : "es",
  };
  if (!lead.name || !lead.phone) return Response.json({ ok: false }, { status: 400 });

  const r = await fetch(`${URL}/rest/v1/leads`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(lead),
  });

  // Aviso al celular de Joshua, después de responderle al visitante
  if (r.ok) after(async () => {
    const what = `${lead.service ?? ""}${lead.business ? ` (${lead.business})` : ""}`.trim();
    await notify({
      title: "Nuevo contacto en la web",
      body: `${lead.name}${what ? ` — ${what}` : ""}. Tel: ${lead.phone}`,
      url: "/admin?tab=contactos",
      tag: "lead",
    }).catch(e => console.error("[lead] aviso", e));
  });

  return Response.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
