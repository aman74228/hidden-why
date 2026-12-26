// Short #16 scene 4 (SC.s4 – SC.s5): the café street. THE EXPLANATION. Rebuilt to the gate review (Dec 26):
//  "Nobody would take it"   Vik stops at each door, faces the owner, offers the note; the owner looks at it, shakes his head
//  "Until an old cook…"     Gus reads the note, sees the worn cuffs, takes a chair down off the table; Vik sits by "gave
//                           him"; the steaming bowl lands on "dinner"; one proud spoonful; the note changes hands on "one note"
//  "stuck it in his window" Gus stands BESIDE the glass: presses the note, pushes the pin with his thumb, stands the card
//                           up on the window ledge and sets it straight; his face stays clear
//  "By Friday"              wide on the window (60 % of the width): day, dusk, day in the sky and the glass; the first
//                           passer-by points at the note; the queue runs from the door down towards us and bends round the
//                           corner; customers drop coins from their hands into the till
//  "the next café"          the first owner at his own door, arms folded, looks at the queue, hurries over with a chair;
//                           Vik sits, pays with a note, it goes up in that window; pan on: the second owner presses one to his glass
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, ellipseD, rrectD} from '../../flatgeo/style';
import {path} from '../moves';
import {hash, kick, pendulum} from '../physics';
import {CAFE, CafeBack, CafeCounter, CafeFront, CafeGlass, CafeTable, Card16, Chair, ChairAt, C16, Note, ShopDoor16, Spoon16, StreetLamp} from '../props16';
import {Extra16, Look16} from './costume16';
import {stride} from './Story14';
import {Cast16, Light16, Prop16, Z, body16, breath, person16, sm} from './kit16';
import {Held, SKIN16, act, aim, alive, blinks, handAt, lp, reproj, seqArm, sitLegs, skinOf, upr, walkPhase} from './h16';
import {T, WORDS, clamp01, duo, lerp, on} from './plan16';
// a word of this scene, by its time in the scene (the scene starts 0.22 s before "Nobody"); start (Tn) or end (TEn)
const S4 = T('nobody') - 0.22;
const near = (w: string, rel: number) => {
  const nm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  let best = WORDS[0], bd = 1e9;
  for (const q of WORDS) if (nm(q.word) === w && Math.abs(q.start - S4 - rel) < bd) { bd = Math.abs(q.start - S4 - rel); best = q; }
  return best;
};
const Tn = (w: string, rel: number) => near(w, rel).start;
const TEn = (w: string, rel: number) => near(w, rel).end;
import {R16} from './s16a';

const GD = 320; // Gus's café front (the glass is in this plane)
const GLASS = GD - 1;
const INT = {back: 600, gus: 385, counter: 440, table: 400, table2: 430, vik: 392, diner: 412};
const NOTE: P = [250, -215]; // on the glass, right of Gus's pinning spot
const CARD: P = [250, -144]; // standing on the window ledge under the note
const LEDGE_Y = -110;
const TILL_X = 440, COUNTER_X = 440;
const TABLE_V = 0, TABLE2 = -210;
const CH_X = -100; // Vik's chair, set down behind the left of his table (he eats facing us, the bowl in front of him)
const VIK_SEAT = CH_X - 5;
const D_SEAT = INT.table + 12;
const DOOR_X = (CAFE.door.x0 + CAFE.door.x1) / 2;
const N = Tn('nobody', 0.22);
const SHOPS = [{x: -1290, look: 'baker' as Look16, c: 2, at: N + 0.05}, {x: -970, look: 'chin' as Look16, c: 1, at: Tn('would', 0.62) + 0.02}, {x: -650, look: 'banker' as Look16, c: 3, at: Tn('it', 1.02) - 0.02}];
const RIVALS = [{x: 1250, look: 'own1' as Look16, c: 2}, {x: 2400, look: 'own2' as Look16, c: 3}];
const D_ST = 150; // the street, in front of the fronts
const HILL0 = -1150, SLOPE = 0.2;
export const g4 = (x: number) => (x < HILL0 ? (x - HILL0) * SLOPE : 0); // ground height (up +)
// the days (time-lapse): day, dusk, day
const DAY0 = Tn('by', 8.04) - 0.05, PH = 0.6;
const phaseAt = (t: number) => (t < DAY0 ? -1 : t < DAY0 + PH ? 0 : t < DAY0 + 2 * PH ? 1 : 2);
const NEXT0 = Tn('so', 10.56);
const lightAt = (t: number): Light16 => (t < DAY0 - 0.15 ? 'evening' : phaseAt(t) === 1 ? 'dusk' : 'clear');

// ---------- Vik ----------
const V_IN = TEn('it', 1.02) + 0.3; // through Gus's door
const DOOR_SEGS: [number, number, number, number][] = [[SHOPS[0].at + 0.07, SHOPS[1].x + 210, 2, 0.11], [SHOPS[1].at + 0.07, SHOPS[2].x + 210, 2, 0.11]];
const vikWalk = (t: number) => stride(t, SHOPS[0].x + 210, DOOR_SEGS, 24);
const IN_SEG: [number, number, number, number] = [V_IN + 0.1, -250, 3, 0.15];
const CH0 = Tn('gus', 2.96) - 0.12; // Gus lifts the chair off the table
const SIT_STEP: [number, number, number, number] = [CH0 + 0.56, VIK_SEAT, 1, 0.16];
const SIT0 = CH0 + 0.62, SIT1 = CH0 + 0.86;
const vikIn = (t: number) => stride(t, DOOR_X, [IN_SEG, SIT_STEP], 24);
// out on the street after Friday, to the next café
const OUT_SEG: [number, number, number, number] = [NEXT0 - 0.15, 600, 3, 0.17];
const R0_SIT0 = Tn('took', 11.49) - 0.06, R0_SIT1 = Tn('took', 11.49) + 0.2;
const vikOut = (t: number) => stride(t, 90, [OUT_SEG, [R0_SIT0 - 0.18, 690, 1, 0.16]], 24);

