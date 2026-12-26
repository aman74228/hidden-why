// QA stills for #16: node scripts/qa/stills15.mjs <composition> <outdir> <scale> <frame> [frame...]
// Bundles once, renders each frame to <outdir>/fNNNNN.png; a failing frame prints "ERR <frame> <stack>".
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [,, comp, out, scale, ...frames] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/cine/index.ts')});
const c = await selectComposition({serveUrl, id: comp});
for (const f of frames) {
  try { await renderStill({composition: c, serveUrl, output: `${out}/f${String(f).padStart(5, '0')}.png`, frame: Number(f), scale: Number(scale)}); } catch (e) { console.log("ERR", f, String(e.stack ?? e).slice(0, 1500)); }
}
console.log('done');
