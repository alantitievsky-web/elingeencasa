import React, {createContext, useContext} from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from '../timeline.json';

export const W = 1080;
export const H = 1920;
export const BG1 = '#05060d';
export const BG2 = '#132057';
export const YEL = '#ffc83d'; // neón dorado
export const YEL2 = '#ff9f1c';
export const RED = '#ff2d55';
export const GREEN = '#19e36b';
export const BLACK = '#0a0b12';
export const WHITE = '#ffffff';
export const BLUE = '#22e4ff'; // neón cian
export const LINE = '#9fb3ff';
export const FONT = 'Montserrat';

export type Word = {d: string; hl: boolean; s: number; e: number; scene: number; chunk: string};
export type SceneInfo = {id: number; start: number; voiceStart: number; voiceEnd: number; end: number};
export const TL = timeline as {fps: number; total: number; scenes: SceneInfo[]; words: Word[]};

export const clean = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

const Ctx = createContext<SceneInfo | null>(null);
export const SceneProvider: React.FC<{scene: SceneInfo; children: React.ReactNode}> = ({scene, children}) => (
  <Ctx.Provider value={scene}>{children}</Ctx.Provider>
);

export const useScene = () => {
  const scene = useContext(Ctx)!;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const words = TL.words.filter((x) => x.scene === scene.id);
  const w = (txt: string, n = 0, edge: 's' | 'e' = 's') => {
    const m = words.filter((x) => clean(x.d) === clean(txt));
    const x = m[Math.min(n, m.length - 1)];
    if (!x) throw new Error(`Palabra no encontrada en escena ${scene.id}: ${txt}`);
    return x[edge] - scene.start;
  };
  return {t, frame, fps, dur, w, scene};
};

export const p = (t: number, a: number, d = 0.5, ease = Easing.out(Easing.cubic)) =>
  d <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const pin = (t: number, a: number, d = 0.5) => p(t, a, d, Easing.inOut(Easing.cubic));
export const pop = (t: number, a: number, d = 0.4) => p(t, a, d, Easing.out(Easing.back(2.2)));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const rnd = (s: string | number) => random(s);

/** Opacidad de un tramo [a, b] con fundidos cortos. */
export const vis = (t: number, a: number, b: number, f = 0.15) =>
  b <= a + 0.01 ? 0 : interpolate(t, [a - f, a, b, b + f], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Grupo de un "beat": entra con un pequeño zoom y sale con fundido. */
export const Beat: React.FC<{t: number; a: number; b: number; children: React.ReactNode; cx?: number; cy?: number; zoom?: number}> = ({
  t,
  a,
  b,
  children,
  cx = 540,
  cy = 800,
  zoom = 0.05,
}) => {
  const o = vis(t, a, b);
  if (o <= 0) return null;
  const k = Math.max(0, Math.min(1, (t - a) / Math.max(0.5, b - a)));
  const s = 1 + zoom * k + (1 - Math.min(1, (t - a + 0.15) / 0.3)) * 0.1;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {children}
    </g>
  );
};

export const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="earthG" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#5fb8ff" />
        <stop offset="60%" stopColor="#1d5fd1" />
        <stop offset="100%" stopColor="#0b2a78" />
      </radialGradient>
      <radialGradient id="glowY" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={YEL} stopOpacity={0.55} />
        <stop offset="100%" stopColor={YEL} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
        <stop offset="80%" stopColor="#4cc9f0" stopOpacity={0} />
        <stop offset="92%" stopColor="#4cc9f0" stopOpacity={0.35} />
        <stop offset="100%" stopColor="#4cc9f0" stopOpacity={0} />
      </radialGradient>
      <clipPath id="earthClip">
        <circle r={1} />
      </clipPath>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="10" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {children}
  </svg>
);

/** Texto SVG en Montserrat. */
export const T: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  children: React.ReactNode;
  o?: number;
  s?: number;
  weight?: number;
  anchor?: 'middle' | 'start' | 'end';
  stroke?: boolean;
  spacing?: number;
}> = ({x, y, size = 70, color = WHITE, children, o = 1, s = 1, weight = 900, anchor = 'middle', stroke = true, spacing = 0}) => (
  <text
    x={x}
    y={y}
    fontFamily={FONT}
    fontWeight={weight}
    fontSize={size}
    fill={color}
    textAnchor={anchor}
    opacity={o}
    letterSpacing={spacing}
    stroke={stroke ? BG1 : undefined}
    strokeWidth={stroke ? size * 0.12 : 0}
    paintOrder="stroke"
    strokeLinejoin="round"
    transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}
  >
    {children}
  </text>
);

/** Píldora con texto (etiqueta). */
export const Pill: React.FC<{x: number; y: number; text: string; size?: number; bg?: string; color?: string; s?: number; o?: number}> = ({
  x,
  y,
  text,
  size = 40,
  bg = YEL,
  color = BG1,
  s = 1,
  o = 1,
}) => {
  const w = text.length * size * 0.68 + size * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.55} rx={size * 0.78} fill={bg} />
      <text y={size * 0.33} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};
