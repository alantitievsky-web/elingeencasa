import {continueRender, delayRender, staticFile} from 'remotion';
import {FONTS_CSS} from './fontsCss';

/** Carga las fuentes locales (Cinzel, Montserrat, Caveat, GFS Didot) antes de renderizar. */
export const loadLocalFonts = () => {
  if (typeof document === 'undefined' || document.getElementById('mc-fonts')) return;
  const style = document.createElement('style');
  style.id = 'mc-fonts';
  style.textContent = FONTS_CSS.replace(/FONTDIR\/([^)'"]+)/g, (_, n) => staticFile(`fonts/${n}`));
  document.head.appendChild(style);
  const h = delayRender('fuentes');
  Promise.all(
    [
      '900 40px "Cinzel"',
      '700 40px "Cinzel"',
      '900 40px "Montserrat"',
      '800 40px "Montserrat"',
      '700 40px "Caveat"',
      '400 40px "GFS Didot"',
    ].map((f) => document.fonts.load(f, 'AÁÑ?¿ΒΙΒΛ')),
  )
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
};
