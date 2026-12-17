// Uso: node tools/stills.mjs <carpeta_salida> <seg1> <seg2> ...   (escala 0.4)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [, , outDir, ...secs] = process.argv;
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const id = process.env.COMP || 'Alejandria';
const composition = await selectComposition({serveUrl, id, browserExecutable});
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30));
  await renderStill({composition, serveUrl, frame, output: path.join(outDir, `t_${String(s).padStart(6, '0')}.jpg`), scale: Number(process.env.SCALE || 0.4), browserExecutable, imageFormat: 'jpeg', jpegQuality: 85});
  process.stdout.write('.');
}
console.log('ok');
