// Short #17, PART 1 after scene 1 (SC.s2 .. SC.s3, 8.73 – 21.23 s). ONE street, one camera path, no cuts, no zooms.
//  B  8.73 – 15.4  same spot: the camera cranes up the leg as the paint rewinds to 1889, holds on the whole tower while
//                  twenty years pass (leaves, snow, the paint dulls to rust), comes down with a falling flake to the
//                  painter on the same leg; he scrapes ("rusty"), tips his purse: coins fall into the paint box at the
//                  leg's foot, where Vik (plain brown suit) reads the paper
//  C 15.4 – 21.23  the camera travels with Vik to the right: the press (lever, sheet, seal), the folding screen (the
//                  plain clothes fly over it, the homburg comes off the stand), out of the side door, into the hotel; he
//                  hands the letters to Nik in stride and climbs the stair behind its panelled wall. Nik runs out to the
//                  dealers, hands the letters round, and leads them back in; the camera starts to rise to the room.
// Screen direction: away from the tower = right.
import React from 'react';
import {Arm, Pose, SPEC} from '../../flatgeo/Rig';
import {Hand2} from '../../flatgeo/arm2';
import {P, circleD, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn} from '../camera';
import {hash} from '../physics';
import {gait, gaitArm} from '../gait';
import {Brush, C17P, CashEnvelope, CoinBox, Cradle, Flake, GovLetter, Leaf, PaintPot, Paper17, SealStamp, Tower} from '../props17';
import {ST, PRESS_AT, TRAY_AT, SCREEN_AT, PRESS_TRAY_Y, PRESS_LEVER_PIVOT, SCREEN_H, D_ACT, leverEnd, stairY, street, STAND_HAT, Homburg} from '../street17';
import {Cast16, Mood, Prop16, REC16, Z, body16, person16} from './kit16';
import {HandKey, chain, easeIn3, sidePole, sm} from './motion17';
import {Held, aim, alive, blinks, chestAt, grip, handAt, headAt, reproj, shoulderAt, skinOf, upr} from './h16';
import {flutter} from './s16a';
import {Look16, whoOf16} from './costume16';
import {R17, TD, TS, TX, D_V, edge, ease, scene1} from './s17a';
import {SC, T, clamp01, lerp} from './plan17';
import * as R2 from './s17p2';
import {CAR_FLOOR, CAR_WALL, BENCH_SEAT, CAR_W, Mornings, countryEls, railsEl, trainEls} from '../train17';
import {F, RM, D_UP, roomProps} from './s17p2';

// =====================================================================================================================
// timing (from the voice)
// =====================================================================================================================
const S = SC.s2, E = SC.s3;
const UP0 = T('you') + 0.02, UP1 = T('only') + 0.1; // the crane up the leg to the whole tower
const REW0 = T('you') + 0.05, REW1 = T('tower', 1) + 0.25; // rust → 1889 paint, sweeping up the leg ahead of the camera
const AGE0 = T('twenty') - 0.05, AGE1 = T('now') - 0.2; // 1889 → rust; the seasons
const SWAP = T('now') + 0.24; // the cast changes to 1925 once the camera is on the leg (no street in frame: nothing pops)
const DN0 = T('now') - 0.2, DN1 = T('rusty') - 0.05; // down with the flake to the painter
const SCR0 = T('rusty') - 0.14, SCR1 = T('rusty') + 0.1; // the scrape
const STK = [SCR0 - 0.04, SCR0 + 0.3], STK_D = 0.16; // two strokes of the scraper
const PURSE0 = T('and', 1) - 0.25, TIP = T('and', 1) + 0.06; // the purse comes out, tips
const LOWER = T('fortune') + 0.12, IDEA = T('to', 0) + 0.05 > 14 ? T('fortune') + 0.5 : T('fortune') + 0.5, FOLD = T('fortune') + 0.62;
const SHEET_END_X = ST.press - 225; // where the new sheet stops on the tray
const WALK1 = T('paint') - 0.05; // Vik sets off to the press
// the folded paper: carried in the near hand to the press, laid on the table's end (no pocket: it hid behind him)
const PUT0 = T('printed') + 0.14, PAPER_T: P = [SHEET_END_X - 78, 0];
const PULL0 = T('printed') + 0.02, PULL1 = PULL0 + 0.3, REL = PULL1 + 0.08;
const STEP2 = REL + 0.02; // a step to the tray
const STAMP = T('letter') + 0.12; // the seal hits the sheet (still on the word: room for an unhurried lift)
const PICK = STAMP + 0.2, WALK3 = PICK + 0.08; // the pile is picked up; off to the screen
const BEHIND = WALK3 + 4 * 0.24; // behind the screen
// the change: cap grabbed (reached for on the last step) → tossed; the jacket flies; the homburg off the stand, onto his head
const CAP = BEHIND + 0.02, JACK = CAP + 0.16, SWAPLOOK = JACK + 0.05, HAT0 = CAP + 0.36, HAT1 = CAP + 0.66;
const WALK4 = HAT1 + 0.02;
const ST_ON = STAMP - 0.3, ST_OFF = STAMP + 0.28; // the stamp is in his hand (picked up at its handle, put back)
const HG = HAT0 + 0.04; // the hand closes on the homburg's crown (it leaves the stand at HG + 0.02)
const NIKX = 2060; // Nik waits just inside the hotel's side door
const VSTOP = NIKX - 110; // Vik stops in front of him and hands over the pile
const HANDOFF = WALK4 + 4 * 0.2 + 0.06; // their hands meet (Vik has just set his foot down)
const CLIMB = 21.3; // Vik watches Nik go, then (Part 2) goes on to the stair and up: in Part 1 he would leave the frame half cut
// ---- Part 2 (the climb and the room): Vik stops three steps up, turns to the dealers coming in below: a finger to his
// lips ("a secret"); climbs on, turns round at the top, walks back along the landing behind the stairwell to his place
const TOPX = ST.stairTop + 20, VSTEP3 = VSTOP + (3 * (TOPX - VSTOP)) / 9; // his stop on the stair: three steps up
const STOP1 = CLIMB, CLIMB2 = R2.SH1 + 0.1, TOPV = CLIMB2 + 9 * 0.16, WALKL = TOPV + 0.15, ATTABLE = WALKL + 3 * 0.17;
// ---- Part 3a (38 – 43.3): he leaves the way he came (along the landing, down the stair), runs out of the hotel's
// front door to the right, past the police and the ministry, leaps onto the open car of the departing train, sits on
// its bench, picks up the paper lying there and reads it: three mornings (light and pose change); "Nothing": he relaxes
const EXIT0 = R2.TIPHAT + 0.56, EXITX = 2520, DOWN0 = EXIT0 + 2 * 0.2 + 0.03, DOWN_N = 5, DOWN_S = 0.15, FOOTX = ST.stairFoot - 60;
const RUN0 = DOWN0 + DOWN_N * DOWN_S + 0.12, RUN_N = 10, RUN_S = 0.14, RUN_END = RUN0 + RUN_N * RUN_S;
const BOARDX = 5250, FLIGHT = 0.26, ONBOARD = RUN_END + FLIGHT;
const RUN_T = RUN_N * RUN_S, RUN_V = (BOARDX - FOOTX) / (RUN_T - Math.min(0.22, RUN_T / 3) / 2); // his speed at the take-off
const TR0 = 39.9, TRA = 1000, SEAT = 220; // the train sets off at TR0 (a steady pull); he lands SEAT px inside the car's rear
const SKID = (RUN_V - TRA * (ONBOARD - TR0)) * 0.08; // he lands faster than the car: a short skid along its floor
export const carRear = (t: number) => { const q = Math.max(0, t - TR0); return BOARDX + RUN_V * FLIGHT - SEAT - 0.5 * TRA * (ONBOARD - TR0) ** 2 + 0.5 * TRA * q * q; };
const carV = (t: number) => TRA * Math.max(0, t - TR0);
const SIT0 = ONBOARD + 0.06, SIT1 = SIT0 + 0.34, PICKP = SIT0 + 0.28; // he sits; on the way down his hand finds the paper
const OPEN0 = PICKP + 0.06, OPEN1 = OPEN0 + 0.3;
const MORN = [OPEN1 + 0.08, 42.02, 42.36]; // three mornings
const NOTH = T('nothing') - 0.02;

// =====================================================================================================================
// places (world x; y up is negative)
// =====================================================================================================================
const PX = -1150, PY = -880, PD = 124; // the painter on his cradle, in front of the leg
// the scraper strokes (world, on the joint plate behind him): [start 1, end 1, start 2, end 2]
const STROKES: P[] = [[PX - 220, PY - 380], [PX - 130, PY - 262], [PX - 182, PY - 398], [PX - 92, PY - 282]];
const BOX: P = [PX + 150, 0], BOXD = 116; // the paint box at the leg's foot
const VX0 = 200; // Vik reads the paper here
const FLAND: P = [PX + 120, PY - 14]; // the falling flake lands on the cradle's board
const PRESS = ST.press, LEV = PRESS_LEVER_PIVOT;
const SHEET_END: P = [SHEET_END_X, PRESS_TRAY_Y - 6]; // the new sheet stops here on the tray (on top of the pile)
const STAMP_REST: P = [PRESS - 105, PRESS_TRAY_Y];
const D_PRESS = D_ACT + 4, D_ITEMS = D_ACT - 3; // the press (lever) and the tray items are drawn on these planes
const NIK_OUT = 2620; // where Nik's run stops: in the middle of the dealers, by the hotel's front door
// the dealers wait in a loose ring round that spot (two in front, two behind); Nik serves right, left, right, left
// the dealers stand round the door: a front pair (d 106) and a back pair (d 124), one of each on either side of Nik
// the tall pair behind Nik (their heads clear his), the short one (d3) and d2 in front on either side
const DEAL = [{look: 'd2', x: NIK_OUT - 200, d: 110, side: -1, to: NIK_OUT - 114}, {look: 'd1', x: NIK_OUT + 250, d: 92, side: 1, to: NIK_OUT + 215}, {look: 'yd', x: NIK_OUT + 300, d: 114, side: 1, to: NIK_OUT + 285}] as const; // tall dealer left; on the right the short one in front, the tall one behind him (his face above): Nik lifts the pile to the back one. All left of the hotel's right pillar (x 2910).
const TUCK = HANDOFF + 0.3; // the pile changes hands at his chest (right → left)
const NIKRUN0 = HANDOFF + 0.1, NIK_STEPS = 6, NIK_STEP = 0.14;
const ARRIVE = NIKRUN0 + NIK_STEPS * NIK_STEP; // on "dealers"
const GIVE = [0.1, 0.4, 0.74]; // one hand-off at a time (0.3 s apart: each reads); the third is just after Part 1 // each dealer takes a letter from the held-out pile this long after Nik stops
// where Nik's hand and each dealer's hand meet (Nik's plane)
const PILE_OUT: P = [NIK_OUT + 40, -104]; // chest high: under his face // Nik holds the pile out here (his plane)
const PILE_HI: P = [NIK_OUT + 80, -180]; // lifted up and out to his side (clear of his face) for the dealer at the back
const MEET = (i: number): P => i === 2 ? [PILE_HI[0], PILE_HI[1] - 40] : [PILE_OUT[0] + DEAL[i].side * 30, PILE_OUT[1] - 40]; // the letters' lower half (they stand above Nik's hand)

