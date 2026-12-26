// Short #16 — scenes 2 (rich → ruin), pawn, 3 (the press, Nik's run, the feather, streets, trams, the attic): full animation
// (gate review Dec 26). Every held thing is in a hand (Held / Reach), every person breathes and blinks on their own clock.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {path} from '../moves';
import {kick, pendulum} from '../physics';
import {Attic, C16, Feather, HorseTram, Newspaper, Note, PawnWindow, Pothole, Press, RiceHeap, RiceStream, Sack, SackPile, SailShip, Shovel, SlopeStreet, Stick, ToyPress, BayHouse, Fog, T16} from '../props16';
import {Look16, SilkHat} from './costume16';
import {stride} from './Story14';
import {Cast16, Prop16, Z, body16, person16, sm} from './kit16';
import {T, TE, lerp, on} from './plan16';
import {R16} from './s16a';
import {Held, act, aim, alive, blinks, headAt, lp, seqArm, skinOf, SKIN16, upr, plantStep} from './h16';

const D = 150;
const fbOf = (t: number, gain = 1) => gain * (6 * Math.sin(t * 2.3) + 14 * kick(t % 3, {rise: 0.05, damp: 2, w: 9}));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// an arm reaching in from off-frame (a bailiff, the chalk man): the sleeve runs from `from` to the hand at `to`; what it
// holds is drawn at the hand, the fingers over it
const Reach: React.FC<{from: P; to: P; sleeve?: string; skin?: string; children?: React.ReactNode}> = ({from, to, sleeve = '#5E6A86', skin = '#C68E6A', children}) => {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]), ux = Math.cos(a), uy = Math.sin(a);
  const wr: P = [to[0] - ux * 22, to[1] - uy * 22];
  return (
    <g>
      <path d={`M ${from[0]} ${from[1]} L ${wr[0]} ${wr[1]}`} stroke={sleeve} strokeWidth={46} strokeLinecap="round" />
      <path d={`M ${wr[0] - ux * 12} ${wr[1] - uy * 12} L ${wr[0]} ${wr[1]}`} stroke="#E8DCC0" strokeWidth={48} />
      <path d={circleD(to[0] - ux * 6, to[1] - uy * 6, 24)} fill={skin} />
      {children ? <g transform={`translate(${to[0]} ${to[1]})`}>{children}</g> : null}
      <path d={ellipseD(to[0] + ux * 8, to[1] + uy * 8 - 4, 15, 10)} fill={skin} />
      <path d={ellipseD(to[0] + ux * 8, to[1] + uy * 8 + 12, 14, 9)} fill={skin} />
    </g>
  );
};
// a bump 0 → 1 → 0 between a and d (in at a..b, out at c..d)
const bump = (t: number, a: number, b: number, c: number, d: number) => sm(t, a, b) * (1 - sm(t, c, d));