export const vik4 = (t: number, frame: number) => {
  const inside = t > V_IN + 0.08 && t < NEXT0 - 0.15, out = t >= NEXT0 - 0.15;
  const st = out ? vikOut(t) : inside ? vikIn(t) : vikWalk(t);
  const x = st.x, d = out ? D_ST + 10 : inside ? lerp(INT.vik, D_SEAT, sm(t, SIT_STEP[0], SIT_STEP[0] + 0.16)) : D_ST;
  const al = alive(t, 6);
  // at each door: a small stop, he turns to the owner and leans in with the note held out
  const stops = SHOPS.map((s) => sm(t, s.at - 0.16, s.at - 0.07) * (1 - sm(t, s.at + 0.05, s.at + 0.13)));
  const doorK = Math.max(...stops);
  const seat = out ? sm(t, R0_SIT0, R0_SIT1) : inside ? sm(t, SIT0, SIT1) : 0;
  const spoon = sm(t, Tn('dinner', 3.84) + 0.08, Tn('dinner', 3.84) + 0.3) * (1 - sm(t, Tn('one', 4.32) - 0.02, Tn('one', 4.32) + 0.2));
  const toMouth = sm(t, Tn('for', 4.16) - 0.12, Tn('for', 4.16) + 0.04) * (1 - sm(t, Tn('one', 4.32) - 0.1, Tn('one', 4.32) + 0.1));
  const proud = sm(t, Tn('for', 4.16) + 0.02, Tn('for', 4.16) + 0.16) * (1 - sm(t, Tn('note', 4.56) + 0.2, Tn('note', 4.56) + 0.5)) + (inside && t > DAY0 ? 0.6 : 0);
  const chin = sm(t, Tn('cook', 2.45) - 0.05, Tn('cook', 2.45) + 0.12) * (1 - sm(t, Tn('named', 2.64) + 0.1, Tn('named', 2.64) + 0.3)); // Gus looks at his face
  const wp = walkPhase(t, out ? [OUT_SEG] : inside ? [IN_SEG, SIT_STEP] : DOOR_SEGS);
  const turn = out
    ? act(t, [[0, 0.55], [R0_SIT0 - 0.2, -0.2, 0.15], [R0_SIT0 + 0.05, 0.55, 0.25]])
    : inside
      ? act(t, [[0, 0.55], [IN_SEG[0] + 0.45, 0.45, 0.2], [SIT_STEP[0] - 0.05, 0.1, 0.12], [SIT0 + 0.05, 0.3, 0.25]])
      : act(t, [[0, -0.35], [SHOPS[0].at + 0.06, 0.55, 0.08], [SHOPS[1].at - 0.16, -0.35, 0.09], [SHOPS[1].at + 0.06, 0.55, 0.08], [SHOPS[2].at - 0.16, -0.35, 0.09], [SHOPS[2].at + 0.07, 0.55, 0.1]]);
  const sit = sitLegs('emp', seat, 1, 112, 6);
  const pose: Pose = {
    turn, breathe: breath(t, 6), lid: blinks(frame, 6),
    ...(seat > 0.01 ? {pelvis: [sit.pelvis[0], sit.pelvis[1] + st.dip * (1 - seat)] as P, legL: sit.legL, legR: sit.legR} : {pelvis: [0, st.dip] as P, legL: st.legs.legL, legR: st.legs.legR}),
    lean: (st.moving ? 4 : 0) - 7 * doorK + al.sway * 0.25 + (seat > 0.01 ? sit.spine * 0.4 : 0),
    spine: 6 * doorK * 0 + (seat > 0.01 ? sit.spine : 0), headNod: -4 * doorK - 9 * proud - 7 * chin + 6 * spoon * (1 - toMouth) + al.nod * 0.5, headTilt: al.tilt * 0.5,
    eyes: proud > 0.4 || chin > 0.4 ? 'half' : 'open', mouth: toMouth > 0.6 ? 'rest' : proud > 0.4 ? 'smirk' : 'rest',
    look: inside ? (t < SIT0 ? [0.7, -0.05] : [0.5, 0.3]) : doorK > 0.4 ? [-0.7, 0] : [0.8, 0],
    browL: {lift: 0.2 + 0.2 * proud, tilt: -4}, browR: {lift: 0.3 + 0.2 * proud, tilt: -8},
  };
  const pz = body16('emp', pose);
  // the right hand keeps the note: offered at each door (near hand, he faces the owner), held out to Gus over the table,
  // resting on his knee while he eats, handed over on "one note"
  const offerDoor: P = [x - 118, -340 + st.dip];
  const carry: P = [x + 46, -246 + st.dip];
  const toGus: P = [x + 190, -276];
  const knee: P = [x + 84, pz.pelvis![1] - 132];
  const give: P = [-72, -210];
  const noteAt = (): P => {
    if (out) {
      const k = sm(t, Tn('his', 11.65) - 0.04, Tn('money', 11.97) + 0.04);
      return lp([x + 80, -168], [x + 140, -230], k);
    }
    if (!inside) return lp(carry, offerDoor, doorK);
    const a = lp(carry, toGus, sm(t, Tn('old', 2.09) - 0.25, Tn('old', 2.09) - 0.02) * (1 - sm(t, CH0 + 0.1, CH0 + 0.36)));
    const b = lp(a, knee, sm(t, SIT0 - 0.1, SIT1));
    return lp(b, give, sm(t, Tn('one', 4.32) - 0.05, Tn('note', 4.56) - 0.02));
  };
  const nt = noteAt();
  pz.armR = aim('emp', pz, x, nt, 1, [0.4, 1], 'pinch');
  // the left hand: swings on the walk; with the spoon from the bowl to his mouth and back
  const bowl: P = [TABLE_V - 30, -236];
  const mouth: P = [x + 34, pz.pelvis![1] - 400];
  const swingL: P = [x - 44 + 30 * wp.swing, -232 + st.dip];
  const lap: P = [x + 50, pz.pelvis![1] - 142];
  const lt = lp(lp(seat > 0.5 ? lap : swingL, bowl, spoon), mouth, toMouth);
  pz.armL = aim('emp', pz, x, lt, -1, [-0.3, 1], spoon > 0.3 ? 'pinch' : 'relaxed');
  const fb = 6 * wp.swing + 3 * Math.sin(t * 2) + 14 * pendulum(t - SIT0 - 0.15, {amp: 1, w: 9, damp: 3});
  const ep = pendulum(t - SHOPS[1].at, {amp: 14, w: 8, damp: 1.4}) + 4 * Math.sin(t * 5);
  const holdsNote = out ? t < Tn('money', 11.97) + 0.06 : t < Tn('note', 4.56) + 0.05;
  return {x, d, pz, xtra: {fb, ep} as Extra16, holdsNote, up: upr('emp', pz, x, 1), spoon: spoon > 0.3, upL: upr('emp', pz, x, -1), inside, out, st, seat};
};

