// Short #15: shared acting / holding helpers and the two FULLY animated gate scenes.
//  scene 1 (0 – SC.s2) "the mad act": the purse slap, coins in the air that bounce and lie still, the jar tower that
//         leans jar by jar, the sixth jar from under the counter, Vik stepping under it, the town staring.
//  scene 4 (SC.s4 – SC.s5) "Gus shows him": night dock, one lantern. 15¢ here (chalk on the barrel, a small pile),
//         49¢ there (the slate on the ship, a tall pile), the jar moved between them, the hold, the coins plopping.
import {rrectD} from '../../flatgeo/style';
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
  // poleSoft (opt-in rig setting): the elbow changes side gradually as the hand crosses the pole line, never in one frame
  return {target: pushOut(look, pz, side, toSpine(who, pz, [wp[0] - x, wp[1]]), pole), pole, poleSoft: 0.25, hand: 'fist', hand2, wr};
};
function pushOut(look: Look15, pz: Pose, side: -1 | 1, tg: P, pole: P): P {
  const who = whoOf15(look), S = SPEC[who];
  const sp = armGeom2(who, pz.turn ?? 0, side, {target: tg, pole}, pz.shrug ?? 0).sp;
  const L = S.upper + S.fore, dist = Math.hypot(tg[0] - sp[0], tg[1] - sp[1]), pn = Math.hypot(pole[0], pole[1]) || 1;
  const r = 0.72 * L, push = Math.max(0, r - dist);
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
  // the shoulder swings the short way round, except near a half turn (hand down ↔ hand up), where the short way would flip
  // from frame to frame: then it always goes round the outside (sh +90), never across the body
  const wrap = (d: number) => ((((d % 360) + 540) % 360) - 180);
  const dSh = (() => { const d = wrap(B.sh - A.sh); if (Math.abs(d) < 120) return d; const alt = d > 0 ? d - 360 : d + 360; const mid = (q: number) => Math.abs(wrap(A.sh + q / 2 - 90)); return mid(d) <= mid(alt) ? d : alt; })();
  return {hand: base.hand, hand2: base.hand2, sh: A.sh + dSh * k, el: A.el + wrap(B.el - A.el) * k, wr: lerp(a.wr ?? 0, b.wr ?? 0, k)};
};
export const sstep = (k: number) => k * k * (3 - 2 * k); // smoothstep: half the peak speed of the camera ease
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
// SCENE 1: the mad act. Town street, day. One take. Vik stands in front of the giants' black cart: his right hand
// slaps the purse on the cart top, his left (cart-side) hand holds the jar tower out to the left, away from his face.
// The hat man, behind the cart further left, takes jars from the crate and stacks them: 3 at frame 0, 5 by "ruin him",
// the sixth on "more". Every beat changes something at least every 0.6 s.
// ====================================================================================================================
export const V1 = {x: -200, d: 0};
export const MAN1 = {x0: -900, x: -545, d: 54}; // behind the cart (his legs behind its skirt), far left of Vik
const CART_TOP = -210, CART_D = STALL.d;
const CRATE1 = {x: STALL.x - 160}; // the giants' crate on the cart top (3 jar tops show; one goes each time he takes one)
export const FR1_15 = duo(-640, 10, {maxH: 640});
const C1b = duo(-600, -20, {maxH: 660}); // the purse and the coins
const C1c = duo(-660, 0, {maxH: 640}); // the jars, the smiles
const C1d = duo(-830, 320, {maxH: 560, d: 90}); // the town: close, little sky
const CROWD1: {look: Look15; x: number; d: number; turn: number}[] = [
  {look: 't1', x: -800, d: 200, turn: 0.45}, {look: 't5', x: -700, d: 380, turn: 0.4}, {look: 'nik', x: -640, d: 20, turn: 0.5},
  {look: 't2', x: 30, d: 130, turn: -0.4}, {look: 't4', x: 150, d: 30, turn: -0.5}, {look: 't3', x: 270, d: 250, turn: -0.45},
];
const SLAP = -0.2;
const MOUTH: P = [V1.x + 62, CART_TOP - 10];
// the coins fly left onto the cart top (towards the hat man), bounce and lie still
const COINS1 = Array.from({length: 9}, (_, i) => ({
  r: 14 + 6 * hash(i, 1), k: (i % 3 === 0 ? 'nickel' : i % 4 === 1 ? 'gold' : 'copper') as CoinK,
  p0: [MOUTH[0] + (hash(i, 2) - 0.5) * 30, MOUTH[1] - 4] as P, v0: [-(160 + 520 * hash(i, 3)), -(480 + 360 * hash(i, 4))] as P, spin: 480 + 700 * hash(i, 5),
}));
const LAST = 2.12; // the last coin falls out of the shaken purse; it lands on "coins" and stays by Vik's hand
// the jars the hat man adds: [into the crate, lifted out, seated]
const J4: [number, number, number] = [2.72, 2.98, 3.36], J5: [number, number, number] = [3.52, 3.78, 4.22];
export const SIXTH = 6.92;
const J6: [number, number, number] = [6.12, 6.34, SIXTH];
const nJars = (t: number) => 3 + (t >= J4[2] ? 1 : 0) + (t >= J5[2] ? 1 : 0) + (t >= SIXTH ? 1 : 0);
// a one-sided sway (only ever to the left, away from Vik's face): 0 → -amp → 0, decaying
const swayL = (q: number, amp: number, w: number, damp: number) => (q <= 0 ? 0 : -amp * Math.exp(-damp * q) * (1 - Math.cos(w * q)) / 2);

