import React from 'react';
import {interpolate} from 'remotion';
import {BG1, BLUE, Beat, FONT, LINE, Pill, Stage, T, WHITE, YEL, YEL2, lerp, p, pin, pop, rnd, useScene} from './lib/core';
import {Atom, Clock, Crowd, Earth, G, Moon, Person, Scale, WifiOff, jumpH} from './lib/props';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const Check: React.FC<{s?: number}> = ({s = 1}) => (
  <path d="M-40,0 L-12,28 L42,-30" transform={`scale(${s})`} fill="none" stroke="#3ccf6e" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
);

/* ============ 1. GANCHO ============ */
export const S1: React.FC = () => {
  const {t, w} = useScene();
  const intro = p(t, 0, 0.5);
  const earthS = lerp(3.2, 1, p(t, 0, 0.7));
  const lines: {k: string; txt: string; size: number; color: string; y: number}[] = [
    {k: 'Y', txt: '¿Y SI', size: 110, color: WHITE, y: 1000},
    {k: '8,000', txt: '8,000 MILLONES', size: 104, color: YEL, y: 1115},
    {k: 'de', txt: 'DE PERSONAS', size: 92, color: WHITE, y: 1220},
    {k: 'saltaran', txt: 'SALTARAN', size: 130, color: WHITE, y: 1355},
    {k: 'al', txt: 'AL MISMO TIEMPO?', size: 92, color: YEL, y: 1470},
  ];
  // personitas saltando sobre la Tierra
  const jumpers = Array.from({length: 14}).map((_, i) => {
    const ang = -90 + (i - 6.5) * 9;
    const tt = (t * 1.4 + 0) % 0.9;
    return {ang, h: jumpH(tt, 0.05, 0.7, 26)};
  });
  return (
    <Stage>
      <circle cx={540} cy={560} r={420 * intro} fill="url(#glowY)" opacity={0.6} />
      <G x={540} y={560} s={earthS}>
        <Earth r={270} speed={0.01} />
        {jumpers.map((j, i) => (
          <g key={i} transform={`rotate(${j.ang + 90}) translate(0 -270)`}>
            <g transform="scale(0.55)">
              <Person jump={j.h * 2} color={i % 3 ? WHITE : YEL} arms={j.h > 0 ? 1 : 0} />
            </g>
          </g>
        ))}
      </G>
      {lines.map((l, i) => {
        const a = i === 0 ? 0.05 : w(l.k) - 0.08;
        const k = pop(t, a, 0.32);
        const shake = t > a && t < a + 0.2 ? Math.sin(t * 90) * 10 * (1 - (t - a) / 0.2) : 0;
        return (
          <g key={i} transform={`translate(${shake} 0)`}>
            <T x={540} y={l.y} size={l.size} color={l.color} s={k} o={Math.min(1, k * 2)}>
              {l.txt}
            </T>
          </g>
        );
      })}
    </Stage>
  );
};