// ---------- Gus ----------
const GUS_READ = 150, GUS_CHAIR = -85, GUS_BACK = 100, GUS_PIN = 80;
const G_SEGS: [number, number, number, number][] = [
  [Tn('until', 1.56) - 0.05, GUS_READ, 3, 0.18],
  [CH0 + 0.06, GUS_CHAIR, 2, 0.16],
  [CH0 + 0.46, GUS_BACK, 2, 0.15],
  [Tn('for', 4.16) + 0.06, 128, 1, 0.16],
  [Tn('note', 4.56) + 0.12, GUS_PIN, 2, 0.16],
];
export const gus4 = (t: number, frame: number, cam: ReturnType<typeof cam4>) => {
  const st = stride(t, 330, G_SEGS, 20);
  const gx = st.x;
  const al = alive(t, 7);
  const read = sm(t, Tn('old', 2.09) - 0.05, Tn('old', 2.09) + 0.1) * (1 - sm(t, Tn('cook', 2.45), Tn('cook', 2.45) + 0.1));
  const face = sm(t, Tn('cook', 2.45), Tn('cook', 2.45) + 0.1) * (1 - sm(t, Tn('named', 2.64), Tn('named', 2.64) + 0.1));
  const cuff = sm(t, Tn('named', 2.64), Tn('named', 2.64) + 0.1) * (1 - sm(t, CH0 - 0.04, CH0 + 0.08));
  const pinT = Tn('stuck', 5.28), press = sm(t, pinT - 0.04, pinT + 0.16), thumb = sm(t, Tn('in', 5.6) - 0.06, Tn('in', 5.6) + 0.08) * (1 - sm(t, Tn('window', 6.0), Tn('window', 6.0) + 0.12));
  const cardGet = sm(t, Tn('window', 6.0) + 0.08, Tn('window', 6.0) + 0.26), cardPut = sm(t, Tn('the', 6.56) - 0.12, Tn('the', 6.56) + 0.12);
  const straighten = sm(t, Tn('eats', 7.2) - 0.12, Tn('eats', 7.2) + 0.04) * (1 - sm(t, Tn('here', 7.48) - 0.04, Tn('here', 7.48) + 0.16));
  const proud = sm(t, Tn('here', 7.48), Tn('here', 7.48) + 0.2);
  const turn = act(t, [[0, 0.5], [Tn('until', 1.56) - 0.15, -0.55, 0.2], [CH0 + 0.4, -0.65, 0.12], [CH0 + 0.5, -0.5, 0.2], [Tn('note', 4.56) + 0.1, 0.62, 0.28], [Tn('here', 7.48) + 0.05, 0.25, 0.3]]);
  const pose: Pose = {
    ...person16('gus', t, frame, 'smile', turn),
    pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR,
    lean: -5 * read - 3 * cuff + (st.moving ? -3 : 0) + 3 * press * 0 + al.sway * 0.3, spine: -4 * sm(t, CH0 - 0.05, CH0 + 0.08) * (1 - sm(t, CH0 + 0.12, CH0 + 0.3)),
    headNod: -10 * read - 6 * face + 14 * cuff - 4 * proud + al.nod, headTilt: 4 * cuff + al.tilt,
    look: read > 0.3 ? [-0.6, -0.5] : face > 0.3 ? [-0.5, -0.8] : cuff > 0.3 ? [-0.6, 0.4] : t > Tn('note', 4.56) + 0.2 ? [0.7, -0.1] : [-0.4, 0],
    browL: cuff > 0.3 ? {lift: 0.2, tilt: 12} : undefined, browR: cuff > 0.3 ? {lift: 0.2, tilt: 12} : undefined,
    mouth: cuff > 0.3 ? 'rest' : 'smirk', eyes: proud > 0.5 ? 'half' : 'open', lid: blinks(frame, 7),
  };
  const pz = body16('gus', pose);
  // the chair: upside down on Vik's table (seat on the cloth, back hanging off the right edge), lifted by its back, turned
  // over as he carries it, set down on its four legs left of the table
  const G0: P = [TABLE_V + 136, -122], G1: P = [CH_X - 40, -200];
  const lift = sm(t, CH0 - 0.04, CH0 + 0.12), carry = sm(t, CH0 + 0.06, CH0 + 0.4), down = sm(t, CH0 + 0.36, CH0 + 0.46);
  const chairG: P = t < CH0 - 0.04 ? G0 : [lerp(G0[0], G1[0], carry), lerp(G0[1], G1[1], carry) - 90 * lift * (1 - down) + 30 * Math.sin(Math.PI * carry) * 0];
  const chairA = lerp(180, 360, sm(t, CH0 + 0.1, CH0 + 0.42));
  const onChair = t > CH0 - 0.06 && t < CH0 + 0.5;
  // the bowl: in his left hand from the counter until it lands on the table on "dinner"
  const bowlHand: P = [gx - 40, -150 + st.dip];
  const bowlTable: P = [TABLE_V - 30, -230];
  const land = sm(t, Tn('dinner', 3.84) - 0.2, Tn('dinner', 3.84) - 0.02);
  const bowlP = lp(bowlHand, bowlTable, land);
  const onBowl = t < Tn('dinner', 3.84) - 0.02;
  // right hand: chair, then the note (from Vik's hand on "one note"), presses it to the glass, thumbs the pin, takes the
  // card from his apron pocket, stands it on the ledge, sets it straight
  const pinAt = reproj(cam, [NOTE[0] - 64, NOTE[1] + 4], GLASS, INT.gus);
  const pinHead = reproj(cam, [NOTE[0] - 60, NOTE[1] - 4], GLASS, INT.gus);
  const cardEdge = reproj(cam, [CARD[0] - 72, CARD[1] + 6], GLASS, INT.gus);
  const cardTop = reproj(cam, [CARD[0] - 66, CARD[1] - 26], GLASS, INT.gus);
  const pocket: P = [gx + 22, -96 + st.dip];
  const rest: P = [gx + 32, -84 + st.dip];
  const takeNote: P = [14, -196];
  const carryNote: P = [gx + 52, -160 + st.dip];
  let rt: P = rest;
  rt = lp(rt, chairG, sm(t, CH0 - 0.2, CH0 - 0.04) * (1 - sm(t, CH0 + 0.46, CH0 + 0.6)));
  rt = lp(rt, takeNote, sm(t, Tn('one', 4.32) + 0.02, Tn('note', 4.56) - 0.02));
  rt = lp(rt, carryNote, sm(t, Tn('note', 4.56) + 0.08, Tn('note', 4.56) + 0.3));
  rt = lp(rt, [pinAt[0] - 18, pinAt[1] + 10], sm(t, pinT - 0.2, pinT - 0.04)); // anticipation: the hand comes back a touch
  rt = lp(rt, pinAt, press);
  rt = lp(rt, pinHead, thumb);
  rt = lp(rt, pocket, cardGet * (1 - cardPut));
  rt = lp(rt, cardEdge, cardPut);
  rt = lp(rt, cardTop, straighten);
  rt = lp(rt, rest, sm(t, Tn('here', 7.48) - 0.02, Tn('here', 7.48) + 0.25));
  const rHand = thumb > 0.4 ? 'fist' : t > pinT - 0.04 && t < Tn('window', 6.0) ? 'open' : 'fist';
  pz.armR = aim('gus', pz, gx, rt, 1, [0.5, 0.9], t > Tn('one', 4.32) && t < Tn('window', 6.0) + 0.08 ? 'pinch' : 'grip');
  pz.armR.hand = rHand as 'open' | 'fist';
  // left hand: the bowl, then idle at his side
  const lt = onBowl ? bowlP : lp(bowlTable, [gx - 30, -84 + st.dip], sm(t, Tn('dinner', 3.84), Tn('dinner', 3.84) + 0.25));
  pz.armL = aim('gus', pz, gx, lt, -1, [-0.3, 1], onBowl ? 'grip' : 'relaxed');
  const noteInHand = t >= Tn('note', 4.56) + 0.05 && t < pinT + 0.14;
  const pinned = t >= pinT + 0.14;
  const pinIn = t >= Tn('in', 5.6) + 0.04;
  const cardInHand = t >= Tn('window', 6.0) + 0.22 && t < Tn('the', 6.56) + 0.1;
  const carded = t >= Tn('the', 6.56) + 0.1;
  // the card lands a little crooked on the ledge; his fingertip sets it straight on "eats" (overshoot, settle)
  const cardTilt = carded ? 9 * (1 - sm(t, Tn('eats', 7.2) - 0.06, Tn('eats', 7.2) + 0.08)) - 3 * kick(t - Tn('eats', 7.2) - 0.08, {rise: 0.05, damp: 7, w: 12}) : 0;
  return {x: gx, pz, onBowl, bowlP, onChair, chairG, chairA, chairDown: t >= CH0 + 0.5, noteInHand, pinned, pinIn, cardInHand, carded, cardTilt, up: upr('gus', pz, gx, 1)};
};

