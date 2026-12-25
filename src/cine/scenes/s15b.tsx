// Short #15 story reel: every other scene as key poses on its real camera path, in its real set and light, with the
// real hand-overs (Story15 draws the overlaps). Prices are always signs in the world. Full animation is the BUILD stage.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P} from '../../flatgeo/style';
import {Cam3, project} from '../camera';
import {EASE} from '../motion';
import {path} from '../moves';
import {Plane} from '../Stage';
import {hash, pendulum, toss} from '../physics';
import {
  Apple, BlackCart, C15, Cane, Chimney, Counter, Crate, FlipBoard, Gull, HandCart, HatFigure, Jar, LongTable, MapSheet, Pour, SaltBin, Scoop, Shed,
  Slate, Steamer, Washtub, Burlap, Vat, Wheel,
} from '../props15';
import {Look15} from './costume15';
import {stride} from './Story14';
import {AbroadSet, Cast15, FactorySet, HallSet, Prop15, SeaSet, ShopSet, TownSet, WorksSet, body15, person15, ramp, sm} from './kit15';
import {DOCK, SC, SHOP, STALL, T, YARD, duo, fr, lerp, on} from './plan15';
import {FR1_15, JS, Pile, R15, Tower, WJar, aim, blinks, handAt, lp, palm, scene1, towerPts, vik1} from './s15a';

const board = (k: number, steps: [string, string, number][]) => {
  // a flip board that runs through several numbers: each step [from, to, at]
  let cur = steps[0][0], fr0 = steps[0][0], to = steps[0][0], kk = 1;
  for (const [a, b, at] of steps) { if (k >= at) { fr0 = a; to = b; kk = ramp(k, at, at + 0.16); cur = b; } }
  return {from: fr0, to, k: kk, cur};
};

