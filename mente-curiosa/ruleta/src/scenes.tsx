import React from 'react';
import {Easing, interpolate} from 'remotion';
import {BG1, BLUE, FONT, GREEN, RED, WHITE, YEL, Pill, lerp, p, pin, pop, rnd, useScene, vis} from './lib/core';
import {
  Board,
  Brain,
  Burst,
  ChipStack,
  Coin,
  Head,
  HookIcon,
  House,
  MonteCarlo,
  Neon,
  ORDER,
  Pocket,
  RDefs,
  Reflect,
  SlotMachine,
  Wheel,
  pocketAngle,
} from './lib/ruleta';

const S: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <RDefs />
    {children}
  </svg>
);

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Latido: dos golpes (lub-dub) por ciclo. */
export const heart = (t: number, bpm = 78) => {
  const ph = ((t * bpm) / 60) % 1;
  return Math.exp(-ph * 14) + (ph > 0.2 ? 0.6 * Math.exp(-(ph - 0.2) * 16) : 0);
};
const count = (t: number, a: number, b: number, from: number, to: number, ease = Easing.inOut(Easing.quad)) =>
  Math.floor(interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}) + 1e-6);

/* ───────────── Pantalla dividida rojo / negro (primer y último cuadro) ───────────── */
export const Split: React.FC<{t: number; hitR?: number; hitN?: number; open?: number; zeroGlow?: number; dark?: number}> = ({
  t,
  hitR = -9,
  hitN = -9,
  open = 1,
  zeroGlow = 1,
  dark = 0,
}) => {
  const kR = Math.exp(-Math.max(0, t - hitR) * 5) * (t >= hitR ? 1 : 0);
  const kN = Math.exp(-Math.max(0, t - hitN) * 5) * (t >= hitN ? 1 : 0);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <g>
      <rect x={540 - 540 * open} y={0} width={540 * open} height={1920} fill="url(#redG)" />
      <rect x={540} y={0} width={540 * open} height={1920} fill="url(#blackG)" />
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={dark} />
      <line x1={540} y1={0} x2={540} y2={1920} stroke={YEL} strokeWidth={8} filter="url(#neon)" opacity={open} />
      <g opacity={open}>
        <Neon x={270} y={860} size={128} color={RED} s={1 + 0.25 * kR}>
          ROJO
        </Neon>
        <Neon x={810} y={860} size={112} color="#cfd3ff" s={1 + 0.25 * kN}>
          NEGRO
        </Neon>
        <Neon x={540} y={350} size={130} color={YEL} s={1 + 0.03 * pulse} spacing={6}>
          ELIGE YA
        </Neon>
      </g>
      <Pocket x={540} y={1180} n={0} s={1.1} glow={zeroGlow * (0.55 + 0.35 * pulse)} />
    </g>
  );
};

/* ───────────── Movimiento de la bola: gira, rebota y cae en el cero ───────────── */
const spin = (t: number, t0: number, tl: number, spd = 140) => {
  const rot = (t - t0) * spd;
  const finalRot = (tl - t0) * spd;
  const u = clamp01((t - t0) / (tl - t0));
  if (t >= tl) return {rot, ball: {a: rot, r: 0.71}};
  const a = finalRot - 1500 * Math.pow(1 - u, 2.2) - 15 * (1 - u);
  const fall = clamp01((u - 0.55) / 0.45);
  const bounce = Math.abs(Math.sin(u * 34)) * (1 - fall) * 0.12 * fall;
  const r = lerp(0.95, 0.71, Math.pow(fall, 0.7)) + bounce;
  return {rot, ball: {a, r}};
};