/* ============ 2. LOS NÚMEROS ============ */
export const S2: React.FC = () => {
  const {t, w, dur} = useScene();
  const t60 = w('60') - 0.2;
  const tJ = w('juntos') - 0.2;
  const people = fmt(interpolate(t, [0.1, w('personas')], [0, 8.2e9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}));
  const mass = fmt(interpolate(t, [tJ + 0.2, w('kilos', 1) + 0.1], [0, 4.92e11], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}));
  return (
    <Stage>
      <Beat t={t} a={0} b={t60}>
        {Array.from({length: 60}).map((_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const k = pop(t, 0.05 + i * 0.02, 0.3);
          return (
            <G key={i} x={135 + c * 90} y={430 + r * 105} s={0.75 * k}>
              <Person color={(r + c) % 4 === 0 ? YEL : WHITE} jump={jumpH((t + i * 0.03) % 1.2, 0.2, 0.5, 18)} />
            </G>
          );
        })}
        <T x={540} y={1060} size={104} color={YEL}>
          {people}
        </T>
        <T x={540} y={1150} size={56}>
          PERSONAS
        </T>
      </Beat>
      <Beat t={t} a={t60} b={tJ}>
        <G x={540} y={820} s={3.2}>
          <Person color={WHITE} />
        </G>
        <rect x={380} y={830} width={320} height={110} rx={26} fill="#2a3a80" stroke={LINE} strokeWidth={6} />
        <rect x={430} y={850} width={220} height={70} rx={12} fill={BG1} />
        <T x={540} y={905} size={56} color={YEL} stroke={false}>
          {`${Math.round(lerp(0, 60, p(t, t60 + 0.1, 0.6)))} kg`}
        </T>
        <Pill x={540} y={1100} text="PESO PROMEDIO" size={44} s={pop(t, t60 + 0.15)} />
      </Beat>
      <Beat t={t} a={tJ} b={dur + 0.3}>
        <G x={540} y={560} s={1}>
          {Array.from({length: 90}).map((_, i) => {
            const ang = rnd('pa' + i) * Math.PI * 2;
            const rr = Math.sqrt(rnd('pr' + i)) * 260 * p(t, tJ, 0.6);
            return (
              <G key={i} x={Math.cos(ang) * rr} y={Math.sin(ang) * rr * 0.8 + 40} s={0.45}>
                <Person color={i % 4 ? WHITE : YEL} />
              </G>
            );
          })}
        </G>
        <T x={540} y={1000} size={88} color={YEL}>
          {mass}
        </T>
        <T x={540} y={1085} size={56}>
          KILOGRAMOS
        </T>
        <Pill x={540} y={1190} text="≈ 500 MIL MILLONES DE KG" size={40} s={pop(t, w('mil') - 0.1)} />
      </Beat>
    </Stage>
  );
};

/* ============ 3. LA COMPARACIÓN ============ */
export const S3: React.FC = () => {
  const {t, w, dur} = useScene();
  const tP = w('Pero') - 0.15;
  const tE = w('Tierra') - 0.1;
  const drop = p(t, tE, 0.45, (x) => x * x);
  const angle = t < tE + 0.45 ? 0 : 22 * p(t, tE + 0.45, 0.35, (x) => 1 - Math.cos(x * Math.PI * 2.5) * (1 - x));
  return (
    <Stage>
      <Beat t={t} a={0} b={tP}>
        {Array.from({length: 120}).map((_, i) => {
          const row = Math.floor(Math.sqrt(i * 2));
          const x = 540 + (rnd('mx' + i) - 0.5) * (row * 70 + 40);
          const y = 1050 - (20 - row) * -0 - (15 - row) * 40 + 150;
          const k = pop(t, i * 0.006, 0.3);
          return (
            <G key={i} x={x} y={Math.min(1050, y + 300)} s={0.7 * k}>
              <Person color={i % 5 ? WHITE : YEL} arms={1} />
            </G>
          );
        })}
        <T x={540} y={480} size={110} color={YEL} s={pop(t, w('muchísimo') - 0.1)}>
          ¡MUCHÍSIMO!
        </T>
      </Beat>
      <Beat t={t} a={tP} b={dur + 0.3} zoom={0.03}>
        <G x={540} y={420}>
          <Scale
            angle={angle}
            left={
              <g>
                {[-30, 0, 30].map((x, i) => (
                  <G key={i} x={x} y={0} s={0.45}>
                    <Person color={i === 1 ? YEL : WHITE} />
                  </G>
                ))}
              </g>
            }
            right={
              <G y={lerp(-900, -95, drop)} o={p(t, tE - 0.05, 0.1)}>
                <Earth r={95} />
              </G>
            }
          />
        </G>
        <g opacity={p(t, tE + 0.5, 0.3)}>
          <Pill x={250} y={330} text="HUMANOS" size={36} bg={WHITE} />
          <T x={250} y={270} size={40} color={WHITE}>
            4.9 × 10<tspan dy={-24} fontSize={26}>11</tspan><tspan dy={24}> kg</tspan>
          </T>
          <Pill x={830} y={1040} text="TIERRA" size={36} bg={BLUE} />
          <T x={830} y={1120} size={46} color={YEL}>
            6 × 10<tspan dy={-26} fontSize={30}>24</tspan><tspan dy={26}> kg</tspan>
          </T>
        </g>
        <Pill x={540} y={1210} text="12 BILLONES DE VECES MÁS" size={42} s={pop(t, w('12') - 0.1)} />
      </Beat>
    </Stage>
  );
};

