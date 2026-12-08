/** Auto-respuestas de Instagram: cambia aquí las reglas y los mensajes. */

/** true = responde a TODOS los comentarios. false = solo a los que tengan alguna palabra de KEYWORDS. */
export const RESPOND_TO_ALL = true;

/** Solo se usan si RESPOND_TO_ALL es false (sin importar mayúsculas ni acentos). */
export const KEYWORDS = ["info", "precio", "cuanto", "interesado", "interesada", "price"];

/** A una misma persona se le escribe por DM una sola vez en este número de días. */
export const DM_COOLDOWN_DAYS = 30;

/** No se responden comentarios más viejos que esto (Instagram no deja enviar el DM después de 7 días). */
export const MAX_AGE_DAYS = 6;

/** Respuesta pública debajo del comentario cuando también se le envía el DM. Se elige una al azar. */
export const PUBLIC_REPLIES = [
  "¡Te escribí por mensaje privado! 📩",
  "¡Gracias por comentar! Te escribí por DM 🙌",
  "¡Gracias! Revisa tus mensajes 📩",
];

/** Respuesta pública cuando la persona ya recibió el DM hace poco (no se le vuelve a escribir). Una al azar. */
export const PUBLIC_THANKS = [
  "¡Gracias por comentar! 🙌",
  "¡Gracias por el apoyo! 💙",
  "¡Gracias! 🙌",
];

/** Mensaje privado (DM) que recibe la persona que comentó. */
export const PRIVATE_MESSAGE =
  "¡Hola! 👋 Mi nombre es Joshua Williams.\n\n" +
  "¿Qué tipo de negocio tienes? Te realizamos una demo de cómo quedaría un sistema personalizado para tu negocio. 🚀";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function matchesKeyword(text: string | undefined): boolean {
  if (!text) return false;
  const t = normalize(text);
  return KEYWORDS.some(k => t.includes(normalize(k)));
}

/** ¿Se le responde a este comentario? */
export const shouldRespond = (text: string | undefined) => RESPOND_TO_ALL || matchesKeyword(text);

export const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
