// Short #17 — the BLOCKED REEL for scenes 2, 4, shame, 5, 6, 7 and the loop (gate). Every beat is staged on its word with
// the real props, cast, light and camera; motion is keyframed (poses ease, arms aim, people walk), not yet polished.
// Shots inside a scene hand over through an object (the camera pushes into it, the next shot opens out of a matching
// one); hard cuts only where plan17's CUTS17 lists them.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {Hand2} from '../../flatgeo/arm2';
import {P, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {
  Awning, Book61, BookSpine, BookStall, Brush, Building17, C17P, Car17, Carriage, CashEnvelope, Chair17, CoinBox, Counter17, CounterBell, Cradle, Cup, Drawer, Earpiece, Envelope17, Ferry,
  Flake, GiantKey, GovLetter, GreenLamp, HotelFront, Island, Ladder, LampGlow, Mountains, PaintPot, Paper17, QNote, RoomDoor, Scale17, SealStamp, Sheets, SoldBoard, Suitcase,
  T17, Telephone, Tower, ladderPt,
} from '../props17';
import {Mood, Cast16, Prop16, Z, body16, person16, sm} from './kit16';
import {Held, aim, alive, chestAt, headAt, sitLegs, skinOf, upr} from './h16';
import {whoOf16} from './costume16';
import {Gait, Seg as Stride, gait, gaitArm, legLen, stepsFor} from '../gait';
import {flutter} from './s16a';
import {R17, TD, TS, TX, edge, scene1} from './s17a';
import {roomSet, Table3, ROOM} from './s17c';
import {END, SC, T, clamp01, lerp, on} from './plan17';
import {Cam3, mixCam} from '../camera';
import {path} from '../moves';

// ---------- helpers ----------
type ArmT = [P, Hand2?, number?] | null | undefined;
type FigO = {x: number; mood?: Mood; turn?: number; segs?: Stride[]; w?: number; extra?: Pose; R?: ArmT; L?: ArmT; seed?: number; sit?: number; dir?: 1 | -1; stop?: boolean};
// a person: idle life + an optional walk + arm targets (world points, y relative to the floor they stand on)
export const fig = (look: string, t: number, frame: number, o: FigO) => {
  let x = o.x;
  let legs: Pose = {};
  let gt: Gait | null = null;
  if (o.segs) {
    // the step count comes from the distance and his leg length (never from the plan); fast = a run
    const who = whoOf16(look), [t0, x1, n0, d0 = 0.32] = o.segs[0], T0 = n0 * d0, run = Math.abs(x1 - o.x) / T0 > 3.4 * legLen(who);
    const n = stepsFor(who, x1 - o.x, run);
    gt = gait(t, o.x, [[t0, x1, n, T0 / n]], {who, run, stop: o.stop});
    x = gt.x; legs = {...gt.legs, pelvis: [0, gt.dip]};
  }
  if (o.sit) legs = sitLegs(look, o.sit, o.dir ?? 1, 110, 8) as Pose;
  const al = alive(t, o.seed ?? 3);
  const base = person16(look, t, frame, o.mood ?? 'idle', gt ? lerp(o.turn ?? 0, gt.dir * 1.0, gt.env) : o.turn ?? 0, {});
  const pose: Pose = {...base, ...legs, lean: (base.lean ?? 0) + al.sway * 0.4 + (gt?.lean ?? 0), spine: (base.spine ?? 0) + (gt?.spine ?? 0), headNod: (base.headNod ?? 0) + al.nod + (gt?.nod ?? 0), ...o.extra};
  const pz = body16(look, pose);
  if (gt && gt.env > 0.01 && !o.R) pz.armR = gaitArm(gt, 1);
  if (gt && gt.env > 0.01 && !o.L) pz.armL = gaitArm(gt, -1);
  if (o.R) pz.armR = aim(look, pz, x, o.R[0], 1, [0.5, 0.8], o.R[1] ?? 'grip', o.R[2] ?? 0);
  if (o.L) pz.armL = aim(look, pz, x, o.L[0], -1, [-0.5, 0.8], o.L[1] ?? 'grip', o.L[2] ?? 0);
  return {x, pz, head: headAt(look, pz, x), up: (s: -1 | 1) => upr(look, pz, x, s)};
};
export const held = (look: string, up: number, el: React.ReactNode, dx = 0, dy = 0) => <Held up={up} skin={skinOf(look)} dx={dx} dy={dy}>{el}</Held>;
const k01 = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
// hand-over zoom: push into a screen point at the end of a shot, open out of one at the start of the next
const hand = (t: number, t0: number, t1: number, inAt?: P, outAt?: P): R17['zoom'] => {
  if (outAt && t > t1 - 0.24) return {k: 0.75 * sm(t, t1 - 0.24, t1), at: outAt};
  if (inAt && t < t0 + 0.28) return {k: 0.75 * (1 - sm(t, t0, t0 + 0.28)), at: inAt};
  return undefined;
};
const shot = <S extends string>(t: number, keys: [number, S][]): S => { let s = keys[0][1]; for (const [a, k] of keys) if (t >= a) s = k; return s; };

// =====================================================================================================================
// SCENE 2 — setup (SC.s2 – SC.s3): the 1889 tower → twenty years → rusty → cost a fortune → the letter → the hotel → invited
// =====================================================================================================================
const S2 = {A: SC.s2, B: T('now') - 0.12, D: T('so') - 0.06, E: T('took') - 0.1, F: T('and', 2) - 0.12, END: SC.s3};
const S2D = 600, S2S = 0.42; // the whole tower, small, at depth 600
const leaves = (t: number, t0: number, n: number, c: string, seed: number) => Array.from({length: n}).map((_, i) => {
  const k = t - t0 - i * 0.07;
  if (k < 0) return null;
  const f = flutter(k, [-700 + ((i * 197 + seed * 53) % 1400), -1200 - ((i * 71) % 300)], [20 + (i % 5) * 10, 60], {floor: 0, seed: i + seed});
  return <g key={`${seed}-${i}`} transform={`translate(${f.x} ${f.y})`}><Flake a={f.a} s={1.6} c={c} /></g>;
});
const scene2A = (t: number, frame: number): R17 => {
  // the tower in 1889 colours with plain flags and a crowd; through "twenty years" the seasons pass (leaves, snow) and the
  // paint dulls to 1925 brown; the crowd thins
  const age = sm(t, T('twenty') - 0.1, T('years') + 0.5);
  const crowd = [[-560, 'd2', 0.3], [-380, 'd7', -0.3], [-180, 'd5', 0.2], [220, 'd3', -0.2], [420, 'd8', 0.4], [600, 'd1', -0.4]] as const;
  const body = (
    <Z>
      <Prop16 x={0} d={S2D} name="t89" lit={false}><g opacity={1 - age}><Tower s={S2S} paint="1889" flags t={t} detail={0.4} /></g></Prop16>
      <Prop16 x={0} d={S2D - 1} name="t25" lit={false}><g opacity={age}><Tower s={S2S} paint="1925" t={t} detail={0.4} rust={0.6} /></g></Prop16>
      <Prop16 x={0} d={S2D - 40} name="leaves" lit={false}>{leaves(t, T('twenty') - 0.05, 14, '#C8823A', 1)}{leaves(t, T('years') - 0.1, 16, '#F4F6F8', 2)}</Prop16>
      {crowd.map(([x, look, turn], i) => {
        const rank = [0, 1, 2, 2, 1, 0][i], t0 = T('twenty') + 0.22 * rank; // the outermost leave first, so nobody walks through anyone
        const leave = sm(t, t0, t0 + 0.3);
        if (t > t0 + 2.6) return null; // well off screen by then
        const segs: Stride[] = [[t0, x + (x < 0 ? -1700 : 1700), 8, 0.3]];
        const f = fig(look, t, frame, {x, turn: leave > 0 ? (x < 0 ? -0.6 : 0.6) : turn, segs, seed: i});
        return <Cast16 key={look} look={look} x={f.x} d={330 + 15 * i} name={look} pose={f.pz} ready />;
      })}
      <Prop16 x={-820} d={360} name="lampA"><GreenLamp /></Prop16>
      <Prop16 x={840} d={380} name="lampB"><GreenLamp /></Prop16>
      <Prop16 x={-300} d={420} name="bench"><g transform="scale(0.9)"><rect /></g></Prop16>
    </Z>
  );
  const cam = path(on(0, -560, S2D, 0.52, 0.66), [[T('twenty') - 0.3, on(0, -520, S2D, 0.54, 0.6), 1.6]])(t);
  return {world: 'champ', light: 'grey', cam, body, zoom: hand(t, S2.A, S2.B, [545, 1180])};
};
const W2 = 1080, H2 = 1920;
// B + C: at the foot of the leg (the scene-1 set, grey noon). A painter's brush pushes off a rust flake; pull back: three
// painters on cradles, paint pots; at "fortune" coins pour into the box
const scene2B = (t: number, frame: number): R17 => {
  const rusty = T('rusty'), fort = T('fortune');
  const pushK = sm(t, rusty - 0.3, rusty + 0.05);
  const paint1 = fig('paint', t, frame, {x: -330, turn: 0.4, R: [[edge(-520) - 330 - 18 + 330 - 330 + 330 - 60 * (1 - pushK), -520 + 20 * pushK], 'grip', -40], L: [[-380, -260], 'grip'], seed: 4});
  // flake: sits on the iron, then pops off at "rusty" and flutters down
  const fk = t - rusty;
  const fl = fk > 0 ? flutter(fk, [edge(-560) - 10, -560], [-60, -120], {floor: 0, seed: 7}) : {x: edge(-560) - 10, y: -560, a: 0};
  const coins = Array.from({length: 7}).map((_, i) => {
    const k = t - fort - i * 0.06;
    if (k < 0 || k > 0.5) return null;
    const p: P = [520 + 30 * Math.sin(i), -760 + 900 * k * k * 3.4];
    return p[1] > -150 ? null : <path key={i} d={circleD(p[0], p[1], 16)} fill={C17P.brass} />;
  });
  const cashier = fig('clerk', t, frame, {x: 640, turn: -0.4, R: [[560, -560 + 30 * Math.sin(t * 9) * sm(t, fort - 0.2, fort)], 'grip'], seed: 6});
  const body = (
    <Z>
      <Prop16 x={TX} d={TD} name="tower" lit={false}><Tower s={TS} detail={1} rust={0.85} t={t} /></Prop16>
      {[[-1500, -900], [-900, -1700]].map(([x, y], i) => {
        const p = fig(i ? 'd8' : 'd6', t, frame, {x: 0, turn: 0.5, R: [[edge(y) - x - 80 + 40 * Math.sin(t * 5 + i), -380], 'grip', -30], seed: 8 + i});
        return (
          <React.Fragment key={i}>
            <Prop16 x={x} d={TD - 4 - i} y={y} name={`cr${i}`}><Cradle L={-y} /></Prop16>
            <Cast16 look={i ? 'd8' : 'd6'} x={x} y={y + 20} d={TD - 8 - i} name={`pt${i}`} pose={p.pz} ready holdR={held('paint', p.up(1), <Brush />, 0, 0)} />
            <Prop16 x={x + 90} d={TD - 6 - i} y={y + 20} name={`pp${i}`}><PaintPot /></Prop16>
          </React.Fragment>
        );
      })}
      <Cast16 look="paint" x={paint1.x} d={TD - 30} name="painter" pose={paint1.pz} ready holdR={held('paint', paint1.up(1), <Brush />)} holdL={held('paint', paint1.up(-1), <PaintPot fill={0.7} />, 0, 30)} />
      <Prop16 x={fl.x} y={fl.y} d={TD - 32} name="flk" lit={false}><Flake a={fl.a} s={3} /></Prop16>
      <Prop16 x={-560} d={TD - 50} name="pots"><PaintPot /><g transform="translate(110 0)"><PaintPot c="#5E6E7E" /></g></Prop16>
      <Prop16 x={520} d={TD - 40} name="box"><CoinBox n={Math.round(7 * sm(t, fort, fort + 0.5))} /></Prop16>
      <Prop16 x={0} d={TD - 41} name="coins" lit={false}>{coins}</Prop16>
      <Cast16 look="clerk" x={cashier.x} d={TD - 20} name="cashier" pose={cashier.pz} ready holdR={held('clerk', cashier.up(1), <CashEnvelope w={110} />)} />
    </Z>
  );
  const close = on(-260, -520, TD - 30, 0.42, 2.1), wide = on(250, -700, TD - 20, 0.5, 0.92);
  const cam = path(close, [[T('and', 1) - 0.2, wide, 0.7]])(t);
  return {world: 'champ', light: 'grey', cam, body, close: t < T('and', 1), far: true, zoom: hand(t, S2.B, S2.D, [150, 700], [540, 1380])};
};
// D: the press (warm lamps). Vik turns the wheel, the platen comes down, the letter slides out; the seal squashes red
const Press: React.FC<{down: number}> = ({down}) => (
  <g>
    <path d={rrectD(-260, -300, 520, 300, 6)} fill={C17P.iron} />
    <path d={rrectD(-300, -330, 600, 40, 6)} fill={C17P.ironDk ?? '#3A3A42'} />
    <path d="M -240 -330 L -240 -820 M 240 -330 L 240 -820" stroke={C17P.iron} strokeWidth={40} />
    <path d={rrectD(-280, -860, 560, 60, 8)} fill={C17P.iron} />
    <path d={rrectD(-16, -860, 32, 280 + 200 * down, 4)} fill={C17P.brass} />
    <path d={rrectD(-200, -590 + 200 * down, 400, 50, 6)} fill="#4A4A52" />
    <g transform={`translate(0 -900) rotate(${down * 300})`}><path d={circleD(0, 0, 90)} fill="none" stroke={C17P.brass} strokeWidth={14} />{[0, 60, 120].map((a) => <path key={a} d={`M ${-90 * Math.cos(a * Math.PI / 180)} ${-90 * Math.sin(a * Math.PI / 180)} L ${90 * Math.cos(a * Math.PI / 180)} ${90 * Math.sin(a * Math.PI / 180)}`} stroke={C17P.brass} strokeWidth={10} />)}</g>
  </g>
);
const scene2D = (t: number, frame: number): R17 => {
  const pr = T('printed'), le = T('letter');
  const down = Math.sin(Math.PI * sm(t, pr - 0.2, pr + 0.45));
  const slide = sm(t, pr + 0.35, pr + 0.7);
  const stamp = sm(t, le - 0.25, le), sq = t > le ? Math.exp(-8 * (t - le)) : 0;
  const letterP: P = [-40 + 360 * slide, -330];
  const v = fig('vik17', t, frame, {x: 520, turn: -0.4, mood: t > le ? 'smile' : 'idle', R: t < pr + 0.5 ? [[120 + 60 * Math.cos(down * 5), -900 + 60 * Math.sin(down * 5)], 'grip'] : [[letterP[0] + 40, -330 - 110 * (1 - stamp)], 'grip'], L: [[430, -300], 'open', 40], seed: 2});
  const body = (
    <Z>
      <Prop16 x={0} d={520} name="wallP" lit={false}><path d={rrectD(-2400, -2200, 4800, 2200, 0)} fill="#5E4A3A" /><path d={rrectD(-2400, -620, 4800, 620, 0)} fill="#4A3A2E" />{[-1300, 1200].map((x) => <path key={x} d={rrectD(x - 150, -1500, 300, 600, 6)} fill="#E8D8B0" opacity={0.25} />)}</Prop16>
      <Prop16 x={-60} d={300} name="press"><Press down={down} /></Prop16>
      <Prop16 x={0} d={296} name="sheet" lit={false}>{slide > 0 ? <g transform={`translate(${letterP[0]} ${letterP[1]}) rotate(90)`}><GovLetter w={150} seal={t > le ? 1 : 0} squash={sq} /></g> : null}</Prop16>
      <Prop16 x={-500} d={310} name="stack"><path d={rrectD(-120, -330, 240, 330, 4)} fill={C17P.woodDk} />{[0, 1, 2, 3].map((i) => <path key={i} d={rrectD(-110, -360 - i * 10, 220, 10, 2)} fill={C17P.paper} />)}</Prop16>
      <Cast16 look="vik17" x={v.x} d={270} name="vik" pose={v.pz} ready holdR={t >= pr + 0.5 ? held('vik17', v.up(1), <SealStamp />, 0, 10) : undefined} />
      <Prop16 x={260} d={250} name="lampP"><g transform="translate(0 -330)"><LampGlow id="pl2" r={700} o={0.4} /></g></Prop16>
    </Z>
  );
  const cam = path(on(240, -520, 290, 0.46, 1.0), [[le - 0.5, on(330, -420, 290, 0.48, 1.45), 0.5]])(t);
  return {world: 'archive', light: 'lamps', cam, body, close: t > le - 0.4, zoom: hand(t, S2.D, S2.E, [540, 1100], [690, 1070])};
};
// E: the grand hotel. The revolving door turns; Vik comes out in the official's suit and tips his hat to the doorman
const scene2E = (t: number, frame: number): R17 => {
  const g = T('grand');
  const out = sm(t, g - 0.35, g + 0.2);
  const v = fig('off', t, frame, {x: lerp(0, 260, out), turn: 0.5, mood: 'proud', segs: [[g - 0.2, 380, 3, 0.26]], seed: 5});
  const door = fig('clerk', t, frame, {x: -420, turn: 0.4, mood: 'smile', seed: 9, R: t > g + 0.3 ? [[-420 + 20, -640], 'grip'] : undefined});
  const body = (
    <Z>
      <Prop16 x={0} d={600} name="hotel" lit={false}><HotelFront rot={t * 140} lit={0.6} /></Prop16>
      {[-1200, 1300].map((x, i) => <Prop16 key={x} x={x} d={640} name={`b${i}`} lit={false}><Building17 seed={i + 3} /></Prop16>)}
      <Prop16 x={-700} d={420} name="l1"><GreenLamp on={1} /></Prop16>
      <Prop16 x={760} d={430} name="l2"><GreenLamp on={1} /></Prop16>
      <Prop16 x={1100} d={300} name="car"><Car17 c="#6E2E3E" /></Prop16>
      <Cast16 look="clerk" x={door.x} d={400} name="doorman" pose={door.pz} ready />
      {out > 0.02 ? <Cast16 look="off" x={v.x} d={420} name="vik" pose={v.pz} ready xtra={{fb: 6 * Math.sin(t * 2), hel: sm(t, g + 0.4, g + 0.6) * (1 - sm(t, g + 0.9, g + 1.1))}} /> : null}
    </Z>
  );
  const cam = on(60, -560, 420, 0.5, 0.95);
  return {world: 'hotelx', light: 'lamps', cam, body, zoom: hand(t, S2.E, S2.F, [560, 1050], [560, 1000])};
};
// F: the corridor. Vik walks along five doors and flicks an envelope under each; the last door opens on the room
const DOORS = [-600, -220, 160, 540, 920];
const scene2F = (t: number, frame: number): R17 => {
  const t0 = S2.F + 0.05, per = (S2.END - t0 - 0.35) / 5;
  const segs: Stride[] = [[t0 - 0.1, 450, 6, 0.3]];
  const v = fig('off', t, frame, {x: -1000, turn: 0.55, segs, R: [[0, -260], 'grip'], seed: 3});
  v.pz.armR = aim('off', v.pz, v.x, [v.x + 90, -230 + 30 * Math.sin(t * 12)], 1, [0.5, 0.8], 'pinch', 40);
  const body = (
    <Z>
      {roomSet({t, id: 'cor', shut: 1}).props.children.filter((_: unknown, i: number) => i === 0)}
      {DOORS.map((x, i) => {
        const ts = t0 + i * per, slid = sm(t, ts, ts + 0.35);
        const hx = -1000 + 1450 * clamp01((ts - t0 + 0.1) / 1.8) + 90;
        return (
          <React.Fragment key={x}>
            <Prop16 x={x} d={600} name={`dr${i}`} lit={false}><RoomDoor n={3 + i} open={i === 4 ? sm(t, S2.END - 0.4, S2.END) : 0} /></Prop16>
            <Prop16 x={lerp(hx, x, slid)} d={lerp(330, 600, slid)} y={lerp(-230, -6, Math.min(1, slid * 2.5))} name={`ev${i}`} lit={false}>{slid > 0.01 && slid < 0.97 ? <g transform={`scale(1 ${lerp(1, 0.35, slid)})`}><Envelope17 w={110} /></g> : null}</Prop16>
          </React.Fragment>
        );
      })}
      <Cast16 look="off" x={v.x} d={340} name="vik" pose={v.pz} ready holdR={held('off', v.up(1), <Envelope17 w={110} />)} />
    </Z>
  );
  const cam = mixCam(on(-560, -500, 380, 0.46, 1.0), on(820, -460, 560, 0.46, 1.05), sm(t, t0, S2.END - 0.3));
  return {world: 'room', light: 'lamps', cam, body, far: false, zoom: hand(t, S2.F, S2.END, undefined, [600, 940])};
};
export const scene2 = (t: number, frame: number): R17 => {
  const s = shot(t, [[S2.A, 'A'], [S2.B, 'B'], [S2.D, 'D'], [S2.E, 'E'], [S2.F, 'F']]);
  return s === 'A' ? scene2A(t, frame) : s === 'B' ? scene2B(t, frame) : s === 'D' ? scene2D(t, frame) : s === 'E' ? scene2E(t, frame) : scene2F(t, frame);
};

// =====================================================================================================================
// SCENE 4 — Vik runs (hard cut in): the platform, the moving train; the Alps breakfast, three mornings, the paper; "Nothing"
// =====================================================================================================================
const S4 = {A: SC.s4, B: T('every') - 0.3, END: SC.shame};
const scene4A = (t: number, frame: number): R17 => {
  // the train pulls away to the right; Vik runs, matches its speed and swings onto the step, scarf streaming
  const r0 = SC.s4, vT = (t - r0);
  const trainX = 300 + 260 * vT * vT * 1.6;
  const jump = sm(t, T('ran') + 0.05, T('ran') + 0.35);
    const v = fig('trav', t, frame, {x: -1000, mood: jump > 0.5 ? 'smile' : 'idle', segs: [[r0 - 0.3, 330, 6, 0.21]], stop: false, seed: 4});
  const vx = v.x + (vT > 0.95 ? trainX - (300 + 260 * 0.95 * 0.95 * 1.6) : 0);
  v.x = vx;
  const body = (
    <Z>
      <Prop16 x={trainX} d={420} name="train"><Carriage w={2600} roll={vT * 8} /></Prop16>
      <Prop16 x={0} d={700} name="roofS" lit={false}><path d={`M -4000 -1500 L 4000 -1500 L 4000 -1420 L -4000 -1420 Z`} fill="#6E7682" />{Array.from({length: 9}).map((_, i) => <path key={i} d={rrectD(-3600 + i * 900, -1420, 40, 1420, 4)} fill="#7E8692" />)}</Prop16>
      <Prop16 x={-300} d={300} name="clock"><path d="M 0 0 L 0 -900" stroke="#5E6676" strokeWidth={20} /><path d={circleD(0, -950, 90)} fill={C17P.cream} stroke="#5E6676" strokeWidth={14} /></Prop16>
      <Cast16 look="trav" x={v.x} y={-60 * jump} d={330} name="vik" pose={v.pz} ready xtra={{fb: 24 + 6 * Math.sin(t * 14)}} holdL={held('trav', v.up(-1), <Suitcase w={150} />, 0, 20)} />
    </Z>
  );
  const cam = on(vx + 120, -460, 340, 0.5, 0.95);
  return {world: 'station', light: 'station', cam, body, kick: `translate(${2 * Math.sin(t * 40)} 0)`, zoom: hand(t, S4.A, S4.B, undefined, [700, 760])};
};
const scene4B = (t: number, frame: number): R17 => {
  // the terrace: three mornings, each a paper slides in and he snatches it; "Nothing": turns it over, shakes it, relaxes
  const mornings = [T('every') - 0.2, T('he', 4) - 0.05, T('looking') - 0.05];
  const m = mornings.filter((a) => t >= a).length; // 0..3
  const mt = m > 0 ? mornings[m - 1] : mornings[0];
  const snatch = sm(t, mt + 0.15, mt + 0.35);
  const noth = T('nothing'), turnK = sm(t, noth - 0.15, noth + 0.1), shake = t > noth + 0.1 && t < noth + 0.45 ? Math.sin((t - noth) * 50) * 14 : 0;
  const relax = sm(t, noth + 0.45, noth + 0.7);
  const paperP: P = lp2([-220, -300], [40, -330], snatch);
  const v = fig('trav', t, frame, {x: 120, turn: -0.35, mood: relax > 0.5 ? 'smile' : 'stare', R: [[paperP[0] + 70 + shake, paperP[1]], 'grip'], L: [[paperP[0] - 70 + shake, paperP[1]], 'grip'], seed: 6,
    extra: {lean: -6 * relax, spine: 6 * (1 - relax) - 8 * relax}});
  const sunX = [0.9, 0.7, 0.5][Math.max(0, m - 1)];
  const body = (
    <Z>
      <Prop16 x={0} d={9000} name="alps" lit={false}><Mountains snow={1} /></Prop16>
      <Prop16 x={0} d={520} name="rail"><path d={rrectD(-1800, -320, 3600, 26, 6)} fill="#F0ECE2" />{Array.from({length: 24}).map((_, i) => <path key={i} d={rrectD(-1780 + i * 150, -300, 16, 300, 4)} fill="#F0ECE2" />)}</Prop16>
      <Prop16 x={-160} d={300} name="table"><path d={rrectD(-220, -290, 440, 24, 8)} fill="#F4F0E8" /><path d="M 0 -270 L 0 0" stroke="#C8C0B0" strokeWidth={20} /><g transform="translate(-120 -290)"><Cup steam={1} t={t} /></g><path d={ellipseD(80, -294, 60, 10)} fill="#E8E2D4" /></Prop16>
      {snatch < 0.5 && m > 0 ? <Prop16 x={paperP[0]} y={paperP[1]} d={296} name="paperT" lit={false}><Paper17 w={200} open={0.3} /></Prop16> : null}
      <Cast16 look="trav" x={v.x} d={302} name="vik" pose={v.pz} ready holdR={snatch >= 0.5 || m === 0 ? held('trav', v.up(1), <g transform={`translate(-70 0) scale(${turnK > 0.5 ? -1 : 1} 1)`}><Paper17 w={240} back={turnK > 0.5} /></g>, 0, 0) : undefined} />
      <Prop16 x={-900} d={600} name="pine"><path d="M 0 0 L 0 -200 M -180 -200 L 0 -900 L 180 -200 Z" fill="#3E6E52" stroke="#4E3A2A" strokeWidth={30} /></Prop16>
    </Z>
  );
  const cam = path(on(40, -380, 300, 0.52, 1.5), [[mornings[1], on(60, -400, 300, 0.5, 1.62), 0.3], [mornings[2], on(20, -380, 300, 0.52, 1.5), 0.3], [noth - 0.2, on(80, -430, 300, 0.5, 1.9), 0.3]])(t);
  return {world: 'alps', light: 'alps', cam, body, close: true, zoom: hand(t, S4.B, S4.END, [700, 760]), grade: String(sunX)};
};
const lp2 = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const scene4 = (t: number, frame: number): R17 => (t < S4.B ? scene4A(t, frame) : scene4B(t, frame));

// SHAME (hard cut in): the young dealer at the police-station door raises his hand to knock, looks at the key, lowers it,
// hides the key in his coat and turns away
export const sceneShame = (t: number, frame: number): R17 => {
  const t0 = SC.shame;
  const raise = sm(t, t0 + 0.15, t0 + 0.45) * (1 - sm(t, t0 + 1.0, t0 + 1.3));
  const look = sm(t, t0 + 0.6, t0 + 0.8);
  const hide = sm(t, t0 + 1.25, t0 + 1.6);
  const f = fig('yd', t, frame, {x: 60, turn: hide > 0.7 ? -0.35 : 0.4, mood: look > 0.5 ? 'sad' : 'idle', seed: 2,
    R: raise > 0.02 ? [[160, -560 - 40 * raise + 10 * Math.sin(t * 3)], 'fist'] : undefined,
    L: [hide < 0.5 ? [-40, -320 - 60 * look] : [20, -430], 'grip'], extra: {headNod: 8 * look}});
  const body = (
    <Z>
      <Prop16 x={0} d={480} name="station" lit={false}><path d={rrectD(-1600, -1900, 3200, 1900, 0)} fill="#C8BCA8" /><path d={rrectD(120, -820, 360, 820, 6)} fill="#3E4E66" />{T17('POLICE', 70, {x: 300, y: -900, c: '#3E4E66'})}<path d={rrectD(-700, -1300, 380, 500, 6)} fill="#8EA0B4" opacity={0.6} /><path d={rrectD(-1300, -1300, 380, 500, 6)} fill="#8EA0B4" opacity={0.6} /></Prop16>
      <Prop16 x={300} d={470} name="lampPS" y={-860}><path d={circleD(0, 0, 40)} fill="#3E5E9E" /></Prop16>
      <Prop16 x={-500} d={400} name="lampS"><GreenLamp /></Prop16>
      <Cast16 look="yd" x={f.x} d={330} name="yd" pose={f.pz} ready holdL={hide < 0.92 ? held('yd', f.up(-1), <g transform={`rotate(${-70 + 60 * hide}) scale(${1 - 0.5 * hide})`}><GiantKey l={260} /></g>) : undefined} />
    </Z>
  );
  const cam = path(on(120, -520, 330, 0.48, 1.3), [[t0 + 0.55, on(60, -470, 330, 0.5, 1.6), 0.4]])(t);
  return {world: 'street', light: 'grey', cam, body, close: true};
};

// =====================================================================================================================
// SCENE 5 — the same room by bright day; Gus asks
// =====================================================================================================================
const S5 = {A: SC.s5, C1: T('he', 5) - 0.05, C2: T('little') + 0.25, D: T('is') - 0.25, E: T('when', 1) - 0.1, END: SC.s6};
const D5 = [{look: 'd6', x: -900, d: 170}, {look: 'd7', x: -690, d: 170}, {look: 'd5', x: -470, d: 350}, {look: 'd8', x: -240, d: 350}];
const GUS = {x: 1000, d: 160}, NIK = {x: 1250, d: 200};
const room5 = (t: number, frame: number, o: {police?: number; blow?: number}) => {
  const lip0 = T('same') - 0.1, gusUp = T('gus') - 0.15, freeze = gusUp + 0.05;
  const write = sm(t, T('wasnt', 1) - 0.1, T('proud') + 0.2), give = sm(t, T('ask') - 0.25, T('ask') + 0.1);
  const vik = fig('off', t, frame, {x: 440, turn: 0.35, mood: t > freeze && t < freeze + 0.2 ? 'proud' : t > freeze ? 'stare' : 'proud', seed: 1,
    L: t > lip0 && t < gusUp + 0.1 ? [[440 - 8, -540], 'point', 10] : undefined});
  const ds = D5.map((q, i) => {
    const on1 = t > lip0 + 0.16 * (i + 1) && t < T('this') + 0.6;
    const f = fig(q.look, t, frame, {x: q.x, turn: 0.35, seed: 10 + i, L: on1 ? [[q.x + 4, q.look === 'd6' ? -260 : -540], 'point', -10] : undefined});
    return {...q, ...f};
  });
  const gusTurn = t < T('gus') - 0.3 ? 0.2 : 1.0; // side view only at 0–0.3 or ≥ 0.8
  const g = fig('gus17', t, frame, {x: GUS.x, turn: -gusTurn, mood: 'idle', seed: 7,
    R: t > gusUp && t < T('and', 6) ? [[GUS.x + 20, -430], 'open'] : write > 0 && give < 1 ? [[GUS.x - 70 - 190 * give, -40 - 14 * Math.sin(t * 20) * (1 - give) - 60 * give], 'pinch'] : undefined,
    L: write > 0 && give < 0.5 ? [[GUS.x - 70, -30], 'grip'] : undefined});
  const nik = fig('nik17', t, frame, {x: NIK.x, turn: -0.5, mood: give > 0.5 ? 'gasp' : 'idle', seed: 5, R: give > 0.6 ? [[NIK.x - 70, -90], 'pinch'] : undefined});
  const pol = o.police ?? 0;
  const p1 = fig('pol1', t, frame, {x: 1250, turn: -0.6, mood: 'shout', seed: 3, segs: pol > 0 ? [[T('burst') - 0.05, 640, 3, 0.2]] : undefined});
  const p2 = fig('pol2', t, frame, {x: 1500, turn: -0.6, mood: 'gasp', seed: 4, segs: pol > 0 ? [[T('burst') + 0.25, 1000, 3, 0.2]] : undefined});
  return {vik, ds, g, nik, p1, p2, write, give, pol};
};
const scene5A = (t: number, frame: number): R17 => {
  // same staging as scene 3, by day: the four copy the finger to the lips; Gus raises one hand; Vik's smile freezes;
  // Gus writes one line and hands it to Nik
  const r = room5(t, frame, {});
  const noteIn = r.write > 0 && r.give < 0.8, noteNik = r.give >= 0.8;
  const body = (
    <Z>
      {roomSet({t, day: 1, shut: 0, id: 'r5'})}
      {r.ds.map((q) => <Cast16 key={q.look} look={q.look} x={q.x} d={q.d} name={q.look} pose={q.pz} ready />)}
      <Cast16 look="off" x={r.vik.x} d={ROOM.VIK.d} name="vik" pose={r.vik.pz} ready />
      <Prop16 x={0} d={ROOM.TABLE.d} name="table5" lit={false}>
        <Table3 lamp={0} glowId="g5"><g transform={`translate(${ROOM.SCX} ${ROOM.TOP}) scale(0.55)`}><Scale17 v={0} /></g><g transform={`translate(${ROOM.MX} ${ROOM.TOP})`}><path d={rrectD(-60, -24, 120, 24, 4)} fill={C17P.woodDk} /><path d="M -60 -24 Q -30 -150 -6 -330 L 6 -330 Q 30 -150 60 -24 Z" fill="#9A6A3E" /></g></Table3>
      </Prop16>
      <Cast16 look="gus17" x={r.g.x} d={GUS.d} name="gus" pose={r.g.pz} ready holdR={noteIn ? held('gus17', r.g.up(1), <QNote w={110} />, 0, 0) : undefined} />
      <Cast16 look="nik17" x={r.nik.x} d={NIK.d} name="nik" pose={r.nik.pz} ready holdR={noteNik ? held('nik17', r.nik.up(1), <QNote w={110} />) : undefined} />
    </Z>
  );
  const cam = path(on(-470, -330, 270, 0.56, 1.0), [[T('same') + 0.1, on(300, -330, 260, 0.56, 1.0), 0.9], [T('this') - 0.1, on(820, -380, 200, 0.52, 1.35), 0.6], [T('gus') + 0.35, on(960, -330, 190, 0.5, 1.7), 0.4]])(t);
  return {world: 'room', light: 'bright', cam, body, far: false, close: t > T('gus'), zoom: hand(t, S5.A, S5.C1, undefined, [700, 1020])};
};
const scene5C1 = (t: number, frame: number): R17 => {
  // Nik out of the door, down the corridor and the stairs three at a time, leaning into the corner
  const t0 = S5.C1;
  const xA = 1300 - 1200 * (S5.C2 - t0 + 0.2);
  const x = gait(t, xA, [[t0 - 0.2, 1300, stepsFor('nik', 1300 - xA, true), (S5.C2 - t0 + 0.2) / stepsFor('nik', 1300 - xA, true)]], {who: 'nik', run: true, stop: false}).x, down = Math.max(0, (x - 300) / 700);
  const n = fig('nik17', t, frame, {x: xA, seed: 2, segs: [[t0 - 0.2, 1300, 1, S5.C2 - t0 + 0.2]], stop: false});
  const y = -Math.max(0, Math.min(700, (x - 300))) * -0.6;
  const body = (
    <Z>
      <Prop16 x={0} d={600} name="corr" lit={false}><path d={rrectD(-3000, -2400, 6000, 2400, 0)} fill="#3E7A62" /><path d={rrectD(-3000, -450, 6000, 450, 0)} fill="#2E5E4C" />{[-1600, -900, -200].map((dx) => <g key={dx} transform={`translate(${dx} 0)`}><RoomDoor n={2} /></g>)}</Prop16>
      <Prop16 x={300} d={330} name="stairs">{Array.from({length: 8}).map((_, i) => <path key={i} d={rrectD(i * 90, i * 90 - 60, 120, 60, 4)} fill={C17P.wood} />)}<path d="M 0 -300 L 720 420" stroke={C17P.brass} strokeWidth={14} /></Prop16>
      <Cast16 look="nik17" x={n.x} y={y} d={320} name="nik" pose={n.pz} ready holdR={held('nik17', n.up(1), <QNote w={110} />)} />
    </Z>
  );
  void down;
  const cam = on(x + 60, -300 + y, 320, 0.5, 1.15);
  return {world: 'room', light: 'bright', cam, body, far: false, zoom: hand(t, S5.C1, S5.C2, [300, 700], [640, 1100])};
};
const scene5C2 = (t: number, frame: number): R17 => {
  // the street: Nik runs flat out, cap brim up, past awnings and a car, to the ministry doors on "ministry"
  const t0 = S5.C2, TT = T('ministry') + 0.1 - t0 + 0.2, xA = 1500 - 1200 * TT;
  const n = fig('nik17', t, frame, {x: xA, seed: 2, segs: [[t0 - 0.2, 1500, 1, TT]]}), x = n.x;
  const body = (
    <Z>
      {[-2600, -1700, -800, 100].map((bx, i) => <Prop16 key={bx} x={bx} d={620} name={`sb${i}`} lit={false}><Building17 seed={i + 6} /><g transform="translate(0 -620)"><Awning c={i % 2 ? '#2E6E5E' : '#8E5E3E'} /></g></Prop16>)}
      <Prop16 x={1500} d={620} name="ministry" lit={false}><path d={rrectD(-700, -1800, 1400, 1800, 0)} fill="#E8DCC4" />{[-500, -250, 0, 250, 500].map((cx) => <path key={cx} d={rrectD(cx - 40, -1300, 80, 1300, 6)} fill="#F4ECDC" />)}<path d={rrectD(-700, -1440, 1400, 120, 0)} fill="#D8CCB4" />{T17('MINISTRY', 110, {y: -1360, c: '#5E5040'})}<path d={rrectD(-160, -560, 320, 560, 8)} fill="#4E3E30" /></Prop16>
      <Prop16 x={-400} d={420} name="lampN"><GreenLamp /></Prop16>
      <Prop16 x={600} d={440} name="lampN2"><GreenLamp /></Prop16>
      <Prop16 x={-1100} d={380} name="carN"><Car17 /></Prop16>
      <Cast16 look="nik17" x={n.x} d={330} name="nik" pose={n.pz} ready holdR={held('nik17', n.up(1), <QNote w={110} />)} />
    </Z>
  );
  const cam = on(Math.min(x + 120, 1420), -420, 340, 0.52, 0.9);
  return {world: 'street', light: 'morning', cam, body, zoom: hand(t, S5.C2, S5.D, [600, 1100], [560, 1180])};
};
const scene5D = (t: number, frame: number): R17 => {
  // the ministry counter: Nik slaps the note down; the clerk reads it, looks at the tower in the window, at Nik — holds —
  // and grabs the phone
  const slap = T('is') - 0.05, read = T('our'), atTower = T('tower', 3) - 0.05, atNik = T('sale') - 0.05, grab = atNik + 0.5;
  const lift = sm(t, grab, grab + 0.15);
  const c = fig('clerk', t, frame, {x: 160, turn: atTower < t && t < atNik ? -0.2 : -0.45, mood: t > atNik ? 'stare' : 'idle', seed: 8,
    R: lift > 0 ? [[240 - 80 * lift, -320 - 300 * lift], 'grip'] : [[80, -320], 'open', -40], L: t > read && t < atNik ? [[0, -330], 'pinch'] : undefined,
    extra: {headTurn: t > atTower && t < atNik ? 0.5 : 0, headNod: t > read && t < atTower ? 8 : 0}});
  const n = fig('nik17', t, frame, {x: -330, turn: 0.4, mood: 'idle', seed: 4, R: t < slap + 0.35 ? [[-150 + 110 * sm(t, slap - 0.3, slap), -300], 'open', 60] : undefined});
  const noteOn = t > slap;
  const body = (
    <Z>
      <Prop16 x={0} d={600} name="hall" lit={false}><path d={rrectD(-2400, -2400, 4800, 2400, 0)} fill="#D8CCB8" /><path d={rrectD(380, -1500, 520, 900, 6)} fill="#BFD8E8" /><g transform="translate(640 -620)"><Tower s={0.28} /></g><path d={rrectD(380, -1500, 520, 900, 6)} fill="none" stroke="#8E7E6A" strokeWidth={24} /><path d="M 640 -1500 L 640 -600 M 380 -1050 L 900 -1050" stroke="#8E7E6A" strokeWidth={14} /></Prop16>
      <Cast16 look="clerk" x={c.x} d={330} name="clerk" pose={c.pz} ready holdR={lift > 0.5 ? held('clerk', c.up(1), <Earpiece />) : undefined} />
      <Prop16 x={-40} d={260} name="counter"><g transform="scale(1 0.72)"><Counter17 w={1100} /></g><g transform="translate(-20 -300)">{noteOn ? <QNote w={200} /> : null}</g><g transform="translate(300 -290)"><Telephone lift={lift} /></g><g transform="translate(-420 -290)"><CounterBell /></g></Prop16>
      <Cast16 look="nik17" x={n.x} d={200} name="nik" pose={n.pz} ready holdR={!noteOn ? held('nik17', n.up(1), <QNote w={110} />) : undefined} />
    </Z>
  );
  const cam = path(on(-60, -420, 260, 0.5, 1.5), [[read - 0.1, on(-80, -380, 260, 0.46, 2.0), 0.3], [atTower - 0.1, on(80, -520, 300, 0.42, 1.35), 0.3]])(t);
  return {world: 'ministry', light: 'ministry', cam, body, close: true, zoom: hand(t, S5.D, S5.E, [560, 1180])};
};
const scene5E = (t: number, frame: number): R17 => {
  // (cut) the room: the door bursts open, two policemen; the window: curtains blowing, the chair rocking, the second SOLD
  // sign swinging from the latch, Vik sliding down the knotted sheets with his suitcase; Gus holds up the model and shrugs
  const burst = T('burst'), out = T('out') - 0.1;
  const pol = sm(t, burst - 0.05, burst + 0.3);
  const r = room5(t, frame, {police: pol});
  const slide = sm(t, out - 0.3, T('window') + 0.6);
  const vy = -900 + 900 * slide;
  const sv = fig('trav', t, frame, {x: 0, turn: 0.2, mood: 'smile', seed: 2, R: [[20, -520], 'grip'], L: [[-20, -420], 'grip'], extra: {legL: {hip: 0, knee: 0, foot: [-30, -40]}, legR: {hip: 0, knee: 0, foot: [40, -10]}}});
  const shrug = sm(t, T('window') + 0.2, T('window') + 0.45);
  const g = fig('gus17', t, frame, {x: 260, turn: -1.0, seed: 7, R: [[150, -170 - 30 * shrug], 'grip'], L: [[320, -150 - 40 * shrug], 'open'], extra: {shrug: 14 * shrug}});
  const sway = 6 * Math.sin(t * 3.2);
  const body = (
    <Z>
      {roomSet({t, day: 1, shut: 0, blow: 1, door: pol, id: 'r5e', view: <g><g transform="translate(120 -900)"><Sheets L={1300} sway={sway * 0.4} /></g><g transform={`translate(${120 + sway * 4} ${vy + 80})`}><TinyVik t={t} /></g></g>})}
      <Prop16 x={ROOM.WIN.x + 280} d={ROOM.WIN.d - 6} y={-760} name="sold2"><g transform={`rotate(${14 * Math.sin(t * 4.2)})`}><path d="M 0 0 L 0 90" stroke="#C8AE7E" strokeWidth={5} /><g transform="translate(0 150)"><SoldBoard w={170} /></g></g></Prop16>
      <Prop16 x={ROOM.WIN.x + 300} d={ROOM.WIN.d - 200} name="chair5"><Chair17 rock={10 * Math.sin(t * 5) * Math.exp(-(t - burst) * 0.8)} /></Prop16>
      <Cast16 look="pol1" x={r.p1.x} d={250} name="p1" pose={r.p1.pz} ready />
      <Cast16 look="pol2" x={r.p2.x} d={280} name="p2" pose={r.p2.pz} ready />
      <Cast16 look="gus17" x={g.x} d={200} name="gus" pose={g.pz} ready holdR={held('gus17', g.up(1), <g transform="scale(0.8)"><path d={rrectD(-60, -24, 120, 24, 4)} fill={C17P.woodDk} /><path d="M -60 -24 Q -30 -150 -6 -330 L 6 -330 Q 30 -150 60 -24 Z" fill="#9A6A3E" /></g>, 0, 0)} />
    </Z>
  );
  const cam = path(on(700, -520, 400, 0.48, 0.8), [[out - 0.35, on(ROOM.WIN.x, -820, ROOM.WIN.d - 60, 0.42, 1.0), 0.4], [T('window') + 0.15, on(100, -420, 300, 0.5, 1.1), 0.35]])(t);
  return {world: 'room', light: 'bright', cam, body, far: false};
};
export const scene5 = (t: number, frame: number): R17 => {
  const s = shot(t, [[S5.A, 'A'], [S5.C1, 'C1'], [S5.C2, 'C2'], [S5.D, 'D'], [S5.E, 'E']]);
  return s === 'A' ? scene5A(t, frame) : s === 'C1' ? scene5C1(t, frame) : s === 'C2' ? scene5C2(t, frame) : s === 'D' ? scene5D(t, frame) : scene5E(t, frame);
};

// =====================================================================================================================
// SCENE 6 — the real one (hard cut in): the ferry in the mist; the archive drawer that runs on and on; the book lands
// =====================================================================================================================
const S6 = {A: SC.s6, B: T('but', 2) - 0.1, C: T('just') - 0.15, END: SC.s7};
const scene6 = (t: number, frame: number): R17 => {
  if (t < S6.B) {
    const rock = 2 * Math.sin(t * 1.4);
    const p = fig('pris', t, frame, {x: 0, turn: 1.57, seed: 1, R: [[60, -330], 'grip'], L: [[50, -320], 'grip'], extra: {headNod: 4}}); // seen from the side, far, in the mist: no face
    const body = (
      <Z>
        <Prop16 x={600} d={4000} name="island" lit={false}><g opacity={0.7}><Island /></g></Prop16>
        {[0, 1, 2].map((i) => <Prop16 key={i} x={0} d={1200 + i * 900} name={`mist${i}`} lit={false}><path d={rrectD(-6000, -700 - i * 150 + 40 * Math.sin(t * 0.6 + i), 12000, 260, 130)} fill="#C8D4E0" opacity={0.28} /></Prop16>)}
        <Prop16 x={0} d={600} name="sea" lit={false}><path d={rrectD(-8000, -40, 16000, 4000, 0)} fill="#4E6A86" />{Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-3000 + i * 360 + ((t * 80) % 360)} ${10 + (i % 3) * 40} q 60 -18 120 0`} stroke="#8EA6BE" strokeWidth={8} fill="none" />)}</Prop16>
        <Prop16 x={-200} d={420} name="ferry"><Ferry rock={rock} /></Prop16>
        <Cast16 look="pris" x={p.x} y={-80} d={430} name="pris" pose={p.pz} ready haze={0.9} />
      </Z>
    );
    const cam = path(on(-40, -380, 430, 0.56, 0.95), [[S6.A + 0.4, on(300, -600, 1200, 0.5, 0.35), 3.2]])(t);
    return {world: 'sea', light: 'prison', cam, body, kick: `rotate(${rock * 0.3} 540 960)`, zoom: hand(t, S6.A, S6.B, undefined, [560, 900])};
  }
  if (t < S6.C) {
    const out = 1600 * sm(t, S6.B + 0.15, S6.C - 0.1);
    const c = fig('clerk', t, frame, {x: 420, turn: -0.5, mood: 'stare', seed: 4, R: [[300, -380], 'grip']});
    const body = (
      <Z>
        <Prop16 x={0} d={500} name="cab" lit={false}>{Array.from({length: 6}).map((_, i) => Array.from({length: 7}).map((_, j) => <path key={`${i}${j}`} d={rrectD(-1500 + i * 520, -2200 + j * 310, 500, 290, 4)} fill={C17P.woodDk} />))}{Array.from({length: 6}).map((_, i) => Array.from({length: 7}).map((_, j) => <path key={`h${i}${j}`} d={rrectD(-1300 + i * 520, -2100 + j * 310, 100, 22, 6)} fill={C17P.brass} />))}</Prop16>
        <Prop16 x={0} d={360} y={-300} name="drawer"><Drawer out={out} /></Prop16>
        <Cast16 look="clerk" x={c.x} d={330} name="clerk" pose={c.pz} ready holdR={held('clerk', c.up(1), <g><path d={rrectD(-20, -10, 40, 50, 6)} fill={C17P.brass} /><path d={circleD(0, -30, 30)} fill="#FFE8A8" /></g>)} />
        <Prop16 x={300} d={320} name="glowA" y={-400} lit={false}><LampGlow id="ga6" r={600} o={0.4} /></Prop16>
      </Z>
    );
    const cam = path(on(0, -420, 360, 0.44, 1.1), [[S6.B + 0.4, on(0, -120, 260, 0.5, 1.5), 2.4]])(t);
    return {world: 'archive', light: 'library', cam, body, close: true, zoom: hand(t, S6.B, S6.C, [560, 900], [540, 1100])};
  }
  // the book drops onto the library table and lands on its spine: "1961"
  const land = T('book'), fall = sm(t, land - 0.35, land);
  const bounce = t > land ? 30 * Math.exp(-9 * (t - land)) * Math.abs(Math.sin((t - land) * 18)) : 0;
  const body = (
    <Z>
      <Prop16 x={0} d={600} name="shelves" lit={false}>{Array.from({length: 5}).map((_, j) => <g key={j}><path d={rrectD(-2000, -2200 + j * 400, 4000, 30, 0)} fill={C17P.woodDk} />{Array.from({length: 40}).map((_, i) => <path key={i} d={rrectD(-2000 + i * 100, -2200 + j * 400 - 300 + (i % 3) * 30, 80, 300 - (i % 3) * 30, 3)} fill={['#5E4A3A', '#3E4E5E', '#6E5E3E', '#4E3A4A'][(i + j) % 4]} />)}</g>)}</Prop16>
      <Prop16 x={0} d={300} name="ltable"><path d={rrectD(-700, -320, 1400, 40, 6)} fill={C17P.wood} /><path d="M -600 -280 L -600 0 M 600 -280 L 600 0" stroke={C17P.woodDk} strokeWidth={30} /></Prop16>
      <Prop16 x={40} d={296} y={-320 - 900 * (1 - fall) - bounce} name="book"><BookSpine h={300} /></Prop16>
      <Prop16 x={-300} d={298} y={-320} name="lampL"><path d={rrectD(-10, -200, 20, 200, 4)} fill={C17P.brass} /><path d="M -90 -180 L 90 -180 L 60 -260 L -60 -260 Z" fill="#3E6E52" /><g transform="translate(0 -160)"><LampGlow id="gl6" r={700} o={0.45} /></g></Prop16>
    </Z>
  );
  const cam = on(20, -470, 296, 0.46, 1.45);
  return {world: 'library', light: 'library', cam, body, close: true, kick: t > land && t < land + 0.12 ? `translate(0 ${6 * Math.sin((t - land) * 80)})` : undefined, zoom: hand(t, S6.C, S6.END, [560, 1000], [580, 1050])};
};
export {scene6};

// =====================================================================================================================
// SCENE 7 — the echo: the book opens, a pop-up tower becomes the real tower; the SOLD sign fades like wet ink; Vik at a
// book stall under the tower sells the red book to a queue, winks, and swings up the ladder with a sign → the loop
// =====================================================================================================================
const S7 = {A: SC.s7, B: T('maybe', 1) - 0.12, END: SC.loop};
export const scene7 = (t: number, frame: number): R17 => {
  if (t < S7.B) {
    const open = sm(t, S7.A + 0.1, S7.A + 0.6), pop = sm(t, S7.A + 0.5, S7.A + 1.1);
    const fade = sm(t, T('sold', 1) - 0.1, T('all') + 0.2);
    const body = (
      <Z>
        <Prop16 x={0} d={600} name="shelves7" lit={false}><path d={rrectD(-2000, -2200, 4000, 2200, 0)} fill="#4A3A34" /></Prop16>
        <Prop16 x={0} d={300} name="ltable7"><path d={rrectD(-700, -320, 1400, 40, 6)} fill={C17P.wood} /></Prop16>
        <Prop16 x={60} d={296} y={-330} name="book7" lit={false}><g transform="scale(1 0.5)"><Book61 w={300} open={open} spine={false} /></g><g transform={`scale(${pop})`}><Tower s={0.11} paint="1925" /></g>
          {/* the SOLD sign hung on the pop-up tower runs like wet ink and is gone */}
          <g transform="translate(70 -150)" opacity={1 - fade}><path d={rrectD(-50, -20, 100, 40, 4)} fill={C17P.red} />{T17('SOLD', 24, {y: 8, c: '#FFFFFF'})}{fade > 0 ? [0, 1, 2].map((i) => <path key={i} d={rrectD(-40 + i * 36, 18, 8, 60 * fade, 4)} fill={C17P.red} />) : null}</g>
        </Prop16>
      </Z>
    );
    const cam = path(on(60, -400, 296, 0.5, 2.3), [[S7.A + 0.9, on(70, -470, 296, 0.5, 2.8), 1.4]])(t);
    return {world: 'library', light: 'library', cam, body, close: true, zoom: hand(t, S7.A, S7.B, [560, 1050], [560, 900])};
  }
  // under the tower (scene 1's set, crisp morning): the stall, a queue of three, the red book sold; the wink; the ladder
  const sold = T('sold', 2), wink = T('story') + 0.05, go = T('then') - 0.1;
  const climb = sm(t, go + 0.4, S7.END);
  const foot: P = [-640, 0];
  const onLad = ladderPt(foot, -12, 620 * climb);
  const vik = fig('off', t, frame, {x: t < go ? 140 : lerp(140, onLad[0] + 30, sm(t, go, go + 0.4)), turn: t < go ? 0.5 : -0.6, mood: t > wink && t < wink + 0.4 ? 'smile' : 'proud', seed: 2,
    R: t > sold - 0.4 && t < sold + 0.3 ? [[330, -420], 'grip'] : t > go ? [[onLad[0] + 30, onLad[1] - 560], 'grip'] : undefined,
    L: t > go ? [[onLad[0] - 20, onLad[1] - 380], 'grip'] : undefined, extra: {lid: t > wink && t < wink + 0.25 ? 1 : 0, eyes: t > wink && t < wink + 0.25 ? 'half' : 'open'}});
  const q = [['d2', 420], ['d5', 640], ['d7', 860]].map(([look, x], i) => ({look: look as string, ...fig(look as string, t, frame, {x: x as number, turn: -0.5, mood: i === 0 && t > sold ? 'smile' : 'idle', seed: 12 + i, R: i === 0 && t > sold - 0.1 ? [[(x as number) - 80, -420], 'grip'] : undefined})}));
  const body = (
    <Z>
      <Prop16 x={TX} d={TD} name="tower7" lit={false}><Tower s={TS} detail={1} rust={0.7} t={t} /></Prop16>
      <Prop16 x={-640} d={126} name="ladder7"><Ladder len={1150} a={-12} /></Prop16>
      <Prop16 x={180} d={160} name="stall"><BookStall /></Prop16>
      {q.map((p) => <Cast16 key={p.look} look={p.look} x={p.x} d={190} name={p.look} pose={p.pz} ready holdR={p.look === 'd2' && t > sold ? held(p.look, p.up(1), <g transform="scale(0.35)"><Book61 /></g>) : undefined} />)}
      <Cast16 look="off" x={vik.x} y={t > go ? onLad[1] : 0} d={t > go ? 112 : 150} name="vik" pose={vik.pz} ready
        holdL={t > go ? undefined : undefined} holdR={t > sold - 0.4 && t < sold ? held('off', vik.up(1), <g transform="scale(0.35)"><Book61 /></g>) : undefined}
        mid={t > go + 0.2 ? <g transform="translate(60 -300)"><SoldBoard w={160} /></g> : undefined} />
      <Prop16 x={-1300} d={300} name="lamp7"><GreenLamp /></Prop16>
    </Z>
  );
  const cam = mixCam(on(300, -520, 180, 0.5, 1.05), scene1(-0.6, 0).cam, sm(t, go - 0.05, S7.END - 0.1));
  return {world: 'champ', light: 'morning', cam, body, zoom: hand(t, S7.B, S7.END, [560, 900])};
};

function TinyVik({t}: {t: number}) {
  const s = Math.sin(t * 6) * 4;
  return (
    <g>
      <path d={rrectD(-34, -40, 68, 130, 18)} fill="#B8BCC4" />
      <path d={circleD(0, -64, 28)} fill="#3A2E2A" />
      <path d={rrectD(-40, -96, 80, 14, 6)} fill="#E8E2D4" /><path d={rrectD(-24, -118, 48, 26, 8)} fill="#E8E2D4" />
      <path d={`M -30 -30 L -14 -120 M 30 -30 L 14 -120`} stroke="#B8BCC4" strokeWidth={16} strokeLinecap="round" />
      <path d={`M -16 90 L ${-24 + s} 150 M 16 90 L ${24 - s} 150`} stroke="#8E929A" strokeWidth={18} strokeLinecap="round" />
      <g transform="translate(46 70)"><Suitcase w={70} /></g>
    </g>
  );
}
// THE LOOP: the last 0.6 s are scene 1's own first moments, run up to frame 0, so the last frame is frame 0
export const sceneLoop = (t: number, frame: number): R17 => ({...scene1(t - END, frame), lt: t - END});

export const _s17b = {Awning, Car17, CashEnvelope, ellipseD, GovLetter, chestAt, Cam3: null as unknown as Cam3};