// ---------- the crowd ----------
// the queue: from the door, down towards us (nearer = lower and larger), weaving left and right so no face is covered,
// then it bends left round the corner building in the foreground
const QUEUE: {look: Look16; x: number; d: number; act: 'step' | 'lean' | 'chat' | 'watch' | 'look'; s: number}[] = [
  {look: 'lady', x: -472, d: 205, act: 'look', s: 0},
  {look: 'banker', x: -560, d: 130, act: 'chat', s: 1},
  {look: 'gran', x: -370, d: 60, act: 'chat', s: 2},
  {look: 'dock', x: -450, d: -20, act: 'lean', s: 3},
  {look: 'chin', x: -510, d: -95, act: 'watch', s: 4},
  {look: 'road', x: -340, d: -165, act: 'step', s: 5},
  {look: 'pr1', x: -460, d: -235, act: 'look', s: 6},
  {look: 'baker', x: -600, d: -275, act: 'step', s: 7},
];
const DINERS: {look: Look16; x: number; d: number; turn: number; ph: number}[] = [
  {look: 'ed', x: TABLE2 - 70, d: INT.table2 + 16, turn: 0.45, ph: 0},
  {look: 'lady', x: TABLE2 + 75, d: INT.table2 + 16, turn: -0.45, ph: 1},
];
const PAYERS: {look: Look16; at: number}[] = [{look: 'banker', at: DAY0 + 2 * PH + 0.02}, {look: 'dock', at: DAY0 + 2 * PH + 0.42}];

