import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BG1, BLUE, FONT, LINE, W, H, WHITE, YEL, YEL2, rnd} from './core';

export const G: React.FC<{x?: number; y?: number; s?: number; r?: number; o?: number; children?: React.ReactNode}> = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  o = 1,
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    {children}
  </g>
);

/* ---------- Fondo espacial con estrellas ---------- */
export const Space: React.FC<{shake?: number}> = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="bgGrad" cx="50%" cy="38%" r="80%">
          <stop offset="0%" stopColor="#1a2a6e" />
          <stop offset="55%" stopColor="#0d1640" />
          <stop offset="100%" stopColor="#05081a" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bgGrad)" />
      {Array.from({length: 140}).map((_, i) => {
        const x = rnd('sx' + i) * W;
        const y = (rnd('sy' + i) * H + f * (0.15 + rnd('sv' + i) * 0.5)) % H;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.05 * (0.5 + rnd('st' + i)) + i));
        return <circle key={i} cx={x} cy={y} r={0.8 + rnd('sr' + i) * 2.2} fill="#fff" opacity={tw * 0.8} />;
      })}
    </svg>
  );
};

/* ---------- Tierra girando (unidades: radio 1, se escala con r) ---------- */
const CONT = [
  'M-0.55,-0.35 C-0.35,-0.55 -0.05,-0.5 0.02,-0.3 C0.1,-0.1 -0.1,0.05 -0.2,0.2 C-0.3,0.35 -0.45,0.15 -0.5,0 C-0.6,-0.15 -0.7,-0.2 -0.55,-0.35 Z',
  'M0.25,-0.15 C0.4,-0.25 0.6,-0.1 0.55,0.1 C0.5,0.35 0.35,0.55 0.25,0.45 C0.15,0.3 0.2,0.1 0.12,0 C0.08,-0.08 0.15,-0.1 0.25,-0.15 Z',
  'M-0.15,0.45 C0,0.4 0.1,0.55 0.05,0.7 C0,0.8 -0.15,0.75 -0.2,0.65 C-0.25,0.55 -0.25,0.5 -0.15,0.45 Z',
  'M0.6,-0.6 C0.75,-0.65 0.9,-0.55 0.85,-0.45 C0.8,-0.35 0.65,-0.4 0.6,-0.45 Z',
];
export const Earth: React.FC<{r?: number; speed?: number; face?: boolean}> = ({r = 200, speed = 0.006}) => {
  const f = useCurrentFrame();
  const off = ((f * speed) % 2) * 2 - 2; // desplaza continentes de -2 a 2
  return (
    <g>
      <circle r={r * 1.18} fill="url(#atmo)" />
      <g transform={`scale(${r})`}>
        <circle r={1} fill="url(#earthG)" />
        <g clipPath="url(#earthClip)">
          {[-4, 0, 4].map((k) => (
            <g key={k} transform={`translate(${off + k} 0)`}>
              {CONT.map((d, i) => (
                <path key={i} d={d} fill="#3ccf6e" stroke="#1f8a46" strokeWidth={0.02} />
              ))}
              {CONT.map((d, i) => (
                <path key={'b' + i} d={d} transform="translate(2 0) scale(-1 1)" fill="#3ccf6e" stroke="#1f8a46" strokeWidth={0.02} />
              ))}
            </g>
          ))}
          <ellipse cx={0} cy={-0.92} rx={0.55} ry={0.12} fill="#f2f8ff" opacity={0.9} />
          <ellipse cx={0} cy={0.94} rx={0.5} ry={0.1} fill="#f2f8ff" opacity={0.9} />
          <circle r={1} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={0.5} transform="translate(0.35 0.3)" />
          <circle cx={-0.35} cy={-0.4} r={0.35} fill="#fff" opacity={0.12} />
        </g>
        <circle r={1} fill="none" stroke="#bfe6ff" strokeWidth={0.015} opacity={0.6} />
      </g>
    </g>
  );
};

/* ---------- Persona (muñequito) ---------- */
export const Person: React.FC<{jump?: number; color?: string; arms?: number; squash?: number; sleep?: boolean}> = ({
  jump = 0,
  color = WHITE,
  arms = 0,
  squash = 0,
  sleep = false,
}) => {
  const sy = 1 - squash * 0.25;
  const a = -30 - arms * 110; // ángulo de brazos
  const rad = (d: number) => (d * Math.PI) / 180;
  return (
    <g transform={`translate(0 ${-jump}) scale(${1 + squash * 0.12} ${sy})`}>
      <circle cx={0} cy={-62} r={13} fill={color} />
      <path d="M0,-48 L0,-20" stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path
        d={`M0,-42 L${Math.cos(rad(180 - a)) * 24},${-42 - Math.sin(rad(180 - a)) * 24} M0,-42 L${Math.cos(rad(a)) * 24},${-42 - Math.sin(rad(a)) * 24}`}
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path d={`M0,-20 L-10,${jump > 2 ? -6 : 0} M0,-20 L10,${jump > 2 ? -6 : 0}`} stroke={color} strokeWidth={9} strokeLinecap="round" />
      {sleep ? (
        <text x={18} y={-80} fontFamily={FONT} fontWeight={900} fontSize={22} fill={LINE}>
          z
        </text>
      ) : null}
    </g>
  );
};

/** Altura de salto sincronizada (parábola), en px. */
export const jumpH = (t: number, t0: number, flight = 0.75, hPx = 70) => {
  const u = (t - t0) / flight;
  if (u < 0 || u > 1) return 0;
  return 4 * hPx * u * (1 - u);
};

