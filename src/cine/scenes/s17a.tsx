// Short #17 scene 1 (0 – SC.s2), FULLY animated, one take, nothing held over 0.6 s.
// The tower's right leg at true scale (s = 26: the tower is ~290 m against Vik's 1.85 m), its outer edge a huge diagonal.
//  frame 0  Vik on the ladder, leaning out, has just let go of the red SOLD sign: it drops, the rope jerks tight; the
//           young dealer below hugs a giant key; pigeons burst off the iron.
//  "sold"   Vik pats his sign: it swings back and bangs the iron, rust flakes fall; the camera cranes up to the whole tower.
//  "It wasn't his"  back down: he glances both ways, slides down the ladder, lands with a knee bend, takes his cane,
//           tips his hat to the dealer and walks off.
//  "nobody came to arrest him"  a policeman by a lamp salutes him.
//  "to sell it again"  he stops, looks back up with a slow grin, pulls a second SOLD sign from his coat.
//  hand-over: a rust flake falls to the lens and becomes a rivet (scene 2, 1889).
import React from 'react';
import {Arm, Pose} from '../../flatgeo/Rig';
import {P, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn, project} from '../camera';
import {lag} from '../motion';
import {hash, kick, pendulum} from '../physics';
import {Book61, BookStall, C17P, Flake, GiantKey, GreenLamp, Ladder, Pigeon, Puddle, SoldBoard, SoldSign, Tower, ladderPt, towerEdge} from '../props17';
import {Extra16} from './costume16';
import {gait} from '../gait';
import {Cast16, Prop16, Z, body16, breath, person16} from './kit16';
import {chain, q5, sidePole, sm} from './motion17';
import {Held, act, aim, arcTo, blendArm, grip, shoulderAt, reproj, alive, blinks, chestAt, handAt, headAt, lp, seqArm, skinOf, upr} from './h16';
import {flutter} from './s16a';
import {Light17, World17} from './kit17';
import {street} from '../street17';
import {END, T, TE, WORDS, clamp01, lerp} from './plan17';

export type R17 = {
  world: World17; light: Light17; cam: Cam3; body: React.ReactNode;
  set?: React.ReactNode; fg?: React.ReactNode; kick?: string; card?: boolean; close?: boolean; zoom?: {at: P; k: number};
  tower?: {x: number; d: number; s: number; paint?: '1925' | '1889'}; far?: boolean; rays?: boolean; grade?: string;
  lt?: number; // opt-in: the time the set layers (clouds, birds) run on; scene 1 run at negative time uses its own, so the loop is seamless
  blend?: {r: R17; k: number}; // opt-in (Part 4): a second shot dissolved over this one (k = its opacity)
};
const F = 1575; // fpx(35)
// ---------- geometry ----------
export const TS = 26, TX = -625 * TS, TD = 140; // tower scale, centre (its right leg meets the ground at x = 0), depth
export const edge = (y: number) => towerEdge(TX, TS, y);
export const D_V = 112; const D_DEAL = 96, D_LAD = 126, D_SIGN = 104, D_COP = 150;
export {LF, LA, K, ROPE, SW, DEAL};
const LF: P = [-640, 0], LA = -12, LLEN = 1150; // ladder foot, lean (deg), length: its top rests on the leg's outer column
const RUNG = 110;
const V0: P = [ladderPt(LF, LA, 620)[0] - 34, ladderPt(LF, LA, 620)[1]]; // Vik's lower foot on a rung
const K: P = [-1250, -1250]; // the sign's hook on the outer column
const ROPE = 250, SW = 260, SH = SW * 0.46;
const DEAL: P = [-1230, 0];
const CANE_Y = -236; // the hand's height with the cane upright: its tip just touches the ground
const CANE: P = [-330, 0]; // the cane leans on the first lamp post
const LAMP1 = -380, LAMP2 = 860, COP = 585;
// ---------- timing ----------
const TR = -0.1; // he lets go of the sign (the loop replays scene 1 at negative time, so frame 0 is mid-drop)
const SNAP = TR + Math.sqrt((2 * 100) / 5200);
const PAT = T('sold') - 0.12, BANG = T('sold') + 0.02;
const UP0 = T('sold') + 0.14, UP1 = T('eiffel') + 0.58, DN0 = T('it') - 0.12, DN1 = T('his') - 0.05;
const GL1 = T('it') + 0.05, GL2 = T('wasnt') + 0.08;
const slideF = (k: number) => k * k * (2.8 - 1.8 * k); // slide progress: speeds up, then the hands brake it near the foot
const SL0 = T('his') - 0.12, SL1 = SL0 + 0.55; // the slide (0.55 s: it reads as a slide, not a jump)
const CANE0 = SL1 + 0.16, TIP0 = SL1 + 0.26, TIP1 = TIP0 + 0.32; // the tip ends before he turns into the walk
const WALK0 = T('and') - 0.02; export const STOPX = 380; // 940 px = 6 natural steps for his legs, 0.29 s each (a jaunty walk, not a lunge)
const SEGW: [number, number, number, number][] = [[WALK0, STOPX, 6, 0.29]];
const SAL0 = T('arrest') + 0.12, SAL1 = T('him') + 0.3; // once he is fully in frame
const BACK = T('he', 0) - 0.02, GRIN0 = T('went') + 0.05, COAT0 = T('to', 1) - 0.12, OPEN0 = T('sell') + 0.12;
const FLAKE0 = T('again') - 0.38;
export const S1_END = T('you') - 0.12;

