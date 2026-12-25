// Short #15: shared acting / holding helpers and the two FULLY animated gate scenes.
//  scene 1 (0 – SC.s2) "the mad act": the purse slap, coins in the air that bounce and lie still, the jar tower that
//         leans jar by jar, the sixth jar from under the counter, Vik stepping under it, the town staring.
//  scene 4 (SC.s4 – SC.s5) "Gus shows him": night dock, one lantern. 15¢ here (chalk on the barrel, a small pile),
//         49¢ there (the slate on the ship, a tall pile), the jar moved between them, the hold, the coins plopping.
import React from 'react';
import {Arm, HAND2_R, Pose, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P, Who} from '../../flatgeo/style';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {EASE, blinkLid} from '../motion';
import {path, impact} from '../moves';
import {Plane} from '../Stage';
import {Lit} from '../light';
import {hash, kick, pendulum, toss} from '../physics';
import {
  BlackCart, C15, ChalkOn, Coin, CoinK, DockBoards, FlatCoin, JAR, Jar, Label, LampGlow, MooringPost, Barrel, Plop, Purse, Ripple, Slate, Steamer, Crate, Chalk,
} from '../props15';
import {Look15, whoOf15} from './costume15';
import {fromSpine, stride, toSpine, track, NK} from './Story14';
import {Cast15, Light15, Prop15, REC15, body15, breath, person15, ramp, sm} from './kit15';
import {DOCK, SC, STALL, SHOP, T, TE, clamp01, duo, fr, lerp, on} from './plan15';

export type R15 = {
  world: 'town' | 'shop' | 'hall' | 'abroad' | 'sea' | 'works' | 'factory'; light: Light15; cam: Cam3; body: React.ReactNode;
  set?: React.ReactNode; fg?: React.ReactNode; kick?: string; card?: boolean; close?: boolean; zoom?: {at: P; k: number};
};
const F = 1 / 30;
export const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const rad = (d: number) => (d * Math.PI) / 180;
const rotv = (p: P, deg: number): P => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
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
export const aim = (look: Look15, pz: Pose, x: number, wp: P, side: -1 | 1, pole: P, hand2: Arm['hand2'] = 'grip', wr = 0): Arm => {
  const who = whoOf15(look);
  return {target: pushOut(look, pz, side, toSpine(who, pz, [wp[0] - x, wp[1]]), pole), pole, hand: 'fist', hand2, wr};
};
function pushOut(look: Look15, pz: Pose, side: -1 | 1, tg: P, pole: P): P {
  const who = whoOf15(look), S = SPEC[who];
  const sp = armGeom2(who, pz.turn ?? 0, side, {target: tg, pole}, pz.shrug ?? 0).sp;
  const L = S.upper + S.fore, dist = Math.hypot(tg[0] - sp[0], tg[1] - sp[1]), pn = Math.hypot(pole[0], pole[1]) || 1;
  const r = 0.72 * L, push = Math.max(0, r - dist);
  const v: P = [tg[0] - sp[0] + (pole[0] / pn) * push, tg[1] - sp[1] + (pole[1] / pn) * push], vl = Math.hypot(v[0], v[1]) || 1;
  const k = Math.max(1, r / vl); // never closer than r: out along the line from the shoulder, leaning to the elbow side
  return [sp[0] + v[0] * k, sp[1] + v[1] * k];
}
// the hand centre in world coords, and the hand's own rotation (for things it holds)
export const handAt = (look: Look15, pz: Pose, x: number, side: -1 | 1): {p: P; ang: number} => {
  const who = whoOf15(look), a = (side === -1 ? pz.armL : pz.armR) ?? {sh: 8, el: 6};
  const g = armGeom2(who, pz.turn ?? 0, side, a, pz.shrug ?? 0), hr = HAND2_R[who];
  const c = fromSpine(who, pz, [g.wr[0] + g.d2[0] * hr * 0.7, g.wr[1] + g.d2[1] * hr * 0.7]);
  const ang = (Math.atan2(g.d2[1], g.d2[0]) * 180) / Math.PI - 90 + Math.max(-55, Math.min(55, side * (a.wr ?? 0)));
  return {p: [c[0] + x, c[1]], ang: ang + (pz.spine ?? 0) + (pz.lean ?? 0)};
};
// a hand target that keeps the hand under / beside a held thing: the wrist sits back from the contact point
export const palm = (look: Look15, pz: Pose, x: number, contact: P, side: -1 | 1, pole: P, hand2: Arm['hand2'] = 'grip', wr = 0): Arm => {
  const who = whoOf15(look), reach = HAND2_R[who] * 0.7;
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
const _asIK = (look: Look15, pz: Pose, side: -1 | 1, a: Arm, pole: P): Arm => {
  if (a.target) return a;
  const g = armGeom2(whoOf15(look), pz.turn ?? 0, side, a, pz.shrug ?? 0);
  const m: P = [(g.sp[0] + g.wr[0]) / 2, (g.sp[1] + g.wr[1]) / 2], e: P = [g.el[0] - m[0], g.el[1] - m[1]], n = Math.hypot(e[0], e[1]) || 1;
  return {...a, target: g.wr, pole: n > 2 ? [e[0] / n, e[1] / n] : pole};
};
// the blend is done in joint angles (shoulder, elbow), so the elbow travels on its own arc and never whips across,
// however the two hand positions sit around the shoulder. Angles are lerped without wrapping (0 = hanging down), so a
// hand going from one side of the shoulder to the other passes below it, never over the head. k = 0 / 1 give the two arms exactly.
const jointAngles = (look: Look15, pz: Pose, side: -1 | 1, a: Arm) => {
  const g = armGeom2(whoOf15(look), pz.turn ?? 0, side, a, pz.shrug ?? 0);
  const ang = (dx: number, dy: number) => (Math.atan2(side * dx, dy) * 180) / Math.PI;
  const sh = ang(g.el[0] - g.sp[0], g.el[1] - g.sp[1]);
  let el = ang(g.wr[0] - g.el[0], g.wr[1] - g.el[1]) - sh;
  while (el > 180) el -= 360;
  while (el < -180) el += 360;
  return {sh, el};
};
export const blendArm = (look: Look15, pz: Pose, side: -1 | 1, a: Arm, b: Arm, k: number, _arc: P = [0, 0]): Arm => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const A = jointAngles(look, pz, side, a), B = jointAngles(look, pz, side, b);
  const base = k < 0.5 ? a : b;
  return {hand: base.hand, hand2: base.hand2, sh: lerp(A.sh, B.sh, k), el: lerp(A.el, B.el, k), wr: lerp(a.wr ?? 0, b.wr ?? 0, k)};
};
const sstep = (k: number) => k * k * (3 - 2 * k); // smoothstep: half the peak speed of the camera ease
// a base arm and timed jobs [t0, t1, arm]: each job eases in over t0 ± f and out over t1 ± f; later jobs win
export const seqArm = (look: Look15, pz: Pose, side: -1 | 1, t: number, base: Arm, jobs: [number, number, () => Arm, P?][], f = 0.15, arc0: P = [0, 0]): Arm =>
  jobs.reduce((arm, [t0, t1, fn, arc]) => { const w = sstep(clamp01((t - t0 + f) / (2 * f))) * (1 - sstep(clamp01((t - t1 + f) / (2 * f)))); return w > 0 ? blendArm(look, pz, side, arm, fn(), w, arc ?? arc0) : arm; }, base);
