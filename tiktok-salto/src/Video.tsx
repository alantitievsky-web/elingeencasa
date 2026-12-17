import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneProvider, TL} from './lib/core';
import {Space} from './lib/props';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';

/** Destello + zoom rápido en cada cambio de escena. */
const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = f / fps - at;
  if (d < -0.12 || d > 0.2) return null;
  const o = interpolate(d, [-0.12, 0, 0.2], [0, 0.55, 0]);
  return <AbsoluteFill style={{backgroundColor: '#dfe6ff', opacity: o}} />;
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
      <Space />
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        {TL.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = Math.round(s.start * fps);
          return (
            <Sequence key={s.id} from={from} durationInFrames={Math.round(s.end * fps) - from} layout="none">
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
