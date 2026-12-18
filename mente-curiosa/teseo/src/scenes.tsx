import React from 'react';
import {Beat, LINE, Pill, Stage, T, WHITE, YEL, lerp, p, pin, pop, rnd, useScene} from './lib/core';
import {G} from './lib/props';
import {Body, BODY_CELLS, CYAN, Cells, Drop, GOLD, Gut, NEW, Network, PLANKS, Photo, Ship, Src, TeseoDefs, Timer, Waves} from './lib/teseo';

const St: React.FC<{children: React.ReactNode}> = ({children}) => (
  <Stage>
    <TeseoDefs />
    {children}
  </Stage>
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const SRC_CELLS = 'Fuente: Sender y Milo, Nature Medicine, 2021';

/* ============ 1. GANCHO ============ */
export const S1: React.FC = () => {
  const {t, w} = useScene();
  const z = lerp(1.6, 1, p(t, 0, 0.8));
  const flash = Math.max(0, 1 - t / 0.25);
  const lines = [
    {a: 0.05, txt: 'LA PERSONA QUE', size: 72, color: WHITE, y: 1080},
    {a: w('empezó') - 0.08, txt: 'EMPEZÓ ESTE VIDEO…', size: 60, color: CYAN, y: 1185},
  ];
  const swap = w('ya') - 0.12;
  const lines2 = [
    {a: w('ya') - 0.06, txt: 'YA NO ES', size: 90, color: WHITE, y: 1060},
    {a: w('misma') - 0.08, txt: 'LA MISMA', size: 120, color: YEL, y: 1190},
    {a: w('terminar') - 0.1, txt: 'QUE LO VA A TERMINAR.', size: 54, color: WHITE, y: 1280},
  ];
  return (
    <St>
      <G x={540} y={560} s={0.82 * z}>
        <Body glow={1 + flash} />
        <Cells t={t} rate={1.6} />
      </G>
      <rect width={1080} height={1920} fill={WHITE} opacity={flash * 0.5} />
      {lines.map((l, i) => {
        const k = pop(t, l.a, 0.3);
        return (
          <T key={i} x={480} y={l.y} size={l.size} color={l.color} s={k} o={Math.min(1, k * 2) * (1 - p(t, swap, 0.12))}>
            {l.txt}
          </T>
        );
      })}
      {lines2.map((l, i) => {
        const k = pop(t, l.a, 0.3);
        const shake = i === 1 && t > l.a && t < l.a + 0.25 ? Math.sin(t * 90) * 10 * (1 - (t - l.a) / 0.25) : 0;
        return (
          <g key={i} transform={`translate(${shake} 0)`}>
            <T x={500} y={l.y} size={l.size} color={l.color} s={k} o={Math.min(1, k * 2)}>
              {l.txt}
            </T>
          </g>
        );
      })}
    </St>
  );
};

/* ============ 2. 19 MILLONES EN 5 SEGUNDOS ============ */
export const S2: React.FC = () => {
  const {t, w, dur} = useScene();
  const tR = w('reemplazó') - 0.2;
  const c0 = w('cinco') - 0.1;
  const k5 = p(t, c0, Math.max(0.5, w('millones') - c0), (x) => x);
  const n = interpolate01(t, tR, w('células') + 0.2) * 19_000_000;
  return (
    <St>
      <Beat t={t} a={0} b={tR}>
        <G x={540} y={600} s={pop(t, 0.02)}>
          <Timer k={k5} label="5 s" />
        </G>
        <T x={540} y={330} size={70} s={pop(t, w('segundos') - 0.15)}>
          EN ESTOS
        </T>
      </Beat>
      <Beat t={t} a={tR} b={dur + 0.3}>
        <G x={300} y={620} s={0.62}>
          <Body glow={0.8} />
          <Cells t={t} rate={4} />
        </G>
        <G x={790} y={470} s={0.55}>
          <Timer k={k5} label="5 s" />
        </G>
        {/* células reemplazadas saliendo */}
        {Array.from({length: 26}).map((_, i) => {
          const st = tR + rnd('st' + i) * 1.8;
          const k = (t - st) / 1.2;
          if (k <= 0 || k >= 1) return null;
          const c = BODY_CELLS[i * 7];
          return <circle key={i} cx={300 + c.x * 0.62 + k * 260} cy={620 + c.y * 0.62 - k * 120} r={9} fill={WHITE} opacity={1 - k} />;
        })}
        <T x={650} y={820} size={78} color={YEL}>
          {fmt(n)}
        </T>
        <T x={650} y={890} size={44} color={WHITE} o={p(t, w('células') - 0.2, 0.3)}>
          CÉLULAS NUEVAS
        </T>
        <Src text={SRC_CELLS} o={p(t, tR + 0.3, 0.4)} />
      </Beat>
    </St>
  );
};
const interpolate01 = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / Math.max(0.3, b - a)));
  return 1 - (1 - x) ** 3;
};