// ---------- camera ----------
const CDOORS = (x: number) => duo(x - 300, x + 300, {maxH: 600, d: D_ST, feet: 0.8});
const CGUS = on(-40, -250, INT.vik, 0.52, 2.0, 35, 1100); // inside: Vik (standing, then seated) and Gus over the table
const CNOTE = on(200, -175, INT.gus, 0.64, 2.4, 35, 1100); // beside the glass: Gus, the note, the card
const CFRI = on(85, -380, GLASS, 0.4, 0.84, 20, 900, 0.6); // the window at 60 % of the width, the queue coming towards us
const CNEXT = on(860, -300, D_ST, 0.52, 1.62, 35, 300);
const CNEXT2 = on(2160, -300, D_ST, 0.52, 1.62, 35, 300);
export const cam4 = (t: number) => path(CDOORS(SHOPS[0].x + 110), [
  [SHOPS[0].at + 0.02, CDOORS(SHOPS[2].x + 150), 0.85], [Tn('until', 1.56) - 0.05, CGUS, 0.6], [Tn('note', 4.56) + 0.25, CNOTE, 0.5], [Tn('by', 8.04) - 0.35, CFRI, 0.35], [NEXT0 - 0.05, CNEXT, 0.45], [Tn('and', 12.32) + 0.1, CNEXT2, 0.42],
])(t);

const seated = (look: Look16, t: number, frame: number, turn: number, ph: number, extra: Pose = {}): Pose => {
  const sit = sitLegs(look, 1, turn > 0 ? 1 : -1, 112, 4);
  const talk = Math.floor((frame + ph * 7) / 5) % 2;
  return {...person16(look, t, frame, ph % 2 ? 'laugh' : 'smile', turn), pelvis: sit.pelvis, legL: sit.legL, legR: sit.legR, spine: sit.spine, headNod: 3 * Math.sin(t * 4 + ph), mouth: (t * 3 + ph) % 2 < 1 ? (talk ? 'AI' : 'E') : 'smirk', ...extra};
};