// Vik in scene 1 (also used for the loop's last seconds in scene 8: t < 0 is the run-up to the slap)
export const vik1 = (t: number, frame: number) => {
  const st = stride(t, V1.x, [[7.0, V1.x - 34, 2, 0.2]], 26);
  const x = st.x;
  const save = sm(t, 0.82, 1.05) * (1 - sm(t, 1.2, 1.6)); // "named Vik": the tower sways, his hips go under it
  const empty = sm(t, 2.42, 2.6) * (1 - sm(t, 2.95, 3.2)); // he looks into the purse: empty
  const grin = sm(t, 4.55, 4.85) * (1 - sm(t, 5.45, 5.7)); // "trying to ruin him": he smiles back, wider
  const chin = sm(t, 5.72, 5.9) * (1 - sm(t, 6.15, 6.4)); // "asked for more": the chin points at the crate
  const step = sm(t, 6.98, 7.4) * (1 - 0.6 * sm(t, 7.6, 8.1)); // he steps under the tipping tower: knees bend
  const dipJ = (k: number) => kick(t - k, {rise: 0.05, damp: 7, w: 10}); // a jar lands: the arm and knees take it
  const jarDip = dipJ(J4[2]) + dipJ(J5[2]) + 1.4 * dipJ(SIXTH);
  const pose: Pose = {
    turn: act(t, [[0, -0.22], [2.4, -0.05, 0.25], [3.0, -0.3, 0.3], [4.55, -0.38, 0.3], [5.6, -0.25, 0.3], [7.6, -0.1, 0.4]]),
    lean: act(t, [[-1, -2], [-0.3, -2], [SLAP, -6, 0.1], [0.4, -3, 0.3], [0.82, 5, 0.2], [1.2, -1, 0.35], [2.45, 3, 0.2], [3.0, -2, 0.3], [4.55, -7, 0.3], [5.5, -2, 0.3], [7.0, 6, 0.2], [7.6, 1, 0.4]]),
    breathe: breath(t, 6), squash: 1 - 0.03 * kick(t - SLAP, {rise: 0.04, damp: 6, w: 9}) - 0.02 * jarDip,
    pelvis: [-18 * save - 8 * step, st.dip + 10 * save + 16 * step + 6 * jarDip], legL: st.legs.legL, legR: st.legs.legR,
    eyes: (t > 0.8 && t < 1.15) || (t > 6.98 && t < 7.5) ? 'wide' : t > 2.5 && t < 2.9 ? 'wide' : grin > 0.5 ? 'squeeze' : 'open',
    mouth: (t > 0.82 && t < 1.1) || (t > 6.98 && t < 7.45) ? 'O' : empty > 0.5 ? 'frown' : grin > 0.3 ? 'AI' : chin > 0.3 ? 'smirk' : t > 1.15 && t < 1.5 ? 'E' : 'smirk',
    look: (() => {
      if (t < 0.8) return [-0.1, 0.5] as P; // down at the coins
      if (t < 1.4) return [-0.6, -0.7] as P; // up at the swaying tower
      if (t < 2.4) return [0.4, 0.4] as P; // at the purse he shakes
      if (t < 2.95) return [0.45, 0.75] as P; // into the purse: empty
      if (t < 4.4) return [-0.65, -0.35 - 0.3 * sm(t, 3.0, 3.3)] as P; // at each jar going on
      if (t < 5.7) return [-0.7, -0.05] as P; // at the hat man, grinning
      if (t < 6.3) return [-0.6, -0.4] as P; // chin at the crate
      if (t < 7.55) return [-0.5, -0.85] as P; // up at the sixth jar
      return [0.15, 0] as P; // to us, a little proud
    })(),
    browL: {lift: 0.05 + 0.35 * empty + 0.3 * chin + (t > 6.98 && t < 7.5 ? 0.3 : 0), tilt: -4}, browR: {lift: 0.1 + 0.35 * empty + 0.4 * chin + (t > 6.98 && t < 7.5 ? 0.3 : 0), tilt: 6},
    headTilt: act(t, [[0, 2], [0.85, -6, 0.2], [1.3, 2, 0.3], [2.45, 8, 0.2], [2.95, 0, 0.3], [4.6, -7, 0.25], [5.5, 0, 0.3], [5.74, 10, 0.16], [6.1, 3, 0.3], [6.98, -4, 0.15], [7.5, 0, 0.4]]),
    headNod: act(t, [[0, 3], [0.85, -6, 0.2], [1.3, 0, 0.3], [2.45, 10, 0.2], [2.95, 0, 0.3], [4.6, 3, 0.25], [5.1, -2, 0.2], [5.5, 0, 0.3], [5.74, -10, 0.16], [6.1, -1, 0.3], [6.98, -5, 0.15], [7.5, 0, 0.4]]),
    shrug: act(t, [[0, 0], [2.92, 12, 0.15], [3.25, 2, 0.3], [6.98, 10, 0.12], [7.5, 2, 0.4], [7.9, 8, 0.2], [8.2, 2, 0.3]]),
    lid: blinks(frame, 2),
  };
  const pz = body15('vik', pose);
  // right hand: the purse slapped upside down on the cart top, lifted, shaken (the last coin), up to his chest to look
  // in (below his face), then down at his hip
  const shake = t > 1.62 && t < 2.2 ? 12 * Math.sin((t - 1.62) * 2 * Math.PI * 3.6) : 0;
  const up = sm(t, 1.4, 1.62), look = sm(t, 2.36, 2.56) * (1 - sm(t, 2.95, 3.3)), down = sm(t, 3.0, 3.4), pre = 1 - sm(t, -0.5, SLAP);
  const onCart: P = [V1.x + 60 + 4 * Math.sin(t * 3), CART_TOP - 46 - 12 * kick(t - SLAP, {rise: 0.03, damp: 7, w: 10})];
  let ph = lp(lp(onCart, [V1.x + 76, CART_TOP - 128 + shake], up), [V1.x + 40, -372], look);
  ph = lp(ph, [V1.x + 70, -262], down * (1 - look));
  const purseHand = t < SLAP ? lp(onCart, [V1.x + 66, CART_TOP - 180], pre) : ph;
  pz.armR = palm('vik', pz, x, purseHand, 1, [0.5, 1], 'grip');
  // left hand: palm up under the tower's base, held out to the cart side; it takes each new jar's weight
  const low = sm(t, 6.0, 6.3) * (1 - sm(t, 7.5, 8.0));
  const baseC: P = [x - 132 - 10 * save, -250 + 12 * low + 8 * jarDip - 4 * Math.sin(t * 2.2) - 6 * step];
  pz.armL = palm('vik', pz, x, baseC, -1, [-0.9, 0.55], 'relaxed');
  const h = handAt('vik', pz, x, -1);
  // the tower: a stack of separate jars, each answering the one below a frame later; it only ever leans LEFT (away
  // from his face). The sway on "named Vik", a nod per new jar, the tip after the sixth, his step under it.
  const n = nJars(t);
  const slapJig = pendulum(t - SLAP, {amp: 2.2, w: 13, damp: 4});
  const abs = Array.from({length: n}, (_, i) => {
    const q = t - i * 0.035;
    const sway = swayL(q - 0.78, 9, 6.5, 1.5) + swayL(q - J4[2], 3, 9, 4) + swayL(q - J5[2], 3.5, 9, 4);
    const tp = -7 * sm(q, SIXTH, SIXTH + 0.26) + 6 * sm(q, 7.08, 7.5) + swayL(q - 7.42, 3, 10, 2.6);
    return -(1.5 + i * 1.3) * (1 - 0.5 * low) - 0.8 * (1 + Math.sin(2.1 * q + 0.4)) - Math.abs(slapJig) * (1 + 0.3 * i) + sway * (0.5 + 0.25 * i) + 7 * save * (0.3 + 0.1 * i) + tp * (0.4 + 0.22 * i);
  });
  const slide = -10 * EASE.aosSoft(ramp(t, 7.18, 7.42));
  const base: P = [h.p[0], h.p[1] - HAND2_R.vik * 0.55];
  return {x, pz, base, abs, slide, n, purse: {up: sm(t, 1.4, 1.6)}, mid: null};
};
// the purse in Vik's hand: upside down (mouth to the boards) until he lifts it, then turned over
export const PurseHeld: React.FC<{k: number; ang: number}> = ({k, ang}) => (
  <g transform={`rotate(${-ang})`}><g transform={`translate(0 23) rotate(${180 * (1 - k)}) translate(0 -23) translate(0 46)`}><Purse open={0.4} /></g></g>
);
// a hand path through timed keys [t, point], eased between keys, lifted on an arc
export const keyPath = (t: number, keys: [number, P, number?][]): P => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, p1, lift = 0] = keys[i], [t0, p0] = keys[i - 1];
    if (t < t1) { const k = sstep(ramp(t, t0, t1)); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - lift * Math.sin(Math.PI * k)]; }
  }
  return keys[keys.length - 1][1];
};

