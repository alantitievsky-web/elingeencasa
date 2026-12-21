import React from 'react';
import {BG1, BLUE, FONT, GREEN, RED, WHITE, YEL, YEL2, lerp, rnd} from './core';

/* ───────────── Definiciones compartidas (filtros neón, degradados, máscaras) ───────────── */
export const RDefs: React.FC = () => (
  <defs>
    <filter id="neon" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="7" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="neonBig" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="22" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="blurM" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <filter id="motionY" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur stdDeviation="0 16" />
    </filter>
    <radialGradient id="redG" cx="50%" cy="45%" r="75%">
      <stop offset="0%" stopColor="#ff4a6c" />
      <stop offset="55%" stopColor="#c4102f" />
      <stop offset="100%" stopColor="#4a0512" />
    </radialGradient>
    <radialGradient id="blackG" cx="50%" cy="45%" r="75%">
      <stop offset="0%" stopColor="#2a2d3d" />
      <stop offset="60%" stopColor="#0d0e16" />
      <stop offset="100%" stopColor="#020205" />
    </radialGradient>
    <radialGradient id="greenG" cx="50%" cy="45%" r="75%">
      <stop offset="0%" stopColor="#4dff9a" />
      <stop offset="55%" stopColor="#0f9d4c" />
      <stop offset="100%" stopColor="#023318" />
    </radialGradient>
    <linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fff1b0" />
      <stop offset="45%" stopColor={YEL} />
      <stop offset="100%" stopColor="#9a5a00" />
    </linearGradient>
    <radialGradient id="woodG" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stopColor="#6b3a1c" />
      <stop offset="100%" stopColor="#2a1207" />
    </radialGradient>
    <radialGradient id="coneG" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stopColor="#3a2a55" />
      <stop offset="100%" stopColor="#0b0a1a" />
    </radialGradient>
    <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fff" stopOpacity={0.4} />
      <stop offset="60%" stopColor="#fff" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="reelG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#7c7f96" />
      <stop offset="18%" stopColor="#f4f4fb" />
      <stop offset="82%" stopColor="#f4f4fb" />
      <stop offset="100%" stopColor="#7c7f96" />
    </linearGradient>
    <linearGradient id="slotBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#2b0f44" />
      <stop offset="100%" stopColor="#0c0620" />
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="45%" r="70%">
      <stop offset="55%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.85} />
    </radialGradient>
    <filter id="sepia">
      <feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0  0.35 0.69 0.17 0 0  0.27 0.53 0.13 0 0  0 0 0 1 0" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>
);

/* ───────────── Reflejo en el piso ───────────── */
let reflId = 0;
export const Reflect: React.FC<{floor: number; o?: number; children: React.ReactNode}> = ({floor, o = 0.3, children}) => {
  const id = React.useMemo(() => `rf${reflId++}`, []);
  return (
    <g>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={floor} width={1080} height={600}>
        <rect x={0} y={floor} width={1080} height={420} fill="url(#fadeDownM)" />
        <linearGradient id="fadeDownM" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={o} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </mask>
      <g mask={`url(#${id})`}>
        <g transform={`translate(0 ${2 * floor}) scale(1 -1)`}>{children}</g>
      </g>
      {children}
    </g>
  );
};

/* ───────────── Rueda europea ───────────── */
export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colorOf = (n: number) => (n === 0 ? GREEN : REDS.has(n) ? RED : '#14151f');
export const pocketAngle = (i: number) => (i / 37) * 360; // grados, 0 = arriba

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const wedge = (r1: number, r2: number, a1: number, a2: number) => {
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r2, a2);
  const [x3, y3] = polar(r1, a2);
  const [x4, y4] = polar(r1, a1);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
};

/**
 * Rueda vista desde arriba. rot = giro de la rueda (grados).
 * ball: ángulo absoluto de la bola (grados) y radio relativo (1 = pista exterior, 0.78 = casillas).
 */