/* ============ 4. EL SALTO ============ */
export const S4: React.FC = () => {
  const {t, w, dur} = useScene();
  const jump1 = w('medio') - 0.35;
  const tD = w('Despegamos') - 0.1;
  const tT = w('Tierra') - 0.15;
  const t41 = w('41') - 0.15;
  const zoom = p(t, w('mueve') - 0.2, 1.0, (x) => x * x * x);
  return (
    <Stage>
      <Beat t={t} a={0} b={tT} cy={1000}>
        {/* horizonte de la Tierra */}
        <circle cx={540} cy={2550} r={1560} fill="url(#earthG)" />
        <circle cx={540} cy={2550} r={1560} fill="none" stroke="#bfe6ff" strokeWidth={6} opacity={0.6} />
        <G x={540} y={1040}>
          <Crowd t={t} jumpAt={jump1} rows={6} cols={14} width={1150} />
        </G>
        {/* segundo salto para "despegamos" */}
        <g opacity={p(t, jump1 + 0.2, 0.2)}>
          <line x1={900} y1={1000} x2={900} y2={860} stroke={YEL} strokeWidth={8} />
          <path d="M880,880 L900,850 L920,880 Z M880,980 L900,1010 L920,980 Z" fill={YEL} />
          <T x={900} y={830} size={50} color={YEL}>
            0.5 m
          </T>
        </g>
        <T x={540} y={430} size={96} s={pop(t, w('todos') - 0.1)}>
          ¡TODOS A LA VEZ!
        </T>
        <Pill x={540} y={560} text="DESPEGUE: 3.1 m/s ≈ 11 km/h" size={42} s={pop(t, tD + 0.1)} />
      </Beat>
      <Beat t={t} a={tT} b={t41} zoom={0}>
        <g transform={`translate(540 760) scale(${1 + zoom * 6})`} opacity={1 - p(t, t41 - 0.25, 0.25)}>
          <G y={Math.sin(t * 40) * 1.5 * (1 - zoom)}>
            <Earth r={260} />
          </G>
          {/* empuje hacia abajo */}
          <g opacity={p(t, tT + 0.2, 0.3) * (1 - zoom)}>
            <path d="M0,-330 L0,-420" stroke={YEL} strokeWidth={14} />
            <path d="M-30,-350 L0,-310 L30,-350 Z" fill={YEL} />
          </g>
        </g>
        <T x={540} y={330} size={66} o={p(t, tT + 0.2, 0.3)}>
          LA TIERRA SE MUEVE…
        </T>
        <T x={540} y={1180} size={58} color={YEL} o={p(t, w('mueve') - 0.1, 0.3)}>
          {`ZOOM ×${fmt(Math.pow(10, Math.round(zoom * 12)))}`}
        </T>
      </Beat>
      <Beat t={t} a={t41} b={dur + 0.3}>
        <G x={540} y={700}>
          <Atom r={250} />
        </G>
        {/* regla del ancho del átomo */}
        <g opacity={p(t, t41 + 0.2, 0.3)}>
          <line x1={290} y1={1000} x2={790} y2={1000} stroke={WHITE} strokeWidth={6} />
          <line x1={290} y1={980} x2={290} y2={1020} stroke={WHITE} strokeWidth={6} />
          <line x1={790} y1={980} x2={790} y2={1020} stroke={WHITE} strokeWidth={6} />
          <T x={540} y={1065} size={40}>
            1 ÁTOMO ≈ 0.1 nm
          </T>
        </g>
        {/* la marca diminuta: 1/2,400 del átomo, ampliada en lupa */}
        <g opacity={p(t, w('2,400') - 0.1, 0.3)}>
          <circle cx={540} cy={700} r={6} fill="none" stroke={YEL} strokeWidth={3} />
          <line x1={546} y1={694} x2={760} y2={420} stroke={YEL} strokeWidth={4} />
          <circle cx={830} cy={350} r={110} fill={BG1} stroke={YEL} strokeWidth={8} />
          <rect x={826} y={300} width={8} height={100} fill={YEL} />
          <T x={830} y={505} size={30} color={YEL}>
            ×2,400
          </T>
        </g>
        <T x={540} y={250} size={92} color={YEL} s={pop(t, t41)}>
          41 fm
        </T>
        <T x={540} y={1150} size={30} color={LINE} weight={800} stroke={false} o={p(t, t41 + 0.4, 0.4)}>
          0.000000000000041 m · *si todos saltáramos del mismo lado
        </T>
      </Beat>
    </Stage>
  );
};

