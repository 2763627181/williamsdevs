import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // La dirección vieja (williamsdevs.vercel.app) manda las páginas públicas al dominio propio.
  // /api y /admin siguen funcionando en las dos: Meta, el cron de Supabase y la app del panel en el celular los usan.
  async redirects() {
    return [
      // Enlaces viejos a una demo (/?demo=barberia#demos) llevan a su demo completa
      {
        source: "/",
        has: [{ type: "query" as const, key: "demo", value: "(?<demo>barberia|salon|prestamos|facturacion)" }],
        destination: "https://williamsdevs.app/demo/:demo",
        permanent: false,
      },
      ...["/", "/privacidad"].map(source => ({
        source,
        has: [{ type: "host" as const, value: "williamsdevs.vercel.app" }],
        destination: `https://williamsdevs.app${source}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