export const Wheel: React.FC<{
  x: number;
  y: number;
  r: number;
  rot: number;
  ball?: {a: number; r: number; o?: number};
  zeroGlow?: number;
  dim?: number;
  lights?: number;
  explode?: number;
}> = ({x, y, r, rot, ball, zeroGlow = 0, dim = 0, lights = 1, explode = 0}) => {
  const rIn = r * 0.6;
  const rOut = r * 0.82;
  const seg = 360 / 37;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* halo */}
      <circle r={r * 1.12} fill="none" stroke={YEL} strokeWidth={6} opacity={0.35 * lights * (1 - explode)} filter="url(#neonBig)" />
      <g opacity={1 - explode}>
        <circle r={r} fill="url(#woodG)" stroke="url(#goldG)" strokeWidth={r * 0.05} />
        <circle r={r * 0.9} fill="#120a12" stroke="#000" strokeWidth={4} />
        {/* bombillos del borde */}
        {Array.from({length: 24}, (_, i) => {
          const [bx, by] = polar(r * 0.955, i * 15 + 7);
          return <circle key={i} cx={bx} cy={by} r={r * 0.014} fill="#fff6c8" opacity={lights * (0.5 + 0.5 * ((i % 2) as number))} />;
        })}
      </g>
      <g transform={`rotate(${rot})`}>
        {ORDER.map((n, i) => {
          const a = pocketAngle(i);
          const isZ = n === 0;
          const [ex, ey] = polar(r * 1.6 * explode, a);
          const [tx, ty] = polar((rIn + rOut) / 2 + (rOut - rIn) * 0.18, a);
          return (
            <g key={n} transform={`translate(${ex} ${ey})`} opacity={isZ ? 1 : 1 - explode}>
              <path d={wedge(rIn, rOut, a - seg / 2, a + seg / 2)} fill={colorOf(n)} stroke="url(#goldG)" strokeWidth={2.5} opacity={isZ ? 1 : 1 - dim * 0.8} />
              {isZ && zeroGlow > 0 ? <path d={wedge(rIn, rOut, a - seg / 2, a + seg / 2)} fill={GREEN} opacity={zeroGlow} filter="url(#neon)" /> : null}
              <text
                x={tx}
                y={ty}
                transform={`rotate(${a} ${tx} ${ty})`}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={FONT}
                fontWeight={800}
                fontSize={r * 0.07}
                fill={WHITE}
                opacity={isZ ? 1 : 1 - dim * 0.8}
              >
                {n}
              </text>
            </g>
          );
        })}
        <g opacity={1 - explode}>
          <circle r={rIn} fill="url(#coneG)" stroke="url(#goldG)" strokeWidth={4} />
          {[0, 90, 180, 270].map((a) => {
            const [bx, by] = polar(rIn * 0.75, a);
            return <line key={a} x1={0} y1={0} x2={bx} y2={by} stroke="url(#goldG)" strokeWidth={r * 0.035} strokeLinecap="round" />;
          })}
          <circle r={r * 0.09} fill="url(#goldG)" />
          <circle r={r * 0.04} fill="#fff6c8" />
        </g>
      </g>
      {ball && (ball.o ?? 1) > 0 ? (
        (() => {
          const [bx, by] = polar(r * ball.r, ball.a);
          return (
            <g opacity={ball.o ?? 1}>
              <circle cx={bx + 4} cy={by + 6} r={r * 0.045} fill="#000" opacity={0.5} />
              <circle cx={bx} cy={by} r={r * 0.045} fill="#fff" filter="url(#neon)" />
              <circle cx={bx - r * 0.012} cy={by - r * 0.014} r={r * 0.015} fill="#fff" />
            </g>
          );
        })()
      ) : null}
    </g>
  );
};

