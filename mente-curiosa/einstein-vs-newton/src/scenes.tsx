import React from 'react';
import {ANTON, FONT, Who, clamp01, hold, lerp, p, pin, pop, rnd, shake, talkAt, useScene, vis} from './lib/core';
import {CYAN, Compa, Fighter, GOLD, INK, LeibnizHead, NAVY, POSES, Pose, Profe, RED, Referee, WHITE, mixPose} from './lib/chars';
import {
  Apple,
  Arena,
  Astronomer,
  BigX,
  Bolt,
  Boom,
  Boss,
  BoothBg,
  Calendar,
  Clock,
  Defs,
  Desk,
  FLOOR_Y,
  Formula,
  Mercury,
  Moon,
  Needle,
  Notebook,
  Paper,
  Prism,
  Ropes,
  Sign,
  Sock,
  SpeedLines,
  Star,
  Stars,
  Tumbleweed,
  Urn,
  Wall,
  WantedPoster,
} from './lib/world';

/* ═════════════ utilidades de escena ═════════════ */
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <Defs />
    {children}
  </svg>
);

type Key = [number, Pose | keyof typeof POSES];
const P_ = (x: Pose | keyof typeof POSES) => (typeof x === 'string' ? POSES[x] : x);
/** Pose a partir de claves [tiempo, pose] con mezcla corta. */
const seq = (t: number, keys: Key[], bl = 0.14): Pose => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = P_(keys[i][1]);
  if (i === 0) return cur;
  const prev = P_(keys[i - 1][1]);
  const k = clamp01((t - keys[i][0]) / bl);
  return mixPose(prev, cur, 1 - Math.pow(1 - k, 3));
};
const WIND: Pose = {...POSES.guardia, lean: -12, b1: 18, b2: 150, crouch: 30, eyes: 'squint', brows: -1};
/** Golpe con anticipación: carga 0.22 s antes, impacto en h, regreso a la guardia. */
const punch = (h: number, back: keyof typeof POSES = 'guardia'): Key[] => [
  [h - 0.24, WIND],
  [h - 0.04, 'golpe'],
  [h + 0.4, back],
];

