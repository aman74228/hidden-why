// #17 every-frame motion QA (the user's list, Dec 30 2026). Renders each frame's React tree with recording on (no pixels),
// projects every joint, hand, foot, head and prop to the screen, and FAILS on:
//   hand   a hand more than 4 px from the point it was told to hold (aim()'s `want`, grip / pinch hands only)
//   foot   a planted foot sliding more than 2 px
//   jump   a head, hand or prop changing speed by > 14 px/frame in one frame (world motion, on screen px), or the camera
//          starting / stopping abruptly (jerk > 6 px/frame^3); hits listed on the command line are allowed
//   flip   an elbow flipping its bend direction in one frame
//   thru   two people at (almost) the same depth overlapping on screen (passing through each other)
//   pop    a person or prop appearing / disappearing while inside the frame
//   still  a person with no joint moving (body space) for more than 0.4 s
//   cover  a face under the caption band, a title card, or a person in front of it
// "Mostly empty frame" needs pixels: scripts/qa/empty.py on the rendered frames.
// Usage: npx tsx scripts/qa/motion.tsx <from s> <to s> [hits: "t1,t2,..."]   (hits = contact times where a jump is allowed)
import React from 'react';
import {renderToString} from 'react-dom/server';
import {SPEC, armGeom2, Pose, Arm} from '../../src/flatgeo/Rig';
import {Cam3, project} from '../../src/cine/camera';
import {StoryFrame17} from '../../src/cine/scenes/Story17';
import {REC16} from '../../src/cine/scenes/kit16';
import {whoOf16, Look16} from '../../src/cine/scenes/costume16';
import {handAt, headAt} from '../../src/cine/scenes/h16';
import {fromSpine} from '../../src/cine/scenes/Story14';
import {T} from '../../src/cine/scenes/plan17';

type P = [number, number];
const W = 1080, H = 1920, FPS = 30;
const [a0, a1] = [Number(process.argv[2] ?? 0), Number(process.argv[3] ?? 21.233)];
const hits = (process.argv[4] ?? '').split(',').filter(Boolean).map(Number);
const nearHit = (f: number) => hits.some((h) => Math.abs(f / FPS - h) < 0.07);
const f0 = Math.round(a0 * FPS), f1 = Math.round(a1 * FPS);
const who = (look: string) => whoOf16(look as Look16) as 'vik' | 'gus' | 'nik';
const fails: Record<string, string[]> = {hand: [], foot: [], jump: [], flip: [], thru: [], pop: [], still: [], cover: []};
const add = (k: string, f: number, msg: string) => fails[k].push(`f${f} (${(f / FPS).toFixed(2)} s) ${msg}`);
const onScreen = (p: {x: number; y: number}, m = 0) => p.x > -m && p.x < W + m && p.y > -m && p.y < H + m;
type Rec = {wj: P[]; head: P; hands: (P | null)[]; els: P[]; local: number[]; feet: (P | null)[]; ground: (P | null)[]; bend: number[]; d: number; x: number; scr: {x: number; y: number}; s: number};
let hist: Record<string, Rec>[] = []; // the last frames, newest last
let propHist: Record<string, {x: number; y: number}>[] = [];
let lastScr: Record<string, {x: number; y: number}> = {};
let camHist: {X: number; Y: number; cam: Cam3}[] = [];
const stillRun: Record<string, number> = {};
const ACC = Number(process.env.ACC ?? 14); // px/frame^2: a change of speed of more than this in one frame reads as a pop
const JERK = Number(process.env.JERK ?? 6); // px/frame^3 on screen: above this a change of speed reads as a pop
const cardBoxes = (t: number) => {
  const b: [number, number, number, number][] = [];
  if (t < T('tower', 1)) b.push([260, 120, 820, 330]); // the hook card (top)
  if (t > T('twenty') - 0.1 && t < T('now') - 0.1) b.push([300, 170, 780, 370]); // 20 YEARS
  return b;
};
const CAPTION: [number, number, number, number] = [330, 1290, 750, 1400];
const inBox = (p: P, r: number, b: [number, number, number, number]) => p[0] + r > b[0] && p[0] - r < b[2] && p[1] + r > b[1] && p[1] - r < b[3];

