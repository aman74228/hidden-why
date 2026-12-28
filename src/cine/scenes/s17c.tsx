// Short #17 scene 3 (SC.s3 – SC.s4), THE EXPLANATION, fully animated. The deep green hotel room, curtains shut, one
// low lamp on the long table. Silent-picture test: secret → the tower comes apart onto a scale (7,000 TONS) → five
// hands up → five fingers to lips → the young dealer doubts the letter (holds it to the lamp, frowns at the seal, looks at
// Vik) → Vik checks the door, palm up under the table, rubs finger and thumb → the dealer looks palm, letter, palm,
// relaxes, smiles, slides the cash envelope across. Nothing covers the palm, the letter or his face.
// Scene 5 repeats this staging by day (s17b): same table, same marks.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {C17P, CashEnvelope, Cloth, GovLetter, HotelTable, LampGlow, RoomDoor, RoomWall, Scale17, TableLamp, Tower, Window17} from '../props17';
import {Extra16} from './costume16';
import {stride} from './Story14';
import {Cast16, Prop16, Z, body16, breath, person16, sm} from './kit16';
import {Held, act, aim, alive, blinks, chestAt, headAt, lp, plantStep, seqArm, skinOf, upr, walkPhase} from './h16';
import {R17} from './s17a';
import {SC, T, TE, clamp01, lerp, on} from './plan17';
import {SPEC} from '../../flatgeo/Rig';
import {whoOf16} from './costume16';
import {path} from '../moves';

// ---------- the room (scene 5 uses the same marks) ----------
export const ROOM = {
  TABLE: {x: -40, d: 250, w: 1580, k: 0.62}, TOP: -205, // the table is scaled to the cast (its top at 0.4 × Vik's height); right end x 640
  MX: 170, SCX: 340, LX: 690, MS: 0.1, // model tower, scale, the lamp (at the table's right end, where the deal is done)
  VIK: {x: 70, d: 330}, END: {x: 540, d: 330}, // Vik behind the table; one step right to its end for the palm
  // two tall dealers behind the table, two short ones in front of it (a vertical frame can't hold six in a row)
  DEAL: [{look: 'd4', x: -900, d: 170}, {look: 'd1', x: -690, d: 170}, {look: 'd2', x: -470, d: 350}, {look: 'd3', x: -240, d: 350}] as {look: string; x: number; d: number}[],
  YD: {x: 1000, d: 160}, // the young dealer, front right, past the table's end, facing Vik
  WIN: {x: -560, d: 690}, DOOR: {x: 1260, d: 690},
};
const {TABLE, TOP, MX, SCX, LX, MS} = ROOM;
const PALMX = 790; // Vik's open palm, just past the table's right end
const SCK = 0.55, PLAT = TOP - 290 * SCK; // the scale's platform (scale drawn at 0.7)
// ---------- timing (from the voice) ----------
const S0 = SC.s3;
const LEAN = T('told') + 0.1;
const CLOTH = T('secret') - 0.15;
const LIFT1 = T('tower', 2) - 0.1, PUT1 = T('coming') - 0.02, LIFT2 = PUT1 + 0.12, PUT2 = T('down') + 0.04;
const UPS = [T('highest') - 0.02, T('highest') + 0.2, T('bidder') - 0.04, T('bidder') + 0.18, T('bidder') + 0.36]; // d4 d1 d2 d3 yd
const LIP0 = T('not') - 0.08, LIPS = [LIP0 + 0.32, LIP0 + 0.5, LIP0 + 0.68, LIP0 + 0.86, LIP0 + 1.04];
const DOUBT0 = T('one') - 0.05, SEAL = T('smelled') + 0.05, ATVIK = T('trick') - 0.05;
const WALK0 = T('so', 1) - 0.1, SEGV: [number, number, number, number][] = [[WALK0, ROOM.END.x, 3, 0.22]];
const DOOR0 = T('so', 1) + 0.05, DOOR1 = T('clever') + 0.05;
const PALM0 = T('he', 2) - 0.25, RUB0 = T('asked') + 0.05; // he asked for a bribe
const LOOKS = [T('bribe') + 0.08, TE('bribe') + 0.3, T('and', 4) + 0.06]; // palm, letter, palm
const RELAX = T('relaxed') + 0.02, SMILE = RELAX + 0.25;
const CASH0 = T('who') - 0.1, CASH1 = CASH0 + 0.38, SLIDE0 = T('real') - 0.05, SLIDE1 = T('official') + 0.1, TAKE = SLIDE1 + 0.1, POCKET = T('crooked') + 0.1;
const TIPHAT = T('paid') - 0.15;