/* ───────────── Casilla suelta ───────────── */
export const Pocket: React.FC<{x: number; y: number; n: number; s?: number; o?: number; glow?: number}> = ({x, y, n, s = 1, o = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {glow > 0 ? <rect x={-44} y={-58} width={88} height={116} rx={16} fill={GREEN} opacity={glow} filter="url(#neonBig)" /> : null}
    <rect x={-40} y={-54} width={80} height={108} rx={14} fill={colorOf(n)} stroke="url(#goldG)" strokeWidth={4} />
    <rect x={-32} y={-46} width={64} height={30} rx={10} fill="#fff" opacity={0.12} />
    <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={WHITE}>
      {n}
    </text>
  </g>
);

/* ───────────── Ficha de casino (2D con grosor) ───────────── */
export const Chip: React.FC<{x: number; y: number; r?: number; color?: string; o?: number}> = ({x, y, r = 46, color = RED, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <ellipse cy={r * 0.16} rx={r} ry={r * 0.42} fill="#000" opacity={0.45} />
    <ellipse rx={r} ry={r * 0.42} fill={color} stroke="#fff" strokeWidth={2} />
    {[0, 60, 120, 180, 240, 300].map((a) => {
      const rad = (a * Math.PI) / 180;
      return <ellipse key={a} cx={Math.cos(rad) * r * 0.82} cy={Math.sin(rad) * r * 0.34} rx={r * 0.12} ry={r * 0.07} fill="#fff" />;
    })}
    <ellipse rx={r * 0.55} ry={r * 0.23} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="6 5" />
  </g>
);

/** Pila de fichas: n fichas apiladas de abajo hacia arriba. */
export const ChipStack: React.FC<{x: number; y: number; n: number; r?: number; color?: string}> = ({x, y, n, r = 46, color = RED}) => (
  <g>
    {Array.from({length: Math.max(0, Math.floor(n))}, (_, i) => (
      <g key={i}>
        <rect x={x - r} y={y - i * r * 0.2 - r * 0.2} width={r * 2} height={r * 0.2} fill={color} />
        {[...Array(5)].map((__, j) => (
          <rect key={j} x={x - r + (j + 0.3) * r * 0.4} y={y - i * r * 0.2 - r * 0.2} width={r * 0.14} height={r * 0.2} fill="#fff" opacity={0.85} />
        ))}
        <Chip x={x} y={y - (i + 1) * r * 0.2} r={r} color={color} />
      </g>
    ))}
  </g>
);

/* ───────────── Moneda ───────────── */
export const Coin: React.FC<{x: number; y: number; r?: number; o?: number; rot?: number}> = ({x, y, r = 30, o = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(Math.cos(rot)))} 1)`} opacity={o}>
    <circle r={r} fill="url(#goldG)" stroke="#7a4300" strokeWidth={3} />
    <circle r={r * 0.75} fill="none" stroke="#7a4300" strokeWidth={2} />
    <text y={r * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r} fill="#7a4300">
      $
    </text>
  </g>
);

/* ───────────── "La casa": casino de neón ───────────── */
export const House: React.FC<{x: number; y: number; s?: number; lights?: number; t?: number}> = ({x, y, s = 1, lights = 1, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 0 L-170 -170 L170 -170 L170 0 Z" fill="#1a0f2e" stroke={YEL} strokeWidth={5} />
    <path d="M-190 -170 L0 -290 L190 -170 Z" fill="#241040" stroke={YEL} strokeWidth={5} />
    <rect x={-60} y={-110} width={120} height={110} rx={10} fill="#0b0716" stroke={YEL} strokeWidth={4} />
    {[-125, 125].map((wx) => (
      <rect key={wx} x={wx - 30} y={-140} width={60} height={70} rx={8} fill={YEL} opacity={0.25 + 0.5 * lights} />
    ))}
    <rect x={-150} y={-232} width={300} height={56} rx={12} fill={BG1} stroke={RED} strokeWidth={4} filter="url(#neon)" />
    <text y={-191} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={RED} letterSpacing={4}>
      LA CASA
    </text>
    {Array.from({length: 14}, (_, i) => (
      <circle key={i} cx={-160 + i * 24.6} cy={-12} r={5} fill="#fff6c8" opacity={lights * (0.4 + 0.6 * (((Math.floor(t * 8) + i) % 3) === 0 ? 1 : 0.3))} />
    ))}
  </g>
);

/* ───────────── Tablero de resultados (marcador del casino) ───────────── */
export const Board: React.FC<{x: number; y: number; n: number; rows?: number; o?: number; fadeAll?: number}> = ({x, y, n, rows = 13, o = 1, fadeAll = 0}) => {
  const cols = Math.ceil(26 / rows);
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={-20} y={-20} width={cols * 72 + 40} height={rows * 66 + 40} rx={22} fill="#0b0d1c" stroke={BLUE} strokeWidth={3} opacity={0.9} />
      {Array.from({length: Math.floor(n)}, (_, i) => {
        const c = Math.floor(i / rows);
        const rr = i % rows;
        return (
          <g key={i} opacity={1 - fadeAll}>
            <circle cx={c * 72 + 36} cy={rr * 66 + 33} r={27} fill="#14151f" stroke="#cfd3ff" strokeWidth={3} />
            <text x={c * 72 + 36} y={rr * 66 + 42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#cfd3ff">
              N
            </text>
          </g>
        );
      })}
    </g>
  );
};

/* ───────────── Casino de Montecarlo (silueta Belle Époque) ───────────── */
export const MonteCarlo: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#3a2a17" stroke="#d9b77a" strokeWidth={3}>
    <rect x={-380} y={-200} width={760} height={200} />
    <rect x={-120} y={-300} width={240} height={110} />
    <path d="M-80 -300 Q0 -420 80 -300 Z" />
    <rect x={-8} y={-450} width={16} height={60} />
    {[-330, 330].map((tx) => (
      <g key={tx}>
        <rect x={tx - 40} y={-330} width={80} height={140} />
        <path d={`M${tx - 40} -330 Q${tx} -420 ${tx + 40} -330 Z`} />
      </g>
    ))}
    {Array.from({length: 9}, (_, i) => (
      <path key={i} d={`M${-320 + i * 80} 0 L${-320 + i * 80} -120 Q${-290 + i * 80} -160 ${-260 + i * 80} -120 L${-260 + i * 80} 0`} fill="#1c130a" />
    ))}
  </g>
);

/* ───────────── Tragamonedas ───────────── */
export const SYMS = ['7', '🍒', 'BAR', '🔔', '🍋', '💎'];
const SymG: React.FC<{s: string; y: number}> = ({s, y}) =>
  s === '7' ? (
    <text y={y + 52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={RED} stroke="#5c0010" strokeWidth={5} paintOrder="stroke">
      7
    </text>
  ) : s === 'BAR' ? (
    <g>
      <rect x={-78} y={y - 34} width={156} height={68} rx={12} fill="#14151f" />
      <text y={y + 20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={YEL}>
        BAR
      </text>
    </g>
  ) : (
    <text y={y + 40} textAnchor="middle" fontFamily={`${FONT}, 'Noto Color Emoji'`} fontSize={110}>
      {s}
    </text>
  );

/** Un rodillo: pos = índice (fraccional) del símbolo que queda en la línea central. */
export const Reel: React.FC<{x: number; y: number; pos: number; strip: string[]; blur?: number; win?: number}> = ({x, y, pos, strip, blur = 0, win = 0}) => {
  const H = 190;
  const L = strip.length;
  const base = Math.floor(pos);
  const frac = pos - base;
  const id = `reel${x}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}>
        <rect x={-110} y={-H * 1.5} width={220} height={H * 3} rx={18} />
      </clipPath>
      <rect x={-110} y={-H * 1.5} width={220} height={H * 3} rx={18} fill="url(#reelG)" />
      <g clipPath={`url(#${id})`}>
        <g filter={blur > 0.3 ? 'url(#motionY)' : undefined}>
          {[-2, -1, 0, 1, 2].map((k) => {
            const idx = (((base + k) % L) + L) % L;
            // símbolos con índice mayor quedan arriba: el rodillo gira hacia abajo
            return <SymG key={k} s={strip[idx]} y={-(k - frac) * H} />;
          })}
        </g>
      </g>
      {win > 0 ? <rect x={-110} y={-H / 2} width={220} height={H} rx={14} fill="none" stroke={YEL} strokeWidth={8} opacity={win} filter="url(#neon)" /> : null}
    </g>
  );
};