// ---------- Vik ----------
const vikWalkX = (t: number) => gait(t, -560, SEGW, {who: 'vik'}).x;
const vikPos = (t: number): {x: number; y: number} => {
  if (t < SL0) return {x: V0[0], y: V0[1]};
  if (t < SL1) { // slides down the rails (gravity along the ladder), stepping off its foot
    const k = (t - SL0) / (SL1 - SL0), along = 620 * (1 - slideF(k)); // braked at the bottom by his hands (it read as a jump)
    const p = ladderPt(LF, LA, along), p0 = ladderPt(LF, LA, 620), off = 1 - sm(t, SL0, SL0 + 0.16); // eases off his standing spot onto the rails (no jump)
    return {x: p[0] + (V0[0] - p0[0]) * off + 70 * sm(t, SL1 - 0.12, SL1), y: p[1] + (V0[1] - p0[1]) * off};
  }
  return {x: t < WALK0 ? lerp(-570, -560, sm(t, WALK0 - 0.2, WALK0)) : vikWalkX(t), y: 0};
};
const vikMain = (t: number, frame: number) => {
  const {x, y} = vikPos(t);
  const onLad = t < SL1, sliding = t >= SL0 && t < SL1;
  const g = gait(t, -560, SEGW, {who: 'vik'}), st0 = g, wp = g, legsW = g.legs;
  const land = kick(t - SL1, {rise: 0.06, damp: 6, w: 9});
  const pat = sm(t, PAT - 0.22, PAT) * (1 - sm(t, BANG + 0.12, BANG + 0.4));
  const glance = act(t, [[0, 0], [GL1 - 0.05, -1, 0.14], [GL2 - 0.05, 1, 0.14], [SL0 - 0.05, 0, 0.12]]);
  const tip = sm(t, TIP0, TIP0 + 0.14) * (1 - sm(t, TIP1 - 0.1, TIP1 + 0.08));
  const salute = sm(t, SAL0 + 0.25, SAL0 + 0.4) * (1 - sm(t, SAL1, SAL1 + 0.2)); // he nods back to the salute
  const back = sm(t, BACK, BACK + 0.32), grin = sm(t, GRIN0, GRIN0 + 0.6);
  const coat = sm(t, COAT0 - 0.15, COAT0 + 0.08), out = sm(t, COAT0 + 0.08, COAT0 + 0.3), open = sm(t, OPEN0 - 0.1, OPEN0 + 0.34) // it unfolds over 0.44 s (the word grows with it: no pop);
  // on the ladder the turn stays under 0.2 rad: past ~0.25 the rig hides the far arm, and both hands must read on the rails
  const turn = onLad ? 0.44 * act(t, [[-1, 0.45], [0.5, 0.35, 0.3], [PAT - 0.3, 0.1, 0.2], [BANG + 0.3, 0.4, 0.3], [GL1 - 0.1, 0.25, 0.2]])
    : act(t, [[SL1, 0.3], [TIP0 - 0.15, -0.35, 0.22], [WALK0 - 0.1, 1.0, 0.46], [BACK, -0.45, 0.3]]);
  // leaning out to the sign (-24); let go at TR: he swings back upright, overshoots a little and settles (one damped swing)
  const lean0 = onLad ? (t < TR ? -24 : -24 * Math.exp(-3 * (t - TR)) * Math.cos(7 * (t - TR))) - 9 * pat + 3 * Math.sin(t * 1.3) : 0;
  const al = alive(t, 6);
  const pose: Pose = {
    turn, breathe: breath(t, 6),
    ...(onLad ? (sliding ? {legL: {hip: 0, knee: 0, foot: [-10, 0] as P}, legR: {hip: 0, knee: 0, foot: [12, -6] as P}} : {legL: {hip: 0, knee: 0, foot: [-ladderOff(), -RUNG * Math.cos((LA * Math.PI) / 180)] as P}, legR: {hip: 0, knee: 0, foot: [10, 0] as P}})
      : {legL: legsW.legL, legR: legsW.legR}),
    pelvis: [0, (onLad ? 0 : st0.dip) + 70 * Math.max(0, land) * (t > SL1 ? 1 : 0)],
    lean: onLad ? lean0 - 6 * sm(t, SL0 - 0.04, SL0 + 0.1) : g.lean - 3 * back + al.sway * 0.9 + 3 * salute,
    spine: (onLad ? -6 * pat : 10 * coat * (1 - out) + 6 * tip + g.spine) + 12 * Math.max(0, land),
    shrug: 3 * grin - 2 * Math.max(0, land),
    eyes: t < 0.2 ? 'open' : t >= SL0 && t < SL1 + 0.14 ? 'wide' : grin > 0.5 ? 'half' : 'open', // the shock lasts into the landing
    mouth: t >= SL0 && t < SL1 + 0.14 ? 'O' : grin > 0.3 ? 'smirk' : t > 0.2 && t < 1.6 ? 'smirk' : 'rest',
    look: back > 0.5 ? [-0.6, -0.8] : onLad ? (t < 0.5 ? [-0.8, 0.2] : t < 2.4 ? [-0.7, 0.05] : t < GL1 ? [0, -0.9] : [glance * 0.9, 0]) : tip > 0.3 ? [-0.9, 0] : salute > 0.3 ? [0.9, 0] : [0.6, 0],
    browL: {lift: 0.15 + 0.2 * grin, tilt: -6}, browR: {lift: 0.25 + 0.35 * grin, tilt: -12},
    headNod: (onLad ? 0 : g.nod) + 10 * salute * Math.sin(Math.PI * clamp01((t - SAL0 - 0.25) / 0.5)) - 12 * back + 6 * Math.max(0, land) + 1.6 * al.nod,
    headTurn: onLad && t > GL1 - 0.1 ? 0.35 * glance * (1 - sm(t, SL0 - 0.14, SL0 + 0.06)) : 0,
    headTilt: 4 * grin + al.tilt, lid: blinks(frame, 6),
  };
  const pz = body16('off', pose);
  const W2 = (p: P): P => [p[0], p[1] - y]; // world → this cast's local y
  // arms
  const railAt = (along: number, side: -1 | 1): P => { const c = ladderPt(LF, LA, along); return [c[0] + side * (LW / 2) * Math.cos((LA * Math.PI) / 180), c[1] + side * (LW / 2) * Math.sin((LA * Math.PI) / 180)]; };
  const slideAlong = t < SL0 ? 620 : 620 * (1 - slideF(clamp01((t - SL0) / (SL1 - SL0)))); // stays at the foot after the slide
  // the rails are on the ladder's plane (D_LAD): the hand goes where the rail is ON SCREEN in Vik's plane
  const camNow = camS1(t);
  const holdRail = (side: -1 | 1, extra: number) => grip('off', pz, x, W2(reproj(camNow, railAt(slideAlong + extra, side), D_LAD, D_V)), side, [side * 0.5, 0.6], 'grip', 0);
  // the arms swing against the legs on an arc round the shoulder (higher at both ends of the swing)
  const arc = (s: number): number => -14 * s * s;
  const restL: P = [x - 44 + 44 * wp.env - 55 * wp.swing, -222 + st0.dip + arc(wp.swing)], restR: P = [x + 100 + 24 * wp.swing, CANE_Y + arc(wp.swing)];
  const signTop = signPose(t).top;
  // LEFT (screen-left) arm: let go of the sign → grips the rail → pats the sign → rail → slide; then the hat, the coat, the board
  const head = headAt('off', pz, x);
  const brim: P = [head[0] - 34, head[1] - 46];
  // the hands keep the rails for a moment as he steps off, then let go (a 0.2 s eased release, never a switch)
  const REL0 = SL1 - 0.02, RELK = q5((t - REL0) / 0.2);
  const railPt = (): P => W2(reproj(camNow, railAt(slideAlong + 250, -1), D_LAD, D_V));
  const signHold = (): P => W2([signTop[0] + 22, signTop[1] + 2 - 30 * sm(t, TR, 0.25)]); // on the bridle line, just below its top (within reach)
  const signPat = (): P => W2([signTop[0] + SW / 2 - 12, signTop[1] + 40]);
  const railL = (): Arm => {
    // one hand path: lets go of the sign → the rail → up to pat the sign (it rides the swinging sign) → back to the rail
    const c = chain(t, signHold(), [
      {t: TR + 0.02, d: 0.34, to: railPt},
      {t: PAT - 0.34, d: 0.34, to: signPat},
      {t: BANG + 0.2, d: 0.38, to: railPt},
    ]);
    const onRail = (t > TR + 0.36 && t < PAT - 0.34) || t > BANG + 0.58;
    return grip('off', pz, x, c.p, -1, [-0.4, 0.8], t < TR || onRail ? 'grip' : 'open', t > PAT - 0.1 && t < BANG + 0.2 ? -30 : 0, t < TR || onRail, 0.45);
  };
  // the hat tip as ONE path of the hand in the world (no angle blends while he turns into the walk): from the rest position
  // up to the brim, lift it, down in front of his chest (a passing key), then back into the walk's swing (= the rest position)
  const TIPA = TIP0 - 0.24, TIPZ = TIP1 + 0.62;
  const tipPath = (): Arm => {
    // a flourish: the hand sweeps out to full reach (the arm straight, where the elbow can change side unseen), up to the
    // brim, lifts it; then out and down at full reach again, and into the walk's swing
    const sh = shoulderAt('off', pz, x, -1), R = 1.08 * 198; // just past reach: the arm passes fully straight
    const out1: P = [sh[0] - R * Math.cos(0.35), sh[1] - R * Math.sin(0.35)], out2: P = [sh[0] - R * Math.cos(-0.9), sh[1] - R * Math.sin(-0.9)];
    const up: P = [brim[0], brim[1] - 26 * sm(t, TIP0 + 0.12, TIP0 + 0.24)];
    const c = chain(t, restL, [
      {t: TIPA, d: 0.22, to: () => out1},
      {t: TIPA + 0.24, d: 0.24, to: () => up},
      {t: TIP1 - 0.1, d: 0.32, to: () => out2, via: () => [sh[0] - 1.25 * R, sh[1] - 0.35 * R]}, // out round the side, never past the shoulder
      {t: TIP1 + 0.24, d: 0.34, to: () => restL},
    ]);
    const s1: 1 | -1 = t > TIPA + 0.22 && t < TIP1 + 0.23 ? 1 : -1; // changes side only at full reach
    const pole = sidePole(sh, c.p, s1), onBrim = t > TIPA + 0.48 && t < TIP1 - 0.1;
    return onBrim ? grip('off', pz, x, c.p, -1, pole, 'grip', 0, true, 0.45) : aim('off', pz, x, c.p, -1, pole, t > TIPA + 0.3 && t < TIP1 ? 'grip' : 'relaxed', 0, 0.45);
  };
  // the coat: one hand path from the walk's swing to the lapel, then out, holding the coat open (the papers show)
  const groundL0 = (): Arm => {
    const ch = chestAt('off', pz, x, -10), lapel: P = [ch[0] + 6, ch[1] + 10], hold: P = [head[0] - 110, head[1] + 170];
    const c = chain(t, restL, [
      {t: COAT0 - 0.2, d: 0.3, to: () => lapel},
      {t: COAT0 + 0.08, d: 0.32, to: () => hold},
    ]);
    return aim('off', pz, x, c.p, -1, [-0.5, 0.8], t > COAT0 - 0.05 ? 'grip' : 'relaxed', 0, 0.45);
  };
  const groundL = (): Arm => (t > TIPA && t < TIPZ ? tipPath() : groundL0());
  pz.armL = t < REL0 ? railL() : RELK >= 1 ? groundL() : blendArm('off', pz, -1, railL(), groundL(), RELK);
  // RIGHT arm: the rail; after landing it takes the cane from the lamp post and swings it as he walks
  const caneTop: P = [CANE[0] - 36, CANE[1] - 236];
  const railR = (): Arm => seqArm('off', pz, 1, t, holdRail(1, 200), [[-1, 0.12, () => holdRail(1, 280)]], 0.15, [0, 0], true);
  const groundR = (): Arm => seqArm('off', pz, 1, t, aim('off', pz, x, [x + 70, -250], 1, [0.6, 0.8], 'open'), [
      [-1, CANE0 + 0.12, () => grip('off', pz, x, caneTop, 1, [0.5, 0.6], 'grip', 0)], // off the rail straight to the cane
      [CANE0 + 0.12, 99, () => aim('off', pz, x, [restR[0] + 10, restR[1]], 1, [0.4, 1], 'grip')],
    ], 0.1, [0, 0], true);
  // off the rail, down to the cane top, lift it and carry it to the walk's hand position: ONE path of the hand in the world
  const CANEZ = CANE0 + 0.12 + 0.4;
  const canePath = (): Arm => {
    const rw = (railR() as Arm & {want: P}).want, from: P = [rw[0] + x, rw[1]], rest: P = [restR[0] + 10, restR[1]];
    const k1 = q5((t - REL0) / (CANE0 + 0.06 - REL0)), k2 = q5((t - CANE0 - 0.12) / 0.4);
    const p = lp(lp(from, caneTop, k1), rest, k2);
    const pole = sidePole(shoulderAt('off', pz, x, 1), p, 1);
    return k2 <= 0 ? grip('off', pz, x, p, 1, pole, 'grip', 0, true, 0.45) : aim('off', pz, x, p, 1, pole, 'grip');
  };
  pz.armR = t < REL0 ? railR() : t < CANEZ ? canePath() : groundR();
  const hasCane = t > CANE0 + 0.02;
  // springs: the scarf trails his motion (walk, slide, landing); the hat tips
  const vx = (q: number) => vikPos(q).x + vikPos(q).y * 0.6;
  const fb = Math.max(-40, Math.min(40, -0.35 * lag(vx, t, {k: 60, c: 5, settle: 1.6}) + 14 * Math.max(0, land) + 3 * Math.sin(t * 2.3)));
  const xtra: Extra16 = {fb, hel: 0.9 * sm(t, TIP0 + 0.12, TIP0 + 0.24) * (1 - sm(t, TIP1 - 0.1, TIP1 + 0.05))};
  return {x, y, pz, xtra, hasCane, caneA: -20 * wp.swing * sm(t, WALK0, WALK0 + 0.2), upR: upr('off', pz, x, 1), upL: upr('off', pz, x, -1), board: COAT0 + 0.08 < t, open: 0.2 + 0.8 * open, head};
};
const LW = 210; // rails outside his shoulders, so a hand on a rail reads as a grip, not a hand on the chest
const ladderOff = () => RUNG * Math.sin((LA * Math.PI) / 180) * -1; // the upper rung sits left of the lower one

