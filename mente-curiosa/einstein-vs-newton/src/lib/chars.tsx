import React from 'react';

/* Paleta y estilo cómic */
export const INK = '#0a0a14';
export const NAVY = '#0B1437';
export const GOLD = '#FFC83D';
export const CYAN = '#2DE2E6';
export const RED = '#ff3b4f';
export const WHITE = '#ffffff';
export const SKIN_N = '#f2c9a0';
export const SKIN_E = '#efc09a';
const OUT = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export type Pose = {
  lean: number; // inclinación del torso (grados, + hacia el frente)
  head: number; // giro de la cabeza (grados)
  a1: number; // brazo trasero: hombro
  a2: number; // brazo trasero: codo
  b1: number; // brazo delantero: hombro
  b2: number; // brazo delantero: codo
  legs: number; // separación de piernas
  crouch: number; // flexión (px)
  eyes: 'normal' | 'cam' | 'spiral' | 'closed' | 'wide' | 'side' | 'squint';
  brows: number; // -1 enojado … 0 neutro … 1 sorprendido/triste
  mouth: 'flat' | 'o' | 'smile' | 'frown' | 'grit' | 'open';
};

export const POSES: Record<string, Pose> = {
  guardia: {lean: 6, head: 0, a1: 28, a2: 128, b1: 40, b2: 118, legs: 1, crouch: 14, eyes: 'normal', brows: -0.6, mouth: 'grit'},
  golpe: {lean: 16, head: 4, a1: 30, a2: 125, b1: 92, b2: 0, legs: 1.25, crouch: 22, eyes: 'squint', brows: -1, mouth: 'grit'},
  recibe: {lean: -22, head: -18, a1: 60, a2: 50, b1: 70, b2: 70, legs: 1.1, crouch: 6, eyes: 'closed', brows: 0.6, mouth: 'o'},
  mareado: {lean: -6, head: 10, a1: 15, a2: 20, b1: 20, b2: 15, legs: 0.8, crouch: 4, eyes: 'spiral', brows: 0.8, mouth: 'open'},
  celebra: {lean: -4, head: -6, a1: 168, a2: 8, b1: 172, b2: -6, legs: 1.1, crouch: 0, eyes: 'closed', brows: 0.5, mouth: 'smile'},
  abrazo: {lean: 10, head: 6, a1: 80, a2: 70, b1: 84, b2: 62, legs: 0.9, crouch: 0, eyes: 'closed', brows: 0.6, mouth: 'smile'},
  ofendido: {lean: -8, head: -12, a1: 40, a2: 105, b1: 46, b2: 100, legs: 0.85, crouch: 0, eyes: 'squint', brows: -0.9, mouth: 'frown'},
  camara: {lean: 0, head: 0, a1: 22, a2: 115, b1: 30, b2: 110, legs: 0.9, crouch: 4, eyes: 'cam', brows: 0.2, mouth: 'flat'},
  quieto: {lean: 0, head: 0, a1: 10, a2: 10, b1: 12, b2: 12, legs: 0.8, crouch: 0, eyes: 'normal', brows: 0, mouth: 'flat'},
};

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * k;
  return {
    lean: m(a.lean, b.lean),
    head: m(a.head, b.head),
    a1: m(a.a1, b.a1),
    a2: m(a.a2, b.a2),
    b1: m(a.b1, b.b1),
    b2: m(a.b2, b.b2),
    legs: m(a.legs, b.legs),
    crouch: m(a.crouch, b.crouch),
    eyes: k < 0.5 ? a.eyes : b.eyes,
    brows: m(a.brows, b.brows),
    mouth: k < 0.5 ? a.mouth : b.mouth,
  };
};

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (sx: number, sy: number, a1: number, a2: number, L1 = 105, L2 = 100) => {
  const ex = sx + L1 * Math.sin(rad(a1));
  const ey = sy + L1 * Math.cos(rad(a1));
  const hx = ex + L2 * Math.sin(rad(a1 + a2));
  const hy = ey + L2 * Math.cos(rad(a1 + a2));
  return {ex, ey, hx, hy};
};

