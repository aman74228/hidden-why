// Short #16 scene 4 (SC.s4 – SC.s5): the café street at blue evening. THE EXPLANATION.
//  "Nobody would take it"   three doors (baker, shopkeeper, banker), three head shakes, one camera move
//  "Until an old cook…"     Gus's café is EMPTY (chairs up, one bowl, one candle); he looks at the note, at Vik's proud
//                           face and worn cuffs, wipes a chair, serves; Vik pays with a bow
//  "stuck it in his window" the note pinned on the glass, the card under it; the till next to them
//  "By Friday"              the camera stays put while days pass in the window; one, then three stop and point; then
//                           the queue runs down the hill and round the corner; every chair full; coins into the till
//  "the next café"          two empty cafés, owners arms folded; they look at the queue, at each other, run to Vik
//                           holding out chairs; two more notes go up
// Nobody stands in front of the note, the card or the till: the queue is on the LEFT (door side), the pointers stand
// right of the window, Gus works beside the till, Vik's table is on the left.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, ellipseD, rrectD} from '../../flatgeo/style';
import {project} from '../camera';
import {lag} from '../motion';
import {path} from '../moves';
import {hash, kick, pendulum, toss} from '../physics';
import {CAFE, CafeBack, CafeCounter, CafeFront, CafeGlass, CafeTable, Card16, Chair, C16, Note, ShopDoor16, SlopeStreet, StreetLamp} from '../props16';
import {Extra16, Look16, SIX} from './costume16';
import {stride} from './Story14';
import {Cast16, Prop16, Z, body16, breath, person16, sm} from './kit16';
import {act, aim, blinks, handAt, palm, reproj, seqArm} from './h16';
import {T, TE, clamp01, duo, lerp, on} from './plan16';
import {R16} from './s16a';

const GD = 320; // Gus's café front (the glass is in this plane)
const GLASS = GD - 1;
const INT = {back: 600, gus: 480, counter: 440, table: 400, diner: 418};
const NOTE: P = [70, -255], CARD: P = [70, -165], TILL_X = 440;
const COUNTER_X = 440;
const GUS_HOME = 245;
const TABLE_V = -120; // Vik's table (the one with the bowl and the candle)
const TABLES = [{x: TABLE_V, d: INT.table}, {x: 80, d: INT.table + 30}, {x: -250, d: INT.table + 60}];
const DOOR_X = (CAFE.door.x0 + CAFE.door.x1) / 2; // Gus's door (left of the window)
const SHOPS = [{x: -1290, look: 'baker' as Look16, c: 2, at: T('nobody') + 0.05}, {x: -970, look: 'chin' as Look16, c: 1, at: T('would', 1) + 0.02}, {x: -650, look: 'banker' as Look16, c: 3, at: T('it', 1) - 0.02}];
const RIVALS = [{x: 1250, look: 'own1' as Look16, c: 2}, {x: 2400, look: 'own2' as Look16, c: 3}];
const D_ST = 150; // the street, in front of the fronts
// the street falls away to the left past the shops (downhill: the queue runs down it)
const HILL0 = -1150, SLOPE = 0.2;
export const g4 = (x: number) => (x < HILL0 ? (x - HILL0) * SLOPE : 0); // ground height (up +)
const DAY0 = T('by') - 0.05, DAYF = 6 / 30; // three days: dawn, noon, dusk, 6 frames each
const DAYS_END = DAY0 + 9 * DAYF;
const NEXT0 = T('so', 2);
const NOTE_R = [T('next', 0) + 0.85, T('next', 1) + 0.35]; // the two rival notes go up

