// Short #16: the two FULLY animated gate scenes.
//  scene 1 (0 – SC.s2) the newspaper office, one take: the door has just burst, papers tumble with drag, the printers
//          freeze; pockets out, a button drops and rolls; the short sleeve tugged, the loose epaulette swings; past the
//          press to the desk; the sealed letter slapped down (the inkwell jumps); the bows, like dominoes; the push into
//          the empty watch-chain loop.
//  scene 4 (SC.s4 – SC.s5) the café street at blue evening: the explanation (in s16c.tsx).
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, rrectD, ellipseD} from '../../flatgeo/style';
import {Cam3, project} from '../camera';
import {lag} from '../motion';
import {path} from '../moves';
import {hash, kick, pendulum, toss} from '../physics';
import {C16, Desk, Letter, OfficeDoor, OfficeWall, Press, Sheet, PaperStack} from '../props16';
import {Extra16, Look16} from './costume16';
import {stride} from './Story14';
import {Cast16, Light16, Prop16, World16, Z, body16, breath, person16, sm} from './kit16';
import {Held, SKIN16, plantStep, act, aim, alive, blinks, chestAt, handAt, headAt, keyPath, lp, palm, seqArm, skinOf, soft, upr, walkPhase} from './h16';
import {SPEC} from '../../flatgeo/Rig';
import {whoOf16} from './costume16';
import {T, TE, clamp01, duo, lerp, on} from './plan16';

export type R16 = {
  world: World16; light: Light16; cam: Cam3; body: React.ReactNode;
  set?: React.ReactNode; fg?: React.ReactNode; kick?: string; card?: boolean; close?: boolean; zoom?: {at: P; k: number}; city?: boolean;
};

// ---------- paper with drag: a sheet launched at k = 0 slows to a drifting fall, swings side to side, tumbles, lies flat ----------
export const flutter = (k: number, p0: P, v0: P, o: {floor?: number; seed?: number; drag?: number; vt?: number} = {}) => {
  const c = o.drag ?? 2.6, vt = o.vt ?? 230, s = o.seed ?? 0, floor = o.floor ?? 0;
  const yAt = (q: number) => p0[1] + vt * q + ((v0[1] - vt) * (1 - Math.exp(-c * q))) / c;
  // time it reaches the floor (bisection: y grows monotonically after the first lift)
  let lo = 0, hi = 12;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (yAt(m) < floor && !(m < 0.05)) lo = m; else if (yAt(m) >= floor) hi = m; else lo = m; }
  const tl = hi, q = Math.max(0, Math.min(k, tl));
  const amp = 46 + 30 * hash(s, 3), w = 4.2 + 2 * hash(s, 4);
  const sway = amp * Math.sin(w * q + hash(s, 5) * 6) * (1 - Math.exp(-1.5 * q));
  const x = p0[0] + (v0[0] * (1 - Math.exp(-c * q))) / c + sway;
  const y = Math.min(floor, yAt(q));
  const a = (hash(s, 6) - 0.5) * 60 + 38 * Math.cos(w * q + hash(s, 5) * 6) + 140 * (1 - Math.exp(-c * q)) * (hash(s, 7) > 0.5 ? 1 : -1);
  return {x, y, a, fl: (q * (1.2 + hash(s, 8))) % 1, down: k >= tl};
};
const Flat: React.FC<{w?: number; a?: number}> = ({w = 70, a = 0}) => <g transform={`rotate(${a * 0.08})`}><path d={`M ${-w / 2} -2 L ${w / 2} -6 L ${w / 2 + 6} 4 L ${-w / 2 + 6} 6 Z`} fill={C16.paper} /></g>;
export const Papers: React.FC<{t: number; t0: number; list: {p: P; v: P; s: number; w?: number}[]; floor?: number}> = ({t, t0, list, floor = 0}) => (
  <>{list.map((q, i) => {
    const f = flutter(t - t0, q.p, q.v, {floor, seed: q.s});
    return <g key={i} transform={`translate(${f.x} ${f.y})`}>{f.down ? <Flat w={q.w} a={f.a} /> : <Sheet w={q.w ?? 70} a={f.a} fl={f.fl} />}</g>;
  })}</>
);