/* ---------- Multitud sobre la curva de la Tierra ---------- */
export const Crowd: React.FC<{t: number; jumpAt: number; rows?: number; cols?: number; width?: number; y0?: number; flight?: number; crouch?: number}> = ({
  t,
  jumpAt,
  rows = 6,
  cols = 16,
  width = 1100,
  y0 = 0,
  flight = 0.8,
  crouch = 0.25,
}) => {
  const colors = [WHITE, YEL, BLUE, WHITE, '#ff8fab'];
  const items = [];
  for (let r = rows - 1; r >= 0; r--) {
    const sc = 1 - r * 0.11;
    for (let c = 0; c < cols; c++) {
      const id = r * cols + c;
      const x = (c + (r % 2) * 0.5) * (width / cols) - width / 2 + (rnd('cx' + id) - 0.5) * 18;
      const y = y0 - r * 46 + Math.pow(x / 900, 2) * 160;
      const tt = t + (rnd('cj' + id) - 0.5) * 0.04;
      const h = jumpH(tt, jumpAt, flight, 85 * sc);
      const before = tt > jumpAt - crouch && tt < jumpAt ? (tt - (jumpAt - crouch)) / crouch : 0;
      const after = tt > jumpAt + flight && tt < jumpAt + flight + 0.2 ? 1 - (tt - jumpAt - flight) / 0.2 : 0;
      items.push(
        <g key={id} transform={`translate(${x} ${y}) scale(${sc})`} opacity={1 - r * 0.08}>
          <Person jump={h} color={colors[id % colors.length]} arms={h > 0 ? 1 : 0} squash={Math.max(before, after)} />
        </g>,
      );
    }
  }
  return <g>{items}</g>;
};

/* ---------- Balanza ---------- */
export const Scale: React.FC<{angle: number; left?: React.ReactNode; right?: React.ReactNode}> = ({angle, left, right}) => {
  const L = 340;
  const rad = (angle * Math.PI) / 180;
  const lx = -Math.cos(rad) * L;
  const ly = -Math.sin(rad) * L;
  const rx = Math.cos(rad) * L;
  const ry = Math.sin(rad) * L;
  const pan = (x: number, y: number, content: React.ReactNode) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0,0 L-110,170 M0,0 L110,170" stroke={LINE} strokeWidth={5} />
      <path d="M-140,170 L140,170 Q120,215 0,215 Q-120,215 -140,170 Z" fill="#2a3a80" stroke={LINE} strokeWidth={6} />
      <g transform="translate(0 168)">{content}</g>
    </g>
  );
  return (
    <g>
      <path d="M-120,520 L120,520 L30,440 L-30,440 Z" fill="#2a3a80" stroke={LINE} strokeWidth={6} />
      <rect x={-14} y={0} width={28} height={445} fill="#2a3a80" stroke={LINE} strokeWidth={6} />
      <g>
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={WHITE} strokeWidth={16} strokeLinecap="round" />
        <circle r={22} fill={YEL} stroke={BG1} strokeWidth={6} />
      </g>
      {pan(lx, ly, left)}
      {pan(rx, ry, right)}
    </g>
  );
};

/* ---------- Átomo ---------- */
export const Atom: React.FC<{r?: number}> = ({r = 220}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <circle r={r * 1.05} fill={BLUE} opacity={0.08} />
      {[0, 60, 120].map((rot, i) => (
        <g key={i} transform={`rotate(${rot})`}>
          <ellipse rx={r} ry={r * 0.36} fill="none" stroke={LINE} strokeWidth={5} opacity={0.8} />
          <circle
            cx={Math.cos(f * 0.12 + i * 2) * r}
            cy={Math.sin(f * 0.12 + i * 2) * r * 0.36}
            r={13}
            fill={BLUE}
          />
        </g>
      ))}
      <circle r={22} fill={YEL} />
    </g>
  );
};

/* ---------- Reloj ---------- */
export const Clock: React.FC<{hour: number; minute?: number; r?: number}> = ({hour, minute = 0, r = 90}) => {
  const ha = ((hour % 12) + minute / 60) * 30;
  const ma = minute * 6;
  const night = hour < 6 || hour >= 22;
  return (
    <g>
      <circle r={r} fill={night ? '#0e1640' : '#f4f7ff'} stroke={YEL} strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.7} stroke={night ? LINE : BG1} strokeWidth={5} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={night ? WHITE : BG1} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.68} stroke={night ? WHITE : BG1} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={8} fill={YEL2} />
    </g>
  );
};

/* ---------- Íconos ---------- */
export const WifiOff: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    {[80, 55, 30].map((r, i) => (
      <path key={i} d={`M${-r},${-r * 0.2} A${r * 1.1},${r * 1.1} 0 0 1 ${r},${-r * 0.2}`} transform={`translate(0 ${30 - i * 2})`} fill="none" stroke={WHITE} strokeWidth={12} strokeLinecap="round" />
    ))}
    <circle cx={0} cy={40} r={10} fill={WHITE} />
    <line x1={-80} y1={-60} x2={80} y2={70} stroke="#ff4d6d" strokeWidth={14} strokeLinecap="round" />
  </g>
);

export const Moon: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M20,-60 A60,60 0 1 0 60,30 A48,48 0 1 1 20,-60 Z" fill={YEL} />
  </g>
);
