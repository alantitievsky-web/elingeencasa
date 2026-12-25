import React from 'react';
import {ANTON, FONT, lerp, rnd} from './core';
import {CYAN, GOLD, INK, NAVY, RED, WHITE} from './chars';

const OUT = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/* ───────────── Definiciones: tramado de puntos, degradados ───────────── */
export const Defs: React.FC = () => (
  <defs>
    <pattern id="dots" width={18} height={18} patternUnits="userSpaceOnUse">
      <circle cx={9} cy={9} r={3.2} fill="#ffffff" />
    </pattern>
    <pattern id="dotsInk" width={14} height={14} patternUnits="userSpaceOnUse">
      <circle cx={7} cy={7} r={3} fill={INK} />
    </pattern>
    <pattern id="dotsBig" width={28} height={28} patternUnits="userSpaceOnUse">
      <circle cx={14} cy={14} r={6} fill="#ffffff" />
    </pattern>
    <radialGradient id="spot" cx="50%" cy="0%" r="100%">
      <stop offset="0%" stopColor="#fff8d8" stopOpacity={0.55} />
      <stop offset="100%" stopColor="#fff8d8" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="vig" cx="50%" cy="45%" r="75%">
      <stop offset="60%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.7} />
    </radialGradient>
    <linearGradient id="mat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2b3f8f" />
      <stop offset="100%" stopColor="#16245c" />
    </linearGradient>
    <linearGradient id="sepia" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#f3e2b8" />
      <stop offset="100%" stopColor="#d9bd84" />
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

/* ───────────── Arena: público, reflectores, ring y cuerdas ───────────── */
export const FLOOR_Y = 1050; // donde pisan los peleadores
export const Arena: React.FC<{t: number; crowd?: number; lights?: number; ropesFront?: boolean; grid?: React.ReactNode; dark?: number}> = ({
  t,
  crowd = 1,
  lights = 1,
  grid,
  dark = 0,
}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill={NAVY} />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#dots)" opacity={0.05} />
    {/* reflectores */}
    {[180, 540, 900].map((x, i) => (
      <g key={x} opacity={lights * (0.75 + 0.25 * Math.sin(t * 1.3 + i))}>
        <path d={`M${x - 30} 150 L${x + 30} 150 L${x + 240} 1150 L${x - 240} 1150 Z`} fill="url(#spot)" />
        <ellipse cx={x} cy={150} rx={44} ry={16} fill="#fff6cc" />
      </g>
    ))}
    {/* público en silueta */}
    <g opacity={crowd}>
      {Array.from({length: 3}, (_, row) =>
        Array.from({length: 13}, (_, i) => {
          const x = i * 88 + (row % 2) * 44 - 20;
          const y = 600 + row * 70 + Math.sin(t * (3 + row) + i * 1.7) * (row === 2 ? 8 : 4) * (rnd(`cr${row}${i}`) > 0.5 ? 1 : 0.3);
          const c = ['#162257', '#1b2a6b', '#22337d'][row];
          return (
            <g key={`${row}-${i}`}>
              <circle cx={x} cy={y} r={30} fill={c} />
              <path d={`M${x - 46} ${y + 110} Q${x - 46} ${y + 28} ${x} ${y + 28} Q${x + 46} ${y + 28} ${x + 46} ${y + 110} Z`} fill={c} />
            </g>
          );
        }),
      )}
    </g>
    {/* lona del ring (perspectiva) */}
    <path d="M-60 900 L1140 900 L1240 1150 L-160 1150 Z" fill="url(#mat)" stroke={INK} strokeWidth={8} />
    <path d="M-60 900 L1140 900 L1240 1150 L-160 1150 Z" fill="url(#dotsInk)" opacity={0.18} />
    {grid}
    <rect x={-20} y={1150} width={1120} height={170} fill="#0d1846" stroke={INK} strokeWidth={8} />
    {/* postes y esquinas */}
    <Post x={60} y={920} color={GOLD} />
    <Post x={1020} y={920} color={CYAN} />
    <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={dark} />
  </g>
);
const Post: React.FC<{x: number; y: number; color: string}> = ({x, y, color}) => (
  <g>
    <rect x={x - 14} y={y - 330} width={28} height={330} fill="#c9ccd6" {...OUT} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x - 26} y={y - 300 + i * 90} width={52} height={44} rx={10} fill={color} {...OUT} strokeWidth={5} />
    ))}
  </g>
);
/** Cuerdas delanteras (se dibujan sobre los peleadores). */
export const Ropes: React.FC<{sag?: number}> = ({sag = 0}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const y = 640 + i * 90;
      return (
        <g key={i}>
          <path d={`M60 ${y} Q540 ${y + 18 + sag * (i + 1) * 30} 1020 ${y}`} fill="none" stroke={INK} strokeWidth={16} />
          <path d={`M60 ${y} Q540 ${y + 18 + sag * (i + 1) * 30} 1020 ${y}`} fill="none" stroke={i === 1 ? WHITE : RED} strokeWidth={9} />
        </g>
      );
    })}
  </g>
);

