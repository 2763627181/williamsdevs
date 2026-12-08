"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, COOKIE, isLoggedIn, newSessionValue, rpc } from "@/lib/admin";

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
