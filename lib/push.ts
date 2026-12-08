import webpush from "web-push";
import { rpc } from "./admin";

/**
 * Avisos al celular de Joshua (notificaciones push del panel /admin).
 * Cada celular se activa desde el panel con "Activar avisos"; queda guardado en la tabla push_subscriptions.
 *
 * Variables de entorno (Vercel):
 *   NEXT_PUBLIC_VAPID_PUBLIC_KEY  clave pública (la usa el panel para suscribirse)
 *   VAPID_PRIVATE_KEY             clave privada (firma los avisos)
 *   VAPID_SUBJECT                 contacto, ej. mailto:underratedrd@gmail.com
 */

export type PushMessage = {
  title: string;
  body: string;
  /** Página que se abre al tocar el aviso, ej. /admin?tab=contactos */
  url?: string;
  /** Avisos con la misma etiqueta se reemplazan en vez de acumularse */
  tag?: string;
};

type Subscription = { endpoint: string; p256dh: string; auth: string; device: string | null };

export const listSubscriptions = () => rpc<Subscription[]>("admin_push_list").catch(() => [] as Subscription[]);

/**
 * Manda el aviso a todos los celulares activados. Devuelve cuántos lo recibieron.
 * Con `once` no se repite el mismo aviso antes de `minutes` (ej. "el bot no puede conectarse").
 */
export async function notify(msg: PushMessage, once?: { key: string; minutes: number }): Promise<{ sent: number; total: number }> {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return { sent: 0, total: 0 };
  const subs = await listSubscriptions();
  if (subs.length === 0) return { sent: 0, total: 0 };
  if (once && !(await rpc<boolean>("admin_alert_due", { p_key: once.key, p_every_minutes: once.minutes }).catch(() => false))) {
    return { sent: 0, total: subs.length };
  }

  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:underratedrd@gmail.com", pub, priv);
  const payload = JSON.stringify(msg);
  let sent = 0;
  await Promise.all(subs.map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" });
      sent++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // 404/410: ese celular ya no acepta avisos (se desactivaron o se borró el navegador)
      if (status === 404 || status === 410) await rpc("admin_push_delete", { p_endpoint: s.endpoint }).catch(() => {});
      else console.error("[push]", status, (e as { body?: string }).body ?? e);
    }
  }));
  return { sent, total: subs.length };
}
