// Renderiza frames sueltos para revision: node stills.mjs <comp> <outdir> <scale> f1 f2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [comp, outDir, scale, ...frames] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const f of frames) {
	await renderStill({composition, serveUrl, output: `${outDir}/s${String(f).padStart(4, '0')}.png`, frame: Number(f), scale: Number(scale), browserExecutable});
}
console.log('done');
