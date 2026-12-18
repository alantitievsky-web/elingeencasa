import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BLUE, FONT, LINE, WHITE, YEL, rnd} from './core';

export const CYAN = BLUE;
export const GOLD = YEL;
export const OLD = '#6b4a2b';
export const NEW = '#e9ad4f';

/* ---------- Silueta humana hecha de segmentos ---------- */
type Seg = [number, number, number, number, number]; // x1,y1,x2,y2,ancho
const BODY: Seg[] = [
  [0, -300, 0, 40, 160], // torso
  [-95, -255, -165, 60, 54], // brazo izq
  [95, -255, 165, 60, 54], // brazo der
  [-45, 60, -70, 470, 72], // pierna izq
  [45, 60, 70, 470, 72], // pierna der
  [0, -330, 0, -300, 60], // cuello
];
const HEAD = {x: 0, y: -400, r: 72};

/** Puntos (células) repartidos dentro del cuerpo. */
export const BODY_CELLS = (() => {
  const pts: {x: number; y: number}[] = [];
  let i = 0;
  while (pts.length < 230) {
    i++;
    const u = rnd('u' + i);
    const v = rnd('v' + i);
    if (u < 0.12) {
      const a = v * Math.PI * 2;
      const r = Math.sqrt(rnd('r' + i)) * HEAD.r * 0.85;
      pts.push({x: HEAD.x + Math.cos(a) * r, y: HEAD.y + Math.sin(a) * r});
      continue;
    }
    const s = BODY[Math.floor(rnd('s' + i) * 5)];
    const k = v;
    const off = (rnd('o' + i) - 0.5) * s[4] * 0.8;
    const dx = s[2] - s[0];
    const dy = s[3] - s[1];
    const L = Math.hypot(dx, dy);
    pts.push({x: s[0] + dx * k + (-dy / L) * off, y: s[1] + dy * k + (dx / L) * off});
  }
  return pts;
})();

export const Body: React.FC<{color?: string; glow?: number; fill?: number; outline?: number}> = ({color = CYAN, glow = 1, fill = 0.18, outline = 1}) => (
  <g>
    {glow > 0 ? <ellipse cx={0} cy={0} rx={380} ry={620} fill="url(#bodyGlow)" opacity={glow} /> : null}
    <g opacity={outline}>
      {BODY.map((s, i) => (
        <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={color} strokeWidth={s[4] + 10} strokeLinecap="round" />
      ))}
      <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r + 5} fill={color} />
    </g>
    {BODY.map((s, i) => (
      <line key={'f' + i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke="#0b1838" strokeWidth={s[4] - 4} strokeLinecap="round" />
    ))}
    <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r - 7} fill="#0b1838" />
    <g opacity={fill}>
      {BODY.map((s, i) => (
        <line key={'g' + i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={color} strokeWidth={s[4] - 4} strokeLinecap="round" />
      ))}
      <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r - 7} fill={color} />
    </g>
  </g>
);

/** Células que parpadean: se apagan y se encienden. rate = qué tan rápido. */
export const Cells: React.FC<{t: number; rate?: number; color?: string; color2?: string; n?: number; r?: number}> = ({t, rate = 1, color = CYAN, color2 = WHITE, n = 230, r = 7}) => (
  <g>
    {BODY_CELLS.slice(0, n).map((p, i) => {
      const ph = rnd('ph' + i) * 10;
      const per = 0.8 + rnd('pe' + i) * 1.6;
      const x = ((t * rate + ph) % per) / per; // 0..1
      const on = x < 0.82 ? 1 : 0.1; // apagada un instante
      const fresh = x < 0.15 ? 1 - x / 0.15 : 0; // recién encendida = blanca
      return <circle key={i} cx={p.x} cy={p.y} r={r * (0.7 + 0.5 * rnd('rr' + i)) * (0.6 + 0.4 * on)} fill={fresh > 0.3 ? color2 : color} opacity={on} />;
    })}
  </g>
);

