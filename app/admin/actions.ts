"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, COOKIE, isLoggedIn, newSessionValue, rpc } from "@/lib/admin";
import { notify } from "@/lib/push";

export async function login(_prev: { error?: string; user?: string } | undefined, form: FormData) {
  const user = String(form.get("user") ?? ""), pass = String(form.get("pass") ?? "");
  if (!checkCredentials(user, pass)) {
    await new Promise(r => setTimeout(r, 700)); // frena intentos repetidos
    return { error: "Usuario o contraseña incorrectos.", user };
  }
  const s = newSessionValue();
  (await cookies()).set(COOKIE, s.value, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: s.maxAge });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

export async function updateLead(_prev: { ok?: boolean; error?: string } | undefined, form: FormData) {
  if (!(await isLoggedIn())) redirect("/admin/login");
  try {
    await rpc("admin_update_lead", {
      p_id: String(form.get("id")),
      p_status: String(form.get("status")),
      p_notes: String(form.get("notes") ?? ""),
    });
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
}

/** Guarda el celular que activó los avisos (la suscripción push del navegador). */
export async function savePushSubscription(sub: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }, device: string) {
  if (!(await isLoggedIn())) return { ok: false };
  const { endpoint, keys } = sub ?? {};
  if (!endpoint?.startsWith("https://") || !keys?.p256dh || !keys?.auth) return { ok: false };
  try {
    await rpc("admin_push_save", { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth, p_device: String(device).slice(0, 200) });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function removePushSubscription(endpoint: string) {
  if (!(await isLoggedIn())) return { ok: false };
  try {
    await rpc("admin_push_delete", { p_endpoint: endpoint });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** Enciende o pausa el bot de mensajes (DM) de Instagram. */
export async function setDmBot(on: boolean) {
  if (!(await isLoggedIn())) return { ok: false };
  try {
    await rpc("admin_dm_bot_set", { p_on: !!on });
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function sendTestPush() {
  if (!(await isLoggedIn())) return { sent: 0, total: 0 };
  return notify({ title: "Avisos activados ✅", body: "Así te van a llegar los contactos nuevos de la web y de Instagram.", url: "/admin", tag: "prueba" });
}

/** Guarda los precios aproximados que pueden dar Bit y el bot de Instagram. */
export async function savePriceGuide(_prev: { ok?: boolean; error?: string } | undefined, form: FormData) {
  if (!(await isLoggedIn())) return { error: "Tu sesión terminó. Vuelve a entrar." };
  const text = String(form.get("guide") ?? "").replace(/\r/g, "").slice(0, 4000);
  try {
    await rpc("admin_price_guide_set", { p_text: text });
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
}