export const SlotMachine: React.FC<{x: number; y: number; pos: number[]; blur?: number[]; win?: number[]; lights?: number; t?: number; s?: number}> = ({
  x,
  y,
  pos,
  blur = [0, 0, 0],
  win = [0, 0, 0],
  lights = 1,
  t = 0,
  s = 1,
}) => {
  const strips = [
    ['7', '🍒', 'BAR', '🔔', '🍋', '💎', '🍒', 'BAR'],
    ['7', '🍋', '🔔', 'BAR', '🍒', '💎', '🍋', '🔔'],
    ['7', 'BAR', '🍒', '💎', '🔔', '🍋', 'BAR', '🍒'],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-430} y={-470} width={860} height={940} rx={60} fill="url(#slotBody)" stroke={YEL} strokeWidth={8} />
      <rect x={-430} y={-470} width={860} height={940} rx={60} fill="none" stroke={BLUE} strokeWidth={4} opacity={0.6 * lights} filter="url(#neon)" />
      {Array.from({length: 22}, (_, i) => {
        const side = i < 11 ? -1 : 1;
        const k = i % 11;
        return <circle key={i} cx={side * 400} cy={-420 + k * 84} r={9} fill="#fff6c8" opacity={lights * ((Math.floor(t * 10) + k) % 2 ? 1 : 0.3)} />;
      })}
      <rect x={-260} y={-440} width={520} height={92} rx={20} fill={BG1} stroke={RED} strokeWidth={4} filter="url(#neon)" />
      <text y={-376} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={RED} letterSpacing={6}>
        JACKPOT
      </text>
      <rect x={-372} y={-310} width={744} height={600} rx={28} fill="#05060d" />
      {[-245, 0, 245].map((rx, i) => (
        <Reel key={i} x={rx} y={-10} pos={pos[i]} strip={strips[i]} blur={blur[i]} win={win[i]} />
      ))}
      {/* línea de pago */}
      <line x1={-380} y1={-10} x2={380} y2={-10} stroke={RED} strokeWidth={5} opacity={0.85} />
      <path d="M-405 -40 L-375 -10 L-405 20 Z M405 -40 L375 -10 L405 20 Z" fill={RED} />
      {/* brillo de vidrio */}
      <path d="M-372 -310 L-120 -310 L-372 120 Z" fill="#fff" opacity={0.06} />
      <rect x={-300} y={330} width={600} height={90} rx={20} fill="#1a0c2e" stroke={YEL} strokeWidth={4} />
      <text y={392} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={YEL}>
        777 = JACKPOT
      </text>
    </g>
  );
};

