import React from 'react';
import {useCurrentFrame} from 'remotion';
import {GOLD, INK, INK2, Ink, PAPER, PAPER_D, RED, lerp, p, rnd} from './core';

type G = {x?: number; y?: number; s?: number; r?: number; o?: number; children?: React.ReactNode};
export const Grp: React.FC<G & {style?: React.CSSProperties; filter?: string}> = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  o = 1,
  children,
  style,
  filter,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} style={style} filter={filter}>
    {children}
  </g>
);

/* ---------------- Biblioteca (templo griego) ---------------- */
export const Temple: React.FC<{prog: number; dim?: number; label?: boolean; fill?: string}> = ({
  prog,
  dim = 0,
  label = true,
  fill = PAPER,
}) => {
  const a = (s: number, e: number) => Math.max(0, Math.min(1, (prog - s) / (e - s)));
  const cols = [-230, -138, -46, 46, 138, 230];
  return (
    <g opacity={1 - dim * 0.55}>
      <Ink d="M-320,0 L320,0 L320,-30 L-320,-30 Z" prog={a(0, 0.25)} fill={fill} fillProg={a(0.1, 0.3)} w={7} />
      <Ink d="M-295,-30 L295,-30 L295,-60 L-295,-60 Z" prog={a(0.05, 0.3)} fill={fill} fillProg={a(0.1, 0.3)} w={7} />
      {cols.map((cx, i) => (
        <g key={i}>
          <Ink
            d={`M${cx - 22},-60 L${cx - 18},-360 L${cx + 18},-360 L${cx + 22},-60 Z`}
            prog={a(0.15 + i * 0.05, 0.5 + i * 0.05)}
            fill={fill}
            fillProg={a(0.3, 0.6)}
            w={6}
          />
          <Ink d={`M${cx - 6},-70 L${cx - 5},-350 M${cx + 6},-70 L${cx + 5},-350`} prog={a(0.4 + i * 0.04, 0.7)} w={2.5} color={INK2} />
          <Ink d={`M${cx - 30},-360 L${cx + 30},-360 L${cx + 26},-372 L${cx - 26},-372 Z`} prog={a(0.45, 0.65)} w={4} />
        </g>
      ))}
      <Ink d="M-300,-372 L300,-372 L300,-420 L-300,-420 Z" prog={a(0.55, 0.75)} fill={fill} fillProg={a(0.6, 0.8)} w={7} />
      <Ink d="M-325,-420 L0,-560 L325,-420 Z" prog={a(0.65, 0.95)} fill={fill} fillProg={a(0.75, 0.95)} w={7} />
      <Ink d="M-250,-432 L0,-535 L250,-432" prog={a(0.8, 1)} w={3} color={INK2} />
      {label ? (
        <text x={0} y={-386} fontFamily="GFS Didot" fontWeight={400} fontSize={30} letterSpacing={6} textAnchor="middle" fill={INK} opacity={a(0.8, 1)}>
          ΒΙΒΛΙΟΘΗΚΗ
        </text>
      ) : null}
      {dim > 0 ? (
        <g opacity={dim}>
          {/* polvo y telarañas */}
          <path d="M-300,-372 Q-250,-330 -230,-300 M-300,-372 Q-270,-320 -275,-290 M-300,-372 L-240,-345" stroke="#6b5a45" strokeWidth={2} fill="none" />
          <path d="M300,-372 Q250,-330 230,-300 M300,-372 Q270,-320 275,-290 M300,-372 L240,-345" stroke="#6b5a45" strokeWidth={2} fill="none" />
          <path d="M-120,-60 L-100,-180 L-130,-260 M60,-420 L80,-470 L50,-500" stroke={INK} strokeWidth={4} fill="none" />
          <rect x={-330} y={-570} width={660} height={570} fill="#7a6a55" opacity={0.25} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------------- Fuego ---------------- */
const flame = (w: number, h: number, dx: number) =>
  `M${-w},0 C${-w},${-h * 0.45} ${dx - w * 0.35},${-h * 0.7} ${dx},${-h} C${dx + w * 0.35},${-h * 0.7} ${w},${-h * 0.45} ${w},0 Z`;

export const Fire: React.FC<{size?: number; seed?: number; intensity?: number}> = ({size = 1, seed = 1, intensity = 1}) => {
  const f = useCurrentFrame();
  const tongues = [-0.9, -0.45, 0, 0.45, 0.9];
  if (intensity <= 0) return null;
  return (
    <g transform={`scale(${size * intensity})`}>
      {tongues.map((o, i) => {
        const ph = f * 0.35 + i * 1.7 + seed;
        const h = 170 * (1 - Math.abs(o) * 0.45) * (0.85 + 0.2 * Math.sin(ph * 1.3));
        const dx = 22 * Math.sin(ph);
        return (
          <g key={i} transform={`translate(${o * 70} 0)`}>
            <path d={flame(48, h, dx)} fill="url(#flameOuter)" stroke={RED} strokeWidth={3} />
            <path d={flame(26, h * 0.6, dx * 0.6)} fill="url(#flameInner)" />
          </g>
        );
      })}
    </g>
  );
};

export const Embers: React.FC<{n?: number; w?: number; h?: number; seed?: string; color?: string}> = ({
  n = 30,
  w = 600,
  h = 700,
  seed = 'e',
  color = '#ffb43a',
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const sp = 2 + rnd(seed + i) * 4;
        const life = ((f * sp + rnd(seed + 'o' + i) * h) % h) / h;
        const x = (rnd(seed + 'x' + i) - 0.5) * w + Math.sin(f * 0.08 + i) * 25;
        const y = -life * h;
        return <circle key={i} cx={x} cy={y} r={2 + rnd(seed + 'r' + i) * 4} fill={color} opacity={(1 - life) * 0.9} />;
      })}
    </g>
  );
};

/* ---------------- Rollo de papiro ---------------- */
export const Scroll: React.FC<{len?: number; tag?: string; tagColor?: string; glow?: boolean}> = ({len = 120, tag, tagColor = RED, glow}) => (
  <g filter={glow ? 'url(#glow)' : undefined}>
    <rect x={-len / 2} y={-20} width={len} height={40} rx={8} fill={PAPER} stroke={INK} strokeWidth={5} />
    <path d={`M${-len / 2 + 12},-8 L${len / 2 - 12},-8 M${-len / 2 + 12},6 L${len / 2 - 30},6`} stroke={INK2} strokeWidth={2} />
    <ellipse cx={-len / 2} cy={0} rx={9} ry={24} fill={PAPER_D} stroke={INK} strokeWidth={5} />
    <ellipse cx={len / 2} cy={0} rx={9} ry={24} fill={PAPER_D} stroke={INK} strokeWidth={5} />
    <rect x={-8} y={-22} width={16} height={44} fill={RED} opacity={0.85} />
    {tag ? (
      <g transform="translate(0 52)">
        <rect x={-tag.length * 11 - 14} y={-24} width={tag.length * 22 + 28} height={44} rx={6} fill={tagColor} />
        <text y={9} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={28} fill="#fff6e0">
          {tag}
        </text>
      </g>
    ) : null}
  </g>
);

/* ---------------- Barco ---------------- */
export const Ship: React.FC<{prog?: number; sail?: string}> = ({prog = 1, sail = PAPER}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.12) * 6;
  const sw = Math.sin(f * 0.09) * 10;
  return (
    <g transform={`translate(0 ${b}) rotate(${Math.sin(f * 0.1) * 1.5})`}>
      <Ink d="M-230,-10 L230,-10 Q215,55 140,75 L-140,75 Q-210,55 -230,-10 Z" prog={prog} fill="#8a5a2b" fillProg={prog} w={7} />
      <Ink d="M230,-10 Q270,-40 250,-90 Q240,-110 225,-95" prog={prog} w={7} />
      <Ink d="M-200,25 L200,25" prog={prog} w={3} color={INK2} />
      {[-150, -90, -30, 30, 90, 150].map((ox) => (
        <Ink key={ox} d={`M${ox},50 L${ox - 25},110`} prog={prog} w={4} />
      ))}
      <Ink d="M0,-10 L0,-340" prog={prog} w={8} />
      <Ink d="M-140,-320 L140,-320" prog={prog} w={6} />
      <Ink
        d={`M-135,-318 L135,-318 Q${150 + sw},-215 125,-110 L-125,-110 Q${-110 + sw},-215 -135,-318 Z`}
        prog={prog}
        fill={sail}
        fillProg={prog}
        w={6}
      />
      <path d={`M-130,-250 L130,-250 L${135 + sw * 0.6},-215 L-122,-215 Z`} fill={RED} opacity={0.85 * prog} />
    </g>
  );
};