/* ───────────── Marcador fijo (zona segura: y 160–260, x 40–930) ───────────── */
export const Scoreboard: React.FC<{round: string; n: number; e: number; flashN?: number; flashE?: number; note?: string}> = ({round, n, e, flashN = 0, flashE = 0, note}) => (
  <g>
    <rect x={50} y={168} width={880} height={96} rx={18} fill={INK} stroke={WHITE} strokeWidth={5} />
    <rect x={56} y={174} width={330} height={84} rx={14} fill={GOLD} opacity={0.18 + 0.6 * flashN} />
    <rect x={594} y={174} width={330} height={84} rx={14} fill={CYAN} opacity={0.18 + 0.6 * flashE} />
    <text x={90} y={236} fontFamily={ANTON} fontSize={50} fill={GOLD} letterSpacing={2}>
      NEWTON
    </text>
    <text x={340} y={240} fontFamily={ANTON} fontSize={62} fill={WHITE} textAnchor="middle">
      {n}
    </text>
    <text x={490} y={210} fontFamily={ANTON} fontSize={26} fill="#aab3d9" textAnchor="middle" letterSpacing={6}>
      ROUND
    </text>
    <text x={490} y={250} fontFamily={ANTON} fontSize={40} fill={WHITE} textAnchor="middle">
      {round}
    </text>
    <text x={640} y={240} fontFamily={ANTON} fontSize={62} fill={WHITE} textAnchor="middle">
      {e}
    </text>
    <text x={890} y={236} fontFamily={ANTON} fontSize={50} fill={CYAN} textAnchor="end" letterSpacing={2}>
      EINSTEIN
    </text>
    {note ? (
      <g>
        <rect x={300} y={276} width={380} height={50} rx={12} fill={RED} {...OUT} strokeWidth={5} />
        <text x={490} y={312} fontFamily={ANTON} fontSize={34} fill={WHITE} textAnchor="middle" letterSpacing={3}>
          {note}
        </text>
      </g>
    ) : null}
  </g>
);