// ====================================================================================================================
// SCENE 2a: Vik's shop, morning. Crystals pour from the scoop into an orange jar; the trembling man's cup goes still;
// the board flips to 36¢; a jar goes into a crate by the window (the window wipe into the sea travel).
// ====================================================================================================================
const SH = {vik: {x: -120, d: 40}, counter: {x: -40, d: 0}, jar: {x: -150, y: -262}, man: {x: 190, d: -30}, board: {x: 120, y: -760, d: 30}, window: {x: 640, d: 20}};
export const scene2 = (t: number, frame: number): R15 => {
  const t0 = SC.s2;
  const cOpen = on(SH.jar.x, SH.jar.y - 40, SH.counter.d - 1, 0.45, 9, 35, 280);
  const cPour = duo(-380, 360, {maxH: 640, d: 20});
  const cMan = duo(-300, 420, {maxH: 640, d: 0});
  const cBoard = on(SH.board.x - 60, -560, 20, 0.42, 1.25, 35, 300);
  const cWin = duo(150, 900, {maxH: 760, d: 20});
  const cam = path(cOpen, [[t0 + 0.05, cPour, 1.0], [T('bad') - 0.2, cMan, 0.7], [T('thirtysix') - 0.45, cBoard, 0.5], [T('across') - 1.0, cWin, 0.6]])(t);
  const vp = person15('vik', t, frame, 'smile', 0.25, {look: [0.3, 0.5]});
  const vz = body15('vik', vp);
  const scoopAt: P = [SH.jar.x + 20, SH.jar.y - 150];
  vz.armR = aim('vik', vz, SH.vik.x, [scoopAt[0] + 10, scoopAt[1] + 10], 1, [0.8, 0.7], 'grip', -30);
  vz.armL = aim('vik', vz, SH.vik.x, [SH.jar.x - 40, SH.jar.y - 30], -1, [-0.7, 0.8], 'grip');
  const shake = t < T('nerves') + 0.1 ? 1 : 1 - sm(t, T('nerves') + 0.1, T('nerves') + 0.4);
  const mp = person15('t3', t, frame, t > T('nerves') + 0.3 ? 'smile' : 'idle', -0.35, {eyes: t > T('nerves') + 0.3 ? 'half' : 'wide', lean: 3 * Math.sin(t * 40) * shake * 0.4});
  const mz = body15('t3', mp);
  const cup: P = [SH.man.x - 60 + 3 * Math.sin(t * 47) * shake, -150 + 2 * Math.sin(t * 61) * shake];
  mz.armR = aim('t3', mz, SH.man.x, cup, 1, [0.5, 0.9], 'grip');
  mz.armL = aim('t3', mz, SH.man.x, [cup[0] - 10, cup[1] + 12], -1, [-0.5, 0.9], 'relaxed');
  const ch = handAt('t3', mz, SH.man.x, 1).p;
  const b = board(t, [['40', '36', T('thirtysix') - 0.05]]);
  return {
    world: 'shop', light: 'shop', cam,
    set: <ShopSet jars={18} />,
    body: (
      <>
        <Prop15 x={SH.board.x} d={SH.board.d} name="board" y={SH.board.y}><FlipBoard from={b.from} to={b.to} k={b.k} w={300} /></Prop15>
        <Prop15 x={SH.window.x} d={SH.window.d} name="win"><g><path d="M -230 -900 L 230 -900 L 230 -300 L -230 -300 Z" fill={C15.trim} /><path d="M -210 -880 L 210 -880 L 210 -320 L -210 -320 Z" fill="#9FD0D8" /><path d="M 0 -880 L 0 -320 M -210 -600 L 210 -600" stroke={C15.trim} strokeWidth={12} /></g></Prop15>
        <Cast15 look="vik" x={SH.vik.x} d={SH.vik.d} pose={vz} name="vik" ready holdR={<g transform="rotate(180)"><Scoop /></g>} />
        <Prop15 x={SH.counter.x} d={SH.counter.d} name="counter"><Counter w={1000} /></Prop15>
        <Plane d={SH.counter.d - 1} name="pour">
          <g transform={`translate(${-330} -262)`}><SaltBin /></g>
          <WJar p={[SH.jar.x, SH.jar.y]} label="orange" s={1.0} />
          <g transform={`translate(${SH.jar.x + 4} ${SH.jar.y - 150})`}><Pour k={t - t0 + 0.6} floor={95} n={90} /></g>
          {[0, 1, 2].map((i) => <WJar key={i} p={[SH.jar.x + 130 + i * 70, SH.jar.y]} label="orange" />)}
        </Plane>
        <Cast15 look="t3" x={SH.man.x} d={SH.man.d} pose={mz} name="t3" ready />
        <Plane d={SH.man.d - 1} name="cup"><g transform={`translate(${ch[0]} ${ch[1] + 4})`}><path d="M -18 -30 L 18 -30 L 13 0 L -13 0 Z" fill="#E8DCC4" /><path d="M 18 -24 q 14 4 0 16" stroke="#E8DCC4" strokeWidth={5} fill="none" /></g></Plane>
      </>
    ),
    zoom: t > T('across') - 0.62 ? {at: [project(cam, SH.window.x, -600, SH.window.d).x, project(cam, SH.window.x, -600, SH.window.d).y], k: 0} : undefined,
  };
};
// where the shop window is on screen (the window wipe grows from it)
export const shopWindowRect = (t: number) => {
  const r = scene2(t, 0);
  const a = project(r.cam, SH.window.x - 210, -880, SH.window.d), b = project(r.cam, SH.window.x + 210, -320, SH.window.d);
  return {x0: a.x, y0: a.y, x1: b.x, y1: b.y};
};

