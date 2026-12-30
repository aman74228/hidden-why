// Short #16: shared acting / holding helpers (copied from s15a.tsx for the #16 cast: Look16 / whoOf16).
import React from 'react';
import {Arm, HAND2_R, Pose, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P} from '../../flatgeo/style';
import {Cam3, W, project, scaleAt} from '../camera';
import {EASE, blinkLid} from '../motion';
import {Look16, whoOf16} from './costume16';
import {fromSpine, toSpine, track, NK} from './Story14';
import {ramp} from './kit16';
import {clamp01, fr, lerp} from './plan16';

export const F = 1 / 30;
export const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const rad = (d: number) => (d * Math.PI) / 180;
export const rotv = (p: P, deg: number): P => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
export const act = (t: number, keys: NK[]) => track(t, keys, EASE.aos);
export const soft = (t: number, keys: NK[]) => track(t, keys, EASE.inOut);

// ---------- planes and hands ----------
// a world point in plane d0 → the point in plane d1 that lands on the same screen pixel (contact across planes)
export const reproj = (cam: Cam3, p: P, d0: number, d1: number): P => {
  if (d0 === d1) return p;
  const a = project(cam, p[0], p[1], d0), s1 = scaleAt(cam, d1);
  return [cam.cx + (a.x - W / 2) / s1, (a.y - cam.hy) / s1 - cam.h];
};
// an arm aimed at a WORLD point (x, y on the ground plane of the character's depth)
// a target closer to the shoulder than 0.55 arm is pushed out on the elbow (pole) side: a hand passing by the shoulder
// goes round it, and the elbow never whips across (the push is continuous in the target, so nothing pops)
// rk (opt-in, default 0.72): how close to the shoulder a target may come before it is pushed out (0.45 for close work)
export const aim = (look: Look16, pz: Pose, x: number, wp: P, side: -1 | 1, pole: P, hand2: Arm['hand2'] = 'grip', wr = 0, rk = 0.72): Arm => {
  const who = whoOf16(look);
  // poleSoft (opt-in rig setting): the elbow changes side gradually as the hand crosses the pole line, never in one frame
  const arm: Arm = {target: pushOut(look, pz, side, toSpine(who, pz, [wp[0] - x, wp[1]]), pole, rk), pole, poleSoft: 0.25, hand: 'fist', hand2, wr};
  // QA only (scripts/qa/motion.tsx): the point the hand was asked to reach, relative to the cast's x; the rig ignores it
  return Object.assign(arm, {want: [wp[0] - x, wp[1]] as P});
};
// QA only: marks an arm whose hand holds something fixed in the world (a rail, a lever, a hand-over); motion.tsx checks that
// its hand is within 4 px of the asked point. Things drawn IN the hand (Held) follow the hand and need no mark.
export const hold = (a: Arm, on = true): Arm => (on ? Object.assign(a, {hold: true}) : a);
// aim() for a hand that HOLDS something at wp: the rig steers the wrist, so the target is corrected until the
// fist itself is on wp (three passes). Marked hold() while `on`.
export const grip = (look: Look16, pz: Pose, x: number, wp: P, side: -1 | 1, pole: P, hand2: Arm['hand2'] = 'grip', wr = 0, on = true, rk = 0.72): Arm => {
  let tg: P = wp, a = aim(look, pz, x, tg, side, pole, hand2, wr, rk);
  const err = (q: Arm) => { const h = handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: q}, x, side).p; return {h, e: Math.hypot(wp[0] - h[0], wp[1] - h[1])}; };
  let best = a, bestE = err(a).e;
  for (let i = 0; i < 4; i++) {
    const {h} = err(a);
    tg = [tg[0] + wp[0] - h[0], tg[1] + wp[1] - h[1]];
    a = aim(look, pz, x, tg, side, pole, hand2, wr, rk);
    const e = err(a).e;
    if (e < bestE) { best = a; bestE = e; } // near the shoulder a pass can overshoot: keep the closest one
  }
  a = best;
  return hold(Object.assign(a, {want: [wp[0] - x, wp[1]] as P}), on);
};
function pushOut(look: Look16, pz: Pose, side: -1 | 1, tg: P, pole: P, rk = 0.72): P {
  const who = whoOf16(look), S = SPEC[who];
  const sp = armGeom2(who, pz.turn ?? 0, side, {target: tg, pole}, pz.shrug ?? 0).sp;
  const L = S.upper + S.fore, dist = Math.hypot(tg[0] - sp[0], tg[1] - sp[1]), pn = Math.hypot(pole[0], pole[1]) || 1;
  const r = rk * L, push = Math.max(0, r - dist);
  const v: P = [tg[0] - sp[0] + (pole[0] / pn) * push, tg[1] - sp[1] + (pole[1] / pn) * push], vl = Math.hypot(v[0], v[1]) || 1;
  // never closer than r; never further than ~1.05 arm: a target out of reach is eased onto the arm's length (smooth, so the
  // hand still follows it, but it never stretches or snaps straight)
  const a0 = 0.93 * L, span = 0.12 * L, sat = vl > a0 ? a0 + span * (1 - Math.exp(-(vl - a0) / span)) : vl;
  // (the push along the pole alone is continuous; the old radial "never closer than r" rescale spun round the shoulder
  // when a hand passed it on the far side, so near the shoulder it now only eases out, up to 0.45 arm)
  const k = (vl < 0.45 * L ? lerp(0.45 * L / vl, 1, sstep(clamp01(vl / (0.45 * L)))) : 1) * (vl > a0 ? sat / vl : 1);
  return [sp[0] + v[0] * k, sp[1] + v[1] * k];
}
// the hand centre in world coords, and the hand's own rotation (for things it holds)
export const handAt = (look: Look16, pz: Pose, x: number, side: -1 | 1): {p: P; ang: number} => {
  const who = whoOf16(look), a = (side === -1 ? pz.armL : pz.armR) ?? {sh: 8, el: 6};
  const g = armGeom2(who, pz.turn ?? 0, side, a, pz.shrug ?? 0), hr = HAND2_R[who];
  const c = fromSpine(who, pz, [g.wr[0] + g.d2[0] * hr * 0.7, g.wr[1] + g.d2[1] * hr * 0.7]);
  const ang = (Math.atan2(g.d2[1], g.d2[0]) * 180) / Math.PI - 90 + Math.max(-55, Math.min(55, side * (a.wr ?? 0)));
  return {p: [c[0] + x, c[1]], ang: ang + (pz.spine ?? 0) + (pz.lean ?? 0)};
};
// a hand target that keeps the hand under / beside a held thing: the wrist sits back from the contact point
export const palm = (look: Look16, pz: Pose, x: number, contact: P, side: -1 | 1, pole: P, hand2: Arm['hand2'] = 'grip', wr = 0): Arm => {
  const who = whoOf16(look), reach = HAND2_R[who] * 0.7;
  let w: P = contact;
  for (let i = 0; i < 16; i++) {
    const a = aim(look, pz, x, w, side, pole, hand2, wr), g = armGeom2(who, pz.turn ?? 0, side, a, pz.shrug ?? 0);
    const dW = fromSpine(who, pz, [g.wr[0] + g.d2[0], g.wr[1] + g.d2[1]]), wW = fromSpine(who, pz, g.wr);
    const d2: P = [dW[0] - wW[0], dW[1] - wW[1]];
    w = [w[0] + (contact[0] - d2[0] * reach - w[0]) * 0.6, w[1] + (contact[1] - d2[1] * reach - w[1]) * 0.6];
  }
  return aim(look, pz, x, w, side, pole, hand2, wr);
};
// arm blending: one arm state eases into the next (no pops when a hand changes job). FK arms become IK targets at
// their own wrist, with the pole on their own elbow side, so the first blended frame matches the FK frame.
const _asIK = (look: Look16, pz: Pose, side: -1 | 1, a: Arm, pole: P): Arm => {
  if (a.target) return a;
  const g = armGeom2(whoOf16(look), pz.turn ?? 0, side, a, pz.shrug ?? 0);
  const m: P = [(g.sp[0] + g.wr[0]) / 2, (g.sp[1] + g.wr[1]) / 2], e: P = [g.el[0] - m[0], g.el[1] - m[1]], n = Math.hypot(e[0], e[1]) || 1;
  return {...a, target: g.wr, pole: n > 2 ? [e[0] / n, e[1] / n] : pole};
};
// the blend is done in joint angles (shoulder, elbow), so the elbow travels on its own arc and never whips across,
// however the two hand positions sit around the shoulder. Angles are lerped without wrapping (0 = hanging down), so a
// hand going from one side of the shoulder to the other passes below it, never over the head. k = 0 / 1 give the two arms exactly.
const jointAngles = (look: Look16, pz: Pose, side: -1 | 1, a: Arm) => {
  const g = armGeom2(whoOf16(look), pz.turn ?? 0, side, a, pz.shrug ?? 0);
  const ang = (dx: number, dy: number) => (Math.atan2(side * dx, dy) * 180) / Math.PI;
  const sh = ang(g.el[0] - g.sp[0], g.el[1] - g.sp[1]);
  let el = ang(g.wr[0] - g.el[0], g.wr[1] - g.el[1]) - sh;
  while (el > 180) el -= 360;
  while (el < -180) el += 360;
  return {sh, el};
};
export const blendArm = (look: Look16, pz: Pose, side: -1 | 1, a: Arm, b: Arm, k: number, _arc: P = [0, 0]): Arm => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const A = jointAngles(look, pz, side, a), B = jointAngles(look, pz, side, b);
  const base = k < 0.5 ? a : b;
  // the shoulder swings the short way round, except near a half turn (hand down ↔ hand up), where the short way would flip
  // from frame to frame: then it always goes round the outside (sh +90), never across the body
  const wrap = (d: number) => ((((d % 360) + 540) % 360) - 180);
  const dSh = (() => { const d = wrap(B.sh - A.sh); if (Math.abs(d) < 120) return d; const alt = d > 0 ? d - 360 : d + 360; const mid = (q: number) => Math.abs(wrap(A.sh + q / 2 - 90)); return mid(d) <= mid(alt) ? d : alt; })();
  return {hand: base.hand, hand2: base.hand2, sh: A.sh + dSh * k, el: A.el + wrap(B.el - A.el) * k, wr: lerp(a.wr ?? 0, b.wr ?? 0, k)};
};
export const sstep = (k: number) => k * k * (3 - 2 * k); // smoothstep: half the peak speed of the camera ease
// a base arm and timed jobs [t0, t1, arm]: each job eases in over t0 ± f and out over t1 ± f; later jobs win
// q5 (opt-in, #17 on): blend with the quintic ease (no jolt where a blend starts or ends) in place of smoothstep
export const seqArm = (look: Look16, pz: Pose, side: -1 | 1, t: number, base: Arm, jobs: [number, number, () => Arm, P?][], f = 0.15, arc0: P = [0, 0], q5 = false): Arm => {
  const e = q5 ? (k: number) => k * k * k * (k * (6 * k - 15) + 10) : sstep;
  return jobs.reduce((arm, [t0, t1, fn, arc]) => { const w = e(clamp01((t - t0 + f) / (2 * f))) * (1 - e(clamp01((t - t1 + f) / (2 * f)))); return w > 0 ? blendArm(look, pz, side, arm, fn(), w, arc ?? arc0) : arm; }, base);
};
// the shoulder in world coords
export const shoulderAt = (look: Look16, pz: Pose, x: number, side: -1 | 1): P => {
  const who = whoOf16(look), g = armGeom2(who, pz.turn ?? 0, side, {sh: 0, el: 0}, pz.shrug ?? 0), q = fromSpine(who, pz, g.sp);
  return [q[0] + x, q[1]];
};
// an arc for a hand round its shoulder (never a straight line between keys)
export const arcTo = (sh: P, A: P, B: P, k: number, lift = 0): P => {
  const a0 = Math.atan2(A[1] - sh[1], A[0] - sh[0]);
  let da = Math.atan2(B[1] - sh[1], B[0] - sh[0]) - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const r = lerp(Math.hypot(A[0] - sh[0], A[1] - sh[1]), Math.hypot(B[0] - sh[0], B[1] - sh[1]), k), an = a0 + da * k;
  return [sh[0] + Math.cos(an) * r, sh[1] + Math.sin(an) * r - lift * Math.sin(Math.PI * k)];
};
export const blinks = (frame: number, seed: number, t0 = 0) => blinkLid(frame, [1.1, 3.6, 6.3, 8.9, 11.7, 14.2].map((x) => fr(t0 + x + seed * 0.37)));
// a hand path through timed keys [t, point], eased between keys, lifted on an arc
export const keyPath = (t: number, keys: [number, P, number?][]): P => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, p1, lift = 0] = keys[i], [t0, p0] = keys[i - 1];
    if (t < t1) { const k = sstep(ramp(t, t0, t1)); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - lift * Math.sin(Math.PI * k)]; }
  }
  return keys[keys.length - 1][1];
};
// a damped spring driven by a moving anchor: x(t) = the anchor's x (world), sampled back over `win` s. Returns the bend
// (deg) the trailing thing shows: it trails behind motion, overshoots when the anchor stops, and settles.
export const springBend = (t: number, ax: (t: number) => number, o: {k?: number; z?: number; gain?: number; win?: number; max?: number; ay?: (t: number) => number} = {}) => {
  const k = o.k ?? 90, z = o.z ?? 0.18, gain = o.gain ?? 0.09, win = o.win ?? 1.6, max = o.max ?? 55, dt = 1 / 120;
  const w = Math.sqrt(k), c = 2 * z * w;
  let x = 0, v = 0, t0 = t - win;
  const acc = (q: number) => { const h = 1 / 60; return (ax(q + h) - 2 * ax(q) + ax(q - h)) / (h * h) + (o.ay ? 0.6 * ((o.ay(q + h) - 2 * o.ay(q) + o.ay(q - h)) / (h * h)) : 0); };
  for (let q = t0; q < t; q += dt) { const a = -k * x - c * v - acc(q) * gain; v += a * dt; x += v * dt; }
  return Math.max(-max, Math.min(max, x));
};