/* ───────────── Efectos de cómic ───────────── */
export const Boom: React.FC<{x: number; y: number; text: string; k: number; color?: string; size?: number; rot?: number}> = ({x, y, text, k, color = GOLD, size = 110, rot = -8}) => {
  if (k <= 0 || k >= 1.4) return null;
  const s = k < 0.25 ? lerp(0.3, 1.15, k / 0.25) : k < 0.4 ? lerp(1.15, 1, (k - 0.25) / 0.15) : 1;
  const o = k > 1 ? 1 - (k - 1) / 0.4 : 1;
  const n = 14;
  const R = size * (text.length * 0.42 + 0.6);
  const pts = Array.from({length: n * 2}, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? R * 0.62 : R * (0.95 + 0.1 * rnd(`${text}${i}`));
    return `${Math.cos(a) * r},${Math.sin(a) * r * 0.62}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <polygon points={pts} fill={color} {...OUT} strokeWidth={8} />
      <polygon points={pts} fill="url(#dotsInk)" opacity={0.15} />
      <text y={size * 0.36} textAnchor="middle" fontFamily={ANTON} fontSize={size} fill={WHITE} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );
};

export const SpeedLines: React.FC<{k: number; cx?: number; cy?: number; color?: string}> = ({k, cx = 540, cy = 800, color = WHITE}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      {Array.from({length: 40}, (_, i) => {
        const a = (i / 40) * Math.PI * 2 + rnd(`sl${i}`) * 0.1;
        const r1 = 380 + rnd(`slr${i}`) * 200;
        return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * 1500} y2={cy + Math.sin(a) * 1500} stroke={color} strokeWidth={6 + rnd(`slw${i}`) * 10} opacity={0.6} />;
      })}
    </g>
  );

export const Stars: React.FC<{x: number; y: number; t: number; o?: number}> = ({x, y, t, o = 1}) => (
  <g opacity={o}>
    {[0, 1, 2, 3].map((i) => {
      const a = t * 5 + (i * Math.PI) / 2;
      return <Star key={i} x={x + Math.cos(a) * 110} y={y + Math.sin(a) * 34} r={26} color={i % 2 ? GOLD : WHITE} />;
    })}
  </g>
);
export const Star: React.FC<{x: number; y: number; r: number; color?: string; rot?: number}> = ({x, y, r, color = GOLD, rot = 0}) => {
  const pts = Array.from({length: 10}, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(' ');
  return <polygon points={pts} transform={`translate(${x} ${y}) rotate(${rot})`} fill={color} {...OUT} strokeWidth={5} />;
};

/** Letrero de cómic (caja inclinada). */
export const Sign: React.FC<{x: number; y: number; text: string; k: number; bg?: string; color?: string; size?: number; rot?: number; w?: number}> = ({
  x,
  y,
  text,
  k,
  bg = GOLD,
  color = INK,
  size = 80,
  rot = -4,
  w,
}) => {
  if (k <= 0) return null;
  const width = w ?? text.length * size * 0.5 + size * 0.9;
  const s = k < 1 ? lerp(0.4, 1, Math.min(1, k * 1.2)) * (1 + Math.sin(Math.min(1, k) * Math.PI) * 0.15) : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 3)}>
      <rect x={-width / 2 + 10} y={-size * 0.75 + 10} width={width} height={size * 1.5} fill={INK} />
      <rect x={-width / 2} y={-size * 0.75} width={width} height={size * 1.5} fill={bg} {...OUT} />
      <text y={size * 0.36} textAnchor="middle" fontFamily={ANTON} fontSize={size} fill={color} letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

/** Viñeta / recuadro con borde grueso. */
export const Panel: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; bg?: string; id: string; rot?: number}> = ({
  x,
  y,
  w,
  h,
  children,
  bg = '#12205a',
  id,
  rot = 0,
}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x + 14} y={y + 14} width={w} height={h} fill={INK} />
    <clipPath id={id}>
      <rect x={x} y={y} width={w} height={h} />
    </clipPath>
    <rect x={x} y={y} width={w} height={h} fill={bg} />
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);

/* ───────────── Cabina de comentaristas (fondo) ───────────── */
export const BoothBg: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#1a2b6e" />
    <rect x={0} y={0} width={w} height={h} fill="url(#dots)" opacity={0.07} />
    <rect x={0} y={h * 0.72} width={w} height={h * 0.28} fill="#7a4a24" stroke={INK} strokeWidth={8} />
    <rect x={0} y={h * 0.72} width={w} height={14} fill="#a0663a" />
    <text x={w / 2} y={h * 0.9} textAnchor="middle" fontFamily={ANTON} fontSize={h * 0.11} fill={GOLD} letterSpacing={6}>
      CABINA · EN VIVO
    </text>
  </g>
);

/* ───────────── Utilería ───────────── */
export const Needle: React.FC<{x?: number; y?: number; s?: number; rot?: number}> = ({x = 0, y = 0, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -6 L150 -3 L170 0 L150 3 L0 6 Z" fill="#cfd4de" {...OUT} strokeWidth={4} />
    <ellipse cx={14} cy={0} rx={8} ry={3} fill={INK} />
  </g>
);

export const Apple: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 44, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0 ${-r * 0.7} C${r} ${-r * 1.3} ${r * 1.3} ${r * 0.4} ${r * 0.3} ${r} C0 ${r * 1.1} 0 ${r * 1.1} ${-r * 0.3} ${r} C${-r * 1.3} ${r * 0.4} ${-r} ${-r * 1.3} 0 ${-r * 0.7} Z`} fill="#e0233b" {...OUT} />
    <ellipse cx={-r * 0.35} cy={-r * 0.2} rx={r * 0.16} ry={r * 0.3} fill="#fff" opacity={0.5} />
    <path d={`M0 ${-r * 0.7} L${r * 0.08} ${-r * 1.2}`} stroke={INK} strokeWidth={7} />
    <path d={`M${r * 0.08} ${-r * 1.05} Q${r * 0.5} ${-r * 1.4} ${r * 0.7} ${-r * 1.05} Q${r * 0.4} ${-r * 0.9} ${r * 0.08} ${-r * 1.05}Z`} fill="#3fae4a" stroke={INK} strokeWidth={4} />
  </g>
);

