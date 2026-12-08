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
  "¡Hola! 👋 Mi nombre es Joshua Williams.\n\n" +
  "¿Qué tipo de negocio tienes? Te realizamos una demo de cómo quedaría un sistema personalizado para tu negocio. 🚀";

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function matchesKeyword(text: string | undefined): boolean {
  if (!text) return false;
  const t = normalize(text);
  return KEYWORDS.some(k => t.includes(normalize(k)));
}

export const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
