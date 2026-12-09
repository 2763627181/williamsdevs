import type { Metadata } from "next";
import "@fontsource/barlow/400";
import "@fontsource/barlow/500";
import "@fontsource/barlow/600";
import "@fontsource/barlow/700";
import "@fontsource/big-shoulders-display/700";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/big-shoulders-display/900";
import BarberDemo from "@/components/demos/BarberDemo";
import { OG_IMAGE } from "@/lib/site";

const title = "Demo: sistema de citas para barberías — WilliamsDevs";
const description = "Prueba cómo tus clientes reservan su cita desde el celular y cómo te llega al instante, con recordatorio por WhatsApp y tarjeta de fidelidad.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/barberia" },
  openGraph: { type: "website", url: "/demo/barberia", siteName: "WilliamsDevs", locale: "es_DO", title, description, images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
};

export default function Page() {
  return <BarberDemo />;
}
