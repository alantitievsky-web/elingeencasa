import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, GREEN, RED, WHITE, YEL} from './lib/core';
import {Neon, Particles, Pocket, RDefs} from './lib/ruleta';

/** Portada: mitad roja, mitad negra, cero verde al centro. Texto dentro de y 240–1600 y lejos del borde derecho. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#03040a'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <RDefs />
      <rect x={0} y={0} width={540} height={1920} fill="url(#redG)" />
      <rect x={540} y={0} width={540} height={1920} fill="url(#blackG)" />
      <line x1={540} y1={0} x2={540} y2={1920} stroke={YEL} strokeWidth={10} filter="url(#neon)" />
      <Particles t={3.3} n={60} />
      <circle cx={540} cy={1010} r={380} fill={GREEN} opacity={0.35} filter="url(#blurM)" />
      <Pocket x={540} y={1010} n={0} s={3.3} glow={1} />
      <text x={540} y={1505} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={WHITE} opacity={0.85} letterSpacing={4}>
        ROJO 18 · NEGRO 18 · CERO 1
      </text>
      <Neon x={540} y={350} size={104} color={YEL}>ELIJAS LO QUE</Neon>
      <Neon x={540} y={480} size={104} color={YEL}>ELIJAS,</Neon>
      <Neon x={540} y={660} size={170} color={RED} spacing={4}>PIERDES</Neon>
    </svg>
  </AbsoluteFill>
);
