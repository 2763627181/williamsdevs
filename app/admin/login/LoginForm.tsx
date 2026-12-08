"use client";
import { useActionState } from "react";
import Bit from "@/components/Bit";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const field = "w-full rounded-xl border-2 border-line bg-white px-4 py-3.5 text-ink outline-none transition focus:border-brand";
  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex flex-col items-center text-center">
        <Bit size={90} wave={false} />
        <h1 className="h-display mt-3 text-4xl text-ink">Panel</h1>
        <p className="mt-1 text-ink-soft">WilliamsDevs</p>
      </div>
      <form action={action} className="grid gap-3 rounded-[22px] border border-line bg-white p-6 shadow-[0_30px_70px_-40px_rgb(11_27_58/.35)]">
        <label className="text-sm font-semibold text-ink" htmlFor="user">Usuario</label>
        <input id="user" name="user" autoComplete="username" required defaultValue={state?.user} key={state?.user} className={field} />
        <label className="mt-1 text-sm font-semibold text-ink" htmlFor="pass">Contraseña</label>
        <input id="pass" name="pass" type="password" autoComplete="current-password" required className={field} />
        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700" role="alert">{state.error}</p>}
        <button disabled={pending} className="btn btn-primary mt-2 h-12 text-base">{pending ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}