/* ---------- Barco griego de tablas ---------- */
export const PLANKS = 11;
const HULL = 'M-380,-10 L380,-10 C365,70 300,150 210,170 L-210,170 C-300,150 -365,70 -380,-10 Z';
/** newAt(i) -> 0..1 cuánto se ha cambiado la tabla i. */
export const Ship: React.FC<{newK?: (i: number) => number; sail?: number; rock?: number; planksAsCells?: number; mast?: boolean}> = ({
  newK = () => 0,
  sail = 1,
  rock = 0,
  planksAsCells = 0,
  mast = true,
}) => {
  const f = useCurrentFrame();
  const w = 760 / PLANKS;
  return (
    <g transform={`rotate(${Math.sin(f * 0.05) * 1.5 * rock})`}>
      {/* mástil y vela */}
      {mast ? <rect x={-8} y={-460} width={16} height={460} fill="#8a6136" /> : null}
      <g opacity={sail}>
        <path d="M-170,-420 L170,-420 L190,-120 L-190,-120 Z" fill="#f4ead2" />
        {[-110, -40, 30, 100].map((x, i) => (
          <path key={i} d={`M${x},-420 L${x + 30},-420 L${x + 36},-120 L${x + 2},-120 Z`} fill={GOLD} opacity={0.85} />
        ))}
        <line x1={-190} y1={-420} x2={190} y2={-420} stroke="#8a6136" strokeWidth={10} />
      </g>
      {/* remos */}
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={-240 + i * 80} y1={90} x2={-280 + i * 80 + Math.sin(f * 0.12 + i) * 14} y2={230} stroke="#8a6136" strokeWidth={8} strokeLinecap="round" />
      ))}
      {/* proa y popa */}
      <path d="M380,-10 C430,-40 440,-110 400,-140 C380,-150 370,-130 385,-120 C410,-100 400,-50 360,-30 Z" fill={NEW} />
      <path d="M-380,-10 C-420,-30 -430,-80 -410,-100 L-395,-90 C-405,-70 -395,-40 -360,-30 Z" fill={NEW} />
      {/* casco con tablas */}
      <clipPath id="hullClip">
        <path d={HULL} />
      </clipPath>
      <g clipPath="url(#hullClip)">
        {Array.from({length: PLANKS}).map((_, i) => {
          const k = Math.max(0, Math.min(1, newK(i)));
          const x = -380 + i * w;
          const pop = Math.sin(Math.PI * Math.min(1, k * 1.0)) * 40; // la tabla salta al cambiarse
          return (
            <g key={i}>
              <rect x={x} y={-20} width={w - 3} height={200} fill={OLD} opacity={1 - k} />
              {k < 0.5 ? (
                <path d={`M${x + w * 0.3},20 l${w * 0.2},40 l-${w * 0.15},30 M${x + w * 0.6},90 l-${w * 0.2},35`} stroke="#3b2714" strokeWidth={4} fill="none" opacity={1 - k * 2} />
              ) : null}
              <rect x={x} y={-20 - pop} width={w - 3} height={200} fill={NEW} opacity={k} />
              {planksAsCells > 0 ? <circle cx={x + w / 2} cy={70} r={20} fill={CYAN} opacity={planksAsCells} /> : null}
            </g>
          );
        })}
      </g>
      <path d={HULL} fill="none" stroke="#3b2714" strokeWidth={6} />
      <line x1={-380} y1={-10} x2={380} y2={-10} stroke="#3b2714" strokeWidth={10} />
    </g>
  );
};

/* Olas animadas */
export const Waves: React.FC<{y: number; t: number; color?: string; o?: number}> = ({y, t, color = '#173a80', o = 1}) => (
  <g opacity={o}>
    {[0, 1, 2].map((k) => (
      <path
        key={k}
        d={`M-100,${y + k * 40} ${Array.from({length: 14})
          .map((_, i) => `Q${-100 + i * 100 + 50 + ((t * 60 * (k + 1)) % 100)},${y + k * 40 + (i % 2 ? 18 : -18)} ${-100 + (i + 1) * 100},${y + k * 40}`)
          .join(' ')} L1200,1920 L-100,1920 Z`}
        fill={color}
        opacity={0.45 + k * 0.15}
      />
    ))}
  </g>
);

