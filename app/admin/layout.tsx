import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Panel — WilliamsDevs",
  robots: { index: false, follow: false },
  // Para instalar el panel en el celular como app (y recibir avisos en iPhone)
  manifest: "/admin.webmanifest",
  icons: { apple: "/api/icon/180" },
  appleWebApp: { capable: true, title: "WD Panel", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#f5f8fc" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-paper text-ink">{children}</div>;
}
