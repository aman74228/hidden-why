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
import {act, aim, blinks, handAt, keyPath, lp, palm, seqArm, soft} from './h16';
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
const D_V = 150; // Vik's depth (and the press aisle)
const DOOR = {x: -820, d: 330};
const PRESS = {x: -250, d: 300};
const DESK = {x: 480, d: 120};
const ED = {x: 560, d: 210};
const PR1 = {x: -60, d: 270}; // at the press lever
const PR2 = {x: -400, d: 230}; // carrying a stack of paper
const STOP1 = -560, STOP2 = 250; // where Vik stops: inside the door; at the desk
const DESK_TOP = -240;
const SLAP = T('declared') + 0.02;
const BOW_ED = T('bowed') - 0.42, BOW_P1 = BOW_ED + 0.26, BOW_P2 = BOW_ED + 0.5, NOD = TE('bowed') - 0.05;
// the door burst a moment before frame 0 (the loop replays from here: scene 1 also runs at negative time)
const BURST = -0.32;
export const PAPERS1 = Array.from({length: 9}, (_, i) => ({
  p: [DOOR.x + 120 + hash(i, 1) * 160, -620 + hash(i, 2) * 260] as P,
  v: [520 + hash(i, 3) * 700, -380 - hash(i, 4) * 420] as P, s: i, w: 60 + hash(i, 9) * 26,
}));
// Vik's x: through the door (two quick steps), stops; then strides past the press to the desk
const vikStride = (t: number) => stride(t, STOP1 - 170, [[BURST - 0.05, STOP1, 2, 0.26], [T('walked') - 0.12, STOP2, 8, 0.15]], 26);
const vikX = (t: number) => vikStride(t).x;

