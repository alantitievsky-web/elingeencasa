import React from 'react';
import {Freeze, interpolate} from 'remotion';
import {GOLD, INK, INK2, Ink, PAPER, RED, Stage, Title, lerp, p, pin, pop, useScene} from '../lib/core';
import {CITIES, CityDot, MedMap, proj} from '../lib/map';
import {Chest, Embers, Fire, Grp, Person, Pharos, Scroll, Ship, Stamp, Temple, Waves} from '../lib/props';
import {Beat, Label, vis} from './util';

/* ============ 1. GANCHO ============ */
export const S1: React.FC = () => {
  const {t, fps, w} = useScene();
  const tFreeze = w('Pues') - 0.05;
  const frozen = t >= tFreeze;
  const tq = w('quemó');
  const fireI = interpolate(t, [0.2, tq, tq + 0.8], [0.55, 0.9, 1.5], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
  const night = p(t, w('noche') - 0.2, 0.8) * 0.45;
  const zoom = 1 + Math.min(t, tFreeze) * 0.03;
  const shake = frozen && t < tFreeze + 0.25 ? Math.sin(t * 120) * 10 : 0;
  const stampP = p(t, w('no'), 0.22);
  const stampShake = stampP > 0 && t < w('no') + 0.4 ? Math.sin(t * 90) * 8 * (1 - (t - w('no')) / 0.4) : 0;

  const scene = (
    <Stage>
      <g transform={`translate(540 1060) scale(${zoom}) translate(-540 -1060)`}>
        <Grp x={540} y={1060} s={1.22}>
          <Temple prog={p(t, 0, 0.9)} />
        </Grp>
        <rect x={0} y={0} width={1080} height={1920} fill="#0b1530" opacity={night} />
        {[230, 400, 540, 690, 850].map((x, i) => (
          <Grp key={i} x={x} y={1080} s={0.95 + (i % 2) * 0.35}>
            <Fire seed={i * 3} intensity={fireI} />
          </Grp>
        ))}
        <Grp x={540} y={1060}>
          <Embers n={50} w={900} h={900} />
        </Grp>
      </g>
    </Stage>
  );

  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${shake + stampShake}px, 0)`,
          filter: frozen ? 'grayscale(1) sepia(0.55) contrast(1.15)' : undefined,
        }}
      >
        {frozen ? <Freeze frame={Math.round(tFreeze * fps)}>{scene}</Freeze> : scene}
        {frozen ? (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {/* rayas de "disco rayado" */}
            {Array.from({length: 7}).map((_, i) => (
              <rect key={i} x={0} y={((i * 271 + Math.floor(t * 30) * 97) % 1100) + 150} width={1080} height={3} fill="#fff" opacity={0.35} />
            ))}
          </svg>
        ) : null}
      </div>
      <Stage boil={false}>
        <Grp x={540} y={560} r={0}>
          <Stamp text="MITO" prog={stampP} size={190} />
        </Grp>
      </Stage>
    </>
  );
};

/* ============ 2. PTOLOMEOS ============ */
const SOURCES: {from: [number, number]; label: string; lx: number; ly: number}[] = [
  {from: [23.7, 38.0], label: 'GRECIA', lx: 0, ly: 0},
  {from: [37.5, 37.5], label: 'PERSIA →', lx: 0, ly: 0},
  {from: [37.5, 33.0], label: 'INDIA →', lx: 0, ly: 0},
  {from: [12.5, 41.9], label: '', lx: 0, ly: 0},
];

export const S2: React.FC = () => {
  const {t, w, dur} = useScene();
  const tP = w('Ptolomeos') - 0.25;
  const tJ = w('juntar') - 0.2;
  const yearN = Math.round(lerp(0, 2300, p(t, 0.1, 1.4)));
  const MX = 3;
  const MY = 360;
  const alex = proj(...CITIES.alejandria);
  return (
    <Stage>
      {/* A: hace más de 2,300 años */}
      <Beat t={t} a={0} b={tP} cy={600}>
        <Title x={540} y={420} size={60} color={INK2}>
          HACE MÁS DE
        </Title>
        <Title x={540} y={600} size={190} color={RED} s={0.9 + 0.1 * pop(t, 0.1)}>
          {yearN.toLocaleString('en-US')}
        </Title>
        <Title x={540} y={710} size={80}>
          AÑOS
        </Title>
        <g transform="translate(540 1060)" opacity={p(t, w('Egipto') - 0.2, 0.5)}>
          <Ink d="M-330,0 L-170,-230 L-10,0 Z" prog={p(t, w('Egipto') - 0.2, 0.7)} fill="#d9b06a" fillProg={p(t, w('Egipto'), 0.5)} w={7} />
          <Ink d="M-60,0 L120,-280 L300,0 Z" prog={p(t, w('Egipto') - 0.1, 0.7)} fill="#cfa35a" fillProg={p(t, w('Egipto') + 0.1, 0.5)} w={7} />
          <Ink d="M-420,0 L420,0" prog={p(t, w('Egipto') - 0.3, 0.5)} w={6} />
          <Title x={0} y={-330} size={70} color={INK} o={p(t, w('Egipto'), 0.4)}>
            EGIPTO
          </Title>
        </g>
      </Beat>

      {/* B: los reyes Ptolomeos, idea loca */}
      <Beat t={t} a={tP} b={tJ} cy={700}>
        <Grp x={540} y={1030} s={1.5}>
          <Person kind="king" expr={t > w('loca') ? 'smile' : 'neutral'} armR={t > w('loca') ? -150 : -20} prog={p(t, tP, 0.5)} />
        </Grp>
        <Label x={540} y={420} text="LOS PTOLOMEOS" size={58} s={pop(t, tP + 0.1)} />
        {/* lámpara de aceite: la "idea" */}
        <g transform={`translate(830 600) scale(${pop(t, w('loca') - 0.1)})`}>
          <path d="M-90,0 Q-60,-50 40,-35 L95,-55 Q80,-20 60,-5 Q0,25 -90,0 Z" fill="url(#gold)" stroke={INK} strokeWidth={6} />
          <g transform="translate(95 -60) scale(0.5)">
            <Fire seed={7} intensity={1 + 0.6 * p(t, w('loca'), 0.3)} />
          </g>
          <g transform="translate(95 -110)" opacity={p(t, w('loca'), 0.3)}>
            {Array.from({length: 8}).map((_, i) => (
              <path key={i} d="M0,-70 L0,-110" transform={`rotate(${i * 45})`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
            ))}
          </g>
        </g>
      </Beat>

      {/* C: juntar todo el conocimiento */}
      <Beat t={t} a={tJ} b={dur + 1} zoom={0.1} cx={MX + alex[0]} cy={MY + alex[1]}>
        <g transform={`translate(${MX} ${MY})`}>
          <MedMap prog={p(t, tJ - 0.2, 1.2)} />
          <CityDot c={CITIES.alejandria} label="ALEJANDRÍA" dy={-32} dx={-70} pulse={(t * 1.2) % 1} size={36} />
          {SOURCES.map((src, k) =>
            [0, 1, 2].map((j) => {
              const st = tJ + 0.4 + k * 0.25 + j * 0.55;
              const q = pin(t, st, 1.1);
              if (q <= 0 || q >= 1) return null;
              const [x0, y0] = proj(...src.from);
              const [x1, y1] = alex;
              const mx = (x0 + x1) / 2;
              const my = Math.min(y0, y1) - 160;
              const x = (1 - q) ** 2 * x0 + 2 * (1 - q) * q * mx + q * q * x1;
              const y = (1 - q) ** 2 * y0 + 2 * (1 - q) * q * my + q * q * y1;
              return (
                <Grp key={`${k}-${j}`} x={x} y={y} s={0.55} r={q * 360}>
                  <Scroll />
                </Grp>
              );
            }),
          )}
          {SOURCES.filter((s) => s.label).map((s, k) => {
            const [x, y] = proj(...s.from);
            return (
              <Label key={k} x={Math.min(x, 960)} y={y - 50} text={s.label} size={30} o={p(t, tJ + 0.3 + k * 0.25, 0.3)} />
            );
          })}
        </g>
        <g opacity={p(t, w('conocimiento'), 0.4)}>
          <circle cx={MX + alex[0]} cy={MY + alex[1]} r={60 + 40 * Math.sin(t * 6)} fill={GOLD} opacity={0.35} />
        </g>
        <Title x={540} y={300} size={58} o={p(t, w('lugar') - 0.3, 0.4)} color={INK}>
          TODO EN UN SOLO LUGAR
        </Title>
      </Beat>
    </Stage>
  );
};

/* ============ 3. BARCOS ============ */
export const S3: React.FC = () => {
  const {t, w, dur} = useScene();
  const tB = w('barco') - 0.3;
  const tQ = w('quitaban') - 0.2;
  const tC = w('copiaban') - 0.25;
  const tD = w('dueño') - 0.3;
  const tO = w('original') - 0.25;
  const shipX = lerp(-350, 430, pin(t, tB, 1.6));
  return (
    <Stage>
      {/* puerto: siempre de fondo en A-C */}
      <Beat t={t} a={0} b={tC} zoom={0.05}>
        <Title x={540} y={330} size={50} color={INK2} o={p(t, 0, 0.4)}>
          PUERTO DE ALEJANDRÍA
        </Title>
        <Grp x={850} y={1000} s={0.85}>
          <Pharos prog={p(t, 0, 1)} />
        </Grp>
        <Grp x={shipX} y={960} s={0.95}>
          <Ship prog={p(t, tB - 0.2, 0.6)} />
        </Grp>
        <Waves y={1010} fill="#8fa79a" />
        <Waves y={1060} speed={-2} />
        {/* guardia */}
        <Grp x={lerp(170, 300, pin(t, w('revisado'), 0.6))} y={930} s={0.9}>
          <Person kind="guard" expr="focus" armR={t > tQ ? -140 : -30} prog={p(t, w('serio') - 0.3, 0.4)} />
          <Ink d="M80,-300 L80,40" prog={p(t, w('serio') - 0.2, 0.3)} w={7} />
          <path d="M80,-300 L65,-260 L95,-260 Z" fill={INK} opacity={p(t, w('serio'), 0.2)} />
        </Grp>
        <Label x={300} y={560} text="¿LIBROS?" size={46} s={pop(t, w('revisado'))} bg={RED} />
        {/* rollos que salen del barco */}
        {[0, 1, 2].map((i) => {
          const q = pin(t, tQ + i * 0.18, 0.6);
          return q > 0 ? (
            <Grp key={i} x={lerp(shipX, 330 + i * 40, q)} y={lerp(860, 640 - i * 60, q)} s={0.7} r={q * 200}>
              <Scroll />
            </Grp>
          ) : null;
        })}
      </Beat>

      {/* D: escriba copiando a toda velocidad */}
      <Beat t={t} a={tC} b={tD} zoom={0.08}>
        <rect x={140} y={430} width={800} height={560} rx={20} fill={PAPER} stroke={INK} strokeWidth={8} />
        {Array.from({length: 9}).map((_, i) => (
          <Ink key={i} d={`M190,${490 + i * 55} L${880 - (i % 3) * 60},${490 + i * 55}`} prog={pin(t, tC + 0.1 + i * 0.12, 0.18)} w={6} color={INK2} />
        ))}
        {(() => {
          const k = Math.min(8, Math.max(0, Math.floor((t - tC - 0.1) / 0.12)));
          const local = ((t - tC - 0.1) % 0.12) / 0.12;
          const qx = lerp(190, 860, local);
          const qy = 490 + k * 55;
          return (
            <g transform={`translate(${qx} ${qy - 10}) rotate(-35)`}>
              <path d="M0,0 L-10,-30 Q30,-200 150,-260 Q60,-150 10,-25 Z" fill="#fffaf0" stroke={INK} strokeWidth={5} />
            </g>
          );
        })()}
        <Label x={540} y={360} text="COPIA EXPRÉS" size={50} s={pop(t, tC + 0.1)} bg={RED} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${60 + i * 10},${560 + i * 90} L${120 + i * 10},${560 + i * 90}`} stroke={INK} strokeWidth={6} opacity={(Math.sin(t * 30 + i) + 1) / 2} />
        ))}
      </Beat>

      {/* E: marinero confundido con la copia */}
      <Beat t={t} a={tD} b={tO}>
        <Grp x={420} y={1060} s={1.55}>
          <Person kind="sailor" expr="confused" armR={-120} />
        </Grp>
        <Grp x={600} y={640} r={-15} s={pop(t, w('copia') - 0.1)}>
          <Scroll tag="COPIA" tagColor={INK2} />
        </Grp>
        <Title x={750} y={520} size={180} color={RED} o={p(t, w('copia'), 0.3)} s={1 + 0.06 * Math.sin(t * 8)}>
          ?
        </Title>
      </Beat>

      {/* F: el original se queda */}
      <Beat t={t} a={tO} b={dur + 1}>
        <Grp x={540} y={1060} s={1}>
          <Temple prog={1} />
        </Grp>
        {(() => {
          const q = pin(t, tO + 0.4, 1.0);
          return (
            <Grp x={540} y={lerp(420, 860, q)} s={lerp(1.2, 0.4, q)} o={1 - p(t, tO + 1.3, 0.3)}>
              <Scroll tag="ORIGINAL" glow />
            </Grp>
          );
        })()}
      </Beat>
    </Stage>
  );
};