export const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 80}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#e8e6dc" {...OUT} />
    <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.2} fill="#c8c5b8" />
    <circle cx={r * 0.35} cy={r * 0.25} r={r * 0.26} fill="#c8c5b8" />
    <circle cx={r * 0.1} cy={-r * 0.45} r={r * 0.11} fill="#c8c5b8" />
  </g>
);

export const Prism: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -50 L46 30 L-46 30 Z" fill="#bfefff" opacity={0.85} {...OUT} strokeWidth={5} />
    {['#ff3b4f', '#ff9a2e', '#ffe14d', '#3fd26b', '#3fa2ff', '#9b5cff'].map((c, i) => (
      <line key={c} x1={30} y1={-4 + i * 4} x2={120} y2={-30 + i * 14} stroke={c} strokeWidth={6} />
    ))}
  </g>
);

export const Clock: React.FC<{x: number; y: number; r?: number; t: number; warp?: number}> = ({x, y, r = 40, t, warp = 0}) => (
  <g transform={`translate(${x} ${y}) skewX(${warp * 20}) scale(1 ${1 - warp * 0.25})`}>
    <circle r={r} fill="#fff" {...OUT} strokeWidth={5} />
    <line x1={0} y1={0} x2={Math.cos(t * 3) * r * 0.75} y2={Math.sin(t * 3) * r * 0.75} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

export const Bolt: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string}> = ({x, y, s = 1, rot = 0, color = CYAN}) => (
  <path d="M-10 -60 L24 -60 L4 -8 L30 -8 L-22 64 L-6 6 L-30 6 Z" transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={color} {...OUT} strokeWidth={5} />
);

export const Formula: React.FC<{x: number; y: number; text: string; o?: number; s?: number; rot?: number; color?: string}> = ({x, y, text, o = 1, s = 1, rot = 0, color = GOLD}) => (
  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y}) scale(1)`} fontFamily={ANTON} fontSize={54 * s} fill={color} stroke={INK} strokeWidth={8 * s} paintOrder="stroke" opacity={o} textAnchor="middle">
    {text}
  </text>
);

/** Cuaderno abierto con el dibujo sencillo del experimento (ojo, aguja y círculos). */
export const Notebook: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-360} y={-230} width={720} height={460} rx={14} fill="#5b3a22" {...OUT} />
    <g transform={`scale(${open} 1)`}>
      <rect x={-340} y={-214} width={680} height={428} fill="url(#sepia)" {...OUT} strokeWidth={5} />
      <line x1={0} y1={-214} x2={0} y2={214} stroke="#a88a55" strokeWidth={5} />
      {Array.from({length: 9}, (_, i) => (
        <line key={i} x1={-320} y1={-170 + i * 44} x2={-20} y2={-170 + i * 44} stroke="#c8ad78" strokeWidth={2} />
      ))}
      {/* "texto" a mano */}
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M-310 ${-160 + i * 44} q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t${40 + (i % 3) * 10} 0`} fill="none" stroke="#5a4321" strokeWidth={3} />
      ))}
      {/* dibujo: ojo de perfil, aguja entre ojo y hueso, círculos */}
      <g transform="translate(170 0)" fill="none" stroke="#3b2a12" strokeWidth={4}>
        <path d="M-120 -90 Q-40 -150 60 -110 Q120 -60 100 40" />
        <circle cx={-10} cy={0} r={70} />
        <circle cx={-60} cy={-6} r={18} />
        <path d="M-150 60 L60 -34" strokeWidth={5} />
        <text x={-130} y={100} fontFamily="serif" fontStyle="italic" fontSize={24} fill="#3b2a12" stroke="none">
          a, b, c…
        </text>
        {[24, 40, 56].map((r) => (
          <circle key={r} cx={110} cy={-120} r={r * 0.6} strokeDasharray="5 5" />
        ))}
      </g>
    </g>
  </g>
);

export const Desk: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={0} width={520} height={40} fill="#7a4a24" {...OUT} />
    <rect x={-240} y={40} width={30} height={200} fill="#5b3a22" {...OUT} />
    <rect x={210} y={40} width={30} height={200} fill="#5b3a22" {...OUT} />
  </g>
);

