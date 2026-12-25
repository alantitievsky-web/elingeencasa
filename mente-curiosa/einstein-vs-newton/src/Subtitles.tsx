import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ANTON, TL, Word} from './lib/core';

/* Zona segura: abajo libre desde y=1570; derecha libre desde x=940. */
export const SUB_TOP = 1318;
export const SUB_LEFT = 50;
export const SUB_WIDTH = 860;
const COLOR = {P: '#FFC83D', C: '#2DE2E6'};

type Page = {words: Word[]; start: number; end: number};
const buildPages = (): Page[] => {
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
    if (cur.length >= 4 || chars > 22) flush();
    cur.push(w);
    if (/[.,:;?!…»]$/.test(w.d) && cur.length >= 2) flush();
  });
  flush();
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.45) : p.end + 0.6;
  });
  return pages;
};
export const PAGES = buildPages();

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const page = PAGES.find((p) => t >= p.start - 0.03 && t < p.end);
  if (!page) return null;
  const chars = page.words.reduce((a, w) => a + w.d.length + 1, 0);
  const longest = Math.max(...page.words.map((w) => w.d.length));
  const fontSize = Math.min(112, Math.floor(SUB_WIDTH / (longest * 0.56)), chars > 15 ? 96 : 112);
  return (
    <div style={{position: 'absolute', top: SUB_TOP, left: SUB_LEFT, width: SUB_WIDTH, height: 250, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0px 30px'}}>
        {page.words.map((w, i) => {
          const shown = t >= w.s - 0.03;
          const active = shown && t < w.e + 0.04 && !(page.words[i + 1] && t >= page.words[i + 1].s - 0.03);
          const k = interpolate(t, [w.s - 0.03, w.s + 0.08], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.5))});
          return (
            <span
              key={i}
              style={{
                fontFamily: ANTON,
                fontSize,
                lineHeight: 1.12,
                textTransform: 'uppercase',
                letterSpacing: 1,
                color: active ? COLOR[w.who] : '#ffffff',
                opacity: shown ? 1 : 0,
                display: 'inline-block',
                transform: `translateY(${(1 - k) * 14}px) scale(${(0.7 + 0.3 * k) * (active ? 1.08 : 1)})`,
                WebkitTextStroke: '16px #0a0a14',
                paintOrder: 'stroke fill',
                textShadow: '0 8px 0 #0a0a14',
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