/* ═══════════════════ ESCENA 1 · GANCHO ═══════════════════ */
const S1: React.FC = () => {
  const {t, w} = useScene();
  const tTres = w('tres');
  const tDos = w('dos');
  const tUno = w('uno');
  const tWheel = w('uno', 0, 'e') + 0.05;
  const tCero = w('cero');
  const tPerd = w('perdiste');
  const hb = t > tTres - 0.3 && t < tCero ? heart(t, 96) : 0;
  const {rot, ball} = spin(t, tWheel - 1.4, tCero - 0.05, 160);
  const wheelIn = pin(t, tWheel - 0.05, 0.35);
  const green = p(t, tCero, 0.2) * (1 - p(t, tPerd + 0.2, 0.6) * 0.5);
  const digits: [string, number, number][] = [
    ['3', tTres, tDos],
    ['2', tDos, tUno],
    ['1', tUno, tWheel],
  ];
  return (
    <S>
      <g opacity={1 - wheelIn * 0.75}>
        <Split t={t} hitR={w('rojo')} hitN={w('negro')} dark={p(t, tTres - 0.1, 0.25) * 0.55} />
      </g>
      {digits.map(([d, a, b]) =>
        vis(t, a, b, 0.04) > 0 ? (
          <g key={d} opacity={vis(t, a, b, 0.04)}>
            <circle cx={540} cy={1000} r={330 * (1 + 0.04 * hb)} fill="none" stroke={YEL} strokeWidth={14} filter="url(#neon)" strokeDasharray={`${2073 * clamp01((t - a) / (b - a))} 2100`} transform="rotate(-90 540 1000)" />
            <Neon x={540} y={1180} size={560} color={YEL} s={lerp(1.5, 1, p(t, a, 0.18)) * (1 + 0.05 * hb)}>
              {d}
            </Neon>
          </g>
        ) : null,
      )}
      {wheelIn > 0 ? (
        <g opacity={wheelIn} transform={`translate(540 860) scale(${lerp(2.2, 1, wheelIn) * (1 + 0.012 * hb)}) translate(-540 -860)`}>
          <Reflect floor={1300} o={0.25}>
            <Wheel x={540} y={860} r={400} rot={rot} ball={ball} zeroGlow={p(t, tCero, 0.15) * (0.6 + 0.4 * Math.sin(t * 10))} lights={1 - green * 0.5} />
          </Reflect>
        </g>
      ) : null}
      {/* todo se vuelve verde */}
      <rect x={0} y={0} width={1080} height={1920} fill={GREEN} opacity={green * 0.28 + Math.exp(-Math.max(0, t - tCero) * 7) * (t >= tCero ? 0.5 : 0)} />
      <Burst x={540} y={860} k={(t - tCero) / 0.6} color={GREEN} />
      {t >= tCero - 0.05 ? (
        <Neon x={540} y={330} size={100} color={GREEN} s={lerp(1.6, 1, pop(t, tCero, 0.3))}>
          CAYÓ EN CERO
        </Neon>
      ) : null}
      {t >= tPerd - 0.05 ? (
        <g transform={`rotate(-7 540 1430)`}>
          <Neon x={540} y={1470} size={150} color={RED} s={lerp(2, 1, pop(t, tPerd, 0.3))}>
            PERDISTE
          </Neon>
        </g>
      ) : null}
      {t >= w('hayas') ? (
        <g opacity={p(t, w('hayas'), 0.3)}>
          {[
            ['ROJO', 330, RED, w('hayas')],
            ['NEGRO', 750, '#cfd3ff', w('hayas', 1)],
          ].map(([txt, x, c, a]) => (
            <g key={txt as string} opacity={p(t, a as number, 0.25)}>
              <Pill x={x as number} y={1610} text={`${txt}  ✗`} size={46} bg={BG1} color={c as string} />
            </g>
          ))}
        </g>
      ) : null}
    </S>
  );
};

/* ═══════════════════ ESCENA 2 · EL TRUCO ═══════════════════ */
const reds = ORDER.filter((n) => n !== 0 && [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n)).sort((a, b) => a - b);
const blacks = ORDER.filter((n) => n !== 0 && !reds.includes(n)).sort((a, b) => a - b);
const slot = (n: number) => {
  if (n === 0) return [540, 860];
  const red = reds.includes(n);
  const i = (red ? reds : blacks).indexOf(n);
  const c = i % 3;
  const r = Math.floor(i / 3);
  return [(red ? 110 : 750) + c * 110, 520 + r * 128];
};
const PICK = (() => {
  const idx = Array.from({length: 1000}, (_, i) => i).sort((a, b) => rnd(`k${a}`) - rnd(`k${b}`));
  return idx.slice(0, 27);
})();