/* ---------- Red de neuronas ---------- */
export const NODES = (() => {
  const pts: {x: number; y: number}[] = [];
  let i = 0;
  while (pts.length < 16 && i < 500) {
    i++;
    const x = 140 + rnd('nx' + i) * 800;
    const y = 300 + rnd('ny' + i) * 820;
    if (pts.every((p) => Math.hypot(p.x - x, p.y - y) > 170)) pts.push({x, y});
  }
  return pts;
})();
const EDGES = (() => {
  const e: {a: number; b: number; grp: number}[] = [];
  NODES.forEach((p, a) =>
    NODES.forEach((q, b) => {
      if (b <= a) return;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 360) e.push({a, b, grp: rnd('g' + a + '-' + b) < 0.5 ? 0 : 1});
    }),
  );
  return e;
})();
/** k: 0 = conexiones del grupo A, 1 = grupo B (recableado). flash: brillo. */
export const Network: React.FC<{t: number; k: number; o?: number}> = ({t, k, o = 1}) => (
  <g opacity={o}>
    {EDGES.map((e, i) => {
      const p = NODES[e.a];
      const q = NODES[e.b];
      const op = e.grp === 0 ? 1 - k : k;
      if (op <= 0.01) return null;
      const glow = e.grp === 1 ? Math.max(0, 1 - Math.abs(k - 0.6) * 3) : 0;
      const pulse = (t * 0.8 + rnd('pp' + i)) % 1;
      const mx = (p.x + q.x) / 2 + (rnd('cx' + i) - 0.5) * 80;
      const my = (p.y + q.y) / 2 + (rnd('cy' + i) - 0.5) * 80;
      const bx = (1 - pulse) ** 2 * p.x + 2 * (1 - pulse) * pulse * mx + pulse ** 2 * q.x;
      const by = (1 - pulse) ** 2 * p.y + 2 * (1 - pulse) * pulse * my + pulse ** 2 * q.y;
      return (
        <g key={i} opacity={op}>
          <path d={`M${p.x},${p.y} Q${mx},${my} ${q.x},${q.y}`} stroke={e.grp === 1 ? GOLD : CYAN} strokeWidth={5 + glow * 6} fill="none" opacity={0.75} />
          <circle cx={bx} cy={by} r={7} fill={WHITE} opacity={0.9} />
        </g>
      );
    })}
    {NODES.map((p, i) => (
      <g key={i} transform={`translate(${p.x} ${p.y})`}>
        {Array.from({length: 5}).map((_, j) => {
          const a = (j / 5) * Math.PI * 2 + i;
          return <line key={j} x1={0} y1={0} x2={Math.cos(a) * 42} y2={Math.sin(a) * 42} stroke={CYAN} strokeWidth={5} strokeLinecap="round" opacity={0.7} />;
        })}
        <circle r={24} fill={CYAN} />
        <circle r={11} fill="#0b1838" opacity={0.5} />
      </g>
    ))}
  </g>
);

/* ---------- Iconos ---------- */
export const Drop: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-70 C30,-25 55,5 55,32 C55,64 30,85 0,85 C-30,85 -55,64 -55,32 C-55,5 -30,-25 0,-70 Z" fill="#ff5a6e" />
    <ellipse cx={-20} cy={30} rx={10} ry={18} fill="#fff" opacity={0.5} />
  </g>
);
export const Gut: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path
      d="M-60,-60 C-20,-80 30,-80 60,-55 C80,-35 60,-15 30,-20 C0,-25 -40,-20 -45,5 C-50,30 -10,30 20,25 C60,20 75,40 55,60 C35,80 -20,75 -45,85"
      stroke="#ff9f7a"
      strokeWidth={22}
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

export const Timer: React.FC<{k: number; r?: number; label: string}> = ({k, r = 150, label}) => (
  <g>
    <circle r={r} fill="none" stroke="#1d2f66" strokeWidth={26} />
    <circle r={r} fill="none" stroke={GOLD} strokeWidth={26} strokeDasharray={`${2 * Math.PI * r * k} 9999`} strokeLinecap="round" transform="rotate(-90)" />
    <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill={WHITE}>
      {label}
    </text>
  </g>
);

/* Foto tipo polaroid con un ícono simple. */
export const Photo: React.FC<{kind: number; s?: number; r?: number}> = ({kind, s = 1, r = 0}) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-70} width={120} height={140} rx={6} fill="#f4ead2" />
    <rect x={-50} y={-60} width={100} height={95} fill="#1d2f66" />
    {kind % 4 === 0 ? <circle cx={0} cy={-12} r={26} fill={GOLD} /> : null}
    {kind % 4 === 1 ? (
      <g>
        <rect x={-30} y={-5} width={60} height={30} fill="#ff9f7a" />
        <rect x={-3} y={-30} width={6} height={25} fill={WHITE} />
      </g>
    ) : null}
    {kind % 4 === 2 ? <path d="M-45,30 L-10,-30 L15,10 L28,-8 L48,30 Z" fill={CYAN} /> : null}
    {kind % 4 === 3 ? (
      <g>
        <circle cx={-15} cy={-20} r={12} fill={WHITE} />
        <circle cx={18} cy={-14} r={10} fill={GOLD} />
        <rect x={-25} y={-8} width={20} height={35} rx={8} fill={WHITE} />
        <rect x={10} y={-4} width={16} height={30} rx={7} fill={GOLD} />
      </g>
    ) : null}
  </g>
);

/* Defs extra */
export const TeseoDefs: React.FC = () => (
  <defs>
    <radialGradient id="bodyGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={CYAN} stopOpacity={0.35} />
      <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={GOLD} stopOpacity={0.45} />
      <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
    </radialGradient>
  </defs>
);

/** Fuente en texto pequeño, 60 % de opacidad, dentro de la zona segura. */
export const Src: React.FC<{text: string; o?: number; y?: number}> = ({text, o = 1, y = 1240}) => (
  <text x={490} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={LINE} opacity={0.6 * o}>
    {text}
  </text>
);
