// Service worker del panel /admin: muestra los avisos al celular y abre el panel al tocarlos.
// No guarda nada en caché: el panel siempre carga en vivo.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "WilliamsDevs";
  event.waitUntil(
    (async () => {
      // El iPhone no muestra el aviso de la app que tienes abierta: se lo pasamos al panel para que lo enseñe adentro
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of windows) if (w.visibilityState === "visible") w.postMessage({ type: "push", title, body: data.body || "", url: data.url });
      await self.registration.showNotification(title, {
        body: data.body || "",
        icon: "/api/icon/192",
        badge: "/api/icon/96?badge=1",
        tag: data.tag,
        renotify: Boolean(data.tag),
        data: { url: data.url || "/admin" },
      });
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/admin", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of windows) {
        if (w.url.startsWith(self.location.origin + "/admin") && "focus" in w) {
          await w.focus();
          if ("navigate" in w) await w.navigate(url).catch(() => {});
          return;
        }
      }
      await self.clients.openWindow(url);
    })()
  );
});