// =====================================================================================================================
// THE ECHO (Part 4 runs scene 1 at negative time, t < PRE; the loop itself starts at PRE, so nothing below changes a frame
// that Part 1 or the loop shows). Vik at a book stall right of the ladder sells the red book; takes the SOLD sign (its rope
// already tied to the hook); walks left to the ladder and climbs it; leans out with the sign = scene 1's first pose.
// =====================================================================================================================
export const PRE = -0.6;
const near = (w: string, at: number) => WORDS.filter((q) => q.word.toLowerCase().replace(/[^a-z]/g, '') === w).reduce((a, q) => (Math.abs(q.start - at) < Math.abs(a.start - at) ? q : a)).start - END;
export const STALL_X = 120, D_STALL = 104, CUST_X = 340, D_CUST = 106;
const VS = STALL_X - 70; // Vik behind the stall
const SOLDP = near('sold', 73.58), STORYP = near('story', 73.98);
const GIVE0 = SOLDP - 0.42, GIVE = SOLDP - 0.08, REL = SOLDP + 0.04; // the book across the counter; the customer's hand closes; Vik lets go
const WALK_A_ = 0; void WALK_A_;
const WALK_A = REL + 0.15, STEP1 = 0.24, X1 = -110, GRAB = WALK_A + STEP1, WALK_B = GRAB + 0.12, W_N = 3, W_S = 0.19, CLIMB_A = WALK_B + W_N * W_S, CLIMB_Z = CLIMB_A + 0.95;
void STORYP;
const BL0 = CLIMB_Z - 0.12; // from here the pose blends into scene 1's own (it is there at PRE)
export const SIGN_REST: P = [-200, 0];
const WALKS: [number, number, number, number][] = [[WALK_A, X1, 1, STEP1], [WALK_B, LF[0] - 34, W_N, W_S]]; // the sign stands on the pavement, leaning on the stall's end
// along the ladder: body (its lower foot) and both feet
// the body rises smoothly (the legs take the steps): one eased rise over the climb, no stop at each rung
const smoothBase = (t: number) => 620 * sm(t, CLIMB_A, CLIMB_Z);
// each foot is a function of how far up the body is: planted on its rung while the body rises half a cycle, then it steps
// two rungs (2U) while the body rises the other half; the feet are half a cycle apart, so one is always planted and no
// foot is ever below the body's base. Relative heights (above the base) stay in [0, 2U·0.5].
const climbAt = (t: number) => {
  const base = t < CLIMB_A ? 0 : smoothBase(t), U = RUNG;
  const foot = (o: number) => {
    const y = (base + o) / (2 * U), fr = y - Math.floor(y), stp = q5((fr - 0.5) / 0.5);
    return {rel: 2 * U * (stp - fr + 0.5), lift: fr > 0.5 ? Math.sin((Math.PI * (fr - 0.5)) / 0.5) : 0};
  };
  const l = foot(0), r = foot(U);
  return {base, L: base + l.rel, R: base + r.rel, liftL: l.lift, liftR: r.lift};
};
// QA / audio only (scene time, t < 0)
export const SFX_PRE = () => ({GIVE, REL, WALK_A, GRAB, WALK_B, CLIMB_A, CLIMB_Z});
export const vikPrePos = (t: number): {x: number; y: number} => {
  if (t < WALK_A) return {x: VS, y: 0};
  if (t < CLIMB_A) return {x: gait(t, VS, WALKS, {who: 'vik'}).x, y: 0};
  const p = ladderPt(LF, LA, climbAt(t).base);
  return {x: p[0] - 34, y: p[1]};
};
// a numeric blend of two poses / arms / extras (numbers and points lerp; anything else switches at the middle)
const mixAny = (a: unknown, b: unknown, k: number): unknown => {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k);
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => mixAny(v, b[i], k));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o: Record<string, unknown> = {};
    for (const key of new Set([...Object.keys(a as object), ...Object.keys(b as object)])) {
      const va = (a as Record<string, unknown>)[key], vb = (b as Record<string, unknown>)[key];
      o[key] = va === undefined ? vb : vb === undefined ? va : mixAny(va, vb, k);
    }
    return o;
  }
  return k < 0.5 ? a : b;
};
const vikPre = (t: number, frame: number) => {
  const {x, y} = vikPrePos(t);
  const W2 = (p: P): P => [p[0], p[1] - y];
  const g = gait(t, VS, WALKS, {who: 'vik'});
  const climbing = t >= CLIMB_A;
  const onL = sm(t, CLIMB_A - 0.12, CLIMB_A + 0.2); // from the walk onto the ladder
  const wk = sm(t, WALK_A - 0.1, WALK_A + 0.12); // from standing into the walk
  const bend = sm(t, GRAB - 0.26, GRAB - 0.02) * (1 - sm(t, GRAB + 0.04, WALK_B + 0.06)); // he stoops for the sign
  const c = climbAt(t), al = alive(t, 6);
  const footAt = (u: number, lift: number): P => [Math.sin((LA * Math.PI) / 180) * u - 8 * lift, -Math.cos((LA * Math.PI) / 180) * u - 40 * lift];
  const legsC = {legL: {hip: 0, knee: 0, foot: footAt(c.L - c.base, c.liftL)}, legR: {hip: 0, knee: 0, foot: [10 + footAt(c.R - c.base, c.liftR)[0], footAt(c.R - c.base, c.liftR)[1]] as P}};
  const legs = climbing ? (t < CLIMB_A + 0.2 ? mixAny(g.legs, legsC, sm(t, CLIMB_A - 0.02, CLIMB_A + 0.2)) as typeof legsC : legsC) : g.legs;
  const turn = act(t, [[-9, 0.55], [REL + 0.02, -0.9, 0.5], [CLIMB_A - 0.25, 0.2, 0.45]]);
  const sell = sm(t, GIVE0 - 0.1, GIVE) * (1 - sm(t, REL + 0.05, REL + 0.4));
  const pose: Pose = {
    turn, breathe: breath(t, 6), ...legs,
    pelvis: [0, wk * g.dip * (1 - onL) + 55 * bend], lean: -10 * bend + lerp(3 * sell + al.sway, lerp(g.lean, -4, onL), wk),
    spine: lerp(4 * sell, g.spine * (1 - onL), wk), shrug: 2 * sell,
    eyes: 'open', mouth: t < GRAB ? 'smirk' : 'smirk',
    look: t < GRAB - 0.1 ? [0.85, 0.15] : climbing ? [-0.6, -0.5] : [-0.9, 0],
    browL: {lift: 0.2, tilt: -6}, browR: {lift: 0.35, tilt: -12},
    headNod: wk * (1 - onL) * g.nod + 1.6 * al.nod + 4 * sell, headTilt: al.tilt, lid: blinks(frame, 6),
  };
  const pz = body16('off', pose);
  const camNow = camS1(t);
  const rail = (along: number, side: -1 | 1): P => { const q = ladderPt(LF, LA, along); return W2(reproj(camNow, [q[0] + side * (LW / 2) * Math.cos((LA * Math.PI) / 180), q[1] + side * (LW / 2) * Math.sin((LA * Math.PI) / 180)], D_LAD, D_V)); };
  // RIGHT hand: the book across the counter to the customer; then the walk's swing; then hand over hand up the rail
  const counter: P = [x + 110, -270], meet: P = [(VS + CUST_X) / 2 + 22, -350];
  const shR = shoulderAt('off', pz, x, 1), shL = shoulderAt('off', pz, x, -1);
  const swingR = (): P => [shR[0] + 20 + 30 * g.swing, shR[1] + 165]; // hanging, swinging with the walk
  const handAlongR = 200 + smoothBase(t); // his hand slides up the rail
  const cR = chain(t, counter, [
    {t: GIVE0, d: GIVE - GIVE0, to: () => meet},
    {t: REL + 0.05, d: 0.4, to: swingR},
    {t: CLIMB_A - 0.12, d: 0.24, to: () => rail(200, 1)},
  ]);
  const pR: P = t > CLIMB_A + 0.12 ? rail(Math.min(200 + 620, handAlongR), 1) : cR.p;
  pz.armR = grip('off', pz, x, pR, 1, [0.25, 1], t < REL || t > CLIMB_A ? 'grip' : 'relaxed', 0, true, 0.45);
  // LEFT hand: on the counter; down to the sign's bridle (GRAB) and carries it at his side; up the ladder it lifts it
  const signHand: P = [SIGN_REST[0] + 6, -SIGN_H - 34];
  const carry = (): P => [shL[0] - 20 - 15 * g.swing, shL[1] + 160]; // the sign at his side
  const climbCarry = (): P => [shL[0] - 40, shL[1] + 140];
  const cL = chain(t, [x + 20, -250], [
    {t: GRAB - 0.26, d: 0.26, to: () => signHand},
    {t: GRAB + 0.02, d: 0.24, to: carry},
    {t: CLIMB_A - 0.1, d: 0.3, to: climbCarry},
  ]);
  const pL = t > GRAB + 0.26 && t < CLIMB_A - 0.1 ? carry() : t > CLIMB_A + 0.2 ? climbCarry() : cL.p; void signHand;
  pz.armL = grip('off', pz, x, W2([pL[0], pL[1] + y]), -1, [-0.25, 1], t > GRAB - 0.04 ? 'grip' : 'relaxed', 0, true, 0.45);
  const handL = handAt('off', pz, x, -1).p;
  const vx = (q: number) => vikPrePos(q).x + vikPrePos(q).y * 0.6;
  const fb = Math.max(-40, Math.min(40, -0.35 * lag(vx, t, {k: 60, c: 5, settle: 1.6}) + 3 * Math.sin(t * 2.3)));
  return {x, y, pz, xtra: {fb, hel: 0} as Extra16, hasCane: false, caneA: 0, upR: upr('off', pz, x, 1), upL: upr('off', pz, x, -1), board: false, open: 0.2, head: headAt('off', pz, x),
    book: t < REL, handL: [handL[0], handL[1] + y] as P, carrying: t > GRAB};
};
const SIGN_H = 120; // the sign's bridle height when it stands on the pavement
export const vik1 = (t: number, frame: number) => {
  if (t >= PRE) return {...vikMain(t, frame), book: false, handL: null as P | null, carrying: false};
  const a = vikPre(t, frame);
  if (t < BL0) return a;
  const b = vikMain(t, frame), k = q5((t - BL0) / (PRE - BL0));
  // the arms are solved again on the blended body, each hand on the blend of its two targets
  const x = lerp(a.x, b.x, k), pz = mixAny(a.pz, b.pz, k) as Pose;
  for (const [key, side, pole] of [['armL', -1, [-0.25, 1]], ['armR', 1, [0.25, 1]]] as const) {
    const wa = (a.pz[key] as {want?: P}).want, wb = (b.pz[key] as {want?: P}).want;
    if (wa && wb) pz[key] = grip('off', pz, x, [lerp(wa[0] + a.x, wb[0] + b.x, k), lerp(wa[1], wb[1], k)], side, pole as unknown as P, 'grip', 0, true, 0.45);
  }
  return {...b, x, y: lerp(a.y, b.y, k), pz, xtra: mixAny(a.xtra, b.xtra, k) as Extra16, upR: lerp(a.upR, b.upR, k), upL: lerp(a.upL, b.upL, k), book: false, handL: a.handL, carrying: true};
};
// the sign before PRE: on the pavement, then in his hand (its top under the hand), blending into scene 1's held sign
export const signPre = (t: number, handL: P | null): P => {
  const rest: P = [SIGN_REST[0], -SIGN_H - 10];
  if (!handL || t < GRAB) return rest;
  const inHand: P = [handL[0] + 4, handL[1] + 26];
  const held = signPose(PRE).top;
  return lp(lp(rest, inHand, q5((t - GRAB) / 0.12)), held, q5((t - BL0) / (PRE - BL0)));
};
// the camera before PRE: the whole tower (Part 4's paper tower dissolves into it), down to the stall, then with Vik to
// the ladder and up to frame 0's framing (A0), where it rests through the loop
export const M_WIDE = -4.15; // the real tower wide (end of the dissolve)
const camPre = (t: number): Cam3 => {
  const L = (c: Cam3): Cam3 => ({...c, dof: 0.5, haze: 0.4, bgDim: 0.08});
  const lens = {mm: 35, h: 260, N: 3.2, focus: D_V};
  const AW = wideAt(), AWd = {...AW, scale: AW.scale * 1.05};
  const S = {x: (VS + CUST_X) / 2 - 10, y: -470, d: D_V};
  const cW = L(anchored(HEAD, AW, AWd, sm(t, M_WIDE - 0.5, M_WIDE)));
  const pW = project(L(anchored(HEAD, AWd, AWd, 0)), S.x, S.y, S.d);
  const SA = {sx: pW.x / W, sy: pW.y / H, scale: AWd.scale}, SB = {sx: 0.5, sy: 0.4, scale: 1.3}, SC2 = {sx: 0.5, sy: 0.4, scale: 1.36};
  const D0 = M_WIDE, D1 = GIVE0 - 0.15, P0 = REL + 0.12;
  if (t < D0) return cW;
  if (t < D1) return L(anchored(S, SA, SB, ease((t - D0) / (D1 - D0))));
  const camS = (q: number) => L(anchored(S, SB, SC2, sm(q, D1, P0 + 0.3)));
  if (t < P0) return camS(t);
  // with him to the ladder's foot (the point between him and the ladder keeps its screen path), then up with him to A0
  const LP = {x: LF[0] + 120, y: -470, d: D_V}, P1 = CLIMB_A + 0.1;
  const s0 = camS(P0), pL = project(s0, LP.x, LP.y, LP.d);
  const LA0 = {sx: pL.x / W, sy: pL.y / H, scale: pL.s}, LB = {sx: 0.42, sy: 0.36, scale: 1.3};
  const A0 = {sx: 0.7, sy: 0.28, scale: 1.2};
  void lens;
  if (t < P1) return L(anchored(LP, LA0, LB, ease((t - P0) / (P1 - P0))));
  const s1 = L(anchored(LP, LB, LB, 0)), pH = project(s1, HEAD.x, HEAD.y, HEAD.d);
  return L(anchored(HEAD, {sx: pH.x / W, sy: pH.y / H, scale: pH.s}, A0, ease((t - P1) / (PRE - P1))));
};

