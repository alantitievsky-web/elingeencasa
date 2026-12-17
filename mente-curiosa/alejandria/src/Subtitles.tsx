import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {TL, Word} from './lib/core';

/* Zona segura TikTok: nada debajo de y=1632 (15 % inferior) ni a la derecha de x≈920. */
export const SUB_TOP = 1150;
export const SUB_LEFT = 60;
export const SUB_WIDTH = 860;

const RED_WORDS = /^(mito|no|incendio|fuego|quemo|quemaron|perder|guerras|destruccion)$/;
const clean = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

export type Page = {words: Word[]; start: number; end: number};

export const buildPages = (): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({words: cur, start: cur[0].s, end: cur[cur.length - 1].e});
    cur = [];
  };
  TL.words.forEach((w, i) => {
    const prev = TL.words[i - 1];
    if (prev && prev.chunk !== w.chunk) flush();
    const chars = cur.reduce((a, x) => a + x.d.length + 1, 0) + w.d.length;
    if (cur.length >= 4 || chars > 24) flush();
    cur.push(w);
    if (/[.,:;?!…]$/.test(w.d) && cur.length >= 2) flush();
  });
  flush();
  // cada página dura hasta que empieza la siguiente (máx. 0.6 s de espera)
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.6) : p.end + 0.8;
  });
  return pages;
};

const PAGES = buildPages();

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const page = PAGES.find((p) => t >= p.start - 0.06 && t < p.end);
  if (!page) return null;
  const enter = interpolate(t, [page.start - 0.06, page.start + 0.12], [0.85, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2)),
  });
  const longest = Math.max(...page.words.map((w) => w.d.length));
  const fontSize = Math.min(86, Math.floor(SUB_WIDTH / (longest * 0.82)));
  return (
    <div
      style={{
        position: 'absolute',
        top: SUB_TOP,
        left: SUB_LEFT,
        width: SUB_WIDTH,
        height: 380,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '4px 36px',
          transform: `scale(${enter})`,
          textAlign: 'center',
        }}
      >
        {page.words.map((w, i) => {
          const shown = t >= w.s - 0.04;
          const active = t >= w.s - 0.04 && t < w.e + 0.05;
          const k = interpolate(t, [w.s - 0.04, w.s + 0.1], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.back(2.5)),
          });
          const red = RED_WORDS.test(clean(w.d)) && w.hl;
          const color = w.hl ? (red ? '#ff4b2b' : '#ffc21a') : '#ffffff';
          return (
            <span
              key={i}
              style={{
                fontFamily: 'Montserrat',
                fontWeight: 900,
                fontSize,
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color,
                opacity: shown ? 1 : 0,
                transform: `translateY(${(1 - k) * 18}px) scale(${(0.7 + 0.3 * k) * (active ? 1.06 : 1)})`,
                display: 'inline-block',
                WebkitTextStroke: '14px #1b0f06',
                paintOrder: 'stroke fill',
                textShadow: '0 8px 0 rgba(27,15,6,0.85), 0 14px 26px rgba(0,0,0,0.45)',
                letterSpacing: 1,
              }}
            >
              {w.d}
            </span>
          );
        })}
      </div>
    </div>
  );
};