// ======================= scene 2: the harbour (rich → ruin) =======================
const VX = 0, SLATE_X = -270, STACK_X = 240, TOP_Y = -93;
const C2a = on(-30, -300, D, 0.5, 1.8, 35, 300); // the silver chain: match from the empty loop
const C2b = on(0, -350, D, 0.5, 1.45, 35, 300);
const C2b2 = on(60, -380, D, 0.5, 1.55, 35, 300);
const C2c = on(-110, -370, D, 0.5, 1.68, 35, 300);
const C2d = on(40, -400, D, 0.47, 1.4, 35, 300);
const C2e = on(60, -400, D, 0.5, 1.55, 35, 300);
const cam2 = path(C2a, [[T('rich') - 0.15, C2b, 0.55], [T('whole') - 0.1, C2b2, 0.7], [T('sure') - 0.25, C2c, 0.5], [T('but') - 0.1, C2d, 0.5], [T('rice', 1) - 0.3, C2e, 0.45]]);
const WRITE = [T('climb') - 0.05, T('in') - 0.02, T('rice', 1) - 0.02];
const priceAt = (t: number) => (t < WRITE[0] ? '24¢' : t < WRITE[1] ? '36¢' : t < WRITE[2] ? '12¢' : '3¢');
const LAND = T('shipload') - 0.02, SPLIT = T('full') - 0.05, RAIN0 = T('lost', 1) - 0.1;
const HAT = T('and', 2) - 0.12, CHAIN = T('lost', 1) - 0.12, COAT = T('everything') - 0.02;
const sackY = (t: number) => {
  const k = sm(t, LAND - 0.65, LAND);
  return lerp(-1300, TOP_Y, k) - (t > LAND ? 16 * kick(t - LAND, {rise: 0.03, damp: 6, w: 11}) : 0);
};
const vik2 = (t: number, frame: number) => {
  const x = VX, look: Look16 = t >= COAT ? 'shirt' : 'rich';
  const smug = bump(t, T('sure') - 0.15, T('sure') + 0.15, T('but') - 0.1, T('but') + 0.15);
  const frown = bump(t, WRITE[1], WRITE[1] + 0.15, WRITE[2] - 0.05, WRITE[2] + 0.05);
  const horror = sm(t, WRITE[2], WRITE[2] + 0.12), sad = sm(t, HAT + 0.1, COAT + 0.3);
  const turn = act(t, [[0, 0.35], [T('sure') - 0.3, -0.4, 0.3], [T('but') - 0.05, 0.55, 0.35], [WRITE[1] - 0.2, -0.35, 0.25], [WRITE[2] + 0.1, 0.15, 0.3], [HAT - 0.05, 0.5, 0.2], [CHAIN, 0.3, 0.2], [COAT, 0.5, 0.2]]);
  const al = alive(t, 6);
  const pz = body16(look, {
    ...person16(look, t, frame, 'idle', turn),
    mouth: t > HAT ? 'frown' : horror > 0.5 ? 'O' : frown > 0.5 ? 'frown' : smug > 0.5 ? 'smirk' : 'smirk',
    eyes: horror > 0.5 && t < HAT ? 'wide' : smug > 0.5 ? 'half' : 'open', lid: blinks(frame, 6),
    browL: {lift: 0.5 * horror + 0.35 * smug - 0.25 * frown - 0.2 * sad, tilt: -8 * frown + 4 * smug + 10 * sad}, browR: {lift: 0.5 * horror - 0.25 * frown - 0.2 * sad, tilt: -8 * frown + 10 * sad},
    headNod: -9 * smug + 6 * frown - 4 * horror + 12 * sad + al.nod, lean: -5 * frown + 3 * horror + 2 * sad, shrug: 10 * horror * (1 - sad),
    look: [turn > 0 ? 0.6 : -0.6, t > T('but') && t < WRITE[1] ? -0.4 : 0],
  });
  pz.pelvis = [al.sway, 0];
  const sackTop: P = [STACK_X - 50, TOP_Y - 118];
  const tap = Math.abs(Math.sin((t - T('rice')) * 18)) * 10;
  pz.armR = seqArm(look, pz, 1, t, aim(look, pz, x, [x + 56, -250], 1, [0.4, 1], 'relaxed'), [
    [T('bought') - 0.25, T('shipload') - 0.1, () => ({...aim(look, pz, x, [x + 150, -560], 1, [0.5, 0.6], 'open'), hand: 'point'})],
    [T('rice') - 0.25, T('sure') - 0.2, () => aim(look, pz, x, [sackTop[0], sackTop[1] - tap], 1, [0.4, 1], 'open')],
    [T('sure') - 0.15, T('but') + 0.05, () => aim(look, pz, x, [x + 26, -332], 1, [0.6, 0.8], 'grip')],
    [WRITE[2] - 0.05, HAT - 0.05, () => aim(look, pz, x, [x + 160, -440], 1, [0.6, 0.6], 'open')],
    [HAT - 0.05, 99, () => aim(look, pz, x, [x + 40, -228], 1, [0.4, 1], 'relaxed')],
  ], 0.14);
  pz.armL = seqArm(look, pz, -1, t, aim(look, pz, x, [x - 50, -240], -1, [-0.4, 1], 'relaxed'), [
    [0, T('rich') + 0.1, () => aim(look, pz, x, [x + 14, -300], -1, [-0.6, 0.8], 'grip')],
    [T('sure') - 0.15, T('but') + 0.05, () => aim(look, pz, x, [x - 26, -332], -1, [-0.6, 0.8], 'grip')],
    [WRITE[2] - 0.05, HAT - 0.05, () => aim(look, pz, x, [x - 160, -440], -1, [-0.6, 0.6], 'open')],
  ], 0.14);
  return {pz, look, x};
};
export const scene2 = (t: number, frame: number): R16 => {
  const cam = cam2(t);
  const v = vik2(t, frame), hd = headAt(v.look, v.pz, v.x);
  const nShips = t < T('ships') ? 2 : 9;
  const split = sm(t, SPLIT, SPLIT + 0.3);
  // the chalk man rewrites the price: in, a scrub and a stroke, out
  const chalk = WRITE.map((w) => bump(t, w - 0.32, w - 0.12, w + 0.12, w + 0.36)).reduce((a, b) => Math.max(a, b), 0);
  const scrub = 16 * Math.sin(t * 40) * chalk;
  // the bailiffs' hands: hat, chain, coat, one by one
  const hatK = sm(t, HAT, HAT + 0.32), chainK = sm(t, CHAIN, CHAIN + 0.3), coatK = sm(t, COAT, COAT + 0.35);
  const hatAt: P = [hd[0] + 52, hd[1] - 40];
  const chainAt: P = [v.x + 34, -296];
  const collar: P = [v.x + 56, -330];
  const sY = sackY(t), rope = t < LAND + 0.3 ? 1 : 1 - sm(t, LAND + 0.3, LAND + 0.9);
  const body = (
    <Z>
      <Prop16 x={0} d={900} name="ships" haze={0.15}>{Array.from({length: nShips}).map((_, i) => {
        const inK = i < 2 ? 1 : sm(t, T('ships') + i * 0.08, T('in') + 0.2 + i * 0.08);
        return <g key={i} transform={`translate(${(i === 0 ? 150 : i === 1 ? -900 : -1300 + ((i * 523) % 2700)) + 1600 * (1 - inK)} ${-20 - (i % 3) * 30})`}><SailShip masts={2 + (i % 2)} s={1.3 - (i % 3) * 0.2} rock={Math.sin(t * 1.4 + i)} /></g>;
      })}</Prop16>
      <Prop16 x={-60} d={420} name="pile" haze={0.35}><SackPile rows={nShips > 3 ? 6 : 4} n={6} /></Prop16>
      <Prop16 x={SLATE_X} d={D + 30} name="slate"><g><path d="M -10 0 L 20 -330 M 150 0 L 120 -330" stroke={C16.woodDk} strokeWidth={10} /><path d={rrectD(-30, -460, 200, 140, 8)} fill="#2E3A3E" />{chalk > 0.3 && chalk < 0.95 ? <path d={rrectD(-10, -440, 160, 100, 6)} fill="#4A565A" opacity={0.6} /> : null}{T16(priceAt(t), 76, {x: 70, y: -362, c: C16.white})}</g></Prop16>
      {chalk > 0 ? <Prop16 x={0} d={D + 28} name="chalk-hand"><Reach from={[SLATE_X - 900, -560]} to={lp([SLATE_X - 420, -470], [SLATE_X + 70 + scrub, -390], chalk)} sleeve="#5E4A3A" skin="#C68E6A"><path d={rrectD(-6, -14, 12, 22, 3)} fill={C16.white} /></Reach></Prop16> : null}
      {/* the stack: two sacks on the ground, the shipload sack lowered on to them by the crane; it splits and pours */}
      <Prop16 x={STACK_X} d={D + 20} name="stack"><g transform="translate(-70 0)"><Sack seed={1} /></g><g transform="translate(70 0)"><Sack seed={2} /></g></Prop16>
      <Prop16 x={STACK_X} d={D + 19} name="sack-top">
        {rope > 0 ? <path d={`M 0 ${sY - 140} L 0 -2400`} stroke="#6E5A44" strokeWidth={6} opacity={rope} transform={`translate(0 ${-900 * (1 - rope)})`} /> : null}
        {rope > 0 ? <path d={`M -14 ${sY - 150} q 14 24 28 0`} stroke={C16.iron} strokeWidth={8} fill="none" transform={`translate(0 ${-900 * (1 - rope)})`} /> : null}
        <g transform={`translate(0 ${sY}) scale(1 ${t > LAND ? 1 - 0.07 * kick(t - LAND, {rise: 0.03, damp: 6, w: 11}) : 1})`}><Sack split={split} /></g>
        {split > 0 ? <g transform={`translate(57 ${TOP_Y - 40})`}><RiceStream k={t - SPLIT - 0.05} floor={-TOP_Y + 40} w={28} /></g> : null}
      </Prop16>
      {split > 0 ? <Prop16 x={STACK_X + 57} d={D + 17} name="heap"><RiceHeap v={sm(t, SPLIT + 0.15, 21.6)} w={320} /></Prop16> : null}
      <Cast16 look={v.look} x={v.x} d={D} name="vik" pose={v.pz} ready xtra={{chain: t < CHAIN + 0.03, hat: t < HAT + 0.06}} />
      {/* the hands, from the top right, in front of him */}
      {hatK > 0 || t > HAT - 0.3 ? (t < HAT + 0.45 ? <Prop16 x={0} d={D - 6} name="hand-hat"><Reach from={[hatAt[0] + 700, -1400]} to={t < HAT + 0.06 ? lp([hatAt[0] + 320, -820], hatAt, sm(t, HAT - 0.3, HAT + 0.04)) : lp(hatAt, [hatAt[0] + 520, -1000], hatK)} sleeve="#5E6A86">{t >= HAT + 0.06 ? <g transform="translate(-52 40)"><SilkHat /></g> : null}</Reach></Prop16> : null) : null}
      {t > CHAIN - 0.3 && t < CHAIN + 0.4 ? <Prop16 x={0} d={D - 6} name="hand-chain"><Reach from={[chainAt[0] + 800, -200]} to={t < CHAIN + 0.03 ? lp([chainAt[0] + 420, -260], chainAt, sm(t, CHAIN - 0.3, CHAIN + 0.02)) : lp(chainAt, [chainAt[0] + 560, -320], chainK)} sleeve="#6E5E86"><g transform="translate(0 6)"><path d="M -40 0 Q 0 40 40 0" stroke={C16.silver} strokeWidth={5} fill="none" /><path d={circleD(40, 6, 12)} fill={C16.silver} /></g></Reach></Prop16> : null}
      {t > COAT - 0.3 && t < COAT + 0.45 ? <Prop16 x={0} d={D - 6} name="hand-coat"><Reach from={[collar[0] + 800, -180]} to={t < COAT + 0.03 ? lp([collar[0] + 380, -300], collar, sm(t, COAT - 0.3, COAT + 0.02)) : lp(collar, [collar[0] + 600, -330], coatK)} sleeve="#5E6A86">{t >= COAT + 0.03 ? <g transform={`rotate(${-20 * coatK})`}><path d="M -50 0 L 50 0 L 64 200 L 10 170 L -4 220 L -60 200 Z" fill="#24482E" /><path d="M -30 0 L 0 60 L 30 0" fill="#1C3A24" /></g> : null}</Reach></Prop16> : null}
    </Z>
  );
  return {world: 'harbour', light: t >= RAIN0 ? 'rain' : 'harbour', cam, body};
};