export const scene4 = (t: number, frame: number): R16 => {
  const cam = cam4(t);
  const v = vik4(t, frame), g = gus4(t, frame, cam);
  const ph = phaseAt(t);
  const light = lightAt(t);
  const dayK = light === 'clear' ? 1 : 0, warm = light === 'clear' ? 0.2 : 1;
  const lampOn = light === 'clear' ? 0 : 1;
  const nDiners = ph < 0 ? 0 : ph === 0 ? 1 : 2;
  const coinsIn = PAYERS.filter((p) => t > p.at + 0.32).length + (ph >= 1 ? 4 : 0) + (ph >= 2 ? 8 : 0);
  const drawer = Math.max(...PAYERS.map((p) => sm(t, p.at - 0.1, p.at + 0.05) * (1 - sm(t, p.at + 0.4, p.at + 0.55))));
  const fullCafe = ph >= 0;
  const set = (
    <>
      <Prop16 x={0} d={2200} name="hill-houses" haze={0.3}>{[-3400, -2600, -1800, -1000, -200, 600, 1400, 2200, 3000].map((x, i) => <g key={x} transform={`translate(${x} ${-(x < HILL0 ? (x - HILL0) * SLOPE * 0.4 : 0) - 200 - (i % 3) * 60})`}><path d={rrectD(-330, -500, 660, 500, 4)} fill={[C16.pink, C16.mint, C16.butter, C16.white][i % 4]} opacity={0.75} /><path d={rrectD(-200, -420, 120, 160, 4)} fill={lampOn ? C16.glassWarm : '#BFD8E6'} opacity={0.8} /><path d={rrectD(60, -420, 120, 160, 4)} fill={lampOn && i % 2 ? C16.glassWarm : lampOn ? C16.glassNight : '#BFD8E6'} opacity={0.8} /></g>)}</Prop16>
      {[0, ...RIVALS.map((r) => r.x)].map((cx, i) => <Prop16 key={cx} x={cx} d={INT.back} name={`int-${i}`}><CafeBack lit={lampOn || i === 0 ? 1 : 0.6} /></Prop16>)}
      <Prop16 x={COUNTER_X} d={INT.counter} name="counter"><CafeCounter coins={coinsIn} open={0.15 + 0.6 * drawer} /></Prop16>
      {SHOPS.map((s, i) => <Prop16 key={i} x={s.x} y={-g4(s.x)} d={GD - 10} name={`shop-${i}`}><ShopDoor16 c={s.c} w={320} open={sm(t, s.at - 0.3, s.at - 0.18) * (1 - sm(t, s.at + 0.32, s.at + 0.5))} /></Prop16>)}
      <Prop16 x={-2000} y={-g4(-2000)} d={GD - 10} name="shop-end"><ShopDoor16 c={0} w={1100} /></Prop16>
      <Prop16 x={0} d={GD} name="gus-front"><CafeFront c={1} door={sm(t, V_IN - 0.2, V_IN) * (1 - sm(t, V_IN + 0.4, V_IN + 0.65)) + (ph === 2 ? 0.8 * sm(t, DAY0 + 2 * PH, DAY0 + 2 * PH + 0.15) : 0)} awn="#2E6E5E" /></Prop16>
      {RIVALS.map((r, i) => <Prop16 key={r.x} x={r.x} d={GD} name={`rival-${i}`}><CafeFront c={r.c} awn={i ? '#6E3A5E' : '#7E5A2E'} /></Prop16>)}
      <Prop16 x={0} d={GD - 30} name="lamps">{[640, 1830, 2980].map((x) => <g key={x} transform={`translate(${x} 0)`}><StreetLamp t={t} on={lampOn} /></g>)}</Prop16>
      <Prop16 x={0} d={D_ST - 60} name="street" lit={false}><path d={`M -4400 ${-g4(-4400) + 6} L ${HILL0} 6 L 5200 6 L 5200 1600 L -4400 1600 Z`} fill={light === 'clear' ? '#8A8A96' : light === 'dusk' ? '#6E5E76' : '#5A5E7A'} /><path d={`M -4400 ${-g4(-4400)} L ${HILL0} 0 L 5200 0`} stroke={light === 'clear' ? '#A6A6B0' : '#7A7E9A'} strokeWidth={14} fill="none" /></Prop16>
    </>
  );
  const body = (
    <Z>
      {set}
      {/* inside Gus's café: the window ledge, two tables (chairs up on them while it is empty), the diners once it fills */}
      <Prop16 x={0} d={GLASS + 4} name="ledge"><path d={rrectD(CAFE.win.x0, LEDGE_Y, CAFE.win.x1 - CAFE.win.x0, 14, 2)} fill={C16.woodDk} /><path d={rrectD(CAFE.win.x0, LEDGE_Y + 14, CAFE.win.x1 - CAFE.win.x0, -LEDGE_Y - 14, 0)} fill={C16.wood} /></Prop16>
      <Prop16 x={TABLE_V} d={INT.table} name="table-v"><CafeTable up={t < CH0 - 0.06 ? 1 : 0} bowl={t >= Tn('dinner', 3.84) - 0.02} candle={1} t={t} steam={1} /></Prop16>
      <Prop16 x={TABLE2} d={INT.table2} name="table-2"><CafeTable up={fullCafe ? 0 : 1} bowl={fullCafe} candle={fullCafe ? 1 : 0} t={t + 1} steam={1} /></Prop16>
      {g.onChair ? <Prop16 x={0} d={INT.gus + 2} name="chair-carry"><ChairAt g={g.chairG} a={g.chairA} /></Prop16> : null}
      {g.chairDown ? <Prop16 x={CH_X} d={D_SEAT + 4} name="vik-chair"><Chair /></Prop16> : null}
      {fullCafe ? [TABLE2 - 70, TABLE2 + 75].map((cx, i) => <Prop16 key={i} x={cx} d={INT.table2 + 20} name={`chair2-${i}`}><g transform={`scale(${i ? -1 : 1} 1)`}><Chair /></g></Prop16>) : null}
      {DINERS.slice(0, nDiners).map((q, i) => <Cast16 key={q.look + i} look={q.look} x={q.x} d={q.d} name={`diner-${i}`} shadow={false} pose={seated(q.look, t, frame, q.turn, q.ph, {armL: {sh: 30, el: 80 + 20 * Math.sin(t * 5 + i)}, armR: {sh: 26, el: 70}})} />)}
      {/* the customers at the till: each drops a coin from his own fingers into the drawer, then steps away */}
      {ph === 2 ? PAYERS.map((p, i) => {
        const k0 = sm(t, p.at - 0.4, p.at - 0.15), away = sm(t, p.at + 0.45, p.at + 0.7);
        if (k0 <= 0 || away >= 1 || (i === 0 && t < DAY0 + 2 * PH)) return null;
        const x = lerp(lerp(150, 330, k0), 200, away);
        const reach = sm(t, p.at - 0.15, p.at + 0.02) * (1 - sm(t, p.at + 0.3, p.at + 0.45));
        const pz = body16(p.look, {...person16(p.look, t, frame, 'smile', away > 0.1 ? -0.5 : 0.55), lean: 4 * reach, headNod: 8 * reach, look: [0.7, 0.4]});
        const drop: P = [TILL_X - 46, -318];
        pz.armR = aim(p.look, pz, x, lp([x + 40, -250], drop, reach), 1, [0.4, 1], 'pinch');
        const coinFall = clamp01((t - p.at - 0.02) / 0.12);
        return (
          <React.Fragment key={p.look}>
            <Cast16 look={p.look} x={x} d={INT.counter - 18} name={`payer-${i}`} pose={pz} ready holdR={t < p.at + 0.02 ? <g transform="translate(0 14)"><path d={ellipseD(0, 0, 9, 9)} fill={C16.silver} /></g> : undefined} />
            {t >= p.at + 0.02 && coinFall < 1 ? <Prop16 x={0} d={INT.counter - 4} name={`coin-${i}`}><path d={ellipseD(drop[0] + 4, drop[1] + 16 + 30 * coinFall * coinFall, 9, 9 * (1 - 0.6 * coinFall))} fill={C16.silver} /></Prop16> : null}
          </React.Fragment>
        );
      }) : null}
      <Cast16 look="gus" x={g.x} d={INT.gus} name="gus" pose={g.pz} ready
        holdR={g.noteInHand ? <Held up={g.up} skin={skinOf('gus')} dx={(g.pz.turn ?? 0) < 0 ? -44 : 34} dy={4}><Note w={120} /></Held> : g.cardInHand ? <Held up={g.up} skin={skinOf('gus')} dx={52} dy={6}><g transform="scale(0.62)"><Card16 w={240} /></g></Held> : undefined}
        holdL={g.onBowl ? <g transform="translate(0 10)"><path d="M -34 0 Q 0 30 34 0 Z" fill="#E8DCC0" /><path d={ellipseD(0, 0, 34, 7)} fill="#C98E5A" />{[0, 1, 2].map((i) => <path key={i} d={`M ${-12 + i * 12} -8 q 8 -20 0 -40`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.4} />)}</g> : undefined} />
      {(v.inside && t >= V_IN + 0.08) || v.out || !v.inside ? <Cast16 look="emp" x={v.x} d={v.d} y={v.inside || v.out ? 0 : -g4(v.x)} name="vik" pose={v.pz} xtra={v.xtra} ready
        holdR={v.holdsNote ? <Held up={v.up} skin={SKIN16.vik} dx={36} dy={2}><Note w={120} /></Held> : undefined}
        holdL={v.spoon ? <Held up={v.upL} a={-30} skin={SKIN16.vik}><Spoon16 full={1} /></Held> : undefined} /> : null}
      {/* the shopkeepers in their doorways: each looks at the note, then shakes his head */}
      {SHOPS.map((s, i) => {
        const k = sm(t, s.at - 0.3, s.at - 0.18) * (1 - sm(t, s.at + 0.32, s.at + 0.5));
        if (k <= 0 || t > DAY0) return null;
        const look = sm(t, s.at - 0.18, s.at - 0.06);
        const shake = Math.sin((t - s.at) * 24) * sm(t, s.at - 0.04, s.at + 0.02) * (1 - sm(t, s.at + 0.26, s.at + 0.34));
        return <Cast16 key={i} look={s.look} x={s.x} y={-g4(s.x)} d={GD - 14} name={`keep-${i}`} pose={{...person16(s.look, t, frame, 'idle', 0.3 + 0.32 * shake), headNod: 10 * look, headTilt: 6 * shake, look: [0.6, 0.4 * look], armL: {sh: 20, el: 110, hand: 'fist'}, armR: {sh: 20, el: 110, hand: 'fist'}, mouth: look > 0.5 ? 'frown' : 'rest', eyes: 'half'}} />;
      })}
      {/* the glass, then on it: the note (pinned), the card on the ledge */}
      <Prop16 x={0} d={GLASS} name="glass" lit={false}><CafeGlass k={1 + dayK} warm={warm} day={dayK} /></Prop16>
      {g.pinned ? <Prop16 x={0} d={GLASS - 1} name="note-pinned"><g transform={`translate(${NOTE[0]} ${NOTE[1]})`}><Note w={150} />{g.pinIn ? <g transform={`translate(-60 -4) scale(${1 + 0.4 * kick(t - Tn('in', 5.6) - 0.04, {rise: 0.03, damp: 8, w: 14})})`}><path d={ellipseD(0, 0, 6, 6)} fill="#B03A2E" /><path d={ellipseD(-2, -2, 2, 2)} fill="#FFFFFF" opacity={0.6} /></g> : null}</g></Prop16> : null}
      {g.carded ? <Prop16 x={0} d={GLASS + 2} name="card"><g transform={`translate(${CARD[0]} ${LEDGE_Y}) rotate(${g.cardTilt}) translate(0 ${CARD[1] - LEDGE_Y})`}><g transform="scale(0.62)"><Card16 w={240} /></g></g></Prop16> : null}
      {RIVALS.map((r, i) => {
        const at = i === 0 ? Tn('money', 11.97) + 0.3 : Tn('next', 12.61) + 0.12;
        return t > at ? <Prop16 key={i} x={r.x} d={GLASS - 1} name={`rnote-${i}`}><g transform={`translate(${i ? -200 : -160} -285)`}><Note w={150} /></g></Prop16> : null;
      })}
      {/* Friday: passers-by stop and point AT the note (right of the window), then the queue */}
      {ph >= 0 && ph < 2 ? [{look: 'lady' as Look16, x: QUEUE[0].x + 40, d: QUEUE[0].d, ph: 0, s: 0}, {look: 'banker' as Look16, x: QUEUE[1].x + 30, d: QUEUE[1].d, ph: 1, s: 1}, {look: 'gran' as Look16, x: QUEUE[2].x, d: QUEUE[2].d, ph: 1, s: 2}].filter((q) => ph >= q.ph).map((q, i) => {
        const t0 = DAY0 + q.ph * PH + q.s * 0.08, k = sm(t, t0, t0 + 0.2);
        const pz = body16(q.look, {...person16(q.look, t, frame, 'gasp', 0.6), lean: 4 * k, headNod: -4, look: [0.7, -0.3]});
        const tgt = reproj(cam, NOTE, GLASS, q.d);
        if (i === 0 || i === 2) { pz.armL = aim(q.look, pz, q.x, lp([q.x + 20, -250], tgt, k), -1, [-0.3, -1], 'relaxed'); pz.armL.hand = 'point'; }
        return <Cast16 key={q.look + i} look={q.look} x={q.x} d={q.d} name={`point-${i}`} pose={pz} ready xtra={{parasol: false} as Extra16} />;
      }) : null}
      {ph >= 2 ? QUEUE.map((q, i) => {
        const tt = t - DAY0 - (ph === 1 ? PH : 2 * PH) + 0.1 * q.s;
        const fwd = q.act === 'step' ? 14 * sm(tt % 0.9, 0.2, 0.45) : 0;
        const lean = q.act === 'lean' ? 9 * sm(tt % 1.1, 0.1, 0.35) * (1 - sm(tt % 1.1, 0.7, 0.95)) : 0;
        const chat = q.act === 'chat';
        const watch = q.act === 'watch' ? sm(tt % 1.2, 0.15, 0.3) * (1 - sm(tt % 1.2, 0.8, 0.95)) : 0;
        const turn = chat ? (q.s % 2 ? -0.45 : 0.45) : q.act === 'look' ? 0.55 : 0.5;
        const pz = body16(q.look, {...person16(q.look, t, frame, chat ? 'laugh' : 'smile', turn), lean: lean + fwd * 0.2, headNod: q.act === 'look' ? -6 : 0, look: q.act === 'lean' ? [0.8, -0.2] : [0.5, 0]});
        if (watch > 0) { pz.armL = aim(q.look, pz, q.x, [q.x + 40, -360], -1, [-0.5, 1], 'relaxed'); pz.headNod = 14 * watch; }
        return <Cast16 key={`q${i}`} look={q.look} x={q.x + fwd} d={q.d} name={`queue-${i}`} pose={pz} ready xtra={{parasol: false} as Extra16} />;
      }) : null}
      {ph >= 2 ? <Prop16 x={-520} d={-300} name="corner"><path d={rrectD(-600, -1800, 600, 1900, 0)} fill={C16.butterDk} /><path d={rrectD(-40, -1800, 40, 1900, 0)} fill={C16.butter} /><path d={rrectD(-480, -1100, 200, 280, 4)} fill={dayK ? '#BFD8E6' : C16.glassWarm} /></Prop16> : null}
      {ph >= 0 ? <Prop16 x={380} d={-120} name="barrels"><path d={rrectD(-70, -170, 140, 170, 18)} fill={C16.woodDk} /><path d={rrectD(-74, -130, 148, 14, 4)} fill={C16.iron} /><path d={rrectD(-74, -50, 148, 14, 4)} fill={C16.iron} /><path d={ellipseD(0, -176, 60, 14)} fill="#6E9E5E" />{[-30, 0, 28].map((x, i) => <path key={i} d={ellipseD(x, -196 - (i % 2) * 14, 16, 16)} fill={['#E86A5E', '#F2C14A', '#F2F2E6'][i]} />)}<path d={rrectD(150, -110, 300, 22, 4)} fill={C16.woodDk} /><path d={rrectD(170, -88, 14, 88, 3)} fill={C16.woodDk} /><path d={rrectD(416, -88, 14, 88, 3)} fill={C16.woodDk} /></Prop16> : null}
      {/* the next cafés: the first owner at his door, arms folded; looks at the queue; hurries over with a chair; takes the note,
          presses it to his glass. The second owner presses his own note to his glass */}
      {t > NEXT0 - 0.3 ? <NextOwners t={t} frame={frame} vx={v.x} /> : null}
    </Z>
  );
  return {world: 'cafe', light, cam, body, close: (t > Tn('until', 1.56) + 0.4 && t < DAY0 - 0.35)};
};