/* ───────────── Cerebro ───────────── */
const BRAIN =
  'M-250 40 C-300 -40 -260 -170 -160 -200 C-130 -270 -20 -290 40 -250 C110 -290 220 -250 240 -170 C320 -140 330 -20 270 40 C300 110 230 180 150 170 C110 230 10 230 -30 190 C-90 230 -200 200 -210 140 C-280 130 -290 80 -250 40 Z';
const FOLDS = [
  'M-180 -120 C-120 -150 -80 -90 -20 -120',
  'M20 -200 C60 -150 120 -190 170 -140',
  'M-220 20 C-160 -20 -110 40 -40 0 C10 -30 60 20 120 -10',
  'M-160 120 C-110 80 -60 140 0 100',
  'M60 110 C120 70 170 120 230 70',
  'M140 -60 C180 -20 220 -60 250 -20',
  'M-60 -60 C-20 -20 40 -70 80 -30',
];
export const Brain: React.FC<{x: number; y: number; s?: number; glow?: number; zones?: number; t?: number; o?: number; color?: string}> = ({
  x,
  y,
  s = 1,
  glow = 0,
  zones = 0,
  t = 0,
  o = 1,
  color = BLUE,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d={BRAIN} fill="#0d1430" stroke={color} strokeWidth={7} filter="url(#neon)" />
    {FOLDS.map((d, i) => (
      <path key={i} d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
    ))}
    {/* zonas de recompensa (estriado ventral, ínsula) */}
    {[
      [-30, 40, 70],
      [90, 10, 55],
    ].map(([zx, zy, zr], i) => (
      <g key={i}>
        <circle cx={zx} cy={zy} r={zr * (1 + 0.12 * Math.sin(t * 9 + i))} fill={YEL} opacity={zones * 0.75} filter="url(#neonBig)" />
        <circle cx={zx} cy={zy} r={zr * 0.45} fill="#fff6c8" opacity={zones} />
      </g>
    ))}
    {Array.from({length: 26}, (_, i) => {
      const a = rnd(`bx${i}`) * Math.PI * 2;
      const rr = 40 + rnd(`br${i}`) * 170;
      const px = Math.cos(a) * rr * 1.1;
      const py = Math.sin(a) * rr * 0.7 - 20;
      const f = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7);
      return <circle key={i} cx={px} cy={py} r={5} fill={i % 3 ? color : YEL} opacity={glow * f} />;
    })}
  </g>
);