/* ============ 3. EL BARCO DE TESEO ============ */
export const S3: React.FC = () => {
  const {t, w, dur} = useScene();
  const tA = w('atenienses') - 0.2;
  const tR0 = w('pudría') - 0.3;
  const tR1 = w('original') + 0.1;
  const tQ = w('seguía') - 0.2;
  const order = [3, 8, 0, 5, 10, 2, 7, 1, 9, 4, 6];
  const newK = (i: number) => {
    const slot = order.indexOf(i);
    const at = tR0 + (slot / PLANKS) * (tR1 - tR0 - 0.3);
    return p(t, at, 0.3);
  };
  const changed = Array.from({length: PLANKS}).filter((_, i) => newK(i) > 0.5).length;
  return (
    <St>
      <Beat t={t} a={0} b={tA}>
        {/* pergamino de Plutarco */}
        <G x={540} y={640} s={pop(t, 0.05)}>
          <rect x={-260} y={-300} width={520} height={600} rx={20} fill="#f4ead2" />
          <rect x={-290} y={-330} width={580} height={60} rx={30} fill="#d9c49a" />
          <rect x={-290} y={270} width={580} height={60} rx={30} fill="#d9c49a" />
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-200} y={-210 + i * 58} width={400 - (i % 3) * 70} height={14} rx={7} fill="#8a6136" opacity={p(t, 0.3 + i * 0.12, 0.2) * 0.7} />
          ))}
        </G>
        <T x={490} y={300} size={78} color={YEL} s={pop(t, w('2,000') - 0.1)}>
          HACE ~2,000 AÑOS
        </T>
        <Pill x={540} y={1060} text="PLUTARCO" size={50} bg={WHITE} s={pop(t, w('plutarco') - 0.1)} />
        <Src text="Fuente: Plutarco, «Vida de Teseo»" o={p(t, w('plutarco'), 0.3)} />
      </Beat>
      <Beat t={t} a={tA} b={tQ + 0.1} zoom={0.03}>
        <circle cx={540} cy={700} r={480} fill="url(#goldGlow)" />
        <G x={540} y={780} s={0.95}>
          <Ship newK={newK} rock={1} />
        </G>
        <Waves y={1000} t={t} />
        <Pill x={540} y={300} text="EL BARCO DE TESEO" size={50} s={pop(t, w('teseo') - 0.1)} />
        {/* marcador de tablas */}
        <g opacity={p(t, tR0, 0.3)}>
          {Array.from({length: PLANKS}).map((_, i) => (
            <rect key={i} x={200 + i * 62} y={1135} width={50} height={22} rx={6} fill={i < changed ? NEW : '#6b4a2b'} />
          ))}
          <T x={490} y={1220} size={40} color={changed === PLANKS ? YEL : WHITE}>
            {changed === PLANKS ? '¡NINGUNA TABLA ORIGINAL!' : 'TABLAS CAMBIADAS'}
          </T>
        </g>
      </Beat>
      <Beat t={t} a={tQ} b={dur + 0.3}>
        <G x={540} y={820} s={0.8}>
          <Ship newK={() => 1} rock={1} />
        </G>
        <Waves y={1010} t={t} />
        <G x={540} y={330} s={pop(t, tQ + 0.1, 0.45)}>
          <text y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={260} fill={YEL} stroke="#070b22" strokeWidth={18} paintOrder="stroke">
            ?
          </text>
        </G>
      </Beat>
    </St>
  );
};