const Arm: React.FC<{sx: number; sy: number; a1: number; a2: number; sleeve: string; glove: string; glove2: string; hand?: React.ReactNode}> = ({
  sx,
  sy,
  a1,
  a2,
  sleeve,
  glove,
  glove2,
  hand,
}) => {
  const {ex, ey, hx, hy} = limb(sx, sy, a1, a2);
  const ang = a1 + a2;
  return (
    <g>
      <path d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} fill="none" stroke={sleeve} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
      {hand ? (
        <g transform={`translate(${hx} ${hy}) rotate(${-ang + 180})`}>{hand}</g>
      ) : (
        <g transform={`translate(${hx} ${hy}) rotate(${-ang})`}>
          <ellipse cx={0} cy={18} rx={44} ry={48} fill={glove} {...OUT} />
          <ellipse cx={-14} cy={6} rx={16} ry={20} fill="#fff" opacity={0.35} />
          <path d="M-30 40 Q0 60 30 40" fill="none" stroke={glove2} strokeWidth={8} />
          <rect x={-30} y={-26} width={60} height={22} rx={8} fill={glove2} {...OUT} />
        </g>
      )}
    </g>
  );
};

/* ───────────── Ojos, cejas y boca ───────────── */
const Eye: React.FC<{x: number; y: number; r?: number; kind: Pose['eyes']; t: number; look?: number}> = ({x, y, r = 15, kind, t, look = 1}) => {
  if (kind === 'closed')
    return <path d={`M${x - r} ${y} Q${x} ${y + r * 0.9} ${x + r} ${y}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  if (kind === 'squint')
    return (
      <g>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.45} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={x + r * 0.35 * look} cy={y} r={r * 0.38} fill={INK} />
      </g>
    );
  if (kind === 'spiral') {
    const pts = Array.from({length: 30}, (_, i) => {
      const a = i * 0.55 + t * 9;
      const rr = (i / 30) * r;
      return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    }).join(' ');
    return (
      <g>
        <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={5} />
        <polyline points={pts} fill="none" stroke={INK} strokeWidth={3.5} />
      </g>
    );
  }
  const rr = kind === 'wide' ? r * 1.35 : r;
  const px = kind === 'cam' ? 0 : kind === 'side' ? rr * 0.5 * look : rr * 0.4 * look;
  return (
    <g>
      <circle cx={x} cy={y} r={rr} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={x + px} cy={y + (kind === 'cam' ? 1 : 0)} r={rr * (kind === 'wide' ? 0.32 : 0.45)} fill={INK} />
      <circle cx={x + px - 3} cy={y - 4} r={3} fill="#fff" />
    </g>
  );
};

const Mouth: React.FC<{x: number; y: number; kind: Pose['mouth']; open: number; w?: number}> = ({x, y, kind, open, w = 28}) => {
  const o = Math.max(open, kind === 'o' ? 0.7 : kind === 'open' ? 0.9 : 0);
  if (o > 0.08)
    return (
      <g>
        <ellipse cx={x} cy={y + 4} rx={w * (kind === 'o' ? 0.45 : 0.6)} ry={4 + 18 * o} fill="#5a1220" stroke={INK} strokeWidth={5} />
        <ellipse cx={x} cy={y + 8 + 10 * o} rx={w * 0.3} ry={4 * o} fill="#e0566a" />
      </g>
    );
  if (kind === 'smile') return <path d={`M${x - w} ${y - 4} Q${x} ${y + 22} ${x + w} ${y - 4}`} fill="#5a1220" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  if (kind === 'frown') return <path d={`M${x - w * 0.8} ${y + 8} Q${x} ${y - 10} ${x + w * 0.8} ${y + 8}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  if (kind === 'grit')
    return (
      <g>
        <rect x={x - w * 0.8} y={y - 8} width={w * 1.6} height={16} rx={5} fill="#fff" stroke={INK} strokeWidth={5} />
        <line x1={x} y1={y - 8} x2={x} y2={y + 8} stroke={INK} strokeWidth={3} />
      </g>
    );
  return <line x1={x - w * 0.7} y1={y} x2={x + w * 0.7} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
};

/* ───────────── Cabezas ───────────── */
const WIG_CURLS = [
  [-70, -60, 40], [-40, -95, 38], [0, -108, 36], [40, -100, 32], [-95, -15, 36], [-100, 30, 34], [-92, 75, 32],
  [-80, 115, 30], [-60, 150, 28], [-35, 172, 26], [-110, 120, 28], [-112, 160, 26], [-96, 196, 24], [60, -78, 26],
];
export const NewtonHead: React.FC<{p: Pose; t: number; talk?: number; wig?: number; mustache?: number}> = ({p, t, talk = 0, wig = 1, mustache = 0}) => (
  <g>
    {/* peluca trasera */}
    <g opacity={wig}>
      {WIG_CURLS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r + 7} fill={INK} />
      ))}
      {WIG_CURLS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? '#e9e2cf' : '#d4cbb2'} />
      ))}
      {WIG_CURLS.map(([x, y, r], i) => (
        <path key={i} d={`M${x - r * 0.5} ${y} q${r * 0.5} ${-r * 0.6} ${r} 0`} fill="none" stroke="#a89f86" strokeWidth={4} />
      ))}
    </g>
    {/* cara */}
    <path d="M-60 -50 Q-62 -100 0 -102 Q62 -100 66 -40 L70 10 Q74 40 100 52 Q74 62 64 70 Q50 112 0 112 Q-58 108 -62 50 Z" fill={SKIN_N} {...OUT} />
    {/* sombra dura */}
    <path d="M-58 20 Q-60 100 0 108 Q-40 90 -46 30 Z" fill="#c99a72" opacity={0.7} />
    {/* nariz larga */}
    <path d="M58 -10 L102 50 L66 60" fill={SKIN_N} {...OUT} />
    <Eye x={30} y={-18} kind={p.eyes} t={t} />
    <Eye x={-8} y={-16} r={13} kind={p.eyes} t={t} />
    <path d={`M${10} ${-50 - p.brows * 10} L${50} ${-44 + p.brows * 8}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d={`M${-26} ${-44 + p.brows * 6} L${4} ${-50 - p.brows * 8}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <Mouth x={32} y={82} kind={p.mouth} open={talk} w={24} />
    {/* bigote falso del árbitro */}
    {mustache > 0 ? (
      <g opacity={mustache}>
        <path d="M0 66 Q30 50 62 66 Q80 70 92 60 Q84 86 60 80 Q30 74 0 84 Q-12 76 0 66Z" fill="#1d1208" {...OUT} strokeWidth={5} />
      </g>
    ) : null}
    {/* rizos delanteros de la peluca */}
    <g opacity={wig}>
      <path d="M-64 -40 Q-40 -120 40 -108 Q80 -100 70 -64 Q40 -92 -10 -84 Q-46 -76 -64 -40Z" fill="#e9e2cf" {...OUT} />
    </g>
  </g>
);

