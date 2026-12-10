import type { Metadata } from "next";
import Link from "next/link";
import Bit from "@/components/Bit";
import { Logo } from "@/components/ui";
import { WHATSAPP } from "@/lib/dict";
import { ld, ORGANIZATION, PERSON, PERSON_ID } from "@/lib/schema";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

const title = "Joshua Steven Williams — CEO y fundador de WilliamsDevs";
const description = "Joshua Steven Williams es el CEO y fundador de WilliamsDevs: páginas web, sistemas a la medida y agentes de inteligencia artificial para negocios en República Dominicana, EE. UU. y España.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/joshua-steven-williams" },
  openGraph: { type: "profile", url: "/joshua-steven-williams", siteName: "WilliamsDevs", locale: "es_DO", title, description, firstName: "Joshua", lastName: "Williams", images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }] },
  twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
};

const PROFILE_PAGE = {
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/joshua-steven-williams`,
  url: `${SITE_URL}/joshua-steven-williams`,
  name: title,
  inLanguage: "es",
  mainEntity: { "@id": PERSON_ID },
};

const WORK = [
  ["Páginas web", "Webs rápidas y bonitas que se ven bien en el celular y traen clientes desde Google, Instagram y WhatsApp.", "/#servicios"],
  ["Sistemas para negocios", "Citas, ventas, inventario, préstamos y facturación electrónica e-CF, hechos a la medida de cómo trabaja cada negocio.", "/#demos"],
  ["Agentes de IA", "Asistentes que responden a los clientes las 24 horas por WhatsApp e Instagram y le pasan lo importante al dueño.", "/#agentes"],
] as const;

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(PROFILE_PAGE, PERSON, ORGANIZATION) }} />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <Link href="/" aria-label="WilliamsDevs, inicio"><Logo className="text-2xl" /></Link>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="btn btn-primary h-11 px-5 text-sm">Escríbeme</a>
      </header>

      <main className="text-ink">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-[1fr_auto] md:pt-16">
          <div>
            <p className="text-lg font-semibold text-brand">CEO y fundador de WilliamsDevs</p>
            <h1 className="h-display mt-3 text-[3.2rem] sm:text-7xl">Joshua Steven Williams</h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-soft">
              Soy desarrollador full stack y fundé WilliamsDevs para que cualquier negocio, desde una barbería hasta una financiera,
              tenga la misma tecnología que usan las empresas grandes: su página web, su sistema y un asistente que atiende a sus clientes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-primary h-13 px-6 py-3.5 text-base">Conoce WilliamsDevs</Link>
              <Link href="/#demos" className="btn btn-ghost h-13 px-6 py-3.5 text-base">Prueba una demo</Link>
            </div>
          </div>
          <div className="justify-self-center"><Bit size={220} /></div>
        </section>

        <section className="bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="h-display text-4xl sm:text-5xl">Lo que hago</h2>
            <div className="mt-10 divide-y divide-line border-y border-line">
              {WORK.map(([name, text, href]) => (
                <Link key={name} href={href} className="group grid gap-2 py-7 sm:grid-cols-[18rem_1fr] sm:gap-8">
                  <h3 className="font-display text-2xl font-bold group-hover:text-brand">{name}</h3>
                  <p className="text-lg leading-relaxed text-ink-soft">{text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 text-lg leading-relaxed text-ink-soft sm:px-6"><div className="max-w-3xl">
          <h2 className="h-display text-4xl text-ink sm:text-5xl">Sobre mí</h2>
          <p className="mt-6">
            Desde República Dominicana trabajo con negocios de RD, Estados Unidos y España. He hecho páginas web y sistemas para salones de belleza,
            servicios de impuestos, bienes raíces, préstamos, restaurantes, jardinería y distribución de productos.
          </p>
          <p className="mt-4">
            Trabajo con Next.js, React, TypeScript e inteligencia artificial, y me gusta que cada proyecto se vea distinto y se sienta hecho para
            ese negocio, no sacado de una plantilla. Puedes ver algunos en <Link href="/#proyectos" className="font-semibold text-brand underline-offset-4 hover:underline">proyectos reales</Link>.
          </p>
          <p className="mt-4">
            Si tienes un negocio y quieres ver cómo quedaría tu sistema, escríbeme por{" "}
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className="font-semibold text-brand underline-offset-4 hover:underline">WhatsApp al +1 (849) 862-0269</a>{" "}
            o en Instagram como <a href="https://instagram.com/williamsdevs_" target="_blank" rel="noopener" className="font-semibold text-brand underline-offset-4 hover:underline">@williamsdevs_</a>.
          </p>
        </div></section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-6 text-sm text-ink-soft sm:px-6">
          <span>© {new Date().getFullYear()} WilliamsDevs · Joshua Steven Williams</span>
          <Link href="/privacidad" className="hover:text-ink">Política de privacidad</Link>
        </div>
      </footer>
    </>
  );
}
