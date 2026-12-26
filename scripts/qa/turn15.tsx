// Gus turn band (Short #15): Gus may hold only at |turn| 0–0.3 or ≥ 0.8; inside 0.35–0.75 he may only pass through.
// Flags any run of 4+ frames inside the band where the turn changes by less than 0.02 per frame.  usage: npx tsx scripts/qa/turn15.tsx
import React from 'react';
import {renderToString} from 'react-dom/server';
import {REC15} from '../../src/cine/scenes/kit15';
import {StoryFrame15} from '../../src/cine/scenes/Story15';
import {FRAMES} from '../../src/cine/scenes/plan15';
const last: Record<string, number> = {}, run: Record<string, number[]> = {};
const bad: string[] = [];
const band = (x: number) => { const a = Math.abs(x) % 2; const q = a > 1 ? 2 - a : a; return q > 0.35 && q < 0.75; };
for (let f = 0; f < FRAMES; f++) {
  REC15.on = true; REC15.cast = []; REC15.cam = null;
  renderToString(<StoryFrame15 t={f / 30} frame={f} />);
  REC15.on = false;
  for (const c of REC15.cast as {name: string; look: string; pose: {turn?: number}}[]) {
    if (c.look !== 'gus') continue;
    const th = c.pose.turn ?? 0, k = c.name;
    const slow = last[k] !== undefined && Math.abs(th - last[k]) < 0.02;
    if (band(th) && slow) (run[k] ??= []).push(f);
    else { if ((run[k]?.length ?? 0) >= 4) bad.push(`${k} f${run[k][0]}-${run[k][run[k].length - 1]} (turn ${th.toFixed(2)})`); run[k] = []; }
    last[k] = th;
  }
}
for (const k in run) if (run[k].length >= 4) bad.push(`${k} f${run[k][0]}-${run[k][run[k].length - 1]}`);
console.log(bad.length ? `FAIL: Gus holds in the 0.35–0.75 band: ${bad.join('; ')}` : 'PASS: Gus never holds between turn 0.35 and 0.75');
