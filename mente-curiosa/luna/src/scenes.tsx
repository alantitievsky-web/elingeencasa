import React from 'react';
import {BG1, Beat, LINE, Pill, Stage, T, WHITE, YEL, lerp, p, pin, pop, rnd, useScene} from './lib/core';
import {Earth, G, Person} from './lib/props';
import {Coral, FullMoon, Hills, LunaDefs, Phase, Sun, Turtle, mix} from './lib/luna';

const St: React.FC<{children: React.ReactNode}> = ({children}) => (
  <Stage>
    <LunaDefs />
    {children}
  </Stage>
);

/* ============ 1. GANCHO: la Luna desaparece ============ */
export const S1: React.FC = () => {
  const {t, w} = useScene();
  const tNo = w('no') - 0.05;
  const gone = pin(t, tNo, 0.55);
  const zoomIn = lerp(1.9, 1, p(t, 0, 0.9));
  const lines = [
    {a: 0.05, txt: 'IMAGINA QUE', size: 84, color: WHITE, y: 960},
    {a: w('esta') - 0.08, txt: 'ESTA NOCHE', size: 120, color: YEL, y: 1085},
    {a: w('miras') - 0.08, txt: 'MIRAS AL CIELO…', size: 88, color: WHITE, y: 1195},
  ];
  const lines2 = [
    {a: w('y') - 0.08, txt: 'Y LA LUNA', size: 104, color: WHITE, y: 1010},
    {a: tNo, txt: 'YA NO ESTÁ.', size: 140, color: YEL, y: 1160},
  ];
  const swap = w('y') - 0.1;
  return (
    <St>
      <G x={540} y={470} s={zoomIn * (1 + gone * 0.25)} o={1 - gone}>
        <FullMoon r={230} glow={1 + 0.2 * Math.sin(t * 3)} />
      </G>
      {/* polvo de luna que se dispersa */}
      {gone > 0 && gone < 1
        ? Array.from({length: 70}).map((_, i) => {
            const a = rnd('a' + i) * Math.PI * 2;
            const d = 60 + rnd('d' + i) * 420;
            const r0 = rnd('r' + i) * 220;
            return (
              <circle
                key={i}
                cx={540 + Math.cos(a) * (r0 + d * gone)}
                cy={470 + Math.sin(a) * (r0 + d * gone)}
                r={3 + rnd('s' + i) * 6}
                fill="#eef2fa"
                opacity={1 - gone}
              />
            );
          })
        : null}
      <Hills y={1560} light={1 - gone * 0.85} />
      <G x={300} y={1625} s={1.3}>
        <Person color={WHITE} arms={0.15} />
      </G>
      {t < swap + 0.15
        ? lines.map((l, i) => {
            const k = pop(t, l.a, 0.3);
            return (
              <T key={i} x={540} y={l.y} size={l.size} color={l.color} s={k} o={Math.min(1, k * 2) * (1 - p(t, swap, 0.15))}>
                {l.txt}
              </T>
            );
          })
        : null}
      {lines2.map((l, i) => {
        const k = pop(t, l.a, 0.3);
        const shake = i === 1 && t > l.a && t < l.a + 0.25 ? Math.sin(t * 90) * 12 * (1 - (t - l.a) / 0.25) : 0;
        return (
          <g key={i} transform={`translate(${shake} 0)`}>
            <T x={540} y={l.y} size={l.size} color={l.color} s={k} o={Math.min(1, k * 2)}>
              {l.txt}
            </T>
          </g>
        );
      })}
    </St>
  );
};

