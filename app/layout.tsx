import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "@/components/I18n";

export const metadata: Metadata = {
  title: "WilliamsDevs — Páginas web, sistemas y agentes de IA",
  description: "Páginas web, sistemas para barberías, salones y préstamos, facturación electrónica e-CF y agentes de IA que atienden a tus clientes 24/7. RD, EE. UU. y España.",
  openGraph: {
    title: "WilliamsDevs — Webs, sistemas y agentes de IA",
    description: "Tecnología que hace crecer tu negocio. CEO: Joshua Steven Williams.",
    type: "website",
  },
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
      </body>
    </html>
  );
}