// ---------- Vik ----------
const V_IN = TE('it', 1) + 0.3; // reaches Gus's door
const vikWalk = (t: number) => stride(t, SHOPS[0].x + 210, [
  [SHOPS[0].at + 0.16, SHOPS[1].x + 210, 2, 0.13], [SHOPS[1].at + 0.14, SHOPS[2].x + 210, 2, 0.13],
  [SHOPS[2].at + 0.18, DOOR_X, 3, 0.15],
], 26);
// legs on the slope: each planted foot sits on the ground under it (the body is placed at -g4(x) by the caller)
const onSlope = (st: ReturnType<typeof stride>) => ({
  legL: {...st.legs.legL, foot: [st.legs.legL.foot![0], st.legs.legL.foot![1] - (g4(st.x + st.legs.legL.foot![0]) - g4(st.x))] as P},
  legR: {...st.legs.legR, foot: [st.legs.legR.foot![0], st.legs.legR.foot![1] - (g4(st.x + st.legs.legR.foot![0]) - g4(st.x))] as P},
});
const IN_WALK = [V_IN + 0.15, TABLE_V - 90, 3, 0.22] as [number, number, number, number];
const vikIn = (t: number) => stride(t, DOOR_X, [IN_WALK], 24);
export const vik4 = (t: number, frame: number) => {
  const inside = t > V_IN + 0.12 && t < DAY0;
  const out = t >= NEXT0 - 0.1; // after Friday: out on his rounds, on the street by the rival cafés
  const st = out ? stride(t, 700, [[NEXT0 - 0.1, 1050, 3, 0.24]], 26) : inside ? vikIn(t) : vikWalk(t);
  const x = st.x, d = inside ? INT.table - 8 : D_ST;
  const showNote = sm(t, SHOPS[0].at - 0.25, SHOPS[0].at - 0.05); // holds the note out at each door
  const doorK = Math.max(...SHOPS.map((s) => 1 - sm(Math.abs(t - s.at), 0.1, 0.3))), atDoor = doorK > 0.5;
  const proud = sm(t, T('cook') - 0.1, T('cook') + 0.2) * (1 - sm(t, T('gave'), T('gave') + 0.2)); // Gus looks at his face: chin up
  const bow = sm(t, T('one') - 0.2, T('one') + 0.12) * (1 - sm(t, T('note') + 0.15, T('note') + 0.45));
  const chairs = out ? sm(t, T('took') - 0.05, T('took') + 0.2) : 0;
  const turn = inside ? act(t, [[V_IN, 0.6], [IN_WALK[0] + 0.6, 0.35, 0.25]]) : out ? act(t, [[NEXT0, 0.5], [T('took'), 0.6, 0.3]]) : 0.55;
  const pose: Pose = {
    turn, breathe: breath(t, 6), pelvis: [0, st.dip], ...onSlope(st),
    lean: (st.moving ? 4 : 0) + (x < HILL0 && !inside ? 3 : 0) - 3 * proud + 8 * bow * 0,
    spine: 28 * bow - 2 * doorK, headNod: 10 * bow - 6 * proud - 3 * doorK, shrug: 0,
    eyes: proud > 0.3 ? 'half' : 'open', mouth: chairs > 0.4 ? 'smirk' : 'rest', look: inside ? [0.6, -0.1] : [0.8, 0], lid: blinks(frame, 6),
    browL: {lift: 0.2, tilt: -4}, browR: {lift: 0.3, tilt: -8},
  };
  const pz = body16('emp', pose);
  const noteOut: P = [x + 120, -400 - 20 * doorK + st.dip];
  const give: P = [x + 130, -240];
  pz.armR = seqArm('emp', pz, 1, t, aim('emp', pz, x, [x + 50, -226], 1, [0.4, 1], 'relaxed'), [
    [SHOPS[0].at - 0.3, V_IN + 0.1, () => palm('emp', pz, x, noteOut, 1, [0.4, 1], 'pinch')],
    [V_IN + 0.5, T('note') + 0.2, () => palm('emp', pz, x, give, 1, [0.4, 1], 'pinch')],
  ], 0.12);
  pz.armL = aim('emp', pz, x, [x - 50 + (st.moving ? 26 * Math.sin(t * 9) : 0), -230], -1, [-0.4, 1], 'relaxed');
  const fb = Math.max(-40, Math.min(40, -0.5 * lag((q) => (q < V_IN ? vikWalk(q).x : vikIn(q).x), t, {k: 70, c: 5, settle: 1.4}))) + 3 * Math.sin(t * 2);
  const ep = pendulum(t - SHOPS[1].at, {amp: 18, w: 8, damp: 1.4}) + pendulum(t - T('one') - 0.1, {amp: 26, w: 7, damp: 1.2}) + 4 * Math.sin(t * 5);
  const nHand = handAt('emp', pz, x, 1).p;
  return {x, d, pz, xtra: {fb, ep} as Extra16, hasNote: showNote > 0 && t < T('note') + 0.05, nHand, inside, out, st};
};