// ====================================================================================================================
// SEA: one travel over the water: near waves, the middle ship with Vik's crate, the far coast; push into a lit window
// ====================================================================================================================
export const sceneSea = (t: number, frame: number): R15 => {
  const a = on(200, -320, 320, 0.5, 0.62, 35, 240), b = on(1500, -320, 320, 0.5, 0.6, 35, 260), c = on(3250, -560, 4200, 0.42, 0.55, 35, 320);
  const cam = path(a, [[SC.sea + 0.05, b, 0.9]])(t); // then a push (zoom) into the far lit window: no flight through the haze
  void c;
  return {
    world: 'sea', light: 'day', cam,
    set: <SeaSet t={t} />,
    body: (
      <>
        <Plane d={320} name="ship"><g transform={`translate(${lerp(-350, 900, ramp(t, SC.sea - 0.3, SC.hall))} 40)`}><Steamer t={t} crates={3} label="orange" /></g></Plane>
        <Plane d={600} name="gulls">{[0, 1].map((i) => <g key={i} transform={`translate(${1200 + i * 300 + 200 * Math.sin(t * 0.5 + i)} ${-900 - i * 80})`}><Gull t={t + i} /></g>)}</Plane>
        <Plane d={4199} name="lit"><g transform="translate(3250 -560)"><path d="M -60 -80 L 60 -80 L 60 80 L -60 80 Z" fill="#FFD98A" /></g></Plane>
      </>
    ),
    zoom: t > T('thirty') - 0.4 ? {at: [project(cam, 3250, -560, 4199).x, project(cam, 3250, -560, 4199).y], k: EASE.inOut(ramp(t, T('thirty') - 0.4, SC.hall))} : undefined,
  };
};

// ====================================================================================================================
// HALL: thirty tall hats round one long table. 49¢ (all nod). An orange jar rolls down the table, stops at a cane.
// ====================================================================================================================
const HALL = {table: {d: 0, w: 2600}, board: {x: 0, y: -980, d: 400}};
export const sceneHall = (t: number, frame: number): R15 => {
  const a = on(0, -300, 600, 0.5, 0.5, 35, 320), b = on(-200, -420, 0, 0.5, 0.95, 35, 360), c = on(700, -260, 0, 0.55, 1.6, 35, 260);
  const cam = path(a, [[T('agreed') - 0.2, b, 0.7], [T("vik's") - 0.25, c, 0.6]])(t);
  const turnK = sm(t, T('thirty') + 0.1, T('thirty') + 0.4);
  const nod = t > T('fortynine') && t < T('fortynine') + 0.6 ? 10 * Math.sin(ramp(t, T('fortynine'), T('fortynine') + 0.6) * Math.PI) : 0;
  const lean = 8 * sm(t, T('tall') - 0.5, T('tall') - 0.2);
  const roll = EASE.out(ramp(t, T("vik's") - 0.1, T('tall') - 0.6));
  const jarX = lerp(-900, 820, roll);
  const knock = [T('knocking') - 0.3, T('knocking') - 0.08, T('knocking') + 0.12].map((k) => pendulum(t - k, {amp: 1, w: 20, damp: 9}));
  const b2 = board(t, [['36', '49', T('fortynine') - 0.1]]);
  const hats: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 15; i++) {
    const x = -1250 + i * 180 + (row ? 90 : 0), d = row ? 160 : -40;
    hats.push(<Plane key={`${row}-${i}`} d={d} name={`hat${row}${i}`}><g transform={`translate(${x} ${row ? -20 : 0})`}><HatFigure s={row ? 1 : 1.05} turn={turnK * (row ? 0.6 : 0.4)} nod={nod * (0.8 + 0.4 * hash(i, row))} lean={lean * (x < jarX ? 0.4 : 1) * (x - 820 < 0 ? 1 : -1) * 0.6} /></g></Plane>);
  }
  return {
    world: 'hall', light: 'hall', cam,
    set: <HallSet />,
    body: (
      <>
        <Prop15 x={HALL.board.x} d={HALL.board.d} name="board" y={HALL.board.y}><FlipBoard from={b2.from} to={b2.to} k={b2.k} w={360} dark /></Prop15>
        {hats.slice(15)}
        <Prop15 x={0} d={60} name="table"><LongTable w={HALL.table.w} /></Prop15>
        <Plane d={59} name="tjar"><g transform={`translate(${jarX} -190)`}><g transform={`rotate(${roll * 720 * (1 - 0.0)} 0 -26)`}><g transform="rotate(90) translate(26 0)"><Jar label="orange" s={JS} /></g></g></g>
          <g transform={`translate(860 ${-190 - 6 * Math.max(...knock)}) rotate(-8)`}><Cane l={260} /></g>
        </Plane>
        {hats.slice(0, 15)}
      </>
    ),
  };
};

