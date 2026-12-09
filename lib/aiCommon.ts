import { generateText, Output } from "ai";
import type { z } from "zod";
import { dbCall } from "./igLog";

/**
 * Lo que comparten los dos asistentes con IA: Bit (el chat de la web, lib/webChat.ts) y el bot de mensajes
 * de Instagram (lib/igAi.ts). Modelos, lo que sabe de WilliamsDevs, precios y revisiones de seguridad.
 */

/** El Token Pass se canceló el 2026-12-08: su crédito sirve hasta esta fecha. Después se usa Claude Haiku (créditos normales). */
export const TOKEN_PASS_UNTIL = Date.parse("2027-01-08T08:00:00Z");

/** Modelos de Vercel AI Gateway, en orden: si el primero falla, se usa el siguiente. */
export function aiModels(now = Date.now()) {
  return now < TOKEN_PASS_UNTIL
    ? ["zai/glm-5.3", "anthropic/claude-haiku-5.5", "anthropic/claude-sonnet-5.5"]
    : ["anthropic/claude-haiku-5.5", "anthropic/claude-sonnet-5.5"];
}

/** Pide a la IA un objeto con la forma de `schema`, probando los modelos en orden. */
export async function askAi<S extends z.ZodType>(opts: {
  schema: S; instructions: string; prompt: string; model?: string; temperature?: number; maxOutputTokens?: number;
}): Promise<{ ok: true; output: z.infer<S>; model: string } | { ok: false; error: string }> {
  const errors: string[] = [];
  for (const model of opts.model ? [opts.model] : aiModels()) {
    try {
      const { output } = await generateText({
        model,
        instructions: opts.instructions,
        prompt: opts.prompt,
        output: Output.object({ schema: opts.schema, name: "respuesta" }),
        temperature: opts.temperature ?? 0.6,
        maxOutputTokens: opts.maxOutputTokens ?? 900,
        maxRetries: 1,
        timeout: 20_000,
      });
      return { ok: true, output: output as z.infer<S>, model };
    } catch (e) {
      // eslint-disable-next-line no-control-regex
      const error = (e instanceof Error ? e.message : String(e)).replace(/\x1b\[[0-9;]*m/g, "").replace(/\s+/g, " ").trim();
      console.error("[ia] %s: %s", model, error);
      errors.push(`${model}: ${error}`);
    }
  }
  return { ok: false, error: errors.join(" | ").slice(0, 300) };
}

/** Lo que hacemos (no se puede inventar nada fuera de esto). */
export const KNOWLEDGE = `LO QUE HACEMOS (no inventes nada fuera de esto)
- Páginas web rápidas y modernas: el WhatsApp del negocio a un toque, catálogo, pedidos o reservas en línea, y que salga en Google.
- Sistemas a la medida. Ejemplos: barberías, salones, spas, clínicas y consultorios (citas en línea, recordatorios automáticos por WhatsApp, la agenda de todo el personal, clientes frecuentes); prestamistas, financieras y cooperativas (cuotas e intereses calculados solos, control de atrasos, recordatorios de pago); tiendas, colmados, restaurantes, ferreterías y farmacias (ventas e inventario, facturación electrónica e-CF, reportes del día); inmobiliarias (portal de propiedades y contacto directo); y cualquier otro negocio, a la medida de cómo trabaja.
- Agentes de IA que contestan el WhatsApp o el Instagram del negocio de día y de noche, agendan citas y le avisan al dueño de lo importante.
- Automatizaciones: que las tareas repetidas del negocio se hagan solas (avisos, reportes, recordatorios).
- La persona no necesita saber nada técnico: nos encargamos de todo y damos soporte después.
- Antes de pagar, Joshua le enseña una demo de cómo quedaría su sistema.
- Proyectos reales que puedes mencionar por nombre (sin enlaces): Glow Beauty Center (salón en Santo Domingo), First Capital Business Solutions (pagos, Nueva York), Quick Mow (jardinería, Florida), Don Moya Carnes & Más (restaurante con delivery, RD) y Paradise Homes RD (inmobiliaria).`;

/* ---------- Precios aproximados (los escribe Joshua en el panel) ---------- */

let guideCache: { text: string | null; at: number } | null = null;

/** Guía de precios del panel (se guarda 1 minuto en memoria). null = no hay precios. */
export async function priceGuide(): Promise<string | null> {
  if (guideCache && Date.now() - guideCache.at < 60_000) return guideCache.text;
  const r = await dbCall<string | null>("admin_price_guide", {});
  const text = r.ok && typeof r.data === "string" && r.data.trim() ? r.data.trim() : null;
  guideCache = { text, at: Date.now() };
  return text;
}

export function priceRules(guide: string | null) {
  return guide
    ? `PRECIOS APROXIMADOS (los puso Joshua; úsalos tal cual están escritos, como "desde" o "más o menos")
${guide}
- Aclara que es un estimado y que el precio exacto lo da Joshua cuando conozca el negocio.
- Si preguntan por algo que no está en esta lista, no inventes cifras: di que depende y que Joshua le da el precio.
- Tiempos de entrega y formas de pago: no des plazos ni detalles; Joshua los confirma.`
    : `PRECIOS
- No tienes precios: no des cifras. Explica que depende de lo que necesite el negocio y que Joshua le da el precio exacto cuando lo conozca.
- Tiempos de entrega y formas de pago: no des plazos ni detalles; Joshua los confirma.`;
}

const MONEY_RE = /(?:RD\$|US\$|USD|\$|€)\s?(\d[\d.,]*)|(\d[\d.,]*)\s?(?:RD\$|US\$|USD|\$|€|d[oó]lares|pesos|euros|mil)\b/gi;
const amountDigits = (s: string) => s.replace(/[.,]\d{2}$/, "").replace(/\D/g, "");

/** true si el texto no menciona dinero, o si todas las cifras que menciona están en la guía de precios. */
export function pricesOk(text: string, guide: string | null) {
  const found = [...text.matchAll(MONEY_RE)].map(m => amountDigits(m[1] ?? m[2] ?? "")).filter(Boolean);
  if (!found.length) return true;
  if (!guide) return false;
  const allowed = new Set([...guide.matchAll(/\d[\d.,]*/g)].map(m => amountDigits(m[0])));
  return found.every(d => allowed.has(d));
}

/* ---------- Teléfonos ---------- */

/** Dígitos del número si parece un teléfono completo (9 a 15 dígitos), o null. */
export function phoneDigits(s: string | null | undefined) {
  const d = (s ?? "").replace(/\D/g, "");
  return d.length >= 9 && d.length <= 15 ? d : null;
}

/** Busca un número de teléfono en lo que escribió la persona. */
export function findPhone(text: string): string | null {
  for (const m of text.matchAll(/\+?\(?\d[\d\s().-]{6,20}\d/g)) if (phoneDigits(m[0])) return m[0].trim();
  return null;
}

/** El número solo vale si la persona lo escribió (nunca uno que la IA se invente). */
export function phoneFromPerson(phone: string | null | undefined, personTexts: string[]) {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  return personTexts.map(t => t.replace(/\D/g, "")).join("|").includes(digits) ? phone! : null;
}

/* ---------- Texto ---------- */

const EMPTY_RE = /^(desconocid[oa]s?|unknown|n\/?a|none|null|ninguno|ninguna|nada|no (lo )?(ha )?(dicho|dijo|especificad[oa]|mencionad[oa])|sin (datos|especificar|nombre)|no especificad[oa]|not (provided|specified|mentioned)|-+|\?+|williams ?devs)$/i;
/** Un dato corto que dio la persona (negocio, nombre). "Desconocido", "N/A" o el nombre de la marca no cuentan. */
export function cleanField(v: string | null | undefined, max = 80) {
  const s = (v ?? "").replace(/\s+/g, " ").trim().replace(/^["'«“]+|["'»”.]+$/g, "").trim();
  return !s || EMPTY_RE.test(s) ? null : s.slice(0, max);
}

const URL_RE = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:vercel\.app|com|net|org|do)\b\S*/gi;

/** Quita enlaces y formato. Si al quitar un enlace quedan dos o tres palabras sueltas, devuelve "". */
export function cleanText(m: string) {
  const clean = m.replace(URL_RE, "").replace(/[ \t]+\n/g, "\n").replace(/\*\*|__|^#+\s*/gm, "").replace(/ {2,}/g, " ").trim();
  return clean !== m.trim() && clean.split(/\s+/).length < 4 ? "" : clean;
}

/** Hora de RD para la IA ("martes 8 de diciembre, 9:14 p. m."). */
const TZ = "America/Santo_Domingo";
export const fmtRdFull = new Intl.DateTimeFormat("es-DO", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
export const fmtRdShort = new Intl.DateTimeFormat("es-DO", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
/** Hora de RD (0–24, con fracción). */
export function rdHour(d = new Date()) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d);
  return Number(p.find(x => x.type === "hour")?.value ?? 0) + Number(p.find(x => x.type === "minute")?.value ?? 0) / 60;
}
