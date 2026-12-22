// Framing QA (Short #14, story version "He Spent Everything on Armor"). Renders every frame of the story reel
// (Story14 + the reused duel shots) with the recorders on, projects every character into the 1080x1920 frame and flags:
//  HEAD CUT   a head that is on screen but crosses the 3 % side margins or the top edge (people walking in/out with their
//             head fully off screen are ignored)
//  UNDER CARD a head inside the title-card band while a card is up
//  HAND CUT   a hand off screen while its owner's head is on screen
//  BLADE FACE a blade crossing a face (duel)
//  TOO SMALL  the biggest character under 28 % of frame height in a duel / two-shot, 18 % in a declared crowd wide
//             (the storehouse is exempt: its subject is the armour stands, not a person)
//  HAND OFF   palm further than 16 px (body units) from the sword handle in a two-hand grip (duel)
// Skipped on purpose: close-ups (scene 4's bench close, scene 7's dent push-in: REC14S.close), the prop close on the
// post in scene 1, and the hand-over windows (smoke wall, glint/flame blooms), when the picture is mostly overlay.
// A problem counts only if it lasts 4+ frames in a row.
// usage: npx tsx scripts/qa/framing14.tsx [step=1]
import React from 'react';
import {renderToString} from 'react-dom/server';
import {HAND2_R, SPEC, armGeom2, headCenter, Pose} from '../../src/flatgeo/Rig';
import {Cam3, project} from '../../src/cine/camera';
import {KATANA, KSWORD, gripPoints} from '../../src/cine/props14';
import {REC14} from '../../src/cine/scenes/Sam14';
import {REC14S, StoryFrame, sceneAt} from '../../src/cine/scenes/Story14';
import {DUEL, FRAMES, SC, T, FRAME} from '../../src/cine/scenes/plan14s';
type P = [number, number];
const rot = (p: P, deg: number, c: P = [0, 0]): P => { const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
type W3 = 'vik' | 'gus' | 'nik';
const toWorld = (who: W3, pz: Pose, q: P): P => {
  const sq = pz.squash ?? 1, pv = pz.pelvis ?? [0, 0];
  let p = rot(q, pz.spine ?? 0, [0, SPEC[who].hipY]);
  p = [(p[0] + pv[0]) / Math.sqrt(sq), (p[1] + pv[1]) * sq];
  p = rot(p, pz.lean ?? 0);
  return [p[0], p[1] - (pz.lift ?? 0)];
};
const whoOf = (l: string): W3 => (['samurai', 'kimono', 'vik-shell', 'v1', 'v2', 'v4'].includes(l) || l.startsWith('vik') ? 'vik' : l === 'nik' ? 'nik' : 'gus');
// windows where the frame is mostly a hand-over overlay or a deliberate prop / reveal move
const SKIP: [number, number, string][] = [
  [1.8, 6.6, 'scene 1: the camera on the post (prop close, smoke)'], [8.45, SC.s2 + 0.6, 'smoke → mist hand-over'],
  [T('sat') + 0.5, SC.s4 + 1.15, 'push into the shell → glint → pull back out of the guard'],
  [SC.s5 - 0.4, SC.s5 + 0.55, 'push into the flame → forge fire'],
  [T('he\'d', 2) - 0.2, T('so', 1) + 0.9, 'scene 6: the far field (the horse), camera travelling back to the post'],
  [SC.store, SC.store + 0.35, 'storehouse opening travel'],
  [T('and', 7) - 0.4, T('and', 7) + 0.3, 'scene 8: the travel from the smith\'s door to the posts'],
];
// wides (a crowd reveal or a crowd beat): 22 %
const WIDE = (t: number) => (t > 6.6 && t < SC.s2) || (t > SC.s2 && t < DUEL.a) || (t > SC.s6 - 0.2 && t < T('he\'d', 2)) || (t > SC.s5 && t < SC.s6) || (t > SC.s8 && t < T('armour', 3) + 0.3) || (t > SC.store && t < SC.s8);
const step = Number(process.argv[2] ?? 1);
const lastX: Record<string, [number, number]> = {}; // name -> [frame, head x]: a head moving > 6 px/frame on screen is entering / leaving (walk or camera travel)
const hits: Record<string, number[]> = {};
const flag = (k: string, f: number) => (hits[k] ??= []).push(f);
for (let f = 0; f < FRAMES; f += step) {
  const t = f / 30;
  if (SKIP.some(([a, b]) => t >= a && t < b)) continue;
  REC14.on = true; REC14.cast = []; REC14.cam = null;
  REC14S.on = true; REC14S.cast = []; REC14S.cam = null;
  renderToString(<StoryFrame t={t} frame={f} />);
  const id = sceneAt(t);
  const duel = id === 'duel';
  if (REC14S.close) continue;
  const cam: Cam3 = (duel ? REC14.cam : REC14S.cam)!;
  const cast = [...(duel ? REC14.cast.map((c) => ({...c, look: c.look as string})) : []), ...REC14S.cast.map((c) => ({...c, look: c.look as string, blade: null}))];
  const heads: {n: string; x: number; y: number; r: number}[] = [];
  let tallest = 0;
  for (const c of cast) {
    const who = whoOf(c.look), pz = c.pose, S = SPEC[who];
    const hc = headCenter(who), hw = toWorld(who, pz, [hc[0], hc[1]]);
    const h = project(cam, c.x + hw[0], hw[1], c.d), r = S.headR * 1.12 * h.s, top = h.y - S.headRy * (who === 'vik' ? 1.38 : 1.3) * h.s;
    if (h.x < 0 || h.x > 1080 || h.y > 1920) continue; // off screen (walking in / out, or another place)
    heads.push({n: c.name, x: h.x, y: h.y, r: S.headR * 0.8 * h.s});
    const lx = lastX[c.name];
    lastX[c.name] = [f, h.x];
    const moving = lx && f - lx[0] <= step && Math.abs(h.x - lx[1]) / step > 6;
    const feet = project(cam, c.x, 0, c.d).y;
    tallest = Math.max(tallest, feet - top);
    const tag = `${id}:${c.name}`;
    if (!moving && (h.x - r < 0.03 * 1080 || h.x + r > 0.97 * 1080 || top < 0)) flag(`HEAD CUT ${tag}`, f);
    const cardUp = t < T('it') + 0.25 || (t > SC.store + 0.35 && t < SC.s8) || REC14S.card;
    if (cardUp && top < 0.165 * 1920 && Math.abs(h.x - 540) < 400) flag(`UNDER CARD ${tag}`, f);
    ([-1, 1] as const).forEach((side) => {
      const g = armGeom2(who, pz.turn ?? 0, side, (side < 0 ? pz.armL : pz.armR) ?? {sh: 8, el: 6}, pz.shrug ?? 0);
      const w = toWorld(who, pz, g.wr), p = project(cam, c.x + w[0], w[1], c.d);
      if (!moving && (p.x < 0 || p.x > 1080 || p.y < 0)) flag(`HAND CUT ${tag}`, f);
      if (c.blade && (side < 0 ? pz.armL : pz.armR)?.hand2 === 'grip') {
        const gp = gripPoints(c.blade.c, c.blade.a, c.blade.kind === 'katana' ? KATANA.grip : KSWORD.grip);
        const palm: P = [g.wr[0] + g.d2[0] * HAND2_R[who] * 1.15, g.wr[1] + g.d2[1] * HAND2_R[who] * 1.15];
        if (Math.min(Math.hypot(palm[0] - gp.top[0], palm[1] - gp.top[1]), Math.hypot(palm[0] - gp.bottom[0], palm[1] - gp.bottom[1])) > 16) flag(`HAND OFF ${tag}`, f);
      }
    });
  }
  const min = WIDE(t) ? 0.18 : 0.28;
  if (cast.length && id !== 'store' && !(duel && t > T('sat') - 0.2) && tallest < min * 1920) flag(`TOO SMALL ${id}`, f);
  for (const c of cast) if (c.blade) {
    const who = whoOf(c.look), a = (c.blade.a * Math.PI) / 180, L = (c.blade.kind === 'katana' ? KATANA : KSWORD).blade;
    for (const h of heads) for (let u = 0.1; u <= 1; u += 0.05) {
      const w = toWorld(who, c.pose, [c.blade.c[0] + Math.sin(a) * L * u, c.blade.c[1] - Math.cos(a) * L * u]);
      const p = project(cam, c.x + w[0], w[1], c.d);
      if (Math.hypot(p.x - h.x, p.y - h.y) < h.r) { flag(`BLADE FACE ${c.name}>${h.n}`, f); break; }
    }
  }
}
// a problem counts when it lasts 4+ frames in a row (0.13 s); 1-3 frame blips inside a camera move can't be seen
const runOf = (v: number[]) => v.reduce((a, f, i) => { const r = i && f - v[i - 1] <= step ? a.cur + 1 : 1; return {cur: r, max: Math.max(a.max, r)}; }, {cur: 0, max: 0}).max * step;
const ks = Object.entries(hits).filter(([, v]) => runOf(v) >= 4);
for (const [k, v] of ks) console.log(`${k} x${v.length} (t ${(v[0] / 30).toFixed(2)}-${(v[v.length - 1] / 30).toFixed(2)})`);
console.log('skipped on purpose:', SKIP.map(([a, b, w]) => `${a.toFixed(2)}-${b.toFixed(2)} ${w}`).join(' | '));
console.log(ks.length ? `FAIL: ${ks.length} framing problems` : `PASS: framing clean (card ${FRAME.cardY}, feet ${FRAME.feet}, caption ${FRAME.caption})`);
process.exit(ks.length ? 1 : 0);