// =====================================================================================================================
// the camera: B = a crane on a fixed point, the whole tower, a descent riding the flake; C = one spline through keys
// =====================================================================================================================
const lens = {mm: 35, h: 260, N: 3.2, focus: D_V};
const C = (c: Cam3): Cam3 => ({...c, dof: 0.5, haze: 0.4, bgDim: 0.08});
type Fr = {sx: number; sy: number; scale: number};
const at = (pt: P, f: Fr, h = lens.h): Cam3 => C(frameOn({x: pt[0], y: pt[1], d: D_V}, {sx: f.sx * W, sy: f.sy * H, scale: f.scale}, {...lens, h}));
// the whole-tower wide, written for any anchor point (the same camera for every point)
// the tower fills the frame: its feet just inside the edges, the ground at 86% height
const WS1 = 0.031;
const wideFor = (pt: P, s = WS1): Fr => ({sx: 0.5 + ((pt[0] - TX) * s) / W, sy: 0.86 + (pt[1] * s) / H, scale: s});
const glide = (pt: P, a: Fr, b: Fr, kp: number, ks: number): Cam3 => at(pt, {sx: lerp(a.sx, b.sx, kp), sy: lerp(a.sy, b.sy, kp), scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), ks))});
const Q: P = [410, -470], QF: Fr = {sx: 0.5, sy: 0.32, scale: 1.5}; // scene 1's last framing
// the flake that brings the camera down (world path, accelerating)
const FTOP: P = [edge(-9000) - 260, -9000];
const flakeAt = (t: number): P => {
  const k = clamp01((t - DN0) / (DN1 - DN0)), kf = k * k * (1.6 - 0.6 * k);
  return [lerp(FTOP[0], FLAND[0], k) + 220 * Math.sin(k * 7) * (1 - k), lerp(FTOP[1], FLAND[1], kf)];
};
const PAINTERF: Fr = {sx: 0.5, sy: 0.45, scale: 1.28};
// C: keys [t, x, y, sy, scale]: Catmull-Rom through them (speed never drops to zero between keys)
// Part 2 adds a 6th value: the camera's height (260 = the street's; it cranes up with them to the room, ~900)
type Key6 = [number, number, number, number, number, number?];
const KEYS: Key6[] = [
  [DN1, FLAND[0], FLAND[1], 0.45, 1.28],
  [PURSE0 + 0.05, FLAND[0] + 30, FLAND[1] + 20, 0.45, 1.24],
  [TIP + 0.3, PX + 170, -600, 0.5, 0.98], // purse and box in one frame while the coins fall
  [T('fortune') + 0.35, -400, -440, 0.56, 0.8], // the box and Vik with his paper, both in frame
  [WALK1 + 0.15, -60, -440, 0.5, 1.08],
  [PULL0 - 0.05, PRESS_AT + 130, -470, 0.47, 1.22],
  [STAMP, TRAY_AT + 110, -430, 0.47, 1.4],
  [WALK3 + 0.25, TRAY_AT + 200, -470, 0.47, 1.24],
  [BEHIND + 0.05, SCREEN_AT + 60, -520, 0.45, 1.18],
  [WALK4 + 0.3, SCREEN_AT + 260, -520, 0.46, 1.12],
  [HANDOFF, NIKX - 60, -330, 0.58, 1.38],
  [NIKRUN0 + 0.5, 2360, -330, 0.6, 1.4],
  [ARRIVE + 0.05, NIK_OUT + 30, -330, 0.6, 1.4],
  [E, NIK_OUT + 40, -335, 0.6, 1.44],
  [E + 0.5, NIK_OUT + 50, -345, 0.6, 1.46],
  // ---- Part 2: the lobby, the stair; up with them into the room; then the room (one path, no cut)
  [R2.SH0 + 0.35, 2200, -560, 0.48, 1.2], // Vik stopped on the stair, a finger to his lips; the dealers coming in below
  [23.25, 2300, -814, 0.46, 0.95, 560], // risen to show the room above and the lobby below (faces clear of the caption)
  [24.35, 2290, -900, 0.48, 0.92, 640], // Vik at the top, turning; the dealers on the stair
  [R2.LIFT1 + 0.35, 2250, -1000, 0.5, 0.92, 760], // the doll's house: the model onto the scale above, the last of them climbing below
  [R2.GASP + 0.35, 2385, -1250, 0.62, 0.98, 900], // all of them: the gasp
  [R2.UPS[1] + 0.15, 2555, -1300, 0.5, 1.4, 1080], // in on the bidders: hands up, one after another
  [R2.LIPEND - 0.2, 2545, -1300, 0.5, 1.42, 1080], // the nods: not a word to anyone
  [R2.DOUBT0 + 0.55, 2540, -1310, 0.46, 1.5, 900], // d2 holds his letter to the lamp
  [R2.WALK_END + 0.45, 2470, -1300, 0.46, 1.4, 900], // Vik at the table's end; he glances down the stairwell
  [R2.PALM0 + 0.45, 2480, -1300, 0.44, 1.9, 900], // the bribe: both faces, the open palm large between them
  [R2.SMILE + 0.3, 2490, -1300, 0.44, 1.85, 900],
  [R2.SLIDE0 - 0.1, 2490, -1270, 0.47, 1.6, 900], // the envelope across the corner, into the palm
  [R2.TIPHAT + 0.3, 2440, -1290, 0.47, 1.35, 900],
  [SC.s4, 2420, -1290, 0.47, 1.3, 900],
];
const spline = (t: number) => {
  const K = KEYS, n = K.length;
  let i = 0;
  while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)];
  const u = clamp01((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
  const out: number[] = [];
  for (let j = 1; j < 6; j++) {
    const f = (q: Key6): number => (j === 4 ? Math.log(q[4]) : j === 5 ? q[5] ?? lens.h : (q[j] as number));
    // tangents (Catmull-Rom on uneven times); the first key starts from rest
    const m0 = i === 0 ? 0 : ((f(c) - f(a)) / (c[0] - a[0])) * h;
    const m1 = ((f(d) - f(b)) / Math.max(1e-6, d[0] - b[0])) * h * (i + 2 >= n ? 0 : 1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * f(b) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * f(c) + (u3 - u2) * m1);
  }
  return at([out[0], out[1]], {sx: 0.5, sy: out[2], scale: Math.exp(out[3])}, out[4]);
};
const driftW = (t: number) => 1 + 0.12 * sm(t, UP1 - 0.4, DN0 + 0.3);
export const camP1 = (t: number): Cam3 => {
  if (t < DN0) {
    const kp = ease((t - UP0) / (UP1 - UP0)), ks = ease((t - UP0 - 0.2) / (UP1 - UP0 - 0.2));
    const drift = driftW(t); // the wide keeps pushing in (never a held postcard)
    const w = wideFor(Q);
    return glide(Q, QF, {...w, scale: w.scale * drift}, kp, ks);
  }
  if (t < DN1) {
    // anchored on the flake, handing over to its landing spot as it nears it (the camera settles before the touch-down)
    const k = sm(t, DN0, DN1), f = flakeAt(t), w = wideFor(f);
    const an = lp2(f, FLAND, ease((t - DN0 - 0.35 * (DN1 - DN0)) / (0.65 * (DN1 - DN0))));
    return glide(an, {...w, scale: w.scale * driftW(t)}, PAINTERF, k, k);
  }
  return spline(t);
};

// =====================================================================================================================
// the tower: rust → 1889 sweeps up the leg (a paint line rising), holds, then dulls back to rust over twenty years
// =====================================================================================================================
const SWEEP_Y = (t: number) => -40000 * ease((t - REW0) / (REW1 - REW0)) ** 1.4;
const towerEl = (t: number) => {
  const age = sm(t, AGE0, AGE1), y = SWEEP_Y(t);
  const fresh = t > REW0 && age < 1;
  return (
    <>
      <Prop16 x={TX} d={TD} name="tower" lit={false}><Tower s={TS} detail={1} rust={0.7} t={t} /></Prop16>
      {fresh ? (
        <Prop16 x={TX} d={TD - 0.5} name="t89" lit={false}>
          <defs><clipPath id="sweep89"><rect x={-30000} y={y} width={60000} height={-y + 20} /></clipPath></defs>
          <g clipPath="url(#sweep89)" opacity={1 - age}><Tower s={TS} paint="1889" flags={y < -38000} detail={1} t={t} /></g>
        </Prop16>
      ) : null}
    </>
  );
};
// the seasons: autumn leaves, then snow, across the lens (screen space)
const Seasons: React.FC<{t: number}> = ({t}) => {
  if (t < AGE0 - 0.1 || t > AGE1 + 0.9) return null;
  const leaf = Array.from({length: 18}).map((_, i) => {
    const k = t - (AGE0 + i * 0.03);
    if (k < 0 || k > 1.4) return null;
    const x = ((i * 233) % 1180) - 50 + 120 * Math.sin(k * 3 + i), y = -80 + k * (900 + 200 * hash(i, 2)) + 40 * Math.sin(k * 5 + i);
    return <g key={`l${i}`} transform={`translate(${x} ${y})`}><Leaf a={k * 300 + i * 40} fl={k * 2} s={1.5 + 0.7 * hash(i, 3)} c={['#C8823A', '#B0582E', '#D9A548'][i % 3]} /></g>;
  });
  const snow = Array.from({length: 110}).map((_, i) => {
    const t0 = (AGE0 + AGE1) / 2 - 0.05 + (i % 20) * 0.02, k = t - t0;
    if (k < 0 || k > 1.6) return null;
    const o = 1 - clamp01((t - AGE1 - 0.3) / 0.5);
    const x = (i * 97) % 1100 + 30 * Math.sin(k * 2 + i), y = -40 + k * (700 + 300 * hash(i, 5)) + ((i * 53) % 600) - 300;
    const r = i % 4 === 0 ? 14 + 6 * hash(i, 6) : 6 + 5 * hash(i, 6); // a few big near-lens flakes
    return <path key={`s${i}`} d={circleD(x, y, r)} fill="#FFFFFF" opacity={(i % 4 === 0 ? 0.6 : 0.9) * o} />;
  });
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{leaf}{snow}</svg>;
};

// =====================================================================================================================
// the painter: on the cradle, scrapes on "rusty", turns, takes out his purse and tips it over the paint box
// =====================================================================================================================
const painter = (t: number, frame: number) => {
  const turnK = sm(t, PURSE0 - 0.25, PURSE0 + 0.05);
  const turn = lerp(-0.55, 0.12, turnK);
  const look: [number, number] = t > DN1 - 0.3 && t < DN1 + 0.08 ? [0.2, 0.8] : turnK > 0.5 ? [0.4, 0.8] : t > SCR0 - 0.1 && t < SCR1 + 0.3 ? [-0.8, -0.2] : [-0.5, 0];
  const base = person16('paint', t, frame, t > SCR1 + 0.2 && t < PURSE0 ? 'smile' : 'idle', turn, {});
  const scr = sm(t, SCR0, SCR1);
  const alP = alive(t, 9);
  const pose: Pose = {...base, look, headNod: (base.headNod ?? 0) + 1.6 * alP.nod, lean: (base.lean ?? 0) + alP.sway - 4 * Math.sin(Math.PI * scr), spine: (base.spine ?? 0) - 8 * Math.sin(Math.PI * scr) + 6 * sm(t, TIP - 0.1, TIP + 0.2), lid: blinks(frame, 9)};
  const pz = body16('paint', pose);
  const lx = (p: P): P => [p[0], p[1] - PY]; // world → his local (he stands on the board)
  // the scraper: wind-up up and back, a stroke down across the iron (it bites: a hit), a short follow-through, settle;
  // then lowered as he turns to the box. One continuous hand path (each key eases from where the hand is)
  // two strokes of the blade down across the rust patch on the joint plate behind him (each leaves a clean streak)
  const [a1, b1, a2, b2] = STROKES, low: P = [PX + 70, PY - 210];
  const start: P = [PX - 190, PY - 330];
  const cR = chain(t, start, [
    {t: STK[0] - 0.3, d: 0.28, to: () => a1}, // the blade onto the iron
    {t: STK[0], d: STK_D, to: () => b1, e: easeIn3}, // stroke 1 (it bites)
    {t: STK[1] - 0.18, d: 0.16, to: () => a2}, // back up, a little to the side
    {t: STK[1], d: STK_D, to: () => b2, e: easeIn3}, // stroke 2
    {t: PURSE0 - 0.02, d: 0.38, to: () => low},
  ]);
  pz.armR = aim('paint', pz, PX, lx(cR.p), 1, [0.6, 0.6], 'grip', -20);
  // the purse: the hand comes up from his side to the belt, takes the purse, out over the board's edge, tipped
  const side0: P = [PX - 40, PY - 120], belt: P = [PX - 30, PY - 190], out: P = [PX + 150, PY - 280];
  const cL = chain(t, side0, [
    {t: PURSE0 - 0.4, d: 0.3, to: () => belt},
    {t: PURSE0, d: 0.34, to: () => out, via: () => [PX + 60, PY - 300]},
  ]);
  const tip = sm(t, TIP, TIP + 0.16);
  pz.armL = aim('paint', pz, PX, lx(cL.p), -1, [-0.5, 0.8], t > PURSE0 - 0.12 ? 'grip' : 'relaxed', -70 * tip);
  return {pz, purse: turnK > 0.5, tip, up: (s: -1 | 1) => upr('paint', pz, PX, s)};
};
// the riveted joint plate on the leg behind the painter, with the rust patch he scrapes: each stroke leaves a bright
// streak of clean iron, and rust flakes fall from the blade
const JointPlate: React.FC<{t: number}> = ({t}) => {
  const x0 = PX - 330, y0 = PY - 500, w = 470, h = 330;
  const rv = Array.from({length: 7}, (_, i) => i);
  return (
    <g>
      <path d={rrectD(x0, y0, w, h, 10)} fill={C17P.iron} />
      <path d={rrectD(x0, y0, w, 16, 8)} fill={C17P.ironLt} opacity={0.6} />
      {rv.map((i) => [[x0 + 18 + i * (w - 36) / 6, y0 + 22], [x0 + 18 + i * (w - 36) / 6, y0 + h - 20], [x0 + 20, y0 + 22 + i * (h - 44) / 6], [x0 + w - 20, y0 + 22 + i * (h - 44) / 6]].map(([cx, cy], j) => <circle key={`${i}-${j}`} cx={cx} cy={cy} r={7} fill={C17P.ironDk} />))}
      <path d={`M ${PX - 230} ${PY - 410} q 40 -30 90 -6 q 50 -10 70 34 q 30 40 6 82 q -10 46 -60 52 q -50 14 -84 -22 q -40 -28 -30 -70 q -8 -48 8 -70 Z`} fill={C17P.rust} />
      {Array.from({length: 9}, (_, i) => <circle key={i} cx={PX - 210 + 110 * hash(i, 7)} cy={PY - 390 + 130 * hash(i, 8)} r={4 + 6 * hash(i, 9)} fill={C17P.rustDk} />)}
      {[0, 1].map((i) => { const k = sm(t, STK[i], STK[i] + STK_D), a = STROKES[2 * i], b = STROKES[2 * i + 1]; return k > 0 ? <path key={i} d={`M ${a[0]} ${a[1]} L ${lerp(a[0], b[0], k)} ${lerp(a[1], b[1], k)}`} stroke={C17P.ironHi} strokeWidth={20} strokeLinecap="round" /> : null; })}
      {[0, 1].flatMap((i) => Array.from({length: 5}, (_, j) => { const k = t - STK[i] - 0.04 * j; if (k < 0 || k > 1.2) return null; const b = STROKES[2 * i + 1]; return <g key={`${i}-${j}`} transform={`translate(${b[0] + (60 * hash(j, i) - 30) + 40 * k} ${b[1] + 260 * k * k + 30 * k})`}><Flake a={90 * k + 60 * j} fl={k * 2 + hash(j, 3)} s={0.5} /></g>; }))}
    </g>
  );
};
const lp2 = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const Purse: React.FC<{tip: number}> = ({tip}) => <g transform={`rotate(${-80 * tip})`}><path d="M -26 0 Q -32 54 0 58 Q 32 54 26 0 Z" fill="#7A5A3A" /><path d="M -28 0 L 28 0" stroke="#4E3A26" strokeWidth={8} /><path d="M -10 -2 q 10 -16 20 0" stroke="#4E3A26" strokeWidth={5} fill="none" /></g>;
// the coins: out of the tipped purse, falling into the box (each one lands, then sits in the box)
const COINS = 12, G = 5600;
const coinAt = (t: number, i: number) => {
  const t0 = TIP + 0.06 + i * 0.022 + 0.07 * hash(i, 5), k = t - t0; // a handful that spills, not a string of beads
  if (k < 0) return null;
  const p0: P = [PX + 150 + 10 * hash(i, 1), PY - 250], vx = (BOX[0] - p0[0]) / 0.62 + 140 * (hash(i, 2) - 0.5);
  const y = p0[1] - (20 + 160 * hash(i, 3)) * k + 0.5 * G * k * k, x = p0[0] + vx * k;
  const top = -112;
  if (y >= top) return {land: true, x: BOX[0] - 44 + (i % 6) * 18, y: top};
  return {land: false, x, y};
};

// =====================================================================================================================
// Vik in Part 1: reads (plain suit) → the press → the screen (becomes the official) → the hotel → the stair
// =====================================================================================================================
const SEGS: [number, number, number, number][] = [[WALK1, PRESS_AT, 3, 0.27], [STEP2, TRAY_AT, 1, 0.3], [WALK3, SCREEN_AT, 4, 0.24], [WALK4, VSTOP, 4, 0.2], [CLIMB2, TOPX, 9, 0.16], [WALKL, RM.VIK, 3, 0.17], [R2.WALK_END, RM.END, 2, 0.26], [EXIT0, EXITX, 2, 0.2], [DOWN0, FOOTX, DOWN_N, DOWN_S]];
const vikGait = (t: number) => t >= RUN0 ? gait(t, FOOTX, [[RUN0, BOARDX, RUN_N, RUN_S]], {who: 'vik', run: true, stop: false, deep: true}) : gait(t, VX0, SEGS, {who: 'vik'});
// his world x: walking / running (the gait), the leap (straight on at his running speed), then carried by the car
const vikPathX = (t: number) => t < RUN_END ? vikGait(t).x : t < ONBOARD ? BOARDX + RUN_V * (t - RUN_END) : carRear(t) + SEAT + SKID * (1 - Math.exp(-(t - ONBOARD) / 0.08));
// his plane: the street's (112); behind the stair wall for the climb; the landing behind the stairwell, the table
const vikD = (t: number) => t >= DOWN0 - 0.1 ? (t < RUN0 ? lerp(D_UP.vik, D_UP.vikClimb, sm(t, DOWN0 - 0.1, DOWN0 + 0.08)) : lerp(D_UP.vikClimb, D_V, sm(t, RUN0 - 0.06, RUN0 + 0.02))) : t < TOPV ? lerp(D_V, D_UP.vikClimb, sm(t, SC.s3 + 0.02, CLIMB + 0.2)) : lerp(D_UP.vikClimb, D_UP.vik, sm(t, TOPV, WALKL + 0.12));
const PALM_P: P = [RM.PALM, RM.TOP - 30], PALM_UP: P = [RM.PALM + 24, RM.TOP - 125]; // the palm: held up between the two faces (asking), then lowered past the table's end (taking) // just past the table's end, at its top (the front rail is lower)
// Part 2: his face and head (what he looks at, when he smirks), layered on his Part 1 pose
const vikFace2 = (t: number, frame: number, p: Pose): Pose => {
  const shh = sm(t, R2.SH0 - 0.1, R2.SH0 + 0.2) * (1 - sm(t, R2.SH1 - 0.1, R2.SH1 + 0.2));
  const proud = sm(t, R2.PUT2, R2.PUT2 + 0.3) * (1 - sm(t, R2.UPS[0] - 0.2, R2.UPS[0] + 0.1));
  const lip = sm(t, R2.LIP0, R2.LIP0 + 0.2) * (1 - sm(t, R2.LIPEND, R2.LIPEND + 0.3));
  const door = sm(t, R2.DOOR0, R2.DOOR0 + 0.22) * (1 - sm(t, R2.DOOR1 - 0.1, R2.DOOR1 + 0.16));
  const palm = sm(t, R2.PALM0, R2.PALM0 + 0.25) * (1 - sm(t, R2.POCKET, R2.POCKET + 0.3));
  const al = alive(t, 6);
  // where he looks: down at the dealers (stair); the stair's top; the model; the dealers; the stairwell; the young man
  const lkF = (t: number): P => t < R2.SH0 - 0.3 ? [0.6, 0.2] : t < CLIMB2 ? [0.5, 0.8] : t < TOPV - 0.2 ? [0.7, -0.2] : t < WALKL + 0.2 ? [0, 0.2] : t < R2.LIFT1 - 0.4 ? [-0.7, 0.2]
    : t < R2.PUT2 + 0.1 ? [0.5, 0.7] : t < R2.UPS[0] ? [0.8, 0.1] : t < R2.DOUBT0 + 0.4 ? [Math.sin(t * 1.3) > 0 ? 0.8 : -0.8, 0.1] : t < R2.DOOR0 ? [0.8, 0.1]
      : t < R2.DOOR1 ? [0.9, 0.6] : t < R2.LOOKS[0] - 0.2 ? [0.8, 0.0] : t < R2.TIPHAT + 0.2 ? [0.85, 0.1] : [0.3, 0.1];
  const lk = smoothP(lkF, t);
  return {
    look: lk, eyes: lip > 0.5 || palm > 0.5 ? 'half' : 'open', mouth: shh > 0.5 || lip > 0.5 ? 'O' : proud > 0.3 || palm > 0.4 ? 'smirk' : 'rest',
    browL: {lift: 0.1 + 0.3 * door + 0.2 * shh, tilt: -6}, browR: {lift: 0.3 + 0.2 * proud + 0.2 * shh, tilt: -12},
    headNod: (p.headNod ?? 0) + 8 * shh - 6 * proud + 4 * palm + 5 * door, headTurn: 0.3 * door, headTilt: (p.headTilt ?? 0) + al.tilt + 4 * palm - 4 * shh,
    lean: (p.lean ?? 0) + 4 * shh - 3 * proud + 3 * palm, spine: (p.spine ?? 0) + 5 * shh + 5 * palm, shrug: 3 * proud,
    lid: blinks(frame, 6, SC.s3),
  };
};
export const vikX = (t: number) => vikPathX(t);
// ---- Part 3a camera: down with him, along the street with the run, onto the train (keys from his own path)
{
  const k = (t: number, dx: number, y: number, sy: number, sc: number, h = lens.h): Key6 => [t, vikPathX(t) + dx, y, sy, sc, h];
  KEYS.push(
    [EXIT0 + 0.45, 2470, -1180, 0.5, 1.2, 860],
    [DOWN0 + 0.4, 2280, -700, 0.5, 1.08, 560],
    [RUN0 + 0.05, 2080, -440, 0.52, 1.05, 300],
    k(RUN0 + 0.45, 250, -440, 0.52, 1.0), k(RUN0 + 0.85, 280, -450, 0.52, 1.0), k(RUN0 + 1.25, 300, -460, 0.52, 1.0),
    k(RUN_END + 0.05, 260, -490, 0.52, 1.05),
    k(ONBOARD + 0.25, 110, -510, 0.5, 1.25),
    k(SIT1 + 0.2, 40, -480, 0.5, 1.5),
    k(MORN[0] + 0.15, 30, -480, 0.5, 1.55), k(MORN[1] + 0.15, 30, -480, 0.5, 1.62), k(MORN[2] + 0.15, 30, -470, 0.5, 1.7),
    k(NOTH + 0.3, 40, -470, 0.5, 1.62), k(SC.shame, 40, -470, 0.5, 1.6), k(SC.shame + 0.4, 40, -470, 0.5, 1.6));
}
// Part 3a: his face, and once he leaves the ground, his legs, hips and lean (the leap, the landing, sitting down)
const vikPart3a = (t: number, frame: number, p: Pose, g: ReturnType<typeof gait>): Pose => {
  const m = MORN.filter((a) => t >= a - 0.1).length; // which morning (0 = before the first)
  const m2 = sm(t, MORN[1] - 0.18, MORN[1] + 0.1) * (1 - sm(t, MORN[2] - 0.18, MORN[2] + 0.1)), m3 = sm(t, MORN[2] - 0.18, MORN[2] + 0.1);
  const worry = sm(t, OPEN1 - 0.1, OPEN1 + 0.15) * (1 - sm(t, NOTH, NOTH + 0.25)), relief = sm(t, NOTH, NOTH + 0.3);
  const lkF = (q: number): P => q < DOWN0 ? [0.8, 0.3] : q < RUN0 - 0.05 ? [-0.7, 0.5] : q < ONBOARD ? [0.9, 0] : q < PICKP ? [0.7, 0.6]
    : q < NOTH ? (m <= 1 ? [0.4 * Math.sin(q * 7), 0.5] : m === 2 ? [0.15, 0.35] : [0.5 * Math.sin(q * 9), 0.55]) : [0.15, -0.05];
  const out: Pose = {
    look: smoothP(lkF, t), eyes: relief > 0.5 ? 'half' : m === 3 && t < NOTH ? 'half' : 'open', mouth: relief > 0.4 ? 'smirk' : t > ONBOARD - 0.05 && t < ONBOARD + 0.3 ? 'O' : 'rest',
    browL: {lift: 0.15 + 0.45 * worry, tilt: 10 * worry}, browR: {lift: 0.2 + 0.45 * worry, tilt: 10 * worry},
    headNod: (p.headNod ?? 0) + 5 * m2 * worry - 4 * relief, headTilt: (p.headTilt ?? 0) + (2 - 7 * m3) * worry + 4 * relief,
  };
  if (t < RUN_END) return out;
  const fl = clamp01((t - RUN_END) / FLIGHT), tuck = Math.sin(Math.PI * fl), k0 = sm(t, RUN_END, RUN_END + 0.08);
  const fL = g.legs.legL.foot ?? [-16, 0], fR = g.legs.legR.foot ?? [16, 0];
  const land = t > ONBOARD ? Math.sin(Math.PI * clamp01((t - ONBOARD) / 0.24)) : 0, sitK = sm(t, SIT0, SIT1), onK = sm(t, ONBOARD, SIT1);
  const ride = t > ONBOARD ? 1 : 0; // the car rocks a little
  return {
    ...out,
    legL: {hip: 0, knee: 0, foot: t < ONBOARD ? [lerp(fL[0], -30, k0), lerp(fL[1], 0, k0) - 75 * tuck] : [lerp(-30, -34, sm(t, ONBOARD, ONBOARD + 0.1)), 0]},
    legR: {hip: 0, knee: 0, foot: t < ONBOARD ? [lerp(fR[0], 34, k0), lerp(fR[1], 0, k0) - 95 * tuck] : [lerp(34, 38, sm(t, ONBOARD, ONBOARD + 0.1)), 0]},
    pelvis: t < ONBOARD ? [0, lerp(g.dip, 0, k0) + 22 * tuck] : [-22 * sitK, 46 * land * (1 - sitK) + 112 * sitK + 2 * ride * Math.sin(t * 19)],
    lean: lerp(g.lean, -3 - 4 * relief + 3 * m2 * worry, onK) + 9 * land + 1.1 * ride * Math.sin(t * 11),
    spine: lerp(g.spine, 3 - 6 * relief + 4 * m2 * worry, onK),
  };
};
const lever = (t: number) => {
  if (t < PULL0) return 0;
  if (t < PULL1) return ease((t - PULL0) / (PULL1 - PULL0)) * 1.05;
  if (t < REL) return 1.05 - 0.05 * sm(t, PULL1, REL);
  const q = t - REL;
  return Math.max(0, Math.exp(-5 * q) * Math.cos(9 * q)); // springs back up, a small bounce
};
const sheetX = (t: number) => lerp(PRESS - 20, SHEET_END[0], ease((t - (PULL1 - 0.05)) / 0.28));
// the run: the rig sinks the hips as far as a long stride's feet need (reachFeet), which can jump between frames; so in
// the run the hips take the most it needs over the neighbouring frames, smoothed (they sink ahead of the stride, never snap)
const rigNeed = (q: number) => { const g = vikGait(q); const pz = body16('off', {legL: g.legs.legL, legR: g.legs.legR, pelvis: [0, g.dip], turn: g.dir * g.env}); return (pz.pelvis ?? [0, 0])[1]; };
const runPelvis = (t: number) => { let s = 0, w = 0; for (let i = -4; i <= 4; i++) { let m = -1e9; for (let j = -3; j <= 3; j++) m = Math.max(m, rigNeed(t + (i + j) / 30)); const k = 5 - Math.abs(i); s += m * k; w += k; } return s / w; };
const vikP1 = (t: number, frame: number) => {
  const g = vikGait(t), x = vikPathX(t);
  const fl = clamp01((t - RUN_END) / FLIGHT);
  const y = t >= RUN_END ? (t < ONBOARD ? lerp(0, CAR_FLOOR, ease(fl)) - 80 * Math.sin(Math.PI * fl) : CAR_FLOOR) : t >= RUN0 ? 0 : t >= DOWN0 ? (x > ST.stairFoot ? lerp(F, stairY(x), sm(t, DOWN0, DOWN0 + 0.14)) : 0)
    : t >= TOPV ? F : x > ST.stairFoot ? stairY(x) : 0; // on the stair, then the room's floor (the landing strip, the table)
  const look = t < SWAPLOOK ? 'plain' : 'off';
  // turn: reading (a little right), walks (side on), at the press (0.2, both hands show), behind the screen (front)
  const turnBase = t < WALK1 ? 0.15 : t < WALK3 - 0.1 ? 0.2 : t < BEHIND ? 0.2 : t < WALK4 - 0.1 ? 0 : t < CLIMB + 0.3 ? 0.3
    : t < TOPV ? lerp(0.3, 0.45, sm(t, STOP1 - 0.2, STOP1 + 0.1)) // on the stair: turned to the dealers below
      : t < WALKL + 0.3 ? 0 : lerp(0.15, 0.3, sm(t, R2.DOOR0, R2.DOOR0 + 0.3)) * (1 - sm(t, R2.POCKET, R2.POCKET + 0.4)) + 0.15 * sm(t, R2.POCKET, R2.POCKET + 0.4);
  // the body turns into a walk over ~0.5 s (the gait's own envelope ramps in 0.18 s: a turn that fast reads as a snap);
  // w = the walk's direction smoothed, so a reversal (the stair's top) turns him through facing us
  let wS = 0; for (let i = -5; i <= 5; i++) { const q = vikGait(t + i * 0.05); wS += (q.dir * q.env) / 11; }
  const turn0 = turnBase * (1 - Math.abs(wS)) + wS, turn = t > ONBOARD ? lerp(turn0, 0.22, sm(t, ONBOARD, SIT1)) : turn0;
  const lowerK = sm(t, LOWER, LOWER + 0.25), idea = sm(t, IDEA, IDEA + 0.2), fold = sm(t, FOLD, FOLD + 0.18);
  const pullK = t > PULL0 - 0.12 && t < REL + 0.25 ? Math.sin(Math.PI * clamp01((t - PULL0 + 0.12) / (REL + 0.25 - PULL0 + 0.12))) : 0;
  const stampK = t > STAMP - 0.2 && t < STAMP + 0.12 ? Math.sin(Math.PI * clamp01((t - STAMP + 0.2) / 0.32)) : 0;
  const al = alive(t, 4);
  const base = person16(look, t, frame, idea > 0.5 && t < WALK3 ? 'smile' : 'idle', turn, {});
  const pose: Pose = {
    ...base, ...g.legs,
    pelvis: [0, t > RUN0 - 0.2 && t < RUN_END + 0.1 ? lerp(g.dip, runPelvis(t), sm(t, RUN0 - 0.08, RUN0 + 0.06)) : g.dip + 26 * pullK + 14 * stampK],
    // the run's take-off: he leans into it before the first stride (the gait's own lean ramps in a frame)
    lean: lerp(g.lean, 12.3, sm(t, RUN0 - 0.35, RUN0 + 0.1) * (1 - sm(t, RUN0 + 0.3, RUN0 + 0.6))) + al.sway * 0.3 - 10 * pullK + 4 * stampK,
    spine: lerp(g.spine, 6.4, sm(t, RUN0 - 0.35, RUN0 + 0.15) * (1 - sm(t, RUN0 + 0.3, RUN0 + 0.6))) + 6 * stampK - 4 * pullK + 10 * (t < LOWER ? 1 : 1 - lowerK) * (t < WALK1 ? 1 : 0),
    headNod: (base.headNod ?? 0) + g.nod + al.nod + (t < LOWER ? 10 : 0) * (1 - lowerK),
    look: t < LOWER ? [0.15, 0.85] : t < IDEA + 0.3 ? [-0.9, 0.2] : t < WALK1 ? [0.2, 0] : t > PULL0 - 0.3 && t < STAMP + 0.2 ? [0.7, 0.4] : t > HANDOFF - 0.5 && t < HANDOFF + 0.5 ? ((k: number) => [0.7 - 0.1 * k, 0.6 * k] as P)(sm(t, HANDOFF - 0.5, HANDOFF - 0.28) * (1 - sm(t, HANDOFF + 0.25, HANDOFF + 0.47))) : [0.7, 0], // he looks down to Nik and back (eased)
    browR: {lift: 0.2 + 0.5 * idea * (1 - sm(t, WALK1 + 0.4, WALK1 + 0.8)), tilt: -12}, browL: {lift: 0.15, tilt: -6},
    mouth: idea > 0.5 && t < WALK1 + 0.6 ? 'smirk' : base.mouth,
    lid: blinks(frame, 4),
  };
  if (t > SC.s3) Object.assign(pose, vikFace2(t, frame, pose));
  if (t > EXIT0 - 0.3) Object.assign(pose, vikPart3a(t, frame, pose, g));
  const pz = body16(look, pose);
  if (process.env.DBGV && REC16.on) console.log('DBGV', (t * 30).toFixed(0), 'x', x.toFixed(1), 'u', g.u.toFixed(3), 'dip', g.dip.toFixed(1), 'lean', (pose.lean ?? 0).toFixed(1), 'spine', (pose.spine ?? 0).toFixed(1), 'pel', JSON.stringify(pz.pelvis), 'lift', pz.lift, 'head', headAt(look, pz, x).map((q) => q.toFixed(0)).join(','), 'feet', JSON.stringify([pose.legL?.foot, pose.legR?.foot].map((f) => f?.map((q) => Math.round(q)))));
  // ---- the hands: ONE continuous path each (motion17 chain): every key eases from where the hand is to a live target
  const free = (side: -1 | 1): Arm => { const a = gaitArm(g, side, (1 - 0.72 * sm(t, CLIMB2 - 0.3, CLIMB2) * (1 - sm(t, ATTABLE + 0.1, ATTABLE + 0.4))) * (1 - 0.65 * sm(t, EXIT0 - 0.1, EXIT0 + 0.3) * (1 - sm(t, RUN0 - 0.05, RUN0 + 0.4))) * (1 - 0.5 * sm(t, RUN0 + 0.1, RUN0 + 0.5)) * (t > RUN0 - 0.1 ? lerp(0.25, 1, sm(t, RUN0, RUN0 + 0.85)) : 1)); if (t > RUN0 - 0.1 && t < RUN0 + 0.7) a.el = lerp(10, a.el, sm(t, RUN0 - 0.05, RUN0 + 0.5)); return t > SC.s3 ? {...a, sh: a.sh + 2.5 * Math.sin(t * 1.7 + side), el: a.el + 3 * Math.sin(t * 1.3 + side)} : a; }; // walking swing (small on the stair), or hanging still (continuous in g.env)
  const freeHand = (side: -1 | 1): P => handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: free(side)}, x, side).p;
  const W = (p: P): P => [p[0], p[1] - y]; // world → his local y (on the stair)
  const ch = chestAt(look, pz, x, 20), head = headAt(look, pz, x), RV = SPEC.vik.headR;
  const outL = (): P => { const q = shoulderAt(look, pz, x, -1), L = SPEC.vik.upper + SPEC.vik.fore; return [q[0] - 0.93 * L, q[1] + 0.25 * L]; }; // round the outside, not past the shoulder
  // Part 3a: the folded paper on the bench (it rides with the car); the open paper's edges for each morning
  const benchP = (): P => [carRear(t) + SEAT + SKID + 150, -CAR_WALL - 28]; // the paper propped on the carriage's front rail
  const paperH = (i: number, side: -1 | 1): P => {
    const c: P = i === 0 ? [x + 6, ch[1] + 70] : i === 1 ? [x + 6, head[1] + 128] : i === 2 ? [x + 34, ch[1] + 96] : [x + 14, ch[1] + 150];
    return outFrom(look, pz, x, side, [c[0] + side * PAPER_HW, c[1] + (i === 2 ? side * 14 : 0)]);
  };
  // the room's table items are drawn on the table's plane: a hand reaches the spot that covers them on screen
  const vd = vikD(t), tabl = (p: P): P => { const q = reproj(camP1(t), [p[0], F + p[1]], R2.D_TABLE, vd); return [q[0], q[1] - y]; };
  const topG = (): P => { const q = R2.piece(t, 'up').p; return [q[0], q[1] - 60]; }; // fingers round the top piece's waist
  const legG = (): P => { const q = R2.piece(t, 'legs').p; return [q[0] - 10, q[1] - R2.LEGH + 2]; }; // the legs, at their deck
  const readR: P = [x + 100, -250 + 60 * lowerK], readL: P = [x - 100, -250 + 60 * lowerK];
  const handle = (p: P): P => W(reproj(camP1(t), [p[0], p[1] - 96], D_ITEMS, D_V));
  const leverP = (): P => { const e = leverEnd(lever(t)); return W(reproj(camP1(t), [PRESS + e[0], e[1]], D_PRESS, D_V)); };
  const hatPt = (): P => W(reproj(camP1(t), [ST.screen + 70 + STAND_HAT[0], STAND_HAT[1] - 26], D_ACT + 6, D_V));
  const sheet: P = [SHEET_END[0] + 30, PRESS_TRAY_Y], over: P = [SHEET_END[0] + 30, PRESS_TRAY_Y - 120];
  const keysR: HandKey[] = [
    {t: FOLD, d: 0.22, to: () => [ch[0] + 70, ch[1] + 110]}, // folds the paper in front of his waist (under his face)
    {t: FOLD + 0.26, d: 0.32, to: () => freeHand(1), free: true}, // the left hand has it: the right lets go
    {t: PULL0 - 0.46, d: 0.44, to: leverP}, // takes the lever (on his last step) and pulls it
    {t: REL, d: 0.22, to: () => handle(STAMP_REST)}, // lets go; the stamp's handle
    {t: ST_ON + 0.02, d: 0.2, to: () => handle(over)}, // lifts it over the sheet
    {t: STAMP - 0.1, d: 0.1, to: () => handle(sheet), e: easeIn3}, // down hard
    {t: STAMP + 0.06, d: 0.22, to: () => handle(STAMP_REST)}, // back to its place
    {t: ST_OFF + 0.02, d: 0.3, to: () => freeHand(1), free: true},
    {t: BEHIND - 0.46, d: 0.48, to: () => [head[0] + 10, head[1] - 50], via: () => [x + 280, -330]}, // the cap (on the last step), up in front of the shoulder
    {t: CAP + 0.04, d: 0.2, to: () => [head[0] - 40, head[1] - 110]}, // tossed back over the screen (it flies on from here)
    {t: CAP + 0.2, d: 0.18, to: hatPt}, // the homburg's crown on the stand
    {t: HG + 0.02, d: HAT1 - HG - 0.02, to: () => [head[0], head[1] - 70]}, // onto his head
    {t: HAT1 + 0.02, d: 0.5, to: () => [x + 30 + 4 * g.swing, -236 + g.dip], via: () => [x + 250, -340]}, // hand into his trouser pocket: a stroll, not a march,
    // ---- Part 2
    {t: TOPV - 0.55, d: 0.36, to: () => freeHand(1), free: true}, // out of the pocket on the last steps (he turns round at the top)
    {t: R2.LIFT1 - 0.36, d: 0.32, to: () => tabl(topG())}, // the model's top (reached on his last step)
    {t: R2.LIFT1, d: 0.01, to: () => tabl(topG())}, // lifts it onto the scale (the hand rides with it)
    {t: R2.PUT1 + 0.06, d: 0.34, to: () => [x + 120, -330], via: () => [x + 150, -420]}, // lets go, up and back: an open hand over the scale ("seven thousand tons")
    {t: R2.UPS[0] - 0.3, d: 0.42, to: () => freeHand(1), free: true},
    {t: R2.PALM0, d: 0.36, to: () => tabl(PALM_UP)}, // the open palm, up between their faces
    {t: R2.CASH0 - 0.2, d: 0.42, to: () => tabl(PALM_P)}, // lowered past the table's end, to take what is slid off it
    {t: R2.CASH0 + 0.24, d: 0.01, to: () => tabl(PALM_P)},
    {t: R2.POCKET - 0.1, d: 0.36, to: () => [ch[0] + 6, ch[1] + 10]}, // the envelope into his coat
    {t: R2.POCKET + 0.32, d: 0.4, to: () => freeHand(1), free: true},
    // ---- Part 3a: sitting down, the hand finds the paper on the bench; then the paper, two hands, each morning
    {t: SIT0 - 0.02, d: PICKP - SIT0 + 0.02, to: benchP},
    {t: PICKP + 0.02, d: 0.3, to: () => paperH(0, 1)},
    {t: MORN[1] - 0.2, d: 0.3, to: () => paperH(1, 1)},
    {t: MORN[2] - 0.2, d: 0.3, to: () => paperH(2, 1)},
    {t: NOTH + 0.02, d: 0.45, to: () => paperH(3, 1)},
  ];
  const holdR = (t > PULL0 - 0.02 && t < REL) || (t > ST_ON && t < ST_OFF) || (t > CAP && t < CAP + 0.04) || (t > HG && t < HG + 0.04) || (t > R2.LIFT1 && t < R2.PUT1 + 0.06) || (t > R2.PALM0 + 0.3 && t < R2.POCKET - 0.1);
  const cR = chain(t, readR, keysR), qR = keysR[cR.last];
  // from the hat down into the walk the elbow keeps the side the walking arm bends to (no flip on the way)
  const poleR: P = sidePole(shoulderAt(look, pz, x, 1), cR.p, -1); // the elbow keeps the side the free (walking) arm bends to: no flip at a switch
  const shapeR: Hand2 = t > CAP + 0.06 && t < CAP + 0.18 ? 'open' : t > R2.PUT1 + 0.06 && t < R2.UPS[0] ? 'open'
    : t > R2.PALM0 - 0.1 && t < R2.TAKE ? (t > R2.RUB0 && t < R2.TAKE - 0.2 && Math.floor(frame / 4) % 2 ? 'pinch' : 'open') : 'grip';
  const gripR = () => grip(look, pz, x, cR.p, 1, poleR, shapeR, t > R2.PALM0 && t < R2.POCKET ? 70 : 0, holdR, 0.45);
  pz.armR = qR?.free && cR.k >= 1 ? free(1) : gripR();
  if (process.env.DBG17 && REC16.on) console.log('DBG', (t * 30).toFixed(0), 'p', cR.p.map((v) => v.toFixed(0)).join(','), 'free', freeHand(1).map((v) => v.toFixed(0)).join(','), 'hand', handAt(look, pz, x, 1).p.map((v) => v.toFixed(0)).join(','), 'x', x.toFixed(0), 'turn', (pz.turn ?? 0).toFixed(2), 'last', cR.last, cR.k.toFixed(2));
  const rh = handAt(look, pz, x, 1).p; // the paper hangs from the right hand: the left hand holds its left part
  const pileT = (): P => handle([SHEET_END[0] - 6, PRESS_TRAY_Y + 40]); // the hand at the pile's edge: the pile rises clear of the tray
  const carry = (): P => [x + 64 + 6 * g.swing, -300 + g.dip];
  const keysL: HandKey[] = [
    {t: FOLD + 0.02, d: 0.22, to: () => [rh[0] - 26, rh[1] + 6]}, // meets the right hand at the folded paper
    {t: FOLD + 0.28, d: 0.36, to: () => [x + 30, -250 + 0.5 * g.dip]}, // carried at his near side (with his body, not swinging)
    {t: PUT0, d: 0.3, to: () => handle([PAPER_T[0], PRESS_TRAY_Y + 80])}, // laid on the end of the table
    {t: PUT0 + 0.34, d: 0.4, to: () => freeHand(-1), free: true},
    {t: PICK - 0.3, d: 0.3, to: pileT}, // the pile of letters, from beside the press
    {t: PICK + 0.02, d: 0.26, to: carry},
    {t: HANDOFF - 0.34, d: 0.3, to: () => W(HAND_V())}, // held out to Nik
    {t: HANDOFF + 0.04, d: 0.32, to: () => freeHand(-1), free: true},
    // ---- Part 2
    {t: R2.SH0 - 0.1, d: 0.4, to: () => { const q = shoulderAt(look, pz, x, -1); return [q[0] - 105, head[1] + RV * 0.6]; }, via: outL}, // a finger up by his mouth: a secret (on the lips the arm snaps: rule 4)
    {t: R2.SH1 - 0.1, d: 0.46, to: () => freeHand(-1), via: outL, free: true},
    {t: R2.LIFT1 - 0.4, d: 0.36, to: () => tabl(legG())}, // the model's legs (the left hand, across in front of him)
    {t: R2.LIFT1 - 0.04, d: 0.01, to: () => tabl(legG())},
    {t: R2.PUT2 + 0.06, d: 0.4, to: () => freeHand(-1), free: true},
    {t: R2.LIP0 - 0.1, d: 0.36, to: () => { const q = shoulderAt(look, pz, x, -1); return [q[0] - 105, head[1] + RV * 0.6]; }, via: outL}, // the finger up again: not a word to anyone
    {t: R2.LIPEND + 0.12, d: 0.44, to: () => freeHand(-1), via: outL, free: true},
    {t: R2.TIPHAT - 0.16, d: 0.6, to: () => outFrom(look, pz, x, -1, [head[0] - 8, head[1] - RV * 0.8]), via: outL}, // he paid: Vik touches his hat's brim
    {t: R2.TIPHAT + 0.4, d: 0.4, to: () => freeHand(-1), via: outL, free: true},
    // ---- Part 3a: the left hand takes the paper's other edge as it opens
    {t: OPEN0, d: 0.3, to: () => paperH(0, -1)},
    {t: MORN[1] - 0.17, d: 0.3, to: () => paperH(1, -1)},
    {t: MORN[2] - 0.17, d: 0.3, to: () => paperH(2, -1)},
    {t: NOTH + 0.05, d: 0.45, to: () => paperH(3, -1)},
  ];
  const holdL = (t > FOLD + 0.22 && t < PUT0 + 0.3) || (t > PICK && t < PICK + 0.02) || (t > HANDOFF - 0.04 && t < HANDOFF + 0.04) || (t > R2.LIFT1 && t < R2.PUT2 + 0.06);
  const cL = chain(t, [rh[0] - 200, rh[1]], keysL), qL = keysL[cL.last];
  const shapeL: Hand2 = (t > R2.SH0 && t < R2.SH1) || (t > R2.LIP0 && t < R2.LIPEND + 0.1) ? 'point' : 'grip';
  const gripL = () => grip(look, pz, x, cL.p, -1, [-0.4, 0.9], shapeL, 0, holdL || cL.last < 0, 0.45);
  pz.armL = qL?.free && cL.k >= 1 ? free(-1) : gripL();
  const hasPile = t > PICK && t < HANDOFF;
  const hat = look === 'off' ? t > HAT1 : t < CAP + 0.02;
  const hands = [handAt(look, pz, x, -1).p, handAt(look, pz, x, 1).p] as const;
  return {x, y, d: vd, look, pz, hands, hasPile, paper: t < FOLD + 0.24, paperL: t >= FOLD + 0.24 && t < PUT0 + 0.3, pocket: sm(t, PUT0 + 0.1, PUT0 + 0.3), fold, hat, up: (s: -1 | 1) => upr(look, pz, x, s)};
};
const PAPER_HW = 125; // half the open paper's width (his hands at its edges)
const handleRest = (t: number): P => reproj(camP1(t), [STAMP_REST[0], STAMP_REST[1] - 96], D_ITEMS, D_V);

