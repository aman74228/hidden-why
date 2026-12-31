// #17 every-frame motion QA (the user's list, Dec 30 2026). Renders each frame's React tree with recording on (no pixels),
// projects every joint, hand, foot, head and prop to the screen, and FAILS on:
//   hand   a hand more than 4 px from the thing it holds (arms marked hold(): rails, lever, hand-overs; things drawn in
//          the hand follow it by construction)
//   foot   a planted foot sliding more than 2 px
//   jump   a head or hand whose acceleration changes by > 40 body units/frame^3 in one frame (its own motion), a prop by
//          > 40 screen px/frame^3,
//          or a camera KINK (an acceleration spike > 8 px/frame^2 and 2.5x the frames 2-4 away); hits on the command line are allowed
//   flip   an elbow flipping its bend direction in one frame
//   thru   two people at (almost) the same depth overlapping on screen (passing through each other)
//   pop    a person or prop appearing / disappearing while inside the frame
//   still  a person with no joint moving (body space) for more than 0.4 s
//   cover  a face under the caption band, a title card, or a person in front of it
// "Mostly empty frame" needs pixels: scripts/qa/empty.py on the rendered frames.
// Usage: npx tsx scripts/qa/motion.tsx <from s> <to s> [hits: "t1,t2,..."]   (hits = contact times where a jump is allowed)
import React from 'react';
import {FRAME as FRAME17} from '../../src/cine/scenes/plan17';
import {HITS_S1} from '../../src/cine/scenes/s17a';
import {HITS_P1} from '../../src/cine/scenes/s17p1';
import {HITS_P3} from '../../src/cine/scenes/s17p3';
import {ARCH0, HITS_P4, M0, M1} from '../../src/cine/scenes/s17p4';
import {renderToString} from 'react-dom/server';
import {SPEC, armGeom2, Pose, Arm} from '../../src/flatgeo/Rig';
import {Cam3, project} from '../../src/cine/camera';
import {StoryFrame17} from '../../src/cine/scenes/Story17';
import {REC16} from '../../src/cine/scenes/kit16';
import {whoOf16, Look16} from '../../src/cine/scenes/costume16';
import {handAt, headAt} from '../../src/cine/scenes/h16';
import {fromSpine} from '../../src/cine/scenes/Story14';
import {T, CAP_AT, SC, WORDS as WORDS17} from '../../src/cine/scenes/plan17';