/* ============ 2. LO PRIMERO QUE NOTARÍAS ============ */
export const S2: React.FC = () => {
  const {t, w, dur} = useScene();
  const t13 = w('1.3') - 0.05;
  const tN = w('noches') - 0.3;
  const travel = Math.min(1, Math.max(0, (t - t13) / 1.3)); // 1.3 s reales
  const tC = w('cientos') - 0.1;
  return (
    <St>
      <Beat t={t} a={0} b={tN}>
        <G x={540} y={300}>
          <FullMoon r={80} glow={0.6} />
        </G>
        <G x={540} y={1060}>
          <Earth r={150} speed={0.004} />
        </G>
        {/* rayo de luz */}
        <line x1={540} y1={390} x2={540} y2={900} stroke={LINE} strokeWidth={4} strokeDasharray="10 16" opacity={0.5} />
        {travel > 0 ? (
          <g>
            <line x1={540} y1={390} x2={540} y2={lerp(390, 900, travel)} stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
            <circle cx={540} cy={lerp(390, 900, travel)} r={20} fill={WHITE} filter="url(#soft)" />
          </g>
        ) : null}
        <T x={820} y={690} size={120} color={YEL} s={pop(t, t13 - 0.1, 0.3)}>
          {`${(1.3 * travel).toFixed(1)} s`}
        </T>
        <Pill x={260} y={660} text="LUZ" size={44} s={pop(t, w('luz') - 0.1)} />
      </Beat>
      <Beat t={t} a={tN} b={dur + 0.3} zoom={0.02}>
        {/* panel con Luna */}
        <g>
          <clipPath id="pA">
            <rect x={70} y={190} width={940} height={500} rx={36} />
          </clipPath>
          <g clipPath="url(#pA)">
            <rect x={70} y={190} width={940} height={500} fill="#20397a" />
            <G x={800} y={320}>
              <FullMoon r={60} glow={1} />
            </G>
            <Hills y={560} w={1080} light={1} />
          </g>
          <rect x={70} y={190} width={940} height={500} rx={36} fill="none" stroke={WHITE} strokeWidth={5} />
          <Pill x={250} y={250} text="CON LUNA" size={38} bg={WHITE} />
        </g>
        {/* panel sin Luna */}
        <g opacity={p(t, tN + 0.5, 0.3)}>
          <clipPath id="pB">
            <rect x={70} y={730} width={940} height={500} rx={36} />
          </clipPath>
          <g clipPath="url(#pB)">
            <rect x={70} y={730} width={940} height={500} fill="#03050f" />
            {Array.from({length: 40}).map((_, i) => (
              <circle key={i} cx={90 + rnd('x' + i) * 900} cy={750 + rnd('y' + i) * 300} r={1.5 + rnd('r' + i) * 2} fill={WHITE} opacity={0.4 + 0.5 * rnd('o' + i)} />
            ))}
            <Hills y={1100} w={1080} light={0} />
          </g>
          <rect x={70} y={730} width={940} height={500} rx={36} fill="none" stroke={LINE} strokeWidth={5} />
          <Pill x={250} y={790} text="SIN LUNA" size={38} bg={LINE} />
        </g>
        <Pill x={540} y={712} text="CIENTOS DE VECES MÁS LUZ" size={44} s={pop(t, tC)} />
      </Beat>
    </St>
  );
};