/* ============ 5. EL ATERRIZAJE ============ */
export const S5: React.FC = () => {
  const {t, w, dur} = useScene();
  const land = w('caemos') + 0.1;
  const tS = w('sismógrafos') - 0.2;
  const tN = w('nada') - 0.25;
  const scroll = t * 260;
  const spike = (x: number) => {
    const cx = 540 + (tS + 0.9 - t) * 260;
    const d = x - cx;
    return Math.exp(-(d * d) / 900) * Math.sin(d * 0.35) * 110 * (t > tS + 0.3 ? 1 : 0);
  };
  return (
    <Stage>
      <Beat t={t} a={0} b={tS} cy={1000}>
        <circle cx={540} cy={2550} r={1560} fill="url(#earthG)" />
        <G x={540} y={1040}>
          <Crowd t={t} jumpAt={land - 0.8} rows={6} cols={14} width={1150} />
        </G>
        {/* polvo del aterrizaje */}
        {t > land
          ? Array.from({length: 16}).map((_, i) => {
              const k = Math.min(1, (t - land) / 0.6);
              return <circle key={i} cx={60 + i * 64} cy={1040 - k * 30} r={10 + k * 22} fill="#ffffff" opacity={0.35 * (1 - k)} />;
            })
          : null}
        <g opacity={p(t, w('Tierra') - 0.1, 0.3)}>
          <G x={540} y={470}>
            <Earth r={140} />
          </G>
          <G x={760} y={420} s={pop(t, w('lugar') - 0.1)}>
            <Check s={1.2} />
          </G>
          <Pill x={540} y={700} text="DE VUELTA A SU LUGAR" size={42} s={pop(t, w('su') - 0.1)} />
        </g>
      </Beat>
      <Beat t={t} a={tS} b={tN}>
        <rect x={90} y={520} width={900} height={420} rx={30} fill="#f4f7ff" />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={90 + ((i * 80 - scroll) % 960 + 960) % 960} y1={520} x2={90 + ((i * 80 - scroll) % 960 + 960) % 960} y2={940} stroke="#c9d4ff" strokeWidth={2} />
        ))}
        <path
          d={Array.from({length: 180})
            .map((_, i) => {
              const x = 100 + i * 5;
              const y = 730 + Math.sin(i * 1.7 + t * 30) * 3 + spike(x);
              return `${i ? 'L' : 'M'}${x},${y}`;
            })
            .join(' ')}
          fill="none"
          stroke="#e63946"
          strokeWidth={5}
        />
        <Pill x={540} y={440} text="SISMÓGRAFO CERCANO" size={44} />
        <T x={540} y={1060} size={52} color={YEL} o={p(t, tS + 0.9, 0.3)}>
          ¡ALGO SE REGISTRA!
        </T>
      </Beat>
      <Beat t={t} a={tN} b={dur + 0.3}>
        <G x={540} y={620}>
          <Earth r={240} />
        </G>
        <rect x={140} y={930} width={800} height={140} rx={24} fill={BG1} stroke={LINE} strokeWidth={5} />
        <line x1={180} y1={1000} x2={900} y2={1000} stroke={BLUE} strokeWidth={6} />
        <T x={540} y={900} size={40} color={LINE} stroke={false}>
          MOVIMIENTO DEL PLANETA
        </T>
        <T x={540} y={1200} size={140} color={YEL} s={pop(t, tN + 0.2)}>
          NADA
        </T>
      </Beat>
    </Stage>
  );
};

