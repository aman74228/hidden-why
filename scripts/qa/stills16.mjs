// QA stills for #16: node scripts/qa/stills15.mjs <composition> <outdir> <scale> <frame> [frame...]
// Bundles once, renders each frame to <outdir>/fNNNNN.png; a failing frame prints "ERR <frame> <stack>".
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [,, comp, out, scale, ...frames] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/cine/index.ts')});
const c = await selectComposition({serveUrl, id: comp, inputProps: process.env.STILL_PROPS ? JSON.parse(process.env.STILL_PROPS) : {}});
for (const f of frames) {
  try { await renderStill({composition: c, serveUrl, output: `${out}/f${String(f).padStart(5, '0')}.png`, frame: Number(f), scale: Number(scale), inputProps: process.env.STILL_PROPS ? JSON.parse(process.env.STILL_PROPS) : {}}); } catch (e) { console.log("ERR", f, String(e.stack ?? e).slice(0, 1500)); }
}
fs.rmSync(serveUrl, {recursive: true, force: true}); // never leave the ~375 MB bundle behind
console.log('done');
