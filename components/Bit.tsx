"use client";
import { useEffect, useRef, useState } from "react";

/** Bit: the original WilliamsDevs pixel mascot. Eyes follow the cursor, blinks, waves. */
export default function Bit({ size = 260, wave = true, className = "" }: { size?: number; wave?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [eye, setEye] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.35);
      const d = Math.max(1, Math.hypot(dx, dy));
      setEye({ x: (dx / d) * Math.min(4, d / 60), y: (dy / d) * Math.min(3, d / 80) });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 160 190" width={size} height={size * 1.19} className={`bit ${className}`} aria-hidden="true" shapeRendering="crispEdges">
      <ellipse cx="80" cy="183" rx="44" ry="5" className="bit-shadow" fill="rgba(56,189,248,.25)" />
      <g className="bit-body">
        {/* antenna */}
        <rect x="76" y="6" width="8" height="16" fill="#1d4ed8" />
        <rect x="70" y="0" width="20" height="12" className="bit-led" fill="#38bdf8" />
        {/* ears */}
        <rect x="14" y="50" width="12" height="28" fill="#38bdf8" />
        <rect x="134" y="50" width="12" height="28" fill="#38bdf8" />
        {/* head */}
        <rect x="24" y="22" width="112" height="84" fill="#1d4ed8" />
        <rect x="34" y="32" width="92" height="58" fill="#dbeafe" />
        {/* eyes */}
        <g transform={`translate(${eye.x} ${eye.y})`}>
          <g className="bit-eyes">
            <rect x="52" y="44" width="16" height="16" fill="#0b1220" />
            <rect x="92" y="44" width="16" height="16" fill="#0b1220" />
            <rect x="54" y="46" width="5" height="5" fill="#fff" />
            <rect x="94" y="46" width="5" height="5" fill="#fff" />
          </g>
        </g>
        {/* mouth */}
        <rect x="70" y="72" width="20" height="6" className="bit-mouth" fill="#0b1220" />
        {/* body */}
        <rect x="44" y="110" width="72" height="46" fill="#1d4ed8" />
        <rect x="62" y="122" width="36" height="12" fill="#38bdf8" />
        <rect x="68" y="140" width="6" height="6" fill="#93c5fd" />
        <rect x="86" y="140" width="6" height="6" fill="#93c5fd" />
        {/* arms */}
        <rect x="28" y="114" width="14" height="30" fill="#1d4ed8" />
        <g className={wave ? "bit-wave" : ""} style={{ transformOrigin: "125px 116px" }}>
          <rect x="118" y="114" width="14" height="30" fill="#1d4ed8" />
        </g>
        {/* legs */}
        <rect x="56" y="158" width="18" height="18" fill="#0b1220" />
        <rect x="86" y="158" width="18" height="18" fill="#0b1220" />
      </g>
    </svg>
  );
}