/* ============ 6. EL VERDADERO PROBLEMA ============ */
const CITIES = [
  {c: 'CDMX', h: 6},
  {c: 'NUEVA YORK', h: 7},
  {c: 'MADRID', h: 13},
  {c: 'NAIROBI', h: 15},
  {c: 'TOKIO', h: 21},
  {c: 'SÍDNEY', h: 23},
];
export const S6: React.FC = () => {
  const {t, w, dur} = useScene();
  const tZ = w('zonas') - 0.25;
  const tD = w('dormidas') - 0.35;
  const tI = w('sin') - 0.25;
  return (
    <Stage>
      <Beat t={t} a={0} b={tZ}>
        <T x={540} y={420} size={70}>
          EL PROBLEMA NO ES
        </T>
        <G x={540} y={560} s={pop(t, w('salto') - 0.1)}>
          <T x={0} y={0} size={120} color={WHITE}>
            EL SALTO
          </T>
          <line x1={-290} y1={-30} x2={290} y2={-30} stroke="#ff4d6d" strokeWidth={16} opacity={p(t, w('salto') + 0.2, 0.2)} />
        </G>
        {[
          {x: 230, txt: '¿AHORA?'},
          {x: 540, txt: '¿CUÁNDO?'},
          {x: 850, txt: '¿YA?'},
        ].map((b, i) => {
          const k = pop(t, w('ponernos') + i * 0.15);
          return (
            <g key={i}>
              <G x={b.x} y={1080} s={1.4}>
                <Person color={i === 1 ? YEL : WHITE} arms={0.5 + 0.5 * Math.sin(t * 8 + i)} />
              </G>
              <G x={b.x} y={850} s={k}>
                <rect x={-120} y={-50} width={240} height={90} rx={40} fill={WHITE} />
                <path d="M-15,38 L0,70 L15,38 Z" fill={WHITE} />
                <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={BG1}>
                  {b.txt}
                </text>
              </G>
            </g>
          );
        })}
      </Beat>
      <Beat t={t} a={tZ} b={tD}>
        <T x={540} y={330} size={50} color={YEL}>
          EN EL MISMO INSTANTE…
        </T>
        {CITIES.map((c, i) => {
          const x = 250 + (i % 2) * 580;
          const y = 500 + Math.floor(i / 2) * 260;
          return (
            <G key={c.c} x={x} y={y} s={pop(t, tZ + 0.1 + i * 0.08)}>
              <Clock hour={c.h} minute={0} r={85} />
              <T x={0} y={140} size={36}>
                {`${c.c} ${c.h}:00`}
              </T>
            </G>
          );
        })}
      </Beat>
      <Beat t={t} a={tD} b={tI}>
        <G x={790} y={420}>
          <Moon s={1.6} />
        </G>
        {Array.from({length: 5}).map((_, i) => (
          <G key={i} x={160 + i * 190} y={1000}>
            {/* cama: base, almohada, cabeza y cobija */}
            <rect x={-80} y={10} width={160} height={22} rx={8} fill="#2b3a7a" />
            <rect x={-82} y={28} width={10} height={26} fill="#2b3a7a" />
            <rect x={72} y={28} width={10} height={26} fill="#2b3a7a" />
            <rect x={-78} y={-14} width={46} height={26} rx={12} fill={WHITE} />
            <circle cx={-52} cy={-22} r={20} fill={i % 2 ? WHITE : YEL} />
            <path d="M-36,-28 q6,6 12,0" stroke={BG1} strokeWidth={4} fill="none" />
            <rect x={-34} y={-26} width={112} height={40} rx={14} fill={i % 2 ? YEL : BLUE} />
          </G>
        ))}
        {Array.from({length: 5}).map((_, i) => {
          const k = (t * 0.8 + i * 0.2) % 1;
          return (
            <T key={i} x={200 + i * 190 + k * 40} y={900 - k * 140} size={50 - k * 20} color={LINE} o={1 - k} stroke={false}>
              Z
            </T>
          );
        })}
        <Pill x={540} y={1150} text="MILLONES DORMIDOS" size={44} s={pop(t, tD + 0.2)} />
      </Beat>
      <Beat t={t} a={tI} b={dur + 0.3}>
        <G x={540} y={700} s={2.6 * pop(t, tI)}>
          <WifiOff />
        </G>
        <Pill x={540} y={1100} text="MILES DE MILLONES SIN INTERNET" size={38} bg="#ff4d6d" color={WHITE} s={pop(t, w('internet') - 0.1)} />
      </Beat>
    </Stage>
  );
};

