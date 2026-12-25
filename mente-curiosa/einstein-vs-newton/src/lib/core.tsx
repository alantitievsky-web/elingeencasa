import React, {createContext, useContext} from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from '../timeline.json';
import mouth from '../mouth.json';

export const W = 1080;
export const H = 1920;
export const ANTON = 'Anton';
export const FONT = 'Montserrat';

export type Who = 'P' | 'C';
export type Word = {d: string; hl: boolean; s: number; e: number; scene: number; chunk: string; who: Who};
export type Line = {k: string; who: Who; s: number; e: number; scene: number};
export type SceneInfo = {id: number; start: number; voiceStart: number; voiceEnd: number; end: number};
export const TL = timeline as unknown as {fps: number; total: number; scenes: SceneInfo[]; words: Word[]; lines: Line[]; silences: [number, number][]};
const MOUTH = mouth as unknown as Record<Who, number[]>;

export const clean = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** Apertura de boca (0–1) del personaje en el tiempo global t. */
export const talkAt = (who: Who, t: number) => {
  const arr = MOUTH[who] || [];
  const f = t * 30;
  const i = Math.floor(f);
  const a = arr[i] ?? 0;
  const b = arr[i + 1] ?? 0;
  const v = a + (b - a) * (f - i);
  return Math.min(1, Math.max(0, (v - 0.08) * 1.4));
};
export const speakingAt = (t: number): Who | null => {
  const l = TL.lines.find((x) => t >= x.s - 0.03 && t <= x.e + 0.03);
  return l ? l.who : null;
};

const Ctx = createContext<SceneInfo | null>(null);
export const SceneProvider: React.FC<{scene: SceneInfo; children: React.ReactNode}> = ({scene, children}) => (
  <Ctx.Provider value={scene}>{children}</Ctx.Provider>
);

/** Tiempos relativos a la escena: w(palabra, n, borde), ln(i) = i-ésimo trozo de la escena. */
export const useScene = () => {
  const scene = useContext(Ctx)!;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const gt = t + scene.start;
  const dur = scene.end - scene.start;
  const words = TL.words.filter((x) => x.scene === scene.id);
  const lines = TL.lines.filter((x) => x.scene === scene.id);
  const w = (txt: string, n = 0, edge: 's' | 'e' = 's') => {
    const m = words.filter((x) => clean(x.d) === clean(txt));
    const x = m[Math.min(n, m.length - 1)];
    if (!x) throw new Error(`Palabra no encontrada en escena ${scene.id}: ${txt}`);
    return x[edge] - scene.start;
  };
  const ln = (i: number, edge: 's' | 'e' = 's') => lines[Math.min(i, lines.length - 1)][edge] - scene.start;
  const talk = (who: Who) => talkAt(who, gt);
  return {t, gt, frame, fps, dur, w, ln, talk, scene};
};

export const p = (t: number, a: number, d = 0.5, ease = Easing.out(Easing.cubic)) =>
  d <= 0 ? (t >= a ? 1 : 0) : interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const pin = (t: number, a: number, d = 0.5) => p(t, a, d, Easing.inOut(Easing.cubic));
export const pop = (t: number, a: number, d = 0.4) => p(t, a, d, Easing.out(Easing.back(2.2)));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const rnd = (s: string | number) => random(s);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Opacidad de un tramo [a, b] con fundidos cortos. */
export const vis = (t: number, a: number, b: number, f = 0.12) =>
  b <= a + 0.01 ? 0 : interpolate(t, [a - f, a, b, b + f], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** Cuadros congelados: el tiempo de animación se detiene ~4 cuadros en cada impacto. */
export const hold = (t: number, hits: number[], d = 0.13) => {
  for (const h of hits) if (t >= h && t < h + d) return h;
  return t;
};
/** Sacudida de cámara tras cada impacto. */
export const shake = (t: number, hits: number[], amp = 22) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const d = t - h;
    if (d >= 0 && d < 0.45) {
      const k = Math.exp(-d * 9) * amp;
      x += Math.sin(d * 90) * k;
      y += Math.cos(d * 71) * k;
    }
  }
  return {x, y};
};
