import React from 'react';
import {useCurrentFrame} from 'remotion';
import {GOLD, INK, INK2, Ink, PAPER, PAPER_D, RED, Stage, Title, lerp, p, pin, pop, rnd, useScene} from '../lib/core';
import {Fire, Grp, Logo, Phone, Scroll, Stamp, Temple} from '../lib/props';
import {Beat, Label, vis} from './util';

/* ============ 9. LA LEYENDA DEL 642 ============ */
export const S9: React.FC = () => {
  const {t, w} = useScene();
  const tA = w('Apareció') - 0.3;
  const tM = w('mito');
  const reveal = p(t, 0.3, 1.6);
  return (
    <Stage>
      <g transform={`translate(540 640) rotate(-2) scale(${0.9 + 0.1 * pop(t, 0)})`}>
        <rect x={-400} y={-330} width={800} height={600} rx={14} fill={PAPER} stroke={INK} strokeWidth={8} />
        <rect x={-370} y={-300} width={740} height={540} rx={8} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="22 10" />
        <text y={-210} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={54} fill={INK}>
          LA LEYENDA
        </text>
        <text y={-120} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={80} fill={RED}>
          642 d. C.
        </text>
        <clipPath id="rev">
          <rect x={-360} y={-80} width={720 * reveal} height={260} />
        </clipPath>
        <g clipPath="url(#rev)">
          <text y={-10} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={INK}>
            «Los árabes quemaron
          </text>
          <text y={70} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={INK}>
            la biblioteca»
          </text>
        </g>
        {/* tachado */}
        <Ink d="M-330,-40 L330,90" prog={p(t, tM - 0.25, 0.25)} w={16} color={RED} />
        <Ink d="M-330,90 L330,-40" prog={p(t, tM - 0.1, 0.25)} w={16} color={RED} />
      </g>
      {/* línea 642 -> ~1200 */}
      <g opacity={p(t, tA, 0.3)}>
        <Ink d="M170,1040 L900,1040" prog={p(t, tA, 0.9)} w={8} />
        <path d="M900,1040 L870,1020 L870,1060 Z" fill={INK} opacity={p(t, tA + 0.8, 0.2)} />
        <circle cx={170} cy={1040} r={16} fill={RED} />
        <text x={170} y={1010} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={34} fill={INK}>
          642
        </text>
        <circle cx={880} cy={1040} r={16} fill={RED} opacity={p(t, tA + 0.8, 0.2)} />
        <text x={850} y={1010} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={34} fill={INK} opacity={p(t, tA + 0.8, 0.2)}>
          ~1200
        </text>
        <Label x={520} y={1000} text="+550 AÑOS" size={38} bg={RED} s={pop(t, w('500'))} />
      </g>
      <Grp x={540} y={640} r={-14}>
        <Stamp text="MITO" prog={p(t, tM, 0.22)} size={190} />
      </Grp>
    </Stage>
  );
};

/* ============ 10. CIERRE ============ */
export const S10: React.FC = () => {
  const {t, w, dur} = useScene();
  const f = useCurrentFrame();
  const tM = w('Murió') - 0.3;
  const tE = w('eso') - 0.3;
  const tPa = w('pasar');
  // rollo que cae del estante
  const fall = pin(t, tM + 0.5, 0.7);
  const bounce = t > tM + 1.2 ? Math.abs(Math.sin((t - tM - 1.2) * 9)) * 30 * Math.max(0, 1 - (t - tM - 1.2) * 2) : 0;
  const phoneOn = t < tPa ? 1 : t < tPa + 0.5 ? 0.5 : 0;
  const darkEnd = p(t, tPa + 0.4, 0.8) * 0.75;
  return (
    <Stage>
      {/* A: no murió en un incendio */}
      <Beat t={t} a={0} b={tM}>
        <Grp x={540} y={1000} s={0.9}>
          <Temple prog={1} dim={0.6} />
        </Grp>
        <g transform="translate(840 400)" opacity={p(t, w('incendio') - 0.3, 0.3)}>
          <g transform="scale(0.7)">
            <Fire seed={3} />
          </g>
          <Ink d="M-110,-180 L110,40 M110,-180 L-110,40" prog={p(t, w('incendio'), 0.3)} w={16} color={RED} />
        </g>
      </Beat>
      {/* B: el último rollo cae */}
      <Beat t={t} a={tM} b={tE} zoom={0.1} cy={800}>
        <rect x={160} y={520} width={760} height={24} fill="#7a4f27" stroke={INK} strokeWidth={6} />
        <rect x={160} y={300} width={760} height={24} fill="#7a4f27" stroke={INK} strokeWidth={6} opacity={0.8} />
        <Grp x={lerp(600, 520, fall)} y={lerp(490, 1010, fall) - bounce} r={fall * 160 + (t - tM) * 20}>
          <Scroll />
        </Grp>
        {/* polvo del golpe */}
        {t > tM + 1.2
          ? Array.from({length: 12}).map((_, i) => {
              const k = Math.min(1, (t - tM - 1.2) / 0.8);
              return (
                <circle key={i} cx={520 + (rnd('pf' + i) - 0.5) * 300 * k} cy={1030 - rnd('pg' + i) * 80 * k} r={14 * (1 - k) + 4} fill="#8a7a64" opacity={0.6 * (1 - k)} />
              );
            })
          : null}
        <Ink d="M120,1040 L960,1040" prog={1} w={7} />
        <Label x={540} y={760} text="OLVIDO" size={56} bg={INK2} s={pop(t, w('cuidarla'))} />
      </Beat>
      {/* C: ...nos puede volver a pasar */}
      <Beat t={t} a={tE} b={dur + 1} zoom={0.06} cy={760}>
        <Grp x={540} y={720} s={pop(t, tE, 0.5) * 0.95}>
          <Phone on={phoneOn} />
        </Grp>
        <g transform="translate(880 900)" opacity={p(t, tE + 0.3, 0.3)}>
          <rect x={-70} y={-250} width={140} height={250} rx={10} fill="#2b2622" stroke={INK} strokeWidth={6} />
          {Array.from({length: 5}).map((_, i) => (
            <g key={i}>
              <rect x={-55} y={-235 + i * 48} width={110} height={36} rx={4} fill="#3d3631" />
              <circle cx={35} cy={-217 + i * 48} r={7} fill={t < tPa && (f + i * 7) % 14 < 9 ? '#5cff7a' : '#222'} />
            </g>
          ))}
        </g>
        <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={darkEnd} />
      </Beat>
    </Stage>
  );
};

/* ============ 11. CTA ============ */
export const S11: React.FC = () => {
  const {t} = useScene();
  const pulse = 1 + 0.05 * Math.sin(t * 7);
  return (
    <Stage>
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.75 * (1 - p(t, 0, 0.6))} />
      <Grp x={540} y={560} s={1.1}>
        <Logo prog={p(t, 0.05, 1.4, (x) => x)} />
      </Grp>
      <Title x={540} y={880} size={96} s={pop(t, 0.5)}>
        MENTE
      </Title>
      <Title x={540} y={985} size={96} color={RED} s={pop(t, 0.7)}>
        CURIOSA
      </Title>
      <g transform={`translate(540 1080) scale(${pop(t, 1.1) * pulse})`}>
        <rect x={-170} y={-40} width={340} height={80} rx={40} fill={RED} stroke={INK} strokeWidth={5} />
        <text y={16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={42} fill="#fff6e0">
          + SEGUIR
        </text>
      </g>
    </Stage>
  );
};
