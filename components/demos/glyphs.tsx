/** Iconos de trazo para los productos y servicios de las demos (sin emojis). */
const P: Record<string, string> = {
  tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  bag: "M5 8h14l-1 12H6L5 8zm4 0V6a3 3 0 0 1 6 0v2",
  shirt: "M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z",
  bottle: "M10 2h4v3l2 3v13H8V8l2-3V2zm-2 9h8",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7l7-7zm-3.5 3.5l7 7",
  phone: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 17h2",
  gear: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-6v3m0 14v3M4.2 4.2l2.1 2.1m11.4 11.4l2.1 2.1M2 12h3m14 0h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
  car: "M3 13l2-6h14l2 6v5h-3v-2H6v2H3v-5zm3 0h12M7 16h.01M17 16h.01",
  box: "M3 7l9-4 9 4v10l-9 4-9-4V7zm0 0l9 4 9-4M12 11v10",
  can: "M7 4h10v16H7zM7 8h10M7 16h10",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  dumbbell: "M2 12h3m14 0h3M5 8v8m3-10v12m8-12v12m3-10v8M8 12h8",
  key: "M15 7a4 4 0 1 1-3.9 5H3v3h3v2h3v-2h2.1A4 4 0 0 1 15 7z",
  bread: "M5 11a5 3 0 0 1 14 0v8H5v-8z",
  egg: "M12 3c3.5 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.5-9 6-9z",
  leaf: "M5 19c0-9 6-14 15-14-1 9-6 14-15 14zm0 0l7-7",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2",
  truck: "M2 6h11v10H2zM13 10h5l3 3v3h-8M6 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01",
  watch: "M8 2h8l1 5H7l1-5zm-1 15h10l-1 5H8l-1-5zM6 7h12v10H6z",
  plug: "M9 2v5m6-5v5M6 7h12v4a6 6 0 0 1-12 0V7zm6 10v5",
};
export type GlyphKey = keyof typeof P;

export function Glyph({ k, className = "h-6 w-6", stroke = 1.9 }: { k: string; className?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[k] ?? P.box} />
    </svg>
  );
}
