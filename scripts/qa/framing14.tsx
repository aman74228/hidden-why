// Framing QA (Short #14): what the pose QA cannot see. Per frame, projects every character into the 1080x1920 frame and flags:
//  HEAD CUT   head / hair / helmet outside 3 % side margins or above the frame
//  UNDER CARD head inside the title-card band while a card is up
//  HAND CUT   a hand outside the frame
//  BLADE FACE a blade crossing any face (own or the opponent's)
//  TOO SMALL  the biggest character is under 28 % of frame height (a duel) — tiny figures under empty sky
//  HAND OFF   palm further than 16 px (body units) from the sword handle in a two-hand grip
// Close-ups that crop on purpose are listed in CLOSE. usage: node bundle (see package script qa:framing14) [shots]
import React from 'react';
import {renderToString} from 'react-dom/server';
import {HAND2_R, SPEC, armGeom2, headCenter, Pose} from '../../src/flatgeo/Rig';
import {project} from '../../src/cine/camera';
import {CUTS, END14, FRAME, T} from '../../src/cine/scenes/plan14';
import {KATANA, KSWORD, gripPoints} from '../../src/cine/props14';
import {REC14, Scene} from '../../src/cine/scenes/Sam14';
type P = [number, number];
const rot = (p: P, deg: number, c: P = [0, 0]): P => { const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
const toWorld = (who: 'vik' | 'gus' | 'nik', pz: Pose, q: P): P => {
  const sq = pz.squash ?? 1, pv = pz.pelvis ?? [0, 0];
  let p = rot(q, pz.spine ?? 0, [0, SPEC[who].hipY]);
  p = [(p[0] + pv[0]) / Math.sqrt(sq), (p[1] + pv[1]) * sq];
  p = rot(p, pz.lean ?? 0);
  return [p[0], p[1] - (pz.lift ?? 0)];
};
const whoOf = (l: string) => (l === 'samurai' || l.startsWith('vik') ? 'vik' : l === 'nik' ? 'nik' : 'gus') as 'vik' | 'gus' | 'nik';
const ORDER = ['S1', 'S2', 'S2b', 'S3', 'S4', 'S5', 'S6a', 'S6b', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'] as const;
const CLOSE = new Set(['S7', 'S10']);
const REVEAL: Record<string, number> = {S5: T('he') - CUTS.S5 + 0.62, S11: 1.3}; // checked only once the reveal has landed
const cardUp = (id: string, t: number) => id === 'S1' || (id === 'S2b' && t >= T('betting')) || (id === 'S11' && t >= CUTS.S11 + 1.15);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : [...ORDER];
let bad = 0;
for (const id of ids) {
  const i = ORDER.indexOf(id as never), t0 = CUTS[id as keyof typeof CUTS], t1 = i + 1 < ORDER.length ? CUTS[ORDER[i + 1] as keyof typeof CUTS] : END14;
  const hits: Record<string, number[]> = {};
  const flag = (k: string, f: number) => (hits[k] ??= []).push(f);
  for (let f = Math.round(t0 * 30); f < Math.round(t1 * 30); f++) {
    REC14.on = true; REC14.cast = []; REC14.cam = null;
    const tt = f / 30 - t0;
    renderToString(<Scene id={id as never} t={f / 30} tt={id === 'S14' ? tt - (END14 - t0) : tt} frame={f} />);
    if (CLOSE.has(id) || tt < (REVEAL[id] ?? 0)) continue;
    const cam = REC14.cam!;
    const heads: {n: string; x: number; y: number; r: number}[] = [];
    let tallest = 0;
    for (const c of REC14.cast) {
      const who = whoOf(c.look), pz = c.pose, S = SPEC[who];
      const hc = headCenter(who), hw = toWorld(who, pz, [hc[0], hc[1]]);
      const h = project(cam, c.x + hw[0], hw[1], c.d), r = S.headR * 1.12 * h.s, top = h.y - S.headRy * (who === 'vik' ? 1.38 : 1.3) * h.s;
      heads.push({n: c.name, x: h.x, y: h.y, r: S.headR * 0.8 * h.s});
      const feet = project(cam, c.x, 0, c.d).y;
      tallest = Math.max(tallest, feet - top);
      if (h.x - r < 0.03 * 1080 || h.x + r > 0.97 * 1080 || top < 0) flag(`HEAD CUT ${c.name}`, f);
      if (cardUp(id, f / 30) && top < 0.165 * 1920 && Math.abs(h.x - 540) < 400) flag(`UNDER CARD ${c.name}`, f);
      ([-1, 1] as const).forEach((side) => {
        const g = armGeom2(who, pz.turn ?? 0, side, (side < 0 ? pz.armL : pz.armR) ?? {sh: 8, el: 6}, pz.shrug ?? 0);
        const w = toWorld(who, pz, g.wr), p = project(cam, c.x + w[0], w[1], c.d);
        if (p.x < 0 || p.x > 1080 || p.y < 0) flag(`HAND CUT ${c.name}`, f);
        if (c.blade && (side < 0 ? pz.armL : pz.armR)?.hand2 === 'grip' && id !== 'S2' && id !== 'S2b' && id !== 'S4') {
          const gp = gripPoints(c.blade.c, c.blade.a, c.blade.kind === 'katana' ? KATANA.grip : KSWORD.grip);
          const palm: P = [g.wr[0] + g.d2[0] * HAND2_R[who] * 1.15, g.wr[1] + g.d2[1] * HAND2_R[who] * 1.15];
          if (Math.min(Math.hypot(palm[0] - gp.top[0], palm[1] - gp.top[1]), Math.hypot(palm[0] - gp.bottom[0], palm[1] - gp.bottom[1])) > 16) flag(`HAND OFF ${c.name}`, f);
        }
      });
    }
    if (REC14.cast.length && !(id === 'S8' && tt > 1.6) && tallest < 0.28 * 1920) flag('TOO SMALL', f);
    for (const c of REC14.cast) if (c.blade) {
      const who = whoOf(c.look), a = (c.blade.a * Math.PI) / 180, L = (c.blade.kind === 'katana' ? KATANA : KSWORD).blade;
      for (const h of heads) for (let u = 0.1; u <= 1; u += 0.05) {
        const w = toWorld(who, c.pose, [c.blade.c[0] + Math.sin(a) * L * u, c.blade.c[1] - Math.cos(a) * L * u]);
        const p = project(cam, c.x + w[0], w[1], c.d);
        if (Math.hypot(p.x - h.x, p.y - h.y) < h.r) { flag(`BLADE FACE ${c.name}>${h.n}`, f); break; }
      }
    }
  }
  const ks = Object.entries(hits).filter(([, v]) => v.length >= 2); // one frame inside a fast swing is motion, not framing
  bad += ks.length;
  console.log(`${id.padEnd(4)} ${CLOSE.has(id) ? 'close-up, skipped' : ks.length ? ks.map(([k, v]) => `${k} x${v.length} (f${v[0]}-${v[v.length - 1]})`).join(' | ') : 'OK'}`);
}
console.log(bad ? `FAIL: ${bad} framing problems` : `PASS: framing clean (title ${FRAME.cardY}, feet ${FRAME.feet}, caption ${FRAME.caption})`);
process.exit(bad ? 1 : 0);
