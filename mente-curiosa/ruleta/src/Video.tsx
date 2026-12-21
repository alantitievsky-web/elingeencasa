import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneProvider, TL} from './lib/core';
import {Particles} from './lib/ruleta';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';

/** Destello + zoom rápido en cada cambio de escena. */
const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = f / fps - at;
  if (d < -0.12 || d > 0.2) return null;
  const o = interpolate(d, [-0.12, 0, 0.2], [0, 0.55, 0]);
  return <AbsoluteFill style={{backgroundColor: '#fff3c4', opacity: o}} />;
};

const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #142257 0%, #0a1030 45%, #03040a 100%)'}} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Particles t={f / 30} />
      </svg>
    </AbsoluteFill>
  );
};

const useCamera = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let bump = 0;
  for (const w of TL.words) {
    if (!w.hl) continue;
    const d = t - w.s;
    if (d >= 0 && d < 0.5) bump = Math.max(bump, Math.exp(-d * 8) * 0.02);
  }
  for (const s of TL.scenes.slice(1)) {
    const d = t - s.start;
    if (d >= 0 && d < 0.35) bump = Math.max(bump, (1 - d / 0.35) * 0.08);
  }
  return 1 + bump;
};

export const Video: React.FC = () => {
  const {fps} = useVideoConfig();
  const cam = useCamera();
  return (
    <AbsoluteFill style={{backgroundColor: '#05081a'}}>
      <Bg />
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        {TL.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = Math.round(s.start * fps);
          return (
            <Sequence key={s.id} from={from} durationInFrames={s.id === TL.scenes[TL.scenes.length - 1].id ? Math.ceil(TL.total * fps) + 30 - from : Math.round(s.end * fps) - from} layout="none">
              <SceneProvider scene={s}>
                <Comp />
              </SceneProvider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {TL.scenes.slice(1).map((s) => (
        <Flash key={s.id} at={s.start} />
      ))}
      <Subtitles />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
