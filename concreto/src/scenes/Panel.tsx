import React from "react";
import { HalftonePattern } from "../components/Halftone";
import { C } from "../theme";

/** Viñeta de cómic SVG con sombra de puntos y recorte */
export const Panel: React.FC<{
  id: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  bg?: string;
  children?: React.ReactNode;
  overlay?: React.ReactNode;
}> = ({ id, x = 40, y = 580, w = 1000, h = 800, bg = C.sky, children, overlay }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
    <defs>
      <HalftonePattern id={`${id}-dots`} />
      <HalftonePattern id={`${id}-light`} color="rgba(10,15,61,0.25)" size={12} r={3} />
      <clipPath id={`${id}-clip`}>
        <rect x={x} y={y} width={w} height={h} rx={28} />
      </clipPath>
    </defs>
    <rect x={x + 18} y={y + 18} width={w} height={h} rx={28} fill={`url(#${id}-dots)`} />
    <g clipPath={`url(#${id}-clip)`}>
      <rect x={x} y={y} width={w} height={h} fill={bg} />
      {children}
    </g>
    <rect x={x} y={y} width={w} height={h} rx={28} fill="none" stroke={C.ink} strokeWidth={10} />
    {overlay}
  </svg>
);
