/**
 * Diagnóstico de la conexión con Instagram (protegido con IG_VERIFY_TOKEN).
 * GET /api/instagram/check?key=IG_VERIFY_TOKEN            → revisa token, cuenta, página y suscripciones
 * GET /api/instagram/check?key=IG_VERIFY_TOKEN&subscribe=1 → además suscribe la cuenta a los webhooks
 * Nunca devuelve tokens.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VERSION = "v26.0";

async function call(host: string, path: string, token = process.env.IG_ACCESS_TOKEN, method = "GET") {
  try {
    const r = await fetch(`https://${host}/${VERSION}/${path}`, { method, headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const text = await r.text();
    let body: unknown = text;
    try { body = JSON.parse(text); } catch {}
    return { status: r.status, body };
  } catch (e) {
    return { status: 0, body: String(e) };
  }
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  if (!process.env.IG_VERIFY_TOKEN || params.get("key") !== process.env.IG_VERIFY_TOKEN) return new Response("Forbidden", { status: 403 });
  const id = process.env.IG_USER_ID;
  const host = process.env.IG_GRAPH_HOST || "graph.instagram.com";

  const accounts = await call(host, "me/accounts?fields=id,name,access_token,instagram_business_account");
  const list = ((accounts.body as { data?: { id: string; name: string; access_token?: string; instagram_business_account?: { id: string } }[] })?.data) ?? [];
  const page = list.find(p => p.instagram_business_account?.id === id);

  const out: Record<string, unknown> = {
    config: { host, hasToken: !!process.env.IG_ACCESS_TOKEN, hasSecret: !!process.env.IG_APP_SECRET, igUserId: id },
    igAccount: await call(host, `${id}?fields=id,username`),
    page: page ? { id: page.id, name: page.name, hasPageToken: !!page.access_token } : { error: accounts.body },
    recentComments: await call(host, `${id}/media?fields=id,comments_count,comments{id,text,username,timestamp}&limit=3`),
  };

  if (params.get("subscribe") === "1") {
    out.subscribeIg = await call(host, `${id}/subscribed_apps?subscribed_fields=comments,messages`, undefined, "POST");
    if (page?.access_token) out.subscribePage = await call(host, `${page.id}/subscribed_apps?subscribed_fields=feed,messages`, page.access_token, "POST");
  }
  out.subscribedIg = await call(host, `${id}/subscribed_apps`);
  if (page?.access_token) out.subscribedPage = await call(host, `${page.id}/subscribed_apps`, page.access_token);
  return Response.json(out);
}