/* ============ 4. TÚ ERES ESE BARCO ============ */
export const S4: React.FC = () => {
  const {t, w, dur} = useScene();
  const morph = pin(t, 0.2, 1.0);
  const t330 = w('330') - 0.25;
  const tA = w('año') - 0.3;
  const fill = p(t, w('propio') - 0.2, Math.max(0.6, w('nuevas') - w('propio')), (x) => x);
  return (
    <St>
      <Beat t={t} a={0} b={t330}>
        <G x={540} y={760} s={0.95} o={1 - morph}>
          <Ship newK={() => 1} planksAsCells={morph} />
        </G>
        <G x={540} y={700} s={0.9} o={morph}>
          <Body glow={1} />
          <Cells t={t} rate={1.2} color={CYAN} color2={YEL} />
        </G>
        <T x={490} y={300} size={66} color={YEL} s={pop(t, w('barco') - 0.15)}>
          TÚ ERES ESE BARCO
        </T>
      </Beat>
      <Beat t={t} a={t330} b={tA}>
        <T x={500} y={420} size={140} color={YEL} s={pop(t, t330)}>
          {fmt(interpolate01(t, t330, w('células') + 0.1) * 330)}
        </T>
        <T x={500} y={520} size={58} s={pop(t, w('mil') - 0.1)}>
          MIL MILLONES / DÍA
        </T>
        <G x={330} y={800} s={pop(t, w('sangre') - 0.1) * 1.3}>
          <Drop />
        </G>
        <G x={680} y={800} s={pop(t, w('intestino') - 0.1) * 1.3}>
          <Gut />
        </G>
        <T x={330} y={980} size={44} o={p(t, w('sangre'), 0.2)}>
          SANGRE
        </T>
        <T x={680} y={980} size={44} o={p(t, w('intestino'), 0.2)}>
          INTESTINO
        </T>
        <Src text={SRC_CELLS} o={p(t, t330 + 0.3, 0.3)} />
      </Beat>
      <Beat t={t} a={tA} b={dur + 0.3}>
        <T x={500} y={330} size={92} color={YEL} s={pop(t, tA + 0.1)}>
          ≈ 1.5 AÑOS
        </T>
        {/* tú vs la báscula */}
        <G x={290} y={760} s={0.55}>
          <Body glow={0.6} color={WHITE} fill={0.25} />
        </G>
        <G x={700} y={1000}>
          {/* montón de células nuevas */}
          {Array.from({length: 90}).map((_, i) => {
            const show = i / 90 < fill;
            if (!show) return null;
            const row = Math.floor(Math.sqrt(i * 2));
            const x = (rnd('bx' + i) - 0.5) * (260 - row * 14);
            const y = -40 - row * 26 - rnd('by' + i) * 10;
            return <circle key={i} cx={x} cy={y} r={15} fill={i % 3 ? CYAN : YEL} />;
          })}
          <rect x={-170} y={-35} width={340} height={30} rx={10} fill="#c9d3ea" />
          <rect x={-130} y={-5} width={260} height={120} rx={20} fill="#8ea0c8" />
          <rect x={-80} y={20} width={160} height={60} rx={10} fill="#0b1838" />
          <text x={0} y={62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={CYAN}>
            {`${Math.round(fill * 100)}%`}
          </text>
        </G>
        <T x={700} y={1180} size={40} color={WHITE} o={p(t, w('peso') - 0.1, 0.3)}>
          = TU PROPIO PESO
        </T>
        <Src text="Fuente: Sender y Milo (2021) · Instituto Weizmann" o={p(t, tA + 0.3, 0.3)} />
      </Beat>
    </St>
  );
};

/* ============ 5. NEURONAS ============ */
export const S5: React.FC = () => {
  const {t, w, dur} = useScene();
  const tN = w('neuronas') - 0.25;
  const tC = w('conexiones') - 0.2;
  const tRe = w('reacomoda') - 0.3;
  const k = p(t, tC, 0.8) * 0.5 + p(t, tRe, 0.9) * 0.5;
  const tV = w('incluso') - 0.2;
  return (
    <St>
      <Beat t={t} a={0} b={tN}>
        <T x={540} y={700} size={80} color={YEL} s={pop(t, w('interesante') - 0.2)}>
          LO INTERESANTE:
        </T>
      </Beat>
      <Beat t={t} a={tN} b={dur + 0.3} zoom={0.04}>
        <Network t={t} k={k} />
        <Pill x={540} y={240} text="DESDE ANTES DE NACER" size={42} bg={CYAN} s={pop(t, w('antes') - 0.1)} o={1 - p(t, tC, 0.2)} />
        <Pill x={540} y={240} text="CAMBIAN LAS CONEXIONES" size={42} s={pop(t, tC)} o={p(t, tC, 0.2)} />
        {/* "este video": pantalla de celular en el centro de la red */}
        <G x={540} y={700} s={pop(t, tV, 0.4)}>
          <rect x={-90} y={-160} width={180} height={320} rx={26} fill="#0b1838" stroke={WHITE} strokeWidth={8} />
          <path d="M-25,-40 L40,0 L-25,40 Z" fill={YEL} />
        </G>
      </Beat>
    </St>
  );
};

/* ============ 6. ¿ERES LA MISMA PERSONA? ============ */
export const S6: React.FC = () => {
  const {t, w, dur} = useScene();
  const tM = w('misma') - 0.2;
  const tNu = w('nuevo') - 0.2;
  const tR = w('recuerdos') - 0.3;
  return (
    <St>
      <Beat t={t} a={0} b={tM}>
        <T x={490} y={760} size={96} color={WHITE} s={pop(t, 0.05)}>
          ENTONCES…
        </T>
      </Beat>
      <Beat t={t} a={tM} b={dur + 0.3} zoom={0.03}>
        {/* hilo de recuerdos */}
        <path d="M300,560 Q540,380 790,520" stroke={YEL} strokeWidth={4} fill="none" strokeDasharray="10 10" opacity={0.8} />
        {Array.from({length: 5}).map((_, i) => {
          const u = ((t * 0.18 + i / 5) % 1);
          const x = (1 - u) ** 2 * 300 + 2 * (1 - u) * u * 540 + u ** 2 * 790;
          const y = (1 - u) ** 2 * 560 + 2 * (1 - u) * u * 380 + u ** 2 * 520;
          return (
            <G key={i} x={x} y={y - 40} s={0.75} o={Math.sin(Math.PI * u)}>
              <Photo kind={i} r={Math.sin(t + i) * 12} />
            </G>
          );
        })}
        {/* niño y adulto frente a frente */}
        <G x={290} y={880} s={0.5}>
          <Body color={YEL} glow={0.6} />
        </G>
        <G x={790} y={820} s={0.72} o={p(t, tM, 0.3)}>
          <Body color={CYAN} glow={0.6} />
        </G>
        <Pill x={290} y={1150} text="10 AÑOS" size={40} bg={YEL} s={pop(t, w('10') - 0.1)} />
        <Pill x={760} y={1150} text="¿HOY?" size={40} bg={CYAN} s={pop(t, w('10') + 0.15)} />
        <g opacity={p(t, tNu, 0.3)}>
          <T x={490} y={250} size={58} color={WHITE} o={1 - p(t, tR, 0.2)}>
            ¿ALGUIEN NUEVO…?
          </T>
          <T x={490} y={250} size={50} color={YEL} o={p(t, tR, 0.2)}>
            ¿SOLO HEREDÓ RECUERDOS?
          </T>
        </g>
      </Beat>
    </St>
  );
};

/* ============ 7. CIERRE ============ */
export const S7: React.FC = () => {
  const {t, w} = useScene();
  const tS = w('sígueme') - 0.25;
  return (
    <St>
      <Beat t={t} a={0} b={tS}>
        <G x={540} y={700} s={0.7}>
          <Ship newK={(i) => (i % 2 ? 1 : 0)} rock={1} />
        </G>
        <Waves y={900} t={t} />
        <Pill x={300} y={300} text="¿ORIGINAL?" size={48} bg={'#a07444'} color={WHITE} s={pop(t, w('original') - 0.1)} />
        <Pill x={740} y={300} text="¿NUEVO?" size={48} s={pop(t, w('nuevo') - 0.1)} />
        <T x={490} y={1150} size={42} color={WHITE} o={p(t, w('comentarios') - 0.2, 0.3)}>
          DÉJALO EN LOS COMENTARIOS
        </T>
      </Beat>
      <g opacity={p(t, tS, 0.25)}>
        <Waves y={1140} t={t} o={0.7} />
        <G x={540} y={1090} s={0.36}>
          <Ship newK={() => 1} rock={1} />
        </G>
        <G x={540} y={430} s={pop(t, tS, 0.45)}>
          <circle r={150} fill="#0b1838" stroke={YEL} strokeWidth={10} />
          <path d="M-70,30 L70,30 L50,70 L-50,70 Z" fill={NEW} />
          <line x1={0} y1={30} x2={0} y2={-100} stroke={WHITE} strokeWidth={8} />
          <path d="M0,-95 L65,-10 L0,-10 Z" fill={CYAN} />
          <text x={-40} y={0} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110} fill={YEL}>
            ?
          </text>
        </G>
        <T x={540} y={700} size={118} color={WHITE} s={pop(t, tS + 0.1)}>
          MENTE
        </T>
        <T x={540} y={825} size={118} color={YEL} s={pop(t, tS + 0.2)}>
          CURIOSA
        </T>
      </g>
    </St>
  );
};

export const SCENES: Record<number, React.FC> = {1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7};
export {LINE, GOLD};
