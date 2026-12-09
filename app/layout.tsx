import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "@/components/I18n";
import SiteAnalytics from "@/components/SiteAnalytics";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

const shareTitle = "WilliamsDevs — Tecnología que hace crecer tu negocio";
const shareText = "Páginas web, sistemas y agentes de IA que atienden a tus clientes mientras tú trabajas. RD, EE. UU. y España.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "WilliamsDevs — Páginas web, sistemas y agentes de IA",
  description: "Páginas web, sistemas a la medida y agentes de IA que atienden a tus clientes 24/7. Para barberías, salones, préstamos y más en República Dominicana, EE. UU. y España.",
  alternates: { canonical: "/" },
  // Vista previa al compartir el link (WhatsApp, Instagram, Facebook, X)
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "WilliamsDevs",
    locale: "es_DO",
    title: shareTitle,
    description: shareText,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg", alt: "WilliamsDevs: tecnología que hace crecer tu negocio, con Bit, el robot de la marca" }],
  },
  twitter: { card: "summary_large_image", title: shareTitle, description: shareText, images: [OG_IMAGE] },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans">
        <I18nProvider>{children}</I18nProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