// =====================================================================================================================
// Nik and the dealers
// =====================================================================================================================
// the pile changes hands here: Vik's plane (his hand) and the same spot on screen in Nik's plane (Nik's hand)
const HAND_V = (): P => [VSTOP + 62, -196]; // low enough for Nik (his chest), out in front of Vik's near hand
const NIK_IN0 = 21.45, NIK_IN = ST.stairFoot - 110, USHER = 22.15, NIK_EXIT = 22.95; // then back out of the side door to his work // Part 2: he leads them in, stops by the stair's foot, ushers them up
const nikG = (t: number) => gait(t, NIKX, [[NIKRUN0, NIK_OUT, NIK_STEPS, NIK_STEP], [NIK_IN0, NIK_IN, 6, 0.14], [NIK_EXIT, ST.doorL[0] - 200, 3, 0.14]], {who: 'nik', run: true});
const nik = (t: number, frame: number) => {
  const g = nikG(t), x = g.x, cam = camP1(t);
  // he turns into the run (and out of it) over ~0.4 s: the gait envelope smoothed, as for Vik
  let wS = 0; for (let i = -4; i <= 4; i++) { const q = nikG(t + i * 0.05); wS += (q.dir * q.env) / 9; }
  const tb = t < NIK_IN0 ? lerp(-0.65, 0.25, sm(t, NIKRUN0, ARRIVE)) : lerp(0.25, 0.4, sm(t, USHER - 0.4, USHER)); // by the stair: turned to the dealers
  const turn = tb * (1 - Math.abs(wS)) + wS;
  const al = alive(t, 2);
  const base = person16('nik17', t, frame, t > ARRIVE ? 'smile' : 'idle', turn, {});
  const wait = 1 - sm(t, NIKRUN0 - 0.3, NIKRUN0); // waiting for Vik: an eager rock on his toes
  const rock = wait * Math.sin(t * 2 * Math.PI * 1.6);
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip - 5 * wait * Math.max(0, rock)], lean: g.lean + al.sway + 3 * rock, spine: g.spine, headNod: (base.headNod ?? 0) + g.nod + 1.6 * al.nod,
    look: t < NIKRUN0 ? [-0.7, -0.6] : t < ARRIVE - 0.1 ? [0.8, 0] : t < NIK_IN0 + 0.05 ? [0.5 * Math.sin(Math.PI * clamp01((t - ARRIVE) / 0.7)) - 0.2, -0.1] : t < USHER - 0.3 ? [-0.8, 0] : t < NIK_EXIT - 0.1 ? [0.8, -0.3] : [-0.8, 0], lid: blinks(frame, 2)};
  const pz = body16('nik17', pose);
  // right hand: up for the pile (meets Vik's hand on screen); as he sets off he tucks it into his LEFT hand at his chest
  // (the near hand once he faces right, so the pile stays in sight); the left hand holds it out to the dealers
  const take = (): P => reproj(cam, HAND_V(), D_V, 100);
  const tuck = (): P => [x + 62, -104 + 0.5 * g.dip]; // held out in front: the hand and forearm show under the letters // held against his tummy: well clear of both shoulders (no reach jitter)
  const freeH = (side: -1 | 1): P => handAt('nik17', {...pz, [side < 0 ? 'armL' : 'armR']: side > 0 && t > NIK_IN0 ? gaitArm({...g, run: false}, side, 0.35) : gaitArm(g, side)}, x, side).p;
  const cR = chain(t, [x + 30, -70], [
    {t: HANDOFF - 0.34, d: 0.3, to: take},
    {t: HANDOFF + 0.04, d: 0.26, to: tuck},
    {t: ARRIVE - 0.2, d: 0.36, to: () => [x + 34, -82 + 0.5 * g.dip]}, // both hands carry the pile as he runs; he stops, the right hand drops to his side
    {t: USHER - 0.1, d: 0.32, to: () => [x + 110, -150]}, // "this way, up": an open hand to the stair
    {t: NIK_EXIT - 0.58, d: 0.32, to: () => freeH(1)}, // down to his side, then free (before he turns to go)
  ]);
  const cL = chain(t, freeH(-1), [
    {t: TUCK - 0.26, d: 0.26, to: tuck},
    {t: ARRIVE - 0.22, d: 0.34, to: () => PILE_OUT},
    {t: ARRIVE + GIVE[2] - 0.34, d: 0.3, to: () => PILE_HI},
    {t: ARRIVE + GIVE[2] + 0.12, d: 0.34, to: () => PILE_OUT},
  ]);
  const heldR = t > HANDOFF - 0.04 && t < HANDOFF + 0.04;
  pz.armR = t > NIK_EXIT - 0.26 ? gaitArm({...g, run: false}, 1, 0.35) : grip('nik17', pz, x, cR.p, 1, [0.5, 0.8], t < HANDOFF - 0.04 || (t > USHER - 0.1 && t < NIK_EXIT - 0.3) ? 'open' : 'grip', 0, heldR, 0.45); // out of the door: a free swing
  pz.armL = t < TUCK - 0.26 ? gaitArm(g, -1) : grip('nik17', pz, x, cL.p, -1, [-0.5, 0.8], 'grip', 0, false, 0.45);
  const left = DEAL.length + 1 - DEAL.filter((_, i) => t > ARRIVE + GIVE[i]).length;
  return {x, pz, left, hasPile: t > HANDOFF, inLeft: t > TUCK, up: (s: -1 | 1) => upr('nik17', pz, x, s)};
};
// ---------------------------------------------------------------------------------------------------------------------
// Part 2: the room's acting for the four dealers (idx 0 = d3, who was waiting; 1 yd, 2 d1, 3 d2 = the doubter): a gasp at
// the scale, a hand up each in turn ("highest bidder"), a finger to the lips each in turn, then they watch the model.
// d2 holds his letter to the lamp, frowns at the seal, looks at Vik; the palm; he relaxes and slides the envelope across.
// ---------------------------------------------------------------------------------------------------------------------
// a hand target near the face kept at least k arm-lengths from its shoulder (the rig cannot fold an arm tighter: inside
// that a hand snaps). The finger then sits beside the mouth, not on it.
const outFrom = (look: string, pz: Pose, x: number, side: -1 | 1, p: P, k = 0.62): P => {
  const S = SPEC[whoOf16(look as Look16)], sh = shoulderAt(look as Look16, pz, x, side), L = S.upper + S.fore;
  const v: P = [p[0] - sh[0], p[1] - sh[1]], n = Math.hypot(v[0], v[1]) || 1;
  return n >= k * L ? p : [sh[0] + (v[0] / n) * k * L, sh[1] + (v[1] / n) * k * L];
};
// a look that turns over ~0.3 s instead of snapping (the head follows the look)
const smoothP = (f: (t: number) => P, t: number): P => { let a = 0, b = 0; for (let i = -4; i <= 4; i++) { const q = f(t + i * 0.04); a += q[0] / 9; b += q[1] / 9; } return [a, b]; };
const ARRIVED = (idx: number) => idx === 0 ? 0 : UP[idx - 1].land[0] + UP[idx - 1].land[1] * UP[idx - 1].land[2];
const TABLE_END: P = [RM.X1 - 4, RM.TOP - 12], EDGE: P = [RM.X1 + 30, RM.TOP - 12]; // where d2 lays the envelope, where it tips off
const roomAct = (look: string, idx: number, t: number, frame: number) => {
  const who = whoOf16(look), Rh = SPEC[who].headR, cam = camP1(t);
  const gT = Math.max(R2.GASP + 0.05 * idx, ARRIVED(idx) + 0.04);
  const gasp = sm(t, gT, gT + 0.32) * (1 - sm(t, R2.UPS[idx] - 0.3, R2.UPS[idx]));
  const upK = sm(t, R2.UPS[idx] - 0.06, R2.UPS[idx] + 0.14) * (1 - sm(t, R2.DOWN, R2.DOWN + 0.2));
  const lipK = sm(t, R2.LIPS[idx] - 0.06, R2.LIPS[idx] + 0.14) * (1 - sm(t, R2.LIPEND + 0.1 * idx, R2.LIPEND + 0.1 * idx + 0.3));
  const doubter = idx === 3;
  const atLamp = doubter ? sm(t, R2.DOUBT0, R2.DOUBT0 + 0.35) * (1 - sm(t, R2.ATVIK + 0.4, R2.ATVIK + 0.7)) : 0;
  const doubt = doubter ? sm(t, R2.DOUBT0, R2.DOUBT0 + 0.3) * (1 - sm(t, R2.RELAX - 0.05, R2.RELAX + 0.2)) : 0;
  const relax = doubter ? sm(t, R2.RELAX, R2.RELAX + 0.3) : 0, smile = doubter ? sm(t, R2.SMILE, R2.SMILE + 0.25) : 0;
  const reach = doubter ? sm(t, R2.SLIDE0 - 0.45, R2.SLIDE0) * (1 - sm(t, R2.TAKE, R2.TAKE + 0.4)) : 0;
  // where they look: the stair's top as the others come up; the scale; Vik; (d2) the lamp, Vik, palm, letter, palm
  const lkF = (t: number): P => doubter && t > R2.DOUBT0 - 0.1
    ? (t < R2.ATVIK ? [-0.8, -0.5] : t < R2.LOOKS[0] ? [-0.9, -0.1] : t < R2.LOOKS[1] ? [-0.8, 0.8] : t < R2.LOOKS[2] ? [-0.3, 0.6] : t < R2.SMILE + 0.4 ? [-0.8, 0.8] : t < R2.TAKE + 0.4 ? [-0.8, 0.3] : [-0.8, -0.1])
    : t < gT ? (idx === 0 ? [0.8, -0.1] : [-0.7, -0.1]) : t < R2.UPS[0] - 0.2 ? [idx === 0 ? 0.6 : -0.6, 0.5] : t < R2.LIPEND + 0.6 ? [idx === 0 ? 0.8 : -0.8, -0.05]
      : [idx === 0 ? 0.5 : -0.5, 0.5 + 0.1 * Math.sin(t * 0.9 + idx)]; // the others admire the model on the scale
  const lk = smoothP(lkF, t);
  const face: Pose = {
    eyes: atLamp > 0.5 ? 'half' : 'open', mouth: smile > 0.4 ? 'smirk' : doubt > 0.4 ? 'frown' : gasp > 0.4 ? 'O' : upK > 0.4 ? 'AI' : 'rest',
    browL: {lift: 0.1 + 0.4 * gasp, tilt: 14 * doubt}, browR: {lift: 0.2 + 0.4 * gasp + 0.3 * doubt * sm(t, R2.ATVIK, R2.ATVIK + 0.15), tilt: 10 * doubt},
    headTilt: -5 * doubt,
  };
  const ch = (pz: Pose, x: number) => chestAt(look as Look16, pz, x, 10);
  const head = (pz: Pose, x: number) => headAt(look as Look16, pz, x);
  const tabl = (p: P, y: number, d: number): P => { const q = reproj(cam, [p[0], F + p[1]], R2.D_TABLE, d); return [q[0], q[1] - y]; };
  const fs = (idx === 0 ? 1 : DEAL[idx - 1].side > 0 ? 1 : -1) as -1 | 1; // the free hand's side
  const keysFree = (freeH: () => P, pz: Pose, x: number, y: number, d: number): HandKey[] => {
   const shp = shoulderAt(look as Look16, pz, x, fs), L = SPEC[who].upper + SPEC[who].fore, out = (): P => [shp[0] + fs * 0.8 * L, shp[1] + 0.1 * L]; // round the outside, not past the shoulder
   return [
    {t: R2.UPS[idx] - 0.16, d: 0.38, to: () => outFrom(look, pz, x, fs, [x + fs * 105, head(pz, x)[1] - Rh * 0.4]), via: out}, // a hand up beside his face: a bid
    {t: R2.DOWN + 0.04 * idx, d: 0.42, to: freeH, via: out, free: true},
    // "not a word to anyone": each nods in turn (staged simply: a finger to the lips snapped the arm, rule 4)
    ...(doubter ? [
      {t: R2.CASH0 - 0.2, d: 0.3, to: () => [ch(pz, x)[0] + 10, ch(pz, x)[1] + 26]}, // into his jacket
      {t: R2.CASH0 + 0.12, d: 0.38, to: () => tabl(TABLE_END, y, d), via: () => [ch(pz, x)[0] - 40, ch(pz, x)[1] + 110]}, // the envelope out, down and round, laid on the table's corner
      {t: R2.SLIDE0, d: R2.SLIDE1 - R2.SLIDE0, to: () => tabl(EDGE, y, d)}, // slid across to the edge
      {t: R2.TAKE, d: 0.7, to: freeH, via: out, free: true},
    ] as HandKey[] : []),
  ]; };
  const keysLetter = (pz: Pose, x: number): HandKey[] => doubter ? [
    {t: R2.DOUBT0 - 0.1, d: 0.5, to: () => [RM.LX + 120, RM.TOP - 250], via: () => [x - 190, -330]}, // held up to the lamp (round the outside)
    {t: R2.ATVIK + 0.35, d: 0.5, to: () => [x - 34, -215]}, // lowered to his side (out of the way of Vik's palm)
    {t: R2.SMILE + 0.05, d: 0.55, to: () => [x - 26, -170]}, // relieved: down to his side (low, the other hand passes over it)
  ] : [];
  const holding = doubter && t > R2.CASH0 + 0.1 && t < R2.SLIDE1 + 0.02;
  const shapeFree = (tt: number): Hand2 => (tt > R2.UPS[idx] - 0.1 && tt < R2.DOWN + 0.1 ? 'open' : holding ? 'grip' : 'relaxed');
  const holdFree = (tt: number) => doubter && tt > R2.SLIDE0 - 0.02 && tt < R2.SLIDE1;
  // the envelope: in d2's hand (CASH1 .. SLIDE1); tipping off the edge into Vik's palm (SLIDE1 .. TAKE); then Vik has it
  const env = doubter ? {held: holding, drop: t > R2.SLIDE1 && t < R2.TAKE ? lp2(EDGE, PALM_P, sm(t, R2.SLIDE1, R2.TAKE)) : null} : null;
  return {
    mood: 'smile' as Mood, look: lk, face, // one base pose throughout (a mood switch snaps the head); the face carries the expression
    lean: -3 * gasp - 4 * atLamp + 2 * doubt - 2 * relax + 3 * smile - 1 * reach + 2 * upK, spine: -4 * atLamp - 5 * reach,
    nod: -3 * gasp + 9 * lipK * Math.sin(Math.PI * clamp01((t - R2.LIPS[idx] + 0.06) / 0.5)) + (doubter ? 6 * (t > R2.LOOKS[0] && t < R2.SMILE ? 1 : 0) * sm(t, R2.LOOKS[0], R2.LOOKS[0] + 0.2) - 4 * atLamp : 0),
    shrug: 6 * gasp + 4 * upK + 7 * doubt - 10 * relax,
    keysFree, keysLetter, shapeFree, holdFree, env,
  };
};
// d3: the dealer who was already in the room (behind the table, left), reading his letter, waiting
const dealer3 = (t: number, frame: number) => {
  const look = 'd3', x = RM.D3X, r2 = roomAct(look, 0, t, frame);
  const al = alive(t, 9);
  const turn = 0.35 + 0.1 * sm(t, TOPV - 0.4, TOPV);
  const base = person16(look, t, frame, r2.mood, turn, {});
  const pose: Pose = {...base, lean: (base.lean ?? 0) + al.sway + r2.lean, spine: (base.spine ?? 0) + r2.spine, headNod: (base.headNod ?? 0) + 1.6 * al.nod + r2.nod + (t < TOPV - 0.5 ? 8 : 0) * (1 - sm(t, TOPV - 0.9, TOPV - 0.5)),
    shrug: r2.shrug, look: t < TOPV - 0.6 ? [0.2, 0.8] : r2.look, lid: blinks(frame, 17), ...r2.face};
  const pz = body16(look, pose);
  const readP: P = [x + 70, -285 + 3 * Math.sin(t * 1.1)];
  const cL = chain(t, readP, [{t: TOPV - 0.5, d: 0.5, to: () => [x - 50, -250]}]); // reading; lowers it as Vik comes up
  pz.armL = grip(look, pz, x, cL.p, -1, sidePole(shoulderAt(look, pz, x, -1), cL.p, 1), 'grip', 0, false, 0.45);
  const restA: Arm = {sh: 6 + 2.5 * Math.sin(t * 1.5), el: 10 + 3 * Math.sin(t * 1.1)}, rest = (): P => handAt(look, {...pz, armR: restA}, x, 1).p;
  const kf = r2.keysFree(rest, pz, x, F, R2.D_UP.d3), cf = chain(t, rest(), kf), qf = kf[cf.last];
  pz.armR = cf.last < 0 || (qf?.free && cf.k >= 1) ? restA : grip(look, pz, x, cf.p, 1, sidePole(shoulderAt(look, pz, x, 1), cf.p, -1), r2.shapeFree(t), 0, false, 0.45);
  return {x, pz, up: (s: -1 | 1) => upr(look, pz, x, s)};
};
// Part 2: the way up. [lobby walk to the stair's foot, the climb, the landing walk to their spot]; d1 is short (runs)
type Up = {walk: [number, number, number, boolean?]; climb: [number, number, number]; land: [number, number, number]; dUp: number};
const UP: Up[] = [
  {walk: [22.35, 4, 0.3], climb: [23.6, 9, 0.18], land: [25.25, 2, 0.28], dUp: 125}, // d2: first up behind Vik, furthest along
  {walk: [21.95, 16, 0.13], climb: [24.05, 12, 0.15], land: [25.88, 5, 0.15], dUp: 115}, // d1
  {walk: [23.75, 5, 0.26], climb: [25.15, 9, 0.165], land: [26.67, 1, 0.28], dUp: 117}, // yd (the young dealer of frame 0): last up, nearest the table: the doubter
];
const dealerGait = (i: number, t: number) => {
  const q = DEAL[i], u = UP[i], who = whoOf16(q.look), got = ARRIVE + GIVE[i];
  const segs: [number, number, number, number][] = [[got - 0.62, q.to, 2, 0.26], [u.walk[0], ST.stairFoot, u.walk[1], u.walk[2]]];
  const g0 = gait(t, q.x, segs, {who, run: t < u.climb[0] && t > u.walk[0] && Boolean(u.walk[3])});
  if (t < u.climb[0]) return {g: g0, y: 0, phase: 0};
  const extra: [number, number, number, number][] = q.look === 'yd' ? [[R2.CASH0 + 0.1, RM.SPOT.yd - 60, 1, 0.3], [R2.TAKE + 0.35, RM.SPOT.yd, 1, 0.3]] : []; // the doubter: a step to the table's end with the cash, and back
  const g1 = gait(t, ST.stairFoot, [[u.climb[0], TOPX, u.climb[1], u.climb[2]], [u.land[0], RM.SPOT[q.look], u.land[1], u.land[2]], ...extra], {who});
  return {g: g1, y: stairY(g1.x), phase: t < u.land[0] ? 1 : 2};
};
const climbEnd = (i: number) => UP[i].climb[0] + UP[i].climb[1] * UP[i].climb[2];
const dealerD = (i: number, t: number) => {
  const q = DEAL[i], u = UP[i];
  const wEnd = u.walk[0] + u.walk[1] * u.walk[2], dW = i === 2 ? 104 : q.d; // d2 walks nearer (in front of the stair, not through yd)
  return t < u.climb[0] ? lerp(lerp(q.d, dW, sm(t, u.walk[0], u.walk[0] + 0.5)), D_UP.climb, sm(t, wEnd - 0.15, Math.max(wEnd + 0.05, u.climb[0]))) : lerp(D_UP.climb, u.dUp, sm(t, climbEnd(i), u.land[0] + 0.3));
};
const dealer = (i: number, t: number, frame: number) => {
  const q = DEAL[i], got = ARRIVE + GIVE[i], cam = camP1(t), who = whoOf16(q.look);
  const dg = dealerGait(i, t), g = dg.g, x = g.x, y = dg.y, d = dealerD(i, t), up = t > climbEnd(i);
  const arrived = UP[i].land[0] + UP[i].land[1] * UP[i].land[2];
  // they look round as Nik comes running, lean in, reach, take a letter from his pile, lift it to read
  let wS = 0; for (let k = -5; k <= 5; k++) { const qg = dealerGait(i, t + k * 0.05).g; wS += (qg.dir * qg.env) / 11; }
  const base0 = lerp(-0.5 * q.side, -0.25 * q.side, sm(t, ARRIVE - 0.5, ARRIVE));
  const turnBase = t < SC.s3 ? base0 : t < arrived ? lerp(base0, 0, sm(t, SC.s3, SC.s3 + 0.8)) : -0.35; // in the room: turned to the table
  const turn = turnBase * (1 - Math.abs(wS)) + wS;
  const al = alive(t, 5 + i);
  const r2 = t > SC.s3 ? roomAct(q.look, i + 1, t, frame) : null;
  const base = person16(q.look, t, frame, r2?.mood ?? (t > got ? 'smile' : 'idle'), turn, {});
  const lean = -6 * q.side * sm(t, got - 0.3, got) * (1 - sm(t, got + 0.05, got + 0.45));
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip], lean: (base.lean ?? 0) + lean + al.sway + g.lean + (r2?.lean ?? 0), spine: (base.spine ?? 0) + g.spine + (r2?.spine ?? 0),
    headNod: (base.headNod ?? 0) + 1.6 * al.nod + g.nod + (r2?.nod ?? 0), shrug: r2?.shrug ?? 0,
    look: r2?.look ?? (t > SC.s3 + 0.2 ? (g.env > 0.3 ? [g.dir * 0.8, -0.1] : [-0.6, -0.4]) : [-0.8 * q.side, t > got ? 0.4 : 0.1]), lid: blinks(frame, 11 + i),
    ...(r2?.face ?? {})};
  const pz = body16(q.look, pose);
  const side: -1 | 1 = q.side > 0 ? -1 : 1; // the arm on Nik's side: it holds the letter
  const meet = (): P => reproj(cam, MEET(i), 100, q.d);
  const short = q.look === 'd1', restP: P = [x + side * 40, short ? -78 : -235], readP: P = [x - side * (short ? 35 : 62), short ? -118 : -290]; // read in front of his own chest, away from Nik (the letter shows)
  const carry = (): P => [x - side * (short ? 30 : 50) + (short ? 1.5 : 4) * g.swing, (short ? -112 : -270) + (short ? 0.2 : 0.5) * g.dip]; // carried up in front of him (the letter shows)
  const keys: HandKey[] = [{t: got - 0.32, d: 0.32, to: meet}, {t: got + 0.1, d: i === 1 ? 0.6 : 0.42, to: () => readP}, {t: UP[i].walk[0] - 0.1, d: 0.4, to: carry}, ...(r2 ? r2.keysLetter(pz, x) : [])];
  const c = chain(t, restP, keys);
  const pole = sidePole(shoulderAt(q.look, pz, x, side), c.p, side < 0 ? 1 : -1); // the elbow keeps its side as the hand crosses in front
  pz[side < 0 ? 'armL' : 'armR'] = grip(q.look, pz, x, c.p, side, pole, t > got - 0.08 ? 'grip' : 'open', 0, Math.abs(t - got) < 0.03, 0.45);
  // the other hand: free (swinging on the walk), then the room's gestures
  const fs = -side as -1 | 1, freeA0 = gaitArm(g, fs, (q.look === 'd1' ? 0.4 : 1) * (1 - 0.6 * sm(t, UP[i].climb[0] - 0.3, UP[i].climb[0]) * (1 - sm(t, UP[i].land[0] + UP[i].land[1] * UP[i].land[2] - 0.1, UP[i].land[0] + UP[i].land[1] * UP[i].land[2] + 0.2)))), freeA: Arm = t > SC.s3 ? {...freeA0, sh: freeA0.sh + 2.5 * Math.sin(t * 1.6 + i), el: freeA0.el + 3 * Math.sin(t * 1.2 + i)} : freeA0, freeH = (): P => handAt(q.look, {...pz, [fs < 0 ? 'armL' : 'armR']: freeA}, x, fs).p;
  if (t > SC.s3 && r2) {
    const kf = r2.keysFree(freeH, pz, x, y, d), cf = chain(t, freeH(), kf), qf = kf[cf.last];
    if (process.env.DBGF === q.look) console.log('DBGF', (t * 30).toFixed(0), cf.last, cf.k.toFixed(3), cf.p.map((v) => v.toFixed(0)).join(','), freeH().map((v) => v.toFixed(0)).join(','));
    const prev = pz[fs < 0 ? 'armL' : 'armR'], wIn = sm(t, SC.s3, SC.s3 + 0.5);
    const freeIn: Arm = prev && prev.sh !== undefined && wIn < 1 ? {...freeA, sh: lerp(prev.sh, freeA.sh ?? 0, wIn), el: lerp(prev.el ?? 0, freeA.el ?? 0, wIn)} : freeA;
    pz[fs < 0 ? 'armL' : 'armR'] = cf.last < 0 || (qf?.free && cf.k >= 1) ? freeIn : grip(q.look, pz, x, cf.p, fs, sidePole(shoulderAt(q.look, pz, x, fs), cf.p, fs < 0 ? 1 : -1), r2.shapeFree(t), 0, r2.holdFree(t), 0.45);
  } else if (t > SC.s3) pz[fs < 0 ? 'armL' : 'armR'] = freeA;
  void who; void up;
  return {x, y, d, pz, got: t > got, side, up: (s: -1 | 1) => upr(q.look, pz, x, s), env: r2?.env ?? null};
};
// =====================================================================================================================
// the clothes over the screen (the cap, then the brown jacket: thrown, they arc over and drape on its top edge)
// =====================================================================================================================
const thrown = (t: number, t0: number, p0: P, p1: P, h: number) => {
  const k = clamp01((t - t0) / 0.32);
  return {p: [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - h * Math.sin(Math.PI * k)] as P, a: -160 * k, k};
};
const CapProp: React.FC = () => <g><path d="M -40 0 Q -40 -34 0 -38 Q 40 -34 42 0 Z" fill="#5E4630" /><path d="M 30 -4 Q 60 -2 70 8 L 34 8 Z" fill="#4E3A26" /></g>;
const JacketProp: React.FC<{drape: number}> = ({drape}) => <g><path d={`M -70 0 L 70 0 L ${60 + 10 * drape} ${90 + 60 * drape} L ${-60 - 10 * drape} ${90 + 60 * drape} Z`} fill="#7A5A3E" /><path d={`M -70 0 L ${-90 - 10 * drape} ${60 + 70 * drape} L -60 ${70 + 40 * drape} Z M 70 0 L ${90 + 10 * drape} ${60 + 70 * drape} L 60 ${70 + 40 * drape} Z`} fill="#6A4C34" /><path d="M -14 0 L 0 40 L 14 0 Z" fill="#F0E8D8" /></g>;

