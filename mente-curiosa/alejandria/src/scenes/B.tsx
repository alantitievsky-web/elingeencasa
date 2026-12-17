import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {GOLD, INK, INK2, Ink, PAPER, PAPER_D, RED, SEA, Stage, Title, lerp, p, pin, pop, rnd, useScene} from '../lib/core';
import {Embers, Fire, Grp, Person, Scroll, Ship, Stamp, Sun, Temple, Waves} from '../lib/props';
import {Beat, Label, vis} from './util';

/* ============ 5. ERATÓSTENES ============ */
export const S5: React.FC = () => {
  const {t, w, dur} = useScene();
  const tS = w('sombras') - 0.4;
  const tR = w('sorprendentemente') - 0.3;
  const t2 = w('2,000') - 0.3;
  const f = useCurrentFrame();
  return (
    <Stage>
      {/* A: presentación */}
      <Beat t={t} a={0} b={tS}>
        <Grp x={540} y={1060} s={1.5}>
          <Person kind="scribe" expr="focus" armR={-110} robe="#e9d6ad" prog={p(t, 0, 0.5)} />
        </Grp>
        <Grp x={705} y={620} r={-20} s={0.9}>
          <Scroll />
        </Grp>
        <Label x={540} y={380} text="ERATÓSTENES" size={60} s={pop(t, w('Eratóstenes') - 0.1)} />
        <Title x={540} y={470} size={34} color={INK2} weight={700} o={p(t, w('Eratóstenes') + 0.3, 0.4)}>
          BIBLIOTECARIO JEFE
        </Title>
        <g opacity={p(t, w('Tierra') - 0.1, 0.3)} transform={`translate(830 760) rotate(${t * 40})`}>
          <circle r={70} fill={SEA} stroke={INK} strokeWidth={6} />
          <path d="M-70,0 L70,0 M0,-70 Q40,0 0,70 M0,-70 Q-40,0 0,70" stroke={INK} strokeWidth={3} fill="none" />
        </g>
      </Beat>

      {/* B: sol, varas y sombras */}
      <Beat t={t} a={tS} b={tR} zoom={0.05}>
        <Grp x={540} y={330} s={0.9}>
          <Sun r={70} />
        </Grp>
        {[-1, 1].map((side, i) => {
          const x = 540 + side * 230;
          return (
            <g key={i}>
              {Array.from({length: 3}).map((_, j) => (
                <Ink key={j} d={`M${x - 40 + j * 40},470 L${x - 40 + j * 40},${side < 0 ? 900 : 820}`} prog={pin(t, tS + 0.1 + j * 0.08, 0.5)} w={3} color={GOLD} dash="18 14" />
              ))}
            </g>
          );
        })}
        {/* superficie curva de la Tierra */}
        <Ink d="M80,1000 Q540,820 1000,1000" prog={pin(t, tS, 0.6)} w={8} />
        {/* Siena: vara vertical, sin sombra */}
        <g opacity={p(t, tS + 0.3, 0.3)}>
          <path d="M310,935 L310,810" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <Title x={310} y={1060} size={34}>
            SIENA
          </Title>
          <Title x={310} y={1100} size={24} color={INK2} weight={700}>
            (HOY ASUÁN)
          </Title>
          <Title x={310} y={780} size={26} color={INK2} weight={700}>
            SIN SOMBRA
          </Title>
        </g>
        {/* Alejandría: vara inclinada con sombra */}
        <g opacity={p(t, tS + 0.5, 0.3)}>
          <g transform="translate(770 935) rotate(14)">
            <path d="M0,0 L0,-125" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <path d={`M0,0 L${-lerp(0, 46, p(t, w('ciudades') - 0.2, 0.6))},4`} stroke="#3b2414" strokeWidth={16} strokeLinecap="round" opacity={0.7} />
            <path d="M0,-125 A40,40 0 0 1 -10,-160" stroke={RED} strokeWidth={5} fill="none" opacity={p(t, w('ciudades'), 0.3)} />
          </g>
          <Title x={790} y={1060} size={34}>
            ALEJANDRÍA
          </Title>
          <Label x={860} y={720} text="7,2°" size={46} bg={RED} s={pop(t, w('ciudades') + 0.1)} />
        </g>
      </Beat>

      {/* C: la Tierra y su circunferencia */}
      <Beat t={t} a={tR} b={t2} zoom={0.06}>
        <g transform="translate(540 720)">
          <circle r={290} fill={SEA} stroke={INK} strokeWidth={8} />
          {Array.from({length: 6}).map((_, i) => {
            const ph = ((i / 6 + f / 240) % 1) * Math.PI;
            const rx = Math.abs(Math.cos(ph)) * 290;
            return <ellipse key={i} rx={rx} ry={290} fill="none" stroke={INK2} strokeWidth={3} opacity={0.6} />;
          })}
          <ellipse rx={290} ry={60} fill="none" stroke={INK2} strokeWidth={3} opacity={0.6} />
          <Ink d="M0,-330 A330,330 0 1 1 -0.1,-330" prog={pin(t, tR + 0.1, 1.2)} w={8} color={RED} dash={undefined} />
        </g>
        <Label x={540} y={300} text="ERATÓSTENES: 252,000 ESTADIOS" size={34} s={pop(t, tR + 0.3)} />
        <Label x={540} y={1110} text="REAL: ~40,000 KM" size={40} bg={RED} s={pop(t, w('real') - 0.1)} />
      </Beat>

      {/* D: hace más de 2,000 años */}
      <Beat t={t} a={t2} b={dur + 1}>
        <Title x={540} y={620} size={70} color={INK2}>
          HACE MÁS DE
        </Title>
        <Title x={540} y={830} size={230} color={RED} s={pop(t, t2 + 0.1)}>
          2,000
        </Title>
        <Title x={540} y={950} size={80}>
          AÑOS
        </Title>
        <Title x={540} y={1060} size={40} color={INK2} weight={700} o={p(t, t2 + 0.4, 0.3)}>
          (HACIA EL 240 a. C.)
        </Title>
      </Beat>
    </Stage>
  );
};