/* ───────────── Anzuelo ───────────── */
export const HookIcon: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={YEL} strokeWidth={14} strokeLinecap="round" filter="url(#neon)">
    <line x1={0} y1={-400} x2={0} y2={-120} strokeWidth={4} stroke="#cfd3ff" />
    <circle cy={-130} r={14} strokeWidth={8} />
    <path d="M0 -116 L0 60 C0 140 -110 140 -110 60 L-110 30" />
    <path d="M-110 30 L-80 60" />
  </g>
);

/* ───────────── Cabeza (perfil) ───────────── */
export const Head: React.FC<{x: number; y: number; s?: number; o?: number; color?: string}> = ({x, y, s = 1, o = 1, color = BLUE}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path
      d="M-170 260 L-170 150 C-250 70 -260 -120 -140 -220 C-40 -300 140 -290 210 -170 C250 -100 240 -40 230 10 L280 90 L230 110 L240 170 C240 210 200 220 150 210 L140 260 Z"
      fill="#0d1430"
      stroke={color}
      strokeWidth={8}
      filter="url(#neon)"
    />
  </g>
);

/* ───────────── Partículas / polvo dorado ───────────── */
export const Particles: React.FC<{t: number; n?: number; color?: string; o?: number; speed?: number}> = ({t, n = 46, color = YEL, o = 1, speed = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const x0 = rnd(`px${i}`) * 1080;
      const sp = (20 + rnd(`ps${i}`) * 60) * speed;
      const y = 1920 - ((rnd(`py${i}`) * 1920 + t * sp) % 2100);
      const x = x0 + Math.sin(t * 0.8 + i) * 18;
      const r = 1.5 + rnd(`pr${i}`) * 3.5;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 3.1));
      const c = i % 5 === 0 ? BLUE : i % 7 === 0 ? RED : color;
      return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={tw * 0.7} />;
    })}
  </g>
);

/* ───────────── Estallido de rayos (golpe visual) ───────────── */
export const Burst: React.FC<{x: number; y: number; k: number; color?: string; n?: number; r?: number}> = ({x, y, k, color = YEL, n = 18, r = 700}) =>
  k <= 0 || k >= 1 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={1 - k}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r1 = lerp(60, r * 0.7, k);
        const r2 = lerp(140, r, k);
        return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );

/* ───────────── Texto neón ───────────── */
export const Neon: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  children: React.ReactNode;
  o?: number;
  s?: number;
  spacing?: number;
  anchor?: 'middle' | 'start' | 'end';
}> = ({x, y, size = 120, color = YEL, children, o = 1, s = 1, spacing = 0, anchor = 'middle'}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={spacing} filter="url(#neonBig)" opacity={0.9}>
      {children}
    </text>
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={FONT}
      fontWeight={900}
      fontSize={size}
      fill={WHITE}
      stroke={color}
      strokeWidth={size * 0.06}
      paintOrder="stroke"
      letterSpacing={spacing}
    >
      {children}
    </text>
  </g>
);

export {YEL2};