for (let f = f0; f < f1; f++) {
  const t = f / FPS;
  REC16.on = true; REC16.cast = []; REC16.props = []; REC16.cam = null;
  renderToString(<StoryFrame17 t={t} frame={f} />);
  REC16.on = false;
  const cam = REC16.cam!;
  const cur: Record<string, Rec> = {};
  // ---- the camera: the world point under the screen centre two frames ago, projected through the last three cameras
  camHist.push({X: cam.cx, Y: 0, cam});
  if (camHist.length >= 4) {
    // jerk (change of acceleration) of the world point under the screen centre, and of the log zoom
    const cs = camHist.slice(-4), X = cs[0].cam.cx, Y = -500;
    const q = cs.map((c) => project(c.cam, X, Y, 112));
    const jx = q[3].x - 3 * q[2].x + 3 * q[1].x - q[0].x, jy = q[3].y - 3 * q[2].y + 3 * q[1].y - q[0].y;
    const js = Math.abs(Math.log(q[3].s) - 3 * Math.log(q[2].s) + 3 * Math.log(q[1].s) - Math.log(q[0].s));
    if ((Math.hypot(jx, jy) > JERK || js > 0.006) && !nearHit(f)) add('jump', f, `camera jerk ${Math.hypot(jx, jy).toFixed(1)} px/f³, zoom ${js.toFixed(4)}`);
  }
  // ---- the cast
  for (const c of REC16.cast as {name: string; look: string; x: number; d: number; y: number; pose: Pose}[]) {
    const w = who(c.look), pz = c.pose, S = SPEC[w];
    const P2 = (wx: number, wy: number) => project(cam, wx, wy + (c.y ?? 0), c.d);
    const hd = headAt(c.look as Look16, pz, c.x), hs = P2(hd[0], hd[1]);
    const hands: (P | null)[] = [], els: P[] = [], bend: number[] = [], local: number[] = [hd[0] - c.x, hd[1]];
    ([-1, 1] as const).forEach((side) => {
      const a = ((side === -1 ? pz.armL : pz.armR) ?? {sh: 8, el: 6}) as Arm & {want?: P};
      const g = armGeom2(w, pz.turn ?? 0, side, a, pz.shrug ?? 0);
      const hp = handAt(c.look as Look16, pz, c.x, side).p, hsP = P2(hp[0], hp[1]);
      hands.push([hsP.x, hsP.y]);
      const e = fromSpine(w, pz, g.el), es = P2(e[0] + c.x, e[1]);
      els.push([es.x, es.y]);
      local.push(hp[0] - c.x, hp[1], e[0], e[1]);
      const u: P = [g.el[0] - g.sp[0], g.el[1] - g.sp[1]], v: P = [g.wr[0] - g.el[0], g.wr[1] - g.el[1]];
      bend.push((u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v) || 1));
      if (a.want && (a.hand2 === 'grip' || a.hand2 === 'pinch')) {
        const ws = P2(a.want[0] + c.x, a.want[1]);
        const dist = Math.hypot(ws.x - hsP.x, ws.y - hsP.y);
        if (dist > 4 && onScreen(ws)) add('hand', f, `${c.name} ${side < 0 ? 'L' : 'R'} ${dist.toFixed(1)} px from its target`);
      }
    });
    // feet (as rig16: the ground spot unchanged = planted)
    const feet: (P | null)[] = [], ground: (P | null)[] = [];
    ([pz.legL, pz.legR] as const).forEach((l, j) => {
      if (!l?.foot) { feet.push(null); ground.push(null); return; }
      const fp = l.foot, sp = P2(c.x + fp[0], fp[1]);
      feet.push([sp.x, sp.y]); ground.push([c.x + fp[0], fp[1]]);
      local.push(fp[0], fp[1]);
      void j;
    });
    // world-space joints (in screen px at this depth's scale; the camera's own motion is not in them)
    const wj: P[] = [[hd[0], hd[1] + (c.y ?? 0)], ...([-1, 1] as const).map((sd) => { const q = handAt(c.look as Look16, pz, c.x, sd).p; return [q[0], q[1] + (c.y ?? 0)] as P; })];
    cur[c.name] = {wj, head: [hs.x, hs.y], hands, els, local, feet, ground, bend, d: c.d, x: c.x, scr: hs, s: hs.s};
    // cover: the face under the caption band or a card
    const r = S.headR * hs.s;
    if (onScreen(hs, -r) && r > 12) {
      if (inBox([hs.x, hs.y], r * 0.8, CAPTION)) add('cover', f, `${c.name}'s face under the caption`);
      for (const b of cardBoxes(t)) if (inBox([hs.x, hs.y], r * 0.8, b)) add('cover', f, `${c.name}'s face under a title card`);
    }
  }
  // people in front of a face; people passing through each other
  const names = Object.keys(cur);
  for (const a of names) for (const b of names) {
    if (a >= b) continue;
    const A = cur[a], B = cur[b];
    const dx = Math.abs(A.scr.x - B.scr.x), bodyW = 70 * Math.max(A.s, B.s);
    if (Math.abs(A.d - B.d) <= 8 && dx < bodyW && Math.abs(A.scr.y - B.scr.y) < 300 * Math.max(A.s, B.s) && onScreen(A.scr)) add('thru', f, `${a} and ${b} overlap at nearly the same depth`);
    const [front, back] = A.d < B.d ? [A, B] : [B, A], [fn, bn] = A.d < B.d ? [a, b] : [b, a];
    const r = 50 * back.s;
    if (front.d < back.d - 8 && Math.abs(front.scr.x - back.scr.x) < r + 40 * front.s && back.scr.y > front.scr.y - 40 * front.s && back.scr.y < front.scr.y + 500 * front.s && onScreen(back.scr)) add('cover', f, `${fn} in front of ${bn}'s face`);
  }
  // jumps (heads, hands, elbows) and elbow flips, against the two frames before
  if (hist.length >= 3) {
    const [pm, p0, p1] = hist.slice(-3);
    for (const n of names) {
      const Z = pm[n], A = p0[n], B = p1[n], Cc = cur[n];
      if (!A || !B || !Z) continue;
      const jerk = (i: number) => Cc.s * Math.hypot(Cc.wj[i][0] - 2 * B.wj[i][0] + A.wj[i][0], Cc.wj[i][1] - 2 * B.wj[i][1] + A.wj[i][1]); // acceleration (change of speed per frame), on screen px
      const parts: [string, number][] = [['head', jerk(0)], ['hand L', jerk(1)], ['hand R', jerk(2)]];
      for (const [k, v] of parts) if (v > ACC && onScreen({x: Cc.head[0], y: Cc.head[1]}, 100) && !nearHit(f)) add('jump', f, `${n} ${k} accel ${v.toFixed(1)} px/f²`);
      [0, 1].forEach((i) => { if (Math.sign(B.bend[i]) !== Math.sign(Cc.bend[i]) && Math.abs(B.bend[i]) > 0.15 && Math.abs(Cc.bend[i]) > 0.15) add('flip', f, `${n} elbow ${i ? 'R' : 'L'} flips`); });
    }
  }
  // feet slip; still
  if (hist.length >= 1) {
    const prev = hist[hist.length - 1];
    for (const n of names) {
      const A = prev[n], B = cur[n];
      if (!A) { if (onScreen({x: B.head[0], y: B.head[1]}, -60)) add('pop', f, `${n} appears inside the frame`); continue; }
      [0, 1].forEach((j) => {
        const ga = A.ground[j], gb = B.ground[j], fa = A.feet[j], fb = B.feet[j];
        if (ga && gb && fa && fb && Math.hypot(ga[0] - gb[0], ga[1] - gb[1]) < 0.5 && gb[1] > -3) {
          // planted: its screen spot must move only with the camera (compare against the projected ground spot)
          const drift = Math.hypot((fb[0] - fa[0]) - 0, (fb[1] - fa[1]) - 0);
          const camMove = camHist.length >= 2 ? (() => { const c0 = camHist[camHist.length - 2].cam, c1 = cam; const q0 = project(c0, gb[0], gb[1], B.d), q1 = project(c1, gb[0], gb[1], B.d); return Math.hypot(q1.x - q0.x, q1.y - q0.y); })() : 0;
          if (Math.abs(drift - camMove) > 2) add('foot', f, `${n} ${j ? 'R' : 'L'} planted foot slides ${Math.abs(drift - camMove).toFixed(1)} px`);
        }
      });
      const moved = Math.max(...B.local.map((v, i) => Math.abs(v - (A.local[i] ?? v))));
      stillRun[n] = moved < 0.3 ? (stillRun[n] ?? 0) + 1 : 0;
      if (stillRun[n] === 13 && onScreen({x: B.head[0], y: B.head[1]})) add('still', f, `${n} has not moved for 0.4 s`);
    }
    for (const n of Object.keys(prev)) if (!cur[n] && onScreen({x: prev[n].head[0], y: prev[n].head[1]}, -60)) add('pop', f, `${n} disappears inside the frame`);
  }
  // props: pops and jumps (screen position of each prop's origin)
  const pcur: Record<string, {x: number; y: number}> = {};
  const pscr: Record<string, {x: number; y: number}> = {}, pscale: Record<string, number> = {};
  for (const p of REC16.props ?? []) { const q = project(cam, p.x, p.y, p.d); pscr[p.name] = {x: q.x, y: q.y}; pcur[p.name] = {x: p.x, y: p.y}; pscale[p.name] = q.s; }
  if (propHist.length >= 1 && f > f0 + 1) {
    const prev = propHist[propHist.length - 1];
    for (const n of Object.keys(pcur)) if (!prev[n] && onScreen(pscr[n], -40) && !/^(t89)$/.test(n)) add('pop', f, `prop ${n} appears inside the frame`);
    for (const n of Object.keys(prev)) if (!pcur[n] && lastScr[n] && onScreen(lastScr[n], -40)) add('pop', f, `prop ${n} disappears inside the frame`);
    if (propHist.length >= 3) {
      const [pz0, pp] = propHist.slice(-3);
      for (const n of Object.keys(pcur)) {
        if (!prev[n] || !pp[n] || !pz0[n]) continue;
        const j = pscale[n] * Math.hypot(pcur[n].x - 2 * prev[n].x + pp[n].x, pcur[n].y - 2 * prev[n].y + pp[n].y);
        if (j > ACC && onScreen(pscr[n]) && !nearHit(f)) add('jump', f, `prop ${n} accel ${j.toFixed(1)} px/f²`);
      }
    }
  }
  propHist = [...propHist.slice(-3), pcur]; lastScr = pscr;
  hist = [...hist.slice(-3), cur];
  camHist = camHist.slice(-4);
}
// ---- report: each kind, frames grouped (DUMP=kind prints every raw line of that kind)
if (process.env.DUMP) for (const l of fails[process.env.DUMP] ?? []) console.log(l);
let total = 0;
for (const [k, list] of Object.entries(fails)) {
  total += list.length;
  console.log(`\n## ${k}: ${list.length ? `FAIL ${list.length} frame-items` : 'PASS'}`);
  const byMsg: Record<string, number[]> = {}, worst: Record<string, number> = {}, worstF: Record<string, number> = {};
  for (const l of list) { const m = l.match(/^f(\d+) \([^)]*\) (.*)$/)!; const v = Number((m[2].match(/([\d.]+) px/) ?? [0, 0])[1]); const key = m[2].replace(/[\d.]+ px(\/f[²³])?/g, '#').replace(/, zoom [\d.]+/, ''); (byMsg[key] ??= []).push(Number(m[1])); if (v >= (worst[key] ?? 0)) { worst[key] = v; worstF[key] = Number(m[1]); } }
  for (const [m, fs] of Object.entries(byMsg)) {
    const runs: string[] = []; let s = fs[0], p = fs[0];
    for (const x of [...fs.slice(1), -9]) { if (x === p + 1) { p = x; continue; } runs.push(s === p ? `${s}` : `${s}-${p}`); s = x; p = x; }
    console.log(`- ${m} (worst ${worst[m].toFixed(1)} at f${worstF[m]}): frames ${runs.join(', ')}`);
  }
}
console.log(`\nTOTAL ${total ? `FAIL (${total})` : 'PASS'}  frames ${f0}-${f1 - 1}`);
