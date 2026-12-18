"use client";
import { useI18n } from "./I18n";
import { Icon, SectionHead } from "./ui";

/**
 * Proyectos reales de clientes. Las capturas viven en la rama "media" del repo (proyectos/*.jpg),
 * las toma una GitHub Action a partir de proyectos/urls.txt y las sirve jsDelivr fijadas a un commit.
 * Para agregar uno: sumarlo a urls.txt en la rama media, esperar las capturas, actualizar CDN y esta lista,
 * y su texto en lib/dict.ts (projects.items, mismo orden).
 */
const CDN = "https://cdn.jsdelivr.net/gh/2763627181/williamsdevs@f57100ad7021c90b89bed44c0dd220edc6c65634/proyectos";

const PROJECTS = [
  { slug: "glow-beauty-center", name: "Glow Beauty Center", url: "https://glow-beauty-center.vercel.app" },
  { slug: "first-capital", name: "First Capital Business Solutions", url: "https://first-capital-business-solutions.vercel.app" },
  { slug: "quick-mow", name: "Quick Mow LLC", url: "https://quick-mow-llc.vercel.app" },
  { slug: "don-moya-carnes", name: "Don Moya Carnes & Más", url: "https://don-moya-carnes.vercel.app" },
  { slug: "paradise-homes-rd", name: "Paradise Homes RD", url: "https://paradise-homes-rd-web.vercel.app" },
  { slug: "prestamos-basic", name: "Préstamos Basic", url: "https://prestamos-basic.williamsdevs.app" },
];

export default function Projects() {
  const { t } = useI18n();
  return (
    <section id="proyectos" className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead title={t.projects.title} sub={t.projects.sub} />
        <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Project key={p.slug} {...p} {...t.projects.items[i]} live={t.projects.live} featured={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Project({ slug, name, url, kind, desc, live, featured }: { slug: string; name: string; url: string; kind: string; desc: string; live: string; featured: boolean }) {
  const host = url.replace(/^https?:\/\//, "");
  return (
    <a href={url} target="_blank" rel="noopener" data-track="Proyecto" data-track-info={slug}
      className={`group grid gap-6 focus-visible:outline-offset-8 ${featured ? "md:col-span-2 lg:grid-cols-[.8fr_2fr] lg:items-center lg:gap-14" : ""}`}>
      {/* Pantallas: la web en computadora y, encima, cómo se ve en el celular */}
      <div className={`relative pb-7 pr-7 sm:pb-9 sm:pr-10 ${featured ? "lg:order-2" : ""}`}>
        <div className="overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_30px_70px_-40px_rgb(11_27_58/.45)] transition duration-300 group-hover:-translate-y-1">
          <div className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5">
            <span className="h-2.5 w-2.5 flex-none rounded-full bg-[#ff6b6b]" /><span className="h-2.5 w-2.5 flex-none rounded-full bg-[#ffd166]" /><span className="h-2.5 w-2.5 flex-none rounded-full bg-[#06d6a0]" />
            <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-paper px-3 py-1 text-center text-[11px] text-ink-soft sm:text-xs">{host}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${CDN}/${slug}-900.jpg`} srcSet={`${CDN}/${slug}-900.jpg 900w, ${CDN}/${slug}.jpg 1600w`}
            sizes={featured ? "(min-width: 1024px) 860px, 100vw" : "(min-width: 768px) 46vw, 100vw"}
            width={1600} height={1000} loading="lazy" decoding="async" alt={`Página web de ${name}`}
            className="block aspect-[16/10] w-full bg-paper object-cover object-top" />
        </div>
        <div className={`absolute bottom-0 right-0 overflow-hidden rounded-[16px] border-[5px] border-ink bg-ink shadow-[0_24px_50px_-20px_rgb(11_27_58/.6)] transition duration-300 group-hover:-translate-y-2 ${featured ? "w-[21%]" : "w-[27%]"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${CDN}/${slug}-movil-320.jpg`} width={320} height={545} loading="lazy" decoding="async" alt="" className="block w-full" />
        </div>
      </div>
      <div className={featured ? "lg:order-1" : ""}>
        <h3 className={`font-display font-bold tracking-tight text-ink ${featured ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>{name}</h3>
        <p className="mt-2 text-[15px] font-semibold text-brand">{kind}</p>
        <p className="mt-3 max-w-md leading-relaxed text-ink-soft">{desc}</p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-bold text-ink transition group-hover:bg-ink group-hover:text-white">
          {live}
          <Icon name="arrow" className="h-4 w-4 -rotate-45" />
        </span>
      </div>
    </a>
  );
}