const S2: React.FC = () => {
  const {t, w} = useScene();
  const tHay = w('hay');
  const tCero = w('cero');
  const tNeg = w('negocio');
  const tMil = w('1000');
  const tQueda = w('queda');
  const t27 = w('27');
  const ex = pin(t, tHay - 0.15, 0.7);
  const tilt = lerp(1, 0.55, pin(t, 0.2, 1.2));
  const groupOut = p(t, tMil - 0.4, 0.45);
  const zeroK = p(t, tCero, 0.3);
  const zp = 1 + 0.12 * Math.sin(t * 8) * zeroK;
  return (
    <S>
      {/* rueda inclinada (profundidad) que estalla en 37 casillas */}
      {ex < 1 ? (
        <g transform={`translate(540 860) scale(1 ${tilt}) translate(-540 -860)`} opacity={1 - ex}>
          <Wheel x={540} y={860} r={400} rot={t * 25} zeroGlow={0.6} explode={ex * 0.6} />
        </g>
      ) : null}
      {t < tHay + 0.1 ? (
        <Neon x={540} y={330} size={104} color={WHITE} o={vis(t, 0.15, tHay - 0.15)}>
          ¿TRAMPA? NO.
        </Neon>
      ) : null}
      {ex > 0 && groupOut < 1 ? (
        <g opacity={1 - groupOut}>
          {ORDER.map((n, i) => {
            const a = pocketAngle(i) + t * 25;
            const rad = ((a - 90) * Math.PI) / 180;
            const sx = 540 + Math.cos(rad) * 330;
            const sy = 860 + Math.sin(rad) * 330 * tilt;
            const [gx, gy] = slot(n);
            const k = pin(t, tHay - 0.15 + rnd(`d${n}`) * 0.35, 0.65);
            const isZ = n === 0;
            const dimK = isZ ? 1 : 1 - zeroK * 0.65;
            return (
              <Pocket
                key={n}
                x={lerp(sx, gx, k)}
                y={lerp(sy, gy, k) - Math.sin(k * Math.PI) * 120}
                n={n}
                s={(isZ ? lerp(0.9, 1.7, zeroK) * zp : 0.95) * lerp(0.6, 1, k)}
                o={dimK}
                glow={isZ ? zeroK * (0.6 + 0.4 * Math.sin(t * 8)) : 0}
              />
            );
          })}
          <Neon x={270} y={445} size={90} color={RED} o={p(t, w('18'), 0.2) * (1 - zeroK * 0.6)} s={lerp(1.4, 1, pop(t, w('18'), 0.3))}>
            18
          </Neon>
          <Neon x={860} y={445} size={90} color="#cfd3ff" o={p(t, w('18', 1), 0.2) * (1 - zeroK * 0.6)} s={lerp(1.4, 1, pop(t, w('18', 1), 0.3))}>
            18
          </Neon>
          <Neon x={540} y={700} size={70} color={GREEN} o={zeroK}>
            1
          </Neon>
          {t > tNeg - 0.1 ? (
            <g opacity={p(t, tNeg, 0.3)}>
              <Pill x={540} y={1060} text="EL NEGOCIO" size={56} bg={YEL} color={BG1} s={lerp(1.4, 1, pop(t, tNeg, 0.35))} />
              {Array.from({length: 8}, (_, i) => {
                const a = (i / 8) * Math.PI * 2 + t * 1.6;
                return <Coin key={i} x={540 + Math.cos(a) * 200} y={860 + Math.sin(a) * 120} r={26} rot={t * 4 + i} o={p(t, tNeg + i * 0.04, 0.2)} />;
              })}
            </g>
          ) : null}
        </g>
      ) : null}
      {/* 1,000 pesos: 1 cuadrito = 1 peso; 27 vuelan a la casa */}
      {t > tMil - 0.5 ? (
        <g opacity={p(t, tMil - 0.4, 0.4)}>
          {Array.from({length: 1000}, (_, i) => {
            const c = i % 40;
            const r = Math.floor(i / 40);
            const j = PICK.indexOf(i);
            const x0 = 145 + c * 20;
            const y0 = 470 + r * 18;
            const appear = p(t, tMil - 0.4 + (r / 25) * 0.5, 0.2);
            if (j < 0) return <rect key={i} x={x0} y={y0} width={15} height={13} rx={3} fill={YEL} opacity={appear * 0.85} />;
            const ta = tQueda + (j / 27) * (t27 - tQueda + 0.1);
            const k = pin(t, ta, 0.55);
            const hx = 540;
            const hy = 1080;
            const x = lerp(x0, hx, k);
            const y = lerp(y0, hy, k) - Math.sin(k * Math.PI) * 160;
            return <rect key={i} x={x} y={y} width={15} height={13} rx={3} fill={k > 0 ? GREEN : YEL} opacity={appear * (k >= 1 ? 0 : 1)} filter={k > 0 ? 'url(#neon)' : undefined} />;
          })}
          <Neon x={540} y={330} size={104} color={YEL} o={1 - p(t, t27 - 0.1, 0.2)}>
            $1,000
          </Neon>
          <House x={540} y={1250} s={0.82} t={t} lights={0.4 + 0.6 * p(t, tQueda, 1)} />
          <g opacity={p(t, tQueda, 0.3)}>
            <Neon x={860} y={1130} size={78} color={GREEN} s={1 + 0.3 * Math.exp(-Math.max(0, t - t27) * 6) * (t >= t27 ? 1 : 0)}>
              {`$${count(t, tQueda, t27 + 0.1, 0, 27, Easing.linear)}`}
            </Neon>
          </g>
        </g>
      ) : null}
      <Burst x={540} y={1100} k={(t - t27) / 0.6} color={YEL} />
      {t >= t27 - 0.05 ? (
        <g transform={`translate(540 320) scale(${lerp(1.5, 1, pop(t, t27, 0.35))})`}>
          <rect x={-470} y={-80} width={940} height={130} rx={65} fill={BG1} stroke={YEL} strokeWidth={6} filter="url(#neon)" />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={WHITE}>
            Ventaja de la casa: <tspan fill={YEL}>2.70%</tspan>
          </text>
        </g>
      ) : null}
    </S>
  );
};

