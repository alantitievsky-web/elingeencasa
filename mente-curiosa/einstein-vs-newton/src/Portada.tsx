import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ANTON} from './lib/core';
import {CYAN, Fighter, GOLD, INK, POSES, RED, WHITE} from './lib/chars';
import {Arena, Defs, FLOOR_Y, Needle, Ropes, SpeedLines} from './lib/world';

export const Portada: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0B1437'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <Defs />
      <Arena t={0.4} />
      <SpeedLines k={0.5} cx={540} cy={800} />
      <g transform="translate(0 260)"><Ropes /></g>
      <g transform="translate(-60 120) scale(1.12)">
        <Fighter who="N" p={{...POSES.quieto, eyes: 'squint', brows: -1, mouth: 'grit', b1: 150, b2: -70, lean: 4}} t={0} x={330} y={FLOOR_Y} s={0.82} bounce={0}
          frontHand={<g><ellipse cx={0} cy={-18} rx={44} ry={48} fill={GOLD} stroke={INK} strokeWidth={7} /><g transform="translate(0 -40) rotate(-90)"><Needle s={0.9} /></g></g>} />
        <Fighter who="E" p={{...POSES.recibe, eyes: 'wide', brows: 1, mouth: 'o', lean: -20}} t={0} x={700} y={FLOOR_Y} s={0.82} flip bounce={0} />
      </g>
      {/* "¡!" de horror sobre Einstein */}
      <text x={720} y={560} fontFamily={ANTON} fontSize={150} fill={CYAN} stroke={INK} strokeWidth={14} paintOrder="stroke" transform="rotate(10 720 560)">
        !!
      </text>
      <g transform="translate(480 1420) rotate(-4)">
        <rect x={-440} y={-130} width={880} height={260} fill={INK} transform="translate(14 14)" />
        <rect x={-440} y={-130} width={880} height={260} fill={GOLD} stroke={INK} strokeWidth={10} />
        <text y={-12} textAnchor="middle" fontFamily={ANTON} fontSize={120} fill={INK}>
          ¿ESTE ES
        </text>
        <text y={108} textAnchor="middle" fontFamily={ANTON} fontSize={120} fill={RED} stroke={INK} strokeWidth={6} paintOrder="stroke">
          EL GENIO?
        </text>
      </g>
      <g transform="translate(480 300) rotate(-3)">
        <rect x={-300} y={-60} width={600} height={110} fill={RED} stroke={INK} strokeWidth={8} />
        <text y={26} textAnchor="middle" fontFamily={ANTON} fontSize={74} fill={WHITE}>
          NEWTON VS EINSTEIN
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