/** Cámara: centra (cx, cy) con zoom z, más sacudida. */
const Cam: React.FC<{z?: number; cx?: number; cy?: number; sh?: {x: number; y: number}; children: React.ReactNode; rot?: number}> = ({z = 1, cx = 540, cy = 860, sh = {x: 0, y: 0}, children, rot = 0}) => (
  <g transform={`translate(${540 + sh.x} ${860 + sh.y}) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
);

/** Franja de la cabina, abajo del ring (y 1150–1290). */
const BoothStrip: React.FC<{gt: number; t: number}> = ({gt, t}) => (
  <g>
    <rect x={36} y={1120} width={890} height={180} rx={16} fill="#12205a" stroke={INK} strokeWidth={8} />
    <clipPath id="strip">
      <rect x={40} y={1124} width={882} height={172} rx={14} />
    </clipPath>
    <g clipPath="url(#strip)">
      <rect x={40} y={1124} width={882} height={172} fill="url(#dots)" opacity={0.06} />
      <Profe talk={talkAt('P', gt)} t={t} x={200} y={1212} s={0.6} />
      <Compa talk={talkAt('C', gt)} t={t} x={760} y={1214} s={0.6} />
      <rect x={40} y={1256} width={882} height={44} fill="#7a4a24" stroke={INK} strokeWidth={6} />
    </g>
    <text x={480} y={1180} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill={GOLD} letterSpacing={6} opacity={0.9}>
      ● EN VIVO
    </text>
  </g>
);

/** Cabina a pantalla completa (remates). */
const BoothFull: React.FC<{gt: number; t: number; focus: Who; pm?: 'normal' | 'calido'; cm?: 'normal' | 'grito' | 'llora' | 'sarcasmo'; children?: React.ReactNode; zoom?: number}> = ({
  gt,
  t,
  focus,
  pm = 'normal',
  cm = 'normal',
  children,
  zoom = 1,
}) => (
  <g>
    <g transform={`translate(${focus === 'C' ? -260 * (zoom - 1) : 0} 0)`}>
      <g transform={`translate(${focus === 'P' ? 0 : -540 * (zoom - 1)} ${-860 * (zoom - 1)}) scale(${zoom})`}>
        <g transform="translate(0 270)">
          <BoothBg w={1080} h={1000} />
        </g>
        <Profe talk={talkAt('P', gt)} t={t} x={300} y={830} s={1.45} mood={pm} />
        <Compa talk={talkAt('C', gt)} t={t} x={790} y={836} s={1.45} mood={cm} />
        <rect x={0} y={990} width={1080} height={290} fill="#7a4a24" stroke={INK} strokeWidth={8} />
        <rect x={0} y={990} width={1080} height={16} fill="#a0663a" />
        <text x={540} y={1150} textAnchor="middle" fontFamily={ANTON} fontSize={70} fill={GOLD} letterSpacing={10} opacity={0.85}>
          CABINA · EN VIVO
        </text>
      </g>
    </g>
    {children}
  </g>
);

/** Ring completo con el árbitro al fondo (de espaldas) y la cabina. */
const Ring: React.FC<{t: number; gt: number; n: Pose; e: Pose; nx?: number; ex?: number; ref?: {x: number; s?: number; o?: number}; strip?: boolean; children?: React.ReactNode; over?: React.ReactNode; nExtra?: React.ReactNode; nHand?: React.ReactNode; eHand?: React.ReactNode; grid?: React.ReactNode; dark?: number}> = ({
  t,
  gt,
  n,
  e,
  nx = 330,
  ex = 750,
  ref = {x: 540},
  strip = true,
  children,
  over,
  nHand,
  eHand,
  grid,
  dark = 0,
}) => (
  <g>
    <Arena t={t} grid={grid} dark={dark} />
    {(ref.o ?? 1) > 0 ? (
      <g opacity={ref.o ?? 1}>
        <Referee t={t} x={ref.x} y={FLOOR_Y - 120} s={ref.s ?? 0.62} />
      </g>
    ) : null}
    {children}
    <Fighter who="N" p={n} t={t} x={nx} y={FLOOR_Y} s={0.82} frontHand={nHand} />
    <Fighter who="E" p={e} t={t + 0.37} x={ex} y={FLOOR_Y} s={0.82} flip frontHand={eHand} />
    <Ropes />
    {over}
    {strip ? <BoothStrip gt={gt} t={t} /> : null}
  </g>
);

const NeedleHand: React.FC = () => (
  <g>
    <ellipse cx={0} cy={-18} rx={44} ry={48} fill={GOLD} stroke={INK} strokeWidth={7} />
    <g transform="translate(0 -40) rotate(-90)">
      <Needle s={0.9} />
    </g>
  </g>
);

/** Título "NEWTON VS EINSTEIN" (primer y último cuadro). */
const VsTitle: React.FC<{k?: number}> = ({k = 1}) => (
  <g opacity={k} transform={`translate(540 390) scale(${lerp(1.3, 1, k)}) rotate(-3)`}>
    <rect x={-430} y={-92} width={860} height={150} fill={INK} transform="translate(12 12)" />
    <rect x={-430} y={-92} width={430} height={150} fill={GOLD} stroke={INK} strokeWidth={8} />
    <rect x={0} y={-92} width={430} height={150} fill={CYAN} stroke={INK} strokeWidth={8} />
    <text x={-215} y={30} textAnchor="middle" fontFamily={ANTON} fontSize={112} fill={INK}>
      NEWTON
    </text>
    <text x={215} y={30} textAnchor="middle" fontFamily={ANTON} fontSize={104} fill={INK}>
      EINSTEIN
    </text>
    <circle cx={0} cy={-17} r={70} fill={RED} stroke={INK} strokeWidth={8} />
    <text x={0} y={12} textAnchor="middle" fontFamily={ANTON} fontSize={80} fill={WHITE}>
      VS
    </text>
  </g>
);
/** Pose del primer/último cuadro: chocando guantes. */
const BUMP: Pose = {...POSES.guardia, b1: 84, b2: 4, lean: 10, eyes: 'normal', brows: -0.8, mouth: 'grit'};

/* ═════════════ 1 · GANCHO ═════════════ */
const S1: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tC = ln(1);
  const hits = [w('einstein')];
  const zoomN = pin(t, tC - 0.05, 0.25);
  const camZ = lerp(1, 2.5, zoomN);
  const lookCam = t > w('solo') - 0.1;
  const tt = hold(t, hits);
  const n = t < tC ? seq(tt, [[0, BUMP], [w('mejor') - 0.2, 'guardia']]) : {...POSES.quieto, eyes: 'squint' as const, brows: -0.9, mouth: 'grit' as const, b1: 150, b2: -70, lean: 4};
  const e = t < tC ? seq(tt, [[0, BUMP], [w('mejor') - 0.2, 'guardia']]) : lookCam ? POSES.camara : {...POSES.guardia, eyes: 'side' as const, brows: 0.6, mouth: 'flat' as const};
  const sep = p(t, w('mejor') - 0.2, 0.35);
  const sh = shake(t, hits, 16);
  return (
    <Svg>
      <Cam z={camZ} cx={lerp(540, 380, zoomN)} cy={lerp(860, 560, zoomN)} sh={sh}>
        <Ring t={tt} gt={gt} n={n} e={e} nx={lerp(295, 330, sep)} ex={lerp(785, 750, sep)} nHand={t >= tC ? <NeedleHand /> : undefined} strip={false} />
        <Boom x={540} y={640} text="¡PUM!" k={(t - 0.04) / 0.5} size={70} />
      </Cam>
      {t < tC ? <VsTitle k={1} /> : null}
      {t >= tC ? (
        <g>
          <SpeedLines k={1 - p(t, tC, 0.4)} cx={540} cy={760} />
          <Sign x={300} y={440} text="CONCENTRADÍSIMO" k={p(t, tC + 0.25, 0.3)} bg={WHITE} size={58} rot={-5} />
        </g>
      ) : null}
      {lookCam ? <rect x={0} y={0} width={1080} height={1920} fill={WHITE} opacity={0.4 * (1 - p(t, w('solo') - 0.1, 0.15))} /> : null}
      <BoothStrip gt={gt} t={t} />
    </Svg>
  );
};

/* ═════════════ 2 · NEWTON Y LA AGUJA ═════════════ */
const Psychedelic: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g opacity={k}>
    {Array.from({length: 14}, (_, i) => (
      <circle key={i} cx={540} cy={760} r={(14 - i) * 90 + ((t * 160) % 90)} fill={['#ff3b4f', '#ff9a2e', '#ffe14d', '#3fd26b', '#3fa2ff', '#9b5cff', '#ff5cd1'][i % 7]} stroke={INK} strokeWidth={6} />
    ))}
  </g>
);
const CrowdFaces: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#1b2a6b" />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#dots)" opacity={0.07} />
    {[
      [200, 620],
      [540, 560],
      [880, 640],
      [360, 900],
      [720, 900],
    ].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y + Math.sin(t * 20 + i) * 4})`}>
        <path d="M-150 360 Q-150 120 0 110 Q150 120 150 360 Z" fill="#0f1a4a" stroke={INK} strokeWidth={7} />
        <circle r={110} fill="#162257" stroke={INK} strokeWidth={7} />
        <circle cx={-40} cy={-16} r={30} fill={WHITE} stroke={INK} strokeWidth={5} />
        <circle cx={40} cy={-16} r={30} fill={WHITE} stroke={INK} strokeWidth={5} />
        <circle cx={-40} cy={-16} r={8} fill={INK} />
        <circle cx={40} cy={-16} r={8} fill={INK} />
        <ellipse cx={0} cy={56} rx={30} ry={38} fill="#5a1220" stroke={INK} strokeWidth={5} />
        <path d="M-120 -20 Q-150 40 -110 90 M120 -20 Q150 40 110 90" stroke={INK} strokeWidth={0} />
      </g>
    ))}
  </g>
);

