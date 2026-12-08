"use client";
import { useEffect, useState } from "react";
import { removePushSubscription, savePushSubscription, sendTestPush } from "./actions";

/** "Avisos al celular": activa las notificaciones push del panel en este dispositivo. */

type State = "loading" | "unsupported" | "ios-install" | "off" | "on" | "denied";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const SCOPE = "/admin";

function keyBytes(b64url: string) {
  const b64 = (b64url + "=".repeat((4 - (b64url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

function deviceName() {
  const ua = navigator.userAgent;
  const kind = /iPhone|iPad|iPod/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Otro";
  return `${kind}, activado el ${new Date().toLocaleDateString("es-DO")}`;
}

export default function PushCard() {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    (async () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const installed = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !!VAPID;
      if (ios && !installed) return setState("ios-install");
      if (!supported) return setState("unsupported");
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: SCOPE });
      if (Notification.permission === "denied") return setState("denied");
      setState((await reg.pushManager.getSubscription()) ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function enable() {
    setBusy(true); setNote("");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setState(perm === "denied" ? "denied" : "off"); return; }
      await navigator.serviceWorker.register("/sw.js", { scope: SCOPE });
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription())
        ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) as BufferSource }));
      const saved = await savePushSubscription(JSON.parse(JSON.stringify(sub)), deviceName());
      if (!saved.ok) throw new Error("save");
      setState("on");
      const r = await sendTestPush();
      setNote(r.sent ? "Listo. Te acaba de llegar un aviso de prueba." : "Activados, pero el aviso de prueba no salió. Toca “Enviar prueba”.");
    } catch {
      setNote("No se pudieron activar. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true); setNote("");
    try {
      const sub = await (await navigator.serviceWorker.getRegistration(SCOPE))?.pushManager.getSubscription();
      if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe(); }
      setState("off");
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    const r = await sendTestPush().catch(() => ({ sent: 0 }));
    setNote(r.sent ? "Aviso enviado. Debe llegarte en segundos." : "No se pudo enviar el aviso.");
    setBusy(false);
  }

  const btn = "btn h-11 px-5 text-sm disabled:opacity-50";
  return (
    <div className="rounded-[22px] border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold">Avisos al celular</h2>
          <p className="mt-1 text-[15px] text-ink-soft">
            {state === "on" ? "Activados en este dispositivo." : "Te avisa al momento cuando entra un contacto nuevo o si el bot de Instagram se detiene."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {state === "off" && <button onClick={enable} disabled={busy} className={`${btn} btn-primary`}>{busy ? "Activando…" : "Activar avisos"}</button>}
          {state === "on" && <>
            <button onClick={test} disabled={busy} className={`${btn} btn-ghost`}>Enviar prueba</button>
            <button onClick={disable} disabled={busy} className={`${btn} btn-ghost`}>Desactivar</button>
          </>}
        </div>
      </div>
      {state === "ios-install" && (
        <p className="mt-3 rounded-xl bg-mist p-3 text-sm">
          En iPhone, primero agrega el panel a la pantalla de inicio: en Safari toca <b>Compartir</b> y luego <b>Agregar a inicio</b>. Abre el panel desde ese ícono y aquí te saldrá el botón para activar los avisos.
        </p>
      )}
      {state === "denied" && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Los avisos están bloqueados para esta página. Permítelos en los ajustes del navegador (Notificaciones) y vuelve a abrir el panel.
        </p>
      )}
      {state === "unsupported" && (
        <p className="mt-3 rounded-xl bg-mist p-3 text-sm">Este navegador no permite avisos. En Android ábrelo con Chrome; en iPhone, agrégalo a la pantalla de inicio.</p>
      )}
      {note && <p className="mt-3 text-sm font-semibold text-ink">{note}</p>}
    </div>
  );
}
