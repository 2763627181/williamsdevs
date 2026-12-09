import type { Metadata } from "next";
import "@fontsource/instrument-serif/400";
import "@fontsource/instrument-serif/400-italic";
import "@fontsource/jost/400";
import "@fontsource/jost/500";
import "@fontsource/jost/600";
import SalonDemo from "@/components/demos/SalonDemo";
import { OG_IMAGE } from "@/lib/site";

const title = "Demo: sistema de citas para salones de belleza — WilliamsDevs";
const description = "Prueba cómo tus clientas reservan uno o varios servicios con su estilista, separan la cita con un depósito y cómo te llega al instante.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/salon" },
  openGraph: { type: "website", url: "/demo/salon", siteName: "WilliamsDevs", locale: "es_DO", title, description, images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
};

export default function Page() {
  return <SalonDemo />;
}