// ---------- Gus ----------
export const gus4 = (t: number, frame: number, cam: ReturnType<typeof cam4>) => {
  // walks: counter → Vik's table (with the bowl) → back to the window → beside the till
  const x = (() => {
    const s = stride(t, GUS_HOME, [[T('gave') - 0.35, TABLE_V + 95, 3, 0.2], [T('note') + 0.2, 150, 3, 0.16], [T('eats') + 0.5, GUS_HOME, 2, 0.22]], 22);
    return s;
  })();
  const st = x;
  const gx = st.x;
  const lookNote = sm(t, T('old', 1) - 0.2, T('old', 1) + 0.05) * (1 - sm(t, T('cook'), T('cook') + 0.12));
  const lookFace = sm(t, T('cook'), T('cook') + 0.12) * (1 - sm(t, T('named', 1), T('named', 1) + 0.12));
  const lookCuff = sm(t, T('named', 1), T('named', 1) + 0.12) * (1 - sm(t, T('gus'), T('gus') + 0.2));
  const wipe = sm(t, T('gave') + 0.15, T('gave') + 0.45) * (1 - sm(t, T('dinner') - 0.15, T('dinner') + 0.25));
  const bow = sm(t, T('note') - 0.3, T('note') + 0.15) * (1 - sm(t, T('note') + 0.35, T('note') + 0.8));
  const pin = sm(t, T('stuck') + 0.2, T('stuck') + 0.4) * (1 - sm(t, T('the', 6) + 0.3, T('the', 6) + 0.6));
  const coins = t > DAY0 + 0.4;
  const turn = act(t, [[0, 0.1], [T('until') + 0.1, -0.25, 0.3], [T('gave') - 0.5, -0.9, 0.45], [T('gave') + 0.2, -0.15, 0.25], [T('note') + 0.15, 0.9, 0.5], [T('stuck') - 0.25, 0.1, 0.45], [DAY0, 0.2, 0.3]]);
  const pose: Pose = {
    ...person16('gus', t, frame, 'smile', turn),
    lean: 6 * wipe + 2 * bow, spine: 14 * wipe - 10 * bow, headNod: 10 * lookNote - 4 * lookFace + 16 * lookCuff + 6 * bow,
    look: lookNote > 0.3 ? [-0.6, 0.3] : lookFace > 0.3 ? [-0.6, -0.4] : lookCuff > 0.3 ? [-0.5, 0.7] : [-0.3, 0],
    eyes: 'open', mouth: lookCuff > 0.3 ? 'rest' : 'smirk', lid: blinks(frame, 7),
  };
  const pz = body16('gus', pose);
  // hands
  const bowlCarry: P = [gx - 50, -105 + st.dip];
  const table: P = [TABLE_V + 40, -225];
  const chair: P = [gx + 70 + 18 * Math.sin((t - T('gave')) * 12), -120];
  const serve = sm(t, T('dinner') - 0.15, T('dinner') + 0.6);
  const bowlP: P = t < T('dinner') - 0.15 ? bowlCarry : [lerp(bowlCarry[0], table[0], serve), lerp(bowlCarry[1], table[1], serve)];
  const takeNote = sm(t, T('note') - 0.05, T('note') + 0.1);
  const noteHeld: P = [gx - 60, -140 + st.dip];
  const pinAt = reproj(cam, NOTE, GLASS, 385), cardAt = reproj(cam, CARD, GLASS, 385);
  const coinFrom: P = [gx + 75, -190];
  const rest: P = [gx + 40, -78 + st.dip];
  const pc: P = ((q) => [lerp(pinAt[0], cardAt[0], q), lerp(pinAt[1], cardAt[1], q)] as P)(sm(t, T('window') + 0.1, T('the', 6) + 0.05));
  const coin: P = [coinFrom[0], coinFrom[1] - 20 * Math.max(0, Math.sin(t * 9)) + st.dip];
  const L2 = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  let rt = L2(rest, chair, sm(t, T('gave') + 0.05, T('gave') + 0.35) * (1 - sm(t, T('dinner') - 0.1, T('dinner') + 0.25)));
  rt = L2(rt, coin, sm(t, T('eats') - 0.05, T('eats') + 0.45));
  pz.armR = aim('gus', pz, gx, rt, 1, [0.5, 0.9], t > T('eats') ? 'pinch' : 'grip');
  const lTarget = (): P => {
    const bowl: P = [bowlP[0] - 10, bowlP[1] + 6], get: P = [TABLE_V + 110, -235];
    const k1 = sm(t, T('note') - 0.3, T('note') + 0.02), k2 = sm(t, T('note') + 0.05, T('note') + 0.4);
    const a: P = [lerp(bowl[0], get[0], k1), lerp(bowl[1], get[1], k1)];
    const b: P = [lerp(a[0], noteHeld[0], k2), lerp(a[1], noteHeld[1], k2)];
    const k3 = sm(t, T('stuck') + 0.1, T('stuck') + 0.55), k4 = sm(t, T('eats'), T('eats') + 0.4);
    const c: P = [lerp(b[0], pc[0], k3) - 130 * Math.sin(Math.PI * k3), lerp(b[1], pc[1], k3)];
    return [lerp(c[0], gx - 40, k4), lerp(c[1], -78 + st.dip, k4)];
  };
  pz.armL = seqArm('gus', pz, -1, t, aim('gus', pz, gx, [gx - 40, -78 + st.dip], -1, [0.2, 1], 'relaxed'), [
    [0, 99, () => aim('gus', pz, gx, lTarget(), -1, [lerp(0.8, -0.6, sm(t, T('note') + 0.1, T('stuck') + 0.2)), 0.7], t < T('note') - 0.1 ? 'grip' : 'pinch')],
  ], 0.22);
  return {x: gx, pz, bowlP, holdBowl: t < T('dinner') + 0.6, takeNote, noteHeld, pinned: t > T('window') - 0.05, carded: t > T('the', 6) + 0.12, coins, pin};
};