// ======================= pawn: the uniform in the pawnshop window =======================
const CP = on(200, -380, D, 0.5, 1.62, 35, 300);
const CP2 = on(380, -440, 260, 0.44, 2.0, 35, 300);
const camP = path(CP, [[T('so', 1) - 0.1, CP2, 0.45]]);
export const scenePawn = (t: number, frame: number): R16 => {
  const cam = camP(t), al = alive(t, 6);
  const pz = body16('shirt', {...person16('shirt', t, frame, 'stare', 0.9), headNod: -6 + al.nod, look: [0.8, -0.35], mouth: 'rest', lid: blinks(frame, 6, 2), lean: 2 + al.tilt, pelvis: [al.sway, 0], browL: {lift: 0.2, tilt: 8}, browR: {lift: 0.2, tilt: 8}});
  pz.armR = aim('shirt', pz, 0, [52, -236 + 4 * Math.sin(t * 2)], 1, [0.4, 1], 'relaxed');
  pz.armL = aim('shirt', pz, 0, [-48, -238], -1, [-0.4, 1], 'relaxed');
  const body = (
    <Z>
      <Prop16 x={380} d={260} name="pawn"><PawnWindow /></Prop16>
      <Prop16 x={380} d={258} name="wheel-reflection" lit={false}><g opacity={0.18} transform={`translate(0 -440) rotate(${t * 140})`}><path d={`${ellipseD(0, 0, 90, 90)} M 0 -90 L 0 90 M -90 0 L 90 0`} stroke="#FFFFFF" strokeWidth={10} fill="none" /></g></Prop16>
      <Cast16 look="shirt" x={0} d={D} name="vik" pose={pz} ready />
    </Z>
  );
  return {world: 'harbour', light: 'rain', cam, body};
};

