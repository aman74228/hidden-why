// Gait QA (since #17). `npx tsx scripts/qa/gait.ts`. Fails when a walk or run would look wrong:
// legs that never cross, a foot that slips while planted, a step too long or too quick for the leg, a body that stops at every step.
// Also refuses the old helper: no scene from #17 on may import `stride` or `walk` from Story14.
import {readFileSync, readdirSync} from 'fs';
import {gait, legLen, stepsFor} from '../../src/cine/gait';
import type {Who} from '../../src/flatgeo/style';
let bad = 0;
const fail = (s: string) => { bad++; console.log('FAIL', s); };
const CASES: [Who, number, boolean, number][] = [['vik', 940, false, 0.29], ['vik', -900, false, 0.3], ['vik', 1900, true, 0.21], ['nik', 1500, true, 0.15], ['nik', 400, false, 0.24], ['gus', 560, false, 0.3]];
for (const [who, d, run, dur] of CASES) {
  const n = stepsFor(who, d, run), L = legLen(who), T = n * dur, name = `${who} ${run ? 'run' : 'walk'} ${d}`;
  const g = (t: number) => gait(t, 0, [[0, d, n, dur]], {who, run});
  let cross = 0, slip = 0, minV = 1e9, last = 0;
  for (let f = 0; f < T * 60; f++) {
    const a = g(f / 60), b = g((f + 1) / 60), s = Math.sign(a.footX[0] - a.footX[1]);
    if (s !== last && last !== 0) cross++;
    if (s !== 0) last = s;
    for (const i of [0, 1]) if (a.planted[i] && b.planted[i]) slip = Math.max(slip, Math.abs(b.footX[i] - a.footX[i]));
    if (f / 60 > 0.3 && f / 60 < T - 0.35) minV = Math.min(minV, Math.abs(b.x - a.x));
  }
  const mean = Math.abs(d) / (T * 60), r = Math.abs(d) / n / L;
  if (cross < n - 1) fail(`${name}: the legs cross ${cross} times in ${n} steps`);
  if (slip > 2) fail(`${name}: a planted foot slips ${slip.toFixed(1)} px`);
  if (r > (run ? 2.4 : 0.85)) fail(`${name}: step ${r.toFixed(2)} x leg is too long`);
  if (minV < 0.8 * mean) fail(`${name}: the body stops between steps`);
  console.log(`${name}: ${n} steps, step ${r.toFixed(2)} x leg, legs cross ${cross}x, slip ${slip.toFixed(2)} px`);
}
for (const f of readdirSync('src/cine/scenes')) if (/^(s|Story|kit|h)(1[7-9]|[2-9]\d)/.test(f) && /import \{[^}]*\b(stride|walk)\b[^}]*\} from '\.\/Story14'/.test(readFileSync(`src/cine/scenes/${f}`, 'utf8'))) fail(`${f} uses the old stride()`);
console.log(bad ? `GAIT: ${bad} FAIL` : 'GAIT: PASS');
process.exit(bad ? 1 : 0);