const S2: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tBook = ln(0);
  const tNeedle = w('aguja');
  const tCrowd = w('hueso') - 0.1;
  const tQ = ln(2);
  const tCirc = w('circulos');
  const tPause = ln(3, 'e');
  const tNo = ln(4);
  const tSign = w('no', 1);
  const bookO = vis(t, -0.1, tNeedle - 0.05, 0.06);
  const closeO = vis(t, tNeedle - 0.05, tCrowd, 0.04);
  const crowdO = vis(t, tCrowd, tQ - 0.05, 0.04);
  const q = vis(t, tQ - 0.05, tCirc - 0.1, 0.05);
  const psy = vis(t, tCirc - 0.1, tPause + 0.05, 0.04);
  const fullC = t >= tPause;
  return (
    <Svg>
      {bookO > 0 ? (
        <g opacity={bookO}>
          <rect width={1080} height={1920} fill="#2b1a10" />
          <rect width={1080} height={1920} fill="url(#dots)" opacity={0.05} />
          <Notebook x={500} y={720} s={1.22} open={pin(t, 0.05, 0.5)} />
          <Sign x={300} y={440} text="CUADERNO DE NEWTON" k={p(t, 0.2, 0.3)} bg={GOLD} size={56} />
          <Sign x={490} y={1050} text="ES REAL" k={p(t, w('real'), 0.25)} bg={RED} color={WHITE} size={80} rot={6} />
          <Prism x={810} y={430} s={1.2} rot={10} />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {closeO > 0 ? (
        <g opacity={closeO}>
          <rect width={1080} height={1920} fill={NAVY} />
          <SpeedLines k={0.6} cx={540} cy={640} />
          <Cam z={2.4} cx={380} cy={560}>
            <Fighter who="N" p={{...POSES.quieto, eyes: 'squint', brows: -1, mouth: 'grit', b1: lerp(120, 150, p(t, tNeedle, 0.6)), b2: -70}} t={t} x={330} y={FLOOR_Y} s={0.82} frontHand={<NeedleHand />} bounce={0} />
          </Cam>
          <Sign x={300} y={440} text="AGUJA GRUESA" k={p(t, tNeedle, 0.25)} bg={WHITE} size={64} />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {crowdO > 0 ? (
        <g opacity={crowdO}>
          <CrowdFaces t={t} />
          <Boom x={480} y={450} text="¡AAAY!" k={(t - tCrowd) / 0.9} color={RED} size={110} />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {q > 0 ? (
        <g opacity={q}>
          <BoothFull gt={gt} t={t} focus="C" />
        </g>
      ) : null}
      {psy > 0 ? (
        <g opacity={psy}>
          <g transform={`rotate(${t * 140} 540 760)`}>
            <Psychedelic t={t} k={1} />
          </g>
          <g transform="translate(540 820) scale(1.8)">
            <Fighter who="N" p={{...POSES.mareado, mouth: 'smile'}} t={t} x={0} y={260} s={0.75} bounce={0} />
          </g>
          <Sign x={480} y={440} text="CÍRCULOS DE COLORES" k={p(t, tCirc, 0.3)} bg={WHITE} size={60} />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {fullC ? (
        <g>
          <BoothFull gt={gt} t={t} focus="C" zoom={lerp(1, 1.35, p(t, tPause, 0.2))} cm="sarcasmo" />
          {t >= tSign - 0.02 ? (
            <g>
              <Sign x={480} y={470} text="NO LO INTENTES" k={pop(t, tSign, 0.35)} bg={RED} color={WHITE} size={100} rot={-6} />
              <g transform={`translate(800 560) rotate(-35) scale(${pop(t, tSign + 0.1, 0.3)})`}>
                <Needle s={1.4} />
              </g>
              <BigX x={880} y={540} s={pop(t, tSign + 0.15, 0.3)} />
            </g>
          ) : null}
        </g>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 3 · EINSTEIN Y SU JEFE ═════════════ */
const Office: React.FC<{t: number; year: string; flip: number; stamp: number; fall: number; papers: number; einsteinPose: Pose}> = ({t, year, flip, stamp, fall, papers, einsteinPose}) => (
  <g>
    <rect width={1080} height={1920} fill="#3b4a7a" />
    <rect width={1080} height={1920} fill="url(#dots)" opacity={0.06} />
    <rect x={0} y={1060} width={1080} height={300} fill="#5b4632" stroke={INK} strokeWidth={8} />
    {/* ventana y archivero */}
    <rect x={60} y={330} width={200} height={220} fill="#9ad1ff" stroke={INK} strokeWidth={8} />
    <line x1={160} y1={330} x2={160} y2={550} stroke={INK} strokeWidth={8} />
    <line x1={60} y1={440} x2={260} y2={440} stroke={INK} strokeWidth={8} />
    <rect x={680} y={420} width={290} height={70} fill="#6b5035" stroke={INK} strokeWidth={6} />
    <text x={825} y={472} textAnchor="middle" fontFamily={ANTON} fontSize={40} fill={GOLD}>
      PATENTES · BERNA
    </text>
    <Calendar x={520} y={420} year={year} flip={flip} s={0.8} />
    <Fighter who="E" p={einsteinPose} t={t} x={270} y={1100} s={0.78} bounce={0.2} />
    <Desk x={760} y={900} />
    <Boss x={780} y={900} t={t} stamp={stamp} fall={fall} s={0.95} />
    {Array.from({length: 4}, (_, i) => {
      const k = clamp01(papers - i * 0.08);
      if (k <= 0) return null;
      const x = lerp(330, 760 + i * 30, k);
      const y = lerp(760, 640 - i * 60, k) - Math.sin(k * Math.PI) * 220;
      return <Paper key={i} x={x} y={y} rot={k * 360 * (i % 2 ? 1 : -1)} s={0.9} title="1905" />;
    })}
  </g>
);

const S3: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tSox = w('calcetines');
  const tOdia = w('odiaba');
  const tOffice = ln(1) - 0.05;
  const tAsc = w('ascenso');
  const tQ = ln(2);
  const tEng = ln(3);
  const tAno = w('ano');
  const tRev = w('revoluciono');
  const tRH = ln(5);
  const ringO = vis(t, -0.1, tOffice, 0.05);
  const zoomA = pin(t, tSox - 0.15, 0.3);
  const officeO = vis(t, tOffice, tRH - 0.05, 0.05);
  const year = t < tAno ? '1904' : '1905';
  const flip = t < tAno ? p(t, tAno - 0.25, 0.25) : 1 - p(t, tAno, 0.25);
  const ep = t < tQ ? POSES.quieto : t < tEng ? POSES.ofendido : t < tRev ? {...POSES.quieto, brows: 0.8, mouth: 'frown' as const} : POSES.golpe;
  const sh = shake(t, [tRev + 0.25], 18);
  return (
    <Svg>
      {ringO > 0 ? (
        <g opacity={ringO}>
          <Cam z={lerp(1, 3.4, zoomA)} cx={lerp(540, 760, zoomA)} cy={lerp(860, 1010, zoomA)}>
            <Ring t={t} gt={gt} n={POSES.guardia} e={t < tSox ? POSES.celebra : POSES.camara} strip={false} />
            <circle cx={750} cy={300} r={240} fill="url(#spot)" opacity={0.6} />
          </Cam>
          {zoomA > 0.5 ? (
            <g>
              <SpeedLines k={zoomA} cx={540} cy={900} color={CYAN} />
              <Sign x={480} y={460} text="SIN CALCETINES" k={p(t, tSox + 0.1, 0.3)} bg={CYAN} size={86} />
              {t > tOdia - 0.05 ? (
                <g transform={`translate(480 700) scale(${pop(t, tOdia, 0.3)})`}>
                  <Sock x={0} y={0} s={1.4} rot={-10} />
                  <BigX x={-20} y={-10} s={1.3} />
                </g>
              ) : null}
            </g>
          ) : (
            <Sign x={480} y={460} text="EN LA OTRA ESQUINA" k={p(t, 0.1, 0.3)} bg={CYAN} size={70} />
          )}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {officeO > 0 ? (
        <g opacity={officeO}>
          <Cam sh={sh} z={t > tEng && t < tRev ? 1.25 : 1} cx={t > tEng && t < tRev ? 700 : 540} cy={t > tEng && t < tRev ? 700 : 860}>
            <Office t={t} year={year} flip={flip} stamp={p(t, tAsc - 0.15, 0.15)} fall={p(t, tRev + 0.25, 0.4)} papers={p(t, tRev - 0.05, 0.6)} einsteinPose={ep} />
          </Cam>
          {t > tAsc - 0.05 ? <Sign x={600} y={440} text="RECHAZADO" k={pop(t, tAsc, 0.25)} bg={WHITE} color={RED} size={100} rot={-10} /> : null}
          {t > tEng && t < tRev ? <Sign x={480} y={1000} text="FALTA: INGENIERÍA MECÁNICA" k={p(t, tEng + 0.15, 0.3)} bg={GOLD} size={52} rot={3} /> : null}
          <Boom x={760} y={560} text="¡PUM!" k={(t - tRev - 0.25) / 0.8} color={CYAN} size={90} />
          {t > tRev + 0.3 ? <Sign x={480} y={440} text="1905" k={p(t, tRev + 0.3, 0.3)} bg={CYAN} size={70} rot={4} /> : null}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {t >= tRH - 0.05 ? (
        <BoothFull gt={gt} t={t} focus="C" cm="sarcasmo" zoom={lerp(1, 1.3, p(t, tRH, 0.25))}>
          <Sign x={480} y={450} text="RECURSOS HUMANOS 👏" k={p(t, w('humanos'), 0.3)} bg={WHITE} size={64} />
        </BoothFull>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 4 · ROUND 1: NEWTON ═════════════ */
const Bell: React.FC<{t: number; at: number; text: string}> = ({t, at, text}) =>
  t > at - 0.05 && t < at + 1.4 ? (
    <g>
      <rect width={1080} height={1920} fill={INK} opacity={0.35 * (1 - p(t, at + 0.9, 0.4))} />
      <Sign x={480} y={700} text={text} k={pop(t, at, 0.35) * (1 - p(t, at + 1.1, 0.3))} bg={RED} color={WHITE} size={170} rot={-6} />
    </g>
  ) : null;

const Classroom: React.FC<{t: number; wallK: number; examK: number}> = ({t, wallK, examK}) => (
  <g>
    <rect width={1080} height={1920} fill="#46566e" />
    <rect x={0} y={1000} width={1080} height={400} fill="#6b5035" stroke={INK} strokeWidth={8} />
    <rect x={120} y={450} width={620} height={330} fill="#24412f" stroke="#6b5035" strokeWidth={20} />
    <text x={430} y={470} textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize={48} fill="#e8f0e0">
      F = G·m₁m₂ / r²
    </text>
    <path d="M200 560 Q300 520 400 560 T600 560" stroke="#e8f0e0" strokeWidth={4} fill="none" />
    {/* bancas vacías */}
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <g key={`${r}${c}`} transform={`translate(${200 + c * 280 + r * 20} ${1060 + r * 90})`}>
          <rect x={-90} y={-20} width={180} height={24} fill="#8a6a45" stroke={INK} strokeWidth={5} />
          <rect x={-80} y={4} width={12} height={60} fill={INK} />
          <rect x={68} y={4} width={12} height={60} fill={INK} />
        </g>
      )),
    )}
    {/* viento */}
    {[0, 1, 2, 3].map((i) => {
      const x = ((t * 500 + i * 300) % 1400) - 200;
      return <path key={i} d={`M${x} ${820 + i * 60} q60 -20 120 0 t120 0`} stroke="#cfd8e6" strokeWidth={6} fill="none" opacity={0.7} />;
    })}
    <Tumbleweed x={((t * 260) % 1400) - 200} y={1000} t={t} />
    <Fighter who="N" p={{...POSES.quieto, b1: 120, b2: 20, mouth: 'open', brows: -0.3}} t={t} x={860} y={1000} s={0.62} bounce={0} />
    {wallK > 0 ? null : null}
    {examK > 0 ? null : null}
  </g>
);
const WallScene: React.FC<{t: number; blink: number; exam: number}> = ({t, blink, exam}) => (
  <g>
    <Wall t={t} />
    {[[360, 640], [620, 640]].map(([x, y], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={70} ry={blink > 0 ? 6 : 80} fill={WHITE} stroke={INK} strokeWidth={8} />
        {blink > 0 ? null : <circle cx={x + 18} cy={y + 10} r={28} fill={INK} />}
      </g>
    ))}
    <path d="M330 760 Q490 800 650 760" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    {exam > 0 ? (
      <g transform={`translate(560 1000) rotate(-6) scale(${pop(exam * 0.5, 0, 0.5) || 0.001})`}>
        <rect x={-180} y={-150} width={360} height={300} fill="#fbf6e6" stroke={INK} strokeWidth={6} />
        <text x={-150} y={-90} fontFamily={ANTON} fontSize={44} fill={INK}>
          EXAMEN: LA PARED
        </text>
        {[-40, 0, 40, 80].map((y) => (
          <line key={y} x1={-150} y1={y} x2={60} y2={y} stroke="#9aa0b0" strokeWidth={5} />
        ))}
        <circle cx={110} cy={40} r={70} fill="none" stroke={RED} strokeWidth={10} />
        <text x={110} y={78} textAnchor="middle" fontFamily={ANTON} fontSize={110} fill={RED}>
          5
        </text>
        <rect x={-40} y={-170} width={80} height={30} fill="#f3e9a0" opacity={0.85} />
      </g>
    ) : null}
  </g>
);

const S4: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tR = ln(0);
  const tMan = w('manzana');
  const tLuna = w('luna');
  const tGolp = w('golpazo');
  const tClass = ln(3) - 0.05;
  const tWall = w('paredes') - 0.1;
  const tPause = ln(3, 'e');
  const tRep = w('reprobo');
  const hit = tMan - 0.05;
  const hits = [hit, tGolp];
  const tt = hold(t, hits);
  const n = seq(tt, [[0, 'guardia'], ...punch(hit), [tLuna + 0.2, 'guardia'], [tGolp + 0.4, 'celebra']]);
  const e = seq(tt, [[0, 'guardia'], [hit + 0.02, 'recibe'], [hit + 0.7, 'guardia'], [tGolp - 0.05, 'recibe'], [tGolp + 0.3, 'mareado']]);
  const ringO = vis(t, -0.1, tClass, 0.03);
  const classO = vis(t, tClass, tWall, 0.03);
  const wallO = t >= tWall;
  const k = clamp01((t - hit) / (tLuna - hit + 0.3));
  const ax = lerp(560, 760, k);
  const ay = lerp(560, 420, k) - Math.sin(k * Math.PI) * 120;
  const moonK = p(t, tLuna - 0.1, 0.35);
  const sh = shake(t, hits, 24);
  return (
    <Svg>
      {ringO > 0 ? (
        <g opacity={ringO}>
          <Cam sh={sh} z={lerp(1, 1.15, p(t, hit - 0.2, 0.3))} cx={560}>
            <Ring t={tt} gt={gt} n={n} e={e} strip={false} over={
              <g>
                {t > hit - 0.02 && t < tClass ? (
                  moonK < 1 ? <Apple x={ax} y={ay} r={50 * (1 - moonK) + 10} rot={t * 400} /> : null
                ) : null}
                {moonK > 0 && t < tClass ? (
                  <g opacity={moonK}>
                    <ellipse cx={720} cy={440} rx={200} ry={70} fill="none" stroke={WHITE} strokeWidth={4} strokeDasharray="12 12" />
                    <Moon x={720 + Math.cos(t * 2.5) * 200} y={440 + Math.sin(t * 2.5) * 70} r={56 * moonK} />
                  </g>
                ) : null}
                {t > tGolp ? <Stars x={750} y={500} t={t} /> : null}
                <Formula x={300} y={520} text="F = G·m₁m₂/r²" o={p(t, hit, 0.3) * (1 - p(t, tGolp, 0.3))} s={0.8} rot={-6} />
              </g>
            } />
            <Boom x={680} y={560} text="¡ZAS!" k={(t - hit) / 0.7} size={100} />
            <Boom x={700} y={520} text="¡GOLPAZO!" k={(t - tGolp) / 0.8} color={RED} size={80} rot={6} />
          </Cam>
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      <Bell t={t} at={tR} text="ROUND 1" />
      {classO > 0 ? (
        <g opacity={classO}>
          <Classroom t={t} wallK={0} examK={0} />
          <Sign x={480} y={440} text="ASISTENCIA: 0" k={p(t, tClass + 0.2, 0.25)} bg={WHITE} size={70} />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {wallO ? (
        <g>
          <Cam z={lerp(1.15, 1, p(t, tWall, 0.4))}>
            <WallScene t={t} blink={t > tPause + 0.15 && t < tPause + 0.3 ? 1 : 0} exam={t >= tRep ? 1 + (t - tRep) : 0} />
          </Cam>
          {t >= tRep ? <Sign x={480} y={440} text="REPROBADA" k={pop(t, tRep + 0.1, 0.3)} bg={RED} color={WHITE} size={80} rot={-5} /> : null}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 5 · ROUND 2: MERCURIO ═════════════ */
const Space: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#060a22" />
    {Array.from({length: 90}, (_, i) => (
      <circle key={i} cx={rnd(`sx${i}`) * 1080} cy={rnd(`sy${i}`) * 1920} r={1 + rnd(`sr${i}`) * 3} fill={WHITE} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />
    ))}
  </g>
);
const Sun: React.FC<{x: number; y: number; r?: number; t: number}> = ({x, y, r = 110, t}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: 12}, (_, i) => (
      <path key={i} d={`M0 ${-r - 10} L18 ${-r - 60} L-18 ${-r - 60} Z`} transform={`rotate(${i * 30 + t * 20})`} fill="#ffb02e" stroke={INK} strokeWidth={5} />
    ))}
    <circle r={r} fill="#ffd23d" stroke={INK} strokeWidth={8} />
    <circle cx={-r * 0.3} cy={-r * 0.2} r={10} fill={INK} />
    <circle cx={r * 0.3} cy={-r * 0.2} r={10} fill={INK} />
    <path d={`M${-r * 0.3} ${r * 0.25} Q0 ${r * 0.45} ${r * 0.3} ${r * 0.25}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);

const S5: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tR = ln(0);
  const tMerc = ln(1) - 0.05;
  const tVul = w('vulcano');
  const tQ = ln(3);
  const tNo = ln(4);
  const tC = ln(5);
  const tTarea = w('tarea');
  const spaceO = vis(t, tMerc, tQ - 0.05, 0.04);
  const astroO = vis(t, tQ - 0.05, tC - 0.05, 0.04);
  const ringO = vis(t, -0.1, tMerc, 0.04);
  // órbita con "movimiento exagerado" (zigzag)
  const a = t * 2.4;
  const zz = Math.sin(t * 18) * 40;
  const mx = 540 + Math.cos(a) * (300 + zz);
  const my = 760 + Math.sin(a) * (170 + zz * 0.5);
  return (
    <Svg>
      {ringO > 0 ? (
        <g opacity={ringO}>
          <Ring t={t} gt={gt} n={POSES.guardia} e={POSES.mareado} over={t > 0.2 ? <Stars x={750} y={500} t={t} o={1} /> : null} />
        </g>
      ) : null}
      <Bell t={t} at={tR} text="ROUND 2" />
      {spaceO > 0 ? (
        <g opacity={spaceO}>
          <Space t={t} />
          <ellipse cx={540} cy={760} rx={300} ry={170} fill="none" stroke="#7d86b8" strokeWidth={4} strokeDasharray="14 12" />
          <Sun x={540} y={760} t={t} />
          {Array.from({length: 6}, (_, i) => {
            const aa = (t - i * 0.05) * 2.4;
            const z = Math.sin((t - i * 0.05) * 18) * 40;
            return <circle key={i} cx={540 + Math.cos(aa) * (300 + z)} cy={760 + Math.sin(aa) * (170 + z * 0.5)} r={18 - i * 2} fill="#b6a79a" opacity={0.4 - i * 0.06} />;
          })}
          <Mercury x={mx} y={my} t={t} r={64} />
          <Sign x={480} y={440} text="MOVIMIENTO EXAGERADO" k={p(t, tMerc + 0.2, 0.3)} bg={WHITE} size={62} />
          <g transform="translate(250 1120)">
            <Fighter who="N" p={{...POSES.ofendido}} t={t} x={0} y={0} s={0.55} bounce={0.3} />
          </g>
          <Formula x={250} y={760} text="¿¿??" s={1} o={p(t, tMerc + 0.6, 0.3)} color={WHITE} />
          {t > tVul - 0.1 ? (
            <g transform={`translate(0 ${lerp(-900, 0, pop(t, tVul - 0.1, 0.4))})`}>
              <WantedPoster x={740} y={820} s={0.9} rot={5} />
            </g>
          ) : null}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {astroO > 0 ? (
        <g opacity={astroO}>
          <Space t={t} />
          <rect x={0} y={1020} width={1080} height={300} fill="#1d2a4a" stroke={INK} strokeWidth={8} />
          <Astronomer x={520} y={1060} t={t} shrug={p(t, tNo, 0.3)} s={1.3} />
          <circle cx={240} cy={420} r={90} fill="none" stroke={WHITE} strokeWidth={5} strokeDasharray="10 12" opacity={0.7} />
          <Formula x={240} y={445} text="?" s={1.6} color={WHITE} o={p(t, tNo, 0.3)} />
          {t > tNo ? <Sign x={600} y={440} text="NO EXISTÍA" k={pop(t, tNo + 0.1, 0.3)} bg={RED} color={WHITE} size={90} rot={-4} /> : null}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {t >= tC - 0.05 ? (
        <BoothFull gt={gt} t={t} focus="C" cm="sarcasmo" zoom={lerp(1, 1.25, p(t, tTarea - 0.3, 0.3))}>
          {t > tTarea - 0.05 ? (
            <g transform={`translate(760 430) rotate(8) scale(${pop(t, tTarea, 0.3)})`}>
              <rect x={-150} y={-110} width={300} height={220} fill="#fbf6e6" stroke={INK} strokeWidth={6} />
              <text y={-40} textAnchor="middle" fontFamily={ANTON} fontSize={56} fill={INK}>
                TAREA
              </text>
              <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={RED}>
                (me la comió
              </text>
              <text y={80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={RED}>
                un planeta)
              </text>
            </g>
          ) : null}
        </BoothFull>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 6 · ROUND 2: EINSTEIN (el ring se curva) ═════════════ */
const Grid: React.FC<{k: number; cx?: number; cy?: number}> = ({k, cx = 540, cy = 1000}) => {
  const lines: React.ReactNode[] = [];
  const warp = (x: number, y: number) => {
    const dx = x - cx;
    const dy = (y - cy) * 2.2;
    const r = Math.sqrt(dx * dx + dy * dy);
    const depth = (k * 320) / (1 + (r / 160) ** 2);
    return [x - dx * 0.12 * k * Math.exp(-r / 400), y + depth];
  };
  for (let i = -8; i <= 8; i++) {
    const pts = Array.from({length: 40}, (_, j) => {
      const x = -100 + j * 33;
      const y = 900 + (i + 8) * 15;
      const [wx, wy] = warp(x, y);
      return `${wx},${wy}`;
    }).join(' ');
    lines.push(<polyline key={`h${i}`} points={pts} fill="none" stroke={CYAN} strokeWidth={4} opacity={0.75} />);
  }
  for (let j = -10; j <= 10; j++) {
    const pts = Array.from({length: 30}, (_, i) => {
      const y = 900 + i * 8.6;
      const x = 540 + j * 60 * (0.8 + ((y - 900) / 250) * 0.4);
      const [wx, wy] = warp(x, y);
      return `${wx},${wy}`;
    }).join(' ');
    lines.push(<polyline key={`v${j}`} points={pts} fill="none" stroke={CYAN} strokeWidth={4} opacity={0.75} />);
  }
  return <g>{lines}</g>;
};

const S6: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tPause = ln(0, 'e');
  const tCurv = w('curvados');
  const tCuad = w('cuadra');
  const tC = ln(3);
  const tRel = ln(4);
  const hit = tCurv;
  const tt = hold(t, [hit]);
  const warpK = p(t, hit, 0.5, (x) => 1 - Math.pow(1 - x, 4));
  const eIn = pin(t, 0, 0.6);
  const ep = seq(tt, [[0, 'guardia'], [tPause - 0.05, {...POSES.celebra, eyes: 'squint', brows: -1, mouth: 'grit'}], [hit - 0.05, {...POSES.golpe, lean: 40, b1: 150, b2: 10, crouch: 60}], [hit + 0.6, 'guardia'], [tCuad, 'celebra']]);
  const orbit = clamp01((t - hit) / 2.5);
  const na = t * 3.2;
  const nr = lerp(330, 200, orbit);
  const nx = t < hit ? 330 : 540 + Math.cos(na) * nr;
  const ny = t < hit ? FLOOR_Y : 1000 + Math.sin(na) * nr * 0.35 + warpK * 60;
  const sh = shake(t, [hit], 40);
  const silent = t > tPause && t < hit;
  const ringO = vis(t, -0.1, tC - 0.05, 0.04);
  return (
    <Svg>
      {ringO > 0 ? (
        <g opacity={ringO}>
          <Cam sh={sh} z={silent ? lerp(1, 1.25, p(t, tPause, tCurv - tPause)) : lerp(1.25, 1, p(t, hit, 0.4))} cx={600} cy={820}>
            <Arena t={t} grid={<Grid k={warpK} />} dark={silent ? 0.35 : 0} />
            <Referee t={t} x={540} y={FLOOR_Y - 120} s={0.62} />
            {/* relojes y rayos de luz curvados */}
            {t > 0.3
              ? [0, 1, 2].map((i) => <Clock key={i} x={760 + i * 70} y={460 + i * 50} r={30} t={t + i} warp={warpK} />)
              : null}
            {t > 0.5 ? <Bolt x={900} y={520} s={0.8} rot={20} /> : null}
            <g transform={t < hit ? '' : `rotate(${(t - hit) * 380} ${nx} ${ny - 250})`}>
              <Fighter who="N" p={t < hit ? POSES.guardia : POSES.mareado} t={tt} x={nx} y={ny} s={t < hit ? 0.82 : 0.6} />
            </g>
            <Fighter who="E" p={ep} t={tt + 0.37} x={lerp(1150, 720, eIn)} y={FLOOR_Y} s={0.82} flip />
            <Ropes sag={warpK} />
          </Cam>
          <Boom x={540} y={760} text="¡BOOOM!" k={(t - hit) / 0.9} color={CYAN} size={120} />
          {t > hit + 0.3 ? <Sign x={480} y={450} text="1915" k={pop(t, hit + 0.3, 0.3)} bg={CYAN} size={120} rot={-4} /> : null}
          {t > tCuad - 0.05 ? <Sign x={480} y={530} text="MERCURIO ✓ CUADRA" k={pop(t, tCuad, 0.3)} bg={WHITE} size={60} rot={3} /> : null}
          {t < tPause ? <Sign x={480} y={450} text="¡ENTRA EINSTEIN!" k={p(t, 0.15, 0.3)} bg={CYAN} size={80} /> : null}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {t >= tC - 0.05 && t < tRel - 0.05 ? (
        <BoothFull gt={gt} t={t} focus="C" cm="grito" zoom={1.3 + 0.03 * Math.sin(t * 30)}>
          <Sign x={480} y={460} text="¡TRAMPA!" k={pop(t, w('trampa'), 0.3)} bg={RED} color={WHITE} size={110} rot={-8} />
        </BoothFull>
      ) : null}
      {t >= tRel - 0.05 ? (
        <BoothFull gt={gt} t={t} focus="P" zoom={1.3}>
          <Sign x={500} y={460} text="RELATIVIDAD GENERAL" k={p(t, tRel + 0.2, 0.3)} bg={CYAN} size={70} rot={-2} />
        </BoothFull>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 7 · ROUND 3: EL ÁRBITRO ═════════════ */
const S7: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tR = ln(0);
  const tLeib = w('leibniz');
  const tCom = ln(2);
  const tLimp = ln(3);
  const tInf = ln(4);
  const tPause = ln(4, 'e');
  const tArb = w('arbitro');
  const tBig = w('bigote');
  const reveal = t >= tArb - 0.03;
  const leibK = vis(t, tLeib - 0.1, tCom + 0.2, 0.2);
  const zooms = [tArb, tArb + 0.35, tArb + 0.7];
  const zLevel = reveal ? 1 + zooms.filter((z) => t >= z).length * 0.35 : 1;
  const replay = t > tBig + 0.6;
  const raise = p(t, tCom + 0.2, 0.3) * (reveal ? 0 : 1);
  const mustFall = p(t, tBig - 0.05, 0.5);
  return (
    <Svg>
      {t < tInf ? (
        <g>
          <Ring
            t={t}
            gt={gt}
            n={t > tCom + 0.2 ? POSES.celebra : POSES.guardia}
            e={t > tCom + 0.2 ? POSES.ofendido : POSES.guardia}
            ref={{x: 540, o: t > tCom ? 0 : 1}}
            over={
              <g>
                {t > tCom ? <Referee t={t} x={430} y={FLOOR_Y} s={0.82} armUp={raise} /> : null}
                {leibK > 0 ? (
                  <g transform={`translate(${lerp(-120, 110, p(t, tLeib - 0.1, 0.35))} 600) rotate(12) scale(1.1)`} opacity={leibK}>
                    <LeibnizHead t={t} />
                  </g>
                ) : null}
                {t > tLeib && t < tCom + 0.3
                  ? ['∫', 'dx', 'ẋ', 'dy/dx'].map((s, i) => <Formula key={s} x={260 + i * 160} y={500 + Math.sin(t * 5 + i) * 30} text={s} s={1.1} color={i % 2 ? WHITE : GOLD} o={p(t, tLeib + i * 0.15, 0.2)} />)
                  : null}
              </g>
            }
          />
          <Bell t={t} at={tR} text="ROUND 3" />
          {t > tLeib && t < tCom ? <Sign x={480} y={450} text="¿QUIÉN INVENTÓ EL CÁLCULO?" k={p(t, tLeib + 0.2, 0.3)} bg={WHITE} size={52} /> : null}
          {t > tCom + 0.2 ? <Sign x={480} y={450} text="COMITÉ: GANA NEWTON" k={p(t, tCom + 0.3, 0.3)} bg={GOLD} size={66} /> : null}
        </g>
      ) : null}
      {t >= tInf && !reveal ? (
        <g>
          {t < tPause ? (
            <g>
              <rect width={1080} height={1920} fill="#2b1a10" />
              <g transform={`translate(480 760) rotate(-4) scale(${lerp(0.9, 1.1, p(t, tInf, 1.2))})`}>
                <rect x={-300} y={-380} width={600} height={760} fill="#fbf6e6" stroke={INK} strokeWidth={8} />
                <text y={-280} textAnchor="middle" fontFamily={ANTON} fontSize={70} fill={INK}>
                  INFORME DEL COMITÉ
                </text>
                <text y={-210} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#555">
                  Royal Society · 1712
                </text>
                {Array.from({length: 9}, (_, i) => (
                  <line key={i} x1={-240} y1={-140 + i * 50} x2={240 - (i % 3) * 60} y2={-140 + i * 50} stroke="#9aa0b0" strokeWidth={6} />
                ))}
                <text x={110} y={440} fontFamily="serif" fontStyle="italic" fontSize={60} fill="#1d2a5c" opacity={p(t, w('newton', 2) - 0.1, 0.3)}>
                  Is. Newton
                </text>
              </g>
              <BoothStrip gt={gt} t={t} />
            </g>
          ) : (
            <g>
              {/* pausa: el árbitro sigue de espaldas… tenso */}
              <Arena t={t} dark={0.5} />
              <Referee t={t} x={540} y={FLOOR_Y + 80} s={1.15} wigOut={p(t, tPause, 0.4) * 0.6} />
              <BoothStrip gt={gt} t={t} />
            </g>
          )}
        </g>
      ) : null}
      {reveal ? (
        <g>
          <Cam z={replay ? 1 : zLevel} cx={540} cy={replay ? 860 : 520}>
            <Arena t={t} />
            <Referee t={t} x={540} y={FLOOR_Y + 80} s={1.15} front={1} mustache={1 - mustFall} armUp={1} />
            {mustFall > 0 && mustFall < 1 ? (
              <path d="M0 66 Q30 50 62 66 Q80 70 92 60 Q84 86 60 80 Q30 74 0 84 Q-12 76 0 66Z" transform={`translate(${560} ${lerp(330, 1000, mustFall)}) rotate(${mustFall * 200}) scale(1.4)`} fill="#1d1208" stroke={INK} strokeWidth={5} />
            ) : null}
          </Cam>
          <rect width={1080} height={1920} fill={WHITE} opacity={zooms.some((z) => t >= z && t < z + 0.08) ? 0.5 : 0} />
          {replay ? (
            <g>
              <rect width={1080} height={1920} fill={INK} opacity={0.15} />
              <circle cx={540} cy={470} r={230} fill="none" stroke={RED} strokeWidth={14} strokeDasharray={`${1445 * p(t, tBig + 0.7, 0.5)} 1500`} />
              <Sign x={480} y={440} text="▶ REPETICIÓN" k={p(t, tBig + 0.6, 0.2)} bg={RED} color={WHITE} size={64} rot={0} />
              <text x={480} y={1080} textAnchor="middle" fontFamily={ANTON} fontSize={60} fill={WHITE} stroke={INK} strokeWidth={8} paintOrder="stroke">
                ¿ESA PELUCA?
              </text>
            </g>
          ) : (
            <Boom x={480} y={1000} text="¡ES ÉL!" k={(t - tArb) / 0.9} color={RED} size={100} />
          )}
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 8 · FINAL ═════════════ */
const S8: React.FC = () => {
  const {t, gt, w, ln} = useScene();
  const tCorr = ln(1);
  const tQuote = ln(2);
  const tSin = ln(3);
  const tPelea = w('pelea');
  const tLlor = ln(4);
  const tPause = ln(4, 'e');
  const tAguja = ln(5);
  const quoteO = vis(t, tQuote - 0.05, tSin + 0.1, 0.1);
  const glovesOff = p(t, tCorr + 0.2, 0.4);
  const hug = p(t, tPelea - 0.1, 0.4);
  const nx = lerp(330, 440, hug);
  const ex = lerp(750, 640, hug);
  const n = t < tCorr ? {...POSES.guardia, eyes: 'normal' as const, brows: 0.2} : hug > 0.5 ? POSES.abrazo : {...POSES.quieto, b1: 80, b2: 0, eyes: 'normal' as const, mouth: 'smile' as const};
  const e = t < tCorr ? {...POSES.guardia, eyes: 'normal' as const, brows: 0.2} : hug > 0.5 ? POSES.abrazo : {...POSES.quieto, b1: 80, b2: 0, eyes: 'normal' as const, mouth: 'smile' as const};
  const bareHand = (
    <g>
      <circle cx={0} cy={-6} r={26} fill="#efc09a" stroke={INK} strokeWidth={6} />
    </g>
  );
  return (
    <Svg>
      {t < tLlor - 0.05 ? (
        <g>
          <Ring t={t} gt={gt} n={n} e={e} nx={nx} ex={ex} eHand={glovesOff > 0.5 ? bareHand : undefined} over={
            <g>
              {glovesOff > 0 && glovesOff < 1 ? (
                <g>
                  <ellipse cx={lerp(560, 640, glovesOff)} cy={lerp(760, 1040, glovesOff)} rx={34} ry={38} fill={CYAN} stroke={INK} strokeWidth={6} />
                </g>
              ) : null}
              {glovesOff >= 1 ? <ellipse cx={640} cy={1040} rx={34} ry={22} fill={CYAN} stroke={INK} strokeWidth={6} /> : null}
              {hug > 0.5 ? [0, 1, 2].map((i) => <Star key={i} x={460 + i * 80} y={420 - Math.abs(Math.sin(t * 3 + i)) * 40} r={20} color={i === 1 ? RED : GOLD} />) : null}
            </g>
          } />
          {t < tCorr ? <Sign x={480} y={450} text="¿Y QUIÉN GANÓ?" k={p(t, 0.1, 0.3)} bg={WHITE} size={70} /> : null}
          {quoteO > 0 ? (
            <g opacity={quoteO}>
              <rect width={1080} height={1920} fill={INK} opacity={0.55} />
              <g transform="translate(480 700) rotate(-3)">
                <rect x={-380} y={-200} width={760} height={400} fill="url(#sepia)" stroke={INK} strokeWidth={8} />
                <text y={-30} textAnchor="middle" fontFamily="'Brush Script MT', 'Segoe Script', cursive, serif" fontStyle="italic" fontSize={92} fill="#2b1a10">
                  «Newton,
                </text>
                <text y={70} textAnchor="middle" fontFamily="'Brush Script MT', 'Segoe Script', cursive, serif" fontStyle="italic" fontSize={92} fill="#2b1a10">
                  perdóname.»
                </text>
                <text y={160} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#5a4321">
                  — A. Einstein, «Notas autobiográficas»
                </text>
              </g>
            </g>
          ) : null}
          {hug > 0.5 ? <Sign x={480} y={450} text="SIN ÉL, NO HABÍA PELEA" k={p(t, tPelea + 0.1, 0.3)} bg={GOLD} size={60} /> : null}
        </g>
      ) : null}
      {t >= tLlor - 0.05 ? (
        <BoothFull gt={gt} t={t} focus="C" cm="llora" zoom={lerp(1.1, 1.35, p(t, tPause, 0.2))}>
          {t >= w('aguja') - 0.05 ? (
            <g>
              <g transform={`translate(${790 * 1.35 - 540 * 0.35 - 260 * 0.35} ${836 * 1.35 - 860 * 0.35 + 20}) scale(${pop(t, w('aguja') - 0.05, 0.3)})`}>
                <Sock x={0} y={-40} s={1.2} rot={70} />
              </g>
              {/* recuadro: Einstein niega con la cabeza: no es suyo */}
              <g transform={`translate(0 0)`} opacity={p(t, tAguja + 0.5, 0.2)}>
                <rect x={60} y={320} width={330} height={420} fill={NAVY} stroke={INK} strokeWidth={10} />
                <clipPath id="einInset">
                  <rect x={60} y={320} width={330} height={420} />
                </clipPath>
                <g clipPath="url(#einInset)">
                  <g transform={`translate(225 ${1000}) rotate(${Math.sin(t * 14) * 8} 0 -560)`}>
                    <Fighter who="E" p={{...POSES.camara, brows: -0.6, mouth: 'frown'}} t={t} x={0} y={0} s={0.9} bounce={0} />
                  </g>
                </g>
                <rect x={60} y={690} width={330} height={50} fill={CYAN} stroke={INK} strokeWidth={6} />
                <text x={225} y={728} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill={INK}>
                  NO ES MÍO
                </text>
              </g>
            </g>
          ) : null}
        </BoothFull>
      ) : null}
    </Svg>
  );
};

/* ═════════════ 9 · CIERRE (bucle) ═════════════ */
const S9: React.FC = () => {
  const {t, gt, dur, ln} = useScene();
  const tC = ln(1);
  const endK = p(t, dur - 0.55, 0.35);
  const urnO = vis(t, tC - 0.05, dur - 0.55, 0.06);
  return (
    <Svg>
      {t < tC - 0.05 ? (
        <g>
          <Ring t={t} gt={gt} n={POSES.camara} e={POSES.camara} />
          <Sign x={480} y={460} text="¿A QUIÉN LE VAS?" k={pop(t, 0.05, 0.35)} bg={WHITE} size={84} />
          <g transform="translate(250 560)">
            <Apple x={0} y={0} r={40} />
          </g>
          <g transform="translate(720 560)">
            <Bolt x={0} y={0} s={0.9} />
          </g>
        </g>
      ) : null}
      {urnO > 0 ? (
        <g opacity={urnO}>
          <Arena t={t} />
          <Referee t={t} x={380} y={FLOOR_Y} s={0.9} front={1} mustache={1} armUp={0.4} />
          <Urn x={700} y={FLOOR_Y - 30} s={1.1} />
          {Array.from({length: 10}, (_, i) => {
            const k = ((t * 2.4 + i * 0.37) % 1);
            return <rect key={i} x={lerp(420, 690, k) - 30} y={lerp(640, 820, k) - Math.sin(k * Math.PI) * 140} width={60} height={40} fill="#fbf6e6" stroke={INK} strokeWidth={4} transform={`rotate(${k * 90} ${lerp(420, 690, k)} ${lerp(640, 820, k)})`} />;
          })}
          <Sign x={480} y={450} text="CONTEO OFICIAL" k={p(t, tC + 0.1, 0.3)} bg={GOLD} size={70} />
          <text x={480} y={1090} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={WHITE} stroke={INK} strokeWidth={8} paintOrder="stroke" letterSpacing={8} opacity={p(t, tC + 0.3, 0.3)}>
            MENTE CURIOSA
          </text>
          <Ropes />
          <BoothStrip gt={gt} t={t} />
        </g>
      ) : null}
      {t >= dur - 0.6 ? (
        <g opacity={endK}>
          {/* último cuadro = primer cuadro (chocando guantes) */}
          <Ring t={0} gt={0} n={BUMP} e={BUMP} nx={295} ex={785} strip={false} />
          <VsTitle k={1} />
          <BoothStrip gt={gt} t={0} />
        </g>
      ) : null}
    </Svg>
  );
};

export const SCENES: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9};
export {BUMP, VsTitle};