// ======================= scene 3 =======================
const HILL = 0.22;
const gH = (x: number) => -x * HILL; // ground height (downhill to the right)
const C3press = on(0, -380, 300, 0.45, 1.6, 35, 300);
const C3attic = on(-90, -380, D, 0.48, 1.55, 35, 300);
const LAUGH0 = T('everyone') - 0.15, EXC = T('except') - 0.1, FEATH = T('he', 3) - 0.1, STREETS = T('he', 4) - 0.1, TRAMS = T('he', 5) - 0.1, MONEY = T('he', 6) - 0.1;

// --- Nik runs downhill: knees up, the bag bouncing, leaning back against the slope; the paper held up, readable ---
const NIK0 = T('and', 3), NIK1 = LAUGH0 + 0.05, NX0 = -560, NX1 = 760;
const nikRun = (t: number, frame: number) => {
  const k = clamp01((t - NIK0) / (NIK1 - NIK0)), x = lerp(NX0, NX1, k);
  const ph = (t - NIK0) / 0.32; // one stride cycle = two steps
  const A = 34, H = 52, leg = (o: number): P => {
    const s = 2 * Math.PI * (ph + o), fx = A * Math.sin(s), air = Math.max(0, Math.cos(s));
    return [fx, -H * air * air - (gH(x + fx) - gH(x))];
  };
  const s0 = 2 * Math.PI * ph, bob = 8 * Math.abs(Math.sin(s0));
  const al = alive(t, 1);
  const pz = body16('nik', {...person16('nik', t, frame, 'shout', 0.5), pelvis: [0, -bob + 4], legL: {hip: 0, knee: 0, foot: leg(0)}, legR: {hip: 0, knee: 0, foot: leg(0.5)}, lean: -8 + 2 * Math.sin(s0), headNod: -4 + 3 * Math.sin(s0 * 2) + al.nod, lid: blinks(frame, 1), eyes: 'wide'});
  pz.armR = aim('nik', pz, x, [x + 22, -318 - bob - (gH(x) * 0)], 1, [0.6, 0.4], 'grip');
  pz.armL = aim('nik', pz, x, [x - 30 + 26 * Math.sin(s0), -150 - 20 * Math.cos(s0)], -1, [-0.4, 1], 'grip');
  return {x, pz, bag: Math.abs(Math.sin(s0)), up: upr('nik', pz, x, 1)};
};