export const vik1 = (t: number, frame: number) => {
  const st = vikStride(t);
  const x = st.x;
  const walking = sm(t, T('walked') - 0.15, T('walked') + 0.1) * (1 - sm(t, T('newspaper') + 0.3, T('newspaper') + 0.55));
  const pockets = sm(t, T('lost') - 0.06, T('lost') + 0.16) * (1 - sm(t, T('so') - 0.1, T('so') + 0.15)); // both pockets out
  const peer = sm(t, T('money') + 0.1, T('money') + 0.3) * (1 - sm(t, T('so') - 0.05, T('so') + 0.2)); // he looks down at the button
  const tug0 = T('old') - 0.1, tug = sm(t, tug0, tug0 + 0.18) * (1 - sm(t, T('walked') - 0.35, T('walked') - 0.1)); // sleeve tug
  const tugs = tug > 0 ? Math.max(0, Math.sin((t - tug0) * 14)) * 0.5 : 0;
  const letterOut = sm(t, T('walked') + 0.15, T('walked') + 0.4); // the hand into the coat and out with the letter
  const raise = sm(t, SLAP - 0.36, SLAP - 0.16), slap = sm(t, SLAP - 0.16, SLAP), after = sm(t, SLAP + 0.5, SLAP + 0.9);
  const proud = sm(t, T('emperor') - 0.15, T('emperor') + 0.2); // chin up on "Emperor"
  const nod = Math.exp(-6 * Math.max(0, t - NOD)) * Math.sin(Math.max(0, t - NOD) * 9) * (t > NOD ? 1 : 0);
  const turn = act(t, [[BURST, 0.5], [0.8, 0.25, 0.3], [T('walked') - 0.1, 0.55, 0.25], [TE('newspaper') + 0.2, 0.62, 0.25], [SLAP + 0.6, 0.45, 0.3], [BOW_ED + 0.1, 0.25, 0.3]]);
  const pose: Pose = {
    turn, breathe: breath(t, 6), pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR,
    lean: (t < 0.25 ? 6 * (1 - sm(t, BURST, 0.25)) : 0) + 4 * walking - 3 * proud + 9 * slap * (1 - after),
    spine: -2 * pockets + 6 * raise * (1 - slap) - 4 * slap * (1 - after),
    shrug: 10 * pockets + 4 * tug,
    eyes: peer > 0.5 ? 'open' : proud > 0.3 || t < 1.3 ? 'half' : 'open', mouth: pockets > 0.5 ? 'frown' : 'rest',
    look: peer > 0.4 ? [0.3, 0.9] : tug > 0.4 ? [-0.5, 0.5] : t > SLAP + 0.6 ? [0.7, 0] : [0.6, -0.05],
    browL: {lift: proud * 0.25, tilt: -4}, browR: {lift: 0.2 + proud * 0.3, tilt: -10},
    headNod: 10 * peer + 7 * tug - 7 * proud + 14 * nod + 4 * slap * (1 - after), headTilt: -4 * tug + 3 * proud,
    lid: blinks(frame, 6),
  };
  const pz = body16('emp', pose);
  const restL: P = [x - 52, -228], restR: P = [x + 50, -226];
  // pockets: both hands pull the linings out at the hips
  const pkL: P = [x - 56, -196], pkR: P = [x + 54, -194];
  // sleeve: the right arm comes up in front, the left hand pinches its cuff and tugs it down
  const cuffArm = aim('emp', pz, x, [x + 70, -330 + 14 * tugs], 1, [0.6, 0.9], 'open', -10);
  const pzc = {...pz, armR: cuffArm};
  const cuff = handAt('emp', pzc, x, 1).p;
  // the letter: from inside the coat, carried at the chest, raised, slapped flat on the desk
  const coat: P = [x + 14, -340], carry: P = [x + 90, -300], high: P = [STOP2 + 190, -440], flat: P = [STOP2 + 230, DESK_TOP - 14];
  const letterP = t < T('walked') + 0.15 ? coat : t < SLAP - 0.32 ? lp(coat, carry, letterOut) : t < SLAP - 0.16 ? lp(carry, high, raise) : lp(high, flat, slap);
  const lift = sm(t, SLAP + 0.4, SLAP + 0.75); // the hand comes off the letter
  pz.armR = seqArm('emp', pz, 1, t, aim('emp', pz, x, restR, 1, [0.4, 1], 'relaxed'), [
    [T('lost') - 0.08, T('so') - 0.05, () => aim('emp', pz, x, [pkR[0] + 14 * pockets, pkR[1] + 10 * pockets], 1, [0.6, 0.8], 'grip')],
    [tug0, T('walked') - 0.2, () => cuffArm],
    [T('walked') + 0.05, SLAP + 0.5, () => palm('emp', pz, x, letterP, 1, [0.5, 1], t > T('walked') + 0.2 ? 'grip' : 'open', -20 * slap)],
    [SLAP + 0.5, BOW_ED + 0.1, () => aim('emp', pz, x, lp([flat[0], flat[1] - 10], [x + 60, -250], lift), 1, [0.5, 1], 'open')],
  ], 0.12);
  pz.armL = seqArm('emp', pz, -1, t, aim('emp', pz, x, restL, -1, [-0.4, 1], 'relaxed'), [
    [T('lost') - 0.08, T('so') - 0.05, () => aim('emp', pz, x, [pkL[0] - 14 * pockets, pkL[1] + 10 * pockets], -1, [-0.6, 0.8], 'grip')],
    [tug0 + 0.06, T('walked') - 0.2, () => aim('emp', pz, x, [cuff[0] - 4, cuff[1] + 6], -1, [-0.5, 0.9], 'grip')],
    [T('walked') + 0.1, T('newspaper') + 0.4, () => aim('emp', pz, x, [x - 30 + 30 * Math.sin((t - T('walked')) * 8), -232], -1, [-0.4, 1], 'relaxed')],
  ], 0.12);
  // springs: the feather trails the head; the loose epaulette swings on the tug and on every stop
  const headX = (q: number) => vikX(q) * 1.0;
  const fb = Math.max(-45, Math.min(45, -0.5 * lag(headX, t, {k: 70, c: 5, settle: 1.6}) - 30 * kick(t - BURST, {rise: 0.06, damp: 2.6, w: 8}) - 10 * kick(t - SLAP, {rise: 0.05, damp: 3.4, w: 9}))) + 2 * Math.sin(t * 2.1);
  const ep = pendulum(t - (tug0 + 0.1), {amp: 34, w: 7.5, damp: 1.1}) + 0.3 * lag(headX, t, {k: 50, c: 4, settle: 1.4}) * -0.2 + pendulum(t - SLAP, {amp: 22, w: 8, damp: 1.3}) + pendulum(t - (TE('newspaper') + 0.4), {amp: 14, w: 8, damp: 1.4});
  const xtra: Extra16 = {fb, ep, pk: pockets, btn: t < BTN0};
  return {x, pz, letterP, letterFlat: t > SLAP - 0.02, xtra, slap};
};
// the button that drops on "money" and rolls away by his shoe
const BTN0 = T('money') + 0.12;
const button = (t: number) => {
  const k = t - BTN0, x0 = STOP1 + 18, y0 = -330;
  if (k < 0) return null;
  const f = toss(Math.min(k, 0.9), [x0, y0], [30, -80], {floor: -5, bounce: 0.35, spin: 300});
  const roll = sm(t, BTN0 + 0.55, BTN0 + 1.5);
  return {x: f.x + 110 * roll, y: f.y, a: f.a + 360 * roll};
};
const editor = (t: number, frame: number) => {
  const read = sm(t, SLAP + 0.45, SLAP + 0.7) * (1 - sm(t, BOW_ED - 0.2, BOW_ED));
  const bow = sm(t, BOW_ED, BOW_ED + 0.35) * (1 - sm(t, NOD + 0.25, NOD + 0.7));
  const startle = sm(t, BURST, BURST + 0.12) * (1 - sm(t, 1.2, 1.6));
  const jump = kick(t - SLAP, {rise: 0.04, damp: 5, w: 10});
  const pose: Pose = {
    ...person16('ed', t, frame, 'idle', act(t, [[0, -0.35], [SLAP + 0.4, -0.2, 0.3]])),
    lean: -5 * startle + 4 * bow - 4 * jump, spine: -38 * bow, headNod: 10 * read + 12 * bow, look: read > 0.5 ? [-0.1, 0.6] : [-0.8, -0.05],
    eyes: startle > 0.5 || jump > 0.3 ? 'wide' : 'open', mouth: bow > 0.3 ? 'smirk' : startle > 0.4 ? 'O' : 'rest',
    browL: {lift: 0.3 * startle + 0.35 * read, tilt: 6}, browR: {lift: 0.3 * startle + 0.45 * read, tilt: 4}, shrug: 8 * startle + 6 * jump, lid: blinks(frame, 9),
  };
  const pz = body16('ed', pose);
  const x = ED.x;
  // the letter: picked up from the desk, opened and read, held to the chest for the bow (it hides his smile)
  const deskL: P = [STOP2 + 230, DESK_TOP - 14], readP: P = [x - 70, -360], chest: P = [x - 40, -350];
  const pick = sm(t, SLAP + 0.4, SLAP + 0.65);
  const hold = t < BOW_ED - 0.2 ? lp(deskL, readP, pick) : lp(readP, chest, sm(t, BOW_ED - 0.2, BOW_ED + 0.1));
  pz.armR = seqArm('ed', pz, 1, t, aim('ed', pz, x, [x + 46, -232], 1, [0.4, 1], 'relaxed'), [[SLAP + 0.35, 99, () => palm('ed', pz, x, hold, 1, [0.3, 1], 'grip')]], 0.12);
  pz.armL = seqArm('ed', pz, -1, t, aim('ed', pz, x, [x - 70, DESK_TOP - 10], -1, [-0.4, 1], 'pinch'), [[SLAP + 0.4, 99, () => palm('ed', pz, x, [hold[0] - 50, hold[1] + 6], -1, [-0.5, 1], 'grip')]], 0.12);
  return {x, pz, hold, holding: t > SLAP + 0.4, open: sm(t, SLAP + 0.6, SLAP + 0.85)};
};
// a printer: frozen mid-job at the burst, heads turn at 0.5 s, lean back as Vik passes, bow like a domino, hat held
const printer = (look: 'pr1' | 'pr2', t: number, frame: number, x: number, bow0: number, job: 'lever' | 'stack') => {
  const freeze = t < 0.5;
  const turnTo = act(t, [[BURST, job === 'lever' ? 0.35 : 0.5], [0.45, job === 'lever' ? -0.4 : 0.1, 0.25], [T('walked') + 0.3, job === 'lever' ? -0.1 : 0.45, 0.35], [SLAP, 0.4, 0.3]]);
  const pass = sm(t, T('walked') + 0.3, T('walked') + 0.55) * (1 - sm(t, T('newspaper') + 0.3, T('newspaper') + 0.7));
  const bow = sm(t, bow0, bow0 + 0.32) * (1 - sm(t, NOD + 0.4, NOD + 0.8));
  const pose: Pose = {
    ...person16(look, t, frame, freeze ? 'gasp' : 'idle', turnTo),
    lean: -6 * pass + 4 * bow, spine: 40 * bow, headNod: 14 * bow, eyes: freeze || pass > 0.4 ? 'wide' : 'open', mouth: freeze ? 'O' : pass > 0.4 ? 'O' : 'rest', look: [0.8, 0], lid: blinks(frame, look === 'pr1' ? 10 : 11),
  };
  const pz = body16(look, pose);
  const lever: P = [x - 120, -420], stack: P = [x + 40, -280];
  const hat = sm(t, bow0 - 0.1, bow0 + 0.15) * (1 - sm(t, NOD + 0.4, NOD + 0.8));
  const head: P = [x + 10 * Math.sin(turnTo) + 34 * bow * 1.6, look === 'pr1' ? -560 + 100 * bow : -300 + 40 * bow];
  pz.armR = seqArm(look, pz, 1, t, job === 'lever' ? aim(look, pz, x, lever, 1, [0.3, 1], 'grip') : palm(look, pz, x, stack, 1, [0.4, 1], 'grip'), [[bow0 - 0.1, NOD + 0.6, () => aim(look, pz, x, head, 1, [0.6, 0.6], 'open')]], 0.1);
  pz.armL = job === 'stack' ? palm(look, pz, x, [stack[0] - 40, stack[1] + 4], -1, [-0.4, 1], 'grip') : aim(look, pz, x, [x - 40, -230], -1, [-0.4, 1], 'relaxed');
  return {pz, stack, hat};
};