// =====================================================================================================================
// THE SCENE
// =====================================================================================================================
export const scenePart1 = (t: number, frame: number): R17 => {
  const cam = camP1(t);
  if (t < SWAP) {
    // the scene-1 cast and set (they are tiny figures by the time the cast changes), the tower repainting
    const r = scene1(t, frame, {tower: towerEl(t)});
    return {...r, cam, card: false, close: false, fg: <Seasons t={t} />};
  }
  const v = vikP1(t, frame), p = painter(t, frame), n = nik(t, frame);
  const ds = DEAL.map((_, i) => dealer(i, t, frame)), d3 = dealer3(t, frame);
  const lev = lever(t), sx = sheetX(t);
  const sealed = t > STAMP, sq = t > STAMP ? Math.exp(-9 * (t - STAMP)) : 0;
  const flakeBig = t > SCR0 + 0.1 ? flutter(t - SCR0 - 0.1, [PX - 240, PY - 290], [-60, -40], {floor: 0, seed: 13, vt: 300}) : null;
  const landed = t > DN1 ? {x: FLAND[0], y: FLAND[1], a: 30} : null;
  const coins = Array.from({length: COINS}).map((_, i) => coinAt(t, i));
  const inBox = coins.filter((c) => c?.land).length;
  const cap = thrown(t, CAP, [v.x + 10, -560], [ST.screen - 90, -SCREEN_H - 6], 160), jack = thrown(t, JACK, [v.x, -470], [ST.screen + 40, -SCREEN_H - 4], 200);
  const skinV = skinOf(v.look);
  const pileEl = (w = 70) => <g>{[2, 1, 0].map((i) => <g key={i} transform={`translate(${i * 3} ${-i * 3})`}><GovLetter w={w} seal={i === 0 ? 1 : 1} squash={0} /></g>)}</g>;
  const body = (
    <Z>
      {towerEl(t)}
      <Prop16 x={0} d={TD - 2} name="pier" lit={false}><path d={rrectD(-7200, -150, 7340, 150, 6)} fill={C17P.stoneDk} /><path d={rrectD(-7200, -150, 7340, 18, 6)} fill={C17P.stone} /></Prop16>
      {street({id: 'p1', lever: lev, screenStand: {hat: t < HG + 0.02, cane: false}, table: false})}
      {roomProps(t, {env: ds[2].env?.drop ?? null})}
      {t > RUN0 - 0.5 ? <>{railsEl(4980, 22000)}{countryEls(t, sm(t, MORN[0] - 0.1, MORN[1]), vikPathX(42.3) + 400, 1 - sm(t, MORN[0] - 0.1, MORN[1] - 0.1))}{trainEls(carRear(t), carRear(t) - carRear(TR0), t, carV(t), 'p1')}</> : null}
      {t > RUN0 - 0.5 ? (() => { const [hl, hr] = v.hands, open = sm(t, OPEN0, OPEN1), held = sm(t, PICKP - 0.02, PICKP + 0.02);
        const a = hr[0] - hl[0], b = hr[1] - hl[1], dist = Math.hypot(a, b);
        // the paper waits half open, propped on the carriage's front rail, LE JOURNAL to camera (in view on "newspaper");
        // he takes it and opens it wide
        const bench: P = [carRear(t) + SEAT + SKID + 150, CAR_FLOOR - CAR_WALL - 20], inHand: P = [lerp(hr[0], (hl[0] + hr[0]) / 2, open), lerp(hr[1], (hl[1] + hr[1]) / 2, open) + v.y];
        const p: P = [lerp(bench[0], inHand[0], held), lerp(bench[1], inHand[1], held)], oD = lerp(0.55, 1, open);
        const w = lerp(230, (dist + 40) / (0.3 + 0.7 * oD), open);
        return <Prop16 x={p[0]} y={p[1]} d={lerp(106, v.d - 0.6, held)} name="paperV" lit={false}><g transform={`rotate(${(Math.atan2(b, a) * 180) / Math.PI * open - 6 * (1 - held)})`}><Paper17 w={w} open={oD} /></g></Prop16>; })() : null}
      <Cast16 look="d3" x={d3.x} y={F} d={D_UP.d3} name="d3" pose={d3.pz} ready holdL={<Held up={d3.up(-1)} skin={skinOf('d3')} dy={20}><GovLetter w={60} /></Held>} />
      {/* the painter's cradle, pots, and the flakes */}
      <Prop16 x={PX} y={PY} d={PD - 2} name="cradle"><Cradle L={1400} /></Prop16>
      <Prop16 x={PX + 110} y={PY} d={PD - 1} name="cpot"><PaintPot /></Prop16>
      <Prop16 x={0} d={PD + 3} name="plate"><JointPlate t={t} /></Prop16>
      <Cast16 look="paint" x={PX} y={PY} d={PD} name="painter" pose={p.pz} ready holdR={<Held up={p.up(1)} skin={skinOf('paint')}><Brush /></Held>} holdL={p.purse ? <Held up={p.up(-1)} skin={skinOf('paint')} dy={6}><Purse tip={p.tip} /></Held> : undefined} />
      <Prop16 x={0} d={PD - 3} name="flakes" lit={false}>
        {t > DN0 && t < DN1 ? (() => { const f = flakeAt(t); return <g transform={`translate(${f[0]} ${f[1]})`}><Flake a={t * 400} fl={t * 3} s={2.2} /></g>; })() : null}
        {landed ? <g transform={`translate(${landed.x} ${landed.y})`}><Flake a={landed.a} s={1.6} /></g> : null}
        {flakeBig && !flakeBig.down ? <g transform={`translate(${flakeBig.x} ${flakeBig.y})`}><Flake a={flakeBig.a} fl={flakeBig.fl} s={2.4} /></g> : null}
        {coins.map((c, i) => (c && !c.land ? <path key={i} d={circleD(c.x, c.y, 13)} fill={C17P.brass} stroke={C17P.brassDk} strokeWidth={3} /> : null))}
      </Prop16>
      <Prop16 x={BOX[0]} d={BOXD} name="box"><CoinBox n={inBox} /></Prop16>
      <Prop16 x={BOX[0] - 150} d={BOXD + 1} name="pots"><PaintPot /><g transform="translate(-100 0)"><PaintPot c="#5E6E7E" /></g></Prop16>
      {/* the press's sheet, pile and stamp (on the tray) */}
      <Prop16 x={0} d={D_ACT - 3} name="trayitems" lit={false}>
        <defs><clipPath id="outOfPress"><rect x={-20000} y={-3000} width={20000 + PRESS - 70} height={4000} /></clipPath></defs>
        {t >= PUT0 + 0.3 ? <g transform={`translate(${PAPER_T[0]} ${PRESS_TRAY_Y - 4}) scale(1 0.3)`}><Paper17 w={150} open={0.25} /></g> : null}
        {t < PICK ? <g transform={`translate(${SHEET_END[0]} ${PRESS_TRAY_Y})`}>{[0, 1, 2].map((i) => <path key={i} d={rrectD(-50, -6 - i * 5, 100, 5, 1)} fill={C17P.paper} stroke={C17P.paperDk} strokeWidth={1} />)}</g> : null}
        {t > PULL1 - 0.06 && t < PICK ? <g clipPath="url(#outOfPress)"><g transform={`translate(${sx} ${PRESS_TRAY_Y - 18}) scale(1 0.3)`}><GovLetter w={100} seal={sealed ? 1 : 0} squash={sq} /></g></g> : null}
        {t < ST_ON || t > ST_OFF ? <g transform={`translate(${STAMP_REST[0]} ${STAMP_REST[1]})`}><SealStamp /></g> : null}
      </Prop16>
      {/* the clothes over the screen */}
      <Prop16 x={0} d={D_ACT - 15} name="clothes" lit={false}>
        {t > CAP ? <g transform={`translate(${cap.p[0]} ${cap.p[1]}) rotate(${cap.k < 1 ? cap.a : -20})`}><CapProp /></g> : null}
        {t > JACK ? <g transform={`translate(${jack.p[0]} ${jack.p[1]}) rotate(${jack.k < 1 ? jack.a * 0.5 : 0})`}><JacketProp drape={jack.k} /></g> : null}
      </Prop16>
      <Cast16 look={v.look} x={v.x} y={v.y} d={v.d} name="vik" pose={v.pz} ready xtra={{hat: v.hat, fb: 4 * Math.sin(t * 2.4)}}
        holdR={v.paper ? <Held up={v.up(1)} skin={skinV} dx={-100 + 80 * v.fold} dy={0}><g transform={`translate(0 ${40 * v.pocket}) scale(1 ${1 - 0.8 * v.pocket})`}><Paper17 w={240} open={1 - 0.75 * v.fold} /></g></Held> : t > ST_ON && t < ST_OFF ? <Held up={v.up(1)} skin={skinV} dx={0} dy={96}><SealStamp /></Held> : t > HG + 0.02 && !v.hat ? <Held up={v.up(1)} skin={skinV} dx={0} dy={26}><Homburg /></Held> : t > R2.TAKE && t < R2.POCKET + 0.22 ? <Held up={v.up(1)} skin={skinV} dx={4} dy={-6}><CashEnvelope w={110} /></Held> : undefined}
        holdL={v.hasPile ? <Held up={v.up(-1)} skin={skinV} dx={0} dy={-16}><g transform={`scale(1 ${0.3 + 0.7 * sm(t, PICK, PICK + 0.32)})`}>{pileEl()}</g></Held> : v.paperL ? <Held up={v.up(-1)} skin={skinV} dx={-22} dy={4}><g transform={`scale(1 ${1 - 0.7 * v.pocket})`}><Paper17 w={150} open={0.25} /></g></Held> : undefined} />
      <Cast16 look="nik17" x={n.x} d={100} name="nik" pose={n.pz} ready holdR={n.hasPile && !n.inLeft ? <Held up={n.up(1)} skin={skinOf('nik17')} dx={0} dy={-40}>{pileEl(56)}</Held> : undefined} holdL={n.inLeft && n.left > 0 ? <Held up={n.up(-1)} skin={skinOf('nik17')} dx={0} dy={-40}>{pileEl(56)}</Held> : undefined} />
      {ds.map((q, i) => <Cast16 key={i} look={DEAL[i].look} x={q.x} y={q.y} d={q.d} name={DEAL[i].look} pose={q.pz} ready {...{[q.side < 0 ? 'holdR' : 'holdL']: q.env?.held ? <Held up={q.up(-q.side as -1 | 1)} skin={skinOf(DEAL[i].look)} dx={10}><CashEnvelope w={110} /></Held> : undefined}} {...{[q.side < 0 ? 'holdL' : 'holdR']: q.got ? <Held up={q.up(q.side)} skin={skinOf(DEAL[i].look)} dy={20}><GovLetter w={60} /></Held> : undefined}} />)}
    </Z>
  );
  return {world: 'champ', light: 'morning', cam, body, fg: <><Seasons t={t} /><Mornings t={t} at={MORN} w={W} h={H} /></>};
};
export const _p1 = {vikGait, SCREEN_AT, TRAY_AT, LEV, Hand: null as unknown as Hand2, HANDOFF, D_ACT};
// QA: the contact moments of Part 1 after scene 1, [time, duration]
export const HITS_P1: [number, number][] = [[RUN_END, 0.12], [ONBOARD, 0.26], [PULL1, 0.2], [STAMP, 0.22], [STK[0] + 0.12, 0.12], [STK[1] + 0.12, 0.12]]; // + the scraper biting the iron