// --- the feather beat: the banker's cane flicks it off; it drifts down on to the crate; Vik picks it up, dusts it, plants it ---
const CRATE_X = 150, CRATE_Y = -190, BANK_X = 360;
const FLICK = T('everyone') + 0.22, FALL1 = T('except') - 0.02;
const PICK = T('he', 3) + 0.05, LIFT = T('feather') - 0.05, DUST = T('feather') + 0.12, PLANT = T('in', 1) - 0.05, ON = T('hat') - 0.08, WALK3 = T('went');
const plumeAt = (pz: Pose, x: number): P => { const h = headAt('emp', pz, x); return [h[0] + 25, h[1] - 67]; };
const vik3 = (t: number, frame: number, x: number, yOff: number) => {
  const al = alive(t, 6);
  const look3 = t < FALL1 ? 0.15 : t < PICK ? 0.45 : 0.5;
  const bend = bump(t, PICK - 0.15, PICK + 0.12, LIFT + 0.05, LIFT + 0.3);
  const tall = sm(t, ON, ON + 0.3);
  const pz = body16('emp', {...person16('emp', t, frame, 'idle', look3), headNod: (t > EXC && t < PICK ? 10 : 0) - 8 * tall + 8 * bend + al.nod, spine: 14 * bend, pelvis: [al.sway - 10 * bend, 8 * bend], lean: -2 * tall, lid: blinks(frame, 6, 1),
    mouth: t > FALL1 && t < ON ? 'rest' : 'smirk', eyes: 'open', look: [0.6, t > FLICK && t < PICK + 0.2 ? 0.5 : -0.1], browL: {lift: 0.15, tilt: 0}, browR: {lift: 0.15, tilt: 0}});
  const quill: P = [CRATE_X - 8, CRATE_Y - 8];
  const held: P = [x + 110, -300];
  const base = plumeAt(pz, x);
  pz.armR = seqArm('emp', pz, 1, t, aim('emp', pz, x, [x + 52, -240], 1, [0.4, 1], 'relaxed'), [
    [PICK - 0.15, LIFT, () => aim('emp', pz, x, quill, 1, [0.4, 1], t > PICK + 0.08 ? 'grip' : 'open')],
    [LIFT, PLANT, () => aim('emp', pz, x, held, 1, [0.5, 0.8], 'grip')],
    [PLANT, ON + 0.12, () => aim('emp', pz, x, [base[0] + 6, base[1] + 10], 1, [0.8, 0.4], t < ON ? 'grip' : 'open')],
  ], 0.14);
  const swipe = Math.sin((t - DUST) * 30) * 22;
  pz.armL = seqArm('emp', pz, -1, t, aim('emp', pz, x, [x - 50, -240], -1, [-0.4, 1], 'relaxed'), [
    [DUST - 0.1, PLANT - 0.05, () => aim('emp', pz, x, [held[0] - 10 + swipe, held[1] - 90], -1, [-0.3, 1], 'open')],
  ], 0.12);
  return {pz, holding: t >= PICK + 0.08 && t < ON, plumeOn: t < FLICK || t >= ON, up: upr('emp', pz, x, 1), base, y: yOff};
};
const banker3 = (t: number, frame: number, vikPlume: P) => {
  const x = BANK_X, pz = body16('banker', {...person16('banker', t, frame, 'laugh', -0.45), lid: blinks(frame, 4)});
  const raise = bump(t, FLICK - 0.25, FLICK - 0.04, FLICK + 0.12, FLICK + 0.45);
  const hand: P = lp([x - 60, -250], [x - 70, -360], raise);
  pz.armR = aim('banker', pz, x, hand, 1, [0.5, 0.8], 'grip');
  const tip: P = lp([x - 50, 0], [vikPlume[0] + 30 + 40 * sm(t, FLICK - 0.06, FLICK + 0.06), vikPlume[1] - 90], raise);
  const v: P = [tip[0] - hand[0], tip[1] - hand[1]], len = Math.hypot(v[0], v[1]);
  const ang = (Math.atan2(-v[0], v[1]) * 180) / Math.PI;
  return {x, pz, up: upr('banker', pz, x, 1), ang, len};
};

