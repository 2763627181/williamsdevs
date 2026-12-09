import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import AgentChat from "@/components/AgentChat";
import Workflow from "@/components/Workflow";
import Stack from "@/components/Stack";
import Demos from "@/components/Demos";
import Projects from "@/components/Projects";
import Videos from "@/components/Videos";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import BitChat from "@/components/BitChat";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

/** Datos de la empresa para Google (nombre, logo, redes y contacto). */
const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "WilliamsDevs",
  url: SITE_URL,
  logo: `${SITE_URL}/api/icon/512`,
  image: OG_IMAGE,
  description: "Páginas web, sistemas a la medida y agentes de inteligencia artificial para negocios.",
  founder: { "@type": "Person", name: "Joshua Steven Williams", jobTitle: "CEO y fundador" },
  areaServed: [{ "@type": "Country", name: "República Dominicana" }, { "@type": "Country", name: "Estados Unidos" }, { "@type": "Country", name: "España" }],
  contactPoint: { "@type": "ContactPoint", telephone: "+1-849-862-0269", contactType: "customer service", availableLanguage: ["Spanish", "English"] },
  sameAs: ["https://instagram.com/williamsdevs_", "https://www.tiktok.com/@williamsdevs_"],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
      <Nav />
      <main>
        <Hero />
        <Services />
        <AgentChat />
        <Workflow />
        <Demos />
        <Projects />
        <Videos />
        <Stack />
        <Process />
        <Contact />
      </main>
      <Footer />
      <BitChat />
    </>
  );
}
