import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, INK, SceneProvider, TL, W, rnd} from './lib/core';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';


/** Mancha de tinta que tapa el corte entre escenas. */
const InkWipe: React.FC<{at: number; seed: number}> = ({at, seed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps - at;
  if (t < -0.3 || t > 0.3) return null;
  const grow = interpolate(t, [-0.3, 0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fade = interpolate(t, [0, 0.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const n = 22;
  const cx = seed % 2 ? 260 : 820;
  const cy = 560 + (seed % 3) * 220;
  const pts = Array.from({length: n}).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = (0.75 + rnd(`w${seed}${i}`) * 0.5) * 2300 * grow;
    return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <polygon points={pts.join(' ')} fill={INK} opacity={fade * 0.92} />
      {Array.from({length: 14}).map((_, i) => (
        <circle
          key={i}
          cx={cx + (rnd(`s${seed}${i}`) - 0.5) * 1400 * grow}
          cy={cy + (rnd(`t${seed}${i}`) - 0.5) * 1800 * grow}
          r={20 + rnd(`u${seed}${i}`) * 50}
          fill={INK}
          opacity={fade}
        />
      ))}
    </svg>
  );
};

/** Polvo flotando delante de todo. */
const Dust: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: 40}).map((_, i) => {
        const x = (rnd('dx' + i) * W + f * (0.3 + rnd('dv' + i)) + Math.sin(f * 0.02 + i) * 30) % W;
        const y = (rnd('dy' + i) * H - f * (0.2 + rnd('dw' + i) * 0.6) + H * 4) % H;
        return <circle key={i} cx={x} cy={y} r={1.5 + rnd('dr' + i) * 3} fill="#fff4d0" opacity={0.25 + rnd('do' + i) * 0.35} />;
      })}
    </svg>
  );
};

/** Pequeño empujón de cámara en cada palabra clave. */
const useCamera = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let bump = 0;
  for (const w of TL.words) {
    if (!w.hl) continue;
    const d = t - w.s;
    if (d >= 0 && d < 0.6) bump = Math.max(bump, Math.exp(-d * 7) * 0.025);
  }
  return 1 + bump;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cam = useCamera();
  const drift = Math.sin(frame / 160) * 30;
  return (
    <AbsoluteFill style={{backgroundColor: '#1b0f06'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        <Img
          src={staticFile('parchment.jpg')}
          style={{position: 'absolute', width: 1240, height: 2200, left: -80 + drift, top: -140 + drift * 0.6}}
        />
        {TL.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = Math.round(s.start * fps);
          const dur = Math.round(s.end * fps) - from;
          return (
            <Sequence key={s.id} from={from} durationInFrames={dur} layout="none">
              <SceneProvider scene={s}>
                <Comp />
              </SceneProvider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Dust />
      {TL.scenes.slice(1).map((s, i) => (
        <InkWipe key={s.id} at={s.start} seed={i} />
      ))}
      <Subtitles />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
