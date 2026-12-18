import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pill, Stage, T, WHITE, YEL, rnd} from './lib/core';
import {G, Person, Space} from './lib/props';
import {FullMoon, Hills, LunaDefs} from './lib/luna';

/** Portada: la Luna deshaciéndose en polvo. Texto en la franja central (y 240–1680). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#05081a'}}>
    <Space />
    <Stage>
      <LunaDefs />
      <defs>
        <linearGradient id="fadeR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity={1} />
          <stop offset="45%" stopColor="#fff" stopOpacity={1} />
          <stop offset="85%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="moonMask">
          <rect x={-300} y={-300} width={600} height={600} fill="url(#fadeR)" gradientUnits="userSpaceOnUse" />
        </mask>
      </defs>
      <G x={540} y={1010}>
        <circle r={480} fill="url(#moonGlow)" opacity={0.8} />
        <g mask="url(#moonMask)">
          <FullMoon r={270} glow={0} />
        </g>
        {Array.from({length: 110}).map((_, i) => {
          const a = (rnd('a' + i) - 0.5) * Math.PI * 0.9;
          const d = 120 + rnd('d' + i) * 330;
          return (
            <circle key={i} cx={Math.cos(a) * d + 40} cy={Math.sin(a) * d} r={3 + rnd('s' + i) * 8} fill="#eef2fa" opacity={0.25 + 0.6 * (1 - (d - 120) / 330)} />
          );
        })}
      </G>
      <Hills y={1600} light={0.6} />
      <G x={290} y={1665} s={1.3}>
        <Person color={WHITE} arms={0.15} />
      </G>
      <T x={540} y={330} size={100} color={WHITE}>
        ¿Y SI LA LUNA
      </T>
      <T x={540} y={465} size={112} color={YEL}>
        DESAPARECIERA
      </T>
      <T x={540} y={590} size={96} color={WHITE}>
        ESTA NOCHE?
      </T>
      <Pill x={540} y={1470} text="LA TIERRA CAMBIARÍA PARA SIEMPRE" size={40} bg={WHITE} />
    </Stage>
  </AbsoluteFill>
);
