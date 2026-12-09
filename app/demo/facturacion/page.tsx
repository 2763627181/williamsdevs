import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans/400";
import "@fontsource/ibm-plex-sans/500";
import "@fontsource/ibm-plex-sans/600";
import "@fontsource/ibm-plex-sans/700";
import "@fontsource/ibm-plex-mono/400";
import "@fontsource/ibm-plex-mono/600";
import InvoiceDemo from "@/components/demos/InvoiceDemo";
import { OG_IMAGE } from "@/lib/site";

const title = "Demo: facturación electrónica e-CF — WilliamsDevs";
const description = "Prueba cómo se hace una factura desde el celular, se emite el comprobante electrónico (e-CF) y cómo se actualizan tus ventas, el ITBIS y el inventario.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/facturacion" },
  openGraph: { type: "website", url: "/demo/facturacion", siteName: "WilliamsDevs", locale: "es_DO", title, description, images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
};

export default function Page() {
  return <InvoiceDemo />;
}
