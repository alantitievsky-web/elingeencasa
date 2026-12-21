import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import tlB from './timeline_b.json';
import tlC from './timeline_c.json';
import {GREEN, RED, TL, WHITE, YEL, clean, lerp, p, pop} from './lib/core';
import {Coin, House, Neon, Particles, Pocket, RDefs} from './lib/ruleta';
import {Split, heart} from './scenes';
import {Video} from './Video';

type HTL = {fps: number; total: number; words: {d: string; s: number; e: number}[]};
const finder = (tl: HTL) => (txt: string, n = 0, edge: 's' | 'e' = 's') => {
  const m = tl.words.filter((x) => clean(x.d) === clean(txt));
  return m[Math.min(n, m.length - 1)][edge];
};
export const HOOK_LEN = {b: tlB.total + 0.15, c: tlC.total + 0.2};
const firstMain = (txt: string) => TL.words.find((x) => clean(x.d) === clean(txt))!.s;
/** Dónde retoma el video principal después de cada gancho. */
export const RESUME = {b: () => firstMain('tres') - 0.12, c: () => 0};

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <RDefs />
    {children}
  </svg>
);

/* B · «Te voy a ganar en cinco segundos. Elige: rojo o negro.» */
const HookB: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = finder(tlB as HTL);
  const tEl = w('elige');
  const hb = heart(t, 96);
  const splitK = p(t, tEl - 0.1, 0.3);
  return (
    <Svg>
      <rect x={0} y={0} width={540} height={1920} fill="url(#redG)" opacity={0.3} />
      <rect x={540} y={0} width={540} height={1920} fill="url(#blackG)" opacity={0.3} />
      <g opacity={splitK}>
        <Split t={t} hitR={w('rojo')} hitN={w('negro')} />
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.55 * (1 - splitK)} />
      <g opacity={1 - splitK} transform={`translate(540 1000) scale(${lerp(1, 0.55, splitK) * (1 + 0.03 * hb)}) translate(-540 -1000)`}>
        <circle cx={540} cy={1000} r={300} fill="#05060d" opacity={0.85} />
        <circle cx={540} cy={1000} r={300} fill="none" stroke={RED} strokeWidth={18} filter="url(#neon)" strokeDasharray={`${1885 * Math.max(0, 1 - t / (tEl + 0.3))} 1900`} transform="rotate(-90 540 1000)" />
        <Neon x={540} y={1100} size={300} color={WHITE}>
          {t < w('en') ? 5 : 4}
        </Neon>
      </g>
      {t < tEl ? (
        <g>
          <Neon x={540} y={330} size={96} color={WHITE} s={lerp(1.4, 1, pop(t, 0, 0.3))}>
            TE VOY A
          </Neon>
          <Neon x={540} y={470} size={150} color={YEL} o={p(t, w('ganar') - 0.05, 0.1)} s={lerp(1.5, 1, pop(t, w('ganar'), 0.3))}>
            GANAR
          </Neon>
          <Neon x={540} y={1490} size={96} color={WHITE} o={p(t, w('en') - 0.05, 0.1)}>
            EN 5 SEGUNDOS
          </Neon>
        </g>
      ) : null}
    </Svg>
  );
};

/* C · «Este número verde le da de comer a todo un casino.» */
const HookC: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = finder(tlC as HTL);
  const tCom = w('comer');
  const tCas = w('casino');
  const zoomOut = p(t, tCom - 0.2, 0.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <Svg>
      <Particles t={t} n={30} color={GREEN} />
      <g opacity={zoomOut}>
        <House x={540} y={1340} s={lerp(2.6, 1.45, zoomOut)} t={t} lights={p(t, tCas, 0.3)} />
      </g>
      {Array.from({length: 14}, (_, i) => {
        const k = (t - tCom + i * 0.07) % 0.9;
        if (t < tCom - 0.1) return null;
        const u = k / 0.9;
        return <Coin key={i} x={lerp(540, 540 + (i % 2 ? 1 : -1) * 60, u)} y={lerp(720, 1180, u)} r={28} rot={t * 5 + i} o={Math.sin(u * Math.PI)} />;
      })}
      <g transform={`translate(540 ${lerp(760, 640, zoomOut)}) scale(${lerp(lerp(3.6, 2.8, p(t, 0, 0.8)), 1.6, zoomOut) * (1 + 0.03 * pulse)}) translate(-540 -760)`}>
        <circle cx={540} cy={760} r={110} fill={GREEN} opacity={0.4} filter="url(#blurM)" />
        <Pocket x={540} y={760} n={0} glow={0.7 + 0.3 * pulse} />
      </g>
      <Neon x={540} y={330} size={92} color={WHITE} s={lerp(1.4, 1, pop(t, 0, 0.3))}>
        ESTE NÚMERO
      </Neon>
      <Neon x={540} y={455} size={120} color={GREEN} o={p(t, w('verde') - 0.05, 0.1)} s={lerp(1.5, 1, pop(t, w('verde'), 0.3))}>
        VERDE
      </Neon>
      {t > w('le') - 0.05 ? (
        <g>
          <Neon x={540} y={1470} size={78} color={WHITE}>
            LE DA DE COMER A
          </Neon>
          <Neon x={540} y={1590} size={92} color={YEL} o={p(t, w('todo') - 0.05, 0.1)}>
            TODO UN CASINO
          </Neon>
        </g>
      ) : null}
    </Svg>
  );
};

/** Clip de prueba de 5 s: gancho propio y luego el video principal (desde donde corresponde). */
export const Gancho: React.FC<{v: 'b' | 'c'}> = ({v}) => {
  const len = Math.round(HOOK_LEN[v] * 30);
  const from = Math.round(RESUME[v]() * 30);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #142257 0%, #0a1030 45%, #03040a 100%)'}}>
      <Sequence durationInFrames={len} layout="none">
        {v === 'b' ? <HookB /> : <HookC />}
        <Audio src={staticFile(`hook_${v}.wav`)} />
      </Sequence>
      <Sequence from={len} layout="none">
        <Sequence from={-from} layout="none">
          <Video />
        </Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