// ================= SCENE 1: the newspaper office =================
// (gate notes, Dec 26) frame 0 = a real mid-stride; the hands pull the pockets out one by one; the letter is drawn from
// the coat and carried in the near hand; raise, slap, hold flat 4 frames; the editor reads with both hands, looks at Vik,
// fights a smile; the printers come over and all three bow one after another, close, hands on chests, hats held on.
const D_V = 150; // Vik's depth (and the press aisle)
const DOOR = {x: -820, d: 330};
const PRESS = {x: -250, d: 300};
const DESK = {x: 500, d: 120};
const ED = {x: 620, d: 210};
const PR1 = {x: -70, d: 270, bx: -30}; // at the press lever; bx = where he comes to watch and bow (one body width left of Vik)
const PR2 = {x: -230, d: 230, bx: -260}; // carrying a stack of paper (right of the sleeve tug); comes over to watch
const STOP1 = -560, STOP2 = 300; // where Vik stops: inside the door; at the desk
const DESK_TOP = -240;
const SLAP = T('declared') + 0.02;
const BOW_ED = 9.6, BOW_P1 = 9.9, BOW_P2 = 10.2, NOD = 10.6;
const COME = T('united') + 0.1; // the printers walk over to watch
// the door burst a moment before frame 0 (the loop replays from here: scene 1 also runs at negative time)
const BURST = -0.52;
export const PAPERS1 = Array.from({length: 9}, (_, i) => ({
  p: [DOOR.x + 120 + hash(i, 1) * 160, -620 + hash(i, 2) * 260] as P,
  v: [520 + hash(i, 3) * 700, -380 - hash(i, 4) * 420] as P, s: i, w: 60 + hash(i, 9) * 26,
}));
// Vik's walk: three strides in through the door (frame 0 = the front foot landing), stop; then past the press to the desk
const SEG1: [number, number, number, number][] = [[-0.5, STOP1, 3, 0.26], [T('walked') - 0.12, STOP2, 8, 0.15]];
const vikStride = (t: number) => stride(t, STOP1 - 250, SEG1, 26);
const vikX = (t: number) => vikStride(t).x;
const PK_R = [T('lost') - 0.06, T('lost') + 0.12, T('lost') + 0.42], PK_L = [T('all') - 0.02, T('all') + 0.16, T('money') - 0.02]; // reach, grip, pulled
const TUCK = T('so') - 0.1; // both hands push the linings back in

