import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource/barlow/400";
import "@fontsource/barlow/500";
import "@fontsource/barlow/600";
import "@fontsource/barlow/700";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/big-shoulders-display/900";
import "@fontsource/instrument-serif/400";
import "@fontsource/jost/400";
import "@fontsource/jost/500";
import "@fontsource/jost/600";
import "@fontsource/jost/700";
import "@fontsource-variable/archivo/wdth";
import DemoByType from "@/components/demos/DemoByType";
import { DEMO12_SLUGS, getDemo12 } from "@/lib/demos12";
import { OG_IMAGE } from "@/lib/site";

/** Demos por tipo de negocio (ferretería, colmado, gimnasio…): /demo/<negocio>. */
export const dynamicParams = false;
export function generateStaticParams() {
  return DEMO12_SLUGS.map(negocio => ({ negocio }));
}

export async function generateMetadata({ params }: { params: Promise<{ negocio: string }> }): Promise<Metadata> {
  const cfg = getDemo12((await params).negocio);
  if (!cfg) return {};
  const title = `Demo: sistema para ${cfg.kind_es.toLowerCase()} — WilliamsDevs`;
  const url = `/demo/${cfg.slug}`;
  return {
    title, description: cfg.meta, alternates: { canonical: url },
    openGraph: { type: "website", url, siteName: "WilliamsDevs", locale: "es_DO", title, description: cfg.meta, images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
  };
}

export default async function Page({ params }: { params: Promise<{ negocio: string }> }) {
  const cfg = getDemo12((await params).negocio);
  if (!cfg) notFound();
  return <DemoByType cfg={cfg} />;
}