// ---------- the model tower and its pieces ----------
// the upper piece (decks + shaft) and the legs: on the model's plinth, carried by Vik's hand, then on the scale
const LEGH = 650 * MS;
const piece = (t: number, which: 'up' | 'legs'): {p: P; held: boolean} => {
  const [l0, p0] = which === 'up' ? [LIFT1, PUT1] : [LIFT2, PUT2];
  const home: P = [MX, TOP - 24 - (which === 'up' ? LEGH : 0)];
  const dest: P = which === 'up' ? [SCX + 40, PLAT - LEGH + 4] : [SCX - 44, PLAT];
  const k = sm(t, l0 + 0.08, p0);
  const arc = Math.sin(Math.PI * k) * 30; // a low carry, in front of his chest, never past his face
  const p: P = [lerp(home[0], dest[0], k), lerp(home[1], dest[1], k) - arc];
  return {p, held: t > l0 && t < p0 + 0.06};
};
const scaleV = (t: number) => {
  const a = t > PUT1 ? 0.36 * (1 + 0.25 * Math.exp(-6 * (t - PUT1)) * Math.cos(16 * (t - PUT1))) : 0;
  const b = t > PUT2 ? 0.64 * (1 - Math.exp(-5 * (t - PUT2)) * Math.cos(11 * (t - PUT2))) : 0;
  return Math.min(1.08, a + b);
};
// the bronze toy model, drawn solid: the base (four legs, the arch, the first deck) and the top (second deck to the tip)
const BR = '#9A6A3E', BRD = '#6E4628';
const ModelLegs: React.FC = () => {
  const w = 62, h = LEGH; // half-width at the foot, height to the first deck
  return <g><path d={`M ${-w} 0 Q ${-w * 0.6} ${-h * 0.5} ${-w * 0.5} ${-h} L ${w * 0.5} ${-h} Q ${w * 0.6} ${-h * 0.5} ${w} 0 L ${w * 0.62} 0 Q 0 ${-h * 0.75} ${-w * 0.62} 0 Z`} fill={BR} /><path d={rrectD(-w * 0.62, -h - 8, w * 1.24, 10, 2)} fill={BRD} /></g>;
};
const ModelTop: React.FC = () => {
  const b = 31, h = 260 * MS * 10 * 0.95; // from the first deck to the tip
  return <g><path d={`M ${-b} ${-LEGH} Q ${-b * 0.4} ${-LEGH - h * 0.45} -3 ${-LEGH - h} L 3 ${-LEGH - h} Q ${b * 0.4} ${-LEGH - h * 0.45} ${b} ${-LEGH} Z`} fill={BR} /><path d={rrectD(-b * 0.75, -LEGH - h * 0.42, b * 1.5, 8, 2)} fill={BRD} /><path d={rrectD(-6, -LEGH - h * 0.85, 12, 8, 2)} fill={BRD} /></g>;
};
const ModelPieces: React.FC<{t: number}> = ({t}) => {
  const up = piece(t, 'up'), lg = piece(t, 'legs');
  return (
    <>
      <path d={rrectD(MX - 60, TOP - 24, 120, 24, 4)} fill={C17P.woodDk} />
      <g transform={`translate(${lg.p[0]} ${lg.p[1]})`}><ModelLegs /></g>
      <g transform={`translate(${up.p[0]} ${up.p[1] + LEGH})`}><ModelTop /></g>
    </>
  );
};
// ---------- Vik: the presentation behind the table; walks to its end; the palm ----------
const vikX = (t: number) => stride(t, ROOM.VIK.x, SEGV, 30).x;
const vikD = (_t: number) => ROOM.VIK.d;
export const vik3 = (t: number, frame: number) => {
  const st0 = stride(t, ROOM.VIK.x, SEGV, 30), x = st0.x;
  const legs = plantStep(st0.legs, t, WALK0 + 3 * 0.22 + 0.05, 0.22, 30);
  const wp = walkPhase(t, SEGV);
  const lip = sm(t, LIP0, LIP0 + 0.18) * (1 - sm(t, T('anyone') + 0.25, T('anyone') + 0.5));
  const door = sm(t, DOOR0, DOOR0 + 0.2) * (1 - sm(t, DOOR1 - 0.1, DOOR1 + 0.15));
  const palmK = sm(t, PALM0, PALM0 + 0.25) * (1 - sm(t, POCKET, POCKET + 0.3));
  const proud = sm(t, PUT2, PUT2 + 0.3) * (1 - sm(t, T('highest') - 0.2, T('highest')));
  const al = alive(t, 6);
  const turn = act(t, [[S0 - 1, 0.1], [LIFT1 - 0.2, -0.15, 0.2], [PUT2 + 0.1, 0.15, 0.25], [DOOR0, 0.55, 0.18], [DOOR1 - 0.05, 0.3, 0.2]]);
  const pose: Pose = {
    turn, breathe: breath(t, 6), legL: legs.legL, legR: legs.legR, pelvis: [0, st0.dip],
    lean: 5 * wp.env + al.sway * 0.4 - 3 * proud + 4 * palmK + (t < LEAN + 0.3 ? 0 : 3) * (1 - sm(t, WALK0 - 0.2, WALK0)),
    spine: 8 * sm(t, LEAN, LEAN + 0.4) * (1 - sm(t, PUT2 + 0.1, PUT2 + 0.5)) + 5 * palmK,
    eyes: lip > 0.5 || palmK > 0.5 ? 'half' : 'open', mouth: proud > 0.3 || palmK > 0.4 ? 'smirk' : 'rest',
    look: door > 0.4 ? [0.9, -0.3] : palmK > 0.3 ? [0.9, 0.1] : t < LIFT1 ? [-0.6, 0.2] : [-0.3, 0.3],
    browL: {lift: 0.1 + 0.3 * door, tilt: -6}, browR: {lift: 0.3 + 0.2 * proud, tilt: -12},
    headNod: -6 * proud + 4 * palmK + al.nod + 3 * wp.env * Math.sin(Math.PI * wp.p * 2), headTurn: 0.3 * door, headTilt: al.tilt + 4 * palmK,
    shrug: 3 * proud, lid: blinks(frame, 6, S0),
  };
  const pz = body16('off', pose);
  const head = headAt('off', pz, x);
  const R = SPEC.vik.headR;
  // RIGHT arm: the cloth, the two pieces; then pockets the envelope. LEFT arm: finger to lips; the palm under the table
  const clothK = sm(t, CLOTH, CLOTH + 0.35);
  const clothTop: P = [MX + clothK * 520 * 0.85, TOP - 24 - 270 - Math.sin(Math.min(1, clothK) * Math.PI) * 160];
  const up = piece(t, 'up'), lg = piece(t, 'legs');
  const rest = (side: -1 | 1): P => [x + side * 46, -224 + st0.dip];
  const rub = Math.floor(frame / 3) % 2;
  const palmP: P = [PALMX, TOP + 25]; // just past the table's end, below its top, under the lamp: hidden from the room, clear to us
  const cashIn = t > TAKE && t < POCKET + 0.25;
  const pocketK = sm(t, POCKET - 0.1, POCKET + 0.25);
  pz.armR = seqArm('off', pz, 1, t, aim('off', pz, x, rest(1), 1, [0.4, 1], 'relaxed'), [
    [CLOTH - 0.2, CLOTH + 0.4, () => aim('off', pz, x, clothTop, 1, [0.6, 0.6], t < CLOTH + 0.3 ? 'grip' : 'open')],
    [LIFT1 - 0.12, PUT1 + 0.06, () => aim('off', pz, x, [up.p[0], up.p[1] - 120 * MS * 10 + 30], 1, [0.6, 0.5], 'pinch')],
    [LIFT2 - 0.02, PUT2 + 0.08, () => aim('off', pz, x, [lg.p[0], lg.p[1] - LEGH - 6], 1, [0.6, 0.5], 'grip')],
    [PUT2 + 0.08, T('highest') - 0.1, () => aim('off', pz, x, [SCX - 90, TOP - 110], 1, [0.6, 0.8], 'open', -60)], // presents it: "seven thousand tons"
    [PALM0, POCKET + 0.3, () => aim('off', pz, x, lp(palmP, chestAt('off', pz, x, 8), pocketK), 1, [0.6, 0.9], cashIn ? 'grip' : t > RUB0 && t < TAKE ? (rub ? 'pinch' : 'open') : 'open', 80)],
  ], 0.12);
  pz.armL = seqArm('off', pz, -1, t, aim('off', pz, x, rest(-1), -1, [-0.4, 1], 'relaxed'), [
    [LIP0, T('anyone') + 0.35, () => aim('off', pz, x, [head[0] - 4, head[1] + R * 0.48], -1, [-0.8, 0.4], 'point', 10)],
    [TIPHAT, 99, () => aim('off', pz, x, [head[0] - 20, head[1] - R - 30], -1, [-0.8, 0.2], 'grip')],
  ], 0.12);
  const xtra: Extra16 = {fb: 4 * Math.sin(t * 1.7) + 10 * wp.env, hel: 0.6 * sm(t, TIPHAT + 0.15, TIPHAT + 0.3)};
  return {x, d: vikD(t), pz, xtra, upR: upr('off', pz, x, 1), upL: upr('off', pz, x, -1), cashIn: cashIn && pocketK < 0.9, palm: palmP, head};
};
// ---------- the four dealers behind the table: lean in, gasp at the scale, hands up in turn, fingers to lips in turn ----------
const dealer3 = (i: number, t: number, frame: number) => {
  const q = ROOM.DEAL[i], look = q.look, x = q.x, front = q.d < 250, who = whoOf16(look), R = SPEC[who].headR;
  const lean = sm(t, LEAN + 0.1 * i, LEAN + 0.4 + 0.1 * i);
  const gasp = sm(t, PUT2 + 0.05 + 0.06 * i, PUT2 + 0.25 + 0.06 * i) * (1 - sm(t, UPS[i] - 0.25, UPS[i]));
  const up = sm(t, UPS[i] - 0.06, UPS[i] + 0.12) * (1 - sm(t, T('and', 3) - 0.1, T('and', 3) + 0.15));
  const lip = sm(t, LIPS[i] - 0.06, LIPS[i] + 0.14) * (1 - sm(t, T('one') + 0.2 + 0.1 * i, T('one') + 0.45 + 0.1 * i));
  const al = alive(t, 10 + i * 3);
  const towardVik = x < ROOM.VIK.x ? 1 : -1;
  const pose: Pose = {
    ...person16(look, t, frame, gasp > 0.4 ? 'gasp' : up > 0.4 ? 'smile' : 'idle', act(t, [[S0 - 1, 0.35 * towardVik], [UPS[i] - 0.3, 0.2 * towardVik, 0.2]])),
    lean: towardVik * (6 * lean) + al.sway * 0.4 - 3 * gasp, spine: towardVik * 6 * lean, shrug: 6 * gasp + 4 * up,
    headNod: -3 * gasp + al.nod, look: [towardVik * 0.8, 0.3 * (1 - up)], lid: blinks(frame, 10 + i, S0),
  };
  const pz = body16(look, pose);
  const head = headAt(look, pz, x);
  const restR: P = front ? [x + 44, SPEC[who].hipY + 20] : [x + 46, TOP - 6], restL: P = front ? [x - 44, SPEC[who].hipY + 20] : [x - 46, TOP - 6];
  pz.armR = seqArm(look, pz, 1, t, aim(look, pz, x, restR, 1, [0.4, 1], front ? 'relaxed' : 'open', front ? 0 : -60), [
    [UPS[i] - 0.06, T('and', 3) + 0.05, () => aim(look, pz, x, [x + 70, head[1] - R - 90], 1, [0.8, 0.2], 'open')],
  ], 0.1);
  pz.armL = seqArm(look, pz, -1, t, aim(look, pz, x, restL, -1, [-0.4, 1], front ? 'relaxed' : 'open', front ? 0 : 60), [
    [LIPS[i] - 0.06, T('one') + 0.35 + 0.1 * i, () => aim(look, pz, x, [head[0] + 2, head[1] + R * 0.5], -1, [-0.8, 0.4], 'point', -10)],
  ], 0.1);
  void lip;
  return {look, x, d: q.d, pz};
};
// ---------- the young dealer: doubt, the lamp, the seal, the palm; relief; the envelope ----------
const yd3 = (t: number, frame: number) => {
  const x = ROOM.YD.x, R = SPEC.vik.headR;
  const up = sm(t, UPS[4] - 0.06, UPS[4] + 0.12) * (1 - sm(t, T('and', 3) - 0.1, T('and', 3) + 0.15));
  const doubt = sm(t, DOUBT0, DOUBT0 + 0.3) * (1 - sm(t, RELAX - 0.05, RELAX + 0.2));
  const atLamp = sm(t, DOUBT0, DOUBT0 + 0.35) * (1 - sm(t, ATVIK + 0.4, ATVIK + 0.7));
  const relax = sm(t, RELAX, RELAX + 0.3), smile = sm(t, SMILE, SMILE + 0.25);
  const atVik = sm(t, ATVIK, ATVIK + 0.15);
  // where he looks: the lamp + seal; Vik; then palm, letter, palm
  const lk: P = t < ATVIK ? [-0.8, -0.5] : t < LOOKS[0] ? [0.9, -0.2] : t < LOOKS[1] ? [0.8, 0.8] : t < LOOKS[2] ? [-0.6, 0.4] : t < SMILE + 0.4 ? [0.8, 0.8] : [0.8, -0.1];
  const al = alive(t, 3);
  const pose: Pose = {
    ...person16('yd', t, frame, smile > 0.5 ? 'smile' : 'idle', act(t, [[S0 - 1, -0.3], [DOUBT0, -0.25, 0.2], [ATVIK, 0.35, 0.18]])),
    lean: -3 * atLamp + 2 * doubt + al.sway * 0.4 - 4 * relax + 3 * smile, spine: -4 * atLamp + 6 * sm(t, CASH0 + 0.3, SLIDE1) * (1 - sm(t, TAKE, TAKE + 0.3)),
    shrug: 7 * doubt - 10 * relax + 4 * up, headNod: 6 * (t > LOOKS[0] && t < SMILE ? 1 : 0) - 4 * atLamp + al.nod, headTilt: -5 * doubt + al.tilt,
    eyes: atLamp > 0.5 ? 'half' : 'open', mouth: smile > 0.4 ? 'smirk' : doubt > 0.4 ? 'frown' : 'rest', look: lk,
    browL: {lift: 0.1, tilt: 14 * doubt}, browR: {lift: 0.2 + 0.3 * atVik * doubt, tilt: 10 * doubt}, lid: blinks(frame, 3, S0),
  };
  const pz = body16('yd', pose);
  const head = headAt('yd', pz, x);
  // the letter: in his left hand all along; up to the lamp; down at his chest for the palm/letter/palm look
  const lampP: P = [LX + 120, TOP - 250], chestL: P = [x - 70, -300];
  const letterP = lp(lp(chestL, lampP, atLamp), [x - 30, -175], sm(t, SMILE, SMILE + 0.35));
  const drop = sm(t, SMILE, SMILE + 0.35); // the letter then hangs from his fingers, below the hand // relieved, he lets it drop to his side
  pz.armL = seqArm('yd', pz, -1, t, aim('yd', pz, x, letterP, -1, [-0.6, 0.8], 'grip'), [
    [DOUBT0, ATVIK + 0.6, () => aim('yd', pz, x, letterP, -1, [-0.6, 0.6], 'grip')],
    [UPS[4] - 0.06, T('and', 3) + 0.05, () => aim('yd', pz, x, [x - 60, head[1] - R - 90], -1, [-0.8, 0.2], 'grip')],
    [LIPS[4] - 0.06, T('one') - 0.1, () => aim('yd', pz, x, [head[0] - 2, head[1] + R * 0.5], -1, [-0.8, 0.4], 'grip')],
  ], 0.1);
  // the right hand: the envelope from his jacket, laid on the table corner, slid across into Vik's palm
  const ch = chestAt('yd', pz, x, 10);
  const tEnd = ROOM.TABLE.x + ROOM.TABLE.w / 2, tableP: P = [tEnd - 70, TOP - 14], edgeP: P = [tEnd + 30, TOP - 14];
  const env = t < CASH0 ? null : t < CASH1 ? lp([ch[0] + 4, ch[1]], [ch[0] + 40, ch[1] + 30], sm(t, CASH0, CASH1)) : t < SLIDE0 ? lp([ch[0] + 40, ch[1] + 30], tableP, sm(t, CASH1, SLIDE0)) : t < SLIDE1 ? lp(tableP, edgeP, sm(t, SLIDE0, SLIDE1)) : edgeP;
  pz.armR = seqArm('yd', pz, 1, t, aim('yd', pz, x, [x + 44, -232], 1, [0.4, 1], 'relaxed'), [
    [UPS[4] - 0.3, T('and', 3), () => aim('yd', pz, x, [x + 44, -232], 1, [0.4, 1], 'relaxed')],
    [CASH0 - 0.2, TAKE + 0.05, () => aim('yd', pz, x, env ? [env[0] + 60, env[1] - 4] : [ch[0], ch[1]], 1, [0.5, 0.8], 'grip')],
  ], 0.12);
  return {x, pz, drop, letter: letterP, up: upr('yd', pz, x, -1), env, envHeld: t > CASH0 && t < TAKE, head};
};

