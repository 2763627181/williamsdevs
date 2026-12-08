import { ImageResponse } from "next/og";

/**
 * Ícono de Bit en PNG para el panel instalado en el celular y para los avisos.
 * /api/icon/192, /api/icon/512?maskable=1 (con margen para íconos redondos), /api/icon/96?badge=1 (silueta blanca).
 */

// Rectángulos de Bit en su cuadrícula de 160×176: x, y, ancho, alto, color
const BIT: [number, number, number, number, string][] = [
  [76, 6, 8, 16, "#1d4ed8"], [70, 0, 20, 12, "#38bdf8"],
  [14, 50, 12, 28, "#38bdf8"], [134, 50, 12, 28, "#38bdf8"],
  [24, 22, 112, 84, "#1d4ed8"], [34, 32, 92, 58, "#dbeafe"],
  [52, 44, 16, 16, "#0b1220"], [92, 44, 16, 16, "#0b1220"], [54, 46, 5, 5, "#ffffff"], [94, 46, 5, 5, "#ffffff"],
  [70, 72, 20, 6, "#0b1220"],
  [44, 110, 72, 46, "#1d4ed8"], [62, 122, 36, 12, "#38bdf8"], [68, 140, 6, 6, "#93c5fd"], [86, 140, 6, 6, "#93c5fd"],
  [28, 114, 14, 30, "#1d4ed8"], [118, 114, 14, 30, "#1d4ed8"],
  [56, 158, 18, 18, "#0b1220"], [86, 158, 18, 18, "#0b1220"],
];

export async function GET(req: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Math.min(1024, Math.max(48, parseInt((await params).size, 10) || 192));
  const q = new URL(req.url).searchParams;
  const badge = q.has("badge"), maskable = q.has("maskable");
  const share = maskable ? 0.56 : badge ? 0.9 : 0.74; // alto de Bit respecto al ícono
  const s = (size * share) / 176;
  const ox = (size - 160 * s) / 2, oy = (size - 176 * s) / 2;
  const r = (n: number) => Math.round(n);

  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", position: "relative", background: badge ? "transparent" : "#ffffff" }}>
        {BIT.map(([x, y, w, h, c], i) => (
          <div key={i} style={{ position: "absolute", left: r(ox + x * s), top: r(oy + y * s), width: r(w * s), height: r(h * s), background: badge ? "#ffffff" : c }} />
        ))}
      </div>
    ),
    { width: size, height: size }
  );
}