// ---------- the sign: held (t < TR), falling, snapping tight, swaying; patted, it bangs the iron on "sold" ----------
export const signPose = (t: number) => {
  const handTop: P = [K[0] + 60, K[1] + ROPE + 30 - 100]; // where his hand held the bridle (100 px above taut)
  if (t < TR) return {top: handTop, a: 0, slack: 1, k: 0, drop: 100};
  if (t < SNAP) {
    const k = t - TR, dy = 0.5 * 5200 * k * k;
    return {top: [handTop[0], handTop[1] + dy] as P, a: 0, slack: 1 - dy / 100, k, drop: 100 - dy};
  }
  const k = t - SNAP;
  const jerk = -12 * Math.exp(-9 * k) * Math.cos(26 * k); // the jerk: up, then settles
  let a = -12.4 * Math.exp(-1.4 * k) * Math.cos(5 * k); // released left of the hook: swings, dying down
  if (t > PAT) { const q = t - PAT; a += q < BANG - PAT ? 9 * (q / (BANG - PAT)) ** 2 : 9 * Math.exp(-4 * (q - (BANG - PAT))) * Math.cos(9 * (q - (BANG - PAT))); }
  const sq = t > BANG ? 1 - 0.1 * Math.exp(-14 * (t - BANG)) * Math.cos(30 * (t - BANG)) : 1; // it hits the iron behind it
  const top: P = [K[0] - Math.sin((a * Math.PI) / 180) * (ROPE + 30), K[1] + Math.cos((a * Math.PI) / 180) * (ROPE + 30) + jerk];
  return {top, a, slack: 0, k, drop: 0, sq};
};

