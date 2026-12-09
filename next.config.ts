import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // La dirección vieja (williamsdevs.vercel.app) manda las páginas públicas al dominio propio.
  // /api y /admin siguen funcionando en las dos: Meta, el cron de Supabase y la app del panel en el celular los usan.
  async redirects() {
    return ["/", "/privacidad"].map(source => ({
      source,
      has: [{ type: "host" as const, value: "williamsdevs.vercel.app" }],
      destination: `https://williamsdevs.app${source}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
