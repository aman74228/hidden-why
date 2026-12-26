// Framing QA (Short #16 "price war"): renders every frame of Story16 with REC16 on, projects every character into the
// 1080x1920 frame and flags HEAD CUT (head crossing the 3 % side margins / top while on screen), UNDER CARD (a head in
// the card band while a card is up), HAND CUT (a hand off screen while its head is on screen), TOO SMALL (biggest
// character under 28 % of frame height; 18 % in a declared wide), OVERLAP (two heads of the same depth band covering
// each other by more than a third). Skipped: close-ups and 2D push-ins (REC16.close), hand-over windows.
// A problem counts only if it lasts 4+ frames in a row.  usage: npx tsx scripts/qa/framing15.tsx [step=1]
import React from 'react';
import {renderToString} from 'react-dom/server';
import {SPEC, armGeom2, headCenter, Pose} from '../../src/flatgeo/Rig';
import {project} from '../../src/cine/camera';
import {REC16} from '../../src/cine/scenes/kit16';
import {whoOf16} from '../../src/cine/scenes/costume16';
import {StoryFrame16} from '../../src/cine/scenes/Story16';
import {END, FRAMES, SC, T, TE, FRAME} from '../../src/cine/scenes/plan16';
type P = [number, number];
const rot = (p: P, deg: number, c: P = [0, 0]): P => { const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
const toWorld = (who: 'vik' | 'gus' | 'nik', pz: Pose, q: P): P => {
  const sq = pz.squash ?? 1, pv = pz.pelvis ?? [0, 0];
  let p = rot(q, pz.spine ?? 0, [0, SPEC[who].hipY]);
  p = [(p[0] + pv[0]) / Math.sqrt(sq), (p[1] + pv[1]) * sq];
  p = rot(p, pz.lean ?? 0);
  return [p[0], p[1] - (pz.lift ?? 0)];
};
const SKIP: [number, number, string][] = [
  [SC.s2 - 0.8, SC.s2 + 0.3, 'push into the empty watch-chain loop'],
  [SC.s3 - 0.35, SC.s3 + 0.1, 'iris from the pawnshop window into the press'],
];
// declared wides: the queue down the hill and the rival cafés (scene 4), the furious city, the salute row, the ten thousand
const WIDE = (t: number) => (t > T('bowed') - 0.5 && t < SC.s2) || (t > T('by') - 0.4 && t < SC.s5) || (t > T('and', 7) - 0.1 && t < T('hurt') - 0.35) || (t > T('and', 8) - 0.1 && t < SC.s6) || (t > T('but', 1) - 0.1 && t < SC.s7) || (t > T('everyone') - 0.15 && t < T('except') - 0.1);
const step = Number(process.argv[2] ?? 1);
const lastX: Record<string, [number, number]> = {};
const hits: Record<string, number[]> = {};
const flag = (k: string, f: number) => (hits[k] ??= []).push(f);
const F0 = Math.round(Number(process.env.FROM ?? 0) * 30), F1 = process.env.TO ? Math.round(Number(process.env.TO) * 30) : FRAMES;
for (let f = F0; f < F1; f += step) {
  const t = f / 30;
  if (SKIP.some(([a, b]) => t >= a && t < b)) continue;
  REC16.on = true; REC16.cast = []; REC16.cam = null; REC16.close = false;
  renderToString(<StoryFrame16 t={t} frame={f} />);
  REC16.on = false;
  if (REC16.close || !REC16.cam) continue;
  const cam = REC16.cam, id = REC16.scene;
  const heads: {n: string; x: number; y: number; r: number; d: number}[] = [];
  let tallest = 0;
  for (const c of REC16.cast) {
    const who = whoOf16(c.look), pz = c.pose, S = SPEC[who];
    const hc = headCenter(who), hw = toWorld(who, pz, [hc[0], hc[1]]);
    const h = project(cam, c.x + hw[0], hw[1] + c.y, c.d), r = S.headR * 1.12 * h.s, top = h.y - S.headRy * (who === 'vik' ? 1.38 : 1.3) * h.s;
    if (h.x < -r || h.x > 1080 + r || h.y > 1920 || h.s <= 0) continue;
    heads.push({n: c.name, x: h.x, y: h.y, r: S.headR * h.s, d: c.d});
    const lx = lastX[c.name];
    lastX[c.name] = [f, h.x];
    const moving = lx && f - lx[0] <= step && Math.abs(h.x - lx[1]) / step > 3; // a head moving > 3 px/frame on screen: walking in / out, or a camera travel
    const feet = project(cam, c.x, c.y, c.d).y;
    tallest = Math.max(tallest, feet - top);
    const tag = `${id}:${c.name}`;
    if (!moving && (h.x - r < 0.03 * 1080 || h.x + r > 0.97 * 1080 || top < 0)) flag(`HEAD CUT ${tag}`, f);
    const cardUp = REC16.card || t < T('emperor') + 0.3 || t >= SC.loop || (t >= T('this') && t < T('he', 7));
    if (cardUp && top < 0.165 * 1920 && Math.abs(h.x - 540) < 400) flag(`UNDER CARD ${tag}`, f);
    ([-1, 1] as const).forEach((side) => {
      const g = armGeom2(who, pz.turn ?? 0, side, (side < 0 ? pz.armL : pz.armR) ?? {sh: 8, el: 6}, pz.shrug ?? 0);
      const w = toWorld(who, pz, g.wr), p = project(cam, c.x + w[0], w[1] + c.y, c.d);
      if (!moving && (p.x < 0 || p.x > 1080 || p.y < 0)) flag(`HAND CUT ${tag}`, f);
    });
  }
  // crowd overlap: two faces at similar depth covering each other
  for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) {
    const a = heads[i], b = heads[j];
    if (Math.abs(a.d - b.d) > 60) continue;
    if (Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 0.66) flag(`OVERLAP ${id}:${a.n}+${b.n}`, f);
  }
  const min = WIDE(t) ? 0.18 : 0.28;
  if (process.env.DBG) console.log(f, id, (tallest / 1920).toFixed(3), heads.map((h) => h.n).join(','));
  if (REC16.cast.length && tallest < min * 1920) flag(`TOO SMALL ${id}`, f);
}
const runOf = (v: number[]) => v.reduce((a, f, i) => { const r = i && f - v[i - 1] <= step ? a.cur + 1 : 1; return {cur: r, max: Math.max(a.max, r)}; }, {cur: 0, max: 0}).max * step;
const ks = Object.entries(hits).filter(([, v]) => runOf(v) >= 4);
for (const [k, v] of ks) console.log(`${k} x${v.length} (t ${(v[0] / 30).toFixed(2)}-${(v[v.length - 1] / 30).toFixed(2)})` + (process.env.V ? " " + v.map((f) => (f / 30).toFixed(1)).join(",") : ""));
console.log('skipped on purpose:', SKIP.map(([a, b, w]) => `${a.toFixed(2)}-${b.toFixed(2)} ${w}`).join(' | '));
console.log(ks.length ? `FAIL: ${ks.length} framing problems` : `PASS: framing clean (card ${FRAME.cardY}, feet ${FRAME.feet}, caption ${FRAME.caption})`);
process.exit(ks.length ? 1 : 0);