/** Jefe de la oficina de patentes. */
export const Boss: React.FC<{x: number; y: number; t: number; fall?: number; stamp?: number; s?: number}> = ({x, y, t, fall = 0, stamp = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-fall * 80} 0 120)`}>
    {/* silla */}
    <rect x={-100} y={-40} width={200} height={30} fill="#3a2a1a" {...OUT} />
    <rect x={-100} y={-230} width={30} height={200} fill="#3a2a1a" {...OUT} />
    <path d="M-90 -40 Q-100 -200 0 -210 Q100 -200 90 -40 Z" fill="#3a3f52" {...OUT} />
    <path d="M-20 -200 L0 -120 L20 -200 Z" fill="#fff" {...OUT} strokeWidth={4} />
    <path d="M-8 -190 L0 -130 L8 -190 Z" fill={RED} />
    <ellipse cx={0} cy={-270} rx={64} ry={74} fill="#e8b892" {...OUT} />
    <path d="M-64 -280 Q-60 -330 -20 -340 M64 -280 Q60 -330 20 -340" fill="none" stroke="#6b6b6b" strokeWidth={10} />
    <circle cx={-22} cy={-280} r={8} fill={INK} />
    <circle cx={22} cy={-280} r={8} fill={INK} />
    <path d="M-36 -304 L-10 -296 M36 -304 L10 -296" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M-20 -236 Q0 -246 20 -236" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {/* brazo con sello */}
    <g transform={`translate(70 -150) rotate(${-40 + stamp * 50})`}>
      <path d="M0 0 L90 40" stroke={INK} strokeWidth={40} strokeLinecap="round" />
      <path d="M0 0 L90 40" stroke="#3a3f52" strokeWidth={28} strokeLinecap="round" />
      <rect x={80} y={36} width={40} height={50} fill="#5b3a22" {...OUT} strokeWidth={5} />
      <rect x={70} y={84} width={60} height={20} fill={RED} {...OUT} strokeWidth={5} />
    </g>
  </g>
);

export const Paper: React.FC<{x: number; y: number; rot?: number; s?: number; title?: string}> = ({x, y, rot = 0, s = 1, title = '1905'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-90} width={140} height={180} fill="#fbf6e6" {...OUT} strokeWidth={5} />
    <text y={-50} textAnchor="middle" fontFamily={ANTON} fontSize={30} fill={INK}>
      {title}
    </text>
    {[-20, 0, 20, 40, 60].map((yy) => (
      <line key={yy} x1={-50} y1={yy} x2={50} y2={yy} stroke="#9aa0b0" strokeWidth={4} />
    ))}
  </g>
);

export const Calendar: React.FC<{x: number; y: number; year: string; flip?: number; s?: number}> = ({x, y, year, flip = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-170} width={300} height={340} rx={14} fill="#fff" {...OUT} />
    <rect x={-150} y={-170} width={300} height={80} rx={14} fill={RED} {...OUT} />
    {[-90, -30, 30, 90].map((cx) => (
      <circle key={cx} cx={cx} cy={-170} r={12} fill="#ccc" {...OUT} strokeWidth={4} />
    ))}
    <text y={60} textAnchor="middle" fontFamily={ANTON} fontSize={130} fill={INK} transform={`scale(1 ${1 - Math.min(1, flip) * 0.9})`}>
      {year}
    </text>
  </g>
);

export const Tumbleweed: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.sin(t * 5)) * 40}) rotate(${t * 300})`}>
    {Array.from({length: 9}, (_, i) => (
      <ellipse key={i} rx={60} ry={24} transform={`rotate(${i * 20})`} fill="none" stroke="#a37a3c" strokeWidth={6} />
    ))}
  </g>
);

export const Mercury: React.FC<{x: number; y: number; r?: number; t: number; tongue?: number}> = ({x, y, r = 70, t, tongue = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#b6a79a" {...OUT} />
    <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.16} fill="#9a8b7e" />
    <circle cx={r * 0.38} cy={r * 0.3} r={r * 0.2} fill="#9a8b7e" />
    <circle cx={-r * 0.25} cy={-r * 0.05} r={r * 0.16} fill="#fff" {...OUT} strokeWidth={4} />
    <circle cx={r * 0.25} cy={-r * 0.05} r={r * 0.16} fill="#fff" {...OUT} strokeWidth={4} />
    <circle cx={-r * 0.2 + Math.sin(t * 8) * 3} cy={-r * 0.05} r={r * 0.07} fill={INK} />
    <circle cx={r * 0.3 + Math.sin(t * 8) * 3} cy={-r * 0.05} r={r * 0.07} fill={INK} />
    <path d={`M${-r * 0.35} ${r * 0.3} Q0 ${r * 0.55} ${r * 0.35} ${r * 0.3}`} fill="#5a1220" {...OUT} strokeWidth={4} />
    <path d={`M${-r * 0.1} ${r * 0.4} q${r * 0.1} ${r * 0.35 * tongue} ${r * 0.22} 0`} fill="#ff6b8a" {...OUT} strokeWidth={4} />
  </g>
);