// camera: one take
const C0 = duo(STOP1 - 330, STOP1 + 260, {maxH: 760, d: D_V, feet: 0.74}); // frame 0: Vik bursting in, papers, a printer frozen
const C1 = duo(STOP1 - 230, STOP1 + 230, {maxH: 640, d: D_V, feet: 0.8}); // pockets + the button on the boards
const C2 = on(STOP1 + 10, -380, D_V, 0.46, 1.55, 35, 280); // the short sleeve, the epaulette
const C3 = duo(PRESS.x - 120, STOP2 + 200, {maxH: 760, d: D_V, feet: 0.74}); // past the press
const C4 = duo(STOP2 - 140, ED.x + 140, {maxH: 720, d: D_V, feet: 0.74}); // at the desk
const C5 = on(STOP2 + 160, -330, D_V, 0.5, 2.3, 35, 300); // the slap: the letter + inkwell, Vik's face
const C6 = duo(PR1.x - 200, ED.x + 170, {maxH: 690, d: D_V + 40, feet: 0.76}); // the dominoes
export const camS1 = (t: number) => path(C0, [
  [0.95, C1, 0.45], [T('so') - 0.05, C2, 0.5], [T('walked') - 0.1, C3, 0.7], [TE('newspaper') + 0.05, C4, 0.4], [SLAP - 0.3, C5, 0.3], [T('united') - 0.3, C4, 0.5], [BOW_ED - 0.25, C6, 0.45],
])(t);
export const chainAt = (t: number, frame: number): P => {
  const v = vik1(t, frame);
  return [v.x + 22 + 22, -212 - 30];
};
export const scene1 = (t: number, frame: number): R16 => {
  const v = vik1(t, frame), e = editor(t, frame), p1 = printer('pr1', t, frame, PR1.x, BOW_P1, 'lever'), p2 = printer('pr2', t, frame, PR2.x, BOW_P2, 'stack');
  const cam = camS1(t);
  // push into the empty watch-chain loop (hand-over to rich Vik's silver chain)
  const zk = sm(t, T('you') - 0.75, T('you') - 0.15);
  const ch = project(cam, v.x + 44, -242, D_V);
  const wheel = 40 * t * (t < 0.1 ? 1 : 0) + (t > T('walked') + 0.2 ? (t - T('walked') - 0.2) * 70 : 0);
  const inkJump = 26 * Math.max(0, kick(t - SLAP, {rise: 0.05, damp: 7, w: 12})), inkTilt = 10 * pendulum(t - SLAP, {amp: 1, w: 16, damp: 4});
  const doorOpen = clamp01(0.92 - 0.25 * pendulum(t - BURST - 0.12, {amp: 1, w: 7, damp: 2}) + 0.05);
  const b = button(t);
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
      <Prop16 x={PR2.x + 120} d={PR2.d + 30} name="bench"><path d={rrectD(-150, -240, 300, 30, 4)} fill={C16.woodDk} /><path d="M -130 -210 L -130 0 M 130 -210 L 130 0" stroke={C16.woodDk} strokeWidth={14} /><g transform="translate(0 -240)"><PaperStack n={5} w={200} /></g></Prop16>
      <Cast16 look="pr2" x={PR2.x} d={PR2.d} name="pr2" pose={p2.pz} holdR={<g transform="translate(-20 -6)"><PaperStack n={4} w={120} /></g>} />
      <Cast16 look="pr1" x={PR1.x} d={PR1.d} name="pr1" pose={p1.pz} />
      <Cast16 look="ed" x={ED.x} d={ED.d} name="editor" pose={e.pz} />
      {e.holding ? <Prop16 x={0} d={ED.d - 6} name="ed-letter"><g transform={`translate(${e.hold[0]} ${e.hold[1]})`}><Letter w={110} open={e.open} /></g></Prop16> : null}
      <Prop16 x={DESK.x} d={DESK.d} name="desk"><Desk w={440} jump={inkJump} tilt={inkTilt} /></Prop16>
      {!e.holding && t >= T('walked') + 0.15 ? <Prop16 x={0} d={v.letterFlat ? DESK.d - 2 : D_V - 4} name="letter"><g transform={`translate(${v.letterP[0]} ${v.letterP[1]}) ${v.letterFlat ? 'scale(1 0.55)' : ''}`}><Letter w={110} /></g></Prop16> : null}
      <Cast16 look="emp" x={v.x} d={D_V} name="vik" pose={v.pz} xtra={v.xtra} ready />
      {b ? <Prop16 x={0} d={D_V - 6} name="button"><g transform={`translate(${b.x} ${b.y}) rotate(${b.a})`}><path d={ellipseD(0, 0, 13, 13)} fill={C16.gold} /><path d={ellipseD(0, 0, 6, 6)} fill={C16.goldDk} /><path d={ellipseD(-4, -4, 3, 3)} fill="#FFF4C8" /></g></Prop16> : null}
      <Prop16 x={0} d={D_V - 30} name="papers-b" lit={false}><Papers t={t} t0={BURST} list={PAPERS1.filter((_, i) => i % 2)} /></Prop16>
      <Prop16 x={0} d={40} name="papers-f" lit={false}><Papers t={t} t0={BURST} list={PAPERS1.filter((_, i) => !(i % 2)).map((q) => ({...q, p: [q.p[0] + 80, q.p[1] + 60] as P}))} /></Prop16>
    </Z>
  );
  return {world: 'office', light: 'office', cam, body, card: t < T('emperor') + 0.3, close: t > SLAP - 0.3 && t < T('united') - 0.1, zoom: zk > 0 ? {at: [ch.x, ch.y], k: zk} : undefined};
};
export const _s16a = {soft, keyPath, lerp, on};