const HAIR_E =
  'M-70 -40 L-120 -70 L-84 -88 L-128 -128 L-72 -122 L-80 -170 L-30 -132 L-14 -186 L18 -130 L56 -176 L58 -118 L104 -140 L84 -92 L130 -84 L82 -56 L112 -30 L66 -40 Z';
export const EinsteinHead: React.FC<{p: Pose; t: number; talk?: number}> = ({p, t, talk = 0}) => {
  const jig = Math.sin(t * 6) * 2;
  return (
    <g>
      <path d={HAIR_E} fill="#f4f4f6" {...OUT} transform={`translate(0 ${jig})`} />
      <path d="M-100 -30 L-136 -10 L-104 10 L-134 40 L-96 46 L-90 10 Z" fill="#f4f4f6" {...OUT} />
      <path d="M-62 -50 Q-60 -104 0 -106 Q64 -104 66 -44 L70 20 Q72 100 6 110 Q-58 108 -62 40 Z" fill={SKIN_E} {...OUT} />
      <path d="M-58 20 Q-58 96 0 106 Q-38 90 -44 30 Z" fill="#c4906a" opacity={0.7} />
      {/* bolsas bajo los ojos */}
      <path d="M14 0 Q30 10 46 0" fill="none" stroke="#b07c58" strokeWidth={3} />
      <Eye x={32} y={-18} kind={p.eyes} t={t} />
      <Eye x={-6} y={-16} r={13} kind={p.eyes} t={t} />
      {/* cejas pobladas */}
      <path d={`M6 ${-46 - p.brows * 10} Q30 ${-64 - p.brows * 12} 58 ${-44 + p.brows * 6} Q32 ${-50 - p.brows * 6} 6 ${-38 - p.brows * 8}Z`} fill="#f4f4f6" {...OUT} strokeWidth={5} />
      <path d={`M-30 ${-40 + p.brows * 4} Q-14 ${-58 - p.brows * 8} 2 ${-46 - p.brows * 8} Q-12 ${-40 - p.brows * 4} -30 ${-32}Z`} fill="#f4f4f6" {...OUT} strokeWidth={5} />
      {/* nariz redonda */}
      <ellipse cx={58} cy={22} rx={22} ry={18} fill={SKIN_E} {...OUT} />
      <Mouth x={30} y={78} kind={p.mouth} open={talk} w={24} />
      {/* bigote */}
      <path d="M-8 52 Q10 36 34 44 Q56 34 76 48 Q86 64 70 70 Q50 60 32 66 Q12 62 -4 70 Q-20 64 -8 52Z" fill="#f4f4f6" {...OUT} strokeWidth={5} />
      {[0, 14, 28, 42, 56].map((x) => (
        <line key={x} x1={x} y1={52} x2={x - 3} y2={66} stroke="#c9c9d2" strokeWidth={2.5} />
      ))}
    </g>
  );
};