/* ---------------- Personajes ---------------- */
export type Expr = 'neutral' | 'confused' | 'wink' | 'smile' | 'focus' | 'shock';
export const Person: React.FC<{
  kind?: 'guard' | 'king' | 'sailor' | 'scribe' | 'citizen';
  expr?: Expr;
  armL?: number;
  armR?: number;
  prog?: number;
  robe?: string;
}> = ({kind = 'citizen', expr = 'neutral', armL = 20, armR = -20, prog = 1, robe}) => {
  const f = useCurrentFrame();
  const blink = f % 90 < 4 ? 0.15 : 1;
  const tunic = robe ?? (kind === 'king' ? '#7d2a6e' : kind === 'guard' ? '#9b3b22' : kind === 'sailor' ? '#3f6f8a' : '#e9d6ad');
  const arm = (side: number, ang: number) => {
    const sx = side * 42;
    const rad = ((90 + ang * side) * Math.PI) / 180;
    const ex = sx + Math.cos(rad) * 95 * side;
    const ey = -175 + Math.sin(rad) * 95;
    return `M${sx},-175 L${ex},${ey}`;
  };
  return (
    <g>
      <Ink d="M-25,-45 L-30,0 M25,-45 L30,0" prog={prog} w={9} />
      <Ink d="M-40,-190 L-62,-40 L62,-40 L40,-190 Z" prog={prog} fill={tunic} fillProg={prog} w={7} />
      <Ink d={arm(-1, armL)} prog={prog} w={9} />
      <Ink d={arm(1, armR)} prog={prog} w={9} />
      <circle cx={0} cy={-238} r={46} fill="#e8b98a" stroke={INK} strokeWidth={6} opacity={prog} />
      <g opacity={prog}>
        {/* ojos */}
        {expr === 'wink' ? (
          <>
            <ellipse cx={-16} cy={-242} rx={5} ry={7 * blink} fill={INK} />
            <path d="M8,-242 Q16,-234 25,-242" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          </>
        ) : expr === 'shock' ? (
          <>
            <circle cx={-16} cy={-244} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
            <circle cx={16} cy={-244} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
            <circle cx={-16} cy={-244} r={3} fill={INK} />
            <circle cx={16} cy={-244} r={3} fill={INK} />
          </>
        ) : (
          <>
            <ellipse cx={-16} cy={-242} rx={5} ry={7 * blink} fill={INK} />
            <ellipse cx={16} cy={-242} rx={5} ry={7 * blink} fill={INK} />
          </>
        )}
        {/* cejas */}
        {expr === 'confused' ? (
          <path d="M-28,-258 L-6,-254 M6,-266 Q18,-276 28,-264" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : expr === 'focus' ? (
          <path d="M-28,-262 L-6,-256 M6,-256 L28,-262" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M-28,-260 Q-17,-266 -6,-260 M6,-260 Q17,-266 28,-260" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        )}
        {/* boca */}
        {expr === 'smile' || expr === 'wink' ? (
          <path d="M-18,-218 Q0,-200 18,-218" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : expr === 'confused' ? (
          <path d="M-14,-214 Q-6,-222 0,-214 Q6,-206 14,-214" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : expr === 'shock' ? (
          <ellipse cx={0} cy={-212} rx={9} ry={12} fill={INK} />
        ) : (
          <path d="M-12,-214 L12,-214" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        )}
        {/* accesorios */}
        {kind === 'guard' ? (
          <>
            <path d="M-50,-250 Q-48,-300 0,-302 Q48,-300 50,-250 Z" fill="#b8892e" stroke={INK} strokeWidth={6} />
            <path d="M-30,-300 Q0,-360 40,-310 Q10,-330 -30,-300 Z" fill={RED} stroke={INK} strokeWidth={4} />
          </>
        ) : null}
        {kind === 'king' ? (
          <>
            <path d="M-44,-272 L-44,-305 L-22,-285 L0,-318 L22,-285 L44,-305 L44,-272 Z" fill="url(#gold)" stroke={INK} strokeWidth={5} />
            <path d="M-40,-222 Q-38,-178 0,-172 Q38,-178 40,-222 Q20,-205 0,-206 Q-20,-205 -40,-222 Z" fill="#5a3a1e" stroke={INK} strokeWidth={4} />
          </>
        ) : null}
        {kind === 'sailor' ? <path d="M-48,-262 Q0,-310 48,-262 Z" fill="#3f6f8a" stroke={INK} strokeWidth={5} /> : null}
      </g>
    </g>
  );
};

/* ---------------- Cofre de oro ---------------- */
export const Chest: React.FC<{open?: number; shine?: boolean}> = ({open = 0, shine = true}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {open > 0
        ? Array.from({length: 9}).map((_, i) => (
            <ellipse key={i} cx={-70 + i * 18} cy={-110 - open * (20 + (i % 3) * 14)} rx={20} ry={9} fill="url(#gold)" stroke={INK} strokeWidth={3} />
          ))
        : null}
      <rect x={-120} y={-110} width={240} height={110} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={7} />
      <rect x={-120} y={-80} width={240} height={16} fill="url(#gold)" stroke={INK} strokeWidth={3} />
      <g transform={`translate(0 -110) rotate(${-open * 35} -120 0)`}>
        <path d="M-120,0 Q-120,-70 0,-75 Q120,-70 120,0 Z" fill="#9b6a35" stroke={INK} strokeWidth={7} />
      </g>
      <rect x={-18} y={-95} width={36} height={40} rx={4} fill="url(#gold)" stroke={INK} strokeWidth={4} />
      {shine ? (
        <g opacity={0.6 + 0.4 * Math.sin(f * 0.3)}>
          <path d="M150,-150 L158,-128 L180,-120 L158,-112 L150,-90 L142,-112 L120,-120 L142,-128 Z" fill="#fff2b0" />
        </g>
      ) : null}
    </g>
  );
};

/* ---------------- Sello "MITO" ---------------- */
export const Stamp: React.FC<{text: string; prog: number; rot?: number; size?: number; color?: string}> = ({
  text,
  prog,
  rot = -12,
  size = 170,
  color = RED,
}) => {
  if (prog <= 0) return null;
  const s = lerp(2.8, 1, Math.min(1, prog));
  const o = Math.min(1, prog * 2.5);
  const w = text.length * size * 0.72 + 80;
  return (
    <g transform={`rotate(${rot}) scale(${s})`} opacity={o} filter="url(#rough)">
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.4} rx={18} fill="none" stroke={color} strokeWidth={14} />
      <rect x={-w / 2 + 16} y={-size * 0.78 + 16} width={w - 32} height={size * 1.4 - 32} rx={10} fill="none" stroke={color} strokeWidth={5} />
      <text y={size * 0.33} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={size} fill={color} letterSpacing={8}>
        {text}
      </text>
    </g>
  );
};

/* ---------------- Sol ---------------- */
export const Sun: React.FC<{r?: number}> = ({r = 80}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`rotate(${f * 0.6})`}>
      {Array.from({length: 12}).map((_, i) => (
        <path
          key={i}
          d={`M0,${-r - 18} L${10},${-r - 60} L${-10},${-r - 60} Z`}
          transform={`rotate(${i * 30})`}
          fill={GOLD}
          stroke={INK}
          strokeWidth={4}
        />
      ))}
      <circle r={r} fill="url(#gold)" stroke={INK} strokeWidth={7} />
    </g>
  );
};

/* ---------------- Olas ---------------- */
export const Waves: React.FC<{y: number; w?: number; amp?: number; color?: string; speed?: number; fill?: string}> = ({
  y,
  w = 1300,
  amp = 14,
  color = INK,
  speed = 3,
  fill,
}) => {
  const f = useCurrentFrame();
  const off = (f * speed) % 120;
  let d = `M${-200 - off},${y}`;
  for (let x = -200 - off; x < w; x += 120) {
    d += ` q30,${-amp * 2} 60,0 q30,${amp * 2} 60,0`;
  }
  return (
    <g>
      {fill ? <path d={`${d} L${w},2200 L-300,2200 Z`} fill={fill} /> : null}
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------------- Faro ---------------- */
export const Pharos: React.FC<{prog?: number}> = ({prog = 1}) => (
  <g>
    <Ink d="M-90,0 L-75,-260 L75,-260 L90,0 Z" prog={prog} fill={PAPER} fillProg={prog} w={6} />
    <Ink d="M-60,-260 L-50,-400 L50,-400 L60,-260 Z" prog={prog} fill={PAPER} fillProg={prog} w={6} />
    <Ink d="M-35,-400 L-30,-480 L30,-480 L35,-400 Z" prog={prog} fill={PAPER} fillProg={prog} w={6} />
    <g transform="translate(0 -478) scale(0.32)">
      <Fire seed={4} />
    </g>
  </g>
);

/* ---------------- Celular / servidor ---------------- */
export const Phone: React.FC<{on: number}> = ({on}) => {
  const f = useCurrentFrame();
  const flick = on > 0 && on < 1 ? (Math.sin(f * 2.3) > 0 ? 1 : 0.2) : 1;
  return (
    <g>
      <rect x={-170} y={-330} width={340} height={660} rx={46} fill="#1d1712" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-300} width={300} height={600} rx={28} fill={on > 0 ? '#2b4a5e' : '#0b0908'} opacity={1} />
      <g opacity={on * flick}>
        <rect x={-150} y={-300} width={300} height={600} rx={28} fill="#bfe3ff" opacity={0.18} />
        {Array.from({length: 6}).map((_, i) => (
          <g key={i} transform={`translate(${-100 + (i % 2) * 120} ${-200 + Math.floor(i / 2) * 150})`}>
            <rect width={80} height={100} rx={10} fill="#e8f4ff" opacity={0.85} />
            <path d="M15,25 L65,25 M15,45 L65,45 M15,65 L50,65" stroke="#2b4a5e" strokeWidth={5} />
          </g>
        ))}
      </g>
      <rect x={-40} y={-318} width={80} height={10} rx={5} fill="#333" />
    </g>
  );
};

/* ---------------- Logo Mente Curiosa ---------------- */
export const Logo: React.FC<{prog: number}> = ({prog}) => (
  <g>
    <Ink d="M0,-190 A190,190 0 1 1 -0.1,-190" prog={prog} w={14} color={INK} />
    <Ink d="M0,-160 A160,160 0 1 1 -0.1,-160" prog={p(prog, 0.3, 0.6)} w={4} color={GOLD} />
    <text y={70} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={260} fill={INK} opacity={p(prog, 0.4, 0.4)}>
      ?
    </text>
    <g transform="translate(0 92) scale(0.16)" opacity={p(prog, 0.6, 0.3)}>
      <Fire seed={9} />
    </g>
  </g>
);