export const WantedPoster: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 3, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-210} y={-270} width={420} height={540} fill="#e9d19a" {...OUT} />
    <text y={-190} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill={INK}>
      SE BUSCA
    </text>
    <rect x={-150} y={-160} width={300} height={250} fill="#d7b878" {...OUT} strokeWidth={5} />
    <circle cx={0} cy={-36} r={80} fill="#c7633a" {...OUT} />
    <text y={-10} textAnchor="middle" fontFamily={ANTON} fontSize={90} fill={INK}>
      ?
    </text>
    <text y={170} textAnchor="middle" fontFamily={ANTON} fontSize={84} fill={RED} stroke={INK} strokeWidth={4} paintOrder="stroke">
      VULCANO
    </text>
    <text y={226} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>
      planeta (dicen)
    </text>
  </g>
);

export const Astronomer: React.FC<{x: number; y: number; t: number; shrug?: number; s?: number}> = ({x, y, t, shrug = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* telescopio */}
    <g transform="translate(-120 -300) rotate(-30)">
      <rect x={-20} y={-30} width={260} height={60} rx={10} fill="#7b5a2e" {...OUT} />
      <rect x={220} y={-40} width={40} height={80} rx={8} fill={GOLD} {...OUT} />
    </g>
    <path d="M-120 -260 L-170 0 M-120 -260 L-70 0 M-120 -260 L-120 0" stroke={INK} strokeWidth={10} />
    {/* figura con túnica */}
    <path d="M40 0 Q20 -200 90 -260 Q160 -200 140 0 Z" fill="#3c2f6b" {...OUT} />
    <circle cx={90} cy={-300} r={50} fill="#e8b892" {...OUT} />
    <path d="M40 -320 L90 -420 L140 -320 Z" fill="#3c2f6b" {...OUT} />
    <Star x={90} y={-372} r={14} color={GOLD} />
    <circle cx={74} cy={-306} r={6} fill={INK} />
    <circle cx={106} cy={-306} r={6} fill={INK} />
    <path d={`M72 -280 Q90 ${-286 + shrug * 6} 108 -280`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {/* brazos encogidos */}
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M${90 + sd * 40} -220 L${90 + sd * 90} ${-200 - shrug * 60} L${90 + sd * 110} ${-250 - shrug * 70}`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
    ))}
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M${90 + sd * 40} -220 L${90 + sd * 90} ${-200 - shrug * 60} L${90 + sd * 110} ${-250 - shrug * 70}`} fill="none" stroke="#3c2f6b" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </g>
);

/** Pared con ojitos y examen calificado. */
export const Wall: React.FC<{t: number; exam?: number}> = ({t, exam = 0}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#c9b892" />
    {Array.from({length: 14}, (_, r) =>
      Array.from({length: 6}, (_, c) => (
        <rect key={`${r}-${c}`} x={c * 200 - (r % 2) * 100} y={r * 90} width={196} height={86} fill={r % 3 ? '#bba57c' : '#c4ae85'} stroke="#8e7a55" strokeWidth={4} />
      )),
    )}
  </g>
);

export const Urn: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-200} width={300} height={200} fill="#cfe7ff" opacity={0.85} {...OUT} />
    <rect x={-60} y={-214} width={120} height={20} fill={INK} />
    <text y={-80} textAnchor="middle" fontFamily={ANTON} fontSize={60} fill={INK}>
      VOTOS
    </text>
  </g>
);

export const Sock: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30 -110 L30 -110 L30 20 Q30 70 -20 70 L-90 70 Q-120 40 -90 14 L-30 14 Z" fill="#f2f2f2" {...OUT} />
    <rect x={-30} y={-110} width={60} height={30} fill={RED} {...OUT} strokeWidth={5} />
    <circle cx={-80} cy={50} r={8} fill={NAVY} />
  </g>
);

export const BigX: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={RED} strokeWidth={22} strokeLinecap="round">
    <line x1={-60} y1={-60} x2={60} y2={60} />
    <line x1={60} y1={-60} x2={-60} y2={60} />
  </g>
);