const man1 = (t: number, frame: number, x0 = MAN1.x0) => {
  const st = stride(t, x0, [[0.42, MAN1.x, 3, 0.24]], 26);
  const x = st.x;
  const leanIn = sm(t, 4.4, 4.7) * (1 - sm(t, 5.35, 5.7)); // "trying to ruin him": he leans in, a thin smile
  const drop = sm(t, 5.92, 6.08); // "more": his smile drops
  const reach6 = sm(t, 6.4, 6.75) * (1 - sm(t, 7.0, 7.35));
  const back = sm(t, 7.0, 7.2) * (1 - sm(t, 7.6, 8.0)); // the tower tips his way: he leans back
  const pose: Pose = {
    turn: act(t, [[0, 0.75], [1.05, 0.42, 0.3], [2.6, 0.5, 0.25], [4.4, 0.3, 0.3], [5.6, 0.42, 0.3]]),
    lean: act(t, [[0, 1], [1.2, 7, 0.25], [1.95, 2, 0.3], [2.8, 5, 0.2], [3.4, 1, 0.2], [3.6, 5, 0.2], [4.25, 1, 0.2]]) + 1.5 * leanIn + 6 * reach6 - 13 * back,
    lift: 34 * reach6, shrug: 10 * reach6 + 6 * drop * (1 - reach6),
    breathe: breath(t, 8), pelvis: [0, st.dip],
    legL: st.legs.legL, legR: st.legs.legR,
    eyes: t > 7.0 && t < 7.5 ? 'wide' : drop > 0.5 ? 'open' : 'half', mouth: t > 7.0 && t < 7.5 ? 'O' : drop > 0.5 ? (t < 6.6 ? 'frown' : 'rest') : t > 1.1 ? 'smirk' : 'rest',
    look: t < 1.0 ? [0.6, 0] : t < 2.3 ? [0.4, 0.6] : t < 4.3 ? [0.5, -0.2] : t < 5.7 ? [0.7, -0.15] : t < 6.1 ? [0.6, -0.2] : [0.5, -0.6],
    browL: {lift: drop * 0.4 * (1 - sm(t, 6.6, 6.9)), tilt: -6 + 10 * drop}, browR: {lift: drop * 0.45 * (1 - sm(t, 6.6, 6.9)), tilt: -2 + 8 * drop},
    headNod: act(t, [[0, 0], [1.5, 5, 0.2], [1.8, 0, 0.3], [4.6, 5, 0.25], [5.3, 0, 0.3], [5.95, -5, 0.12], [6.2, 0, 0.25]]), headTilt: act(t, [[0, -4], [4.6, 11, 0.3], [5.4, -2, 0.3], [6.6, -8, 0.4]]) - 6 * back,
    lid: blinks(frame, 5),
  };
  const pz = body15('hat', pose);
  // coins: his near hand (+x side) sweeps them across the boards to his far hand, cupped at the cart edge; the far
  // fist to his pocket
  const cup: P = [x + 10, CART_TOP - 14];
  const sweepK = sm(t, 1.28, 1.92);
  const pocket = sm(t, 2.02, 2.38) * (1 - sm(t, 2.9, 3.3));
  const restL: P = [x - 34, -232];
  const nearL = t < 1.1 ? restL : t < 2.0 ? lp(restL, cup, sm(t, 1.1, 1.3)) : lp(cup, [x - 18, -320], pocket);
  pz.armL = aim('hat', pz, x, nearL, -1, [-0.4, 0.9], t > 1.98 && t < 3.2 ? 'fist' : 'relaxed');
  return {x, pz, cup, sweepK, pocket, leanIn, drop};
};

