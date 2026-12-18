import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BG1, WHITE, YEL, rnd} from './core';

/* Luna llena con cráteres (radio r). */
export const FullMoon: React.FC<{r?: number; glow?: number}> = ({r = 200, glow = 1}) => (
  <g>
    {glow > 0 ? <circle r={r * 1.9} fill="url(#moonGlow)" opacity={glow} /> : null}
    <circle r={r} fill="#eef2fa" />
    <circle r={r} fill="url(#moonShade)" />
    {[
      [-0.35, -0.3, 0.22],
      [0.3, -0.1, 0.16],
      [-0.1, 0.35, 0.18],
      [0.42, 0.42, 0.1],
      [-0.5, 0.2, 0.08],
      [0.05, -0.55, 0.09],
    ].map(([x, y, s], i) => (
      <circle key={i} cx={x * r} cy={y * r} r={s * r} fill="#c9d1e3" opacity={0.75} />
    ))}
  </g>
);

/* Fase lunar: k = fracción iluminada 0..1, lado creciente. */
export const Phase: React.FC<{r?: number; k: number}> = ({r = 50, k}) => {
  const rx = Math.abs(1 - 2 * k) * r;
  const lit = '#eef2fa';
  const dark = '#24305e';
  return (
    <g>
      <circle r={r} fill={dark} />
      <path d={`M0,${-r} A${r},${r} 0 0 1 0,${r} A${rx},${r} 0 0 ${k > 0.5 ? 1 : 0} 0,${-r} Z`} fill={lit} />
    </g>
  );
};

/* Colinas en silueta; light 0..1 = cuánto las ilumina la Luna. */
export const Hills: React.FC<{y: number; w?: number; light?: number; x0?: number}> = ({y, w = 1080, light = 1, x0 = 0}) => {
  const c1 = mix('#05081a', '#2a4c8c', light);
  const c2 = mix('#03050f', '#1c3566', light);
  return (
    <g transform={`translate(${x0} 0)`}>
      <path d={`M0,${y + 40} C${w * 0.2},${y - 70} ${w * 0.35},${y - 40} ${w * 0.5},${y + 10} S${w * 0.8},${y - 90} ${w},${y - 10} L${w},${y + 600} L0,${y + 600} Z`} fill={c1} />
      <path d={`M0,${y + 110} C${w * 0.25},${y + 30} ${w * 0.45},${y + 90} ${w * 0.65},${y + 60} S${w * 0.9},${y + 40} ${w},${y + 90} L${w},${y + 600} L0,${y + 600} Z`} fill={c2} />
      {[0.12, 0.2, 0.74, 0.83, 0.9].map((fx, i) => (
        <Tree key={i} x={w * fx} y={y + 70 + (i % 2) * 18} s={0.8 + (i % 3) * 0.2} c={c2} />
      ))}
    </g>
  );
};
const Tree: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-20} width={10} height={30} fill={c} />
    <path d="M0,-110 L38,-20 L-38,-20 Z" fill={c} />
  </g>
);

export const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};

/* Sol con corona (para eclipse). */
export const Sun: React.FC<{r?: number; corona?: number}> = ({r = 180, corona = 1}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <circle r={r * 2.4} fill="url(#sunGlow)" />
      {Array.from({length: 24}).map((_, i) => {
        const a = (i / 24) * Math.PI * 2 + f * 0.003;
        const L = r * (1.25 + 0.25 * Math.sin(i * 2.3 + f * 0.05));
        return (
          <line key={i} x1={Math.cos(a) * r * 1.02} y1={Math.sin(a) * r * 1.02} x2={Math.cos(a) * L} y2={Math.sin(a) * L} stroke="#dff3ff" strokeWidth={6} strokeLinecap="round" opacity={0.55 * corona} />
        );
      })}
      <circle r={r} fill="#fff7d6" />
      <circle r={r} fill="url(#sunShade)" />
    </g>
  );
};

/* Coral ramificado. */
export const Coral: React.FC<{c?: string; s?: number; seed?: number}> = ({c = '#ff7fa8', s = 1, seed = 0}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.05 + seed) * 3;
  const br = (x: number, y: number, a: number, L: number, d: number): React.ReactNode[] => {
    if (d === 0) return [<circle key={`${x},${y}`} cx={x} cy={y} r={9} fill={c} />];
    const rad = ((a + sway) * Math.PI) / 180;
    const x2 = x + Math.sin(rad) * L;
    const y2 = y - Math.cos(rad) * L;
    return [
      <line key={`l${x},${y},${d}`} x1={x} y1={y} x2={x2} y2={y2} stroke={c} strokeWidth={6 + d * 4} strokeLinecap="round" />,
      ...br(x2, y2, a - 22 - rnd(seed + d + x) * 10, L * 0.72, d - 1),
      ...br(x2, y2, a + 22 + rnd(seed + d + y) * 10, L * 0.72, d - 1),
    ];
  };
  return <g transform={`scale(${s})`}>{br(0, 0, 0, 80, 4)}</g>;
};

/* Cría de tortuga vista desde arriba, mirando hacia arriba (-y). */
export const Turtle: React.FC<{s?: number; phase?: number}> = ({s = 1, phase = 0}) => {
  const fl = Math.sin(phase) * 18;
  return (
    <g transform={`scale(${s})`}>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sy], i) => (
        <ellipse key={i} cx={sx * 26} cy={sy * 16} rx={16} ry={7} fill="#3d8f6a" transform={`rotate(${sx * (sy < 0 ? -35 : 35) + (sy < 0 ? fl : -fl) * sx} ${sx * 26} ${sy * 16})`} />
      ))}
      <circle cx={0} cy={-34} r={11} fill="#4fae82" />
      <ellipse rx={26} ry={30} fill="#2f6e52" />
      <ellipse rx={18} ry={22} fill="#4fae82" />
      <path d="M0,-22 L0,22 M-17,-4 L17,-4 M-15,10 L15,10" stroke="#2f6e52" strokeWidth={3} />
    </g>
  );
};

/* Defs extra de este video (se insertan dentro del <Stage>). */
export const LunaDefs: React.FC = () => (
  <defs>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="45%" stopColor="#bfe3ff" stopOpacity={0.45} />
      <stop offset="100%" stopColor="#bfe3ff" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="moonShade" cx="35%" cy="30%" r="80%">
      <stop offset="55%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#1a2550" stopOpacity={0.55} />
    </radialGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="35%" stopColor="#fff3c4" stopOpacity={0.6} />
      <stop offset="100%" stopColor="#fff3c4" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="sunShade" cx="50%" cy="50%" r="50%">
      <stop offset="60%" stopColor="#ffffff" stopOpacity={0} />
      <stop offset="100%" stopColor="#ffd77a" stopOpacity={0.8} />
    </radialGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2c7be5" />
      <stop offset="100%" stopColor="#0a2a6b" />
    </linearGradient>
    <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#123a8a" />
      <stop offset="100%" stopColor="#040a26" />
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3b3f63" />
      <stop offset="100%" stopColor="#1b1d36" />
    </linearGradient>
    <linearGradient id="horizonGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#cfe9ff" stopOpacity={0} />
      <stop offset="50%" stopColor="#cfe9ff" stopOpacity={0.55} />
      <stop offset="100%" stopColor="#cfe9ff" stopOpacity={0} />
    </linearGradient>
  </defs>
);
export {BG1, WHITE, YEL};
