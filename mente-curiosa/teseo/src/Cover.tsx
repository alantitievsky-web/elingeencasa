import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, T, WHITE, YEL} from './lib/core';
import {G, Space} from './lib/props';
import {Body, Cells, Ship, TeseoDefs, Waves} from './lib/teseo';

/** Portada: «¿Sigues siendo TÚ? 🚢». Texto dentro de y 240–1680 y lejos del borde derecho. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#05081a'}}>
    <Space />
    <Stage>
      <TeseoDefs />
      <circle cx={520} cy={1050} r={560} fill="url(#goldGlow)" opacity={0.7} />
      <G x={520} y={1330} s={0.82}>
        <Ship newK={(i) => (i < 6 ? 1 : 0)} sail={0} mast={false} />
      </G>
      <G x={520} y={1045} s={0.64}>
        <Body glow={1.2} />
        <Cells t={1.37} rate={1} />
      </G>
      <Waves y={1520} t={0.4} />
      <T x={490} y={330} size={90} color={WHITE}>
        ¿SIGUES SIENDO
      </T>
      <text x={490} y={505} textAnchor="middle" fontFamily="Montserrat, 'Noto Color Emoji'" fontWeight={900} fontSize={170} fill={YEL} stroke="#070b22" strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">
        TÚ? 🚢
      </text>
    </Stage>
  </AbsoluteFill>
);