/* ============ 3. LAS MAREAS ============ */
export const S3: React.FC = () => {
  const {t, w, dur} = useScene();
  const tSin = w('sin') - 0.1;
  const shrink = pin(t, tSin + 0.2, 1.2);
  const tTer = w('un') - 0.25;
  const bulge = lerp(1, 1 / 3, shrink);
  const R = 170;
  return (
    <St>
      <Beat t={t} a={0} b={tTer}>
        <T x={540} y={300} size={86} s={pop(t, w('mareas') - 0.1)}>
          MAREAS
        </T>
        {/* Sol a la izquierda */}
        <g opacity={p(t, w('sol') - 0.2, 0.3)}>
          <G x={-60} y={700}>
            <Sun r={170} corona={0.6} />
          </G>
          <Pill x={170} y={960} text="SOL" size={40} bg={WHITE} />
        </g>
        {/* Tierra con abultamiento de marea */}
        <G x={560} y={700}>
          <ellipse rx={R + 120 * bulge} ry={R + 4} fill="#62d6ff" opacity={0.4} />
          <ellipse rx={R + 120 * bulge} ry={R + 4} fill="none" stroke="#62d6ff" strokeWidth={4} opacity={0.9} />
          <Earth r={R} speed={0.006} />
        </G>
        {/* Luna a la derecha */}
        <G x={930} y={700} o={1 - p(t, tSin, 0.4)} s={1 + p(t, tSin, 0.4) * 0.4}>
          <FullMoon r={55} glow={0.6} />
        </G>
        <Pill x={930} y={810} text="LUNA" size={36} bg={WHITE} o={1 - p(t, tSin, 0.4)} />
        <T x={540} y={1150} size={50} color={YEL} o={p(t, w('principal') - 0.1, 0.3) * (1 - p(t, tSin, 0.3))}>
          CAUSA PRINCIPAL: LA LUNA
        </T>
        <T x={540} y={1150} size={50} color={YEL} o={p(t, tSin + 0.3, 0.3)}>
          SOLO QUEDA EL SOL
        </T>
      </Beat>
      <Beat t={t} a={tTer} b={dur + 0.3}>
        {(['HOY', 'SIN LUNA'] as const).map((lab, i) => {
          const amp = i === 0 ? 210 : 70;
          const x = i === 0 ? 300 : 780;
          const lvl = 820 - amp * (0.5 + 0.5 * Math.sin(t * 2.2));
          return (
            <g key={lab}>
              <rect x={x - 170} y={400} width={340} height={720} rx={30} fill="#0b1640" stroke={i === 0 ? WHITE : YEL} strokeWidth={6} />
              <clipPath id={`tank${i}`}>
                <rect x={x - 167} y={403} width={334} height={714} rx={28} />
              </clipPath>
              <g clipPath={`url(#tank${i})`}>
                <path
                  d={`M${x - 180},${lvl} ${Array.from({length: 9})
                    .map((_, k) => `Q${x - 180 + k * 45 + 22},${lvl + (k % 2 ? 14 : -14)} ${x - 180 + (k + 1) * 45},${lvl}`)
                    .join(' ')} L${x + 190},1130 L${x - 180},1130 Z`}
                  fill="url(#sea)"
                />
              </g>
              {/* marcas de pleamar y bajamar */}
              <line x1={x - 190} y1={820 - amp} x2={x + 190} y2={820 - amp} stroke={WHITE} strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
              <line x1={x - 190} y1={820} x2={x + 190} y2={820} stroke={WHITE} strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
              <Pill x={x} y={340} text={lab} size={42} bg={i === 0 ? WHITE : YEL} s={pop(t, tTer + i * 0.25)} />
            </g>
          );
        })}
        <T x={540} y={1240} size={74} color={YEL} s={pop(t, w('tercio') - 0.1)}>
          ≈ 1/3 DEL TAMAÑO
        </T>
      </Beat>
    </St>
  );
};