export const scene3 = (t: number, frame: number): R16 => {
  // the press slams
  if (t < T('and', 3) - 0.1) {
    const slam = kick(t - T('printed'), {rise: 0.06, damp: 4, w: 9});
    const body = (
      <Z>
        <Prop16 x={0} d={300} name="press"><Press a={t * 220} slam={slam} out={sm(t, T('letter'), T('joke'))} /></Prop16>
        <Prop16 x={170} d={290} name="sheet"><g transform={`translate(0 ${-330 + 40 * sm(t, T('letter'), T('joke'))}) rotate(-6)`}><Newspaper w={260} /></g></Prop16>
      </Z>
    );
    return {world: 'office', light: 'office', cam: C3press, body, kick: `translate(0 ${10 * slam})`};
  }
  // the attic: he cranks the toy press and the note comes out of it
  if (t >= MONEY) {
    const x = 60, press: P = [-210, -232], a = (t - MONEY) * 520 * (1 - sm(t, T('own') - 0.2, T('own') + 0.1));
    const rad = (a * Math.PI) / 180, crank: P = [press[0] + 1.4 * (70 + 36 * Math.cos(rad)), press[1] + 1.4 * (-110 + 36 * Math.sin(rad))];
    const out = sm(t, T('printed', 1) - 0.1, T('own') + 0.05), take = T('own') + 0.05, up = sm(t, take + 0.1, T('money', 1));
    const noteOut: P = [press[0] + 1.4 * 80 + 120 * out, press[1] - 40];
    const al = alive(t, 6);
    const pz = body16('emp', {...person16('emp', t, frame, 'proud', -0.45), headNod: -4 * up + al.nod + 6 * (1 - up), lid: blinks(frame, 6, 3), look: [-0.6, up > 0.5 ? -0.6 : 0.3], mouth: 'smirk', pelvis: [al.sway, 0]});
    const hold: P = lp(noteOut, [x - 40, -560], up);
    pz.armR = seqArm('emp', pz, 1, t, aim('emp', pz, x, crank, 1, [0.5, 1], 'grip'), [[take - 0.15, 99, () => aim('emp', pz, x, [x + 50, -240], 1, [0.4, 1], 'relaxed')]], 0.15);
    pz.armL = seqArm('emp', pz, -1, t, aim('emp', pz, x, [x - 50, -240], -1, [-0.4, 1], 'relaxed'), [[take - 0.2, 99, () => aim('emp', pz, x, [hold[0] + 10, hold[1] + 6], -1, [-0.5, 0.9], 'grip')]], 0.14);
    const inHand = t >= take;
    const body = (
      <Z>
        <Prop16 x={0} d={500} name="attic"><Attic notes={4} t={t} /></Prop16>
        <Prop16 x={press[0]} d={D + 30} name="bench"><path d={rrectD(-200, press[1] - press[1] - 0, 400, 0, 0)} fill="none" /><g transform={`translate(0 0)`}><path d={rrectD(-190, -232, 380, 26, 4)} fill={C16.woodDk} /><path d={rrectD(-170, -206, 24, 206, 3)} fill={C16.woodDk} /><path d={rrectD(146, -206, 24, 206, 3)} fill={C16.woodDk} /></g></Prop16>
        <Prop16 x={press[0]} d={D + 26} y={press[1]} name="toy-press"><g transform="scale(1.4)"><ToyPress a={a} /></g></Prop16>
        {!inHand ? <Prop16 x={0} d={D + 24} name="note-out"><g transform={`translate(${noteOut[0]} ${noteOut[1]})`}><Note w={120} wet={1} /></g></Prop16> : null}
        <Cast16 look="emp" x={x} d={D} name="vik" pose={pz} ready xtra={{fb: fbOf(t), ep: pendulum(t - MONEY, {amp: 14, w: 7, damp: 1.3})}}
          holdL={inHand ? <Held up={upr('emp', pz, x, -1)} skin={SKIN16.vik} dx={-10} dy={-50}><Note w={120} wet={1 - sm(t, T('money', 1) - 0.1, T('money', 1) + 0.5)} /></Held> : undefined} />
      </Z>
    );
    return {world: 'attic', light: 'attic', cam: C3attic, body};
  }
  const fogK = 1 - sm(t, T('except') - 0.2, T('streets'));
  const street = (extra: React.ReactNode, cx: number) => (
    <Z>
      <Prop16 x={0} d={900} name="houses-back" haze={0.25}>{[-1600, -1000, -400, 200, 800, 1400].map((x, i) => <g key={x} transform={`translate(${x} ${-gH(x) - 40})`}><BayHouse c={i} slope={HILL} seed={i} /></g>)}</Prop16>
      <Prop16 x={0} d={D - 40} name="street" lit={false}><SlopeStreet x0={-2400} x1={2400} slope={-HILL} rails c="#A8906E" /></Prop16>
      {extra}
      <Prop16 x={cx} d={40} name="fog" lit={false}><Fog t={t} o={0.16 * fogK} /></Prop16>
    </Z>
  );
  if (t < LAUGH0) {
    const n = nikRun(t, frame);
    const cam = on(n.x + 40, -230 - gH(n.x), D, 0.55, 2.35, 35, 300);
    return {world: 'hill', light: 'fog', cam, body: street(<Cast16 look="nik" x={n.x} d={D} y={-gH(n.x)} name="nik" pose={n.pz} ready xtra={{bag: n.bag}}
      holdR={<Held up={n.up} skin={skinOf('nik')} dy={-74}><Newspaper w={150} /></Held>} />, n.x)};
  }
  // everyone laughed — the banker's cane flicks the feather off; except Vik: calm; he puts it back and walks on, taller
  if (t < STREETS) {
    const st0 = stride(t, 0, [[WALK3, 420, 4, 0.2]], 24, gH);
    const st = {...st0, legs: plantStep(st0.legs, t, WALK3 + 0.82, 0.2, 24)};
    const x = st.x;
    const v = vik3(t, frame, x, 0);
    v.pz.pelvis = [(v.pz.pelvis?.[0] ?? 0), (v.pz.pelvis?.[1] ?? 0) + st.dip];
    v.pz.legL = st.legs.legL; v.pz.legR = st.legs.legR;
    const lift = st.lift;
    const b = banker3(t, frame, plumeAt(v.pz, x));
    // the free feather: from the hat, drifting down in swings, on to the crate lid
    const p0 = v.base, k = clamp01((t - FLICK) / (FALL1 - FLICK)), e = 1 - (1 - k) * (1 - k);
    const fp: P = [lerp(p0[0] + 60, CRATE_X - 8, e) + 40 * Math.sin(k * Math.PI * 2.4) * (1 - k), lerp(p0[1], CRATE_Y - 8, k * k * 0.4 + k * 0.6)];
    const fa = lerp(14, 88, e) + 30 * Math.sin(k * Math.PI * 3) * (1 - k);
    const free = t >= FLICK && t < PICK + 0.08;
    const others: [Look16, number, number][] = [['lady', -600, 0.4], ['dock', -420, 0.3], ['chin', -250, 0.5], ['baker', 470, -0.4], ['gran', 640, -0.5]];
    const camK = path(on(60, -360, D, 0.5, 1.5, 35, 300), [[EXC - 0.1, on(70, -370, D, 0.5, 1.85, 35, 300), 0.4], [PICK - 0.2, on(80, -330, D, 0.5, 1.75, 35, 300), 0.4], [WALK3 - 0.05, on(300, -330 - gH(300), D, 0.5, 1.6, 35, 300), 0.75]]);
    const showSix = t < WALK3 + 0.3;
    return {world: 'hill', light: 'fog', cam: camK(t), body: street(<>
      {showSix ? others.map(([look, ox, tn], i) => <Cast16 key={look} look={look} x={ox} d={D + 40 + (i % 2) * 30} y={-gH(ox)} name={`six-${i}`} pose={{...person16(look, t + i * 0.21, frame + i * 3, t < WALK3 ? 'laugh' : 'smile', tn), lid: blinks(frame, i + 2)}} />) : null}
      {showSix ? <Cast16 look="banker" x={b.x} d={D + 40} y={-gH(b.x)} name="banker" pose={b.pz} ready holdR={<Held up={b.up} a={b.ang} skin={skinOf('banker')}><Stick l={b.len} /></Held>} /> : null}
      {showSix ? <Prop16 x={CRATE_X} d={D - 25} y={-gH(CRATE_X)} name="crate"><path d={rrectD(-70, -190, 140, 190, 6)} fill={C16.woodDk} /><path d={rrectD(-76, -196, 152, 16, 4)} fill="#8E6E4E" /><path d="M -60 -170 L 60 -20 M 60 -170 L -60 -20" stroke="#5E4632" strokeWidth={8} /></Prop16> : null}
      {free ? <Prop16 x={0} d={D - 26} y={-gH(CRATE_X)} name="feather-free" lit={false}><g transform={`translate(${fp[0]} ${fp[1]}) rotate(${fa})`}><Feather l={156} bend={8 * Math.sin(t * 6) * (1 - k)} w={0.82} /></g></Prop16> : null}
      <Cast16 look="emp" x={x} d={D} y={-gH(x) + 0 * lift} name="vik" pose={v.pz} ready xtra={{fb: v.plumeOn ? fbOf(t, t > ON ? 1.4 : 1) : 0, plume: v.plumeOn, ep: pendulum(t - WALK3, {amp: 18, w: 8, damp: 1.3})}}
        holdR={v.holding ? <Held up={v.up} a={t > PLANT ? 14 * sm(t, PLANT, ON) : 0} skin={SKIN16.vik} dy={-4}><Feather l={156} w={0.82} bend={6 * Math.sin(t * 9)} /></Held> : undefined} />
    </>, x)};
  }
  // he inspected the streets: the stick in the hole; the road worker shovels gravel into it
  if (t < TRAMS) {
    const vx = 110, hole = 300, rx0 = 900, rx = lerp(rx0, 520, sm(t, STREETS, STREETS + 0.45));
    const scoop: P[] = [[650, -10 + gH(650) * -1 - 0], [hole + 30, -40]];
    const s1 = T('streets') - 0.05, cyc = (tt: number) => clamp01((tt - s1) / 0.5); // two scoops
    const c = cyc(t), n = Math.min(1, Math.floor(c * 2)), ph = (c * 2) % 1;
    const toHole = Math.sin(Math.PI * Math.min(1, ph * 1.25));
    const blade: P = t < s1 ? [rx - 60, -gH(rx - 60) * 0 - 20] : lp([620, 4], [hole + 20, -36], toHole);
    const phi = t < s1 ? -10 : lerp(-38, 30, toHole);
    const r = (phi * Math.PI) / 180, H: P = [blade[0] + 225 * Math.sin(r), blade[1] - 225 * Math.cos(r)];
    const fill = Math.min(1, (n + (ph > 0.75 ? 1 : 0)) * 0.5 + (t > s1 + 0.55 ? 0.5 : 0));
    const al = alive(t, 6);
    const vp = body16('emp', {...person16('emp', t, frame, 'stare', 0.55), spine: 12, headNod: 14 + al.nod, look: [0.6, 0.6], mouth: 'rest', lid: blinks(frame, 6, 4), pelvis: [al.sway, 0]});
    const poke = 10 * Math.sin(Math.max(0, t - STREETS) * 9) * (1 - sm(t, s1, s1 + 0.2));
    const vh: P = [vx + 116, -250 + poke];
    vp.armL = aim('emp', vp, vx, vh, -1, [-0.3, 1], 'grip');
    vp.armR = aim('emp', vp, vx, [vx + 48, -236], 1, [0.4, 1], 'relaxed');
    const sv: P = [hole - 10 - vh[0], -gH(hole) + gH(vx) - 6 - vh[1]];
    const sl = Math.hypot(sv[0], sv[1]), sa = (Math.atan2(-sv[0], sv[1]) * 180) / Math.PI;
    const walking = rx > 525;
    const rst = stride(t, rx0, [[STREETS, 520, 3, 0.15]], 20, gH);
    const rp = body16('road', {...person16('road', t, frame, walking ? 'gasp' : 'idle', -0.55), spine: walking ? 6 : 16, lid: blinks(frame, 14), pelvis: [0, walking ? rst.dip : 6], legL: rst.legs.legL, legR: rst.legs.legR});
    rp.armR = aim('road', rp, rx, H, 1, [0.4, 1], 'grip');
    rp.armL = aim('road', rp, rx, lp(H, blade, 0.45), -1, [-0.4, 1], 'grip');
    const gravelK = ph > 0.55 && ph < 0.9 && t > s1 ? (ph - 0.55) / 0.35 : 0;
    return {world: 'hill', light: 'clear', cam: on(330, -330 - gH(330), D, 0.5, 1.42, 35, 300), body: street(<>
      <Prop16 x={650} d={D + 15} y={-gH(650)} name="gravel"><path d="M -110 0 Q -40 -90 0 -96 Q 50 -90 110 0 Z" fill="#9A8A72" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={circleD(-70 + i * 28, -12 - (i % 2) * 20, 9)} fill="#7E705C" />)}</Prop16>
      <Prop16 x={hole} d={D - 20} y={-gH(hole)} name="hole"><g transform="scale(1.9)"><Pothole k={fill} /></g></Prop16>
      {gravelK > 0 ? <Prop16 x={0} d={D - 19} name="gravel-fall">{[0, 1, 2, 3].map((i) => <path key={i} d={circleD(blade[0] - 10 + i * 9, blade[1] + 10 + gravelK * (40 + i * 12) * gravelK * 2, 7)} fill="#7E705C" />)}</Prop16> : null}
      <Cast16 look="emp" x={vx} d={D} y={-gH(vx)} name="vik" pose={vp} ready xtra={{fb: fbOf(t), ep: 6 * Math.sin(t * 4)}} holdL={<Held up={upr('emp', vp, vx, -1)} a={sa} skin={SKIN16.vik}><Stick l={sl} /></Held>} />
      <Cast16 look="road" x={rx} d={D + 20} y={-gH(rx)} name="road" pose={rp} ready holdR={<Held up={upr('road', rp, rx, 1)} a={phi} skin={skinOf('road')}><Shovel /></Held>} />
    </>, 300)};
  }
  // the trams: the horse tram comes downhill, brakes late, rocks, the horse blinks at him; he waves it on
  const STOP = T('the', 5) + 0.05, txA = -1500, txB = -330;
  const roll = sm(t, TRAMS, STOP);
  const tx = lerp(txA, txB, 1 - (1 - roll) * (1 - roll) * (t < STOP - 0.25 ? 1 : 1)) + 8 * kick(t - STOP, {rise: 0.03, damp: 4, w: 10});
  const brake = sm(t, STOP - 0.25, STOP);
  const vx = 430, wave = sm(t, T('trams') + 0.35, T('trams') + 0.6);
  const al = alive(t, 6);
  const vp = body16('emp', {...person16('emp', t, frame, 'idle', -0.5), headNod: 4 + al.nod, lid: blinks(frame, 6, 5), look: [-0.7, 0], mouth: t > T('trams') ? 'smirk' : 'rest', pelvis: [al.sway, 0], lean: -3 * brake * (1 - wave)});
  vp.armR = seqArm('emp', vp, 1, t, aim('emp', vp, vx, [vx + 50, -240], 1, [0.4, 1], 'relaxed'), [
    [TRAMS + 0.15, T('trams') + 0.35, () => aim('emp', vp, vx, [vx - 170, -400], 1, [0.3, 0.8], 'open')],
    [T('trams') + 0.35, 99, () => aim('emp', vp, vx, [vx + 140 * wave - 120 * (1 - wave), -420 + 40 * Math.sin(t * 9) * wave], 1, [0.5, 0.6], 'open')],
  ], 0.14);
  vp.armL = aim('emp', vp, vx, [vx - 40, -240], -1, [-0.4, 1], 'relaxed');
  const tilt = (Math.atan(HILL) * 180) / Math.PI;
  return {world: 'hill', light: 'clear', cam: on(200, -330 - gH(200), D, 0.5, 1.3, 35, 300), body: street(<>
    <Prop16 x={tx} d={D + 60} y={-gH(tx)} name="tram"><g transform={`rotate(${tilt}) scale(-1 1)`}><HorseTram rock={kick(t - STOP, {rise: 0.04, damp: 3, w: 8}) * 5} brake={brake * (1 - sm(t, STOP + 0.4, STOP + 0.8))} roll={(tx - txA) * 2} t={t} blink={kick(t - T('trams'), {rise: 0.03, damp: 9, w: 6})} look={-1} /></g></Prop16>
    <Cast16 look="emp" x={vx} d={D} y={-gH(vx)} name="vik" pose={vp} ready xtra={{fb: fbOf(t), ep: pendulum(t - STOP, {amp: 20, w: 8, damp: 1.4})}} />
  </>, 110)};
};
export const _s16b23 = {TE};