/* ============ 7. CIERRE ============ */
export const S7: React.FC = () => {
  const {t, w, dur} = useScene();
  const tQ = w('pregunta') - 0.4;
  const tS = w('Síguenos') - 0.2;
  return (
    <Stage>
      <Beat t={t} a={0} b={tQ}>
        <G x={540} y={700}>
          <Earth r={300} />
          {/* carita dormida */}
          <path d="M-110,-20 Q-80,10 -50,-20 M50,-20 Q80,10 110,-20" stroke={WHITE} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M-40,70 Q0,95 40,70" stroke={WHITE} strokeWidth={12} fill="none" strokeLinecap="round" />
        </G>
        {[0, 1, 2].map((i) => {
          const k = (t * 0.7 + i * 0.33) % 1;
          return (
            <T key={i} x={830 + k * 60} y={420 - k * 160} size={70 - k * 25} color={YEL} o={1 - k}>
              Z
            </T>
          );
        })}
        <T x={540} y={1150} size={72} color={YEL} s={pop(t, w('entera') - 0.15)}>
          NI SE ENTERA
        </T>
      </Beat>
      <Beat t={t} a={tQ} b={tS}>
        <G x={540} y={680} s={pop(t, tQ)}>
          <circle r={250} fill={YEL} />
          <T x={0} y={110} size={340} color={BG1} stroke={false}>
            ?
          </T>
        </G>
        <T x={540} y={1100} size={58} s={pop(t, w('loca') - 0.1)}>
          ¿TU PREGUNTA LOCA?
        </T>
        <T x={540} y={1180} size={40} color={LINE} stroke={false} o={p(t, w('loca') + 0.3, 0.3)}>
          DÉJALA EN LOS COMENTARIOS
        </T>
      </Beat>
      <Beat t={t} a={tS} b={dur + 1}>
        <G x={540} y={640}>
          <Earth r={220} />
        </G>
        <T x={540} y={1010} size={84} s={pop(t, tS)}>
          SÍGUENOS
        </T>
        <T x={540} y={1100} size={60} color={YEL} s={pop(t, tS + 0.15)}>
          PARA MÁS
        </T>
        <G x={540} y={1210} s={pop(t, tS + 0.35) * (1 + 0.05 * Math.sin(t * 8))}>
          <rect x={-190} y={-50} width={380} height={100} rx={50} fill={YEL} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={BG1}>
            + SEGUIR
          </text>
        </G>
      </Beat>
    </Stage>
  );
};

export const SCENES: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7};