/* ============ 4. LA VIDA ============ */
export const S4: React.FC = () => {
  const {t, w, dur} = useScene();
  const tCo = w('corales') - 0.3;
  const tTo = w('tortuga') - 0.45;
  const tLL = w('llena') - 0.3;
  return (
    <St>
      {/* ciclo lunar */}
      <Beat t={t} a={0} b={tCo}>
        <T x={540} y={420} size={92} color={WHITE} s={pop(t, 0.05)}>
          CICLO LUNAR
        </T>
        {[0.05, 0.25, 0.5, 0.75, 1].map((k, i) => (
          <G key={i} x={160 + i * 190} y={700} s={pop(t, 0.2 + i * 0.12)}>
            <Phase r={72} k={k} />
          </G>
        ))}
        <path d="M150,860 Q540,980 930,860" fill="none" stroke={LINE} strokeWidth={5} strokeDasharray="12 12" />
      </Beat>
      {/* corales bajo la luna llena */}
      <Beat t={t} a={tCo} b={tTo}>
        <rect x={0} y={520} width={1080} height={1400} fill="url(#deep)" />
        <path
          d={`M0,520 ${Array.from({length: 12})
            .map((_, k) => `Q${k * 90 + 45},${520 + Math.sin(t * 3 + k) * 12} ${(k + 1) * 90},520`)
            .join(' ')}`}
          fill="none"
          stroke="#9fd8ff"
          strokeWidth={6}
        />
        <G x={540} y={300}>
          <FullMoon r={110} glow={1} />
        </G>
        <Pill x={540} y={455} text="LUNA LLENA" size={38} bg={WHITE} s={pop(t, tLL)} />
        {[
          [200, 1240, '#ff7fa8', 1.1],
          [470, 1260, '#ffb36b', 1.4],
          [760, 1240, '#c792ff', 1.2],
          [950, 1270, '#ff7fa8', 0.9],
        ].map(([x, y, c, s], i) => (
          <G key={i} x={x as number} y={y as number} s={pop(t, tCo + 0.1 + i * 0.1)}>
            <Coral c={c as string} s={s as number} seed={i * 7} />
          </G>
        ))}
        {/* desove sincronizado */}
        {Array.from({length: 80}).map((_, i) => {
          const st = tLL + rnd('st' + i) * 0.6;
          const k = Math.max(0, t - st);
          if (k <= 0) return null;
          const x0 = 150 + rnd('x' + i) * 800;
          return <circle key={i} cx={x0 + Math.sin(k * 2 + i) * 20} cy={1150 - k * (180 + rnd('v' + i) * 160)} r={5 + rnd('r' + i) * 5} fill="#ffd1e1" opacity={Math.max(0, 1 - k / 3.5)} />;
        })}
        <Pill x={540} y={1340 - 120} text="CORALES" size={42} s={pop(t, tCo + 0.2)} />
      </Beat>
      {/* tortugas hacia el mar */}
      <Beat t={t} a={tTo} b={dur + 0.3}>
        <rect x={0} y={200} width={1080} height={300} fill="#0d1a4a" />
        <rect x={0} y={420} width={1080} height={120} fill="url(#horizonGlow)" opacity={0.6 + 0.4 * p(t, w('horizonte') - 0.2, 0.4)} />
        <rect x={0} y={480} width={1080} height={300} fill="url(#sea)" />
        {Array.from({length: 6}).map((_, k) => (
          <path key={k} d={`M${-50 + ((t * 40 + k * 200) % 1200)},${560 + k * 35} q40,-12 80,0`} stroke="#bfe6ff" strokeWidth={4} fill="none" opacity={0.6} />
        ))}
        <path d={`M0,780 Q270,${760 + Math.sin(t * 2) * 10} 540,780 T1080,780 L1080,1920 L0,1920 Z`} fill="url(#sand)" />
        {Array.from({length: 9}).map((_, i) => {
          const x = 120 + (i % 5) * 200 + (i > 4 ? 100 : 0);
          const y0 = 1180 + (i > 4 ? 110 : 0);
          const prog = Math.max(0, t - tTo - 0.2 - rnd('d' + i) * 0.4);
          const y = Math.max(840, y0 - prog * 70);
          return (
            <G key={i} x={x + Math.sin(prog * 5 + i) * 6} y={y} s={pop(t, tTo + 0.1 + i * 0.05)}>
              <Turtle s={0.95} phase={t * 9 + i} />
            </G>
          );
        })}
        <Pill x={540} y={360} text="HORIZONTE MÁS CLARO" size={40} bg={WHITE} s={pop(t, w('horizonte') - 0.1)} />
        <G x={540} y={700} o={p(t, w('orientarse') - 0.2, 0.3)}>
          <path d="M0,60 L0,-40 M-30,-10 L0,-45 L30,-10" stroke={YEL} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      </Beat>
    </St>
  );
};