// ---------- the crowd ----------
const QLOOKS: Look16[] = ['lady', 'dock', 'chin', 'baker', 'banker', 'gran', 'nik', 'road', 'pr1', 'pr2'];
const QX = (i: number) => DOOR_X - 200 - i * 165; // the queue, from the door down the hill
const POINTERS: {look: Look16; x: number; day: number}[] = [{look: 'lady', x: -720, day: 0}, {look: 'dock', x: -900, day: 1}, {look: 'gran', x: -1060, day: 1}, {look: 'banker', x: -560, day: 1}];
const day = (t: number) => Math.floor((t - DAY0) / (3 * DAYF)); // 0, 1, 2 (and 3+ after)
const DINERS: {look: Look16; x: number; d: number}[] = [{look: 'ed', x: 40, d: INT.diner + 30}, {look: 'pr2', x: 140, d: INT.diner + 30}, {look: 'own2', x: -300, d: INT.diner + 60}, {look: 'road', x: -190, d: INT.diner + 60}];

// ---------- camera: one move per beat ----------
const CDOORS = (x: number) => duo(x - 330, x + 330, {maxH: 680, d: D_ST, feet: 0.74});
const CGUS = on(30, -420, GD, 0.43, 1.18, 35, 300); // the empty café through its window, the door at the left
const CNOTE = on(200, -330, GD, 0.44, 1.6, 35, 300); // the glass: note, card, till, Gus beside them
const CFRI = on(-560, -330, D_ST, 0.54, 0.74, 35, 300); // locked: the window, the queue down the hill
const CNEXT = on(900, -330, D_ST, 0.52, 0.8, 35, 300);
const CNEXT2 = on(1950, -330, D_ST, 0.52, 0.82, 35, 300);
export const cam4 = (t: number) => path(CDOORS(SHOPS[0].x + 60), [
  [T('nobody') - 0.05, CDOORS(SHOPS[2].x + 120), 1.05], [T('until') - 0.05, CGUS, 0.65], [T('stuck') - 0.5, CNOTE, 0.45], [T('by') - 0.35, CFRI, 0.35], [NEXT0 - 0.05, CNEXT, 0.6], [NOTE_R[1] - 0.35, CNEXT2, 0.4],
])(t);