// ---------- the young dealer: hugs the giant key, flinches at the snap and the bang, beams ----------
const dealer = (t: number, frame: number) => {
  const flinch = Math.max(0, kick(t - SNAP, {rise: 0.05, damp: 5, w: 10})) + Math.max(0, kick(t - BANG, {rise: 0.05, damp: 5, w: 10}));
  const beam = sm(t, 0.5, 0.8);
  const bounce = beam * Math.max(0, Math.sin(t * 7)) * (1 - sm(t, 1.6, 2.0));
  const tipBack = sm(t, TIP0 + 0.1, TIP0 + 0.3) * (1 - sm(t, TIP1 + 0.4, TIP1 + 0.8));
  const al = alive(t, 3);
  const pose: Pose = {
    ...person16('yd', t, frame, beam > 0.5 ? 'smile' : 'gasp', act(t, [[-1, 0.4], [2.6, 0.25, 0.3], [TIP0, 0.5, 0.25]])),
    pelvis: [0, -10 * bounce], lean: -5 * flinch + 3 * bounce + al.sway, shrug: 9 * flinch + 4 * bounce, headNod: -8 * (1 - tipBack) + 10 * tipBack * Math.sin(Math.PI * clamp01((t - TIP0 - 0.1) / 0.4)) + 1.6 * al.nod,
    look: tipBack > 0.3 ? [0.9, 0.1] : [0.5, -0.9], eyes: flinch > 0.3 ? 'wide' : beam > 0.5 ? 'open' : 'wide',
    mouth: flinch > 0.4 ? 'O' : beam > 0.5 ? 'smirk' : 'O', lid: blinks(frame, 3),
  };
  const pz = body16('yd', pose);
  const ch = chestAt('yd', pz, 0, 0);
  // both arms round the key's shaft, against his chest
  pz.armL = aim('yd', pz, 0, [ch[0] - 40, ch[1] + 96], -1, [-0.7, 0.6], 'grip');
  pz.armR = aim('yd', pz, 0, [ch[0] + 60, ch[1] + 70], 1, [0.7, 0.6], 'grip');
  return {pz, key: [ch[0] + 10, ch[1] + 84] as P};
};
// ---------- the policeman by the second lamp: sees Vik, straightens, salutes ----------
const SAL_SIDE: 1 | -1 = 1;
const cop = (t: number, frame: number) => {
  const sal = sm(t, SAL0, SAL0 + 0.18) * (1 - sm(t, SAL1, SAL1 + 0.22));
  const straight = sm(t, SAL0 - 0.3, SAL0);
  const al = alive(t, 8);
  const pose: Pose = {
    ...person16('pol1', t, frame, sal > 0.4 ? 'smile' : 'idle', act(t, [[-1, 0.35], [SAL0 - 0.4, -0.35, 0.3]])),
    lean: al.sway - 2 * straight, shrug: 5 * straight, headNod: -4 * straight + 1.6 * al.nod, look: t > WALK0 ? [-0.9, 0] : [0.2, 0], lid: blinks(frame, 8),
  };
  const pz = body16('pol1', pose);
  const hd = headAt('pol1', pz, COP);
  // the salute as one path of the hand: up the front of the chest to the brow (a passing key, never swung round the side),
  // a held beat, then down the same way
  // a touch to the cap's brim (staged simply): the hand rises in front of the chest to the visor, a beat, and back down
  const rest: P = [COP - 40, -228], brim: P = [hd[0] - 58, hd[1] - 22], ch = chestAt('pol1', pz, COP, 0), pass: P = [ch[0] - 170, ch[1] + 10];
  const shL = shoulderAt('pol1', pz, COP, -1), out: P = [shL[0] - 170, shL[1] + 165]; // the arm passes straight (the elbow turns over unseen)
  const c = chain(t, rest, [
    {t: SAL0 - 0.26, d: 0.34, to: () => out},
    {t: SAL0 + 0.06, d: 0.3, to: () => brim},
    {t: SAL1 - 0.06, d: 0.34, to: () => out},
    {t: SAL1 + 0.26, d: 0.32, to: () => rest},
  ]);
  const pk = sm(t, SAL0 - 0.16, SAL0 + 0.26) * (1 - sm(t, SAL1 - 0.06, SAL1 + 0.36));
  pz.armL = aim('pol1', pz, COP, c.p, -1, [-0.9, 0.6], pk > 0.6 ? 'open' : 'relaxed', 20 * pk, 0.3); // the near hand (face side): no crossing
  pz.armR = aim('pol1', pz, COP, [COP + 44, -230], 1, [0.4, 1], 'relaxed');
  return {pz};
};
// ---------- pigeons: on the iron at the hook and up the flange; they burst off as the sign drops ----------
const PIGS = [
  {p: [edge(-1330) - 40, -1330] as P, t0: TR - 0.06, s: 1.05},
  {p: [edge(-1450) - 60, -1450] as P, t0: TR + 0.02, s: 0.95},
  {p: [K[0] + 34, K[1] - 18] as P, t0: TR - 0.1, s: 1},
  {p: [edge(-1180) - 30, -1180] as P, t0: TR + 0.08, s: 0.9},
];
const pigeonAt = (t: number, i: number) => {
  const q = PIGS[i], k = t - q.t0;
  if (k < 0) return {p: q.p, fly: 0, s: q.s};
  return {p: [q.p[0] + 640 * k + 520 * k * k + 60 * Math.sin(k * 9 + i), q.p[1] - 420 * k - 300 * k * k] as P, fly: 1, s: q.s * (1 + 0.25 * k)};
};
// rust flakes: knocked off the iron by the bang; one keeps falling to the lens (the hand-over)
const FLAKES = Array.from({length: 9}, (_, i) => ({p: [K[0] - SW / 2 + hash(i, 1) * SW, K[1] + ROPE + 40 + hash(i, 2) * SH - SH - 70] as P, v: [(hash(i, 3) - 0.5) * 300, -60 - hash(i, 4) * 120] as P, s: i})); // off the iron above the sign (never over its word)