/* ═══════════════════ ESCENA 3 · LA TRAMPA MENTAL ═══════════════════ */
const S3: React.FC = () => {
  const {t, w, dur} = useScene();
  const tNeg = w('negro');
  const tSeg = w('seguidas', 0, 'e');
  const tAhora = w('ahora');
  const tMC = w('montecarlo');
  const tAp = w('apostaron');
  const tSig = w('siguio');
  const t26 = w('26');
  const tRul = w('ruleta');
  const tTu = w('tu');
  const sepia = vis(t, tMC - 0.05, tSig - 0.25, 0.08);
  const n = t < tSig ? count(t, tNeg - 0.1, tSeg, 0, 15) : count(t, tSig, t26, 15, 26, Easing.in(Easing.quad));
  const hb = (t > tNeg && t < tMC) || (t > tSig - 0.3 && t < t26) ? heart(t, t > tSig ? 120 : 84) : 0;
  const zoom26 = t >= t26 ? 1 + 0.6 * Math.exp(-(t - t26) * 5) : 1;
  const counterO = vis(t, tNeg - 0.2, tRul - 0.1) * (1 - sepia);
  const spinO = vis(t, 0, tNeg - 0.15);
  const memO = vis(t, tRul - 0.05, tTu - 0.05, 0.1);
  const tuO = p(t, tTu - 0.05, 0.15);
  return (
    <S>
      {spinO > 0 ? (
        <g opacity={spinO}>
          <Reflect floor={1250} o={0.25}>
            <Wheel x={540} y={830} r={380} rot={t * 400} ball={{a: -t * 900, r: 0.95}} />
          </Reflect>
          <Neon x={540} y={330} size={110} color={BLUE}>
            VA OTRA
          </Neon>
        </g>
      ) : null}
      {counterO > 0 ? (
        <g opacity={counterO}>
          <Board x={110} y={290} n={n} fadeAll={0} />
          <g transform={`translate(680 800) scale(${zoom26 * (1 + 0.05 * hb)}) translate(-680 -800)`}>
            <circle cx={680} cy={720} r={230} fill="#0b0d1c" stroke="#cfd3ff" strokeWidth={8} filter="url(#neon)" />
            <Neon x={680} y={830} size={300} color="#cfd3ff">
              {n}
            </Neon>
            <text x={680} y={1010} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#cfd3ff" letterSpacing={3}>
              NEGROS
            </text>
            <text x={680} y={1064} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#cfd3ff" letterSpacing={3}>
              SEGUIDOS
            </text>
          </g>
          {t > tAhora - 0.1 && t < tMC ? (
            <Neon x={680} y={1210} size={150} color={RED} s={lerp(1.8, 1, pop(t, w('rojo'), 0.35)) * (1 + 0.06 * Math.sin(t * 12))} o={p(t, w('rojo') - 0.1, 0.15)}>
              ¿ROJO?
            </Neon>
          ) : null}
          <Burst x={680} y={760} k={(t - t26) / 0.6} color={WHITE} />
        </g>
      ) : null}
      {/* Montecarlo 1913, en sepia */}
      {sepia > 0 ? (
        <g opacity={sepia}>
          <rect x={0} y={0} width={1080} height={1920} fill="#2a1c0c" />
          <circle cx={540} cy={800} r={760} fill="#6b4a22" opacity={0.55} filter="url(#blurM)" />
          <MonteCarlo x={540} y={1180} s={1.18} />
          <g>
            {[130, 280, 430, 650, 800, 950, 205, 355, 725, 875].map((x, i) => (
              <ChipStack key={i} x={x} y={i < 6 ? 1230 : 1270} n={interpolate(t, [tAp + i * 0.06, tAp + 1.1 + i * 0.06], [0, (i < 6 ? 16 : 9) + (i % 3) * 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} r={62} color={RED} />
            ))}
          </g>
          <text x={540} y={360} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill="#f3dcae" letterSpacing={8}>
            MONTECARLO
          </text>
          <text x={540} y={500} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={120} fill="#f3dcae" opacity={p(t, w('1913'), 0.25)}>
            1913
          </text>
          <rect x={0} y={0} width={1080} height={1920} filter="url(#grain)" opacity={0.18} />
          <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.08 + 0.06 * rnd(Math.floor(t * 12))} />
        </g>
      ) : null}
      {/* la ruleta no tiene memoria */}
      {memO > 0 ? (
        <g opacity={memO}>
          <Board x={110} y={290} n={26} fadeAll={p(t, w('memoria'), 0.5)} />
          <Wheel x={690} y={800} r={300} rot={t * 60} zeroGlow={0.3} />
          <Neon x={690} y={1230} size={92} color={BLUE} o={p(t, w('memoria'), 0.2)}>
            SIN MEMORIA
          </Neon>
        </g>
      ) : null}
      {/* tú sí */}
      {tuO > 0 ? (
        <g opacity={tuO}>
          <rect x={0} y={0} width={1080} height={1920} fill={RED} opacity={Math.exp(-Math.max(0, t - tTu) * 6) * 0.45} />
          <Head x={540} y={880} s={1.25} color={RED} />
          {Array.from({length: 26}, (_, i) => {
            const k = pin(t, tTu + i * 0.012, 0.45);
            const x0 = 110 + 36 + Math.floor(i / 13) * 72;
            const y0 = 290 + 33 + (i % 13) * 66;
            const a = rnd(`h${i}`) * Math.PI * 2;
            const rr = rnd(`hr${i}`) * 150;
            return <circle key={i} cx={lerp(x0, 560 + Math.cos(a) * rr, k)} cy={lerp(y0, 760 + Math.sin(a) * rr * 0.7, k)} r={20} fill="#14151f" stroke="#cfd3ff" strokeWidth={3} opacity={0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 10 + i))} />;
          })}
          <Neon x={540} y={330} size={150} color={RED} s={lerp(1.6, 1, pop(t, tTu, 0.3))}>
            {t >= w('si') - 0.05 ? 'TÚ SÍ.' : 'TÚ'}
          </Neon>
        </g>
      ) : null}
      {dur ? null : null}
    </S>
  );
};

