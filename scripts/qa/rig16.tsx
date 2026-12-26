// Short #16 rig QA (DIRECTOR Part 4), copied from rig14s.tsx for Story16 + REC16:
// elbow jump per frame (≤ 25 % of arm length), planted-foot drift (≤ 2 px), hand target reach (≤ arm × 1.08), wrist bend.
// A character that is not in the previous frame (a hard cut, a hand-over) starts fresh.
// Usage: npx tsx scripts/qa/rig15.tsx s1 s4   (scene ids from plan16 SC; 'all' = every scene)
import React from 'react';
import {renderToString} from 'react-dom/server';
import {SPEC, armGeom2, Pose} from '../../src/flatgeo/Rig';
import {scaleAt, project} from '../../src/cine/camera';
import {SC, END, ORDER as ORD16} from '../../src/cine/scenes/plan16';
import {StoryFrame16, HANDS16 as HANDS} from '../../src/cine/scenes/Story16';
import {REC16} from '../../src/cine/scenes/kit16';
import {whoOf16, Look16} from '../../src/cine/scenes/costume16';

type P = [number, number];
const rot = (p: P, deg: number, c: P = [0, 0]): P => {
  const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const bodyToLocal = (pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1;
  const q = rot([p[0] / Math.sqrt(sq), p[1] * sq], pz.lean ?? 0);
  return [q[0], q[1] - (pz.lift ?? 0)];
};
const spineToBody = (who: keyof typeof SPEC, pz: Pose, q: P): P => {
  const p = rot(q, pz.spine ?? 0, [0, SPEC[who].hipY]);
  const pv = pz.pelvis ?? [0, 0];
  return [p[0] + pv[0], p[1] + pv[1]];
};
const whoOf = (look: string) => whoOf16(look as Look16) as 'vik' | 'gus' | 'nik';
const ORDER = [...ORD16] as (keyof typeof SC)[];
const shots = process.argv[2] === 'all' ? ORDER : process.argv.slice(2);
const rows: string[] = [];
for (const id of shots) {
  const i = ORDER.indexOf(id as (typeof ORDER)[number]);
  const t0 = SC[id as keyof typeof SC], t1 = i + 1 < ORDER.length ? SC[ORDER[i + 1]] : END;
  const f0 = Math.round(t0 * 30), f1 = Math.round(t1 * 30);
  let lastCam: {x: number; y: number; s: number} | null = null, cuts = 0;
  let prev: Record<string, {el: P[]; ft: (P | null)[]; gt: (P | null)[]}> = {};
  const worst = {elbow: 0, elbowAt: '', foot: 0, footAt: '', reach: 0, reachAt: '', wrist: 0, wristAt: ''};
  for (let f = f0; f < f1; f++) {
    REC16.on = true; REC16.cast = []; REC16.cam = null;
    renderToString(<StoryFrame16 t={f / 30} frame={f} />);
    REC16.on = false;
    { const h = HANDS[id as keyof typeof HANDS]; if (h && f / 30 >= SC[h.into] - h.dur) { prev = {}; continue; } } // hand-over: both scenes on screen
    if (REC16.scene !== id) { prev = {}; continue; } // a frame of the next scene (rounding at the boundary)
    const cam = REC16.cam!;
    // a hard cut (camera jumps in one frame): the new shot may start on a new pose, so the per-frame checks restart
    { const k0 = project(cam, 0, -300, 0), c = lastCam; lastCam = {x: k0.x, y: k0.y, s: k0.s};
      if (c && (Math.hypot(k0.x - c.x, k0.y - c.y) > 260 || Math.abs(k0.s / c.s - 1) > 0.25)) { prev = {}; cuts++; if (process.env.LIST) console.log(`cut f${f}`); } }
    const castAll = REC16.cast as {name: string; look: string; x: number; d: number; pose: Pose}[];
    const cur: typeof prev = {};
    for (const c of castAll) {
      const who = whoOf(c.look), pz = c.pose, th = pz.turn ?? 0, k = scaleAt(cam, c.d);
      const S = SPEC[who];
      const els: P[] = [];
      ([-1, 1] as const).forEach((side) => {
        const a = (side === -1 ? pz.armL : pz.armR) ?? {sh: 8, el: 6};
        const g = armGeom2(who, th, side, a, pz.shrug ?? 0);
        const L = g.sh + Math.hypot(g.wr[0] - g.el[0], g.wr[1] - g.el[1]);
        const e = bodyToLocal(pz, spineToBody(who, pz, g.el)), sh = bodyToLocal(pz, spineToBody(who, pz, g.sp));
        els.push([e[0] - sh[0], e[1] - sh[1]]); // elbow relative to its shoulder, body units: arm pops only (camera zoom doesn't count)
        if (a.target) {
          const r = Math.hypot(a.target[0] - g.sp[0], a.target[1] - g.sp[1]) / L;
          const rr = r; if (rr < 0.3 && rr < (worst as {near?: number}).near! || (worst as {near?: number}).near === undefined) { (worst as {near?: number}).near = Math.min(rr, (worst as {near?: number}).near ?? 9); }
          if (process.env.LIST && r > 1.08) console.log(`reach f${f} ${c.name} ${side < 0 ? "L" : "R"} ${r.toFixed(2)}`);
          if (r > worst.reach) { worst.reach = r; worst.reachAt = `${c.name} ${side < 0 ? 'L' : 'R'} f${f}`; }
        }
        const wr = Math.abs(a.wr ?? 0);
        if (wr > worst.wrist) { worst.wrist = wr; worst.wristAt = `${c.name} f${f}`; }
        if (process.env.DBG === c.name) console.log(f, side, 'el', els[els.length - 1].map((v) => v.toFixed(0)).join(','), 'tgt', a.target?.map((v) => v.toFixed(0)).join(','), 'sp', g.sp.map((v) => v.toFixed(0)).join(','), 'turn', th.toFixed(2));
        const pe = prev[c.name]?.el[side < 0 ? 0 : 1];
        if (pe) {
          const jump = Math.hypot(els[els.length - 1][0] - pe[0], els[els.length - 1][1] - pe[1]) / L;
          if (process.env.LIST && jump > 0.25) console.log(`over f${f} ${c.name} ${side < 0 ? 'L' : 'R'} ${(jump * 100).toFixed(1)}%`);
          if (jump > worst.elbow) { worst.elbow = jump; worst.elbowAt = `${c.name} ${side < 0 ? 'L' : 'R'} f${f}`; }
        }
      });
      // feet: the rendered ankle = the foot target if reachable, else the leg's full stretch toward it
      const ft: (P | null)[] = [], gt: (P | null)[] = [];
      ([pz.legL, pz.legR] as const).forEach((l, j) => {
        if (!l?.foot) { ft.push(null); gt.push(null); return; }
        const side = j === 0 ? -1 : 1;
        const pv = pz.pelvis ?? [0, 0];
        const hp: P = [S.hipX * side * Math.abs(Math.cos(th)) + pv[0], S.hipY + pv[1]];
        const dx = l.foot[0] - hp[0], dy = l.foot[1] - hp[1], dist = Math.hypot(dx, dy), Lg = S.thigh + S.shin;
        const an: P = dist > Lg ? [hp[0] + (dx / dist) * Lg, hp[1] + (dy / dist) * Lg] : l.foot;
        const w = bodyToLocal(pz, an), g = bodyToLocal(pz, l.foot);
        ft.push([(c.x + w[0]) * k, w[1] * k]); gt.push([(c.x + g[0]) * k, g[1] * k]);
        if (process.env.DBG === c.name) console.log(f, 'foot', j, ft[j]!.map((v) => v.toFixed(1)).join(','), gt[j]!.map((v) => v.toFixed(1)).join(','), 'dist', dist.toFixed(0), Lg);
        const pf = prev[c.name]?.ft[j], pg = prev[c.name]?.gt[j];
        if (pf && pg && Math.hypot(gt[j]![0] - pg[0], gt[j]![1] - pg[1]) < 0.5) { // ground spot unchanged = planted
          const drift = Math.hypot(ft[j]![0] - pf[0], ft[j]![1] - pf[1]);
          if (drift > worst.foot) { worst.foot = drift; worst.footAt = `${c.name} ${j ? 'R' : 'L'} f${f}`; }
        }
      });
      cur[c.name] = {el: els, ft, gt};
    }
    prev = cur;
  }
  rows.push(`| ${id} | ${(worst.elbow * 100).toFixed(1)} % (${worst.elbowAt}) | ${worst.foot.toFixed(2)} px (${worst.footAt || '-'}) | ${worst.reach.toFixed(2)} (${worst.reachAt || '-'}) | ${worst.wrist.toFixed(0)}° |`);
}
console.log('| scene | max elbow jump / frame (≤25 %) | planted-foot drift (≤2 px) | hand reach / arm (≤1.08) | max wrist bend |');
console.log('|---|---|---|---|---|');
rows.forEach((r) => console.log(r));
