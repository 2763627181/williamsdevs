import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth";
import LoansDemo from "@/components/demos/LoansDemo";
import { OG_IMAGE } from "@/lib/site";

const title = "Demo: sistema para negocios de préstamos — WilliamsDevs";
const description = "Prueba cómo tu cobrador registra los pagos en la calle y cómo ves al instante lo cobrado, la mora y tu cartera.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/prestamos" },
  openGraph: { type: "website", url: "/demo/prestamos", siteName: "WilliamsDevs", locale: "es_DO", title, description, images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
};

export default function Page() {
  return <LoansDemo />;
}
