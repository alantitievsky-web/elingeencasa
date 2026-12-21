import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, TL, Word} from './lib/core';

/* Zona segura: nada en los 150 px de arriba ni en los 250 px de abajo (y > 1670); margen derecho para los botones. */
export const SUB_TOP = 1290;
export const SUB_LEFT = 70;
export const SUB_WIDTH = 800; // deja libre el borde derecho (botones de TikTok)
const HIDE_SCENES = new Set([1]); // en el gancho el texto gigante ya es el subtítulo
const LAST_CHUNK = TL.words.length ? TL.words[TL.words.length - 1].chunk : ''; // el cierre repite la pantalla dividida (bucle)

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
    if (cur.length >= 2 || chars > 14) flush();
    cur.push(w);
    if (/[.,:;?!…]$/.test(w.d) && cur.length >= 2) flush();
  });
  flush();
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.5) : p.end + 0.8;
  });
  return pages;
};
export const PAGES = buildPages();

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const page = PAGES.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page || HIDE_SCENES.has(page.words[0].scene) || page.words[0].chunk === LAST_CHUNK) return null;
  const longest = Math.max(...page.words.map((w) => w.d.length));
  const fontSize = Math.min(118, Math.floor(SUB_WIDTH / (longest * 0.84)));
  return (
    <div style={{position: 'absolute', top: SUB_TOP, left: SUB_LEFT, width: SUB_WIDTH, height: 360, display: 'flex', justifyContent: 'center', alignItems: 'flex-start'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2px 58px'}}>
        {page.words.map((w, i) => {
          const shown = t >= w.s - 0.04;
          const active = shown && t < w.e + 0.05;
          const k = interpolate(t, [w.s - 0.04, w.s + 0.09], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.5))});
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.1,
                textTransform: 'uppercase',
                color: w.hl ? '#ffc83d' : '#ffffff',
                opacity: shown ? 1 : 0,
                display: 'inline-block',
                transform: `translateY(${(1 - k) * 16}px) scale(${(0.7 + 0.3 * k) * (active ? 1.04 : 1)})`,
                WebkitTextStroke: '14px #070b22',
                paintOrder: 'stroke fill',
                textShadow: w.hl ? '0 7px 0 #070b22, 0 0 28px rgba(255,200,61,.75)' : '0 7px 0 #070b22, 0 12px 24px rgba(0,0,0,.5)',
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
