import React, {createContext, useContext} from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from '../timeline.json';

export const W = 1080;
export const H = 1920;
export const INK = '#2a180b';
export const INK2 = '#5a3a1e';
export const RED = '#b0231a';
export const GOLD = '#d4952a';
export const PAPER = '#f1e0b8';
export const PAPER_D = '#d9bd86';
export const SEA = '#8fa79a';

export type Word = {d: string; hl: boolean; s: number; e: number; scene: number; chunk: string};
export type SceneInfo = {id: number; start: number; voiceStart: number; voiceEnd: number; end: number};
export const TL = timeline as {fps: number; total: number; scenes: SceneInfo[]; words: Word[]};

const clean = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** Contexto de escena: tiempo local y búsqueda de palabras. */
const Ctx = createContext<SceneInfo | null>(null);
export const SceneProvider: React.FC<{scene: SceneInfo; children: React.ReactNode}> = ({scene, children}) => (
  <Ctx.Provider value={scene}>{children}</Ctx.Provider>
);

export const useScene = () => {
  const scene = useContext(Ctx)!;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps; // segundos desde el inicio de la escena
  const dur = scene.end - scene.start;
  const words = TL.words.filter((w) => w.scene === scene.id);
  /** segundo (local) en que empieza la palabra `txt` (n-ésima aparición). */
  const w = (txt: string, n = 0, edge: 's' | 'e' = 's') => {
    const m = words.filter((x) => clean(x.d) === clean(txt));
    const x = m[Math.min(n, m.length - 1)];
    if (!x) {
      throw new Error(`Palabra no encontrada en escena ${scene.id}: ${txt}`);
    }
    return x[edge] - scene.start;
  };
  return {t, frame, fps, dur, w, scene};
};

/** Progreso 0..1 entre `a` y `a+d` segundos, con easing. */
export const p = (t: number, a: number, d = 0.6, ease = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const pin = (t: number, a: number, d = 0.6) => p(t, a, d, Easing.inOut(Easing.cubic));

/** rebote de entrada (overshoot) */
export const pop = (t: number, a: number, d = 0.45) => {
  const x = p(t, a, d, Easing.out(Easing.back(2.2)));
  return x;
};

export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const rnd = (seed: string | number) => random(seed);

/** Trazo de tinta que se dibuja solo. */
export const Ink: React.FC<{
  d: string;
  prog: number;
  w?: number;
  color?: string;
  fill?: string;
  fillProg?: number;
  dash?: string;
  style?: React.CSSProperties;
}> = ({d, prog, w = 6, color = INK, fill = 'none', fillProg = 1, dash, style}) => (
  <g style={style}>
    {fill !== 'none' && fillProg > 0 ? <path d={d} fill={fill} opacity={fillProg} stroke="none" /> : null}
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash ?? '1 1'}
      strokeDashoffset={dash ? 0 : 1 - Math.max(0, Math.min(1, prog))}
      opacity={dash ? prog : 1}
    />
  </g>
);

/** Filtro "tinta hervida": las líneas tiemblan como dibujo a mano. */
export const InkDefs: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 4) % 4;
  return (
    <defs>
      <filter id="boil" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} />
        <feDisplacementMap in="SourceGraphic" scale={4.5} />
      </filter>
      <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={2} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.55" result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="in" />
      </filter>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id="flameOuter" cx="50%" cy="80%" r="70%">
        <stop offset="0%" stopColor="#ffd25a" />
        <stop offset="55%" stopColor="#f07a1a" />
        <stop offset="100%" stopColor="#b3261e" />
      </radialGradient>
      <radialGradient id="flameInner" cx="50%" cy="85%" r="60%">
        <stop offset="0%" stopColor="#fff6c8" />
        <stop offset="100%" stopColor="#ffb52e" />
      </radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe08a" />
        <stop offset="100%" stopColor="#c07d17" />
      </linearGradient>
    </defs>
  );
};

/** Lienzo SVG de pantalla completa con el filtro de tinta. */
export const Stage: React.FC<{children: React.ReactNode; boil?: boolean; style?: React.CSSProperties}> = ({
  children,
  boil = true,
  style,
}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, ...style}}>
    <InkDefs />
    <g filter={boil ? 'url(#boil)' : undefined}>{children}</g>
  </svg>
);

/** Texto de título en tinta (Cinzel). */
export const Title: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  children: React.ReactNode;
  o?: number;
  s?: number;
  weight?: number;
  font?: string;
  anchor?: 'middle' | 'start' | 'end';
  stroke?: string;
}> = ({x, y, size = 80, color = INK, children, o = 1, s = 1, weight = 900, font = 'Cinzel', anchor = 'middle', stroke}) => (
  <text
    x={x}
    y={y}
    fontFamily={font}
    fontWeight={weight}
    fontSize={size}
    fill={color}
    textAnchor={anchor}
    opacity={o}
    stroke={stroke}
    strokeWidth={stroke ? size * 0.06 : 0}
    paintOrder="stroke"
    transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}
  >
    {children}
  </text>
);