const DAYTINT = ['#FFD2C2', '#FFF8E6', '#6E86C2'];
export const scene4 = (t: number, frame: number): R16 => {
  const cam = cam4(t);
  const v = vik4(t, frame), g = gus4(t, frame, cam);
  const dk = t >= DAY0 && t < DAYS_END ? day(t) : t >= DAYS_END ? 3 : -1; // how far through the days
  const tint = t >= DAY0 && t < DAYS_END ? DAYTINT[Math.floor((t - DAY0) / DAYF) % 3] : null;
  const full = dk >= 2; // every chair full from the third day
  const qn = dk < 2 ? 0 : 10; // the queue
  const coinsIn = g.coins ? Math.floor((t - DAY0 - 0.4) * 9) : 0;
  const set = (
    <>
      <Prop16 x={0} d={2200} name="hill-houses" haze={0.3}>{[-3400, -2600, -1800, -1000, -200, 600, 1400, 2200, 3000].map((x, i) => <g key={x} transform={`translate(${x} ${-(x < HILL0 ? (x - HILL0) * SLOPE * 0.4 : 0) - 200 - (i % 3) * 60})`}><path d={rrectD(-330, -500, 660, 500, 4)} fill={[C16.pink, C16.mint, C16.butter, C16.white][i % 4]} opacity={0.75} /><path d={rrectD(-200, -420, 120, 160, 4)} fill={C16.glassWarm} opacity={0.8} /><path d={rrectD(60, -420, 120, 160, 4)} fill={i % 2 ? C16.glassWarm : C16.glassNight} opacity={0.8} /></g>)}</Prop16>
      {/* interiors seen through the windows */}
      {[0, ...RIVALS.map((r) => r.x)].map((cx, i) => <Prop16 key={cx} x={cx} d={INT.back} name={`int-${i}`}><CafeBack lit={1} /></Prop16>)}
      <Prop16 x={COUNTER_X} d={INT.counter} name="counter"><CafeCounter coins={coinsIn} open={g.coins ? 0.7 : 0.15} /></Prop16>
      {/* the shop fronts: three refusing doors; Gus's café; the two rivals */}
      {SHOPS.map((s, i) => <Prop16 key={i} x={s.x} y={-g4(s.x)} d={GD - 10} name={`shop-${i}`}><ShopDoor16 c={s.c} w={320} open={sm(t, s.at - 0.35, s.at - 0.2) * (1 - sm(t, s.at + 0.35, s.at + 0.55))} /></Prop16>)}
      <Prop16 x={-2000} y={-g4(-2000)} d={GD - 10} name="shop-end"><ShopDoor16 c={0} w={1100} /></Prop16>
      <Prop16 x={0} d={GD} name="gus-front"><CafeFront c={1} door={sm(t, V_IN - 0.15, V_IN + 0.05) * (1 - sm(t, V_IN + 0.45, V_IN + 0.7))} awn="#2E6E5E" /></Prop16>
      {RIVALS.map((r, i) => <Prop16 key={r.x} x={r.x} d={GD} name={`rival-${i}`}><CafeFront c={r.c} awn={i ? '#6E3A5E' : '#7E5A2E'} /></Prop16>)}
      <Prop16 x={0} d={GD - 30} name="lamps">{[640, 1830, 2980].map((x) => <g key={x} transform={`translate(${x} 0)`}><StreetLamp t={t} /></g>)}</Prop16>
      {/* the street: flat at the cafés, falling away down the hill on the left */}
      <Prop16 x={0} d={D_ST - 60} name="street" lit={false}><path d={`M -4400 ${-g4(-4400) + 6} L ${HILL0} 6 L 5200 6 L 5200 1600 L -4400 1600 Z`} fill="#5A5E7A" /><path d={`M -4400 ${-g4(-4400)} L ${HILL0} 0 L 5200 0`} stroke="#7A7E9A" strokeWidth={14} fill="none" /></Prop16>
    </>
  );
  const body = (
    <Z>
      {set}
      {/* inside Gus's café: tables (chairs up while it is empty), the diners once it is full */}
      {DINERS.map((q, i) => (full ? <Cast16 key={q.look} look={q.look} x={q.x} d={q.d} y={110} name={`diner-${i}`} shadow={false} pose={{...person16(q.look, t, frame, i % 2 ? 'laugh' : 'smile', i % 2 ? -0.4 : 0.4), armL: {sh: 30, el: 80}, armR: {sh: 30, el: 80}}} /> : null))}
      {TABLES.map((q, i) => <Prop16 key={i} x={q.x} d={q.d} name={`table-${i}`}><CafeTable up={!full && i > 0 ? 1 : 0} bowl={(i === 0 && t >= T('dinner') + 0.6) || (full && i > 0)} candle={i === 0 ? 1 : full ? 1 : 0} t={t} steam={1} /></Prop16>)}
      {!full ? <Prop16 x={TABLE_V + 80} d={INT.table - 2} name="vik-chair"><Chair /></Prop16> : null}
      <Cast16 look="gus" x={g.x} d={385} name="gus" pose={g.pz}
        holdR={undefined}
        holdL={g.holdBowl ? <g transform="translate(0 6)"><path d="M -34 0 Q 0 30 34 0 Z" fill="#E8DCC0" /><path d={ellipseD(0, 0, 34, 7)} fill="#C98E5A" /></g>  : g.takeNote > 0.5 && !g.pinned ? <g transform="translate(0 10) rotate(-10)"><Note w={110} /></g> : g.pin > 0.5 && !g.carded ? <g transform="translate(0 20) rotate(-6) scale(0.6)"><Card16 /></g> : undefined} />
      {(v.inside || (!v.out && v.x < DOOR_X + 40) || v.out) && !(t >= T('stuck') + 0.1 && t < NEXT0 - 0.1) ? <Cast16 look="emp" x={v.x} d={v.d} y={v.inside || v.out ? 0 : -g4(v.x)} name="vik" pose={v.pz} xtra={v.xtra} ready
        holdR={v.hasNote && g.takeNote < 0.5 ? <g transform="translate(6 -8) rotate(-20)"><Note w={110} /></g> : undefined} /> : null}
      {/* the shopkeepers in their doorways: three head shakes */}
      {SHOPS.map((s, i) => {
        const k = sm(t, s.at - 0.3, s.at - 0.15) * (1 - sm(t, s.at + 0.4, s.at + 0.6));
        if (k <= 0 || t > DAY0) return null;
        const shake = Math.sin((t - s.at) * 22) * (t > s.at - 0.1 && t < s.at + 0.35 ? 1 : 0);
        return <Cast16 key={i} look={s.look} x={s.x} y={-g4(s.x)} d={GD - 14} name={`keep-${i}`} pose={{...person16(s.look, t, frame, 'idle', 0.35 * shake - 0.2), headTilt: 8 * shake, armL: {sh: 20, el: 110}, armR: {sh: 20, el: 110}, mouth: 'frown', eyes: 'half'}} />;
      })}
      {/* on the glass: the note, the card */}
      <Prop16 x={0} d={GLASS} name="glass" lit={false}><CafeGlass k={1} warm={1} /></Prop16>
      {g.pinned ? <Prop16 x={0} d={GLASS - 1} name="note-pinned"><g transform={`translate(${NOTE[0]} ${NOTE[1]}) scale(${1 + 0.12 * kick(t - T('window'), {rise: 0.04, damp: 6, w: 12})})`}><Note w={150} /><path d="M -64 -30 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0" fill="#B03A2E" /></g></Prop16> : null}
      {g.carded ? <Prop16 x={0} d={GLASS - 1} name="card"><g transform={`translate(${CARD[0]} ${CARD[1]}) scale(${0.86 + 0.1 * kick(t - T('the', 6) - 0.12, {rise: 0.04, damp: 6, w: 12})})`}><Card16 w={220} /></g></Prop16> : null}
      {/* rival notes */}
      {RIVALS.map((r, i) => (t > NOTE_R[i] ? <Prop16 key={i} x={r.x} d={GLASS - 1} name={`rnote-${i}`}><g transform={`translate(${NOTE[0]} ${NOTE[1]}) scale(${1 + 0.15 * kick(t - NOTE_R[i], {rise: 0.04, damp: 6, w: 12})})`}><Note w={150} /></g></Prop16> : null))}
      {/* coins into the till */}
      {g.coins ? <Prop16 x={0} d={INT.counter - 2} name="coins">{Array.from({length: 6}).map((_, i) => {
        const k = ((t * 3 + i / 6) % 1) * 0.42;
        const f = toss(k, [g.x + 80, -200], [260 + 40 * hash(i), -520], {floor: -306, spin: 600});
        return <path key={i} d={ellipseD(f.x, f.y, 8, 8 * Math.abs(Math.cos(f.a / 57)) + 2)} fill={i % 2 ? C16.silver : C16.copper} />;
      })}</Prop16> : null}
      {/* the pointers (right of the window) and the queue (from the door, down the hill, round the corner) */}
      {POINTERS.map((q, i) => (dk >= q.day && qn === 0 ? <Cast16 key={q.look + i} look={q.look} x={q.x} d={D_ST + 10 + i * 6} name={`point-${i}`} pose={{...person16(q.look, t, frame, 'gasp', -0.6), armR: {sh: 140, el: 10, hand: 'point'}, headNod: -8, look: [-0.5, -0.6]}} /> : null))}
      {Array.from({length: qn}).map((_, i) => {
        const x = QX(i), look = QLOOKS[i % QLOOKS.length];
        return <Cast16 key={`q${i}`} look={look} x={x} d={D_ST + 20 + (i % 2) * 14} y={-g4(x)} name={`queue-${i}`} pose={{...person16(look, t, frame, i % 3 ? 'smile' : 'idle', 0.5), lean: x < HILL0 ? -4 : 0, legL: {hip: 0, knee: 0, foot: [-24, -(g4(x - 24) - g4(x))]}, legR: {hip: 0, knee: 0, foot: [24, -(g4(x + 24) - g4(x))]}}} />;
      })}
      {qn ? <Prop16 x={-1720} y={-g4(-1720)} d={D_ST - 30} name="corner"><path d={rrectD(-700, -1400, 700, 1800, 0)} fill={C16.butterDk} /><path d={rrectD(-640, -1100, 160, 260, 4)} fill={C16.glassWarm} /><path d={rrectD(-640, -700, 160, 260, 4)} fill={C16.glassWarm} /></Prop16> : null}
      {/* the rival owners: arms folded, look at the queue, at each other, run to Vik with chairs */}
      {RIVALS.map((r, i) => {
        if (t < NEXT0 - 0.6) return null;
        const run = stride(t, r.x - 360, [[T('took') - 0.1, v.x + 270 + i * 170, 5, 0.13]], 24);
        const offer = sm(t, T('took') + 0.35, T('took') + 0.5);
        const lookQ = t < T('next') + 0.3, other = !lookQ && t < T('took') - 0.1;
        const pose: Pose = {
          ...person16(r.look, t, frame, offer > 0.5 ? 'smile' : 'idle', lookQ ? -0.6 : other ? (i ? -0.5 : 0.5) : -0.6),
          pelvis: [0, run.dip], legL: run.legs.legL, legR: run.legs.legR, lean: run.moving ? 9 : 0,
          armL: offer > 0 || run.moving ? {sh: 50, el: 60, hand: 'fist'} : {sh: 30, el: 130, hand: 'fist'}, armR: offer > 0 || run.moving ? {sh: 50, el: 60, hand: 'fist'} : {sh: 30, el: 130, hand: 'fist'},
          eyes: lookQ ? 'half' : 'open', mouth: lookQ ? 'frown' : offer > 0.5 ? 'smirk' : 'O',
        };
        return <Cast16 key={r.look} look={r.look} x={run.x} d={D_ST + 30 + i * 20} name={`owner-${i}`} pose={pose} mid={run.moving || offer > 0 ? <g transform="translate(70 -250) scale(0.7)"><Chair /></g> : undefined} />;
      })}
    </Z>
  );
  // the days: the street light cycles three times (6 frames each), the camera does not move
  const fg = tint ? <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><rect width={1080} height={1920} fill={tint} opacity={0.3} style={{mixBlendMode: 'soft-light'}} /></svg> : null;
  return {world: 'cafe', light: 'evening', cam, body, fg, close: t > T('stuck') + 0.2 && t < T('by') - 0.35};
};
export const _s16c = {clamp01, SIX, project, on, rrectD};