export const vik1 = (t: number, frame: number) => {
  const st0 = vikStride(t);
  const x = st0.x;
  // after each stop the trailing foot steps in under the hips (both feet planted, no wide frozen stance)
  const st = {...st0, legs: plantStep(plantStep(st0.legs, t, SEG1[0][0] + 3 * 0.26 + 0.12, 0.22, 26), t, SEG1[1][0] + 8 * 0.15 + 0.12, 0.22, 26)};
  const wp = walkPhase(t, SEG1);
  const walking = wp.env;
  const pkR = sm(t, PK_R[1], PK_R[2]) * (1 - sm(t, TUCK + 0.08, TUCK + 0.3)), pkL = sm(t, PK_L[1], PK_L[2]) * (1 - sm(t, TUCK + 0.08, TUCK + 0.3));
  const pocketsK = Math.max(pkR, pkL);
  const peer = sm(t, BTN0 + 0.05, BTN0 + 0.25) * (1 - sm(t, TUCK - 0.05, TUCK + 0.15)); // he looks down at the button
  const tug0 = T('old') - 0.1, tug = sm(t, tug0, tug0 + 0.18) * (1 - sm(t, T('walked') - 0.35, T('walked') - 0.1)); // sleeve tug
  const tugs = tug > 0 ? Math.max(0, Math.sin((t - tug0) * 14)) * 0.5 : 0;
  const raise = sm(t, SLAP - 0.36, SLAP - 0.14), slap = sm(t, SLAP - 0.14, SLAP), lift = sm(t, SLAP + 4 / 30, SLAP + 0.4);
  const proud = sm(t, T('emperor') - 0.15, T('emperor') + 0.2) * (1 - sm(t, BOW_ED - 0.1, BOW_ED + 0.3)); // chin up on "Emperor"
  const nod = Math.exp(-6 * Math.max(0, t - NOD)) * Math.sin(Math.max(0, t - NOD) * 9) * (t > NOD ? 1 : 0);
  const stopK = kick(t - (SEG1[0][0] + 3 * 0.26), {rise: 0.05, damp: 5, w: 9}) + kick(t - (SEG1[1][0] + 8 * 0.15), {rise: 0.05, damp: 5, w: 9}); // overshoot + settle on each stop
  const turn = act(t, [[BURST, 0.5], [0.8, 0.25, 0.3], [T('walked') - 0.1, 0.55, 0.25], [TE('newspaper') + 0.2, 0.62, 0.25], [SLAP + 0.6, 0.45, 0.3], [BOW_ED + 0.1, 0.3, 0.3], [BOW_P1 - 0.15, -0.3, 0.35]]);
  const pose: Pose = {
    turn, breathe: breath(t, 6), pelvis: [0, st.dip + 6 * pocketsK * 0], legL: st.legs.legL, legR: st.legs.legR,
    lean: 7 * walking - 4 * stopK - 3 * proud + 9 * slap * (1 - lift) + 4 * pocketsK,
    spine: 3 * pocketsK + 6 * raise * (1 - slap) - 4 * slap * (1 - lift) + 2 * walking,
    shrug: 4 * tug - 4 * pocketsK + 3 * proud,
    eyes: peer > 0.5 ? 'open' : proud > 0.3 || t < 1.3 ? 'half' : 'open', mouth: pocketsK > 0.5 ? 'frown' : proud > 0.5 ? 'smirk' : 'rest',
    look: peer > 0.4 ? [0.3, 0.9] : pocketsK > 0.4 ? [0.1, 0.8] : tug > 0.4 ? [-0.5, 0.5] : t > SLAP + 0.6 ? [0.7, 0] : [0.6, -0.05],
    browL: {lift: proud * 0.25 + 0.2 * peer, tilt: -4}, browR: {lift: 0.2 + proud * 0.3, tilt: -10},
    headNod: 10 * peer + 8 * pocketsK + 7 * tug - 8 * proud + 14 * nod + 4 * slap * (1 - lift) + 3 * walking * Math.sin(Math.PI * wp.p * 2), headTilt: -4 * tug + 3 * proud,
    lid: blinks(frame, 6),
  };
  const pz = body16('emp', pose);
  const sw = wp.swing; // + = left arm forward (to the right, the walking direction)
  const restL: P = [x - 40 + 46 * sw, -230 + st.dip], restR: P = [x + 44 - 46 * sw, -228 + st.dip];
  // pocket linings: the hand reaches in, grips the lining, pulls it out and down, lets go
  const pk = (side: -1 | 1, k: number): P => [x + side * 40 + side * 4 * k, -196 + 26 * k + st.dip];
  const pocketArm = (side: -1 | 1, ks: number[], k: number) => {
    const reach = sm(t, ks[0], ks[1]);
    const p = pk(side, k);
    return aim('emp', pz, x, [p[0], p[1] - 16 + 10 * (1 - reach)], side, [side * 0.6, 0.8], k > 0.05 || reach > 0.8 ? 'grip' : 'open');
  };
  const tuckArm = (side: -1 | 1) => aim('emp', pz, x, [pk(side, 0)[0], pk(side, 0)[1] - 18], side, [side * 0.6, 0.8], 'open');
  // sleeve: the right arm comes up in front, the left hand pinches its cuff and tugs it down
  const cuffArm = aim('emp', pz, x, [x + 70, -330 + 14 * tugs], 1, [0.6, 0.9], 'open', -10);
  const pzc = {...pz, armR: cuffArm};
  const cuff = handAt('emp', pzc, x, 1).p;
  // the letter (in the NEAR hand, the left): into the coat, out with it, carried, raised, slapped flat, held 4 frames
  const coat: P = [x + 24, -330], carry: P = [x + 64, -318 + st.dip], high: P = [x + 120, -420], flat: P = [x + 130, DESK_TOP - 22];
  const out0 = T('walked') + 0.08, out1 = out0 + 0.3;
  const letterHand = t < out0 + 0.12 ? lp(restL, coat, sm(t, out0 - 0.1, out0 + 0.12)) : t < SLAP - 0.36 ? lp(coat, carry, sm(t, out0 + 0.12, out1)) : t < SLAP - 0.14 ? lp(carry, high, raise) : t < SLAP + 4 / 30 ? lp(high, flat, slap) : lp(flat, [x + 40, -250], lift);
  pz.armL = seqArm('emp', pz, -1, t, aim('emp', pz, x, restL, -1, [-0.4, 1], 'relaxed'), [
    [PK_L[0], TUCK - 0.12, () => pocketArm(-1, PK_L, pkL)],
    [TUCK - 0.12, TUCK + 0.3, () => tuckArm(-1)],
    [tug0 + 0.06, T('walked') - 0.2, () => aim('emp', pz, x, [cuff[0] - 4, cuff[1] + 6], -1, [-0.5, 0.9], 'grip')],
    [out0 - 0.1, SLAP + 0.5, () => aim('emp', pz, x, letterHand, -1, [-0.3, 1], t > out0 && t < SLAP + 4 / 30 ? 'grip' : 'open', t > SLAP - 0.14 && t < SLAP + 0.2 ? -60 : 0)],
  ], 0.1);
  pz.armR = seqArm('emp', pz, 1, t, aim('emp', pz, x, restR, 1, [0.4, 1], 'relaxed'), [
    [PK_R[0], TUCK - 0.12, () => pocketArm(1, PK_R, pkR)],
    [TUCK - 0.12, TUCK + 0.3, () => tuckArm(1)],
    [tug0, T('walked') - 0.2, () => cuffArm],
    [SLAP + 0.3, 99, () => aim('emp', pz, x, [x + 36, -238 + 3 * Math.sin(t * 1.4)], 1, [0.4, 1], 'relaxed')],
  ], 0.1);
  const holdsLetter = t > out0 && t < SLAP + 4 / 30;
  // springs: the feather trails the head; the loose epaulette swings on the tug and on every stop
  const headX = (q: number) => vikX(q) * 1.0;
  const fb = Math.max(-45, Math.min(45, -0.5 * lag(headX, t, {k: 70, c: 5, settle: 1.6}) - 30 * kick(t - BURST, {rise: 0.06, damp: 2.6, w: 8}) - 10 * kick(t - SLAP, {rise: 0.05, damp: 3.4, w: 9}))) + 2 * Math.sin(t * 2.1);
  const ep = pendulum(t - (tug0 + 0.1), {amp: 34, w: 7.5, damp: 1.1}) + 0.3 * lag(headX, t, {k: 50, c: 4, settle: 1.4}) * -0.2 + pendulum(t - SLAP, {amp: 22, w: 8, damp: 1.3}) + pendulum(t - (TE('newspaper') + 0.4), {amp: 14, w: 8, damp: 1.4}) + 6 * sw;
  const xtra: Extra16 = {fb, ep, pkL, pkR, btn: t < BTN0};
  const up = upr('emp', pz, x, -1);
  return {x, pz, xtra, slap, holdsLetter, up, letterDesk: flat, onDesk: t >= SLAP + 4 / 30 - 0.001};
};
// the button that drops from the coat on "money", bounces twice and rolls away by his shoe
const BTN0 = T('money') + 0.12;
const button = (t: number) => {
  const k = t - BTN0, x0 = STOP1 + 16, y0 = -300;
  if (k < 0) return null;
  const f = toss(Math.min(k, 1.0), [x0, y0], [40, -120], {floor: -6, bounce: 0.48, spin: 300});
  const roll = sm(t, BTN0 + 0.75, BTN0 + 1.7);
  return {x: f.x + 120 * roll, y: f.y, a: f.a + 400 * roll};
};
// the editor: startled at the burst; picks the letter up in both hands, reads, looks at Vik, back, fights a smile; bows
const editor = (t: number, frame: number) => {
  const pick0 = SLAP + 0.2, pick1 = pick0 + 0.25, read1 = pick1 + 0.25;
  const reading = sm(t, pick1, read1);
  const atVik = sm(t, T('emperor') + 0.1, T('emperor') + 0.3) * (1 - sm(t, T('united') - 0.05, T('united') + 0.15));
  const fight = sm(t, T('united') + 0.2, T('united') + 0.4) * (1 - sm(t, BOW_ED - 0.1, BOW_ED + 0.2));
  const bow = sm(t, BOW_ED, BOW_ED + 0.32) * (1 - sm(t, NOD + 0.35, NOD + 0.75));
  const startle = sm(t, BURST, BURST + 0.12) * (1 - sm(t, 1.2, 1.6));
  const jump = kick(t - SLAP, {rise: 0.04, damp: 5, w: 10});
  const lean0 = sm(t, pick0 - 0.05, pick0 + 0.15) * (1 - sm(t, pick1, pick1 + 0.2)); // leans over the desk to pick it up
  const al = alive(t, 3);
  const shake = fight * Math.sin(t * 9) * 0.6;
  const pose: Pose = {
    ...person16('ed', t, frame, 'idle', act(t, [[0, -0.35], [SLAP + 0.4, -0.25, 0.3], [BOW_ED - 0.25, -0.6, 0.25]])),
    lean: -5 * startle + 6 * lean0 - 4 * jump + al.sway * 0.3, spine: -10 * lean0 - 42 * bow,
    headNod: 12 * reading * (1 - atVik) + 4 * lean0 + 14 * bow + 3 * shake + al.nod,
    headTilt: 4 * fight + al.tilt, look: atVik > 0.5 ? [-0.9, -0.1] : reading > 0.5 ? [-0.1, 0.7] : [-0.8, -0.05],
    eyes: startle > 0.5 || jump > 0.3 ? 'wide' : bow > 0.5 ? 'half' : 'open',
    mouth: bow > 0.3 ? 'smirk' : fight > 0.3 ? (Math.sin(t * 7) > 0.3 ? 'smirk' : 'rest') : startle > 0.4 ? 'O' : 'rest',
    browL: {lift: 0.3 * startle + 0.35 * reading + 0.2 * atVik, tilt: 6 - 8 * fight}, browR: {lift: 0.3 * startle + 0.45 * reading + 0.25 * fight, tilt: 4}, shrug: 8 * startle + 6 * jump + 4 * fight, lid: blinks(frame, 9),
  };
  const pz = body16('ed', pose);
  const x = ED.x;
  // the letter: from the desk into both hands, held up to read, at the chest for the bow
  const deskL: P = [STOP2 + 130, DESK_TOP - 22];
  const readP: P = [x - 74, -350], chest = chestAt('ed', pz, x, -6);
  const hold = t < pick1 ? deskL : t < BOW_ED - 0.2 ? lp(deskL, readP, sm(t, pick1, read1)) : lp(readP, [chest[0] - 30, chest[1]], sm(t, BOW_ED - 0.2, BOW_ED + 0.15));
  const has = t > pick1;
  pz.armR = seqArm('ed', pz, 1, t, aim('ed', pz, x, [x + 46, -232], 1, [0.4, 1], 'relaxed'), [[pick0, 99, () => aim('ed', pz, x, [hold[0] + 38, hold[1] + 14], 1, [0.4, 1], 'grip')]], 0.12);
  pz.armL = seqArm('ed', pz, -1, t, aim('ed', pz, x, [x - 50, -232], -1, [-0.4, 1], 'relaxed'), [[pick0, BOW_ED - 0.1, () => aim('ed', pz, x, [hold[0] - 38, hold[1] + 14], -1, [-0.5, 1], 'grip')], [BOW_ED - 0.1, NOD + 0.6, () => aim('ed', pz, x, [x - 40, -240], -1, [-0.4, 1], 'relaxed')]], 0.12);
  return {x, pz, hold, holding: has, open: sm(t, read1 - 0.1, read1 + 0.15), up: upr('ed', pz, x, 1)};
};
// a printer: frozen mid-job at the burst; heads turn at 0.5 s; lean back as Vik passes; walk over to watch; bow like a
// domino, hand on the chest, the other hand holding the paper hat on
const printer = (look: 'pr1' | 'pr2', t: number, frame: number, P0: {x: number; d: number; bx: number}, bow0: number, job: 'lever' | 'stack') => {
  const seg: [number, number, number, number][] = [[COME + (job === 'lever' ? 0 : 0.2), P0.bx, job === 'lever' ? 3 : 4, 0.22]];
  const st = stride(t, P0.x, seg, job === 'lever' ? 26 : 18);
  const x = st.x, wp = walkPhase(t, seg);
  const freeze = t < 0.45;
  const turnTo = act(t, [[BURST, job === 'lever' ? 0.35 : 0.5], [0.45, job === 'lever' ? -0.4 : 0.1, 0.25], [T('walked') + 0.3, job === 'lever' ? -0.1 : 0.45, 0.35], [COME - 0.1, 0.5, 0.3], [seg[0][0] + seg[0][2] * 0.22, 0.35, 0.3], [bow0 - 0.3, 0.62, 0.25]]);
  const pass = sm(t, T('walked') + 0.3, T('walked') + 0.55) * (1 - sm(t, T('newspaper') + 0.3, T('newspaper') + 0.7));
  const bow = sm(t, bow0, bow0 + 0.32) * (1 - sm(t, NOD + 0.4, NOD + 0.8));
  const al = alive(t, job === 'lever' ? 5 : 8);
  const grin = sm(t, T('emperor') + 0.3, T('emperor') + 0.6);
  const pose: Pose = {
    ...person16(look, t, frame, freeze ? 'gasp' : grin > 0.5 && bow < 0.2 ? 'smile' : 'idle', turnTo),
    pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR,
    lean: -6 * pass + 4 * bow + 5 * wp.env + al.sway * 0.3, spine: (job === 'lever' ? 40 : 26) * bow, headNod: 14 * bow + al.nod, headTilt: al.tilt,
    eyes: freeze || pass > 0.4 ? 'wide' : bow > 0.5 ? 'half' : 'open', mouth: freeze || pass > 0.4 ? 'O' : grin > 0.5 ? 'smirk' : 'rest', look: [0.8, 0], lid: blinks(frame, job === 'lever' ? 10 : 11),
  };
  const pz = body16(look, pose);
  const who = whoOf16(look);
  const lever: P = [P0.x - 110, -330];
  const chest = chestAt(look, pz, x, 6), head = headAt(look, pz, x);
  const R = SPEC[who].headR;
  const hatTop: P = [head[0] + R * 0.75, head[1] - R * 0.75]; // the far side of the hat: the arm never crosses the face
  const sw = wp.swing;
  if (job === 'lever') {
    const atLever = t < COME;
    pz.armR = seqArm(look, pz, 1, t, aim(look, pz, x, atLever ? lever : [x + 40 - 30 * sw, -230 + st.dip], 1, [0.3, 1], atLever ? 'grip' : 'relaxed'), [[bow0 - 0.15, NOD + 0.6, () => aim(look, pz, x, hatTop, 1, [0.8, 0.3], 'open')]], 0.1);
    pz.armL = seqArm(look, pz, -1, t, aim(look, pz, x, [x - 40 + 30 * sw, -230 + st.dip], -1, [-0.4, 1], 'relaxed'), [[bow0 - 0.12, NOD + 0.6, () => aim(look, pz, x, [chest[0] + 8, chest[1]], -1, [-0.6, 0.8], 'open')]], 0.1);
    return {x, pz, stack: null as P | null, up: 0};
  }
  // the stack: low in both hands (under his face); for the bow it goes to one arm against the chest
  const stack: P = [x + 34, -150 + st.dip];
  const one = sm(t, bow0 - 0.45, bow0 - 0.2);
  const stackP: P = lp(stack, [chest[0] + 14, chest[1] + 10], one);
  // the near hand holds the stack against his chest; the far hand comes up to hold the paper hat on
  const stackL: P = lp([stack[0] - 44, stack[1] + 8], [chest[0] + 4, chest[1] + 6], one);
  pz.armL = aim(look, pz, x, stackL, -1, [-0.4, 1], 'grip');
  pz.armR = seqArm(look, pz, 1, t, aim(look, pz, x, [stack[0] + 12, stack[1] + 6], 1, [0.4, 1], 'grip'), [[bow0 - 0.3, NOD + 0.6, () => aim(look, pz, x, hatTop, 1, [0.8, 0.3], 'open')]], 0.12);
  return {x, pz, stack: stackP, up: upr(look, pz, x, -1)};
};