/* ============ 4. ATENAS ============ */
export const S4: React.FC = () => {
  const {t, w, dur} = useScene();
  const tA = w('Atenas') - 0.25;
  const tF = w('fortuna') - 0.3;
  const tH = w('hizo') - 0.35;
  const tO = w('originales', 1) - 0.3;
  const writers = ['ESQUILO', 'SÓFOCLES', 'EURÍPIDES'];
  const chestX = t < tO ? lerp(300, 790, pin(t, tF, 0.9)) : lerp(790, 1350, pin(t, w('perder') - 0.1, 0.8));
  const showWide = vis(t, 0, tH, 0.2) + vis(t, tO, dur + 1, 0.2);
  return (
    <Stage>
      <g opacity={Math.min(1, showWide)}>
        {/* rey a la izquierda */}
        <Grp x={260} y={1060} s={1.25}>
          <Person kind="king" expr={t > tO ? 'smile' : 'neutral'} armR={-60} prog={p(t, 0, 0.5)} />
        </Grp>
        <Label x={260} y={560} text="PTOLOMEO III" size={40} s={pop(t, w('Ptolomeo') - 0.1)} />
        {/* Atenas a la derecha */}
        <g opacity={p(t, tA, 0.4)}>
          <Grp x={790} y={1060} s={0.5}>
            <Temple prog={p(t, tA, 0.8)} label={false} />
          </Grp>
          <Label x={790} y={700} text="ATENAS" size={40} bg="#2b4a5e" />
        </g>
        {/* los rollos originales de los dramaturgos */}
        {writers.map((wr, i) => {
          const appear = pop(t, w('dramaturgos') - 0.4 + i * 0.15);
          const move = pin(t, tO + 0.1 + i * 0.1, 0.8);
          const x = lerp(790, 260, move);
          const y = lerp(380 + i * 95, 300 + i * 95, move);
          return (
            <Grp key={wr} x={x} y={y} s={0.75 * appear}>
              <Scroll />
              <text x={0} y={-36} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={34} fill={INK}>
                {wr}
              </text>
            </Grp>
          );
        })}
        {t > tO ? <Label x={260} y={180 + 0} text="ORIGINALES" size={34} bg={RED} s={pop(t, tO + 0.6)} /> : null}
        {/* cofre: garantía */}
        <Grp x={chestX} y={1090} s={0.85 * pop(t, tF - 0.1)}>
          <Chest open={t > tF + 0.9 ? 1 : 0} />
        </Grp>
        <Label x={Math.min(chestX, 900)} y={1150} text="15 TALENTOS" size={30} bg="#8a5a2b" o={p(t, tF + 0.3, 0.3) * (1 - p(t, w('perder') + 0.3, 0.4))} />
        {/* firma de la garantía */}
        <g opacity={vis(t, w('garantía') - 0.2, tH, 0.2)}>
          <rect x={380} y={760} width={320} height={190} rx={12} fill={PAPER} stroke={INK} strokeWidth={6} />
          <Ink d="M410,800 L660,800 M410,835 L620,835" prog={1} w={4} color={INK2} />
          <Ink d="M420,910 C450,860 470,930 500,890 S560,860 580,905 S640,880 670,900" prog={p(t, w('garantía') - 0.1, 0.7)} w={6} color="#1e3a8a" />
          <circle cx={650} cy={860} r={26} fill={RED} opacity={p(t, w('garantía') + 0.5, 0.2)} />
        </g>
        {t > w('perder') - 0.1 ? (
          <Title x={790} y={610} size={56} color={RED} o={p(t, w('dinero'), 0.3)} stroke="#f1e0b8">
            −15 TALENTOS
          </Title>
        ) : null}
      </g>
      {/* D: guiño del rey en primer plano */}
      <Beat t={t} a={tH} b={tO} zoom={0.12} cy={760}>
        <Grp x={540} y={1450} s={3.4}>
          <Person kind="king" expr={t > w('hizo') + 0.15 ? 'wink' : 'neutral'} />
        </Grp>
        <g transform={`translate(800 470) scale(${pop(t, w('hizo') + 0.1)})`}>
          <path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14 Z" fill="#fff2b0" stroke={INK} strokeWidth={4} />
        </g>
      </Beat>
    </Stage>
  );
};