/* ───────────── Peleadores completos ───────────── */
type FighterProps = {p: Pose; t: number; talk?: number; extra?: React.ReactNode; frontHand?: React.ReactNode; bounce?: number};

const Legs: React.FC<{p: Pose; who: 'N' | 'E'}> = ({p, who}) => {
  const sp = 46 * p.legs;
  const hipY = -300 + p.crouch;
  const leg = (x: number, front: boolean) => {
    const footX = x + (front ? 30 : -24) * p.legs;
    const kneeX = (x + footX) / 2 + (front ? 14 : -10) + p.crouch * 0.6;
    const kneeY = hipY + (0 - hipY) * 0.5;
    if (who === 'N')
      return (
        <g key={x}>
          {/* medias blancas */}
          <path d={`M${kneeX} ${kneeY} L${footX} -30`} stroke={INK} strokeWidth={42} strokeLinecap="round" />
          <path d={`M${kneeX} ${kneeY} L${footX} -30`} stroke="#f3f1ea" strokeWidth={30} strokeLinecap="round" />
          {/* calzón corto antiguo */}
          <path d={`M${x} ${hipY} L${kneeX} ${kneeY + 10}`} stroke={INK} strokeWidth={62} strokeLinecap="round" />
          <path d={`M${x} ${hipY} L${kneeX} ${kneeY + 10}`} stroke="#3b1c14" strokeWidth={48} strokeLinecap="round" />
          <path d={`M${footX - 30} -2 Q${footX - 30} -40 ${footX + 6} -38 L${footX + 46} -18 Q${footX + 52} 2 ${footX + 30} 2 Z`} fill="#141018" {...OUT} />
          <rect x={footX - 2} y={-36} width={22} height={16} rx={3} fill={GOLD} stroke={INK} strokeWidth={4} />
        </g>
      );
    return (
      <g key={x}>
        {/* tobillo desnudo (sin calcetines) */}
        <path d={`M${footX} -64 L${footX} -24`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
        <path d={`M${footX} -64 L${footX} -24`} stroke={SKIN_E} strokeWidth={22} strokeLinecap="round" />
        <path d={`M${x} ${hipY} L${kneeX} ${kneeY} L${footX} -66`} fill="none" stroke={INK} strokeWidth={64} strokeLinejoin="round" />
        <path d={`M${x} ${hipY} L${kneeX} ${kneeY} L${footX} -66`} fill="none" stroke="#6b6458" strokeWidth={50} strokeLinejoin="round" />
        <path d={`M${footX - 30} -66 L${footX + 32} -66`} stroke={INK} strokeWidth={8} />
        <path d={`M${footX - 32} -2 Q${footX - 30} -34 ${footX + 4} -30 L${footX + 44} -16 Q${footX + 50} 2 ${footX + 30} 2 Z`} fill="#5b3a22" {...OUT} />
      </g>
    );
  };
  return <g>{[leg(-sp / 2, false), leg(sp / 2, true)]}</g>;
};

const Torso: React.FC<{who: 'N' | 'E'}> = ({who}) =>
  who === 'N' ? (
    <g>
      <path d="M-86 -250 Q-96 -120 -80 -6 L86 -6 Q100 -120 86 -250 Z" fill="#7a1f2b" {...OUT} />
      <path d="M-80 -6 L-96 50 L-10 30 Z M80 -6 L96 50 L10 30 Z" fill="#7a1f2b" {...OUT} />
      <path d="M0 -250 L0 -6" stroke={INK} strokeWidth={5} />
      {[-200, -150, -100, -50].map((y) => (
        <circle key={y} cx={16} cy={y} r={8} fill={GOLD} stroke={INK} strokeWidth={4} />
      ))}
      <path d="M-30 -250 Q0 -200 30 -250 L22 -168 Q0 -150 -22 -168 Z" fill="#fbfaf4" {...OUT} />
      <path d="M-60 -246 Q-80 -150 -70 -20" fill="none" stroke="#4e1019" strokeWidth={10} />
    </g>
  ) : (
    <g>
      <path d="M-90 -250 Q-100 -120 -86 -10 L86 -10 Q100 -120 90 -250 Z" fill="#5b6c8e" {...OUT} />
      {[-210, -170, -130, -90, -50].map((y) => (
        <path key={y} d={`M-80 ${y} Q0 ${y + 10} 80 ${y}`} fill="none" stroke="#45547a" strokeWidth={5} />
      ))}
      <path d="M-40 -250 Q0 -210 40 -250" fill="#fbfaf4" {...OUT} />
      <rect x={-88} y={-34} width={176} height={26} rx={10} fill="#45547a" {...OUT} />
    </g>
  );

/** Peleador: origen en los pies; mira hacia +x (Einstein se dibuja espejado). */
export const Fighter: React.FC<FighterProps & {who: 'N' | 'E'; flip?: boolean; s?: number; x?: number; y?: number}> = ({
  who,
  p,
  t,
  talk = 0,
  extra,
  frontHand,
  flip,
  s = 1,
  x = 0,
  y = 0,
  bounce = 1,
}) => {
  const bob = Math.abs(Math.sin(t * Math.PI * 2.2)) * 12 * bounce;
  const glove = who === 'N' ? GOLD : CYAN;
  const glove2 = who === 'N' ? '#c8901a' : '#169fa3';
  const sleeve = who === 'N' ? '#7a1f2b' : '#5b6c8e';
  const hipY = -300 + p.crouch;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={22} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${-bob * 0.3})`}>
        <Legs p={p} who={who} />
        <g transform={`translate(0 ${hipY - bob * 0.7}) rotate(${p.lean} 0 0)`}>
          <Arm sx={-52} sy={-230} a1={p.a1} a2={p.a2} sleeve={who === 'N' ? '#5d1520' : '#46557a'} glove={glove} glove2={glove2} />
          <Torso who={who} />
          <g transform={`translate(0 -340) rotate(${p.head}) scale(1.22)`}>{who === 'N' ? <NewtonHead p={p} t={t} talk={talk} /> : <EinsteinHead p={p} t={t} talk={talk} />}</g>
          {extra}
          <Arm sx={54} sy={-226} a1={p.b1} a2={p.b2} sleeve={sleeve} glove={glove} glove2={glove2} hand={frontHand} />
        </g>
      </g>
    </g>
  );
};

/* ───────────── Árbitro (de espaldas, con la peluca asomándose) ───────────── */
export const Referee: React.FC<{t: number; x: number; y: number; s?: number; front?: number; mustache?: number; wigOut?: number; armUp?: number; flip?: boolean}> = ({
  t,
  x,
  y,
  s = 1,
  front = 0,
  mustache = 1,
  wigOut = 0,
  armUp = 0,
  flip,
}) => {
  const bob = Math.sin(t * 3) * 4;
  const stripes = (
    <g>
      <path d="M-84 -560 Q-96 -420 -80 -300 L80 -300 Q96 -420 84 -560 Z" fill="#f2f2f2" {...OUT} />
      {[-60, -30, 0, 30, 60].map((sx) => (
        <rect key={sx} x={sx - 8} y={-556} width={16} height={252} fill={INK} />
      ))}
      <path d="M-84 -560 Q-96 -420 -80 -300 L80 -300 Q96 -420 84 -560 Z" fill="none" {...OUT} />
    </g>
  );
  const arm = (side: number, up: number) => {
    const a1 = side < 0 ? 12 : lerp0(12, 172, up);
    const {ex, ey, hx, hy} = limb(side * 72, -540, side < 0 ? -a1 : a1, 6);
    return (
      <g key={side}>
        <path d={`M${side * 72} -540 L${ex} ${ey} L${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" />
        <path d={`M${side * 72} -540 L${ex} ${ey} L${hx} ${hy}`} fill="none" stroke="#f2f2f2" strokeWidth={30} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={20} fill="#d9a882" {...OUT} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={20} fill="#000" opacity={0.35} />
      {[-34, 34].map((lx) => (
        <g key={lx}>
          <path d={`M${lx} -300 L${lx * 1.2} -20`} stroke={INK} strokeWidth={56} strokeLinecap="round" />
          <path d={`M${lx} -300 L${lx * 1.2} -20`} stroke="#1a1a24" strokeWidth={42} strokeLinecap="round" />
          <ellipse cx={lx * 1.25} cy={-8} rx={36} ry={16} fill="#111" {...OUT} />
        </g>
      ))}
      {arm(-1, 0)}
      {stripes}
      {arm(1, armUp)}
      {front < 0.5 ? (
        <g transform="translate(0 -640)">
          {/* nuca + gorra; los rizos de la peluca se asoman */}
          {[[-62, 50, 26], [62, 52, 24], [-48, 80, 22], [50, 82, 20], [0, 74, 22]].map(([cx, cy, r], i) => (
            <g key={i} transform={`translate(${cx} ${cy + wigOut * 30})`}>
              <circle r={r + 6} fill={INK} />
              <circle r={r} fill="#e9e2cf" />
              <path d={`M${-r * 0.5} 0 q${r * 0.5} ${-r * 0.6} ${r} 0`} fill="none" stroke="#a89f86" strokeWidth={4} />
            </g>
          ))}
          <circle cx={0} cy={0} r={78} fill="#d9a882" {...OUT} />
          <path d="M-80 -6 Q-80 -86 0 -88 Q80 -86 80 -6 Z" fill="#1a1a24" {...OUT} />
          <rect x={-86} y={-14} width={172} height={18} rx={8} fill="#1a1a24" {...OUT} />
          <ellipse cx={-80} cy={10} rx={12} ry={20} fill="#d9a882" {...OUT} />
          <ellipse cx={80} cy={10} rx={12} ry={20} fill="#d9a882" {...OUT} />
        </g>
      ) : (
        <g transform="translate(0 -650) scale(1.05)">
          <NewtonHead p={{...POSES.camara, eyes: 'side', brows: -0.4, mouth: 'smile'}} t={t} wig={1} mustache={mustache} />
        </g>
      )}
    </g>
  );
};
const lerp0 = (a: number, b: number, k: number) => a + (b - a) * k;