const NextOwners: React.FC<{t: number; frame: number; vx: number}> = ({t, frame, vx}) => {
  const r0 = RIVALS[0], door0 = r0.x + DOOR_X; // his door
  const seeQ = sm(t, Tn('next', 10.85) - 0.05, Tn('next', 10.85) + 0.1) * (1 - sm(t, Tn('caf', 11.09) - 0.05, Tn('caf', 11.09) + 0.05));
  // to the chair by his door, then back over to Vik with it
  const CHAIR0 = door0 + 130;
  const st = stride(t, door0, [[Tn('caf', 11.09) - 0.04, CHAIR0 - 30, 1, 0.14], [Tn('caf', 11.09) + 0.16, 640 + 120 + 70, 2, 0.13], [R0_SIT0 + 0.05, 960, 1, 0.16], [Tn('money', 11.97) + 0.08, r0.x - 290, 1, 0.14]], 24);
  const x = st.x;
  const grab = sm(t, Tn('caf', 11.09) + 0.06, Tn('caf', 11.09) + 0.16), set = sm(t, R0_SIT0 - 0.12, R0_SIT0 - 0.02);
  const folded = 1 - sm(t, Tn('caf', 11.09) - 0.1, Tn('caf', 11.09) + 0.04);
  const takeN = sm(t, Tn('his', 11.65) + 0.04, Tn('money', 11.97) + 0.04), press = sm(t, Tn('money', 11.97) + 0.16, Tn('money', 11.97) + 0.3);
  const turn = act(t, [[0, -0.5], [Tn('caf', 11.09) - 0.04, 0.6, 0.1], [Tn('caf', 11.09) + 0.14, -0.6, 0.12], [Tn('money', 11.97) + 0.06, 0.6, 0.15]]);
  const pz = body16('own1', {...person16('own1', t, frame, seeQ > 0.3 ? 'gasp' : 'smile', turn), pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR, lean: st.moving ? -7 : 0, look: seeQ > 0.3 ? [-0.9, -0.1] : [-0.6, 0.2], eyes: seeQ > 0.3 ? 'wide' : 'open'});
  const chairGrip: P = grab < 1 ? [CHAIR0 - 40, -200] : set < 1 ? [x - 70, -210 + st.dip] : [690 - 40, -200];
  const vikHand: P = [vx + 140, -230];
  const glass = [r0.x - 222, -285] as P;
  if (folded > 0.5) { pz.armL = {sh: 20, el: 110, hand: 'fist'}; pz.armR = {sh: 20, el: 110, hand: 'fist'}; }
  else {
    pz.armL = aim('own1', pz, x, lp([x - 40, -230], chairGrip, grab * (1 - sm(t, R0_SIT0, R0_SIT0 + 0.15))), -1, [-0.4, 1], 'grip');
    pz.armR = aim('own1', pz, x, lp(lp([x + 40, -230], vikHand, takeN), glass, press), 1, [0.4, 1], 'pinch');
  }
  const carrying = grab > 0.5 && set < 1;
  const holdsNote = t > Tn('money', 11.97) + 0.06 && t < Tn('money', 11.97) + 0.3;
  // the second owner, at his window, presses the note to the glass
  const r1 = RIVALS[1], x2 = r1.x - 350;
  const p2 = sm(t, Tn('next', 12.61) - 0.25, Tn('next', 12.61) + 0.1);
  const pz2 = body16('own2', {...person16('own2', t, frame, 'smile', 0.55), lean: 3 * p2, headNod: -4});
  pz2.armR = aim('own2', pz2, x2, lp([x2 + 60, -260], [r1.x - 262, -285], p2), 1, [0.4, 1], 'pinch');
  pz2.armL = aim('own2', pz2, x2, [x2 - 36, -226 + 6 * Math.sin(t * 3)], -1, [-0.3, 1], 'relaxed');
  return (
    <>
      {grab < 1 ? <Prop16 x={CHAIR0} d={D_ST + 30} name="r-chair"><g transform="scale(-1 1)"><Chair /></g></Prop16> : null}
      {carrying ? <Prop16 x={0} d={D_ST + 24} name="r-chair-c"><ChairAt g={[x - 70, -210 + st.dip]} a={0} /></Prop16> : null}
      {set >= 1 ? <Prop16 x={690} d={D_ST + 14} name="r-chair-v"><Chair /></Prop16> : null}
      <Cast16 look="own1" x={x} d={D_ST + 30} name="owner-0" pose={pz} ready holdR={holdsNote ? <Held up={upr('own1', pz, x, 1)} skin={skinOf('own1')} dx={36}><Note w={120} /></Held> : undefined} />
      {t > Tn('and', 12.32) - 0.3 ? <Cast16 look="own2" x={x2} d={D_ST + 30} name="owner-1" pose={pz2} ready holdR={t < Tn('next', 12.61) + 0.12 ? <Held up={upr('own2', pz2, x2, 1)} skin={skinOf('own2')} dx={36}><Note w={120} /></Held> : undefined} /> : null}
    </>
  );
};
export const _s16c = {hash, handAt, seqArm, ShopDoor16};
