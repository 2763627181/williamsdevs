/** Etiqueta de Google (Google Analytics + Google Ads). Id público, no es un secreto. */
export const GTAG_ID = "G-ZP0P8G8RJL";

type Gtag = (...args: unknown[]) => void;

/** Manda un evento a Google (si la etiqueta ya cargó). Sirve para medir conversiones de los anuncios. */
export function gEvent(name: string, params?: Record<string, string>) {
  const g = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof g === "function") g("event", name, params ?? {});
}
