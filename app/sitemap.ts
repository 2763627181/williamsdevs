import type { MetadataRoute } from "next";
import { DEMO12_SLUGS } from "@/lib/demos12";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/joshua-steven-williams`, changeFrequency: "monthly", priority: 0.8 },
    ...["barberia", "salon", "prestamos", "facturacion", ...DEMO12_SLUGS].map(d => ({ url: `${SITE_URL}/demo/${d}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
