"use client";
import { track } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gEvent, GTAG_ID } from "@/lib/gtag";

/**
 * Visitas y clics de la web (Vercel Web Analytics: sin cookies y sin datos de quién es la persona).
 * Eventos: "WhatsApp", "Instagram" y "TikTok" (con el lugar donde tocaron), "Demo", "Proyecto",
 * "Abrió Bit", "Escribió a Bit" y "Formulario enviado". El panel (/admin) no se cuenta.
 * Además carga la etiqueta de Google (Analytics + Ads) y le manda los clics a WhatsApp ("contact")
 * y los formularios ("generate_lead") para medir las conversiones de los anuncios.
 */

/** Dónde está el enlace que tocaron: bit, menu, flotante, el id de la sección (inicio, contacto…) o pie. */
function where(el: Element) {
  if (el.closest("[role=dialog]")) return "bit";
  if (el.closest("nav, header")) return "menu";
  if (el.classList.contains("wa-float")) return "flotante";
  const section = el.closest("section[id]");
  if (section) return section.id;
  if (el.closest("footer")) return "pie";
  return "otro";
}

export default function SiteAnalytics() {
  const admin = usePathname()?.startsWith("/admin");
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (!el || location.pathname.startsWith("/admin")) return;
      // Botones marcados en el código: data-track="Demo" data-track-info="barberia"
      const name = el.getAttribute("data-track");
      if (name) {
        const info = el.getAttribute("data-track-info");
        track(name, info ? { cual: info } : undefined);
        return;
      }
      const href = el instanceof HTMLAnchorElement ? el.href : "";
      const net = /wa\.me|whatsapp\.com/.test(href) ? "WhatsApp" : /instagram\.com/.test(href) ? "Instagram" : /tiktok\.com/.test(href) ? "TikTok" : null;
      if (net) {
        track(net, { lugar: where(el) });
        gEvent(net === "WhatsApp" ? "contact" : "social_click", { method: net, lugar: where(el) });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      <Analytics beforeSend={event => (new URL(event.url).pathname.startsWith("/admin") ? null : event)} />
      {!admin && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GTAG_ID}');`}
          </Script>
        </>
      )}
    </>
  );
}
