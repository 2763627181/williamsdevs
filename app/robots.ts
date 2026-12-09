import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/icon/"], disallow: ["/admin", "/api/"] }], // /api/icon: el logo para Google
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
