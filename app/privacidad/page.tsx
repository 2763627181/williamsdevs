import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de privacidad — WilliamsDevs",
  description: "Cómo WilliamsDevs usa y protege la información de quienes nos escriben.",
  alternates: { canonical: "/privacidad" },
};

const UPDATED = "10 de diciembre de 2026";

export default function Privacidad() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-ink sm:px-6 sm:py-24">
      <Link href="/" className="font-display text-lg font-bold text-brand">&lt;WD/&gt; WilliamsDevs</Link>
      <h1 className="h-display mt-10 text-[2.4rem] sm:text-5xl">Política de privacidad</h1>
      <p className="mt-3 text-ink-soft">Última actualización: {UPDATED}</p>

      <div className="mt-10 space-y-8 text-lg leading-relaxed text-ink-soft [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink">
        <section>
          <h2>Quiénes somos</h2>
          <p>WilliamsDevs, dirigido por Joshua Steven Williams, desarrolla páginas web, sistemas para negocios y agentes de inteligencia artificial. Contacto: WhatsApp +1 (849) 862-0269.</p>
        </section>
        <section>
          <h2>Qué información recibimos</h2>
          <p>Cuando nos escribes por el formulario de esta web guardamos los datos que tú pones: nombre, teléfono, correo, nombre del negocio y mensaje.</p>
          <p className="mt-3">Cuando comentas en nuestras publicaciones de Instagram o nos escribes por mensaje directo, recibimos tu nombre de usuario, tu identificador público de Instagram y el texto del comentario o mensaje.</p>
          <p className="mt-3">Cuando hablas con Bit, el asistente virtual de esta web, guardamos la conversación y lo que nos cuentes en ella, como tu negocio o tu número de WhatsApp si nos lo das. Para evitar abusos también guardamos un código cifrado de tu conexión, no tu dirección IP.</p>
          <p className="mt-3">También contamos las visitas a esta web de forma anónima: cuántas personas entran, desde qué país y tipo de dispositivo, y qué botones tocan. Para eso usamos Vercel Web Analytics, que no usa cookies ni nos dice quién eres, y Google Analytics, que usa cookies de Google para medir las visitas y saber si llegaste por uno de nuestros anuncios. Puedes bloquear esas cookies desde tu navegador o con el complemento de inhabilitación de Google Analytics.</p>
        </section>
        <section>
          <h2>Para qué la usamos</h2>
          <p>Solo para responderte: contestar tu comentario, enviarte la información que pediste por mensaje directo y darte seguimiento sobre nuestros servicios. No vendemos ni compartimos tus datos con terceros para publicidad.</p>
        </section>
        <section>
          <h2>Servicios que usamos</h2>
          <p>Usamos la plataforma de Meta (Instagram) para recibir comentarios y enviar mensajes; proveedores de alojamiento en la nube para la web y para guardar los mensajes del formulario y del chat; y servicios de inteligencia artificial, a través de Vercel, para que nuestros asistentes virtuales puedan responder tus mensajes. Estos proveedores procesan los datos solo para prestarnos su servicio.</p>
        </section>
        <section>
          <h2>Cuánto tiempo la guardamos</h2>
          <p>Guardamos tus datos mientras sean necesarios para atenderte o hasta que pidas que los borremos.</p>
        </section>
        <section id="borrar-datos">
          <h2>Cómo pedir que borremos tus datos</h2>
          <p>Escríbenos por WhatsApp al +1 (849) 862-0269 o por mensaje directo a @williamsdevs_ en Instagram con el texto “Borrar mis datos”. Borramos tu información en un plazo máximo de 30 días y te confirmamos cuando esté hecho.</p>
        </section>
        <section>
          <h2>Cambios</h2>
          <p>Si cambiamos esta política, publicaremos la nueva versión en esta misma página con su fecha.</p>
        </section>
      </div>
    </main>
  );
}