/* ============ 6. ROLLOS ============ */
export const S6: React.FC = () => {
  const {t, w, dur} = useScene();
  const tN = w('Nadie') - 0.2;
  const tE = w('exacta') - 0.1;
  const speed = t < tN ? 1 : 0.2;
  const travel = t * 1.4 * speed + (t >= tN ? tN * 1.12 : 0);
  // estantes en perspectiva: túnel infinito
  const VX = 540;
  const VY = 640;
  const layers = Array.from({length: 9}).map((_, i) => {
    const z = ((i + travel) % 9) / 9; // 0 lejos .. 1 cerca
    return z;
  });
  const count = Math.floor(interpolate(t, [0.2, tN], [0, 700000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x}));
  const scramble = t >= tN && t < tE;
  const shown = t >= tE ? '???' : scramble ? String(Math.floor(rnd(Math.floor(t * 20)) * 900000 + 10000)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : count.toLocaleString('en-US');
  return (
    <Stage>
      <rect x={0} y={0} width={1080} height={1920} fill="#2a180b" opacity={0.15} />
      {layers
        .sort((a, b) => a - b)
        .map((z, i) => {
          const s = 0.12 + z * z * 2.2;
          const o = Math.min(1, z * 3) * (1 - Math.max(0, z - 0.85) / 0.15);
          return (
            <g key={i} transform={`translate(${VX} ${VY}) scale(${s})`} opacity={o}>
              {[-1, 1].map((side) => (
                <g key={side}>
                  <rect x={side < 0 ? -560 : 300} y={-360} width={260} height={720} fill="#7a4f27" stroke={INK} strokeWidth={8} />
                  {Array.from({length: 5}).map((_, r) =>
                    Array.from({length: 3}).map((__, c) => (
                      <circle
                        key={`${r}${c}`}
                        cx={(side < 0 ? -560 : 300) + 50 + c * 80}
                        cy={-300 + r * 140}
                        r={30}
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth={6}
                      />
                    )),
                  )}
                </g>
              ))}
            </g>
          );
        })}
      <g opacity={p(t, 0.1, 0.3)}>
        <rect x={190} y={360} width={700} height={250} rx={24} fill={INK} opacity={0.88} />
        <text x={540} y={530} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={t >= tE ? 150 : 110} fill={t >= tE ? '#ff4b2b' : '#ffc21a'}>
          {shown}
        </text>
        <text x={540} y={590} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#f1e0b8" letterSpacing={6}>
          ROLLOS
        </text>
      </g>
      {['¿40,000?', '¿400,000?', '¿700,000?'].map((g, i) => (
        <Label key={g} x={250 + i * 290} y={760 + (i % 2) * 70} text={g} size={34} bg={RED} s={pop(t, tN + 0.1 + i * 0.15)} r={(i - 1) * 5} />
      ))}
      <Label x={540} y={1010} text="NADIE LO SABE" size={46} s={pop(t, tE)} />
      {t > dur ? null : null}
    </Stage>
  );
};

/* ============ 7. CÉSAR ============ */
export const S7: React.FC = () => {
  const {t, w, dur} = useScene();
  const t48 = w('48') - 0.3;
  const tQ = w('quemó') - 0.2;
  const tF = w('fuego') - 0.2;
  const tP = w('Pero') - 0.25;
  const night = p(t, 0.2, 0.8) * 0.5 * (1 - p(t, tP, 0.6) * 0.6);
  return (
    <Stage>
      <rect x={0} y={0} width={1080} height={1920} fill="#0b1530" opacity={night} />
      {/* A: ¿Entonces qué pasó? */}
      <Beat t={t} a={0} b={t48}>
        <g transform={`translate(540 700) rotate(${Math.sin(t * 5) * 8})`}>
          <Title x={0} y={0} size={420} color={RED} s={pop(t, 0.05)} stroke={INK}>
            ?
          </Title>
        </g>
      </Beat>
      {/* B: 48 a. C. — Julio César */}
      <Beat t={t} a={t48} b={tQ + 0.4}>
        <Title x={540} y={560} size={200} color="#ffc21a" stroke={INK} s={pop(t, t48)}>
          48 a. C.
        </Title>
        <g transform="translate(540 980) scale(1.3)" opacity={p(t, w('Julio') - 0.2, 0.3)}>
          <Person kind="citizen" robe="#b0231a" expr="focus" />
          {/* corona de laurel */}
          <path d="M-48,-250 Q0,-300 48,-250" stroke="#4f7a2a" strokeWidth={12} fill="none" strokeDasharray="6 8" />
        </g>
        <Label x={540} y={720} text="JULIO CÉSAR" size={48} s={pop(t, w('Julio'))} />
      </Beat>
      {/* C-D: barcos en llamas y fuego a los almacenes */}
      <Beat t={t} a={tQ + 0.2} b={tP} zoom={0.05} cy={900}>
        {[0, 1].map((i) => (
          <Grp key={i} x={170 + i * 330} y={980 + i * 25} s={0.62}>
            <Ship sail="#d9b06a" />
            <g transform="translate(0 -150)">
              <Fire seed={i * 5} intensity={p(t, tQ + 0.3 + i * 0.25, 0.5) * 1.6} />
            </g>
          </Grp>
        ))}
        <Waves y={1030} fill="#3e5560" color="#1a120a" />
        {/* almacenes del puerto */}
        <g transform="translate(830 960)">
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${(i - 0.5) * 200} ${i * 10})`}>
              <rect x={-90} y={-170} width={180} height={170} fill="#9b6a35" stroke={INK} strokeWidth={7} />
              <path d="M-105,-170 L0,-240 L105,-170 Z" fill="#7a4f27" stroke={INK} strokeWidth={7} />
              <circle cx={-30} cy={-70} r={22} fill={PAPER} stroke={INK} strokeWidth={4} />
              <circle cx={30} cy={-70} r={22} fill={PAPER} stroke={INK} strokeWidth={4} />
              <g transform="translate(0 -60)">
                <Fire seed={11 + i} intensity={p(t, tF + 0.4 + i * 0.3, 0.6) * 1.4} />
              </g>
            </g>
          ))}
          <Label x={0} y={-330} text="ALMACENES" size={34} s={pop(t, tF + 0.2)} />
        </g>
        <Grp x={540} y={1000}>
          <Embers n={60} w={1000} h={800} seed="c" />
        </Grp>
        <Label x={540} y={360} text="MILES DE ROLLOS" size={50} bg={RED} s={pop(t, w('miles') - 0.1)} />
      </Beat>
      {/* E: la biblioteca siguió en pie */}
      <Beat t={t} a={tP} b={dur + 1} zoom={0.05}>
        <circle cx={540} cy={760} r={420} fill={GOLD} opacity={0.18} />
        <Grp x={540} y={1060} s={1.15}>
          <Temple prog={1} />
        </Grp>
        <g opacity={0.45}>
          <path d={`M150,520 Q120,${420 - t * 20} 180,${300 - t * 30}`} stroke="#555" strokeWidth={40} fill="none" strokeLinecap="round" opacity={0.4} />
        </g>
        <Label x={540} y={330} text="SIGUIÓ EN PIE" size={64} bg="#2f5d2a" s={pop(t, w('siguió') - 0.1)} />
      </Beat>
    </Stage>
  );
};

/* ============ 8. DECLIVE ============ */
export const S8: React.FC = () => {
  const {t, w} = useScene();
  const items = [
    {k: 'sabios', year: '145 a. C.', txt: 'Expulsan a los sabios'},
    {k: 'dinero', year: 'ÉPOCA ROMANA', txt: 'Cada vez menos fondos'},
    {k: 'guerras', year: '272 d. C.', txt: 'Arrasan el barrio del palacio'},
    {k: 'Serapeo', year: '391 d. C.', txt: 'Destruyen el Serapeo'},
  ];
  const reached = items.filter((it) => t >= w(it.k) - 0.3).length;
  const dim = interpolate(reached, [0, 4], [0, 1]) * 0.9 + p(t, w('hermana'), 0.6) * 0.1;
  const tl = (i: number) => 650 + i * 122;
  return (
    <Stage>
      <Grp x={540} y={560} s={0.66}>
        <Temple prog={1} dim={dim} />
      </Grp>
      {/* reloj de arena: lento */}
      <g transform={`translate(910 330) rotate(${Math.min(180, p(t, w('lento') - 0.2, 0.8) * 180)})`} opacity={p(t, 0, 0.3)}>
        <path d="M-50,-80 L50,-80 L5,0 L50,80 L-50,80 L-5,0 Z" fill={PAPER} stroke={INK} strokeWidth={7} />
        <path d="M-30,-65 L30,-65 L4,-10 L-4,-10 Z" fill={GOLD} />
      </g>
      <Label x={830} y={480} text="LENTO" size={40} bg={RED} s={pop(t, w('lento'))} />
      {/* polvo cayendo */}
      {Array.from({length: 30}).map((_, i) => {
        const y = ((t * 60 + rnd('pd' + i) * 400) % 400) + 160;
        return <circle key={i} cx={230 + rnd('px' + i) * 620} cy={y} r={3} fill="#6b5a45" opacity={dim * 0.7} />;
      })}
      {/* línea de tiempo vertical */}
      <Ink d={`M150,${tl(0) - 40} L150,${tl(3) + 20}`} prog={p(t, 0.2, 0.8)} w={8} />
      {items.map((it, i) => {
        const a = w(it.k) - 0.35;
        const o = p(t, a, 0.3);
        return (
          <g key={it.k} opacity={o} transform={`translate(${lerp(-40, 0, o)} 0)`}>
            <circle cx={150} cy={tl(i)} r={22} fill={RED} stroke={INK} strokeWidth={6} />
            <text x={200} y={tl(i) - 8} fontFamily="Cinzel" fontWeight={900} fontSize={48} fill={RED}>
              {it.year}
            </text>
            <text x={200} y={tl(i) + 44} fontFamily="Montserrat" fontWeight={800} fontSize={40} fill={INK}>
              {it.txt}
            </text>
          </g>
        );
      })}
    </Stage>
  );
};