// ---------- camera ----------
const C_A = on(-330, -330, 280, 0.56, 0.9); // the four lean in, Vik whips the cloth off
const C_B = on(90, -380, 300, 0.5, 1.4); // the model, the scale, Vik
const C_C = on(-470, -330, 270, 0.56, 1.0); // the four: hands up in turn, fingers to lips in turn ...
const C_D = on(470, -330, 260, 0.56, 1.02); // ... the chain runs right to Vik and the young dealer
const C_E = on(900, -470, 170, 0.4, 1.6); // the young dealer at the lamp (letter, seal)
const C_F = on(760, -380, 230, 0.5, 1.32); // the two at the end of the table: the door, the palm, the envelope
const C_G = on(850, -360, 200, 0.5, 2.45); // tight: the palm, the letter, his face (Vik's face is out for these 2 s) // closer: palm / letter / face / envelope
export const camS3 = (t: number) => path(C_A, [
  [T('tower', 2) - 0.45, C_B, 0.55], [T('highest') - 0.4, C_C, 0.5], [T('not') + 0.15, C_D, 1.1], [DOUBT0 - 0.1, C_E, 0.45], [DOOR0 - 0.2, C_F, 0.45], [PALM0 + 0.1, C_G, 0.5], [SLIDE0 - 0.35, C_F, 0.5],
])(t);