/* ============ 5. EL EJE DE LA TIERRA ============ */
export const S5: React.FC = () => {
  const {t, w, dur} = useScene();
  const tSin = w('sin') - 0.1;
  const tMil = w('millones') - 0.2;
  const wob = p(t, tMil, 1.5);
  const tilt = 23.4 + wob * 26 * Math.sin((t - tMil) * 3.2) * Math.min(1, 0.5 + (t - tMil) * 0.3);
  const moonA = t * 1.6;
  const moonO = 1 - p(t, tSin, 0.4);
  const front = Math.sin(moonA) > 0;
  const R = 220;
  const moon = (
    <G x={540 + Math.cos(moonA) * 380} y={720 + Math.sin(moonA) * 90} s={0.8 + 0.25 * Math.sin(moonA)} o={moonO}>
      <FullMoon r={40} glow={0.4} />
    </G>
  );
  const tCl = w('climas') - 0.2;
  return (
    <St>
      <T x={540} y={290} size={70} color={WHITE} s={pop(t, w('mayor') - 0.15)}>
        EL MAYOR PROBLEMA
      </T>
      {!front ? moon : null}
      {/* vertical de referencia */}
      <line x1={540} y1={720 - 330} x2={540} y2={720 + 330} stroke={LINE} strokeWidth={4} strokeDasharray="12 12" opacity={0.6} />
      <G x={540} y={720} r={tilt}>
        <Earth r={R} speed={0.012} />
        <line x1={0} y1={-R - 110} x2={0} y2={R + 110} stroke={WHITE} strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-R - 110} r={10} fill={YEL} />
      </G>
      {front ? moon : null}
      {/* ángulo */}
      <path
        d={`M540,${720 - 300} A300,300 0 0 ${tilt > 0 ? 1 : 0} ${540 + 300 * Math.sin((tilt * Math.PI) / 180)},${720 - 300 * Math.cos((tilt * Math.PI) / 180)}`}
        fill="none"
        stroke={YEL}
        strokeWidth={6}
      />
      <T x={700} y={400} size={64} color={YEL} o={1 - wob}>
        23.4°
      </T>
      <T x={720} y={400} size={64} color={YEL} o={wob}>
        ¿?°
      </T>
      <Pill x={540} y={1110} text="LA LUNA LO ESTABILIZA" size={42} bg={WHITE} s={pop(t, w('estabiliza') - 0.1)} o={1 - p(t, tMil, 0.3)} />
      <g opacity={p(t, tMil, 0.3) * (1 - p(t, tCl - 0.1, 0.2))}>
        <Pill x={540} y={1110} text="MILLONES DE AÑOS" size={42} />
      </g>
      {/* climas y estaciones */}
      <g opacity={p(t, tCl, 0.3)}>
        <G x={250} y={1110} s={pop(t, tCl)}>
          <circle r={46} fill="#ffe08a" />
          {Array.from({length: 8}).map((_, i) => (
            <line key={i} x1={0} y1={-60} x2={0} y2={-80} stroke="#ffe08a" strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
        </G>
        <G x={830} y={1110} s={pop(t, w('estaciones') - 0.1)}>
          {Array.from({length: 6}).map((_, i) => (
            <g key={i} transform={`rotate(${i * 60})`}>
              <line x1={0} y1={0} x2={0} y2={-70} stroke={WHITE} strokeWidth={9} strokeLinecap="round" />
              <path d="M-18,-48 L0,-32 L18,-48" stroke={WHITE} strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </G>
        <T x={540} y={1130} size={46} color={WHITE}>
          ⇄
        </T>
      </g>
    </St>
  );
};

/* ============ 6. ADIÓS ECLIPSES ============ */
export const S6: React.FC = () => {
  const {t, w} = useScene();
  const tE = w('eclipses') - 0.1;
  const go = pin(t, w('sol') - 0.15, 0.55);
  return (
    <St>
      <G x={540} y={680} s={1 + 0.03 * t}>
        <Sun r={200} corona={1} />
        <G x={lerp(0, 520, go)} o={1 - go}>
          <circle r={204} fill={BG1} />
        </G>
      </G>
      <T x={540} y={1080} size={96} color={WHITE} s={pop(t, w('adiós') - 0.1)}>
        ADIÓS
      </T>
      <T x={540} y={1190} size={80} color={YEL} s={pop(t, tE)}>
        ECLIPSES DE SOL
      </T>
    </St>
  );
};

/* ============ 7. CIERRE ============ */
export const S7: React.FC = () => {
  const {t, w} = useScene();
  const tS = w('sígueme') - 0.25;
  const logo = pop(t, tS, 0.45);
  return (
    <St>
      <Beat t={t} a={0} b={tS} zoom={0.04}>
        <G x={540} y={620}>
          <circle r={380} fill="none" stroke={LINE} strokeWidth={4} strokeDasharray="6 18" opacity={0.6} />
          <Earth r={230} speed={0.008} />
        </G>
        <T x={540} y={1120} size={64} color={YEL} o={p(t, w('siempre') - 0.15, 0.3)}>
          CAMBIARÍA PARA SIEMPRE
        </T>
      </Beat>
      <g opacity={p(t, tS, 0.25)}>
        <G x={540} y={600} s={logo}>
          {/* logo: cerebro-luna */}
          <circle r={200} fill="#0d1a4a" stroke={YEL} strokeWidth={10} />
          <path d="M40,-150 A150,150 0 1 0 40,150 A115,150 0 1 1 40,-150 Z" fill={WHITE} />
          <text x={70} y={60} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={170} fill={YEL}>
            ?
          </text>
        </G>
        <T x={540} y={950} size={120} color={WHITE} s={logo}>
          MENTE
        </T>
        <T x={540} y={1080} size={120} color={YEL} s={logo}>
          CURIOSA
        </T>
        <Pill x={540} y={1200} text="+ SEGUIR" size={46} bg={WHITE} s={pop(t, tS + 0.4)} />
      </g>
    </St>
  );
};

export const SCENES: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7};
export {mix};
