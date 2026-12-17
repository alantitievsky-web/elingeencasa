import React from 'react';
import {interpolate} from 'remotion';

/** Opacidad para un tramo [a, b] con fundidos. */
export const vis = (t: number, a: number, b: number, f = 0.25) =>
  b <= a + 0.01
    ? 0
    : interpolate(t, [a - f, a, b, b + f], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Grupo que entra con zoom suave y sale; útil para "beats" de 2–3 s. */
export const Beat: React.FC<{
  t: number;
  a: number;
  b: number;
  children: React.ReactNode;
  zoom?: number;
  cx?: number;
  cy?: number;
}> = ({t, a, b, children, zoom = 0.06, cx = 540, cy = 700}) => {
  const o = vis(t, a, b, 0.12);
  if (o <= 0) return null;
  const k = Math.max(0, Math.min(1, (t - a) / Math.max(0.5, b - a)));
  const s = 1 + zoom * k + (1 - Math.min(1, (t - a + 0.2) / 0.4)) * 0.08;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {children}
    </g>
  );
};

/** Viñeta de texto tipo cartela. */
export const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; bg?: string; o?: number; s?: number; r?: number}> = ({
  x,
  y,
  text,
  size = 44,
  color = '#fff6e0',
  bg = '#2a180b',
  o = 1,
  s = 1,
  r = 0,
}) => {
  const w = text.length * size * 0.8 + size * 1.0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.5} rx={10} fill={bg} />
      <text y={size * 0.1} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={size} fill={color} dominantBaseline="middle">
        {text}
      </text>
    </g>
  );
};