/* ───────────── Leibniz (asoma la cabeza, indignado) ───────────── */
export const LeibnizHead: React.FC<{t: number}> = ({t}) => (
  <g>
    {[[-80, -40, 50], [-90, 30, 48], [-80, 100, 44], [-60, 160, 40], [70, -40, 48], [84, 30, 46], [76, 100, 42], [56, 160, 38], [0, -96, 52], [-50, -84, 44], [50, -84, 44]].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r + 7} fill={INK} />
        <circle cx={x} cy={y} r={r} fill={i % 2 ? '#3b2414' : '#4c2f1a'} />
      </g>
    ))}
    <path d="M-58 -40 Q-58 -90 0 -92 Q58 -90 58 -40 L60 40 Q56 104 0 106 Q-56 104 -60 40 Z" fill="#f0c6a2" {...OUT} />
    <Eye x={-22} y={-10} kind="wide" t={t} look={-1} />
    <Eye x={22} y={-10} kind="wide" t={t} look={-1} />
    <path d="M-44 -42 L-6 -30 M44 -42 L6 -30" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M-2 0 L-12 34 L6 36" fill="none" {...OUT} strokeWidth={5} />
    <ellipse cx={0} cy={66} rx={20} ry={14} fill="#5a1220" {...OUT} strokeWidth={5} />
  </g>
);