// ====================================================================================================================
// DOOR (hard cut on the knock): the tall-hat man fills Vik's doorway; lays the orange jar down with one finger; Vik
// stands it up, opens the door politely; the hat hits the frame on the way out.
// ====================================================================================================================
export const sceneDoor = (t: number, frame: number): R15 => {
  const a = duo(-300, 520, {maxH: 640}), b = duo(-200, 380, {maxH: 600}), c = duo(-400, 520, {maxH: 570});
  const cam = path(a, [[T('stop') - 0.1, b, 0.5], [T('showed') - 0.4, c, 0.6]])(t);
  const out = sm(t, T('showed') + 0.1, T('out') + 0.4);
  const hp = person15('hat', t, frame, 'idle', -0.35, {eyes: 'half', mouth: 'rest', headTilt: -6, lean: -3 + 4 * sm(t, T('stop') - 0.1, T('stop') + 0.2)});
  const hz = body15('hat', hp);
  const hx = lerp(330, 760, out);
  hz.armR = aim('hat', hz, hx, [hx - 110, -268], 1, [0.5, 0.8], 'point');
  hz.armL = aim('hat', hz, hx, [hx + 30, -200], -1, [-0.5, 0.9], 'grip');
  const vp = person15('vik', t, frame, t > T('showed') ? 'smile' : 'idle', 0.35, {look: [0.6, -0.2], eyes: t < T('showed') ? 'half' : 'open'});
  const vz = body15('vik', vp);
  const stand = sm(t, T('vik', 2) - 0.2, T('vik', 2) + 0.15);
  vz.armR = aim('vik', vz, -120, lp([-30, -330], [220, -300], sm(t, T('showed'), T('out'))), 1, [0.7, 0.8], 'grip');
  vz.armL = aim('vik', vz, -120, [-80, -240], -1, [-0.6, 0.9], 'relaxed');
  const hit = t > T('out') + 0.05 ? pendulum(t - T('out') - 0.05, {amp: 22, w: 9, damp: 3}) : 0;
  return {
    world: 'shop', light: 'shop', cam,
    set: <ShopSet jars={10} />,
    body: (
      <>
        <Prop15 x={420} d={60} name="door"><g><path d="M -170 -760 L 170 -760 L 170 0 L -170 0 Z" fill={C15.trim} /><path d="M -140 -740 L 140 -740 L 140 0 L -140 0 Z" fill={t < T('showed') ? '#BFD7DE' : '#BFD7DE'} /><g transform={`translate(160 -770) rotate(${hit * 0.4})`}><path d="M -14 22 Q -14 2 0 0 Q 14 2 14 22 Z" fill={C15.gold} /></g></g></Prop15>
        <Cast15 look="hat" x={hx} d={30} pose={hz} name="hat" ready crush={0} />
        <Prop15 x={0} d={0} name="counter"><Counter w={700} /></Prop15>
        <Plane d={-1} name="djar"><g transform={`translate(160 -262) rotate(${90 * (1 - stand) * sm(t, T('stop') - 0.1, T('stop') + 0.25)} -26 0)`}><Jar label="orange" s={JS} /></g></Plane>
        <Cast15 look="vik" x={-120} d={-20} pose={vz} name="vik" ready />
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 3: the flood. The same street under grey drizzle. Black carts from both sides, crates thump. 49 → 36 → 15¢.
// The five cross to the black stall; Vik turns his door sign; a raindrop into a puddle (the ripple wipe into scene 4).
// ====================================================================================================================
const RAIN_SEED = 7;
const Drizzle: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>{Array.from({length: 120}).map((_, i) => { const x = hash(i, RAIN_SEED) * 1300 - 110, sp = 1600 + 600 * hash(i, 2), y = ((hash(i, 3) * 2200 + t * sp) % 2200) - 200; return <path key={i} d={`M ${x} ${y} l -6 34`} stroke="#E4ECF2" strokeWidth={3} strokeLinecap="round" opacity={0.45} />; })}</g>
);
export const scene3 = (t: number, frame: number): R15 => {
  const a = duo(-700, 640, {maxH: 760, d: 200}), b = on(-360, -460, 40, 0.42, 0.95, 35, 300), c = duo(-700, 700, {maxH: 760, d: 260}), d = on(SHOP.x + 200, -330, SHOP.d, 0.5, 1.1, 35, 300);
  const cam = path(a, [[T('fifteen') - 0.6, b, 0.45], [T('everyone') - 0.3, c, 0.6], [T('door') - 0.3, d, 0.4]])(t);
  const inL = EASE.out(ramp(t, SC.s3, SC.s3 + 1.2)), inR = EASE.out(ramp(t, SC.s3 + 0.5, SC.s3 + 1.7));
  const b3 = board(t, [['49', '36', T('fifteen') - 1.1], ['36', '15', T('fifteen') - 0.15]]);
  const cross = sm(t, T('walked') - 0.2, T('door'));
  const town = (['t1', 't2', 't3', 't4', 't5'] as Look15[]).map((l, i) => {
    const x0 = SHOP.x + 430 + i * 70, x1 = STALL.x - 200 + i * 100;
    const x = lerp(x0, x1, cross);
    const p = person15(l, t, frame, 'idle', cross > 0 && cross < 1 ? -1.0 : -0.2, {lean: 0});
    const s = stride(t, x0, [[T('walked') - 0.2 + i * 0.06, x1, 7, 0.22]], 24);
    p.legL = s.legs.legL; p.legR = s.legs.legR; p.pelvis = [0, s.dip];
    return <Cast15 key={l} look={l} x={s.x} d={300 + i * 70} pose={p} name={l} />;
  });
  const vp = person15('vik', t, frame, 'sad', -0.2, {shrug: -10 * sm(t, T('door') - 0.1, T('door') + 0.3)});
  const vz = body15('vik', vp);
  vz.armR = aim('vik', vz, SHOP.x + 300, [SHOP.x + 380, -300], 1, [0.7, 0.8], 'pinch');
  return {
    world: 'town', light: 'drizzle', cam,
    set: <TownSet t={t} light="drizzle" jars={10} sign={sm(t, T('door') - 0.1, T('door') + 0.25)} />,
    body: (
      <>
        {town}
        <Cast15 look="vik" x={SHOP.x + 300} d={SHOP.d - 40} pose={vz} name="vik" ready />
        <Prop15 x={lerp(-2600, STALL.x, inL)} d={STALL.d} name="cartL"><BlackCart roll={inL * 720} crates={1} price={<FlipBoard from={b3.from} to={b3.to} k={b3.k} w={300} dark />} /></Prop15>
        <Prop15 x={lerp(2400, 620, inR)} d={STALL.d + 60} name="cartR"><BlackCart roll={-inR * 720} crates={2} /></Prop15>
        <Plane d={STALL.d - 20} name="crates3">{[0, 1, 2].map((i) => { const k = t - (SC.s3 + 1.3 + i * 0.25); const q = toss(k, [STALL.x - 300 + i * 160, -260], [0, 0], {floor: 0, bounce: 0.12, spin: 0}); return k > 0 ? <g key={i} transform={`translate(${q.x} ${q.y})`}><Crate label="black" w={170} /></g> : null; })}</Plane>
        <Plane d={-60} name="puddle"><g transform={`translate(${SHOP.x + 120} 6)`}><path d="M -160 0 Q 0 -26 160 0 Q 0 26 -160 0 Z" fill="#7E8C98" /></g></Plane>
      </>
    ),
    fg: <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><Drizzle t={t} /></svg>,
  };
};

// ====================================================================================================================
// SCENE 5: every jar in town (the same moment as scene 1, now understood), the handcart, the yard and the tub, the
// crates swung aboard Gus's ship by day
// ====================================================================================================================
export const scene5 = (t: number, frame: number): R15 => {
  const t5 = SC.s5;
  if (t < T('little') - 0.4) {
    const r = scene1(lerp(0, 2.4, ramp(t, t5, T('little') - 0.4)), frame);
    return {...r, card: false, zoom: undefined};
  }
  const a = duo(YARD.x - 300, YARD.x + 300, {maxH: 500}), b = duo(DOCK.x + 40, DOCK.x + 560, {maxH: 560, d: 60});
  const cam = path(a, [[T('gus', 1) - 0.3, b, 0.6]])(t);
  const yard = t < T('gus', 1);
  const np = person15('nik', t, frame, 'laugh', 0.2, {eyes: 'squeeze'});
  const nz = body15('nik', np);
  nz.armR = aim('nik', nz, YARD.x + 60, [YARD.x + 120, -110], 1, [0.6, 0.8], 'grip');
  nz.armL = aim('nik', nz, YARD.x + 60, [YARD.x - 10, -118], -1, [-0.6, 0.8], 'grip');
  const slap = Math.floor((t - T('labels')) / 0.3);
  const gp = person15('gus', t, frame, 'smile', -0.4);
  const gz = body15('gus', gp);
  gz.armR = aim('gus', gz, DOCK.x + 140, [DOCK.x + 90, -260], 1, [0.5, 0.8], 'grip');
  const swing = pendulum(t - T('gus', 1), {amp: 22, w: 3.2, damp: 0.6});
  return {
    world: 'town', light: 'day', cam,
    set: <TownSet t={t} light="day" />,
    body: yard ? (
      <>
        <Prop15 x={YARD.x - 260} d={40} name="cart"><HandCart load={<g><Crate label="black" w={170} /><g transform="translate(0 -96)"><Crate label="black" w={170} /></g></g>} /></Prop15>
        <Prop15 x={YARD.x + 60} d={10} name="tub"><Washtub t={t} splash={ramp(t, T('soaked'), T('soaked') + 0.4)} /></Prop15>
        <Cast15 look="nik" x={YARD.x + 60} d={-10} pose={nz} name="nik" ready />
        <Plane d={-11} name="jars5">{Array.from({length: 4}).map((_, i) => <WJar key={i} p={[YARD.x + 260 + i * 56, -150]} label={i < Math.max(0, slap) ? 'orange' : 'bare'} />)}<path d="M 0 0" /><g transform={`translate(${YARD.x + 230} -150)`}><path d="M 0 0 L 300 0" stroke={C15.woodDk} strokeWidth={10} /></g></Plane>
      </>
    ) : (
      <>
        <Plane d={300} name="ship5"><g transform={`translate(${DOCK.x + 300} 60)`}><Steamer t={t} crates={Math.min(6, 2 + Math.floor((t - T('gus', 1)) * 2))} load={0.4} /></g>
          <g transform={`translate(${DOCK.x + 520} -760) rotate(${swing})`}><path d="M 0 0 L 0 380" stroke="#3E2A1C" strokeWidth={5} /><g transform="translate(0 470)"><Crate label="orange" w={170} lid /></g></g></Plane>
        <Cast15 look="gus" x={DOCK.x + 140} d={120} pose={gz} name="gus" ready />
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 6 (hard cut): across the sea. Vik's little table in front of the grand shop (49¢); his slate: 27¢; the queue
// leaves the grand shop politely; two ships pass; in the grand window a hat peels the orange label: black under it.
// ====================================================================================================================
export const scene6 = (t: number, frame: number): R15 => {
  const a = duo(-700, 700, {maxH: 900, d: 200}), b = on(-140, -300, 0, 0.5, 1.4, 35, 280), c = on(-120, -330, 650, 0.45, 0.95, 35, 320);
  const cam = path(a, [[T('twentyseven') - 0.6, b, 0.5], [T('more', 1) - 0.4, a, 0.5], [T('more', 2) - 0.3, c, 0.5]])(t);
  const queue = (['t1', 't2', 't3', 't4', 't5'] as Look15[]).map((l, i) => {
    const go = sm(t, T('customers') + i * 0.22, T('customers') + 0.7 + i * 0.22);
    const x = lerp(120 + i * 95, -1150 - i * 90, go);
    const p = person15(l, t, frame, go > 0 && go < 1 ? 'smile' : 'idle', go > 0 && go < 1 ? -1.0 : -0.3);
    const st = stride(t, 120 + i * 95, [[T('customers') + i * 0.22, -1150 - i * 90, 9, 0.2]], 22);
    p.legL = st.legs.legL; p.legR = st.legs.legR;
    return <Cast15 key={l} look={l} x={st.x} d={140 + i * 20} pose={p} name={l} />;
  });
  const vp = person15('vik', t, frame, 'smile', 0.3);
  const vz = body15('vik', vp);
  vz.armR = aim('vik', vz, -320, [-170, -330], 1, [0.7, 0.8], 'grip');
  const slate = sm(t, T('twentyseven') - 0.5, T('twentyseven') - 0.05);
  const peel = sm(t, T('more', 2) + 0.2, T('sell'));
  return {
    world: 'abroad', light: 'abroad', cam,
    set: <AbroadSet t={t} price={<FlipBoard from="49" to="49" k={1} w={300} dark />} jars={12} hats={<g>{[-150, 0, 150].map((x) => <g key={x} transform={`translate(${x} 150) scale(0.7)`}><HatFigure turn={1} /></g>)}<g transform={`translate(-30 120) rotate(90) scale(${JS})`}><Jar label="orange" peel={peel} /></g></g>} />,
    body: (
      <>
        {queue}
        <Prop15 x={-140} d={0} name="table"><g><path d="M -150 -230 L 150 -230 L 150 -210 L -150 -210 Z" fill={C15.wood} /><path d="M -130 -210 L -120 0 M 130 -210 L 120 0" stroke={C15.woodDk} strokeWidth={12} />{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-100 + i * 62} -230)`}><Jar label="orange" s={JS} /></g>)}<g transform="translate(60 -420)"><Slate text="27¢" w={240} k={slate} /></g></g></Prop15>
        <Cast15 look="vik" x={-320} d={10} pose={vz} name="vik" ready />
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 7 (hard cut): the real one, 1905. Brine over burlap, wooden vats, a man from behind (never his face).
// Two hands shake over a map. The one shed becomes five, then chimneys to the horizon (one slow pull-back).
// ====================================================================================================================
export const scene7 = (t: number, frame: number): R15 => {
  const shake = t > T('peace') - 1.0 && t < T('biggest') - 0.3;
  const factory = t >= T('biggest') - 0.3;
  if (factory) {
    const a = on(0, -200, 900, 0.62, 0.9, 35, 220), b = on(0, -400, 2400, 0.62, 0.32, 35, 260);
    const cam = path(a, [[T('biggest') - 0.2, b, 1.6]])(t);
    return {world: 'factory', light: 'dawn', cam, set: <FactorySet k={ramp(t, T('biggest') - 0.3, T('earth'))} />, body: null};
  }
  if (shake) {
    const cam = on(0, -260, 0, 0.5, 2.1, 35, 300);
    const k = Math.sin(ramp(t, T('peace') - 0.5, T('peace') + 0.6) * Math.PI * 3) * 6;
    return {
      world: 'works', light: 'works', cam, set: <WorksSet t={t} />, close: true,
      body: (
        <Plane d={0} name="shake">
          <g transform="translate(0 -230)"><path d="M -400 0 L 400 0 L 400 30 L -400 30 Z" fill={C15.woodDk} /><g transform="translate(0 -4)"><MapSheet /></g><g transform={`translate(0 -4) scale(${JS})`}><Jar label="bare" /></g></g>
          <g transform={`translate(${-60} ${-300 + k})`}><path d="M -340 10 L -40 -6 L -40 26 L -340 40 Z" fill="#EFE8DA" /><path d="M -50 -16 Q 0 -24 20 0 Q 0 30 -50 28 Z" fill="#C48E68" /></g>
          <g transform={`translate(${60} ${-300 + k})`}><path d="M 340 10 L 40 -6 L 40 26 L 340 40 Z" fill="#3A3846" /><path d="M 50 -16 Q 0 -30 -24 4 Q 0 30 50 26 Z" fill="#B57A54" /></g>
        </Plane>
      ),
    };
  }
  const a = duo(-800, 700, {maxH: 760, d: 100}), b = duo(-500, 500, {maxH: 660});
  const cam = path(a, [[T('herbert') - 0.3, b, 0.6]])(t);
  const dp = person15('dow', t, frame, 'idle', Math.PI, {breathe: 0.5});
  const dz = body15('dow', dp);
  dz.armR = aim('dow', dz, 80, [150, -300], 1, [0.6, 0.8], 'grip');
  dz.armL = aim('dow', dz, 80, [10, -300], -1, [-0.6, 0.8], 'grip');
  return {
    world: 'works', light: 'works', cam, set: <WorksSet t={t} />, card: true,
    body: (
      <>
        <Prop15 x={-180} d={100} name="rows"><g>{[0, 1].map((r) => <g key={r}><path d={`M -300 ${-260 - r * 120} L 300 ${-260 - r * 120} L 300 ${-246 - r * 120} L -300 ${-246 - r * 120} Z`} fill={C15.woodDk} />{Array.from({length: 8}).map((_, i) => <g key={i} transform={`translate(${-260 + i * 74} ${-260 - r * 120}) scale(${JS})`}><Jar label="bare" /></g>)}</g>)}</g></Prop15>
        <Cast15 look="dow" x={80} d={0} pose={dz} name="dow" ready />
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 8: the echo, back in Vik's town. The crushed-hat man wheels in another cart; Nik holds out both arms; Gus
// leans on a crate with an apple; "Then ask for more": Vik's chin. The last frame is frame 0.
// ====================================================================================================================
export const END15 = (FRAMES: number) => FRAMES / 30;
export const scene8 = (t: number, frame: number, END: number): R15 => {
  const tl = t - END; // < 0: seconds before the loop's frame 0
  if (tl > -0.75) {
    const r = scene1(tl, frame);
    return {...r, card: false};
  }
  const wide = duo(-760, 760, {maxH: 700, d: 120});
  const cam = path(wide, [[END - 1.7, FR1_15, 0.95]])(t);
  const cartIn = EASE.out(ramp(t, SC.s8 + 0.1, SC.s8 + 1.4));
  const mp = person15('hat', t, frame, 'sad', 0.4, {eyes: 'half'});
  const mx = lerp(STALL.x - 400, STALL.x - 330, cartIn) - 900 * sm(t, END - 2.4, END - 1.0);
  const v = vik1(-0.8, frame);
  const np = person15('nik', t, frame, 'smile', -0.3);
  np.armL = {target: [-80, -150], pole: [-0.5, 0.9], hand: 'open', hand2: 'relaxed'}; np.armR = {target: [80, -150], pole: [0.5, 0.9], hand: 'open', hand2: 'relaxed'};
  const gp = person15('gus', t, frame, 'smile', -0.5, {lean: -4});
  const gz = body15('gus', gp);
  gz.armR = aim('gus', gz, 620, [580, -170], 1, [0.5, 0.8], 'grip');
  return {
    world: 'town', light: 'day', cam,
    set: <TownSet t={t} light="day" jars={10} />,
    body: (
      <>
        <Cast15 look="nik" x={360} d={60} pose={np} name="nik" />
        <Prop15 x={700} d={90} name="crate8"><Crate label="orange" w={200} lid /></Prop15>
        <Cast15 look="gus" x={620} d={80} pose={gz} name="gus" ready holdR={<g transform="translate(0 -6)"><Apple /></g>} />
        <Cast15 look="hat" x={mx} d={54} pose={mp} name="hat" crush={1} />
        <Prop15 x={lerp(STALL.x - 1400, STALL.x, cartIn)} d={STALL.d} name="cart"><BlackCart crates={0} awnUp={230} roll={cartIn * 600} /></Prop15>
        <Prop15 x={STALL.x - 140} d={STALL.d} y={-210 + 0} name="crate"><Crate label="black" w={200} /></Prop15>
        <Cast15 look="vik" x={v.x} d={0} pose={v.pz} name="vik" ready />
        <Plane d={-1} name="tower8"><Tower base={v.base} abs={v.abs} /></Plane>
      </>
    ),
  };
};
export const _s15b = {Wheel, Shed, Chimney, Vat, Burlap, fr, towerPts, palm, Pile, blinks, Cam3: null as Cam3 | null, Pose: null as Pose | null};
