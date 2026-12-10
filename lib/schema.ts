import { OG_IMAGE, SITE_URL } from "./site";

/** Datos estructurados para Google: la empresa, la web y su fundador, enlazados entre sí por @id. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/joshua-steven-williams#person`;
export const SITE_ID = `${SITE_URL}/#website`;

export const BRAND_LINKS = ["https://instagram.com/williamsdevs_", "https://www.tiktok.com/@williamsdevs_", "https://www.facebook.com/1542931828895310"];

export const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "WilliamsDevs",
  alternateName: ["Williams Devs", "WilliamsDevs RD"],
  url: SITE_URL,
  logo: `${SITE_URL}/api/icon/512`,
  image: OG_IMAGE,
  description: "Páginas web, sistemas a la medida y agentes de inteligencia artificial para negocios en República Dominicana, Estados Unidos y España.",
  founder: { "@id": PERSON_ID },
  areaServed: [{ "@type": "Country", name: "República Dominicana" }, { "@type": "Country", name: "Estados Unidos" }, { "@type": "Country", name: "España" }],
  knowsAbout: ["Desarrollo de páginas web", "Sistemas para negocios", "Agentes de inteligencia artificial", "Facturación electrónica e-CF", "Automatizaciones"],
  contactPoint: { "@type": "ContactPoint", telephone: "+1-849-862-0269", contactType: "customer service", availableLanguage: ["Spanish", "English"] },
  sameAs: BRAND_LINKS,
};

export const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Joshua Steven Williams",
  alternateName: ["Joshua Williams", "Joshua S. Williams"],
  jobTitle: "CEO y fundador de WilliamsDevs",
  worksFor: { "@id": ORG_ID },
  url: `${SITE_URL}/joshua-steven-williams`,
  image: `${SITE_URL}/api/icon/512`,
  description: "Joshua Steven Williams es el CEO y fundador de WilliamsDevs, empresa que desarrolla páginas web, sistemas a la medida y agentes de inteligencia artificial para negocios.",
  knowsAbout: ["Next.js", "React", "TypeScript", "Desarrollo web", "Inteligencia artificial", "Sistemas para negocios"],
  sameAs: BRAND_LINKS,
};

export const WEBSITE = { "@type": "WebSite", "@id": SITE_ID, url: SITE_URL, name: "WilliamsDevs", inLanguage: ["es", "en"], publisher: { "@id": ORG_ID } };

export const ld = (...nodes: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