// ---------- camera: one take ----------
// a crane that keeps one world point on its path across the screen while the scale changes (log), so the move reads
// as "up and out", never a sideways whip
export const anchored = (pt: {x: number; y: number; d: number}, a: {sx: number; sy: number; scale: number}, b: {sx: number; sy: number; scale: number}, k: number): Cam3 =>
  ({...frameOn(pt, {sx: lerp(a.sx, b.sx, k) * W, sy: lerp(a.sy, b.sy, k) * H, scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), k))}, {mm: 35, h: 260, N: 3.2, focus: D_V}), dof: 0.5, haze: 0.4, bgDim: 0.08});
export const HEAD: {x: number; y: number; d: number} = {x: V0[0] + 20, y: V0[1] - 470, d: D_V};
export const WIDE_S = 0.0152;
const wideAt = (): {sx: number; sy: number; scale: number} => ({sx: 0.5 + ((HEAD.x - TX) * WIDE_S) / W, sy: 0.5 + ((HEAD.y + 43000) * WIDE_S) / H, scale: WIDE_S}); // the ground low in frame: the tower fills it, little bare plaza
export const ease = q5;
export const camS1 = (t: number): Cam3 => {
  if (t < PRE) return camPre(t);
  const A0 = {sx: 0.7, sy: 0.28, scale: 1.2}; // frame 0: the leg's edge corner to corner, sign, Vik, dealer, pigeons
  const A1 = {sx: 0.76, sy: 0.3, scale: 1.4}; // a slow push in on Vik and his sign
  const AW = wideAt();
  const A2 = {sx: 0.6, sy: 0.27, scale: 1.5}; // back down: Vik on the ladder (glances)
  if (t < UP0) return anchored(HEAD, A0, A1, ease((t - 0.3) / (UP0 - 0.3)));
  if (t < UP1) return anchored(HEAD, A1, AW, ease((t - UP0) / (UP1 - UP0)));
  const AWp = {...AW, scale: AW.scale * 1.08}; // the wide keeps drifting in (never a held postcard)
  if (t < DN0) return anchored(HEAD, AW, AWp, sm(t, UP1 - 0.3, DN0 + 0.2));
  if (t < DN1) return anchored(HEAD, {...AW, scale: AW.scale * (1 + 0.08 * sm(t, UP1 - 0.3, DN0 + 0.2))}, A2, sm(t, DN0, DN1)); // a gentler ease down (q5 read as a jolt)
  // from here: travel with him (the slide, the landing, the walk, the stop)
  const vx = (q: number) => vikPos(q).x;
  const follow = (q: number) => { const v = vikPos(q); return v.y * 0.5 + 0; };
  const sl = ease((t - SL0) / (SL1 + 0.25 - SL0));
  const camLad = anchored(HEAD, A2, A2, 0);
  const camLand = frameOn({x: -560 + 120, y: -470, d: D_V}, {sx: W / 2, sy: 0.3 * H, scale: 1.72}, {mm: 35, h: 260, N: 3.2, focus: D_V});
  const camWalk = (q: number) => frameOn({x: lerp(-440, vx(q) + 120, ease((q - WALK0 + 0.1) / 0.6)), y: -470, d: D_V}, {sx: W / 2, sy: 0.3 * H, scale: 1.72}, {mm: 35, h: 260, N: 3.2, focus: D_V});
  const camEnd = frameOn({x: STOPX + 30, y: -470, d: D_V}, {sx: W / 2, sy: 0.32 * H, scale: 1.5}, {mm: 35, h: 260, N: 3.2, focus: D_V});
  const L = (c: Cam3): Cam3 => ({...c, dof: 0.5, haze: 0.4, bgDim: 0.08});
  void follow;
  if (t < SL1 + 0.25) return mixL(camLad, L(camLand), sl);
  if (t < WALK0) return L(camLand);
  if (t < BACK - 0.1) return L(camWalk(t));
  return mixL(L(camWalk(t)), L(camEnd), ease((t - BACK + 0.1) / 0.6)); // from the live follow: no frozen frame, no kink
};
const mixL = (a: Cam3, b: Cam3, k: number): Cam3 => ({...a, cx: lerp(a.cx, b.cx, k), h: lerp(a.h, b.h, k), D: Math.exp(lerp(Math.log(a.D), Math.log(b.D), k)), hy: lerp(a.hy, b.hy, k)});

