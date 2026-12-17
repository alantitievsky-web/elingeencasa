import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pill, Stage, T, WHITE, YEL} from './lib/core';
import {Earth, G, Person, Space} from './lib/props';

/** Portada vertical. Todo el texto dentro de la franja central (y 240–1680),
 *  que además sobrevive al recorte 3:4 de la cuadrícula del perfil. */
export const Cover: React.FC = () => {
  const N = 18;
  return (
    <AbsoluteFill style={{backgroundColor: '#05081a'}}>
      <Space />
      <Stage>
        <circle cx={540} cy={1130} r={560} fill="url(#glowY)" opacity={0.55} />
        <G x={540} y={1130}>
          <Earth r={300} speed={0} />
          {Array.from({length: N}).map((_, i) => {
            const ang = (i - (N - 1) / 2) * 8.2;
            const h = 70 + 30 * Math.sin(i * 1.7);
            return (
              <g key={i} transform={`rotate(${ang}) translate(0 -300)`}>
                {/* estelas de movimiento */}
                <line x1={0} y1={-10} x2={0} y2={-h + 6} stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
                <g transform={`translate(0 ${-h}) scale(0.62)`}>
                  <Person color={i % 3 ? WHITE : YEL} arms={1} />
                </g>
              </g>
            );
          })}
        </G>
        <T x={540} y={330} size={104} color={WHITE}>
          ¿Y SI TODOS
        </T>
        <T x={540} y={465} size={128} color={YEL}>
          SALTÁRAMOS
        </T>
        <T x={540} y={600} size={96} color={WHITE}>
          AL MISMO TIEMPO?
        </T>
        <Pill x={540} y={1560} text="¿SE MOVERÍA LA TIERRA?" size={54} />
      </Stage>
    </AbsoluteFill>
  );
};