// the shoulder in world coords
export const shoulderAt = (look: Look15, pz: Pose, x: number, side: -1 | 1): P => {
  const who = whoOf15(look), g = armGeom2(who, pz.turn ?? 0, side, {sh: 0, el: 0}, pz.shrug ?? 0), q = fromSpine(who, pz, g.sp);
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

// ---------- jars drawn in the world ----------
export const JS = 0.78; // a pound jar's size in the world (the props' JAR is drawn at 1)
export const JARH = (JAR.h + 6) * JS; // one jar's height in a stack
export const WJar: React.FC<{p: P; a?: number; label?: Label; s?: number; peel?: number}> = ({p, a = 0, label = 'black', s = JS, peel}) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${a})`}><Jar label={label} s={s} peel={peel} /></g>
);
// a tower of separate jars: base point + absolute angle of each jar (deg); slide moves the top jar on its seat
export const towerPts = (base: P, abs: number[], slide = 0) => {
  const pts: P[] = [base];
  for (let i = 1; i < abs.length; i++) { const v = rotv([0, -JARH], abs[i - 1]); pts.push([pts[i - 1][0] + v[0], pts[i - 1][1] + v[1]]); }
  const n = abs.length - 1, sv = rotv([slide, 0], abs[n]);
  pts[n] = [pts[n][0] + sv[0], pts[n][1] + sv[1]];
  return pts;
};
export const Tower: React.FC<{base: P; abs: number[]; slide?: number; label?: Label}> = ({base, abs, slide = 0, label = 'black'}) => {
  const pts = towerPts(base, abs, slide);
  return <>{pts.map((p, i) => <WJar key={i} p={p} a={abs[i]} label={label} />)}</>;
};
// a coin pile whose height scales with its coins (CoinPile's step is fixed)
export const Pile: React.FC<{n: number; r?: number; k?: CoinK; seed?: number}> = ({n, r = 16, k = 'copper', seed = 0}) => (
  <g>{Array.from({length: n}).map((_, i) => <g key={i} transform={`translate(${(hash(i, 4 + seed) - 0.5) * r * 0.35} ${-i * r * 0.42})`}><FlatCoin r={r} k={i % 4 === 3 ? 'nickel' : k} /></g>)}</g>
);
// a flying coin: spins on edge in the air, lies flat once it has stopped
export const FlyCoin: React.FC<{x: number; y: number; a: number; flat: boolean; r: number; k: CoinK}> = ({x, y, a, flat, r, k}) => (
  <g transform={`translate(${x} ${y})`}>{flat ? <FlatCoin r={r} k={k} /> : <g transform={`translate(0 ${-r * 0.5})`}><Coin r={r} k={k} a={a} /></g>}</g>
);

// ====================================================================================================================
// SCENE 1: the mad act. Town street, day. One take.
// ====================================================================================================================
export const V1 = {x: -100, d: 0}; // Vik at the cart's right end
export const MAN1 = {x0: -780, x: -318, d: 54}; // the cart seller, behind the cart (his legs behind its skirt)
const CART_TOP = -210, CART_D = STALL.d;
export const FR1_15 = duo(-430, 170, {maxH: 640});
const C1b = duo(-470, 140, {maxH: 660});
const C1c = duo(-360, 120, {maxH: 640});
const C1d = duo(-900, 690, {maxH: 760, d: 250});
const CROWD1: {look: Look15; x: number; d: number; turn: number}[] = [
  {look: 't1', x: -860, d: 280, turn: 0.45}, {look: 't2', x: -720, d: 250, turn: 0.4}, {look: 'nik', x: -590, d: 170, turn: 0.5},
  {look: 't3', x: 360, d: 260, turn: -0.4}, {look: 't4', x: 490, d: 290, turn: -0.45}, {look: 't5', x: 620, d: 250, turn: -0.5},
];
// the slap (t = -0.12): coins jump out of the purse mouth, bounce on the boards and lie still
const SLAP = -0.2;
const MOUTH: P = [-252, CART_TOP - 10];
const COINS1 = Array.from({length: 9}, (_, i) => ({
  r: 14 + 6 * hash(i, 1), k: (i % 3 === 0 ? 'nickel' : i % 4 === 1 ? 'gold' : 'copper') as CoinK,
  p0: [MOUTH[0] + (hash(i, 2) - 0.5) * 34, MOUTH[1] - 4] as P, v0: [(hash(i, 3) - 0.6) * 520, -(520 + 380 * hash(i, 4))] as P, spin: 480 + 700 * hash(i, 5),
}));
const LAST = 2.1; // the last coin falls out of the shaken purse; it lands on "coins"

// Vik in scene 1 (also used for the loop's last seconds in scene 8: t < 0 is the run-up to the slap)
export const vik1 = (t: number, frame: number) => {
  const st = stride(t, V1.x, [[7.02, V1.x + 10, 2, 0.2]], 24);
  const x = st.x;
  const turn = act(t, [[0, -0.3], [5.75, -0.42, 0.25], [6.5, -0.25, 0.4], [7.6, -0.12, 0.4]]);
  const step = sm(t, 7.0, 7.45) * (1 - 0.6 * sm(t, 7.6, 8.1));
  const pose: Pose = {
    turn, lean: act(t, [[-1, -2], [-0.3, -2], [SLAP, -6, 0.1], [0.4, -4, 0.3], [2.6, -1, 0.4], [5.75, 7, 0.3], [6.1, -4, 0.35], [6.95, 5, 0.15], [7.2, 4, 0.3], [7.8, 0, 0.4]]),
    breathe: breath(t, 6), squash: 1 - 0.03 * kick(t - SLAP, {rise: 0.04, damp: 6, w: 9}),
    pelvis: [6 * step, st.dip + 12 * step], legL: st.legs.legL, legR: st.legs.legR,
    eyes: t > 6.98 && t < 7.5 ? 'wide' : 'open', mouth: t > 6.98 && t < 7.45 ? 'O' : 'smirk',
    look: (() => {
      if (t < 2.7) return [-0.55, 0.45] as P; // down at the coins
      if (t < 3.6) return [0.35, -0.55] as P; // up at his tower ("jars")
      if (t < 5.6) return [-0.6, 0.1] as P; // at the man pocketing them
      if (t < 6.5) return [-0.7, -0.2] as P; // at him: more
      if (t < 7.55) return [0.25, -0.8] as P; // up at the sixth jar
      return [0.15, 0] as P; // to us, a little proud
    })(),
    browL: {lift: t > 5.8 && t < 6.6 ? 0.25 : 0.05, tilt: -4}, browR: {lift: t > 5.8 && t < 6.6 ? 0.35 : 0.1, tilt: 6},
    // the chin points: up and toward the cart, a little overshoot, back
    headTilt: act(t, [[0, 2], [5.78, -10, 0.18], [6.15, -2, 0.3], [6.98, 6, 0.15], [7.5, 0, 0.4]]),
    headNod: act(t, [[0, 2], [5.78, -9, 0.18], [6.15, 0, 0.3], [6.98, -4, 0.15], [7.5, 0, 0.4]]),
    shrug: act(t, [[0, 0], [6.98, 10, 0.12], [7.5, 2, 0.4], [7.9, 8, 0.2], [8.2, 2, 0.3]]),
    lid: blinks(frame, 2),
  };
  const pz = body15('vik', pose);
  // the far hand: the purse slapped upside down on the boards, lifted, shaken, the last coin, then down by his hip
  const shake = t > 1.65 && t < 2.2 ? 12 * Math.sin((t - 1.65) * 2 * Math.PI * 3.6) : 0;
  const up = sm(t, 0.55, 1.05), down = sm(t, 2.45, 3.0), pre = 1 - sm(t, -0.5, SLAP);
  const pHand: P = lp(lp([-256 + 6 * Math.sin(t * 3), CART_TOP - 46 - 12 * kick(t - SLAP, {rise: 0.03, damp: 7, w: 10})], [-262, CART_TOP - 120 + shake], up), [-170, -238], down);
  const purseHand = t < SLAP ? lp([-256, CART_TOP - 46], [-250, CART_TOP - 170], pre) : pHand;
  pz.armL = palm('vik', pz, x, purseHand, -1, [-0.25, 1], 'grip');
  // the near hand: palm up under the tower's base, the elbow out
  const low = sm(t, 5.6, 6.0) * (1 - sm(t, 7.5, 8.0));
  const baseC: P = [x + 64 + 26 * step, -228 + 16 * low - 4 * Math.sin(t * 2.2) - 8 * step];
  pz.armR = palm('vik', pz, x, baseC, 1, [0.9, 0.55], 'relaxed');
  const h = handAt('vik', pz, x, 1);
  // tower: each jar answers the one below a frame later; after the sixth jar lands it tips, Vik steps under it
  const n = t >= SIXTH ? 6 : 5;
  const tip = 11 * sm(t, SIXTH, SIXTH + 0.26) - 9 * sm(t, 7.08, 7.5) + pendulum(t - 7.42, {amp: 3, w: 10, damp: 2.6});
  const slapJig = pendulum(t - SLAP, {amp: 2.2, w: 13, damp: 4});
  const abs = Array.from({length: n}, (_, i) => {
    const lag = (q: number) => q - i * 0.035;
    const tp = 11 * sm(lag(t), SIXTH, SIXTH + 0.26) - 9 * sm(lag(t), 7.08, 7.5) + pendulum(lag(t) - 7.42, {amp: 3, w: 10, damp: 2.6});
    const offer = sm(lag(t), 5.85, 6.35) * (1 - sm(lag(t), SIXTH + 0.02, SIXTH + 0.3)); // he tips the tower toward the man
    return -10 * offer + (2 + i * 1.6) * (1 - 0.7 * low) + 1.1 * Math.sin(2.1 * lag(t) + 0.4) + slapJig * (1 + 0.3 * i) + tp * (0.4 + 0.22 * i) + 0 * tip;
  });
  const slide = 10 * EASE.aosSoft(ramp(t, 7.18, 7.42));
  const base: P = [h.p[0], h.p[1] - HAND2_R.vik * 0.55];
  const mid = null;
  return {x, pz, base, abs, slide, n, purse: {up: sm(t, 2.45, 2.95)}, mid};
};
export const SIXTH = 6.92; // the sixth jar is set on the tower
// the purse in Vik's far hand: upside down (mouth to the boards) until 2.45, then turned over and carried at his hip
const PurseHeld: React.FC<{k: number; ang: number}> = ({k, ang}) => (
  <g transform={`rotate(${-ang})`}><g transform={`translate(0 23) rotate(${180 * (1 - k)}) translate(0 -23) translate(0 46)`}><Purse open={0.4} /></g></g>
);

const man1 = (t: number, frame: number, x0 = MAN1.x0) => {
  const st = stride(t, x0, [[0.95, MAN1.x, 4, 0.26]], 26);
  const x = st.x;
  const dip = sm(t, 6.02, 6.28) * (1 - sm(t, 6.3, 6.52));
  const pose: Pose = {
    turn: act(t, [[0, 0.75], [2.05, 0.42, 0.35], [6.0, 0.3, 0.2], [6.5, 0.45, 0.3]]),
    lean: act(t, [[0, 1], [3.5, 9, 0.3], [4.55, 2, 0.35], [6.0, 6, 0.2], [6.32, 1, 0.2], [6.5, 9, 0.35], [7.05, 1, 0.4]]),
    lift: 46 * sm(t, 6.4, 6.75) * (1 - sm(t, 7.05, 7.4)), shrug: 14 * sm(t, 6.4, 6.75) * (1 - sm(t, 7.05, 7.4)),
    breathe: breath(t, 8), pelvis: [0, st.dip + 96 * dip], legL: st.legs.legL, legR: st.legs.legR,
    eyes: 'half', mouth: t > 2.2 && t < 5.4 ? 'smirk' : t > 7.0 ? 'smirk' : 'rest',
    look: t < 2.0 ? [0.6, 0] : t < 4.7 ? [0.4, 0.6] : t < 6.0 ? [0.6, -0.1] : t < 6.4 ? [0.2, 0.7] : [0.5, -0.6],
    browL: {lift: t > 5.8 && t < 6.1 ? 0.4 : 0, tilt: -6}, browR: {lift: t > 5.8 && t < 6.1 ? 0.45 : 0.1, tilt: -2},
    headNod: act(t, [[0, 0], [2.25, 6, 0.2], [2.55, 0, 0.3], [6.02, 7, 0.16], [6.25, 0, 0.25]]), headTilt: act(t, [[0, -4], [6.6, -8, 0.4]]),
    lid: blinks(frame, 5),
  };
  const pz = body15('hat', pose);
  // coins: the far hand sweeps them across the boards into the near hand cupped at the edge, then the fist to his pocket
  const cup: P = [x - 34, CART_TOP - 14];
  const sweepK = sm(t, 3.62, 4.38);
  const sweep: P = [lerp(-140, cup[0] + 30, sweepK), CART_TOP - 16 - 8 * Math.sin(Math.PI * sweepK)];
  const pocket = sm(t, 4.5, 4.85) * (1 - sm(t, 5.4, 5.8));
  // the sixth jar: from under the counter (hidden by the cart), up on a slow arc, set on the tower, the hand withdraws
  const restR: P = [x + 40, -230], restL: P = [x - 42, -232];
  const nearT = t < 3.35 ? restL : t < 4.5 ? lp(restL, cup, sm(t, 3.35, 3.6)) : lp(cup, [x - 6, -330], pocket);
  pz.armL = t < 3.35 || t > 5.8 ? aim('hat', pz, x, lp(restL, nearT, 1), -1, [-0.4, 0.9], 'relaxed') : aim('hat', pz, x, nearT, -1, [-0.5, 0.8], t > 4.45 ? 'fist' : 'relaxed');
  let farT: P = restR;
  if (t > 3.35 && t < 4.6) farT = lp(restR, sweep, sm(t, 3.35, 3.62) * (1 - sm(t, 4.38, 4.6)));
  return {x, pz, farT, cup, sweep, sweepK, pocket};
};

export const scene1 = (t: number, frame: number): R15 => {
  const v = vik1(t, frame);
  const m = man1(t, frame);
  const camMove = path(FR1_15, [[1.6, C1b, 1.2], [5.0, C1c, 0.8], [7.08, C1d, 1.15]]);
  const cam = camMove(t);
  // the man's far hand: sweep, then the jar: down behind the counter, up on an arc to the tower top
  const topSeat = (q: number) => { const vv = q === t ? v : vik1(q, frame); const pts = towerPts(vv.base, vv.abs.length === 6 ? vv.abs : [...vv.abs, vv.abs[4] + 1.6], 0); return pts[5]; };
  const seat0 = reproj(cam, topSeat(t), V1.d, MAN1.d);
  const under: P = [m.x + 70, -110];
  let jarHand: P | null = null;
  let farT = m.farT;
  let lift6: Arm | null = null;
  if (t > 6.0 && t < SIXTH + 0.02) {
    const k1 = sm(t, 6.0, 6.2), k2 = ramp(t, 6.2, SIXTH);
    const seatHand: P = [seat0[0] - 4, seat0[1] + 6];
    farT = k2 > 0 ? seatHand : lp(m.farT, under, k1);
    // up in front of him: a swing of the joints from 'under the counter' to 'on the tower' (no straight line past the shoulder)
    if (k2 > 0) {
      // up his own side first (clear of Vik), then over onto the tower
      const aU = aim('hat', m.pz, m.x, under, 1, [0.6, 0.8], 'relaxed'), aH = aim('hat', m.pz, m.x, [m.x + 135, -585], 1, [0.6, 0.8], 'relaxed');
      const aS = aim('hat', m.pz, m.x, [seatHand[0], seatHand[1] + 8], 1, [0.6, 0.8], 'relaxed');
      lift6 = k2 < 0.55 ? blendArm('hat', m.pz, 1, aU, aH, sstep(k2 / 0.55)) : blendArm('hat', m.pz, 1, aH, aS, sstep((k2 - 0.55) / 0.45));
    }
    if (t > 6.2) jarHand = farT;
  } else if (t >= SIXTH + 0.02) {
    // the hand leaves where it let go (the tower moves on without it), then comes out and down round the shoulder
    const sf = reproj(cam, topSeat(SIXTH), V1.d, MAN1.d), sh = shoulderAt('hat', m.pz, m.x, 1);
    const L = SPEC.vik.upper + SPEC.vik.fore, dx = sf[0] - 4 - sh[0], dy = sf[1] + 6 - sh[1], dl = Math.hypot(dx, dy), cl = Math.min(1, (0.97 * L) / dl);
    const seatHand: P = [sh[0] + dx * cl, sh[1] + dy * cl];
    { const k = sstep(ramp(t, SIXTH + 0.04, SIXTH + 1.0)); farT = lp(seatHand, [m.x + 46, -236], k); farT = [farT[0] + 50 * Math.sin(Math.PI * k), farT[1]]; }
  }
  m.pz.armR = seqArm('hat', m.pz, 1, t, aim('hat', m.pz, m.x, farT, 1, [0.6, 0.8], 'relaxed'), [[6.2, SIXTH + 0.02, () => lift6 ?? aim('hat', m.pz, m.x, [farT[0], farT[1] + 8], 1, [0.6, 0.8], 'relaxed')]], 0.06);
  const mh = handAt('hat', m.pz, m.x, 1);
  const carried: P | null = jarHand ? [mh.p[0], mh.p[1] - HAND2_R.vik * 0.5] : null;
  // coins: thrown at the slap, bounce, lie still; the sweep pushes them to the cup; the fist takes them
  const handInCart = reproj(cam, handAt('hat', m.pz, m.x, 1).p, MAN1.d, CART_D);
  const coins = COINS1.map((c, i) => {
    const k = t - SLAP;
    if (k < 0) return null;
    const q = toss(k, c.p0, c.v0, {floor: CART_TOP, bounce: 0.32, spin: c.spin});
    const q2 = toss(k + F, c.p0, c.v0, {floor: CART_TOP, bounce: 0.32, spin: c.spin});
    const still = q.y === CART_TOP && q2.y === CART_TOP && Math.abs(q2.x - q.x) < 0.5;
    let x = Math.max(-385, Math.min(-128, q.x));
    if (t > 3.62) x = Math.min(x, Math.max(m.cup[0] + 4 + i * 2, handInCart[0] - 16 - (i % 3) * 5));
    if (t > 4.47) return null; // in his closed fist
    return <FlyCoin key={i} x={x} y={q.y} a={q.a} flat={still || t > 3.62} r={c.r} k={c.k} />;
  });
  const lastK = t - LAST;
  const lastP0 = reproj(cam, [-262, CART_TOP - 120 + 46], V1.d, CART_D);
  const lastQ = lastK > 0 ? toss(lastK, [lastP0[0], lastP0[1]], [30, 20], {floor: CART_TOP, bounce: 0.3, spin: 900}) : null;
  const lastX = lastQ ? (t > 3.62 ? Math.min(Math.max(-385, lastQ.x), Math.max(m.cup[0] + 22, handInCart[0] - 12)) : lastQ.x) : 0;
  const vh = handAt('vik', v.pz, v.x, -1);
  // town: they stare at the pull-back; one taps his temple, Nik slaps his forehead
  const crowd = CROWD1.map((c, i) => {
    const mood = t > 7.25 ? 'stare' : 'idle';
    // they come round the cart to stare: off frame (outward) through the close shots, in on the pull-back
    const out = c.x < 0 ? -1 : 1, t0 = 6.6 + 0.05 * (i % 3);
    const st = stride(t, c.x + out * 400, [[t0, c.x, 6, 0.12]], 20);
    const walk = sm(t, t0 - 0.1, t0 + 0.1) * (1 - sm(t, t0 + 0.55, t0 + 0.8));
    const pose = person15(c.look, t, frame, mood, lerp(c.turn, -out * 1.15, walk));
    pose.legL = st.legs.legL; pose.legR = st.legs.legR; pose.pelvis = [0, st.dip];
    if (c.look === 't2' && t > 7.34) {
      const tap = Math.max(0, Math.sin((t - 7.6) * 2 * Math.PI * 2.4)) * sm(t, 7.6, 7.7);
      pose.armR = blendArm(c.look, pose, 1, pose.armR ?? {sh: 8, el: 12}, {target: [36 + 6 * tap, -470 - 6 * tap], pole: [0.8, 0.3], hand: 'point', hand2: 'point'}, sm(t, 7.34, 7.82));
      pose.headTilt = -6; pose.mouth = 'smirk'; pose.eyes = 'half';
    }
    if (c.look === 'nik' && t > 7.3) {
      const slap = sstep(ramp(t, 7.6, 8.3));
      pose.armL = blendArm(c.look, pose, -1, pose.armL ?? {sh: 8, el: 10}, blendArm(c.look, pose, -1, {target: [-30, -150], pole: [-0.8, 0.6], hand: 'open', hand2: 'relaxed'}, {target: [-14, -282], pole: [-1, -0.1], hand: 'open', hand2: 'relaxed'}, slap), sm(t, 7.3, 7.6), [-50, 0]);
      pose.headNod = -8 * slap; pose.headTilt = -6 * slap; pose.eyes = slap > 0.5 ? 'shut' : 'wide'; pose.lean = -3 * slap;
    }
    return <Cast15 key={c.look} look={c.look} x={st.x} d={c.d} pose={pose} name={c.look} />;
  });
  const lift = 0;
  return {
    world: 'town', light: 'day', cam, card: true, kick: impact(t, [{at: SLAP + 0.02, amp: 6}]),
    set: null,
    zoom: t > 8.42 ? (() => { const p = towerPts(v.base, v.abs, v.slide)[1]; const s = project(cam, p[0] + 4, p[1] - 9, V1.d); return {at: [s.x, s.y] as P, k: EASE.inOut(ramp(t, 8.42, SC.s2))}; })() : undefined,
    body: (
      <>
        {crowd}
        <Cast15 look="hat" x={m.x} d={MAN1.d} pose={m.pz} name="hatman" ready shadow={false} />
        <Plane d={MAN1.d - 1} name="jar6">{carried ? <WJar p={carried} a={2} /> : null}</Plane>
        <Plane d={CART_D + 4} name="skirt"><g transform={`translate(${STALL.x} 0)`}><path d={`M -250 ${CART_TOP + 10} L 250 ${CART_TOP + 10} L 262 -8 L -262 -8 Z`} fill="#24222C" /><path d={`M -250 ${CART_TOP + 10} L 250 ${CART_TOP + 10} L 250 ${CART_TOP + 36} L -250 ${CART_TOP + 36} Z`} fill="#3A3846" /></g></Plane>
        <Prop15 x={STALL.x} d={CART_D} name="cart"><BlackCart crates={0} awning awnUp={230} sag={2 * kick(t - SLAP, {rise: 0.03, damp: 8, w: 14})} /></Prop15>
        <Prop15 x={STALL.x - 140} d={CART_D} name="crate" y={CART_TOP}><Crate label="black" w={200} /></Prop15>
        <Plane d={CART_D} name="coins">{coins}{lastQ && t < 4.47 ? <FlyCoin x={lastX} y={lastQ.y} a={lastQ.a} flat={lastK > 0.9 || t > 3.62} r={11} k="copper" /> : null}</Plane>
        <Cast15 look="vik" x={v.x} d={V1.d} pose={v.pz} name="vik" ready holdL={<PurseHeld k={v.purse.up} ang={vh.ang} />} />
        <Plane d={V1.d - 1} name="tower"><Tower base={v.base} abs={v.abs} slide={v.slide} /></Plane>
        {lift ? null : null}
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 4: Gus shows him. Night dock, no cuts. 15¢ here, 49¢ there.
// ====================================================================================================================
export const S4 = {
  post: {x: DOCK.x, d: -6, h: 80}, vik: {x: DOCK.x + 4, d: -10}, lamp: {x: DOCK.x - 190, d: 20},
  barrel: {x: DOCK.x + 262, d: 30}, gus: {x: DOCK.x + 364, d: 20}, plank: {d: 92}, ship: {x: DOCK.x + 400, d: 170},
  slate: {x: DOCK.x + 760, y: -150}, tallAt: {x: DOCK.x + 400}, water: {d: -170},
};
const BTOP = -180; // the barrel head
const PLANK_TOP = -188; // the plank's flat top end on the ship's rail (the tall pile sits here)
const C4a = duo(DOCK.x - 230, DOCK.x + 400, {maxH: 500});
const C4open = on(DOCK.x - 10, 30, -150, 0.66, 1.8, 35, 230);
const C4b = duo(DOCK.x - 140, DOCK.x + 430, {maxH: 520});
const C4c = duo(DOCK.x - 60, DOCK.x + 860, {maxH: 560});
const C4d = duo(DOCK.x - 120, DOCK.x + 560, {maxH: 500});
const C4e = duo(DOCK.x - 90, DOCK.x + 890, {maxH: 600}); // both prices and Vik's catch
export const S4T = {
  sailor: T('sailor'), set: T('set'), jars: T('jars', 3), here: T('here', 0), fifteen: T('fifteen', 1), cents: T('cents', 2),
  then: T('then', 1), pointed: T('pointed'), ship: T('ship'), back: T('back', 0), same: T('same'), jar: T('jar', 0), fortynine: T('fortynine', 1),
  they: T('they', 0), lost: T('lost'), there: T('there', 0), fortyEnd: TE('fortynine', 1),
};
const TOSS0 = 46.18, TOSS1 = 46.52;
const JAR_D = 19; // the jar is drawn just in front of the barrel (and of Gus, who stands behind it) // Gus lobs the jar, Vik catches it
const gus4 = (t: number, frame: number) => {
  const s = S4T;
  const g = (x: number) => 0 * x;
  // walk in from the ship side, side-on (turn past 0.75 straight away), stop by the barrel; later a step to Vik and back
  const st = stride(t, DOCK.x + 760, [[s.sailor - 0.2, S4.gus.x, 5, 0.3], [s.then + 0.0, DOCK.x + 136, 3, 0.2], [s.pointed + 0.65, S4.gus.x, 3, 0.2]], 18, g);
  const x = st.x;
  const turn = (() => {
    if (t < s.set - 0.1) return -1.25; // side-on walk toward -x
    if (t < s.then) return lerp(-1.25, -0.5, EASE.inOut(ramp(t, s.set - 0.1, s.set + 0.08))) - 0.4 * sm(t, s.here - 0.1, s.here + 0.25) * (1 - sm(t, s.fifteen + 0.4, s.fifteen + 0.7)); // side-on again to chalk // through 0.6–0.75 in 2 frames
    if (t < s.pointed + 0.62) return -0.9;
    if (t < s.back) return lerp(-0.9, -0.3, EASE.inOut(ramp(t, s.pointed + 0.95, s.pointed + 1.05)));
    return act(t, [[0, -0.3], [46.5, -0.1, 0.3]]);
  })();
  // the jar: from the small pile (barrel) to the tall pile (plank), passed hand to hand; the lean carries it
  const j0 = s.same + 0.3;
  const swing = sstep(ramp(t, j0, j0 + 1.3)); // one slow carry: from the 15¢ barrel over to the 49¢ pile
  const pose: Pose = {
    turn, breathe: breath(t, 7), lean: lerp(-7, 9, swing) * sm(t, j0 - 0.1, j0 + 0.05) + (t < s.set + 0.4 && t > s.set - 0.3 ? -6 * sm(t, s.set - 0.3, s.set) * (1 - sm(t, s.set + 0.15, s.set + 0.5)) : 0),
    pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR,
    eyes: 'open', mouth: t > s.they + 0.2 ? 'smirk' : 'rest', look: t < s.set ? [-0.5, 0.2] : t < s.then ? [-0.3, 0.5] : t < s.back ? [-0.5, -0.4] : [-0.6, 0.1],
    headNod: act(t, [[0, 0], [s.set - 0.05, 6, 0.2], [s.set + 0.4, 0, 0.3], [s.fortyEnd + 0.1, 5, 0.2], [s.fortyEnd + 0.4, 0, 0.3]]),
    lid: blinks(frame, 7, 34),
  };
  return {x, pose, swing, j0};
};
const vik4 = (t: number, frame: number) => {
  const s = S4T;
  const hold0 = s.fortyEnd, hold1 = s.they - 0.05; // the 0.45 s hold: he stops breathing, then his back straightens
  const straight = sm(t, hold1 - 0.12, hold1 + 0.25);
  const up = sm(t, 47.12, 47.42); // he jumps up and runs
  const pose: Pose = {
    turn: (() => {
      if (t < s.pointed + 0.05) return act(t, [[0, -0.35], [s.set - 0.05, -0.1, 0.4]]);
      return act(t, [[0, -0.1], [s.pointed + 0.05, 0.55, 0.42], [47.15, 0.05, 0.25]]);
    })(),
    breathe: t > hold0 && t < hold1 ? 0.2 : breath(t, 6) * (1 - straight * 0) ,
    pelvis: [0, 158 * (1 - up)], shrug: lerp(-12, 4, straight) * (1 - up),
    headNod: lerp(14, -2, straight) * (1 - up) + act(t, [[0, 0], [s.jars - 0.02, -3, 0.15], [s.jars + 0.3, 0, 0.3]]),
    headTilt: lerp(-7, 0, straight),
    legL: {hip: 0, knee: 0, foot: lp([-70, 0], [-24, 0], up) as P}, legR: {hip: 0, knee: 0, foot: lp([56, 0], [24, 0], up) as P},
    eyes: t < s.set ? 'half' : t > hold0 && t < hold1 + 0.4 ? 'wide' : t > 46.62 && t < 47.0 ? 'shut' : 'open',
    mouth: t < s.then ? 'frown' : t < hold1 ? 'rest' : t < 46.55 ? 'O' : t < 47.0 ? 'MBP' : 'AI',
    lid: blinks(frame, 3, 34),
    browL: {lift: t > hold0 ? 0.35 : 0, tilt: t < s.then ? 12 : 0}, browR: {lift: t > hold0 ? 0.35 : 0, tilt: t < s.then ? 12 : 0},
  };
  return {pose, straight, up};
};
export const scene4 = (t: number, frame: number): R15 => {
  const s = S4T;
  const camPath = path(C4open, [[SC.s4 + 0.15, C4a, 1.1], [s.sailor + 0.3, C4b, 1.4], [s.pointed + 0.1, C4c, 0.85], [s.fortyEnd - 0.05, C4d, 0.75], [46.55, C4e, 0.9]]);
  const cam = camPath(t);
  const g = gus4(t, frame), vk = vik4(t, frame);
  const gz = body15('gus', g.pose), vz = body15('vik', vk.pose);
  // the ship rocks and bumps the dock on "They lost"; the barrel tilts; the small pile slides off it
  const bump = t - (s.they + 0.05);
  const rock = bump > 0 ? pendulum(bump, {amp: 2.4, w: 5, damp: 1.4}) : 0;
  const tilt = bump > 0 ? 7 * kick(bump - 0.08, {rise: 0.1, damp: 3.2, w: 7}) : 0;
  // the jar's path (in Gus's plane): from his hand side to the barrel head, then between the piles
  const catchG = () => reproj(cam, [S4.vik.x + 60, -200], S4.vik.d, S4.gus.d);
  const barrelTop = reproj(cam, [S4.barrel.x - 30, BTOP], S4.barrel.d, S4.gus.d);
  const tallTop = reproj(cam, [S4.tallAt.x + 46, PLANK_TOP], S4.plank.d, S4.gus.d);
  const tallHold = reproj(camPath(s.same + 1.6), [S4.tallAt.x + 46, PLANK_TOP], S4.plank.d, S4.gus.d); // one fixed point for the hold (the camera moves on)
  const carry: P = [g.x - 74, -96]; // held out in front, below his face
  // barrel -> tall pile, sagging to chest height in the middle (under his face), passed from the far hand to the near one
  const swingP: P = [tallHold[0] - 6, tallHold[1] - 6]; // (the swing itself follows the hands; this is where the toss starts)
  const catchV: P = [S4.vik.x + 60, -200];
  let jarW: P; // the jar's base, in Gus's plane
  let held = true;
  if (t < s.set - 0.3) jarW = carry;
  else if (t < s.jars) jarW = arcTo(shoulderAt('gus', gz, g.x, 1), carry, barrelTop, EASE.inOut(ramp(t, s.set - 0.3, s.jars)), 30);
  else if (t < g.j0 - 0.15) { jarW = barrelTop; held = false; }
  else if (t < TOSS0) jarW = swingP; // replaced below by the hand itself, once the hand has it
  else { const k = ramp(t, TOSS0, TOSS1), c = catchG(); jarW = [lerp(swingP[0], c[0], k), lerp(swingP[1], c[1], k) - 150 * Math.sin(Math.PI * k)]; held = false; }
  // Gus's near (right, toward -x when side-on) hand: holds the jar under its base, or chalks, or takes Vik's chin
  const chalk0 = s.here + 0.15, chalk1 = s.fifteen + 0.05;
  const chalkK = ramp(t, chalk0, chalk1);
  const chalkAt = reproj(cam, [S4.barrel.x - 30 + 44 * chalkK, -104 + 6 * Math.sin(chalkK * 20)], S4.barrel.d, S4.gus.d);
  const coinsAt = reproj(cam, [S4.barrel.x + 22, BTOP], S4.barrel.d, S4.gus.d);
  const chin = (() => { const c = fromSpine('vik', vz, [10, -404]); return reproj(cam, [S4.vik.x + c[0], c[1]], S4.vik.d, S4.gus.d); })();
  const chinK = sm(t, s.then + 0.5, s.then + 0.8) * (1 - sm(t, s.pointed + 0.3, s.pointed + 0.72));
  const tallK = sstep(ramp(t, s.ship + 0.5, s.ship + 0.95));
  const rest = (side: -1 | 1, h: 'relaxed' | 'fist' = 'relaxed') => aim('gus', gz, g.x, side === 1 ? [g.x + 26, -84] : [g.x - 40, -82], side, side === 1 ? [0.4, 0.9] : [-0.4, 0.9], h);
  const hold = (side: -1 | 1) => palm('gus', gz, g.x, [jarW[0] + 2 * side, jarW[1] + 2], side, side === 1 ? [0.4, 0.9] : [-0.4, 0.9], 'relaxed');
  const wN = sm(g.swing, 0.1, 0.5), wF = 1 - sm(g.swing, 0.5, 0.9); // the hand-over in front of his chest
  const M: P = [g.x - 10, -90]; // where the hands meet
  const palmAt = (side: -1 | 1, q: P) => palm('gus', gz, g.x, [q[0] + 2 * side, q[1] + 2], side, side === 1 ? [0.4, 0.9] : [-0.4, 0.9], 'relaxed');
  const farHold = () => blendArm('gus', gz, -1, palmAt(-1, barrelTop), palmAt(-1, M), sstep(clamp01(g.swing / 0.5)));
  const nearHold = () => blendArm('gus', gz, 1, palmAt(1, M), palmAt(1, [tallHold[0] - 6, tallHold[1] - 6]), sstep(clamp01((g.swing - 0.5) / 0.5)));
  // near hand (his +x side): the tall pile on the plank, its half of the jar's swing, the toss, the sleeves
  const near: Arm = seqArm('gus', gz, 1, t, rest(1), [
    [s.ship + 0.45, s.ship + 1.12, () => blendArm('gus', gz, 1, aim('gus', gz, g.x, [g.x + 30, -110], 1, [0.4, 0.9], 'fist'), aim('gus', gz, g.x, [tallTop[0], tallTop[1] - 24], 1, [0.4, 0.9], t < s.ship + 0.95 ? 'fist' : 'relaxed'), tallK)],
    [g.j0 - 0.2, TOSS0 + 0.12, () => blendArm('gus', gz, 1, rest(1), nearHold(), wN)],
    [46.62, 99, () => { const r = Math.sin((t - 46.62) * 2 * Math.PI * 2.2); return aim('gus', gz, g.x, [g.x - 2 + 8 * r, -112], 1, [0.5, 0.9], 'pinch'); }],
  ], 0.26, [55, 10]);
  // far hand (toward Vik and the barrel): the jar in and onto the barrel, the chalk, the coins, Vik's chin, the jar off the barrel
  const coinK = sm(t, chalk1 + 0.12, s.cents - 0.05);
  const far: Arm = seqArm('gus', gz, -1, t, rest(-1), [
    [-99, s.jars + 0.15, () => hold(-1)],
    [chalk0 - 0.3, chalk1 + 0.1, () => aim('gus', gz, g.x, chalkAt, -1, [-0.5, 0.8], 'pinch')],
    [chalk1 + 0.08, s.cents + 0.55, () => {
      const back = sm(t, s.cents + 0.08, s.cents + 0.45), k = t < s.cents ? coinK : 1 - back;
      const h2 = t < s.cents ? 'fist' : 'relaxed';
      return blendArm('gus', gz, -1, rest(-1, h2), aim('gus', gz, g.x, [coinsAt[0], coinsAt[1] - 20], -1, [-0.4, 0.9], h2), k);
    }],
    [s.then + 0.45, s.pointed + 0.72, () => blendArm('gus', gz, -1, aim('gus', gz, g.x, [g.x - 40, -110], -1, [-0.5, 0.8], 'relaxed'), aim('gus', gz, g.x, chin, -1, [-0.5, 0.8], 'relaxed'), chinK)],
    [g.j0 - 0.45, TOSS0, () => blendArm('gus', gz, -1, rest(-1), farHold(), wF)],
    [46.62, 99, () => { const r = Math.sin((t - 46.62) * 2 * Math.PI * 2.2 + 1.6); return aim('gus', gz, g.x, [g.x + 14 - 10 * r, -118], -1, [-0.4, 0.9], 'pinch'); }],
  ], 0.26, [-55, 10]);
  gz.armR = near; gz.armL = far;
  if (t >= g.j0 - 0.15 && t < TOSS0) { const h = handAt('gus', gz, g.x, g.swing < 0.5 ? -1 : 1).p; jarW = [h[0] - 2, h[1] - 2]; } // the jar is where the holding hand is
  // the piles: small one on the barrel head on "cents"; the tall one on the plank top on "ship"
  const smallIn = t > s.cents - 0.02, tallIn = t > s.ship + 0.95;
  const slideK = bump - 0.15;
  const lostCoins = smallIn ? Array.from({length: 4}, (_, i) => {
    if (slideK < i * 0.07) return null;
    const q = toss(slideK - i * 0.07, [S4.barrel.x + 22 - i * 3, BTOP - i * 6.7], [-190 - 30 * i, -60], {floor: -6, bounce: 0.15, spin: 600});
    return q;
  }) : [];
  // Vik's hands: hanging from his knees; on the hold his near hand rises; he takes the jar and kisses it
  const grab = sm(t, 46.5, 46.72);
  const vJar = reproj(cam, jarW, S4.gus.d, S4.vik.d);
  const kissAt: P = (() => { const c = fromSpine('vik', vz, [24, -420]); return [S4.vik.x + c[0] + 30, c[1] + 36]; })();
  const vJarHeld: P = t < TOSS1 ? catchV : lp(vJar, kissAt, sm(t, TOSS1 + 0.05, 46.98));
  vz.armR = seqArm('vik', vz, 1, t, aim('vik', vz, S4.vik.x, [S4.vik.x + 16, -46 - 30 * vk.straight], 1, [0.2, 1], 'relaxed'), [[TOSS1 - 0.12, 99, () => palm('vik', vz, S4.vik.x, [vJarHeld[0] + 2, vJarHeld[1] + 2], 1, [0.8, 0.6], 'relaxed')]]);
  vz.armL = seqArm('vik', vz, -1, t, aim('vik', vz, S4.vik.x, [S4.vik.x - 4, -44], -1, [-0.2, 1], 'relaxed'), [[TOSS1 - 0.08, 99, () => palm('vik', vz, S4.vik.x, [vJarHeld[0] - 30, vJarHeld[1] - 20], -1, [-0.8, 0.6], 'relaxed')]]);
  const vikHasJar = t >= TOSS1;
  const jarD = !held && t < TOSS0 ? S4.barrel.d - 1 : JAR_D; // resting on the barrel: behind Gus when he passes; in a hand: in front
  const runK = sm(t, 47.3, SC.s5 + 0.3);
  const vikD = lerp(S4.vik.d, -260, runK);
  // water plops: after slipping through the gaps, each lost coin splashes in front of the dock
  const plops = lostCoins.map((q, i) => (q && q.y >= -6 ? (bump - 0.15 - i * 0.07 - 0.32) : -1));
  const plopX = (i: number) => S4.barrel.x - 110 - i * 50;
  return {
    world: 'town', light: 'night', cam, kick: impact(t, [{at: s.they + 0.05, amp: 7}]), close: false,
    body: (
      <>
        <Plane d={S4.ship.d} name="ship"><g transform={`translate(${S4.ship.x} 60)`}><Lit rimPx={2} core={8}><Steamer t={t} rock={rock} crates={0} /></Lit></g>
          <g transform={`translate(${S4.slate.x} ${S4.slate.y + 4 * Math.sin(t * 1.2) + rock * 6})`}><Slate text="49¢" w={250} jar hang /></g>
        </Plane>
        {/* the gangplank: from the dock up to the ship's rail; its top end is flat and carries the tall pile */}
        <Plane d={S4.plank.d} name="plank">
          <g transform={`rotate(${rock * 0.6} ${S4.tallAt.x + 40} ${PLANK_TOP})`}>
            <path d={`M ${DOCK.x + 300} -6 L ${S4.tallAt.x} ${PLANK_TOP + 6} L ${S4.tallAt.x + 110} ${PLANK_TOP + 6} L ${S4.tallAt.x + 110} ${PLANK_TOP + 24} L ${S4.tallAt.x} ${PLANK_TOP + 24} L ${DOCK.x + 300} 14 Z`} fill="#8E6A46" />
            {Array.from({length: 6}).map((_, i) => <path key={i} d={`M ${DOCK.x + 300 + i * 26} ${-6 - i * 31} l 0 18`} stroke="#5E4430" strokeWidth={4} />)}
            {tallIn ? <g transform={`translate(${S4.tallAt.x + 46} ${PLANK_TOP + 6})`}><Pile n={Math.min(14, Math.ceil(14 * sm(t, s.ship + 0.95, s.ship + 1.05)))} r={16} seed={3} /></g> : null}
          </g>
        </Plane>
        <Prop15 x={S4.lamp.x} d={S4.lamp.d} name="lamp"><g><LampPost4 t={t} /></g></Prop15>
        <Plane d={S4.lamp.d - 1} name="glow"><g transform={`translate(${S4.lamp.x + 84} -440)`}><LampGlow r={520} o={0.42} id="g4" /></g></Plane>
        <Prop15 x={DOCK.x + 300} d={60} name="dock"><DockBoards w={1700} gap={1} /></Prop15>
        <Plane d={S4.barrel.d} name="barrel">
          <g transform={`translate(${S4.barrel.x} 0)`}><Lit rimPx={2} core={8}><Barrel tilt={tilt}>{null}</Barrel></Lit></g>
          <g transform={`translate(${S4.barrel.x} 0) rotate(${tilt} 50 0)`}>
            <g transform="translate(-8 -96)"><ChalkOn text="15¢" size={54} k={chalkK} /></g>
            {smallIn && slideK < 0 ? <g transform={`translate(22 ${BTOP})`}><Pile n={4} r={16} /></g> : null}
          </g>
          {lostCoins.map((q, i) => (q && plops[i] < 0 ? <FlyCoin key={i} x={q.x} y={q.y} a={q.a} flat={false} r={16} k="copper" /> : null))}
          {smallIn && slideK >= 0 ? Array.from({length: 4}).map((_, i) => (slideK < i * 0.07 ? <g key={`s${i}`} transform={`translate(${S4.barrel.x + 22} ${BTOP - i * 6.7})`}><FlatCoin r={16} /></g> : null)) : null}
        </Plane>
        <Plane d={S4.barrel.d - 1} name="jarRest">{jarD !== JAR_D ? <WJar p={reproj(cam, jarW, S4.gus.d, jarD)} a={tilt * 0.3} /> : null}</Plane>
        <Cast15 look="gus" x={g.x} d={S4.gus.d} pose={gz} name="gus" ready holdL={t > chalk0 - 0.35 && t < chalk1 + 0.2 ? <Chalk /> : undefined} />
        <Plane d={JAR_D} name="jarG">{!vikHasJar && jarD === JAR_D ? <WJar p={reproj(cam, jarW, S4.gus.d, JAR_D)} a={held ? 0 : tilt * 0.3} /> : null}</Plane>
        <Prop15 x={S4.post.x} d={S4.post.d} name="post"><MooringPost h={S4.post.h} /></Prop15>
        <Cast15 look="vik" x={S4.vik.x} d={vikD} pose={vz} name="vik" ready />
        <Plane d={vikD - 1} name="jarV">{vikHasJar ? <WJar p={vJarHeld} a={-8 * sm(t, 46.72, 46.98)} /> : null}</Plane>
        {/* the dock's front edge and the black water in front: the lost coins splash here */}
        <Plane d={S4.water.d + 40} name="edge"><path d={`M ${DOCK.x - 2400} -2 L ${DOCK.x + 2400} -2 L ${DOCK.x + 2400} 46 L ${DOCK.x - 2400} 46 Z`} fill="#3E2A1C" /><path d={`M ${DOCK.x - 2400} -4 L ${DOCK.x + 2400} -4 L ${DOCK.x + 2400} 6 L ${DOCK.x - 2400} 6 Z`} fill="#6E5034" /></Plane>
        <Plane d={S4.water.d} name="water">
          <path d={`M ${DOCK.x - 3000} 30 L ${DOCK.x + 3000} 30 L ${DOCK.x + 3000} 900 L ${DOCK.x - 3000} 900 Z`} fill="#16244A" />
          {Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${DOCK.x - 1300 + i * 110 + 30 * Math.sin(t * 0.8 + i)} ${60 + (i % 5) * 34} l ${60 + 20 * (i % 3)} 0`} stroke="#3E5A8A" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}
          {Array.from({length: 7}).map((_, i) => <path key={`l${i}`} d={`M ${S4.lamp.x + 40 + i * 14 + 10 * Math.sin(t * 2 + i)} ${70 + i * 26} l ${40 - i * 4} 0`} stroke="#FFC46A" strokeWidth={5} strokeLinecap="round" opacity={0.55 - i * 0.05} />)}
          {plops.map((k, i) => (k > 0 ? <g key={i} transform={`translate(${plopX(i)} ${70 + 10 * i})`}><Plop k={k} s={0.8} /><Ripple k={k} r={70} /></g> : null))}
          {t < SC.s4 + 0.9 ? <g transform={`translate(${DOCK.x - 40} 90)`}><Ripple k={0.25 + (t - SC.s4) * 0.9} r={160} /></g> : null}
        </Plane>
      </>
    ),
  };
};
const LampPost4: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M -8 -520 L 8 -520 L 8 0 L -8 0 Z" fill={C15.woodDk} />
    <path d="M 0 -500 L 90 -500" stroke={C15.woodDk} strokeWidth={10} />
    <g transform={`translate(84 -500) rotate(${2 * Math.sin(t * 1.3)})`}>
      <path d="M 0 0 L 0 40" stroke="#2E2A36" strokeWidth={4} />
      <path d="M -22 40 L 22 40 L 18 54 L -18 54 Z" fill="#3B3F4A" />
      <path d="M -18 54 L 18 54 L 18 100 L -18 100 Z" fill="#FFD27A" />
      <path d="M -8 64 L 8 64 L 8 90 L -8 90 Z" fill="#FFF3C8" opacity={0.8 + 0.15 * Math.sin(t * 9)} />
      <path d="M -22 100 L 22 100 L 16 110 L -16 110 Z" fill="#3B3F4A" />
    </g>
  </g>
);
export const _s15a = {SHOP, clamp01, H, SPEC, REC15, Who: null as Who | null, blinkLid, DOCK};