export const scene1 = (t: number, frame: number): R15 => {
  const v = vik1(t, frame);
  const m = man1(t, frame);
  const camMove = path(FR1_15, [[1.3, C1b, 0.9], [2.65, C1c, 0.8], [4.5, FR1_15, 0.7], [6.98, C1d, 1.1]]);
  const cam = camMove(t);
  // the man's right hand: rests on the cart top; sweeps the coins; takes jars from the crate and seats them on the
  // tower, one by one, up his own side (never behind Vik's head)
  const seatAt = (q: number, k: number): P => { const vv = vik1(q, frame), ab = vv.abs.length > k ? vv.abs.slice(0, k + 1) : [...vv.abs, ...Array(k + 1 - vv.abs.length).fill(vv.abs[vv.abs.length - 1] - 1.3)]; return towerPts(vv.base, ab, 0)[k]; };
  const seatM = (q: number, k: number): P => { const s = reproj(camMove(q), seatAt(q, k), V1.d, MAN1.d); return [s[0] - 2, s[1] + 4]; };
  const crateJar = (i: number): P => reproj(cam, [CRATE1.x + 40 - i * 18, CART_TOP - 40], CART_D, MAN1.d);
  const rest: P = [m.x + 64, CART_TOP - 22];
  const sweepFrom: P = reproj(cam, [V1.x - 70, CART_TOP - 16], CART_D, MAN1.d);
  const sweepTo: P = [m.cup[0] + 30, CART_TOP - 16];
  const mid = (q: number, k: number): P => { const st = seatM(q, k); return [Math.max(st[0], m.x + 200), lerp(CART_TOP - 40, st[1], 0.45)]; };
  const jobs: [number, P, number?][] = [
    [1.1, rest], [1.28, sweepFrom, 10], [1.92, sweepTo], [2.2, rest, 10],
    // each lift goes out in front of him (mid key), never up past his own shoulder
    [J4[0], crateJar(0), 10], [J4[1], crateJar(0)], [lerp(J4[1], J4[2], 0.5), mid(J4[2], 3)], [J4[2], seatM(J4[2], 3)], [J4[2] + 0.34, crateJar(1), 30], [J5[1], crateJar(1)], [lerp(J5[1], J5[2], 0.5), mid(J5[2], 4)], [J5[2], seatM(J5[2], 4)], [J5[2] + 0.2, mid(J5[2], 4)], [J5[2] + 0.45, rest],
    [J6[0], rest], [J6[1], crateJar(2), 10], [J6[1] + 0.12, crateJar(2)], [lerp(J6[1] + 0.12, SIXTH, 0.5), mid(SIXTH, 5)], [SIXTH, seatM(SIXTH, 5)], [SIXTH + 0.5, [m.x + 50, -300], 20], [SIXTH + 1.1, rest, 10],
  ];
  const rT = keyPath(t, jobs);
  m.pz.armR = aim('hat', m.pz, m.x, rT, 1, [0.6, 0.8],
    (t > J4[1] && t < J4[2]) || (t > J5[1] && t < J5[2]) || (t > J6[1] && t < SIXTH) ? 'grip' : 'relaxed');
  const mh = handAt('hat', m.pz, m.x, 1);
  const carrying = (t > J4[1] && t < J4[2]) || (t > J5[1] && t < J5[2]) || (t > J6[1] + 0.12 && t < SIXTH);
  const carried: P | null = carrying ? [mh.p[0], mh.p[1] - HAND2_R.vik * 0.4] : null;
  const taken = (t > J4[1] ? 1 : 0) + (t > J5[1] ? 1 : 0) + (t > J6[1] + 0.12 ? 1 : 0);
  // coins: thrown at the slap, bounce, lie still; the sweep pushes them to the cup; the fist takes them
  const handInCart = reproj(cam, mh.p, MAN1.d, CART_D);
  const coins = COINS1.map((c, i) => {
    const k = t - SLAP;
    if (k < 0) return null;
    const q = toss(k, c.p0, c.v0, {floor: CART_TOP, bounce: 0.32, spin: c.spin});
    const q2 = toss(k + F, c.p0, c.v0, {floor: CART_TOP, bounce: 0.32, spin: c.spin});
    const still = q.y === CART_TOP && q2.y === CART_TOP && Math.abs(q2.x - q.x) < 0.5;
    let x = Math.max(STALL.x - 250, Math.min(STALL.x + 250, q.x));
    if (t > 1.28) x = Math.min(x, Math.max(m.cup[0] + 4 + i * 2, handInCart[0] - 16 - (i % 3) * 5));
    if (t > 1.99) return null; // in his closed fist
    return <FlyCoin key={i} x={x} y={q.y} a={q.a} flat={still || t > 1.28} r={c.r} k={c.k} />;
  });
  const lastK = t - LAST;
  const lastP0 = reproj(cam, [V1.x + 76, CART_TOP - 128 + 46], V1.d, CART_D);
  const lastQ = lastK > 0 ? toss(lastK, [lastP0[0], lastP0[1]], [20, 20], {floor: CART_TOP, bounce: 0.3, spin: 900}) : null;
  const vh = handAt('vik', v.pz, v.x, 1);
  // the town: they come round the cart on the pull-back; one taps his temple, Nik slaps his forehead
  const crowd = CROWD1.map((c, i) => {
    const out = c.x < V1.x ? -1 : 1, t0 = 6.7 + 0.06 * (i % 3);
    const st = stride(t, c.x + out * 360, [[t0, c.x, 6, 0.12]], 20);
    const walk = sm(t, t0 - 0.1, t0 + 0.1) * (1 - sm(t, t0 + 0.55, t0 + 0.8));
    const pose = person15(c.look, t, frame, t > 7.25 ? 'stare' : 'idle', lerp(c.turn, -out * 1.15, walk));
    pose.legL = st.legs.legL; pose.legR = st.legs.legR; pose.pelvis = [0, st.dip];
    if (c.look === 't2' && t > 7.3) {
      const tap = Math.max(0, Math.sin((t - 7.65) * 2 * Math.PI * 2.4)) * sm(t, 7.65, 7.75);
      pose.armR = blendArm(c.look, pose, 1, pose.armR ?? {sh: 8, el: 12}, {target: [36 + 6 * tap, -470 - 6 * tap], pole: [0.8, 0.3], hand: 'point', hand2: 'point'}, sstep(ramp(t, 7.3, 7.75)));
      pose.headTilt = -6; pose.mouth = 'smirk'; pose.eyes = 'half'; pose.browL = {lift: 0.3, tilt: 10};
    }
    if (c.look === 'nik' && t > 7.25) {
      const slap = sstep(ramp(t, 7.55, 7.85)), wind = sstep(ramp(t, 7.25, 7.55));
      pose.armL = blendArm(c.look, pose, -1, pose.armL ?? {sh: 8, el: 10}, blendArm(c.look, pose, -1, {target: [-46, -190], pole: [-0.8, 0.6], hand: 'open', hand2: 'relaxed'}, {target: [-12, -284], pole: [-1, -0.1], hand: 'open', hand2: 'relaxed'}, slap), wind);
      const hit = kick(t - 7.85, {rise: 0.03, damp: 7, w: 12});
      pose.headNod = -8 * slap - 6 * hit; pose.headTilt = -6 * slap; pose.eyes = slap > 0.5 ? 'shut' : 'wide'; pose.mouth = slap > 0.5 ? 'frown' : 'O'; pose.lean = -3 * slap - 2 * hit;
    }
    return <Cast15 key={c.look} look={c.look} x={st.x} d={c.d} pose={pose} name={c.look} />;
  });
  return {
    world: 'town', light: 'day', cam, card: true, kick: impact(t, [{at: SLAP + 0.02, amp: 6}, {at: SIXTH + 0.02, amp: 3}]),
    set: null,
    zoom: t > 8.42 ? (() => { const p = towerPts(v.base, v.abs, v.slide)[1]; const s = project(cam, p[0] + 4, p[1] - 9, V1.d); return {at: [s.x, s.y] as P, k: EASE.inOut(ramp(t, 8.42, SC.s2))}; })() : undefined,
    body: (
      <>
        {crowd}
        <Cast15 look="hat" x={m.x} d={MAN1.d} pose={m.pz} name="hatman" ready shadow={false} />
        <Plane d={MAN1.d - 1} name="jar6">{carried ? <WJar p={carried} a={3} /> : null}</Plane>
        <Plane d={CART_D + 4} name="skirt"><g transform={`translate(${STALL.x} 0)`}><path d={`M -250 ${CART_TOP + 10} L 250 ${CART_TOP + 10} L 262 -8 L -262 -8 Z`} fill="#24222C" /><path d={`M -250 ${CART_TOP + 10} L 250 ${CART_TOP + 10} L 250 ${CART_TOP + 36} L -250 ${CART_TOP + 36} Z`} fill="#3A3846" /></g></Plane>
        <Prop15 x={STALL.x} d={CART_D} name="cart"><BlackCart crates={0} awning awnUp={230} sag={2 * kick(t - SLAP, {rise: 0.03, damp: 8, w: 14})} /></Prop15>
        <Prop15 x={CRATE1.x} d={CART_D} name="crate" y={CART_TOP}><Crate label="black" w={200} n={3 - taken} /></Prop15>
        <Plane d={CART_D} name="coins">{coins}{lastQ ? <FlyCoin x={lastQ.x} y={lastQ.y} a={lastQ.a} flat={lastK > 0.9} r={11} k="copper" /> : null}</Plane>
        <Cast15 look="vik" x={v.x} d={V1.d} pose={v.pz} name="vik" ready holdR={<PurseHeld k={v.purse.up} ang={vh.ang} />} />
        <Plane d={V1.d - 1} name="tower"><Tower base={v.base} abs={v.abs} slide={v.slide} /></Plane>
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 4: Gus shows him. Night dock, no cuts. 15¢ here, 49¢ there.
// ====================================================================================================================
// Left to right, clear gaps: Vik on the mooring post | barrel A (15¢ slate, small pile) | Gus | barrel B (tall pile,
// under the ship's 49¢ slate). Gus steps a little toward the barrel he works on, uses the hand on that side (never
// across his body) and comes back to the middle for the hold. The two prices are the same slate, same number size.
const M4 = DOCK.x + 380;
export const S4 = {
  vik: {x: DOCK.x + 10, d: -60}, post: {x: DOCK.x + 10, d: -56, h: 80}, lamp: {x: DOCK.x - 300, d: 20},
  A: {x: M4 - 185, d: 30}, B: {x: M4 + 185, d: 30}, gus: {x: M4, d: 20}, ship: {x: DOCK.x + 330, d: 170}, water: {d: -170},
};
const BTOP = -112; // short barrels (0.62 tall): their tops at Gus's chest, so he sets the jar down in front of him, not over his shoulder
const SLATE_W = 190; // both prices: the same slate, the same number size
const slateA = {x: S4.A.x, y: -400}; // on a post over barrel A (the same height and size as the 49¢ over B)
const slateB = {x: S4.B.x, y: -400}; // hung from the ship's rail over barrel B
const C4open = on(DOCK.x - 10, 30, -150, 0.66, 1.8, 35, 230);
const C4a = duo(DOCK.x - 200, DOCK.x + 330, {maxH: 470, feet: 0.64});
const C4wide = duo(DOCK.x - 70, S4.B.x + 105, {maxH: 470, feet: 0.64});
const C4A = duo(DOCK.x - 100, M4 + 90, {maxH: 470, feet: 0.64});
const C4B = duo(M4 - 110, S4.B.x + 120, {maxH: 470, feet: 0.64});
export const S4T = {
  sailor: T('sailor'), set: T('set'), jars: T('jars', 3), here: T('here', 0), fifteen: T('fifteen', 1), cents: T('cents', 2),
  then: T('then', 1), pointed: T('pointed'), ship: T('ship'), back: T('back', 0), same: T('same'), jar: T('jar', 0), fortynine: T('fortynine', 1),
  they: T('they', 0), lost: T('lost'), here2: T('here', 1), made: T('made', 1), there: T('there', 0), fortyEnd: TE('fortynine', 1),
};
const gus4 = (t: number, frame: number) => {
  const s = S4T;
  // in from the ship side (side view), to the middle; steps toward A to set, chalk and pay; to B for the tall pile and
  // the jar; back to the middle for the hold
  const st = stride(t, DOCK.x + 780, [
    [s.sailor - 0.5, M4 - 85, 9, 0.15], [s.ship - 0.05, M4 + 85, 3, 0.18], [s.back + 0.32, M4 - 85, 3, 0.16], [s.same + 0.1, M4 + 85, 3, 0.2], [s.fortynine + 0.35, M4, 2, 0.2],
  ], 18);
  const x = st.x;
  // side-on (≥0.8) while he walks in, then fast through the 0.35–0.75 band to near front (≤0.3), and only small turns after
  const turn = (() => {
    if (t < s.set - 0.37) return -1.0;
    if (t < s.set - 0.12) return lerp(-1.0, -0.25, EASE.inOut(ramp(t, s.set - 0.37, s.set - 0.12))); // 0.25 s: passes the 0.35–0.75 band, never holds in it
    return act(t, [[0, -0.25], [s.ship - 0.1, 0.2, 0.15], [s.back + 0.25, -0.2, 0.12], [s.same + 0.05, 0.15, 0.2], [s.fortynine + 0.4, 0, 0.2], [s.lost, -0.2, 0.2], [s.made, 0.2, 0.2]]);
  })();
  const pose: Pose = {
    turn, breathe: breath(t, 7), pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR,
    lean: act(t, [[0, 0], [s.set + 0.05, -7, 0.25], [s.jars, 0, 0.3], [s.here, -8, 0.2], [s.cents + 0.5, 0, 0.3], [s.ship + 0.3, 6, 0.2], [s.back + 0.2, 0, 0.2], [s.same - 0.05, -7, 0.15], [s.same + 0.3, 0, 0.2], [s.jar + 0.1, 6, 0.2], [s.fortynine + 0.2, 0, 0.3]]),
    eyes: 'open', mouth: t > s.lost ? 'smirk' : t > s.fortyEnd - 0.4 ? 'rest' : t > s.here ? 'smirk' : 'rest',
    look: t < s.set ? [-0.6, 0.1] : t < s.jars + 0.3 ? [-0.5, 0.3] : t < s.cents + 0.6 ? [-0.6, 0.4] : t < s.pointed ? [-0.9, 0] : t < s.ship + 0.6 ? [0.7, -0.6] : t < s.same ? [0.6, 0.3] : t < s.fortynine + 0.3 ? [0.2, 0.2] : t < s.lost ? [-0.9, 0] : t < s.made ? [-0.5, 0.4] : [0.6, 0.1],
    headNod: act(t, [[0, 0], [s.set, 6, 0.2], [s.set + 0.4, 0, 0.3], [s.fortyEnd + 0.05, 5, 0.18], [s.fortyEnd + 0.35, 0, 0.3]]),
    headTilt: act(t, [[0, 0], [s.pointed, -6, 0.2], [s.ship + 0.4, 0, 0.3], [s.lost, 5, 0.2], [s.made, -5, 0.2]]),
    browL: {lift: t > s.pointed && t < s.ship + 0.4 ? 0.3 : t > s.fortyEnd && t < s.they ? 0.35 : 0}, browR: {lift: t > s.pointed && t < s.ship + 0.4 ? 0.3 : t > s.fortyEnd && t < s.they ? 0.35 : 0},
    lid: blinks(frame, 7, 34),
  };
  return {x, pose};
};
const vik4 = (t: number, frame: number) => {
  const s = S4T;
  const hold0 = s.fortyEnd, hold1 = hold0 + 0.45; // the 0.45 s hold: he stops breathing, then his back straightens
  const straight = sm(t, hold1 - 0.05, hold1 + 0.3);
  const up = sm(t, s.made - 0.25, s.made + 0.15); // he stands up
  const glance = sm(t, s.jars, s.jars + 0.25);
  const pose: Pose = {
    turn: act(t, [[0, 0.1], [s.jars, 0.25, 0.3], [s.pointed + 0.1, 0.45, 0.3], [s.made, 0.15, 0.3]]),
    breathe: t > hold0 && t < hold1 ? 0.2 : breath(t, 6),
    pelvis: [0, 158 * (1 - up)], shrug: lerp(-14, 6, straight) * (1 - up) + 6 * up,
    headNod: lerp(lerp(16, 8, glance), -3, straight) * (1 - up),
    headTilt: lerp(-7, 0, Math.max(glance, straight)) + act(t, [[0, 0], [s.pointed + 0.1, -5, 0.25], [s.ship + 0.5, 0, 0.3]]),
    lean: lerp(8, 0, straight) * (1 - up),
    legL: {hip: 0, knee: 0, foot: lp([-70, 0], [-26, 0], up) as P}, legR: {hip: 0, knee: 0, foot: lp([56, 0], [26, 0], up) as P},
    eyes: t < s.jars ? 'half' : t > hold0 && t < hold1 + 0.5 ? 'wide' : 'open',
    mouth: t < s.here ? 'frown' : t < hold1 ? 'rest' : t < s.made ? 'O' : 'AI',
    // eyes: the jar; the 15; the ship; then small pile, tall pile, small pile (and the tall one again) as the jar moves
    look: (() => {
      if (t < s.jars) return [0.1, 0.8] as P;
      if (t < s.pointed + 0.1) return [0.55, 0.15] as P;
      if (t < s.same) return [0.9, -0.55] as P;
      const seq: [number, P][] = [[s.same, [0.5, 0.15]], [s.jar + 0.05, [0.95, -0.15]], [s.fortynine + 0.25, [0.5, 0.15]], [s.fortynine + 0.65, [0.95, -0.15]], [hold0, [0.7, -0.05]]];
      let q: P = seq[0][1];
      for (const [at, p] of seq) if (t >= at) q = p;
      return q;
    })(),
    lid: blinks(frame, 3, 34),
    browL: {lift: t > hold0 ? 0.4 : t < s.jars ? 0 : 0.1, tilt: t < s.here ? 12 : 0}, browR: {lift: t > hold0 ? 0.4 : t < s.jars ? 0 : 0.1, tilt: t < s.here ? 12 : 0},
  };
  return {pose, straight, up};
};
export const scene4 = (t: number, frame: number): R15 => {
  const s = S4T;
  const camPath = path(C4open, [[SC.s4 + 0.15, C4a, 1.0], [s.sailor + 0.2, C4wide, 1.0], [s.here - 0.3, C4A, 0.5], [s.pointed - 0.05, C4wide, 0.5], [s.ship + 0.1, C4B, 0.45], [s.back + 0.35, C4wide, 0.5], [s.lost - 0.1, C4A, 0.4], [s.made - 0.15, C4wide, 0.4]]);
  const cam = camPath(t);
  const g = gus4(t, frame), vk = vik4(t, frame);
  const gz = body15('gus', g.pose), vz = body15('vik', vk.pose);
  // the ship rocks and bumps the dock on "They lost"; barrel A tilts; its small pile slides off into the water
  const bump = t - (s.they + 0.05);
  const rock = bump > 0 ? pendulum(bump, {amp: 2.4, w: 5, damp: 1.4}) : 0;
  const tilt = bump > 0 ? -7 * kick(bump - 0.08, {rise: 0.1, damp: 3.2, w: 7}) : 0;
  const toG = (p: P, d: number) => reproj(cam, p, d, S4.gus.d);
  const jarA: P = [S4.A.x - 12, BTOP], jarB: P = [S4.B.x - 40, BTOP], pileA: P = [S4.A.x + 34, BTOP], pileB: P = [S4.B.x + 6, BTOP];
  // the jar's timeline: in Gus's left hand (walking in) → on A → left hand → passed to the right hand at his chest → on B
  const setA = s.set + 0.35, grabA = s.same - 0.1, pass = s.same + 0.4, setB = s.jar + 0.5;
  const chalk0 = s.here + 0.05, chalk1 = s.fifteen + 0.1, coins0 = s.cents - 0.3, coins1 = s.cents + 0.25;
  const tall0 = s.ship + 0.48, tall1 = s.ship + 0.85; // after he has stepped to B (his hand stays on the pile, not dragged by the step)
  const hang = (_side: -1 | 1): Arm => ({sh: 6, el: 10, hand2: 'relaxed'});
  const lapel = (): Arm => aim('gus', gz, g.x, [g.x + 22, -136], 1, [0.5, 0.9], 'fist');
  const L = (p: P, h: Arm['hand2'] = 'relaxed') => aim('gus', gz, g.x, p, -1, [-0.5, 0.85], h);
  const R = (p: P, h: Arm['hand2'] = 'relaxed'): Arm => ({...aim('gus', gz, g.x, p, 1, [0.5, 0.85], h), poleSoft: 0.05});
  const chest: P = [g.x - 4, -118];
  // left hand (toward A): carries the jar in, sets it on A, chalks 15¢ on the slate, pays the small pile, takes the jar
  // back up and passes it to the right hand; otherwise it hangs
  const far: Arm = seqArm('gus', gz, -1, t, hang(-1), [
    [-99, setA, () => L(lp([g.x - 46, -78], [toG(jarA, S4.A.d)[0] + 6, toG(jarA, S4.A.d)[1] - 40], sm(t, s.set - 0.55, s.set + 0.15)), 'grip')],
    [chalk0, chalk1, () => L([g.x - 70, -330], 'point')],
    [coins0, coins1, () => L([toG(pileA, S4.A.d)[0], toG(pileA, S4.A.d)[1] - 30], t < s.cents + 0.1 ? 'fist' : 'relaxed')],
    // lifts the jar off A and brings it in low (under his shoulder) to his chest
    [grabA, pass + 0.08, () => { const k = sm(t, s.same - 0.1, s.same + 0.42), j0: P = [toG(jarA, S4.A.d)[0] + 6, toG(jarA, S4.A.d)[1] - 40], j1: P = [chest[0] - 10, chest[1]];
      return L([lerp(j0[0], j1[0], k) - 40 * Math.sin(Math.PI * k), lerp(j0[1], j1[1], k) + 30 * Math.sin(Math.PI * k)], 'grip'); }],
    [s.lost - 0.05, s.here2 + 0.4, () => L([g.x - 90, -150], 'open')],
  ], 0.21);
  // right hand (toward B): on his lapel while he listens; points at the ship and its slate; drops the tall pile; takes the
  // jar at his chest and sets it on B by the tall pile; an open palm at B on "made it back there"
  const near: Arm = seqArm('gus', gz, 1, t, lapel(), [
    [s.pointed - 0.1, s.ship + 0.05, () => R([g.x + 120, -300], 'point')],
    [tall0 - 0.1, tall1 + 0.1, () => R([toG(pileB, S4.B.d)[0], toG(pileB, S4.B.d)[1] - 50 - 30 * ramp(t, tall0, tall1)], 'fist')],
    [pass - 0.12, setB + 0.08, () => { const k = sm(t, pass - 0.05, setB - 0.05), j0: P = [chest[0] + 10, chest[1]], j1: P = [toG(jarB, S4.B.d)[0] - 4, toG(jarB, S4.B.d)[1] - 40];
      return R([lerp(j0[0], j1[0], k) + 40 * Math.sin(Math.PI * k), lerp(j0[1], j1[1], k) + 30 * Math.sin(Math.PI * k)], 'grip'); }],
    [s.made - 0.05, 99, () => R([g.x + 90, -150], 'open')],
  ], 0.2);
  gz.armL = far; gz.armR = near;
  const hL = handAt('gus', gz, g.x, -1).p, hR = handAt('gus', gz, g.x, 1).p;
  // where the jar is drawn (in Gus's plane while held, on a barrel when it stands)
  let jar: {p: P; d: number} | null = null;
  if (t < setA) jar = {p: [hL[0], hL[1] - 30], d: S4.gus.d - 1};
  else if (t < grabA + 0.1) jar = {p: jarA, d: S4.A.d - 1};
  else if (t < pass) jar = {p: [hL[0], hL[1] - 30], d: S4.gus.d - 1};
  else if (t < setB) jar = {p: [hR[0], hR[1] - 30], d: S4.gus.d - 1};
  else jar = {p: jarB, d: S4.B.d - 1};
  // the piles: the small one on A ("cents"), the tall one on B ("ship"); A's slides off into the water on "They lost"
  const smallN = t < coins0 + 0.15 ? 0 : 4;
  const tallN = Math.max(0, Math.min(14, Math.floor(14 * ramp(t, tall0 + 0.05, tall1))));
  const slideK = bump - 0.2;
  const lostCoins = smallN ? Array.from({length: 4}, (_, i) => (slideK < i * 0.09 ? null : toss(slideK - i * 0.09, [pileA[0] - 40 - i * 3, BTOP - i * 6.7 - 4], [-170 - 30 * i, -40], {floor: 30, bounce: 0, spin: 600}))) : [];
  const plops = lostCoins.map((q, i) => (q && q.y >= 30 ? slideK - i * 0.09 - Math.sqrt(2 * 214 / 2200) : -1));
  // Vik: hands on his knees; on the hold his hands come up; he stands; he runs at the lens as the night lifts
  const runK = ramp(t, 47.02, SC.s5);
  const vikD = lerp(S4.vik.d, -330, Math.pow(runK, 1.6));
  const vrun = runK > 0;
  if (vrun) { const ph = (t - 47.02) * 2 * Math.PI * 3.4; vk.pose.legL = {hip: 0, knee: 0, foot: [-24 + 30 * Math.sin(ph), -20 * Math.max(0, Math.sin(ph))]}; vk.pose.legR = {hip: 0, knee: 0, foot: [24 - 30 * Math.sin(ph), -20 * Math.max(0, -Math.sin(ph))]}; }
  const vz2 = body15('vik', vk.pose);
  // standing arms → running arms, blended in over 0.2 s (the pump grows from nothing)
  const pumpA = 40 * sm(t, 47.02, 47.3), runIn = sm(t, 46.98, 47.2);
  vz2.armR = blendArm('vik', vz2, 1, aim('vik', vz2, S4.vik.x, lp([S4.vik.x + 40, -60], [S4.vik.x + 40, -250], vk.up), 1, [0.3, 1], 'relaxed'), {sh: pumpA * Math.sin((t - 47.02) * 21), el: 70, hand: 'fist'}, runIn);
  vz2.armL = blendArm('vik', vz2, -1, aim('vik', vz2, S4.vik.x, lp([S4.vik.x - 30, -58], [S4.vik.x - 46, -250], vk.up), -1, [-0.3, 1], 'relaxed'), {sh: -pumpA * Math.sin((t - 47.02) * 21), el: 70, hand: 'fist'}, runIn);
  void vz;
  const dawn = sm(t, 46.9, SC.s5);
  return {
    world: 'town', light: 'night', cam, kick: impact(t, [{at: s.they + 0.05, amp: 7}]), close: false,
    set: <Plane d={20000} name="dawn"><rect x={-90000} y={-30000} width={180000} height={30000} fill="#F2B880" opacity={0.85 * dawn} /></Plane>,
    body: (
      <>
        <Plane d={S4.ship.d} name="ship"><g transform={`translate(${S4.ship.x} 60)`}><Lit rimPx={2} core={8}><Steamer t={t} rock={rock} crates={0} /></Lit></g></Plane>
        <Prop15 x={S4.lamp.x} d={S4.lamp.d} name="lamp"><g><LampPost4 t={t} /></g></Prop15>
        <Plane d={S4.lamp.d - 1} name="glow"><g transform={`translate(${S4.lamp.x + 84} -440)`}><LampGlow r={620} o={0.42} id="g4" /></g><g transform={`translate(${M4} -300)`}><LampGlow r={520} o={0.22} id="g4b" /></g></Plane>
        <Prop15 x={DOCK.x + 300} d={60} name="dock"><DockBoards w={1900} gap={1} /></Prop15>
        {/* barrel B, its tall pile (it never moves), the 49¢ slate hung from the ship's rail above it */}
        <Plane d={S4.B.d} name="barrelB">
          <path d={`M ${slateB.x - 60} ${slateB.y - 70} L ${slateB.x - 120} -900 M ${slateB.x + 60} ${slateB.y - 70} L ${slateB.x + 120} -900`} stroke="#3E2A1C" strokeWidth={4} />
          <g transform={`translate(${slateB.x} ${slateB.y + 3 * Math.sin(t * 1.2)})`}><Lit rimPx={2} core={8}><Slate text="49¢" w={SLATE_W} /></Lit></g>
          <g transform={`translate(${S4.B.x} 0) scale(1 0.62)`}><Lit rimPx={2} core={8}><Barrel /></Lit></g>
          {tallN ? <g transform={`translate(${pileB[0]} ${pileB[1]})`}><Pile n={tallN} r={16} seed={3} /></g> : null}
          {tallN && tallN < 14 ? <g transform={`translate(${pileB[0]} ${pileB[1] - tallN * 6.7 - 30 + 30 * ((t * 8) % 1)})`}><FlatCoin r={16} /></g> : null}
        </Plane>
        {/* barrel A: the 15¢ slate Gus chalks, leaning on its front; the small pile on its head */}
        <Plane d={S4.A.d} name="barrelA">
          <g transform={`translate(${S4.A.x} 0) scale(1 0.62)`}><Lit rimPx={2} core={8}><Barrel tilt={tilt} /></Lit></g>
          <path d={rrectD(S4.A.x - 120, slateA.y, 14, -slateA.y - 150, 4)} fill={C15.woodDk} />
          <g transform={`translate(${slateA.x} ${slateA.y}) rotate(${-2 + 1.5 * kick(t - chalk0, {rise: 0.06, damp: 4, w: 9})})`}><Lit rimPx={2} core={8}><Slate text="15¢" w={SLATE_W} /></Lit></g>
          <g transform={`rotate(${tilt} ${S4.A.x + 50} 0)`}>
            {smallN && slideK < 0 ? <g transform={`translate(${pileA[0]} ${pileA[1]})`}><Pile n={smallN} r={16} /></g> : null}
          </g>
          {lostCoins.map((q, i) => (q && plops[i] < 0 ? <FlyCoin key={i} x={q.x} y={q.y} a={q.a} flat={false} r={16} k="copper" /> : null))}
          {smallN && slideK >= 0 ? Array.from({length: 4}).map((_, i) => (slideK < i * 0.09 ? <g key={`s${i}`} transform={`translate(${pileA[0]} ${pileA[1] - i * 6.7})`}><FlatCoin r={16} /></g> : null)) : null}
        </Plane>
        {jar && jar.d !== S4.gus.d - 1 ? <Plane d={jar.d} name="jarRest"><WJar p={jar.p} a={jar.d === S4.A.d - 1 ? tilt : 0} /></Plane> : null}
        <Cast15 look="gus" x={g.x} d={S4.gus.d} pose={gz} name="gus" ready holdL={undefined} />
        {jar && jar.d === S4.gus.d - 1 ? <Plane d={jar.d} name="jarG"><WJar p={jar.p} /></Plane> : null}
        <Prop15 x={S4.post.x} d={S4.post.d} name="post"><MooringPost h={S4.post.h} /></Prop15>
        <Cast15 look="vik" x={S4.vik.x + 260 * Math.pow(runK, 1.3)} d={vikD} pose={vz2} name="vik" ready />
        {/* the dock's front edge and the dark water in front: the lost coins splash here */}
        <Plane d={S4.water.d + 40} name="edge"><path d={`M ${DOCK.x - 2400} -2 L ${DOCK.x + 2400} -2 L ${DOCK.x + 2400} 46 L ${DOCK.x - 2400} 46 Z`} fill="#3E2A1C" /><path d={`M ${DOCK.x - 2400} -4 L ${DOCK.x + 2400} -4 L ${DOCK.x + 2400} 6 L ${DOCK.x - 2400} 6 Z`} fill="#6E5034" /></Plane>
        <Plane d={S4.water.d} name="water">
          <path d={`M ${DOCK.x - 3000} 30 L ${DOCK.x + 3000} 30 L ${DOCK.x + 3000} 900 L ${DOCK.x - 3000} 900 Z`} fill="#16244A" />
          {Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${DOCK.x - 1300 + i * 110 + 30 * Math.sin(t * 0.8 + i)} ${60 + (i % 5) * 34} l ${60 + 20 * (i % 3)} 0`} stroke="#3E5A8A" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}
          {Array.from({length: 7}).map((_, i) => <path key={`l${i}`} d={`M ${S4.lamp.x + 40 + i * 14 + 10 * Math.sin(t * 2 + i)} ${70 + i * 26} l ${40 - i * 4} 0`} stroke="#FFC46A" strokeWidth={5} strokeLinecap="round" opacity={0.55 - i * 0.05} />)}
          {plops.map((k, i) => (k > 0 ? <g key={i} transform={`translate(${lostCoins[i]!.x} ${60 + 8 * i})`}><Plop k={k} s={0.8} /><Ripple k={k} r={70} /></g> : null))}
          {t < SC.s4 + 1.0 ? <g transform={`translate(${DOCK.x - 40} 90)`}><Ripple k={0.25 + (t - SC.s4) * 0.8} r={260} /></g> : null}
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