/* ═══════════════════ ESCENA 4 · TU CEREBRO ═══════════════════ */
const S4: React.FC = () => {
  const {t, w} = useScene();
  const t7a = w('siete');
  const t7b = w('siete', 1);
  const tCasi = w('casi');
  const tPerd = w('perdiste');
  const tCer = w('cerebro');
  const tTamb = w('tambien');
  const tGan = w('ganas');
  const tPor = w('por');
  const tEng = w('engancha');
  const inK = pop(t, 0, 0.5);
  // rodillos: 7 = índice 0 (mod 8). pos sube → el rodillo baja.
  const r1 = t < t7a ? t * 22 : 8 * 30 + 8 * Math.exp(-(t - t7a) * 9) * Math.sin((t - t7a) * 30) * 0.04;
  const r2 = t < t7b ? t * 24 + 3 : 8 * 32 + 8 * Math.exp(-(t - t7b) * 9) * Math.sin((t - t7b) * 30) * 0.04;
  // tercer rodillo en cámara lenta: se acerca al 7… y se pasa por uno
  const s0 = t7b + 0.15;
  const s1 = tCasi + 0.1;
  const fin = 8 * 40 + 1;
  const u = clamp01((t - s0) / (s1 - s0));
  const r3 = t < s0 ? t * 26 + 5 : fin - (fin - (s0 * 26 + 5)) * Math.pow(1 - u, 3.2);
  const slow = t > s0 && t < s1 + 0.2 ? 1 : 0;
  const hb = slow ? heart(t, 70) : 0;
  const machineO = 1 - p(t, tCer - 0.1, 0.4);
  const machineS = lerp(1, 2.4, p(t, tCer - 0.1, 0.4, Easing.in(Easing.cubic)));
  const lights = 1 - p(t, tPerd, 0.15) * 0.85;
  const camZ = 1 + 0.08 * p(t, s0, s1 - s0, Easing.inOut(Easing.quad)) * (1 - p(t, tPerd, 0.1));
  const brainK = p(t, tCer - 0.1, 0.45);
  const twoK = pin(t, tTamb - 0.1, 0.5);
  const hookK = p(t, tEng - 0.25, 0.4);
  return (
    <S>
      <rect x={0} y={0} width={1080} height={1920} fill="#1a0838" opacity={0.55} />
      {machineO > 0 ? (
        <g opacity={machineO} transform={`translate(540 800) scale(${machineS * camZ * (1 + 0.01 * hb)}) translate(-540 -800)`}>
          <g transform={`translate(0 ${lerp(900, 0, inK)})`}>
            <SlotMachine
              x={540}
              y={780}
              s={1.08}
              t={t}
              lights={lights}
              pos={[r1, r2, r3]}
              blur={[t < t7a ? 1 : 0, t < t7b ? 1 : 0, t < s0 + (s1 - s0) * 0.35 ? 1 : 0]}
              win={[p(t, t7a, 0.15) * lights, p(t, t7b, 0.15) * lights, 0]}
            />
          </g>
          {slow ? <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" /> : null}
        </g>
      ) : null}
      {slow ? (
        <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={BLUE} letterSpacing={10} opacity={0.6 + 0.4 * Math.sin(t * 6)}>
          ● CÁMARA LENTA
        </text>
      ) : null}
      {t > tPerd - 0.05 && t < tCer ? (
        <g transform="rotate(-7 540 760)">
          <Neon x={540} y={820} size={150} color={RED} s={lerp(2, 1, pop(t, tPerd, 0.3))}>
            PERDISTE
          </Neon>
        </g>
      ) : null}
      {brainK > 0 ? (
        <g opacity={brainK}>
          <Brain x={lerp(540, 290, twoK)} y={lerp(800, 720, twoK)} s={lerp(lerp(0.5, 1.45, brainK), 0.72, twoK)} glow={1} zones={p(t, w('activan'), 0.3) * (1 - hookK * 0.2)} t={t} color={BLUE} />
          {twoK > 0 ? (
            <g opacity={twoK * (1 - hookK)}>
              <Brain x={790} y={720} s={0.72} glow={1} zones={p(t, tGan, 0.3)} t={t + 1} color={YEL} />
              <Pill x={290} y={1000} text="CASI" size={52} bg={BLUE} color={BG1} />
              <Pill x={790} y={1000} text="GANAR" size={52} bg={YEL} color={BG1} />
              <Neon x={540} y={1150} size={70} color={WHITE} o={p(t, tGan, 0.2)}>
                MISMAS ZONAS
              </Neon>
            </g>
          ) : null}
        </g>
      ) : null}
      {t > tPor - 0.1 ? (
        <g opacity={p(t, tPor - 0.1, 0.25)}>
          <rect x={0} y={0} width={1080} height={1920} fill={BG1} opacity={0.55 * hookK} />
          <Neon x={540} y={330} size={120} color={YEL} s={lerp(1.5, 1, pop(t, tPor, 0.3))}>
            CASI ≠ GANAR
          </Neon>
          {hookK > 0 ? (
            <g opacity={hookK}>
              <HookIcon x={540} y={lerp(560, 760, hookK)} s={1.1} />
              <Brain x={540} y={lerp(1150, 1000, hookK)} s={0.6} glow={1} zones={1} t={t} />
            </g>
          ) : null}
        </g>
      ) : null}
    </S>
  );
};

/* ═══════════════════ ESCENA 5 · CIERRE EN BUCLE ═══════════════════ */
const S5: React.FC = () => {
  const {t, w} = useScene();
  const tSolo = w('solo');
  const tEnt = w('entonces');
  const tRojo = w('rojo');
  const tNegro = w('negro');
  const off = p(t, tEnt - 0.1, 0.5);
  const houseO = vis(t, 0, tSolo - 0.15);
  const wheelO = p(t, tSolo - 0.2, 0.3) * (t < tRojo ? 1 : 1 - p(t, tRojo - 0.15, 0.2));
  const openR = pin(t, tRojo - 0.15, 0.3);
  const openN = pin(t, tNegro - 0.1, 0.3);
  return (
    <S>
      {houseO > 0 ? (
        <g opacity={houseO}>
          <Reflect floor={1180} o={0.3}>
            <House x={540} y={1180} s={2.1} t={t} lights={1} />
          </Reflect>
          {Array.from({length: 10}, (_, i) => {
            const k = ((t * 0.9 + i / 10) % 1);
            return <Coin key={i} x={lerp(140 + rnd(`c${i}`) * 800, 540, k)} y={lerp(200, 900, k)} r={30} rot={t * 5 + i} o={Math.sin(k * Math.PI)} />;
          })}
        </g>
      ) : null}
      {wheelO > 0 ? (
        <g opacity={wheelO}>
          <Wheel x={540} y={860} r={360} rot={t * 70} ball={{a: -t * 300, r: 0.95, o: 1 - off}} dim={off} lights={1 - off} zeroGlow={0.4 + 0.6 * off} />
          {/* flechas de bucle: "vuelve a jugar" */}
          <g transform={`rotate(${t * 140} 540 860)`} opacity={1 - off}>
            {[0, 120, 240].map((a) => (
              <g key={a} transform={`rotate(${a} 540 860)`}>
                <path d="M540 380 A480 480 0 0 1 900 540" fill="none" stroke={BLUE} strokeWidth={14} strokeLinecap="round" filter="url(#neon)" />
                <path d="M900 540 L872 488 L936 500 Z" fill={BLUE} transform="rotate(8 900 540)" />
              </g>
            ))}
          </g>
          <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={off * 0.75} />
          {off > 0 ? <Pocket x={540} y={1180} n={0} s={1.1} glow={off * (0.55 + 0.35 * Math.sin(t * 5))} /> : null}
        </g>
      ) : null}
      {openR > 0 ? (
        <g>
          <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={1 - openN} />
          <SplitHalves t={t} openR={openR} openN={openN} hitR={tRojo} hitN={tNegro} />
        </g>
      ) : null}
    </S>
  );
};

/** La pantalla dividida reconstruida mitad a mitad (termina igual que el primer cuadro). */
const SplitHalves: React.FC<{t: number; openR: number; openN: number; hitR: number; hitN: number}> = ({t, openR, openN, hitR, hitN}) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const kR = t >= hitR ? Math.exp(-(t - hitR) * 5) : 0;
  const kN = t >= hitN ? Math.exp(-(t - hitN) * 5) : 0;
  return (
    <g>
      <rect x={540 - 540 * openR} y={0} width={540 * openR} height={1920} fill="url(#redG)" />
      <rect x={540} y={0} width={540 * openN} height={1920} fill="url(#blackG)" />
      <line x1={540} y1={0} x2={540} y2={1920} stroke={YEL} strokeWidth={8} filter="url(#neon)" />
      <Neon x={270} y={860} size={128} color={RED} s={1 + 0.25 * kR} o={openR}>
        ROJO
      </Neon>
      <Neon x={810} y={860} size={112} color="#cfd3ff" s={1 + 0.25 * kN} o={openN}>
        NEGRO
      </Neon>
      <Neon x={540} y={350} size={130} color={YEL} s={1 + 0.03 * pulse} spacing={6} o={openN}>
        ELIGE YA
      </Neon>
      <Pocket x={540} y={1180} n={0} s={1.1} glow={0.55 + 0.35 * pulse} />
    </g>
  );
};

export const SCENES: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 5: S5};