/* ───────────── Comentaristas (busto frontal) ───────────── */
export const Profe: React.FC<{talk: number; t: number; x: number; y: number; s?: number; mood?: 'normal' | 'calido'}> = ({talk, t, x, y, s = 1, mood = 'normal'}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 2}) scale(${s})`}>
    <path d="M-150 220 Q-150 70 -40 54 L40 54 Q150 70 150 220 Z" fill="#1d2a5c" {...OUT} />
    <path d="M-40 54 L0 150 L40 54 Z" fill="#fff" {...OUT} />
    <path d="M-28 80 L0 96 L28 80 L28 112 L0 96 L-28 112 Z" fill={GOLD} {...OUT} strokeWidth={5} />
    <rect x={-22} y={20} width={44} height={40} fill="#e2b48e" />
    <ellipse cx={0} cy={-40} rx={78} ry={92} fill="#e8b892" {...OUT} />
    {/* canas laterales, calvo arriba */}
    <path d="M-78 -40 Q-90 -90 -60 -100 Q-70 -60 -62 -20 Z M78 -40 Q90 -90 60 -100 Q70 -60 62 -20 Z" fill="#c9ccd6" {...OUT} strokeWidth={5} />
    {/* lentes */}
    <circle cx={-28} cy={-48} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={28} cy={-48} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <line x1={-6} y1={-48} x2={6} y2={-48} stroke={INK} strokeWidth={6} />
    <circle cx={-26} cy={-46} r={8} fill={INK} />
    <circle cx={30} cy={-46} r={8} fill={INK} />
    <path d={mood === 'calido' ? 'M-48 -82 Q-28 -90 -10 -80 M10 -80 Q28 -90 48 -82' : 'M-48 -84 Q-28 -96 -10 -86 M10 -86 Q28 -96 48 -84'} fill="none" stroke="#7a7f90" strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={0} cy={-10} rx={12} ry={16} fill="#d39f7a" />
    <Mouth x={0} y={22} kind={mood === 'calido' ? 'smile' : 'flat'} open={talk} w={26} />
    {/* audífonos y micro */}
    <path d="M-86 -50 Q-86 -150 0 -150 Q86 -150 86 -50" fill="none" stroke={INK} strokeWidth={12} />
    <rect x={-100} y={-74} width={26} height={56} rx={10} fill={GOLD} {...OUT} strokeWidth={5} />
    <rect x={74} y={-74} width={26} height={56} rx={10} fill={GOLD} {...OUT} strokeWidth={5} />
    <path d="M-88 -20 Q-80 30 -30 34" fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={-26} cy={34} r={10} fill="#333" {...OUT} strokeWidth={4} />
  </g>
);

export const Compa: React.FC<{talk: number; t: number; x: number; y: number; s?: number; mood?: 'normal' | 'grito' | 'llora' | 'sarcasmo'}> = ({talk, t, x, y, s = 1, mood = 'normal'}) => {
  const eyes = mood === 'llora' ? 'closed' : mood === 'sarcasmo' ? 'squint' : mood === 'grito' ? 'wide' : 'normal';
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 2.4 + 1) * 3}) scale(${s})`}>
      <path d="M-150 220 Q-150 70 -40 54 L40 54 Q150 70 150 220 Z" fill="#20303a" {...OUT} />
      <path d="M-50 60 Q0 110 50 60" fill="none" stroke={CYAN} strokeWidth={8} />
      <line x1={-20} y1={90} x2={-26} y2={150} stroke="#ddd" strokeWidth={5} />
      <line x1={20} y1={90} x2={26} y2={150} stroke="#ddd" strokeWidth={5} />
      <rect x={-22} y={20} width={44} height={40} fill="#b98260" />
      <ellipse cx={0} cy={-36} rx={74} ry={88} fill="#c68d68" {...OUT} />
      {/* barba de tres días */}
      <path d="M-60 0 Q-50 60 0 62 Q50 60 60 0 Q40 40 0 42 Q-40 40 -60 0Z" fill="#7d5640" opacity={0.45} />
      {/* gorra al revés */}
      <path d="M-76 -60 Q-76 -136 0 -136 Q76 -136 76 -60 Z" fill={CYAN} {...OUT} />
      <path d="M-70 -66 Q-120 -60 -130 -40 Q-100 -46 -70 -52 Z" fill="#169fa3" {...OUT} strokeWidth={5} />
      <Eye x={-26} y={-34} kind={eyes} t={t} />
      <Eye x={26} y={-34} kind={eyes} t={t} />
      {mood === 'llora' ? (
        <g>
          <path d="M-32 -18 Q-36 10 -30 30" stroke="#7fd6ff" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M32 -18 Q36 10 30 30" stroke="#7fd6ff" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      <path
        d={mood === 'sarcasmo' ? 'M-46 -58 L-12 -62 M12 -70 L46 -60' : mood === 'grito' ? 'M-46 -66 L-12 -72 M12 -72 L46 -66' : 'M-46 -60 L-12 -64 M12 -64 L46 -60'}
        stroke={INK}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <ellipse cx={0} cy={-6} rx={11} ry={14} fill="#a8724f" />
      <Mouth x={mood === 'sarcasmo' ? 10 : 0} y={24} kind={mood === 'llora' ? 'frown' : mood === 'sarcasmo' ? 'smile' : 'flat'} open={talk} w={mood === 'sarcasmo' ? 18 : 26} />
      <path d="M-82 -46 Q-82 -146 0 -146 Q82 -146 82 -46" fill="none" stroke={INK} strokeWidth={12} />
      <rect x={-96} y={-70} width={26} height={56} rx={10} fill={CYAN} {...OUT} strokeWidth={5} />
      <rect x={70} y={-70} width={26} height={56} rx={10} fill={CYAN} {...OUT} strokeWidth={5} />
      <path d="M84 -16 Q76 30 30 36" fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={26} cy={36} r={10} fill="#333" {...OUT} strokeWidth={4} />
    </g>
  );
};