type P = [number, number];
const W = 1080, H = 1920, FPS = 30;
const [a0, a1] = [Number(process.argv[2] ?? 0), Number(process.argv[3] ?? 21.233)];
// hits: "t" or "t+dur" (a landing and its recoil); a jerk from 0.07 s before a hit to 0.07 s after its end is caused
const hits: number[][] = (process.argv[4] ?? '').split(',').filter(Boolean).map((h) => h.split('+').map(Number));
hits.push(...HITS_S1, ...HITS_P1, ...HITS_P3, ...HITS_P4); // the scenes' own contact moments (landings, stamps)
// the brief's planned hard cuts (43.3 police door, 59.6 ferry, plus any Part 4 cut): everything may change at a cut, so the
// frames from the cut to 3 after it are not compared with the frames before it (jerks, pops, camera kinks)
const CUTS = [SC.shame, SC.s6, ARCH0, M0, M1]; // the hard cuts, and Part 4's dissolve (paper tower → real tower)
const atCut = (f: number) => CUTS.some((c) => f >= Math.round(c * FPS) && f <= Math.round(c * FPS) + 3);
const nearHit = (f: number) => atCut(f) || hits.some(([h, d = 0]) => f / FPS > h - 0.07 && f / FPS < h + d + 0.07);
const f0 = Math.round(a0 * FPS), f1 = Math.round(a1 * FPS);
const who = (look: string) => whoOf16(look as Look16) as 'vik' | 'gus' | 'nik';
// flip: the rig's straightest arm still reads |bend| 0.18 (about 10°), so an elbow passing through straight changes sign
// between ±0.18: that is the arm straightening, not a flip. Only a sign change with both sides above 0.22 is flagged.
const fails: Record<string, string[]> = {hand: [], foot: [], jump: [], flip: [], thru: [], pop: [], still: [], cover: []};
const add = (k: string, f: number, msg: string) => fails[k].push(`f${f} (${(f / FPS).toFixed(2)} s) ${msg}`);
const onScreen = (p: {x: number; y: number}, m = 0) => p.x > -m && p.x < W + m && p.y > -m && p.y < H + m;
type Rec = {wj: P[]; head: P; hands: (P | null)[]; els: P[]; local: number[]; feet: (P | null)[]; ground: (P | null)[]; bend: number[]; d: number; x: number; scr: {x: number; y: number}; s: number};
let hist: Record<string, Rec>[] = []; // the last frames, newest last
let propHist: Record<string, {x: number; y: number}>[] = [];
let lastScr: Record<string, {x: number; y: number}> = {};
let camHist: {X: number; Y: number; cam: Cam3}[] = [];
const camJ: {f: number; p: number; z: number}[] = []; // the camera's jerk per frame (kinks are judged after the loop)
const stillRun: Record<string, number> = {};
const gripsOK = new Set<number>(); // frames with a hold hand on its target
// props handed INTO a hand (drawn there from this frame on): their disappearance is a hand-over, if a hand holds it then
const HANDED = new Set(['cane']);
const stillHist: Record<string, number[][]> = {};
const JT = Number(process.env.JT ?? 40); // body units (Vik is 520 tall) per frame^3 for people; screen px/f^3 for props: the
// acceleration changing by more than this in one frame reads as a pop (a walk's arm swing is ~4; a hand crossing 300 u in
// 0.36 s on a quintic is ~25; the same in 0.2 s is ~140)
const cardBoxes = (t: number) => {
  const b: [number, number, number, number][] = [];
  if (t < T('tower', 1)) b.push([260, 120, 820, 330]); // the hook card (top)
  if (t > T('twenty') - 0.1 && t < T('now') - 0.1) b.push([300, 170, 780, 370]); // 20 YEARS
  return b;
};
// the caption band: centred at FRAME.caption (fraction of the height), ~110 px tall, the middle 420 px
// the caption shown at t starts at the last word begun by t; its height follows the film's own CAP_AT
const capY = (t: number) => { let t0 = 0; for (const w of WORDS17) if (w.start <= t) t0 = w.start; return CAP_AT(t0) * 1920; };
const CAPTION = (t: number): [number, number, number, number] => [330, capY(t) - 55, 750, capY(t) + 55];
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
    const ax = q[3].x - 2 * q[2].x + q[1].x, ay = q[3].y - 2 * q[2].y + q[1].y;
    const az = Math.abs(Math.log(q[3].s) - 2 * Math.log(q[2].s) + Math.log(q[1].s));
    camJ.push({f, p: Math.hypot(ax, ay), z: az}); void jx; void jy; void js;
  }
  // ---- the cast
  for (const c of REC16.cast as {name: string; look: string; x: number; d: number; y: number; pose: Pose}[]) {
    if (process.env.TRACE === c.name + 'P') { const p = c.pose; console.log('POSE', f, c.x.toFixed(1), c.y, JSON.stringify({pel: p.pelvis, nod: p.headNod, lean: p.lean, sp: p.spine, sh: p.shrug, turn: p.turn, tilt: p.headTilt, ht: p.headTurn, br: p.breathe})); }
    const w = who(c.look), pz = c.pose, S = SPEC[w];
    const P2 = (wx: number, wy: number) => project(cam, wx, wy + (c.y ?? 0), c.d);
    const hd = headAt(c.look as Look16, pz, c.x), hs = P2(hd[0], hd[1]);
    const hands: (P | null)[] = [], els: P[] = [], bend: number[] = [], local: number[] = [hd[0] - c.x, hd[1]];
    ([-1, 1] as const).forEach((side) => {
      const a = ((side === -1 ? pz.armL : pz.armR) ?? {sh: 8, el: 6}) as Arm & {want?: P; hold?: boolean};
      const g = armGeom2(w, pz.turn ?? 0, side, a, pz.shrug ?? 0);
      const hp = handAt(c.look as Look16, pz, c.x, side).p, hsP = P2(hp[0], hp[1]);
      hands.push([hsP.x, hsP.y]);
      if (process.env.TRACE === c.name + (side < 0 ? 'L' : 'R')) console.log('TRACE', f, 'bend', ((u0: P, v0: P) => ((u0[0] * v0[1] - u0[1] * v0[0]) / (Math.hypot(...u0) * Math.hypot(...v0) || 1)).toFixed(2))([g.el[0] - g.sp[0], g.el[1] - g.sp[1]], [g.wr[0] - g.el[0], g.wr[1] - g.el[1]]), 'hand', hsP.x.toFixed(0), hsP.y.toFixed(0), 'sh', (a.sh ?? NaN).toFixed?.(0), 'el', (a.el ?? NaN).toFixed?.(0), 'tg', a.target ? a.target.map((v) => v.toFixed(0)).join(',') : '-', 'turn', (pz.turn ?? 0).toFixed(2));
      const e = fromSpine(w, pz, g.el), es = P2(e[0] + c.x, e[1]);
      els.push([es.x, es.y]);
      local.push(hp[0] - c.x, hp[1], e[0], e[1]);
      const u: P = [g.el[0] - g.sp[0], g.el[1] - g.sp[1]], v: P = [g.wr[0] - g.el[0], g.wr[1] - g.el[1]];
      bend.push((u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v) || 1));
      if (a.want && a.hold) {
        const ws = P2(a.want[0] + c.x, a.want[1]);
        const dist = Math.hypot(ws.x - hsP.x, ws.y - hsP.y);
        if (process.env.MARK && Number(process.env.MARK) === f) console.log('MARK', c.name, side, 'hand', hsP.x.toFixed(0), hsP.y.toFixed(0), 'want', ws.x.toFixed(0), ws.y.toFixed(0));
        if (dist <= 4) gripsOK.add(f);
        if (dist > 4 && onScreen(ws)) add('hand', f, `${c.name} ${side < 0 ? 'L' : 'R'} ${dist.toFixed(1)} px from its target`);
      }
    });
    // feet (as rig16: the ground spot unchanged = planted)
    const feet: (P | null)[] = [], ground: (P | null)[] = [];
    ([pz.legL, pz.legR] as const).forEach((l, j) => {
      if (!l?.foot) { feet.push(null); ground.push(null); return; }
      const fp = l.foot, sp = P2(c.x + fp[0], fp[1]);
      feet.push([sp.x, sp.y]); ground.push([c.x + fp[0], fp[1] + (c.y ?? 0)]);
      local.push(fp[0], fp[1]);
      void j;
    });
    // world-space joints (in screen px at this depth's scale; the camera's own motion is not in them)
    const wj: P[] = [[hd[0], hd[1] + (c.y ?? 0)], ...([-1, 1] as const).map((sd) => { const q = handAt(c.look as Look16, pz, c.x, sd).p; return [q[0], q[1] + (c.y ?? 0)] as P; })];
    cur[c.name] = {wj, head: [hs.x, hs.y], hands, els, local, feet, ground, bend, d: c.d, x: c.x, scr: hs, s: hs.s};
    if (process.env.PROBE && process.env.PROBE.split(',').includes(c.name)) console.log('PROBE', f, c.name, 'head', hs.x.toFixed(0), hs.y.toFixed(0), 's', hs.s.toFixed(2), 'd', c.d.toFixed(1), 'cap', capY(t).toFixed(0));
    // cover: the face under the caption band or a card
    const r = S.headR * hs.s;
    if (onScreen(hs, -r) && r > 12) {
      if (inBox([hs.x, hs.y], r * 0.8, CAPTION(t))) add('cover', f, `${c.name}'s face under the caption`);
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
    if (front.d < back.d - 4 && Math.abs(front.scr.x - back.scr.x) < r + 40 * front.s && back.scr.y > front.scr.y - 40 * front.s && back.scr.y < front.scr.y + 500 * front.s && onScreen(back.scr)) add('cover', f, `${fn} in front of ${bn}'s face`);
  }
  // jumps (heads, hands, elbows) and elbow flips, against the two frames before
  if (hist.length >= 3) {
    const [pm, p0, p1] = hist.slice(-3);
    for (const n of names) {
      const Z = pm[n], A = p0[n], B = p1[n], Cc = cur[n];
      if (!A || !B || !Z) continue;
      const jerk = (i: number) => Math.hypot(Cc.wj[i][0] - 3 * B.wj[i][0] + 3 * A.wj[i][0] - Z.wj[i][0], Cc.wj[i][1] - 3 * B.wj[i][1] + 3 * A.wj[i][1] - Z.wj[i][1]); // jerk: the change of acceleration in one frame, in BODY units (world px at the figure's depth: a close-up does not make a gesture rougher)
      const parts: [string, number][] = [['head', jerk(0)], ['hand L', jerk(1)], ['hand R', jerk(2)]];
      if (process.env.TRACE === n + 'H') console.log('HEAD', f, Cc.wj[0].map((v) => v.toFixed(1)).join(','), 'jerk', jerk(0).toFixed(1));
      for (const [k, v] of parts) if (v > JT && Cc.s > 0.05 && onScreen({x: Cc.head[0], y: Cc.head[1]}, 100) && !nearHit(f)) add('jump', f, `${n} ${k} jerk ${v.toFixed(1)} u/f³`);
      [0, 1].forEach((i) => { if (Math.sign(B.bend[i]) !== Math.sign(Cc.bend[i]) && Math.abs(B.bend[i]) > 0.22 && Math.abs(Cc.bend[i]) > 0.22 && onScreen({x: Cc.head[0], y: Cc.head[1]}, 100)) add('flip', f, `${n} elbow ${i ? 'R' : 'L'} flips`); });
    }
  }
  // feet slip; still
  if (hist.length >= 1) {
    const prev = hist[hist.length - 1];
    for (const n of names) {
      const A = prev[n], B = cur[n];
      if (!A) { if (onScreen({x: B.head[0], y: B.head[1]}, -60)) !atCut(f) && add('pop', f, `${n} appears inside the frame`); continue; }
      [0, 1].forEach((j) => {
        const ga = A.ground[j], gb = B.ground[j], fa = A.feet[j], fb = B.feet[j];
        if (ga && gb && fa && fb && Math.hypot(ga[0] - gb[0], ga[1] - gb[1]) < 0.5 && gb[1] > -3) {
          // planted: its screen spot must move only with the camera (compare against the projected ground spot)
          const drift = Math.hypot((fb[0] - fa[0]) - 0, (fb[1] - fa[1]) - 0);
          const camMove = camHist.length >= 2 ? (() => { const c0 = camHist[camHist.length - 2].cam, c1 = cam; const q0 = project(c0, gb[0], gb[1], B.d), q1 = project(c1, gb[0], gb[1], B.d); return Math.hypot(q1.x - q0.x, q1.y - q0.y); })() : 0;
          if (Math.abs(drift - camMove) > 2) add('foot', f, `${n} ${j ? 'R' : 'L'} planted foot slides ${Math.abs(drift - camMove).toFixed(1)} px`);
        }
      });
      // completely still: over the last 13 frames (0.4 s) no joint value ranges by more than 0.5 (a slow breath ranges more)
      (stillHist[n] ??= []).push(B.local); if (stillHist[n].length > 13) stillHist[n].shift();
      const H13 = stillHist[n], range = H13.length < 13 ? Infinity : Math.max(...B.local.map((_, i) => Math.max(...H13.map((l) => l[i] ?? 0)) - Math.min(...H13.map((l) => l[i] ?? 0))));
      stillRun[n] = range < 0.5 ? (stillRun[n] ?? 0) + 1 : 0;
      if (stillRun[n] === 1 && onScreen({x: B.head[0], y: B.head[1]})) add('still', f, `${n} has not moved for 0.4 s`);
    }
    for (const n of Object.keys(prev)) if (!cur[n] && onScreen({x: prev[n].head[0], y: prev[n].head[1]}, -60)) !atCut(f) && add('pop', f, `${n} disappears inside the frame`);
  }
  // props: pops and jumps (screen position of each prop's origin)
  const pcur: Record<string, {x: number; y: number}> = {};
  const pscr: Record<string, {x: number; y: number}> = {}, pscale: Record<string, number> = {};
  for (const p of REC16.props ?? []) { const q = project(cam, p.x, p.y, p.d); pscr[p.name] = {x: q.x, y: q.y}; pcur[p.name] = {x: p.x, y: p.y}; pscale[p.name] = q.s; }
  if (propHist.length >= 1 && f > f0 + 1) {
    const prev = propHist[propHist.length - 1];
    for (const n of Object.keys(pcur)) if (!prev[n] && onScreen(pscr[n], -40) && !/^(t89)$/.test(n)) !atCut(f) && add('pop', f, `prop ${n} appears inside the frame`);
    // t89 (the 1889 paint layer) is revealed by a rising paint line and removed only after it has faded to opacity 0
    for (const n of Object.keys(prev)) if (!pcur[n] && lastScr[n] && onScreen(lastScr[n], -40) && !/^(t89)$/.test(n) && !(HANDED.has(n) && gripsOK.has(f))) !atCut(f) && add('pop', f, `prop ${n} disappears inside the frame`);
    if (propHist.length >= 3) {
      const [pz0, pp] = propHist.slice(-3);
      for (const n of Object.keys(pcur)) {
        if (!prev[n] || !pp[n] || !pz0[n]) continue;
        const j = pscale[n] * Math.hypot(pcur[n].x - 3 * prev[n].x + 3 * pp[n].x - pz0[n].x, pcur[n].y - 3 * prev[n].y + 3 * pp[n].y - pz0[n].y);
        if (j > JT && onScreen(pscr[n]) && !nearHit(f)) add('jump', f, `prop ${n} jerk ${j.toFixed(1)} px/f³`);
      }
    }
  }
  propHist = [...propHist.slice(-3), pcur]; lastScr = pscr;
  hist = [...hist.slice(-3), cur];
  camHist = camHist.slice(-4);
}
// ---- the camera: a KINK is an acceleration spike in one frame, well above the frames 2-4 away on both sides (a speed step:
// an abrupt start, stop or switch). A smooth move, however fast, has broad, even acceleration and passes.
camJ.forEach((c, i) => {
  const near = camJ.filter((o) => Math.abs(o.f - c.f) >= 2 && Math.abs(o.f - c.f) <= 4);
  if (near.length < 4 || nearHit(c.f)) return;
  const mp = Math.max(...near.map((o) => o.p)), mz = Math.max(...near.map((o) => o.z));
  const kp = c.p > 8 && c.p > 2.5 * mp, kz = c.z > 0.01 && c.z > 2.5 * mz;
  if ((kp || kz) && !atCut(c.f)) add('jump', c.f, `camera kink ${c.p.toFixed(1)} px/f² (around ${mp.toFixed(1)}), zoom ${c.z.toFixed(4)} (around ${mz.toFixed(4)})`);
  void i;
});
// ---- report: each kind, frames grouped (DUMP=kind prints every raw line of that kind)
if (process.env.DUMP) for (const l of fails[process.env.DUMP] ?? []) console.log(l);
let total = 0;
for (const [k, list] of Object.entries(fails)) {
  total += list.length;
  console.log(`\n## ${k}: ${list.length ? `FAIL ${list.length} frame-items` : 'PASS'}`);
  const byMsg: Record<string, number[]> = {}, worst: Record<string, number> = {}, worstF: Record<string, number> = {};
  for (const l of list) { const m = l.match(/^f(\d+) \([^)]*\) (.*)$/)!; const v = Number((m[2].match(/([\d.]+) (?:px|u)/) ?? [0, 0])[1]); const key = m[2].replace(/[\d.]+ (?:px|u)(\/f[²³])?/g, '#').replace(/, zoom [\d.]+/, ''); (byMsg[key] ??= []).push(Number(m[1])); if (v >= (worst[key] ?? 0)) { worst[key] = v; worstF[key] = Number(m[1]); } }
  for (const [m, fs] of Object.entries(byMsg)) {
    const runs: string[] = []; let s = fs[0], p = fs[0];
    for (const x of [...fs.slice(1), -9]) { if (x === p + 1) { p = x; continue; } runs.push(s === p ? `${s}` : `${s}-${p}`); s = x; p = x; }
    console.log(`- ${m} (worst ${worst[m].toFixed(1)} at f${worstF[m]}): frames ${runs.join(', ')}`);
  }
}
console.log(`\nTOTAL ${total ? `FAIL (${total})` : 'PASS'}  frames ${f0}-${f1 - 1}`);