// ---------- holding (gate notes, Dec 26): props sit on the hand's grip point, fingers over the edge, text upright ----------
// the head / chest centre in world coords (for a hand on the chest, a hand holding a hat on)
export const headAt = (look: Look16, pz: Pose, x: number): P => {
  const who = whoOf16(look), S = SPEC[who], q = fromSpine(who, pz, [0, S.neckY - S.headUp]);
  return [q[0] + x, q[1]];
};
export const chestAt = (look: Look16, pz: Pose, x: number, dx = 0): P => {
  const who = whoOf16(look), S = SPEC[who], q = fromSpine(who, pz, [dx, S.torsoTop * 0.72 + S.torsoBot * 0.28]);
  return [q[0] + x, q[1]];
};
// rotation that makes a thing held in a hand stand upright in the world (text readable)
export const upr = (look: Look16, pz: Pose, x: number, side: -1 | 1) => -handAt(look, pz, x, side).ang;
// a held prop: `a` = its world rotation (0 = upright); the prop is drawn so its grip edge is at the origin, then a thumb
// and two finger pads are drawn OVER it (the fingers wrap its edge)
export const Held: React.FC<{up: number; a?: number; skin: string; dx?: number; dy?: number; r?: number; children: React.ReactNode}> = ({up, a = 0, skin, dx = 0, dy = 0, r = 15, children}) => (
  <g transform={`rotate(${up + a})`}>
    <g transform={`translate(${dx} ${dy})`}>{children}</g>
    <path d={`M ${-r * 0.75} ${-r * 0.2} q ${r * 0.1} ${-r * 0.75} ${r * 0.75} ${-r * 0.7} q ${r * 0.55} ${r * 0.1} ${r * 0.45} ${r * 0.62} q ${-r * 0.5} ${r * 0.45} ${-r * 1.2} ${r * 0.08} Z`} fill={skin} />
    <path d={`M ${-r * 0.6} ${r * 0.1} q ${r * 0.6} ${r * 0.25} ${r * 1.1} 0`} stroke="#000" strokeOpacity={0.12} strokeWidth={2} fill="none" />
  </g>
);
// walking: the step count (continuous) and how much the body is walking now (0..1), for arm swing
export const walkPhase = (t: number, segs: [number, number, number, number?][]) => {
  let p = 0, env = 0;
  for (const [t0, , n, dur = 0.32] of segs) {
    p += Math.max(0, Math.min(n, (t - t0) / dur));
    env = Math.max(env, sstep(clamp01((t - t0 + 0.05) / 0.2)) * (1 - sstep(clamp01((t - (t0 + n * dur) + 0.05) / 0.3))));
  }
  return {p, env, swing: Math.cos(Math.PI * p) * env};
};
// a natural blink + breath + small weight shift, each on its own clock (no frozen poses)
export const alive = (t: number, seed: number) => ({
  sway: 3 * Math.sin(t * 0.9 + seed * 1.7) + 1.5 * Math.sin(t * 2.3 + seed),
  nod: 2 * Math.sin(t * 1.3 + seed * 2.1),
  tilt: 2 * Math.sin(t * 0.7 + seed * 0.9),
});
export const SKIN16 = {vik: '#B57A54'};
import {PAL} from '../../flatgeo/style';
import {palOf16} from './costume16';
export const skinOf = (look: Look16) => palOf16(look)?.skin ?? PAL[whoOf16(look)].skin;
// after a stride stops, the trailing foot (smaller x when walking right, dir = 1) steps in to a planted stance at ±w
export const plantStep = <L extends {legL?: {foot?: P}; legR?: {foot?: P}}>(legs: L, t: number, t0: number, dur: number, w: number, dir: 1 | -1 = 1): L => {
  const k = sstep(clamp01((t - t0) / dur));
  if (k <= 0) return legs;
  const fl = legs.legL?.foot, fr = legs.legR?.foot;
  if (!fl || !fr) return legs;
  const rearIsL = dir > 0 ? fl[0] <= fr[0] : fl[0] >= fr[0];
  const rear = rearIsL ? fl : fr, front = rearIsL ? fr : fl;
  const tgtF = dir * w, tgtR = -dir * w;
  // the front foot pivots in place to its stance (no slide: it moves only while the rear foot is up, a weight shift)
  const nf: P = [lerp(front[0], tgtF, k * 0.0 + (Math.abs(front[0] - tgtF) < 30 ? k : 0)), front[1]];
  const nr: P = [lerp(rear[0], tgtR + (front[0] - tgtF) * (1 - (Math.abs(front[0] - tgtF) < 30 ? 1 : 0)), k), rear[1] - 22 * Math.sin(Math.PI * k)];
  return rearIsL ? {...legs, legL: {...legs.legL, foot: nr}, legR: {...legs.legR, foot: nf}} : {...legs, legL: {...legs.legL, foot: nf}, legR: {...legs.legR, foot: nr}};
};
// sitting (rig v2): the hips drop onto a seat of height `seat`, the feet plant forward (dir = the way the body faces),
// k = 0 standing .. 1 seated. Hips go back a little as they drop (no straight-down plop)
export const sitLegs = (look: Look16, k: number, dir: 1 | -1, seat = 110, lean = 8) => {
  const S = SPEC[whoOf16(look)], drop = Math.max(0, -S.hipY - seat - 14) * k;
  const fx = dir * (S.thigh * 0.95) * k;
  return {pelvis: [-dir * 14 * Math.sin(Math.PI * k) - dir * 6 * k, drop] as P, legL: {hip: 0, knee: 0, foot: [fx - 16, 0] as P}, legR: {hip: 0, knee: 0, foot: [fx + 16, 0] as P}, spine: dir * lean * k};
};
