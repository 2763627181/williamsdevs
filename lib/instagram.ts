/** Auto-respuestas de Instagram: cambia aquí las palabras y los mensajes. */

/** Si el comentario contiene alguna de estas palabras (sin importar mayúsculas ni acentos), se responde. */
export const KEYWORDS = ["info", "precio", "cuanto", "interesado", "interesada", "price"];

/** Respuesta pública que se deja debajo del comentario. Se elige una al azar para que no se vea repetida. */
export const PUBLIC_REPLIES = [
  "¡Te escribí por mensaje privado! 📩",
  "¡Listo! Revisa tus mensajes 📩",
  "¡Te mandé la info por DM! 🙌",
];

/** Mensaje privado (DM) que recibe la persona que comentó. */
export const PRIVATE_MESSAGE =
  "¡Hola! 👋 Gracias por escribir a WilliamsDevs.\n\n" +
  "Hacemos páginas web, sistemas para negocios (barberías, salones, préstamos, facturación e-CF) y agentes de IA que atienden a tus clientes 24/7.\n\n" +
  "Cuéntame: ¿qué tipo de negocio tienes y qué te gustaría mejorar? 🚀\n\n" +
  "También puedes escribirnos por WhatsApp: wa.me/18498620269\n" +
  "Mira nuestros sistemas aquí: williamsdevs.vercel.app";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function matchesKeyword(text: string | undefined): boolean {
  if (!text) return false;
  const t = normalize(text);
  return KEYWORDS.some(k => t.includes(normalize(k)));
}

export const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