// camera: one take
const C0 = duo(STOP1 - 330, STOP1 + 230, {maxH: 760, d: D_V, feet: 0.76}); // frame 0: Vik striding in, papers, a printer frozen
const C1 = duo(STOP1 - 220, STOP1 + 220, {maxH: 640, d: D_V, feet: 0.8}); // pockets + the button on the boards
const C2 = on(STOP1 + 10, -380, D_V, 0.46, 1.55, 35, 280); // the short sleeve, the epaulette
const W0 = T('walked') - 0.12; // the walk past the press: the camera travels with him (two keys along his path)
const C3a = duo(STOP1 - 40, STOP1 + 560, {maxH: 640, d: D_V, feet: 0.8});
const C3b = duo(STOP2 - 470, STOP2 + 130, {maxH: 640, d: D_V, feet: 0.8});
const C4 = duo(STOP2 - 90, ED.x + 100, {maxH: 640, d: D_V, feet: 0.8}); // at the desk: the editor reads
const C5 = on(STOP2 + 120, -330, D_V, 0.5, 2.3, 35, 300); // the slap: the letter + inkwell, Vik's face
const C6a = duo(STOP2 - 60, ED.x + 90, {maxH: 600, d: D_V, feet: 0.9}); // the editor bows to Vik
const C6b = duo(PR2.bx - 60, STOP2 + 80, {maxH: 600, d: D_V, feet: 0.9}); // pan on: the printers bow, one beat later each
export const camS1 = (t: number) => path(C0, [
  [0.95, C1, 0.45], [T('so') + 0.05, C2, 0.5], [W0, C3a, 0.35], [W0 + 0.35, C3b, 0.85], [TE('newspaper') + 0.05, C4, 0.4], [SLAP - 0.3, C5, 0.3], [SLAP + 0.35, C4, 0.5], [BOW_ED - 0.4, C6a, 0.4], [BOW_P1 - 0.15, C6b, 0.5],
])(t);
export const chainAt = (t: number, frame: number): P => {
  const v = vik1(t, frame);
  return [v.x + 22 + 22, -212 - 30];
};
export const scene1 = (t: number, frame: number): R16 => {
  const v = vik1(t, frame), e = editor(t, frame), p1 = printer('pr1', t, frame, PR1, BOW_P1, 'lever'), p2 = printer('pr2', t, frame, PR2, BOW_P2, 'stack');
  const cam = camS1(t);
  // push into the empty watch-chain loop (hand-over to rich Vik's silver chain)
  const zk = sm(t, T('you') - 0.75, T('you') - 0.15);
  const ch = project(cam, v.x + 44, -242, D_V);
  const wheel = 40 * t * (t < 0.1 ? 1 : 0) + (t > T('walked') + 0.2 ? (t - T('walked') - 0.2) * 70 : 0);
  const inkJump = 26 * Math.max(0, kick(t - SLAP, {rise: 0.05, damp: 7, w: 12})), inkTilt = 10 * pendulum(t - SLAP, {amp: 1, w: 16, damp: 4});
  const doorOpen = clamp01(0.92 - 0.25 * pendulum(t - BURST - 0.12, {amp: 1, w: 7, damp: 2}) + 0.05);
  const b = button(t);
  const deskPapers = Math.max(0, kick(t - SLAP, {rise: 0.04, damp: 6, w: 11}));
  const set = (
    <>
      <Prop16 x={0} d={720} name="o-wall"><OfficeWall t={t} /></Prop16>
      <Prop16 x={DOOR.x} d={DOOR.d} name="o-door"><path d={rrectD(-600, -1500, 520, 1500, 0)} fill="#D8C6A4" /><path d={rrectD(380, -1500, 300, 1500, 0)} fill="#D8C6A4" /><OfficeDoor open={doorOpen} /></Prop16>
      <Prop16 x={PRESS.x} d={PRESS.d} name="press"><Press a={wheel} slam={0} /></Prop16>
    </>
  );
  const body = (
    <Z>
      {set}
      <Prop16 x={PR2.x + 150} d={PR2.d + 30} name="bench"><path d={rrectD(-150, -240, 300, 30, 4)} fill={C16.woodDk} /><path d="M -130 -210 L -130 0 M 130 -210 L 130 0" stroke={C16.woodDk} strokeWidth={14} /><g transform="translate(0 -240)"><PaperStack n={5} w={200} /></g></Prop16>
      <Cast16 look="pr2" x={p2.x} d={PR2.d} name="pr2" pose={p2.pz} ready holdL={<Held up={p2.up} skin={skinOf('pr2')} dx={40} dy={-4}><PaperStack n={4} w={110} /></Held>} />
      <Cast16 look="pr1" x={p1.x} d={PR1.d} name="pr1" pose={p1.pz} ready />
      <Cast16 look="ed" x={ED.x} d={ED.d} name="editor" pose={e.pz} ready holdR={e.holding ? <Held up={e.up} skin={skinOf('ed')} dx={-38} dy={-16}><Letter w={110} open={e.open} /></Held> : undefined} />
      <Prop16 x={DESK.x} d={DESK.d} name="desk"><Desk w={440} jump={inkJump} tilt={inkTilt} stackX={0.42} /></Prop16>
      {v.onDesk && !e.holding ? <Prop16 x={0} d={D_V + 2} name="letter"><g transform={`translate(${v.letterDesk[0]} ${v.letterDesk[1] + 6 + 8 * Math.max(0, kick(t - SLAP, {rise: 0.03, damp: 8, w: 14}))}) scale(1 0.5)`}><Letter w={110} /></g></Prop16> : null}
      <Cast16 look="emp" x={v.x} d={D_V} name="vik" pose={v.pz} xtra={v.xtra} ready holdL={v.holdsLetter ? <Held up={v.up} skin={SKIN16.vik} dx={30} dy={-6}><g transform={`scale(1 ${1 - 0.5 * v.slap})`}><Letter w={110} /></g></Held> : undefined} />
      {b ? <Prop16 x={0} d={D_V - 6} name="button"><g transform={`translate(${b.x} ${b.y}) rotate(${b.a})`}><path d={ellipseD(0, 0, 13, 13)} fill={C16.gold} /><path d={ellipseD(0, 0, 6, 6)} fill={C16.goldDk} /><path d={ellipseD(-4, -4, 3, 3)} fill="#FFF4C8" /></g></Prop16> : null}
      <Prop16 x={0} d={PR2.d + 40} name="papers-b" lit={false}><Papers t={t} t0={BURST} list={PAPERS1.filter((_, i) => i % 2)} /></Prop16>
      <Prop16 x={0} d={D_V + 20} name="papers-m" lit={false}><Papers t={t} t0={BURST} list={PAPERS1.filter((_, i) => !(i % 2)).slice(0, 3).map((q) => ({...q, p: [q.p[0] - 140, q.p[1] - 40] as P, v: [q.v[0] * 0.25, q.v[1] * 0.6] as P}))} /></Prop16>
    </Z>
  );
  return {world: 'office', light: 'office', cam, body, card: t < T('emperor') + 0.3, close: t > SLAP - 0.3 && t < SLAP + 0.6, zoom: zk > 0 ? {at: [ch.x, ch.y], k: zk} : undefined};
};
export const _s16a = {soft, keyPath, lerp, on};