// a plain function (not a component) so Z sees each Prop16's depth
export const roomSet = ({t, day = 0, shut = 1, blow = 0, door = 0, id, view}: {t: number; day?: number; shut?: number; blow?: number; door?: number; id: string; view?: React.ReactNode}) => (
  <>
    <Prop16 x={0} d={700} name={`wall-${id}`} lit={false}><RoomWall w={6000} h={2200} day={day} /></Prop16>
    <Prop16 x={ROOM.WIN.x} d={ROOM.WIN.d - 2} name={`win-${id}`} lit={false}><g transform="translate(0 -420)"><Window17 shut={shut} blow={blow} day={day} t={t} view={view} /></g></Prop16>
    <Prop16 x={ROOM.DOOR.x} d={ROOM.DOOR.d - 2} name={`door-${id}`} lit={false}><RoomDoor open={door} n={7} /></Prop16>
    {/* deco: two framed pictures, a coat stand with hats, a sideboard with a decanter, a rug */}
    <Prop16 x={0} d={696} name={`deco-${id}`} lit={false}>
      {[-1500, 330].map((x, i) => <g key={i} transform={`translate(${x} -1050)`}><path d={rrectD(-140, -180, 280, 220, 6)} fill={C17P.brassDk} /><path d={rrectD(-120, -160, 240, 180, 4)} fill={i ? '#5E7E8E' : '#8E7A5E'} /><path d={`M -120 20 L -30 -80 L 40 -10 L 120 -60 L 120 20 Z`} fill={i ? '#3E5E6E' : '#6E5A3E'} /></g>)}
      <g transform="translate(-1250 0)"><path d={rrectD(-220, -380, 440, 380, 8)} fill={C17P.woodDk} /><path d={rrectD(-230, -396, 460, 22, 6)} fill={C17P.wood} /><path d="M -40 -396 L -40 -470 Q -20 -520 0 -470 L 0 -396 Z" fill="#A8C4BA" opacity={0.8} /><path d={rrectD(60, -440, 40, 44, 6)} fill="#C8A84A" opacity={0.8} /></g>
    </Prop16>
    <Prop16 x={1350} d={520} name={`stand-${id}`}><path d={rrectD(-8, -760, 16, 760, 6)} fill={C17P.woodDk} /><path d={ellipseD(0, -4, 80, 12)} fill={C17P.woodDk} />{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 50} -720)`}><path d={`M ${-s * 50} 0 Q 0 -10 0 20`} stroke={C17P.woodDk} strokeWidth={8} fill="none" /><path d={`M -40 30 Q 0 -30 40 30 Z`} fill={s > 0 ? '#2A2A30' : '#5E5A66'} /></g>)}</Prop16>
    <Prop16 x={0} d={420} name={`rug-${id}`} lit={false}><path d={ellipseD(0, 0, 1500, 90)} fill={day > 0 ? '#8E4E3E' : '#5E2E2A'} opacity={0.75} /><path d={ellipseD(0, 0, 1350, 70)} fill="none" stroke={C17P.brassDk} strokeWidth={10} opacity={0.6} /></Prop16>
  </>
);
export const Table3: React.FC<{lamp?: number; glowId: string; children?: React.ReactNode}> = ({lamp = 1, glowId, children}) => (
  <>
    {lamp > 0 ? <g transform={`translate(${LX} ${TOP - 150})`}><LampGlow id={glowId} r={1100} o={0.42 * lamp} /></g> : null}
    <g transform={`translate(${TABLE.x} 0) scale(1 ${TABLE.k})`}><HotelTable w={TABLE.w} /></g>
    <g transform={`translate(${LX} ${TOP}) scale(0.8)`}><TableLamp on={lamp} /></g>
    {children}
  </>
);

export const scene3 = (t: number, frame: number): R17 => {
  const v = vik3(t, frame), y = yd3(t, frame), ds = [0, 1, 2, 3].map((i) => dealer3(i, t, frame));
  const cam = camS3(t);
  const clothK = sm(t, CLOTH, CLOTH + 0.35);
  const shut = 0.35 + 0.65 * sm(t, S0, S0 + 0.5);
  const body = (
    <Z>
      {roomSet({t, shut, id: 'r3'})}
      {ds.map((q) => <Cast16 key={q.look} look={q.look} x={q.x} d={q.d} name={q.look} pose={q.pz} ready />)}
      <Cast16 look="off" x={v.x} d={v.d} name="vik" pose={v.pz} xtra={v.xtra} ready holdL={v.cashIn ? <Held up={v.upL} skin={skinOf('off')} dx={0} dy={-6}><CashEnvelope w={150} /></Held> : undefined} />
      <Prop16 x={0} d={TABLE.d} name="table" lit={false}>
        <Table3 glowId="glow3">
          <g transform={`translate(${SCX} ${TOP}) scale(${SCK})`}><Scale17 v={scaleV(t)} /></g>
          <ModelPieces t={t} />
          {clothK < 1 ? <g transform={`translate(${MX} ${TOP - 24})`}><Cloth off={clothK} h={330} /></g> : null}
          {y.env && !y.envHeld && t < TAKE ? <g transform={`translate(${y.env[0]} ${y.env[1]})`}><CashEnvelope w={150} /></g> : null}
        </Table3>
      </Prop16>
      {t > PALM0 && t < TAKE + 0.3 ? <Prop16 x={PALMX + 20} d={ROOM.VIK.d - 1} y={TOP + 10} name="palmglow" lit={false}><LampGlow id="pg3" r={150} o={0.55 * sm(t, PALM0, PALM0 + 0.3) * (1 - sm(t, TAKE, TAKE + 0.3))} /></Prop16> : null}
      <Cast16 look="yd" x={y.x} d={ROOM.YD.d} name="yd" pose={y.pz} ready
        holdL={<Held up={y.up} skin={skinOf('yd')} dx={-6} dy={-60 + 130 * y.drop}><GovLetter w={110} /></Held>}
        holdR={y.envHeld ? <Held up={0} skin={skinOf('yd')} dx={20} dy={0}><CashEnvelope w={150} /></Held> : undefined} />
    </Z>
  );
  const zin = t < S0 + 0.28 ? {k: 0.75 * (1 - sm(t, S0, S0 + 0.28)), at: [560, 1000] as P} : undefined; // opens out of the door scene 2 pushed into
  return {world: 'room', light: 'room', cam, body, far: false, rays: false, zoom: zin, close: t > DOUBT0 - 0.1};
};
export const _s17c = {circleD, clamp01, TE, piece};