// ---------- the flake to the lens (screen space, the last 0.4 s) ----------
const LensFlake: React.FC<{t: number}> = ({t}) => {
  const k = clamp01((t - FLAKE0) / (S1_END - FLAKE0));
  if (k <= 0) return null;
  const e = k * k;
  const x = lerp(900, 560, e) + 30 * Math.sin(k * 9), y = lerp(220, 1240, e) /* down the right side, clear of Vik's face, to the lens */, s = lerp(1.2, 26, e * e);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}><g transform={`translate(${x} ${y})`}><Flake a={120 * k + 20 * Math.sin(k * 7)} fl={k * 1.6} s={s} /></g></svg>;
};

// ---------- the echo's customer (t < 0 only): waits at the stall, takes the red book, opens it and reads ----------
const customer = (t: number, frame: number) => {
  const al = alive(t, 21);
  const take = sm(t, GIVE - 0.3, GIVE), has = t > REL, open = sm(t, REL + 0.35, REL + 0.75);
  const pose: Pose = {...person16('d2', t, frame, has ? 'smile' : 'idle', -0.45), lean: al.sway + 2 * take, headNod: 1.6 * al.nod + 8 * open, look: has ? [-0.2, 0.7] : [-0.9, 0.1], lid: blinks(frame, 21)};
  const pz = body16('d2', pose);
  const meet: P = [(VS + CUST_X) / 2 + 22, -350], rest: P = [CUST_X - 75, -215], read: P = [CUST_X - 120, -330];
  const c = chain(t, rest, [
    {t: GIVE - 0.34, d: 0.3, to: () => meet},
    {t: REL + 0.08, d: 0.34, to: () => read},
  ]);
  pz.armL = grip('d2', pz, CUST_X, c.p, -1, [-0.25, 1], t > GIVE - 0.05 ? 'grip' : 'relaxed', 0, true, 0.45);
  const cR = chain(t, [CUST_X + 50, -226], [{t: REL + 0.1, d: 0.4, to: () => [read[0] + 70, read[1] + 10]}]);
  pz.armR = grip('d2', pz, CUST_X, cR.p, 1, [0.5, 0.8], t > REL + 0.4 ? 'grip' : 'relaxed', 0, true, 0.45);
  return {pz, has, open, up: upr('d2', pz, CUST_X, -1)};
};
export const scene1 = (t: number, frame: number, o: {tower?: React.ReactNode} = {}): R17 => {
  const v = vik1(t, frame), d = dealer(t, frame), c = cop(t, frame), sg0 = signPose(t);
  const sg = t < PRE ? {...sg0, top: signPre(t, v.handL), slack: 1} : sg0;
  const cu = t < 0 ? customer(t, frame) : null;
  const cam = camS1(t);
  const flakeT = t - BANG;
  const kickT = t > BANG ? 3 * Math.exp(-8 * (t - BANG)) * Math.sin(40 * (t - BANG)) : 0;
  const set = (
    <>
      {o.tower ?? <Prop16 x={TX} d={TD} name="tower" lit={false}><Tower s={TS} detail={1} rust={0.7} t={t} /></Prop16>}
      {/* the stone pier under the leg, wet */}
      <Prop16 x={0} d={TD - 2} name="pier" lit={false}><path d={rrectD(-7200, -150, 7340, 150, 6)} fill={C17P.stoneDk} /><path d={rrectD(-7200, -150, 7340, 18, 6)} fill={C17P.stone} />{Array.from({length: 22}).map((_, i) => <path key={i} d={`M ${-7000 + i * 330} -132 L ${-7000 + i * 330} -4`} stroke="#B2A488" strokeWidth={4} />)}</Prop16>
      <Prop16 x={K[0]} d={TD - 3} name="hook"><path d={rrectD(-34, -30, 68, 54, 6)} fill={C17P.ironDk} />{[-20, 20].map((dx) => <path key={dx} d={circleD(dx, -12, 6)} fill={C17P.ironHi} />)}<path d="M 0 20 q 0 22 -12 24" stroke={C17P.ironDk} strokeWidth={9} fill="none" /></Prop16>
      {street({id: 's1'})}
      <Prop16 x={0} d={60} name="puddles" lit={false}>{[[-300, 360], [420, 300], [1500, 420], [-1500, 260]].map(([x, w], i) => <g key={i} transform={`translate(${x} 0)`}><Puddle w={w} t={t + i} /></g>)}</Prop16>
    </>
  );
  const flakes = flakeT > 0 ? FLAKES.map((q, i) => { const f = flutter(flakeT, q.p, q.v, {floor: 0, seed: q.s, vt: 260}); return <g key={i} transform={`translate(${f.x} ${f.y})`}><Flake a={f.a} fl={f.fl} s={0.55 + 0.25 * hash(i, 8)} /></g>; }) : null;
  const body = (
    <Z>
      {set}
      <Prop16 x={0} d={D_LAD} name="ladder"><g transform={`translate(${LF[0]} ${LF[1]})`}><Ladder len={LLEN} a={LA} w={LW} /></g></Prop16>
      <Prop16 x={0} d={D_SIGN} name="sign">
        {/* the rope from the hook to the bridle (slack while he holds it / it falls) */}
        {sg.slack > 0 ? <path d={`M ${K[0]} ${K[1] + 34} Q ${K[0] - 70 * sg.slack} ${(K[1] + sg.top[1] - 30) / 2 + 60 * sg.slack} ${sg.top[0]} ${sg.top[1] - 30}`} stroke="#C8AE7E" strokeWidth={6} fill="none" /> : null}
        {sg.slack > 0
          ? <g transform={`translate(${sg.top[0]} ${sg.top[1] - 30})`}><SoldSign L={0} w={SW} /></g>
          : <g transform={`translate(${K[0]} ${K[1] + 34})`}><g transform={`scale(${sg.sq ?? 1} 1)`}><SoldSign a={sg.a} L={ROPE - 4 + (sg.top[1] - (K[1] + ROPE + 30 * Math.cos((sg.a * Math.PI) / 180) + 30))} w={SW} /></g></g>}
      </Prop16>
      <Prop16 x={0} d={D_SIGN - 1} name="flakes" lit={false}>{flakes}</Prop16>
      <Prop16 x={0} d={D_LAD - 4} name="pigeons" lit={false}>{PIGS.map((_, i) => { const g = pigeonAt(t, i); return <g key={i} transform={`translate(${g.p[0]} ${g.p[1]})`}><Pigeon t={t} fly={g.fly} s={g.s} seed={i} /></g>; })}</Prop16>
      <Prop16 x={LAMP1} d={D_V + 8} name="lamp1"><GreenLamp /></Prop16>
      {!v.hasCane ? <Prop16 x={CANE[0]} d={D_V + 6} name="cane"><Cane a={-8} /></Prop16> : null}
      <Prop16 x={LAMP2} d={D_COP + 10} name="lamp2"><GreenLamp /></Prop16>
      {t < 0 ? <Prop16 x={STALL_X} d={D_STALL} name="stall"><BookStall low /></Prop16> : null}
      {cu ? <Cast16 look="d2" x={CUST_X} d={D_CUST} name="customer" pose={cu.pz} ready holdL={cu.has ? <Held up={cu.up} skin={skinOf('d2')}><g transform={`rotate(-90) scale(0.32)`}><Book61 open={cu.open} /></g></Held> : undefined} /> : null}
      <Cast16 look="yd" x={DEAL[0]} d={D_DEAL} name="dealer" pose={d.pz} ready mid={<g transform={`translate(${d.key[0]} ${d.key[1]}) rotate(62)`}><GiantKey l={420} /></g>} />
      <Cast16 look="pol1" x={COP} d={D_COP} name="cop" pose={c.pz} ready />
      <Cast16 look="off" x={v.x} y={v.y} d={D_V} name="vik" pose={v.pz} xtra={v.xtra} ready
        holdR={v.hasCane ? <Held up={v.upR} skin={skinOf('off')} dx={0} dy={0}><Cane a={v.caneA} held /></Held> : v.book ? <Held up={v.upR} skin={skinOf('off')}><g transform="rotate(-90) scale(0.32)"><Book61 /></g></Held> : undefined}
        holdL={v.board ? <Held up={v.upL} skin={skinOf('off')} dx={40 - 95 * (0.25 + 0.75 * v.open)} dy={-4}><SoldBoard w={190} open={v.open} /></Held> : undefined} />
    </Z>
  );
  return {
    world: 'champ', light: 'morning', cam, body, card: true, kick: kickT ? `translate(0 ${kickT})` : undefined,
    close: t > BACK,
  };
};
// a thin black cane with a silver crook. Origin = the tip on the ground (leaning) or the grip (held)
const Cane: React.FC<{a?: number; held?: boolean}> = ({a = 0, held = false}) => (
  <g transform={`rotate(${a})`}>
    {held
      ? <><path d={rrectD(-4, -14, 8, 238, 4)} fill="#22222A" /><path d="M -2 -14 q 0 -28 -26 -24" stroke="#C9CED6" strokeWidth={9} fill="none" strokeLinecap="round" /><path d={rrectD(-6, 214, 12, 12, 3)} fill="#C9CED6" /></>
      : <><path d={rrectD(-4, -240, 8, 240, 4)} fill="#22222A" /><path d="M -2 -240 q 0 -28 -26 -24" stroke="#C9CED6" strokeWidth={9} fill="none" strokeLinecap="round" /><path d={rrectD(-6, -10, 12, 10, 3)} fill="#C9CED6" /></>}
  </g>
);
export const _s17a = {ellipseD, TE, handAt};
// QA: the contact moments of scene 1, [time, duration] (a jerk inside one is caused by the hit)
export const HITS_S1: [number, number][] = [[SNAP, 0.2], [BANG, 0.25], [SL1, 0.22]];
