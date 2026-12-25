import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneProvider, TL, p} from './lib/core';
import {Defs, Scoreboard} from './lib/world';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';

const sc = (id: number) => TL.scenes.find((s) => s.id === id)!;
const wordT = (scene: number, txt: string) => {
  const w = TL.words.find((x) => x.scene === scene && x.d.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '') === txt);
  return w ? w.s : sc(scene).start;
};
/** Marcador: R1 Newton, R2 Einstein (1-1), R3 anulado. */
const T_N1 = sc(4).end - 0.4;
const T_E1 = wordT(6, 'relatividad');
const T_N2 = wordT(7, 'comite') + 0.4;
const T_ANUL = wordT(7, 'bigote');
const Board: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const round = t < sc(4).start ? '—' : t < sc(5).start ? '1' : t < sc(7).start ? '2' : t < sc(8).start ? '3' : 'FINAL';
  const n = (t >= T_N1 ? 1 : 0) + (t >= T_N2 && t < T_ANUL ? 1 : 0);
  const e = t >= T_E1 ? 1 : 0;
  const fl = (a: number) => (t >= a && t < a + 0.6 ? 1 - p(t, a, 0.6) : 0);
  const isFirstOrLast = t < 0.1 || t > TL.total - 0.1;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <Defs />
      <Scoreboard round={isFirstOrLast ? '—' : round} n={isFirstOrLast ? 0 : n} e={isFirstOrLast ? 0 : e} flashN={fl(T_N1) + fl(T_N2)} flashE={fl(T_E1)} note={t >= T_ANUL && t < sc(8).start ? 'ROUND ANULADO' : undefined} />
    </svg>
  );
};

const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const d = f / 30 - at;
  if (d < -0.1 || d > 0.16) return null;
  return <AbsoluteFill style={{backgroundColor: '#fff6d0', opacity: interpolate(d, [-0.1, 0, 0.16], [0, 0.5, 0])}} />;
};

export const Video: React.FC<{audio?: boolean}> = ({audio = true}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1437'}}>
      {TL.scenes.map((s) => {
        const Comp = SCENES[s.id];
        const from = Math.round(s.start * fps);
        const last = s.id === TL.scenes[TL.scenes.length - 1].id;
        return (
          <Sequence key={s.id} from={from} durationInFrames={last ? Math.ceil(TL.total * fps) + 30 - from : Math.round(s.end * fps) - from} layout="none">
            <SceneProvider scene={s}>
              <Comp />
            </SceneProvider>
          </Sequence>
        );
      })}
      {TL.scenes.slice(1).map((s) => (
        <Flash key={s.id} at={s.start} />
      ))}
      <AbsoluteFill style={{top: 1300, height: 620, background: 'linear-gradient(180deg, rgba(11,20,55,0.92) 0%, rgba(11,20,55,0.97) 40%, #0B1437 100%)'}} />
      <Board />
      <Subtitles />
      {audio ? <Audio src={staticFile('mix.wav')} /> : null}
    </AbsoluteFill>
  );
};
