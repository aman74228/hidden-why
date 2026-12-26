// Short #15 story reel: every other scene as key poses on its real camera path, in its real set and light, with the
// real hand-overs (Story15 draws the overlaps). Prices are always signs in the world. Full animation is the BUILD stage.
import React from 'react';
import {Arm, Pose} from '../../flatgeo/Rig';
import {P} from '../../flatgeo/style';
import {Cam3, project} from '../camera';
import {EASE} from '../motion';
import {path} from '../moves';
import {Plane} from '../Stage';
import {Puffs, hash, kick, pendulum, toss, wisp} from '../physics';
import {
  Apple, BlackCart, C15, HangLantern, LampGlow, Plop, Ripple, Cane, Chimney, Counter, Crate, FlipBoard, Gull, HandCart, HatFigure, Jar, LongTable, MapSheet, Pour, SaltBin, Scoop, Shed,
  Slate, Steamer, Washtub, Burlap, Vat, Wheel, DockBoards,
} from '../props15';
import {Lit} from '../light';
import {Look15, TallHat} from './costume15';
import {stride} from './Story14';
import {AbroadSet, Cast15, FactorySet, HallSet, Prop15, SeaSet, ShopSet, TownSet, WorksSet, body15, person15, ramp, sm} from './kit15';
import {DOCK, SC, SHOP, STALL, T, TE, YARD, duo, fr, lerp, on} from './plan15';
import {PurseHeld, FR1_15, JS, Pile, R15, Tower, WJar, act, aim, blendArm, blinks, handAt, lp, palm, reproj, scene1, seqArm, sstep, towerPts, vik1} from './s15a';
import {circleD, ellipseD, rrectD} from '../../flatgeo/style';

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
const SH = {vik: {x: -120, d: 40}, counter: {x: -40, d: 0}, jar: {x: -150, y: -262}, man: {x: 230, d: -30}, dish: {x: 110, y: -262}, board: {x: -460, y: -860, d: 30}, window: {x: 640, d: 20}};
export const scene2 = (t: number, frame: number): R15 => {
  const t0 = SC.s2;
  const cOpen = on(SH.jar.x, SH.jar.y - 40, SH.counter.d - 1, 0.45, 9, 35, 280);
  const cPour = duo(-380, 360, {maxH: 640, d: 20});
  const cMan = duo(-230, 430, {maxH: 600, d: 0});
  const cBoard = on(SH.board.x + 60, -700, 20, 0.42, 1.25, 35, 300);
  const cWin = duo(150, 900, {maxH: 760, d: 20});
  const cam = path(cOpen, [[t0 + 0.05, cPour, 1.0], [T('bad') - 0.35, cMan, 0.6], [T('thirtysix') - 0.45, cBoard, 0.5], [T('across') - 1.0, cWin, 0.6]])(t);
  // Vik: pours, glances at the man, tips the scoop again, nods at his board
  const tip = 0.5 + 0.5 * Math.sin((t - t0) * 2.2);
  const vp = person15('vik', t, frame, t > T('nerves') + 0.7 ? 'smile' : 'idle', 0.25, {
    look: t < T('bad') - 0.3 ? [0.1, 0.7] : t < T('thirtysix') - 0.3 ? [0.8, 0.2] : [0.5, -0.6],
    headTilt: act(t, [[0, 2], [T('bad') - 0.2, 8, 0.25], [T('thirtysix') - 0.2, -6, 0.3]]), lean: act(t, [[0, 0], [T('made'), 3, 0.3], [T('bad'), 0, 0.45], [T('thirtysix'), 2, 0.3]]),
  });
  const vz = body15('vik', vp);
  const scoopAt: P = [SH.jar.x + 20, SH.jar.y - 150 + 8 * tip];
  vz.armR = aim('vik', vz, SH.vik.x, [scoopAt[0] + 10, scoopAt[1] + 10], 1, [0.8, 0.7], 'grip', -30 - 14 * tip);
  vz.armL = aim('vik', vz, SH.vik.x, [SH.jar.x - 40, SH.jar.y - 30], -1, [-0.7, 0.8], 'grip');
  // the man with bad nerves: his cup rattles (spills), he takes a pinch of salt from the dish, sprinkles it, the cup goes still
  const pinch0 = T('nerves') + 0.05, pinch1 = pinch0 + 0.35, sprinkle1 = pinch1 + 0.4, still = sm(t, sprinkle1 - 0.05, sprinkle1 + 0.2);
  const shake = 1 - still;
  const mp = person15('t2', t, frame, still > 0.5 ? 'smile' : 'idle', -0.35, {
    eyes: still > 0.5 ? 'half' : 'wide', mouth: still > 0.5 ? 'smirk' : t > pinch0 && t < sprinkle1 ? 'O' : 'frown',
    browL: {lift: 0.35 * shake, tilt: 12 * shake}, browR: {lift: 0.35 * shake, tilt: 12 * shake},
    lean: 3 * Math.sin(t * 40) * shake * 0.5 + act(t, [[0, 0], [pinch0, 6, 0.2], [sprinkle1, 0, 0.3]]), headNod: act(t, [[0, 0], [sprinkle1 + 0.1, 6, 0.2], [sprinkle1 + 0.5, 0, 0.3]]),
    look: t < pinch0 ? [-0.2, 0.6] : t < pinch1 ? [-0.6, 0.6] : t < sprinkle1 + 0.3 ? [-0.1, 0.7] : [-0.6, -0.1],
  });
  const mz = body15('t2', mp);
  const rat = (f: number, a: number) => a * Math.sin(t * f) * shake;
  const cup: P = [SH.man.x - 60 + rat(47, 8), -300 + rat(61, 5)];
  mz.armR = aim('t2', mz, SH.man.x, cup, 1, [0.5, 0.9], 'grip');
  const dishM: P = reproj(cam, [SH.dish.x + 6, SH.dish.y - 10], -1, SH.man.d);
  const overCup: P = [cup[0] - 4 + 4 * Math.sin(t * 30), cup[1] - 46];
  const lT = t < pinch0 ? [cup[0] - 14, cup[1] + 14] as P : t < pinch1 ? lp([cup[0] - 14, cup[1] + 14], dishM, sstep(ramp(t, pinch0, pinch1))) : t < sprinkle1 ? lp(dishM, overCup, sstep(ramp(t, pinch1, pinch1 + 0.2))) : lp(overCup, [cup[0] - 14, cup[1] + 14], sstep(ramp(t, sprinkle1, sprinkle1 + 0.3)));
  mz.armL = aim('t2', mz, SH.man.x, lT, -1, [-0.5, 0.9], t > pinch1 - 0.05 && t < sprinkle1 ? 'pinch' : 'relaxed');
  const ch = handAt('t2', mz, SH.man.x, 1).p, lh = handAt('t2', mz, SH.man.x, -1).p;
  const cupA = rat(53, 9);
  // spilled drops while it rattles; salt grains falling into the cup while he sprinkles
  const drops = Array.from({length: 6}, (_, i) => { const born = Math.floor((t - t0) / 0.23) * 0.23 - i * 0.23 + t0, a = t - born; if (born > sprinkle1 - 0.2 || a < 0 || a > 0.4) return null; return <path key={i} d={`M ${ch[0] + (i % 2 ? 14 : -14) + (i % 2 ? 40 : -40) * a} ${ch[1] - 26 + -120 * a + 900 * a * a} l 0 6`} stroke="#B0845A" strokeWidth={5} strokeLinecap="round" />; });
  const grains = t > pinch1 + 0.15 && t < sprinkle1 + 0.1 ? Array.from({length: 8}, (_, i) => { const a = ((t * 3 + i / 8) % 1) * 0.25; return <path key={i} d={rrectD(lh[0] + (hash(i, 2) - 0.5) * 10, lh[1] + 8 + 1200 * a * a, 4, 4, 1)} fill={C15.salt} />; }) : null;
  return {
    world: 'shop', light: 'shop', cam,
    set: <ShopSet jars={18} />,
    body: (
      <>
        <Prop15 x={SH.board.x} d={SH.board.d} name="board" y={SH.board.y}><g transform={`rotate(${1.5 * Math.sin(t * 1.1)} 0 -120)`}><FlipBoard from="36" to="36" k={1} w={300} /></g></Prop15>
        <Prop15 x={SH.window.x} d={SH.window.d} name="win"><g><path d="M -230 -900 L 230 -900 L 230 -300 L -230 -300 Z" fill={C15.trim} /><path d="M -210 -880 L 210 -880 L 210 -320 L -210 -320 Z" fill="#9FD0D8" /><path d="M 0 -880 L 0 -320 M -210 -600 L 210 -600" stroke={C15.trim} strokeWidth={12} /></g></Prop15>
        <Cast15 look="vik" x={SH.vik.x} d={SH.vik.d} pose={vz} name="vik" ready holdR={<g transform="rotate(180)"><Scoop /></g>} />
        <Prop15 x={SH.counter.x} d={SH.counter.d} name="counter"><Counter w={1000} /></Prop15>
        <Plane d={SH.counter.d - 1} name="pour">
          <g transform={`translate(${-330} -262)`}><SaltBin /></g>
          <WJar p={[SH.jar.x, SH.jar.y]} label="orange" s={1.0} />
          <g transform={`translate(${SH.jar.x + 4} ${SH.jar.y - 150 + 8 * tip})`}><Pour k={t - t0 + 0.6} floor={95 - 8 * tip} n={90} /></g>
          {[0, 1].map((i) => <WJar key={i} p={[SH.jar.x + 120 + i * 64, SH.jar.y]} label="orange" />)}
          <g transform={`translate(${SH.dish.x} ${SH.dish.y})`}><path d="M -34 0 L 34 0 L 26 -14 L -26 -14 Z" fill="#E8DCC4" /><path d={rrectD(-24, -22, 48, 10, 5)} fill={C15.salt} /></g>
        </Plane>
        <Cast15 look="t2" x={SH.man.x} d={SH.man.d} pose={mz} name="t2" ready />
        <Plane d={SH.man.d - 1} name="cup"><g transform={`translate(${ch[0]} ${ch[1] + 4}) rotate(${cupA})`}><path d="M -18 -30 L 18 -30 L 13 0 L -13 0 Z" fill="#E8DCC4" /><path d="M 18 -24 q 14 4 0 16" stroke="#E8DCC4" strokeWidth={5} fill="none" /><path d="M -16 -28 L 16 -28" stroke="#B0845A" strokeWidth={4} /></g>{drops}{grains}</Plane>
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
// SEA: one travel over the water: hazy pale blue, near waves, the middle ship with Vik's crate, the far coast
// ====================================================================================================================
export const sceneSea = (t: number, frame: number): R15 => {
  const a = on(200, -320, 320, 0.5, 0.62, 35, 240), b = on(1500, -320, 320, 0.5, 0.6, 35, 260);
  const cam = path(a, [[SC.sea + 0.05, b, 0.9]])(t); // then a push (zoom) into the far lit window: no flight through the haze
  return {
    world: 'sea', light: 'haze', cam,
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
// HALL: thirty tall hats at one long table, warm lamps over it, the camera at table height. Six big hats in front (their
// backs, rim-lit), the rest in two rows behind the table, faces in shadow. The board: blank, flips to 49 (all nod).
// The orange jar, the only bright thing, rolls the length of the table; every hat turns to follow it; it stops at a cane.
// ====================================================================================================================
const HatSeat: React.FC<{turn?: number; nod?: number; s?: number; back?: boolean; lamp?: number}> = ({turn = 0, nod = 0, s = 1, back = false, lamp = 0}) => {
  const rim = '#FFC27A', tx = 10 * turn;
  return (
    <g transform={`scale(${s})`}>
      <path d="M -82 0 Q -86 -92 -48 -108 L 48 -108 Q 86 -92 82 0 Z" fill="#1E1D24" />
      <path d={`M ${-48 + 30 * lamp} -108 L ${48 + 30 * lamp} -108`} stroke={rim} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      <path d="M 50 -106 Q 84 -92 82 -40" stroke={rim} strokeWidth={4} fill="none" opacity={0.7} />
      {!back ? <path d={`M ${-24 + tx} -108 L ${24 + tx} -108 L ${20 + tx} -78 L ${-20 + tx} -78 Z`} fill="#E8E2D6" opacity={0.35} /> : null}
      <g transform={`translate(${tx} ${-138 + nod})`}>
        <path d={ellipseD(0, 0, 32, 34)} fill={back ? '#26222C' : '#2E2A34'} />
        <path d="M 14 -28 Q 34 -14 30 10" stroke={rim} strokeWidth={4} fill="none" opacity={0.6} />
        <path d={rrectD(-54, -32, 108, 16, 8)} fill="#14131A" />
        <path d={rrectD(-52, -33, 104, 5, 3)} fill={rim} opacity={0.75} />
        <path d={rrectD(-32, -176, 64, 148, 6)} fill="#1A1920" />
        <path d={rrectD(-32, -54, 64, 14, 2)} fill="#5A5C66" />
        <path d={rrectD(-32, -178, 64, 6, 3)} fill={rim} opacity={0.8} />
        <path d={rrectD(14 - 12 * turn, -170, 9, 110, 4)} fill={rim} opacity={0.45} />
      </g>
    </g>
  );
};
const HALL = {table: {d: 60, w: 2800, top: -190}, board: {x: 0, y: -1000, d: 700}};
export const sceneHall = (t: number, frame: number): R15 => {
  const a = on(0, -360, 200, 0.6, 0.7, 35, 200), b = on(-160, -420, 200, 0.58, 0.85, 35, 200), c0 = on(-650, -260, 60, 0.55, 1.2, 35, 200), c1 = on(650, -260, 60, 0.55, 1.2, 35, 200);
  const roll = EASE.inOut(ramp(t, T("vik's") - 0.05, T('tall') - 0.4));
  const jarX = lerp(-860, 820, roll);
  // during the roll the camera rides along with the orange jar, close (the jar reads; the hats' heads turn after it)
  const ride = on(lerp(-700, 700, roll), -250, 60, 0.56, 1.75, 35, 200);
  void c0; void c1;
  const cam0 = path(a, [[T('agreed') - 0.25, b, 0.6]])(t);
  const cam = t > T("vik's") - 0.05 && t < T('tall') - 0.4 ? ride : t >= T('tall') - 0.4 ? path(ride, [[T('tall') - 0.4, b, 0.45]])(t) : cam0;
  const nod = t > T('fortynine') && t < T('fortynine') + 0.7 ? 12 * Math.sin(ramp(t, T('fortynine') + 0.05, T('fortynine') + 0.65) * Math.PI) : 0; // all together
  const lookUp = sm(t, T('thirty') + 0.05, T('thirty') + 0.3); // all thirty turn at once (to the front)
  const follow = sm(t, T("vik's") - 0.1, T("vik's") + 0.2);
  const lean = 7 * sm(t, T('tall') - 0.5, T('tall') - 0.2);
  const knock = [T('knocking') - 0.32, T('knocking') - 0.1, T('knocking') + 0.1].map((k) => kick(t - k, {rise: 0.03, damp: 9, w: 14}));
  const b2 = board(t, [['', '49', T('fortynine') - 0.1]]);
  const hats: React.ReactNode[][] = [[], [], []];
  const rows = [{n: 12, d: 380, y: -150, s: 0.9, x0: -1300, dx: 230}, {n: 12, d: 170, y: -140, s: 1.05, x0: -1250, dx: 225}, {n: 6, d: -120, y: -40, s: 1.55, x0: -1050, dx: 420}];
  rows.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const x = r.x0 + i * r.dx + (ri === 1 ? 110 : 0);
      const turn = lerp(lerp(0.6 * Math.sign(x - 0), 0, lookUp), Math.max(-1, Math.min(1, (jarX - x) / 420)), follow);
      hats[ri].push(<Plane key={`${ri}-${i}`} d={r.d} name={`hat${ri}${i}`}><g transform={`translate(${x} ${r.y})`}><g transform={`rotate(${lean * (ri === 2 ? 0.5 : 1) * Math.sign(820 - x) * 0.4})`}><HatSeat s={r.s} turn={turn} nod={nod} back={ri === 2} lamp={Math.max(-1, Math.min(1, -x / 900))} /></g></g></Plane>);
    }
  });
  const lamps = [-1050, -380, 380, 1050];
  return {
    world: 'hall', light: 'hall', cam,
    set: <HallSet />,
    body: (
      <>
        <Prop15 x={HALL.board.x} d={HALL.board.d} name="board" y={HALL.board.y}><FlipBoard from={b2.from} to={b2.to} k={b2.k} w={420} dark /></Prop15>
        <Plane d={HALL.board.d - 1} name="bglow"><g transform={`translate(0 ${HALL.board.y - 60})`}><LampGlow r={520} o={0.35} id="hb" /></g></Plane>
        {hats[0]}
        {hats[1]}
        <Plane d={HALL.table.d + 1} name="lamps">{lamps.map((x, i) => <g key={x}><path d={`M ${x} -1400 L ${x} -760`} stroke="#2A2632" strokeWidth={6} /><g transform={`translate(${x} -760)`}><HangLantern t={t + i} /></g><g transform={`translate(${x} -680)`}><LampGlow r={620} o={0.5} id={`hl${i}`} /></g></g>)}</Plane>
        <Prop15 x={0} d={HALL.table.d} name="table"><g><LongTable w={HALL.table.w} />{lamps.map((x, i) => <path key={i} d={ellipseD(x, -186, 300, 10)} fill="#FFC27A" opacity={0.35} />)}</g></Prop15>
        <Plane d={HALL.table.d - 1} name="tjar">
          <g transform={`translate(${jarX} ${HALL.table.top + 2})`}><LampGlow r={130} o={0.6} id="jg" c="#FFB04A" /><g transform={`translate(0 -22) rotate(${roll * 900})`}><g transform="rotate(90) translate(38 0)"><Jar label="orange" s={JS * 1.3} /></g></g></g>
          <g transform={`translate(880 ${HALL.table.top - 270 - 8 * Math.max(...knock)}) rotate(-6)`}><Cane l={270} /></g>
        </Plane>
        {/* the ride along the table: the camera is past the front row (their backs would hide the jar) */}
        {t > T("vik's") - 0.05 && t < T('tall') - 0.4 ? null : hats[2]}
      </>
    ),
  };
};

// ====================================================================================================================
// DOOR (hard cut on the knock): the tall-hat man fills Vik's doorway; one finger lays the orange jar down; "Vik showed
// him out": Vik stands it up, opens the door, the hat hits the lintel, the man catches it; the camera follows him to the
// doorway and through it (the doorway opens up into scene 3's street).
// ====================================================================================================================
const DOOR = {x: 430, d: 60, w: 300, h: 600};
export const doorRect = (t: number) => {
  const r = sceneDoor(t, 0);
  const a = project(r.cam, DOOR.x - DOOR.w / 2, -DOOR.h, DOOR.d), b = project(r.cam, DOOR.x + DOOR.w / 2, 0, DOOR.d);
  return {x0: a.x, y0: a.y, x1: b.x, y1: b.y};
};
export const sceneDoor = (t: number, frame: number): R15 => {
  const a = duo(-360, 560, {maxH: 640}), b = duo(-260, 520, {maxH: 600}), c = on(DOOR.x, -360, DOOR.d, 0.5, 1.25, 35, 300);
  const cam = path(a, [[T('stop') - 0.1, b, 0.45], [T('showed') + 0.25, c, 0.9]])(t);
  const poke = sm(t, T('stop') - 0.02, T('stop') + 0.22) * (1 - sm(t, T('stop') + 0.45, T('stop') + 0.8));
  const fall = Math.pow(ramp(t, T('stop') + 0.16, T('stop') + 0.36), 2);
  const stand = sm(t, T('you', 1) + 0.15, T('you', 1) + 0.5);
  const leaveK = ramp(t, T('showed') + 0.2, T('out') + 0.55);
  // the man: in the doorway, leans in, pokes the jar; turns and walks out under the lintel; his hat hits it, he catches it
  const t0 = T('showed') + 0.2, walkK = ramp(t, t0, t0 + 1.0);
  const ms = stride(t, DOOR.x - 60, [[t0, DOOR.x + 10, 4, 0.25]], 22);
  const md = lerp(30, 230, walkK); // he walks out through the doorway, away from us
  const hit = t0 + 0.16; // the hat meets the lintel as he passes under it
  const hp = person15('hat', t, frame, 'idle', act(t, [[0, -0.4], [t0 - 0.05, 0.95, 0.2]]), {
    eyes: 'half', mouth: t > T('stop') - 0.1 && t < T('you', 1) ? 'rest' : 'smirk', headTilt: -6 + 8 * sm(t, T('ruin', 1), T('ruin', 1) + 0.3),
    lean: -2 + 9 * sm(t, T('stop') - 0.15, T('stop') + 0.15) * (1 - sm(t, T('you', 1), T('you', 1) + 0.4)) - 6 * kick(t - hit, {rise: 0.03, damp: 6, w: 10}),
    browL: {lift: 0.1, tilt: -10}, browR: {lift: 0.2, tilt: -6},
  });
  hp.legL = ms.legs.legL; hp.legR = ms.legs.legR; hp.pelvis = [0, ms.dip];
  const hz = body15('hat', hp);
  const hx = ms.x;
  const jarAt: P = [70, -262];
  hz.armR = blendArm('hat', hz, 1, aim('hat', hz, hx, [hx + 30, -220], 1, [0.5, 0.8], 'grip'), aim('hat', hz, hx, [jarAt[0] + 8, jarAt[1] - 70], 1, [0.5, 0.8], 'point'), 0);
  hz.armL = blendArm('hat', hz, -1, aim('hat', hz, hx, [hx - 34, -220], -1, [-0.5, 0.9], 'grip'), aim('hat', hz, hx, reproj(cam, [jarAt[0] + 10, jarAt[1] - 74], -1, 30), -1, [-0.5, 0.8], 'point'), poke);
  // the hat: knocked off by the lintel, tumbles back, caught by his right hand at his chest
  const catchK = sm(t, hit + 0.1, hit + 0.42);
  const hatOff = t > hit ? 1 : 0;
  if (t > hit) hz.armR = aim('hat', hz, hx, lp([hx + 30, -220], [hx + 40, -470], catchK), 1, [0.6, 0.6], 'grip');
  const hh = handAt('hat', hz, hx, 1).p;
  const tum = t > hit ? toss(t - hit, [hx, -454], [-60, -200], {floor: 9e9, bounce: 0, spin: -380}) : null;
  const hatP: P | null = tum ? lp([tum.x, tum.y], [hh[0], hh[1] + 10], catchK) : null;
  // Vik: behind the counter, unimpressed; stands the jar up; walks to the door, opens it, shows him out with his hand
  const vs = stride(t, -140, [[T('showed') - 0.1, 160, 3, 0.24]], 24);
  const vp = person15('vik', t, frame, 'idle', act(t, [[0, 0.35], [T('showed'), 0.5, 0.3]]), {
    look: t < T('stop') - 0.1 ? [0.7, -0.1] : t < T('you', 1) + 0.6 ? [0.4, 0.5] : [0.7, -0.3], eyes: t < T('you', 1) ? 'half' : 'open',
    mouth: t > T('showed') ? 'smirk' : t > T('ruin', 1) ? 'rest' : 'smirk', browL: {lift: t > T('or') && t < T('you', 1) + 0.3 ? 0.35 : 0, tilt: 6}, browR: {lift: 0.1, tilt: -6},
    headTilt: act(t, [[0, 0], [T('ruin', 1), 8, 0.3], [T('showed'), -4, 0.3]]),
  });
  vp.legL = vs.legs.legL; vp.legR = vs.legs.legR; vp.pelvis = [0, vs.dip];
  const vz = body15('vik', vp);
  const vx = vs.x;
  const standHand: P = [jarAt[0] - 20, jarAt[1] - 60];
  vz.armR = seqArm('vik', vz, 1, t, aim('vik', vz, vx, [vx + 40, -250], 1, [0.7, 0.8], 'relaxed'), [
    [T('you', 1) - 0.1, T('you', 1) + 0.6, () => aim('vik', vz, vx, reproj(cam, standHand, -1, -20), 1, [0.7, 0.8], 'grip')],
    [T('showed') + 0.4, 99, () => aim('vik', vz, vx, [vx + 150, -330], 1, [0.4, 0.9], 'open')],
  ]);
  vz.armL = aim('vik', vz, vx, [vx - 40, -240], -1, [-0.6, 0.9], 'relaxed');
  const jarRot = 90 * fall * (1 - stand);
  const manNode = (
    <>
      <Cast15 look="hat" x={hx} d={md} pose={hz} name="hat" ready crush={t > hit ? -1 : 0} />
      {hatOff && hatP ? <Plane d={md - 1} name="hatoff"><g transform={`translate(${hatP[0]} ${hatP[1]}) rotate(${lerp(tum!.a, -10, catchK)})`}><TallHat /></g></Plane> : null}
    </>
  );
  const doorOpen = sm(t, T('showed') + 0.05, T('showed') + 0.4);
  return {
    world: 'shop', light: 'shop', cam,
    set: <ShopSet jars={10} />,
    body: (
      <>
        {/* the street through the doorway */}
        <Plane d={DOOR.d + 300} name="street"><g transform={`translate(${DOOR.x} 0)`}><path d={rrectD(-260, -900, 520, 900, 0)} fill="#AEB8C0" /><path d={rrectD(-260, -140, 520, 140, 0)} fill="#8A8888" /><path d={rrectD(-200, -560, 180, 420, 0)} fill="#C9C2B0" /></g></Plane>
        {md > DOOR.d ? manNode : null}
        {/* the front wall round the door, the lintel (low enough for his hat), the door leaf swung in */}
        <Prop15 x={DOOR.x} d={DOOR.d} name="door"><g>
          <path d={`M ${-DOOR.w / 2 - 160} -1400 L ${DOOR.w / 2 + 900} -1400 L ${DOOR.w / 2 + 900} 0 L ${DOOR.w / 2} 0 L ${DOOR.w / 2} ${-DOOR.h} L ${-DOOR.w / 2} ${-DOOR.h} L ${-DOOR.w / 2} 0 L ${-DOOR.w / 2 - 160} 0 Z`} fill="#D9C49C" /><path d={rrectD(-DOOR.w / 2 - 170, -1400, 14, 1400, 2)} fill={C15.trim} />
          <path d={rrectD(-DOOR.w / 2 - 20, -DOOR.h - 24, DOOR.w + 40, 26, 4)} fill={C15.trim} />
          <path d={rrectD(-DOOR.w / 2 - 20, -DOOR.h, 20, DOOR.h, 3)} fill={C15.trim} /><path d={rrectD(DOOR.w / 2, -DOOR.h, 20, DOOR.h, 3)} fill={C15.trim} />
          <g transform={`translate(${-DOOR.w / 2} 0) scale(${1 - 0.8 * doorOpen} 1)`}><path d={rrectD(0, -DOOR.h, DOOR.w, DOOR.h, 3)} fill={C15.trim} /><path d={rrectD(24, -DOOR.h + 30, DOOR.w - 48, 260, 3)} fill="#9FBFC8" /></g>
          <g transform={`translate(${DOOR.w / 2 - 20} ${-DOOR.h - 30}) rotate(${pendulum(t - (T('showed') + 0.1), {amp: 24, w: 11, damp: 2.4}) + pendulum(t - hit, {amp: 12, w: 11, damp: 2.4})})`}><path d="M 0 -20 L 0 0" stroke="#2E2A36" strokeWidth={3} /><path d="M -14 22 Q -14 2 0 0 Q 14 2 14 22 Z" fill={C15.gold} /></g>
        </g></Prop15>
        {md <= DOOR.d ? manNode : null}
        <Prop15 x={-60} d={0} name="counter"><Counter w={560} /></Prop15>
        <Plane d={-1} name="djar"><g transform={`translate(${jarAt[0]} ${jarAt[1]}) rotate(${jarRot} 26 0)`}><Jar label="orange" s={JS} /></g></Plane>
        <Cast15 look="vik" x={vx} d={-20} pose={vz} name="vik" ready />
      </>
    ),
  };
};


// ====================================================================================================================
// SCENE 3: the flood. The same street under grey drizzle. We come out of the door after the man; black carts roll in
// from both sides, crates thump; the board flips 49 → 36 → 15¢. The five, spread out by Vik's shop, peel off one by one
// to the black carts; Vik turns his door sign. The camera pushes down into a puddle: its ripple fills the frame.
// ====================================================================================================================
const RAIN_SEED = 7;
const Drizzle: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>{Array.from({length: 120}).map((_, i) => { const x = hash(i, RAIN_SEED) * 1300 - 110, sp = 1600 + 600 * hash(i, 2), y = ((hash(i, 3) * 2200 + t * sp) % 2200) - 200; return <path key={i} d={`M ${x} ${y} l -6 34`} stroke="#E4ECF2" strokeWidth={3} strokeLinecap="round" opacity={0.45} />; })}</g>
);
export const PUDDLE = {x: SHOP.x + 360, d: -40};
const DOOR3 = {x: SHOP.x + 205, d: SHOP.d - 1};
export const scene3 = (t: number, frame: number): R15 => {
  const out = on(DOOR3.x - 200, -300, SHOP.d - 120, 0.5, 1.0, 35, 280);
  const a = duo(-600, 640, {maxH: 720, d: 260}), b = on(STALL.x, -420, 40, 0.42, 0.95, 35, 300), c = duo(-620, 660, {maxH: 760, d: 330}), d = on(SHOP.x + 200, -330, SHOP.d, 0.5, 1.1, 35, 300);
  const pud = on(PUDDLE.x, 0, PUDDLE.d, 0.56, 2.6, 35, 160);
  const cam = path(out, [[SC.s3 + 0.35, a, 0.9], [T('fifteen') - 0.6, b, 0.45], [T('now') - 0.15, c, 0.55], [T('door') - 0.35, d, 0.4], [T('door') + 0.12, pud, 0.3]])(t);
  const inL = EASE.out(ramp(t, SC.s3 + 0.3, SC.s3 + 1.5)), inR = EASE.out(ramp(t, SC.s3 + 0.8, SC.s3 + 2.0));
  const b3 = board(t, [['49', '36', T('fifteen') - 1.1], ['36', '15', T('fifteen') - 0.15]]);
  const hard = kick(t - (T('fifteen') - 0.15), {rise: 0.03, damp: 6, w: 12});
  // the hat man walks out of the door and off to the carts
  const ms = stride(t, DOOR3.x, [[SC.s3 - 0.4, STALL.x - 180, 8, 0.26]], 24);
  const mp = person15('hat', t, frame, 'idle', -1.0, {eyes: 'half', mouth: 'smirk'});
  mp.legL = ms.legs.legL; mp.legR = ms.legs.legR; mp.pelvis = [0, ms.dip];
  // the five: spread out on Vik's side, one by one they turn on their heels and cross to the black stall
  const SPOTS = [SHOP.x - 290, SHOP.x - 200, SHOP.x - 60, SHOP.x + 80, SHOP.x + 200]; // all on the near side of Vik: nobody crosses in front of him
  const DEP = [300, 380, 260, 420, 340];
  const town = (['t1', 't2', 't3', 't4', 't5'] as Look15[]).map((l, i) => {
    const t0 = T('walked') - 0.35 + i * 0.32, x1 = STALL.x - 560 + i * 110;
    const s = stride(t, SPOTS[i], [[t0, x1, 7, 0.2]], 24);
    const going = sm(t, t0 - 0.12, t0 + 0.05);
    const p = person15(l, t, frame, going > 0 && s.moving ? 'idle' : t > T('flooded') ? 'stare' : 'idle', lerp(-0.2 + 0.1 * i, -1.0, going) * (s.moving || going < 1 ? 1 : 0.5), {lean: 2 * going});
    p.legL = s.legs.legL; p.legR = s.legs.legR; p.pelvis = [0, s.dip];
    return <Cast15 key={l} look={l} x={s.x} d={DEP[i]} pose={p} name={l} />;
  });
  // Vik steps out into his doorway, watches them go, turns his door sign, his shoulders sink
  const vin = sm(t, SC.s3 + 0.9, SC.s3 + 1.3);
  const vp = person15('vik', t, frame, t > T('everyone') ? 'sad' : 'idle', -0.2 + 0.3 * sm(t, T('walked'), T('past')), {
    shrug: -12 * sm(t, T('door') - 0.1, T('door') + 0.3), look: t < T('everyone') ? [-0.7, 0] : [-0.8, 0.1], headNod: 8 * sm(t, T('door'), T('door') + 0.3),
    eyes: t > T('straight') ? 'half' : 'open', browL: {tilt: 10 * sm(t, T('now'), T('everyone'))}, browR: {tilt: 10 * sm(t, T('now'), T('everyone'))},
  });
  const vz = body15('vik', vp);
  const signK = sm(t, T('door') - 0.15, T('door') + 0.2);
  vz.armR = blendArm('vik', vz, 1, aim('vik', vz, DOOR3.x + 130, [DOOR3.x + 160, -250], 1, [0.7, 0.8], 'relaxed'), aim('vik', vz, DOOR3.x + 130, [DOOR3.x + 70, -320], 1, [0.7, 0.8], 'pinch'), sm(t, T('door') - 0.45, T('door') - 0.15) * (1 - sm(t, T('door') + 0.3, T('door') + 0.6)));
  // the puddle: drops from the awning edge, rings that spread; the last one we follow down fills the frame
  const dropsT = [T('door') - 0.6, T('door') - 0.1, T('door') + 0.3];
  return {
    world: 'town', light: 'drizzle', cam,
    set: <TownSet t={t} light="drizzle" jars={10} sign={signK} door={0} />,
    zoom: t > T('door') + 0.4 ? {at: [project(cam, PUDDLE.x, 0, PUDDLE.d).x, project(cam, PUDDLE.x, 0, PUDDLE.d).y], k: EASE.inOut(ramp(t, T('door') + 0.4, SC.s4 + 0.02))} : undefined,
    body: (
      <>
        {vin > 0 ? <Cast15 look="vik" x={DOOR3.x + lerp(0, 130, vin)} d={SHOP.d - 30} pose={vz} name="vik" ready /> : null}
        {town}
        <Cast15 look="hat" x={ms.x} d={SHOP.d - 60} pose={mp} name="hat" />
        <Prop15 x={lerp(-2600, STALL.x, inL)} d={STALL.d} name="cartL"><BlackCart roll={inL * 720} crates={1} price={<g transform={`scale(${1 + 0.05 * hard})`}><FlipBoard from={b3.from} to={b3.to} k={b3.k} w={300} dark /></g>} /></Prop15>
        <Prop15 x={lerp(2400, 640, inR)} d={STALL.d + 90} name="cartR"><BlackCart roll={-inR * 720} crates={2} /></Prop15>
        <Plane d={STALL.d - 20} name="crates3">{[0, 1, 2].map((i) => { const k = t - (SC.s3 + 1.6 + i * 0.25); const q = toss(k, [STALL.x - 300 + i * 160, -300], [0, 0], {floor: 0, bounce: 0.12, spin: 0}); return k > 0 ? <g key={i}><g transform={`translate(${q.x} ${q.y})`}><Crate label="black" w={170} /></g>{q.y >= 0 ? <g transform={`translate(${q.x} 0)`}><Plop k={k - 0.17} s={0.9} /></g> : null}</g> : null; })}</Plane>
        <Plane d={PUDDLE.d} name="puddle"><g transform={`translate(${PUDDLE.x} 4)`}>
          <path d="M -260 0 Q -230 -34 -60 -38 Q 140 -44 250 -10 Q 280 20 120 34 Q -100 44 -230 26 Q -290 14 -260 0 Z" fill="#6E7E8C" />
          <path d="M -200 -10 Q -60 -30 120 -26" stroke="#AEB8C0" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
          {dropsT.map((k, i) => { const x = (i - 1) * 70; const fallK = ramp(t, k - 0.3, k); return <g key={i}>{t > k - 0.3 && t < k ? <path d={`M ${x} ${-900 * (1 - fallK * fallK)} l 0 22`} stroke="#E4ECF2" strokeWidth={5} strokeLinecap="round" /> : null}<g transform={`translate(${x} 0)`}><Ripple k={(t - k) * (i === 2 ? 0.6 : 1)} r={i === 2 ? 260 : 120} c="#D6E2EA" /><Plop k={t - k} s={0.6} /></g></g>; })}
        </g></Plane>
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
  const yard0 = T('little') - 0.12, dock0 = T('and', 2) - 0.05;
  // ---------- A: "So Vik bought every jar in town": the black stall is emptied onto Vik's handcart and into arms ----------
  if (t < yard0) {
    const HC = STALL.x + 640, VX = STALL.x + 380;
    const cam = path(duo(STALL.x - 660, HC + 170, {maxH: 600, feet: 0.66}), [[t5 + 0.3, duo(STALL.x - 640, HC + 150, {maxH: 580, feet: 0.66}), 2.2]])(t);
    // four black crates on the stall (2×2); Vik carries them over in two stacks of two (lifted low, set down on the cart)
    const slots: P[] = [[STALL.x + 60, -210], [STALL.x + 205, -210], [STALL.x + 60, -306], [STALL.x + 205, -306]];
    const TC = [47.98, 49.08], DUR = 0.85;
    const carryOf = (j: number) => (j % 2 === 1 ? 0 : 1); // the right-hand stack (nearer Vik) first
    const crateP = (j: number): {p: P; on: 'stall' | 'air' | 'cart'} => {
      const i = carryOf(j), a = TC[i], top = j >= 2;
      const dest: P = [i === 0 ? HC - 100 : HC + 40, -130 - (top ? 96 : 0)];
      if (t < a) return {p: slots[j], on: 'stall'};
      if (t > a + DUR) return {p: dest, on: 'cart'};
      const k = sstep(ramp(t, a, a + DUR));
      return {p: [lerp(slots[j][0], dest[0], k), lerp(slots[j][1], dest[1], k) - 40 * Math.sin(Math.PI * k)], on: 'air'};
    };
    const order = [1, 0];
    const live = -1;
    // Vik walks in (he ran here), tosses the purse to the hat man, then swings the crates
    const st = stride(t, VX - 420, [[t5, VX, 3, 0.18]], 24);
    const vp = person15('vik', t, frame, 'smile', 0.25, {legL: st.legs.legL, legR: st.legs.legR, pelvis: [0, st.dip], mouth: t > 48.0 ? 'AI' : 'smirk', eyes: t > 48.3 ? 'squeeze' : 'open', lean: act(t, [[0, 0], [47.9, -6, 0.15], [48.1, 0, 0.2]])});
    const vz = body15('vik', vp);
    const purseT = 47.86;
    const reach = (j: number, side: -1 | 1): P => { const c = crateP(j).p; return reproj(cam, [c[0] + side * 74, c[1] - 30], STALL.d - 2, 10); };
    // each crate: both hands to its sides, they ride it over; between crates the hands come back to the chest (blended)
    const jobs = (side: -1 | 1): [number, number, () => Arm][] => TC.map((a, i) => [a - 0.08, a + DUR - 0.04, () => aim('vik', vz, st.x, reach(order[i], side), side, [0.6 * side, 0.6], 'grip')] as [number, number, () => Arm]);
    void live;
    vz.armR = seqArm('vik', vz, 1, t, aim('vik', vz, st.x, [st.x + 60, -270], 1, [0.4, 0.9], 'relaxed'), jobs(1), 0.16);
    // the purse goes with the left hand: the hat man stands on his left
    vz.armL = seqArm('vik', vz, -1, t, aim('vik', vz, st.x, [st.x - 50, -270], -1, [-0.4, 0.9], 'relaxed'), [[-99, purseT + 0.1, () => aim('vik', vz, st.x, lp([st.x - 40, -300], [st.x - 150, -470], sm(t, purseT - 0.42, purseT)), -1, [-0.7, 0.6], 'grip')], ...jobs(-1)], 0.16);
    const pur = t > purseT ? toss(t - purseT, [st.x - 140, -470], [-560, -520], {floor: -330, bounce: 0}) : null;
    // the hat man behind the stall catches the purse and stares at the bare cart
    const mp = person15('hat', t, frame, 'stare', 0.3, {eyes: t > 49.4 ? 'wide' : 'open', mouth: t > 49.4 ? 'O' : 'rest', browL: {lift: t > 48.6 ? 0.4 : 0}, browR: {lift: t > 48.6 ? 0.4 : 0}, headTilt: act(t, [[0, 0], [48.6, 8, 0.3], [49.6, -6, 0.3]])});
    const mz = body15('hat', mp);
    const MX = STALL.x - 120;
    mz.armR = aim('hat', mz, MX, t > purseT + 0.35 ? [MX + 60, -330] : [MX + 70, -240], 1, [0.5, 0.8], t > purseT + 0.35 ? 'grip' : 'relaxed');
    // two townspeople fill their arms with the loose jars at the stall's left end
    const LOOSE: P[] = [[STALL.x - 220, -210], [STALL.x - 165, -210], [STALL.x - 110, -210], [STALL.x - 220, -276], [STALL.x - 165, -276], [STALL.x - 110, -276]];
    const takers = [{l: 't1' as Look15, x: STALL.x - 520, d: -20, jars: [3, 0, 4], at: [48.1, 48.7, 49.3]}, {l: 't4' as Look15, x: STALL.x - 340, d: -40, jars: [5, 1, 2], at: [48.35, 48.95, 49.55]}];
    const takenAt = new Map<number, number>();
    takers.forEach((p) => p.jars.forEach((j, i) => takenAt.set(j, p.at[i])));
    const people = takers.map((p) => {
      const n = p.at.filter((a) => t > a + 0.3).length;
      const cur = p.at.findIndex((a) => t > a - 0.25 && t < a + 0.3);
      const bend = Math.max(...p.at.map((a) => sm(t, a - 0.45, a - 0.15) * (1 - sm(t, a + 0.05, a + 0.4)))), nS = p.at.reduce((q, a) => q + sm(t, a + 0.1, a + 0.5), 0);
      const pp = person15(p.l, t, frame, n >= 2 ? 'laugh' : 'smile', 0.5, {lean: 8 * bend - 3 * nS * (1 - bend)});
      const pz = body15(p.l, pp);
      const chest: P = [p.x + 10, -300];
      const jp = cur >= 0 ? reproj(cam, LOOSE[p.jars[cur]], STALL.d - 3, p.d) : null;
      // reach to each jar and back to the chest, blended (no snap between the two)
      pz.armR = seqArm(p.l, pz, 1, t, aim(p.l, pz, p.x, [chest[0] + 34, chest[1] + 20], 1, [0.6, 0.9], 'grip'), p.at.map((a, i) => [a - 0.3, a + 0.02, () => { const q = reproj(cam, LOOSE[p.jars[i]], STALL.d - 3, p.d); return aim(p.l, pz, p.x, [q[0], q[1] - 30], 1, [0.6, 0.6], 'grip'); }] as [number, number, () => Arm]), 0.2);
      pz.armL = aim(p.l, pz, p.x, [chest[0] - 30, chest[1] + 40], -1, [-0.6, 0.9], 'grip');
      const hR = handAt(p.l, pz, p.x, 1).p;
      return (
        <React.Fragment key={p.l}>
          <Cast15 look={p.l} x={p.x} d={p.d} pose={pz} name={p.l} ready />
          <Plane d={p.d - 1} name={`${p.l}jars`}>
            {Array.from({length: n}).map((_, i) => <WJar key={i} p={[chest[0] - 4 + (i % 2) * 10, chest[1] + 70 - i * 58]} a={(i % 2 ? 6 : -5)} />)}
            {cur >= 0 && t > p.at[cur] ? <WJar p={[hR[0], hR[1] + 30]} /> : null}
          </Plane>
        </React.Fragment>
      );
    });
    return {
      world: 'town', light: 'morning', cam,
      set: <TownSet t={t} light="morning" />,
      body: (
        <>
          <Cast15 look="hat" x={MX} d={STALL.d + 40} pose={mz} name="hat" ready />
          {pur && t < purseT + 0.38 ? <Plane d={STALL.d + 20} name="purse"><g transform={`translate(${pur.x} ${pur.y})`}><PurseHeld k={1} ang={0} /></g></Plane> : null}
          <Prop15 x={STALL.x} d={STALL.d} name="stall"><BlackCart crates={0} /></Prop15>
          <Plane d={STALL.d - 2} name="stallLoad">
            {LOOSE.map((p, j) => (t < (takenAt.get(j) ?? 99) ? <WJar key={j} p={p} /> : null))}
            {[0, 1, 2, 3].map((j) => { const c = crateP(j); return c.on === 'stall' ? <g key={j} transform={`translate(${c.p[0]} ${c.p[1]})`}><Crate label="black" w={140} /></g> : null; })}
          </Plane>
          <Prop15 x={HC} d={STALL.d} name="handcart"><HandCart /></Prop15>
          <Plane d={STALL.d - 3} name="cartLoad">{[0, 1, 2, 3].map((j) => { const c = crateP(j); return c.on === 'cart' ? <g key={j} transform={`translate(${c.p[0]} ${c.p[1]} ) rotate(${-2 + j})`}><Crate label="black" w={140} /></g> : null; })}</Plane>
          {people}
          <Cast15 look="vik" x={st.x} d={10} pose={vz} name="vik" ready />
          <Plane d={9} name="cratesAir">{[0, 1, 2, 3].map((j) => { const c = crateP(j); return c.on === 'air' ? <g key={j} transform={`translate(${c.p[0]} ${c.p[1]}) rotate(${10 * Math.sin(t * 9)})`}><Crate label="black" w={140} /></g> : null; })}</Plane>
        </>
      ),
    };
  }
  // ---------- B: the yard. Nik behind the tub, both arms in the suds: black label off, bare, orange label on ----------
  if (t < dock0) {
    const NX = YARD.x, TUB = {x: YARD.x, d: 0};
    const NY = -120; // Nik stands on a box behind the tub: chest and both arms above the rim
    const cam = path(on(NX + 150, -300, 0, 0.5, 1.5, 35, 220), [[T('soaked') - 0.35, on(NX + 60, -330, 0, 0.5, 2.0, 35, 220), 0.5]])(t);
    const lift0 = T('errand') - 0.2, lift1 = T('errand') + 0.2, slide0 = T('soaked'), slide1 = T('off') + 0.05, cheek0 = T('off') - 0.02, slap = T('labels', 0) + 0.02;
    const up = sm(t, lift0, lift1);
    const scrub = (1 - up) * 14 * Math.sin(t * 15);
    const jarP: P = [NX + 40, lerp(-130, -275, up)];
    const B = (p: P): P => [p[0], p[1] - NY];
    const np = person15('nik', t, frame, 'idle', 0.1, {
      lean: lerp(14, 2, up), eyes: t > cheek0 + 0.1 && t < slap - 0.05 ? 'squeeze' : 'open', mouth: t > cheek0 + 0.1 && t < slap ? 'O' : t > slap ? 'AI' : 'smirk',
      look: t < lift1 ? [0.2, 0.8] : [0.25, 0.4], headTilt: act(t, [[0, 0], [cheek0 + 0.05, -10, 0.15], [slap, 4, 0.2]]),
      browL: {lift: t > slide0 && t < cheek0 ? 0.4 : 0}, browR: {lift: t > slide0 && t < cheek0 ? 0.4 : 0},
    });
    const nz = body15('nik', np);
    const hk = sm(t, lift0 - 0.1, lift0 + 0.25); // scrubbing in the suds → both hands on the jar (blended)
    nz.armL = aim('nik', nz, NX, B(lp([NX - 60 + scrub, -120], [jarP[0] - 36, jarP[1] - 30], hk)), -1, [-0.6, 0.8], 'grip');
    nz.armR = seqArm('nik', nz, 1, t, aim('nik', nz, NX, B(lp([NX + 70 - scrub, -124], [jarP[0] + 36, jarP[1] - 30], hk)), 1, [0.6, 0.8], 'grip'),
      [[slap - 0.2, slap + 0.2, () => aim('nik', nz, NX, B([jarP[0] + 30, jarP[1] - 34 - 40 * (1 - sm(t, slap - 0.3, slap))]), 1, [0.6, 0.8], 'open')]], 0.12);
    // the black label: on the jar → slides down it → drops in the suds and floats
    const slideK = sm(t, slide0, slide1);
    const lab = t < slide1 ? {x: jarP[0], y: jarP[1] - 36 + 46 * slideK, a: 18 * slideK} : {x: jarP[0] + 50 + 40 * (t - slide1), y: -160 + 3 * Math.sin(t * 4), a: 70 + 10 * Math.sin(t * 2)};
    // a second label flies up out of the suds and sticks to his cheek
    const head: P = [NX + 68, -172 + NY]; // his cheek (below the eye, camera side), not the cap or the eye
    const ck = sm(t, cheek0, cheek0 + 0.18);
    const cheek: P = lp([NX + 120, -160], [head[0], head[1]], ck);
    const jarLabel = t < slide0 ? 'black' : t < slap ? 'bare' : 'orange';
    const Label: React.FC<{c: string}> = ({c}) => <path d={rrectD(-JS * 30, -JS * 15, JS * 60, JS * 30, 3)} fill={c} />;
    const rows = [0, 1, 2].map((r) => (
      <g key={r} transform={`translate(${NX + 300} ${-150 - 0 * r})`}>
        {Array.from({length: 3}).map((_, i) => <WJar key={i} p={[r * 190 + i * 52, 0]} label={r === 0 ? 'black' : r === 1 ? 'bare' : 'orange'} />)}
      </g>
    ));
    return {
      world: 'town', light: 'morning', cam, close: true,
      set: <TownSet t={t} light="morning" />,
      body: (
        <>
          <Prop15 x={NX + 420} d={20} name="bench"><g><path d={rrectD(-90, -150, 620, 24, 6)} fill={C15.wood} /><path d="M -70 -126 L -70 0 M 500 -126 L 500 0" stroke={C15.woodDk} strokeWidth={14} /></g></Prop15>
          <Plane d={19} name="rows">{rows}</Plane>
          <Prop15 x={NX} d={TUB.d + 24} name="box"><path d={rrectD(-110, NY, 220, -NY, 6)} fill={C15.woodDk} /></Prop15>
          <Cast15 look="nik" x={NX} y={NY} d={TUB.d + 20} pose={nz} name="nik" ready />
          {hk > 0.3 ? <Plane d={TUB.d + 10} name="jarN"><WJar p={jarP} label={jarLabel as 'black'} />{t > slap - 0.02 && t < slap + 0.14 ? <g transform={`translate(${jarP[0]} ${jarP[1] - 36})`}><path d={circleD(0, 0, 50 * sm(t, slap - 0.02, slap + 0.14))} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={1 - sm(t, slap, slap + 0.14)} /></g> : null}</Plane> : null}
          {t > slide0 - 0.01 ? <Plane d={TUB.d + 9} name="label1"><g transform={`translate(${lab.x} ${lab.y}) rotate(${lab.a})`}><Label c={C15.black} /></g></Plane> : null}
          {t > cheek0 ? <Plane d={TUB.d + 9} name="label2"><g transform={`translate(${cheek[0]} ${cheek[1]}) rotate(${-14 + 30 * (1 - ck)})`}><Label c={C15.black} /></g></Plane> : null}
          <Prop15 x={TUB.x} d={TUB.d} name="tub"><Washtub t={t} splash={kick(t - lift0, {rise: 0.08, damp: 4}) + kick(t - slide1, {rise: 0.06, damp: 5})} /></Prop15>
        </>
      ),
    };
  }
  // ---------- C: "and Gus sailed them back": crates swing aboard, the ship sits lower with each one, Gus salutes ----------
  const SHIPX = DOCK.x + 160, sail = T('back', 2) - 0.1;
  const cam = path(duo(DOCK.x + 40, DOCK.x + 1000, {maxH: 640, d: 220, feet: 0.66}), [[sail, duo(DOCK.x + 100, DOCK.x + 1300, {maxH: 720, d: 260, feet: 0.66}), 1.2]])(t);
  const drops = [dock0 + 0.1, dock0 + 0.45, dock0 + 0.8, dock0 + 1.15];
  const n = drops.filter((a) => t > a + 0.25).length;
  const go = sm(t, sail, sail + 1.4);
  const shipX = SHIPX + 900 * Math.pow(go, 1.6);
  const deckY = 60 - 250 + 26 * (n / 4) + 3 * Math.sin(t * 1.2);
  const gp = person15('gus', t, frame, 'smile', -0.2, {headTilt: 4, look: [-0.4, 0.2]});
  const gz = body15('gus', gp);
  const salute = sm(t, T('gus', 1) - 0.3, T('gus', 1) + 0.2) * (1 - sm(t, sail + 0.9, sail + 1.2));
  gz.armR = salute > 0 ? aim('gus', gz, 0, lp([60, -110], [112, -250], salute), 1, [0.9, -0.2], 'open') : {sh: 6, el: 10, hand2: 'relaxed'};
  gz.armL = {sh: 6, el: 10, hand2: 'relaxed'};
  const swing = pendulum(t - drops[Math.min(3, n)] + 0.3, {amp: 14, w: 5, damp: 1.2});
  const wv = Math.sin(t * 9);
  const waveV = body15('vik', person15('vik', t, frame, 'smile', 2.7, {headTilt: 4}));
  waveV.armR = {sh: 150 + 14 * wv * sm(t, sail - 0.3, sail), el: 30, hand: 'open', hand2: 'open'};
  const waveN = body15('nik', person15('nik', t, frame, 'cheer', 2.6, {}));
  waveN.armL = {sh: 160 + 16 * wv, el: 20, hand: 'open', hand2: 'open'}; waveN.armR = {sh: 150 - 16 * wv, el: 20, hand: 'open', hand2: 'open'};
  const smoke = wisp(t - sail + 0.2, () => [shipX + 805, deckY - 400], {from: 0, to: 1.8, size: 2.2});
  return {
    world: 'town', light: 'morning', cam,
    set: <TownSet t={t} light="morning" />,
    body: (
      <>
        <Plane d={300} name="ship5">
          <g transform={`translate(${shipX} 60)`}><Lit rimPx={2} core={8}><Steamer t={t} crates={n} load={n / 4} /></Lit></g>
          <Puffs p={smoke} />
          {n < 4 ? <g transform={`translate(${SHIPX + 380} -1000) rotate(${swing})`}><path d="M 0 0 L 0 380" stroke="#3E2A1C" strokeWidth={5} /><g transform="translate(0 470) scale(0.5)"><Crate label="orange" w={200} lid /></g></g> : null}
        </Plane>
        <Cast15 look="gus" x={shipX + 330} y={deckY} d={299} pose={gz} name="gus5" ready shadow={false} />
        {/* Vik and Nik on the near dock edge, from behind, waving him off */}
        <Prop15 x={DOCK.x + 100} d={-20} name="dockNear"><DockBoards w={1600} /></Prop15>
        <Cast15 look="vik" x={DOCK.x + 270} d={-40} pose={waveV} name="vik5" ready />
        <Cast15 look="nik" x={DOCK.x + 450} d={-50} pose={waveN} name="nik5" ready />
        <Prop15 x={DOCK.x + 100} d={120} name="dock5"><DockBoards w={1400} /></Prop15>
        <Prop15 x={DOCK.x - 120} d={100} name="crates5"><g>{Array.from({length: Math.max(0, 3 - n)}).map((_, i) => <g key={i} transform={`translate(${i * 150} 0)`}><Crate label="orange" w={140} lid /></g>)}</g></Prop15>
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 6 (hard cut): across the sea. Vik's little table in front of the grand shop (49¢); his slate: 27¢; the queue
// leaves the grand shop politely; two ships pass; in the grand window a hat peels the orange label: black under it.
// ====================================================================================================================
export const scene6 = (t: number, frame: number): R15 => {
  const tPeel = T('cents', 3) + 0.02;
  const sea0 = T('more', 1) - 0.26, sea1 = T('more', 2) - 0.18; // "The more they sent to crush him" = the ships; "the more he had to sell" = the table
  const flip = T('twentyseven');
  const VX = -560, TB = {x: -420, d: 0}, SLATE: P = [-330, -620];
  const looks: Look15[] = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a2', 'a4', 'a1', 'a5', 'a3', 'a6'];
  const leave = (i: number) => SC.s6 + 0.15 + i * 0.6;
  // the queue runs from Vik's table along the street, then back toward the giants' own door
  const qx = (i: number) => (i < 6 ? -110 + i * 118 : 480 - (i - 6) * 40), qd = (i: number) => (i < 6 ? 40 + i * 14 : 150 + (i - 6) * 80);
  const DOOR: P = [270, 600];
  // the window peel: a hat in the giants' window lifts the orange label off: his own black label underneath
  if (t > tPeel - 0.05 && t < sea0) {
    const peel = sm(t, tPeel + 0.05, sea0 - 0.08);
    const cam = on(-130, -250, 650, 0.5, 3.4, 35, 300);
    return {
      world: 'abroad', light: 'abroad', cam,
      set: <AbroadSet t={t} price={<FlipBoard from="49" to="49" k={1} w={300} dark />} jars={12} hats={<g><g transform="translate(-70 160) scale(1.1)"><HatFigure turn={0.9} nod={-6 * peel} /></g><g transform={`translate(-10 46) rotate(-8) scale(1.3)`}><Jar label="orange" peel={peel} /></g></g>} />,
      body: null,
    };
  }
  // the sea: black crates go out on the giants' ship, orange crates come in on Gus's ship; they pass
  if (t >= sea0 && t < sea1) {
    const k = ramp(t, sea0, sea1);
    const cam = on(0, -330, 760, 0.6, 1.15, 35, 260); // close: both ships and their crates read; they pass at the centre
    return {
      world: 'sea', light: 'abroad', cam,
      set: <SeaSet t={t} />,
      body: (
        <>
          <Plane d={1300} name="blackShip"><g transform={`translate(${lerp(-760, 700, k)} 40) scale(-0.85 0.85)`}><Lit rimPx={2} core={8}><Steamer t={t} crates={6} label="black" load={0.6} /></Lit></g></Plane>
          <Plane d={760} name="gusShip"><g transform={`translate(${lerp(560, -760, k)} 40) scale(0.85)`}><Lit rimPx={2} core={8}><Steamer t={t + 1} crates={6} label="orange" load={0.6} /></Lit></g></Plane>
        </>
      ),
    };
  }
  const end = t >= sea1;
  const cams = end ? path(duo(-700, 700, {maxH: 760, d: 60, feet: 0.66}), [[sea1 + 0.1, duo(-760, 760, {maxH: 800, d: 80, feet: 0.66}), 1.2]])
    : path(duo(-760, 520, {maxH: 760, d: 100, feet: 0.66}), [[T('customers') - 0.6, duo(-700, 260, {maxH: 640, feet: 0.66}), 0.6], [flip - 0.45, on(-380, -470, 0, 0.5, 1.6, 35, 300), 0.35]]);
  const cam = cams(t);
  // customers: out of the 49¢ shop door one by one, to the end of Vik's queue (it keeps growing)
  const queue = looks.map((l, i) => {
    const t0 = end ? -99 : leave(i), k = sstep(ramp(t, t0, t0 + 1.4));
    if (t < t0) return null;
    const x = lerp(DOOR[0], qx(i), k), d = lerp(DOOR[1], qd(i), k);
    const walking = k > 0 && k < 1;
    const ph = (t - t0) * 2 * Math.PI * 1.8;
    const p = person15(l, t, frame, i === 0 && t > T('customers') ? 'smile' : 'idle', walking ? -0.9 : -0.45, {
      legL: {hip: 0, knee: 0, foot: walking ? [-20 + 26 * Math.sin(ph), -16 * Math.max(0, Math.sin(ph))] : [-22, 0]},
      legR: {hip: 0, knee: 0, foot: walking ? [20 - 26 * Math.sin(ph), -16 * Math.max(0, -Math.sin(ph))] : [22, 0]},
      look: i === 0 ? [-0.7, 0.2] : [-0.8, 0], headTilt: walking ? 0 : 3 * Math.sin(t * 1.3 + i),
    });
    return {d, node: <Cast15 key={`${l}${i}`} look={l} x={x} d={d} pose={p} name={`q${i}`} />};
  }).filter((q): q is {d: number; node: React.ReactElement} => !!q).sort((a, b) => b.d - a.d).map((q) => q.node);
  // Vik: hands a jar to the first in line, takes the coin; turns his slate on "twenty-seven"
  const vp = person15('vik', t, frame, 'smile', 0.35, {mouth: t > flip ? 'AI' : 'smirk', eyes: t > flip + 0.1 && t < flip + 0.6 ? 'squeeze' : 'open', look: t > flip - 0.4 && t < flip + 0.3 ? [0.4, -0.6] : [0.8, 0.1]});
  const vz = body15('vik', vp);
  const give = (t - T('customers') + 0.4) % 1.3;
  vz.armR = seqArm('vik', vz, 1, t, aim('vik', vz, VX, lp([VX + 120, -270], [VX + 240, -300], sstep(Math.min(1, Math.max(0, give / 0.5))) * (1 - sstep(Math.min(1, Math.max(0, (give - 0.8) / 0.4))))), 1, [0.6, 0.8], 'grip'),
    [[flip - 0.35, flip + 0.25, () => aim('vik', vz, VX, [SLATE[0] - 40, SLATE[1] + 90], 1, [0.6, 0.6], 'grip')]], 0.15);
  vz.armL = aim('vik', vz, VX, [VX - 40, -250], -1, [-0.5, 0.9], 'relaxed');
  const fk = sm(t, flip - 0.2, flip + 0.02); // the slate turns: its wooden back, then 27¢
  const nJ = end ? 18 : 6;
  const tableJars = Array.from({length: nJ}).map((_, i) => <WJar key={i} p={[TB.x - 150 + (i % 6) * 58, -230 - Math.floor(i / 6) * 64]} label="orange" a={end ? (hash(i, 4) - 0.5) * 8 : 0} />);
  return {
    world: 'abroad', light: 'abroad', cam, close: t > flip - 0.5 && t < tPeel,
    set: <AbroadSet t={t} price={<FlipBoard from="49" to="49" k={1} w={300} dark />} jars={12} />,
    body: (
      <>
        {queue}
        <Cast15 look="vik" x={VX} d={TB.d + 30} pose={vz} name="vik" ready />
        <Prop15 x={TB.x} d={TB.d} name="table">
          <g><path d="M -200 -230 L 200 -230 L 200 -206 L -200 -206 Z" fill={C15.wood} /><path d="M -180 -206 L -170 0 M 180 -206 L 170 0" stroke={C15.woodDk} strokeWidth={12} />
            {end ? [-330, -250].map((x, i) => <g key={x} transform={`translate(${x + 600} ${-0})`}><Crate label="orange" w={150} n={3} />{i ? <g transform="translate(0 -96)"><Crate label="orange" w={150} n={3} /></g> : null}</g>) : null}
          </g>
        </Prop15>
        <Plane d={TB.d - 1} name="tableJars">{tableJars}</Plane>
        <Plane d={TB.d + 20} name="slate">
          <path d={rrectD(SLATE[0] - 7, SLATE[1] + 60, 14, -SLATE[1] - 290, 4)} fill={C15.woodDk} />
          <g transform={`translate(${SLATE[0]} ${SLATE[1]}) scale(${Math.max(0.04, Math.abs(Math.cos(Math.PI * fk)))} 1)`}>
            {fk < 0.5 ? <path d={rrectD(-132, -96, 264, 192, 8)} fill={C15.woodDk} /> : <Lit rimPx={2} core={8}><Slate text="27¢" w={240} /></Lit>}
          </g>
        </Plane>
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 7 (hard cut): the real one, 1905. Brine over burlap, wooden vats, a man from behind (never his face).
// Two hands shake over a map. The one shed becomes five, then chimneys to the horizon (one slow pull-back).
// ====================================================================================================================
// a properly drawn hand seen from the side, fingers to +x. grip 0..1 closes the fingers; sleeve = cuff colour
const SideHand: React.FC<{skin: string; sleeve: string; cuff: string; grip?: number; over?: boolean}> = ({skin, sleeve, cuff, grip = 0, over = false}) => {
  const dk = '#00000022';
  const fingers = [0, 1, 2, 3].map((i) => {
    const y = -26 + i * 15, len = [52, 56, 52, 44][i], bend = grip * 70;
    const x1 = 40 + len * Math.cos((bend * Math.PI) / 180), y1 = y + len * Math.sin((bend * Math.PI) / 180);
    return <path key={i} d={`M 34 ${y} L ${x1} ${y1}`} stroke={skin} strokeWidth={15} strokeLinecap="round" />;
  });
  return (
    <g>
      <path d="M -260 -40 L -40 -34 L -40 40 L -260 46 Z" fill={sleeve} />
      <path d={rrectD(-56, -40, 26, 82, 6)} fill={cuff} />
      {over ? null : fingers}
      <path d="M -34 -32 Q 10 -40 44 -30 Q 54 4 44 34 Q 8 42 -34 34 Z" fill={skin} />
      <path d="M -34 20 Q 6 30 40 22" stroke={dk} strokeWidth={4} fill="none" />
      {over ? fingers : null}
      {/* thumb on top */}
      <path d={`M 0 -30 Q ${30 - grip * 6} ${-56 + grip * 10} ${58 - grip * 14} ${-44 + grip * 18}`} stroke={skin} strokeWidth={17} strokeLinecap="round" fill="none" />
    </g>
  );
};
export const scene7 = (t: number, frame: number): R15 => {
  const shake0 = T('within') - 0.1, fact0 = T('became') - 0.25;
  // ---------- the factory: chimneys rise one after another with overshoot, each starts to smoke ----------
  if (t >= fact0) {
    const cam = path(on(0, -500, 1000, 0.66, 0.6, 35, 260), [[fact0 + 0.1, on(0, -600, 1400, 0.66, 0.42, 35, 280), 2.4]])(t);
    const CH = Array.from({length: 11}, (_, i) => ({x: (i - 5) * 330 + (hash(i, 7) - 0.5) * 80, h: 620 + hash(i, 3) * 380, d: 1200 + (i % 3) * 260, at: fact0 + 0.1 + [5, 4, 6, 3, 7, 2, 8, 1, 9, 0, 10].indexOf(i) * 0.2}));
    const grow = (a: number) => (a <= 0 ? 0 : 1 - Math.exp(-6 * a) * Math.cos(11 * a)); // rise, overshoot, settle
    return {
      world: 'factory', light: 'dawn', cam,
      set: <></>,
      body: (
        <>
          {[...CH].sort((a, b) => b.d - a.d).map((c, i) => {
            const k = grow(t - c.at), h = c.h * k;
            const smoke = wisp(t - c.at - 0.25, () => [0, -h - 10], {from: 0, to: 9, size: 7, seed: i});
            return (
              <Plane key={i} d={c.d} name={`ch${i}`}>
                <g transform={`translate(${c.x} 0)`}>
                  {h > 1 ? <Lit rimPx={2} core={10}><Chimney h={h} w={70} /></Lit> : null}
                  <Puffs p={smoke} />
                </g>
              </Plane>
            );
          })}
          <Plane d={900} name="sheds7">{Array.from({length: 5}).map((_, i) => { const k = grow(t - (fact0 + i * 0.16)); return k > 0 ? <g key={i} transform={`translate(${(i - 2) * 520} 0) scale(1 ${Math.max(0.01, k)})`}><Lit rimPx={2} core={10}><Shed w={440} h={260} chimney={i % 2 === 0} /></Lit></g> : null; })}</Plane>
        </>
      ),
    };
  }
  // ---------- "made peace": two hands meet over the map, grip, shake twice ----------
  if (t >= shake0) {
    const meet = T('made', 2) - 0.05;
    const inK = sstep(ramp(t, shake0 + 0.1, meet));
    const grip = sm(t, meet - 0.05, meet + 0.15);
    const sk = ramp(t, meet + 0.18, meet + 0.88);
    const y = sk > 0 && sk < 1 ? -22 * Math.sin(sk * Math.PI * 4) : 0; // two shakes
    const cam = on(0, -250, 0, 0.5, 2.0, 35, 300);
    const gap = lerp(520, 0, inK);
    return {
      world: 'works', light: 'works', cam, set: <WorksSet t={t} />, close: true,
      body: (
        <>
          <Prop15 x={0} d={20} name="table7"><g><path d="M -700 -170 L 700 -170 L 700 -140 L -700 -140 Z" fill={C15.woodDk} /><g transform="translate(0 -174) scale(1.8 1.6)"><MapSheet /></g></g></Prop15>
          <Plane d={0} name="hands">
            {/* the cartel's hand (dark sleeve) from the right, under; Dow's (rolled shirt) from the left, over */}
            <g transform={`translate(${32 + gap} ${-300 + y}) scale(-1 1)`}><SideHand skin="#C9A68A" sleeve="#24222C" cuff="#ECE8E0" grip={grip} /></g>
            <g transform={`translate(${-32 - gap} ${-296 + y})`}><SideHand skin="#C48E68" sleeve="#EFE8DA" cuff="#EFE8DA" grip={grip} over /></g>
          </Plane>
        </>
      ),
    };
  }
  // ---------- Dow at work, from behind: turns the valve, brine runs down the cloth, lifts a jar to the light ----------
  const DX = -60;
  const v0 = SC.s7 + 0.25, v1 = T('happened') + 0.2, lift0 = T('herbert') - 0.35, lift1 = T('herbert') + 0.5;
  const cam = path(on(DX + 60, -300, 0, 0.62, 1.55, 35, 260), [[T('in', 3) - 0.1, on(DX + 40, -340, 0, 0.6, 1.4, 35, 260), 1.2]])(t);
  const valveA = 220 * sstep(ramp(t, v0, v1)); // deg
  const flow = sm(t, v0 + 0.3, v1);
  const VAL: P = [DX + 190, -380];
  const dp = person15('dow', t, frame, 'idle', Math.PI * 0.92, {breathe: 0.5, lean: act(t, [[0, 0], [v0, 4, 0.2], [v1, 0, 0.3], [lift0, -4, 0.3]]), headNod: act(t, [[0, 0], [lift1, -10, 0.3]])});
  const dz = body15('dow', dp);
  const ra = (-90 + valveA) * Math.PI / 180;
  dz.armR = seqArm('dow', dz, 1, t, aim('dow', dz, DX, [DX + 70, -250], 1, [0.6, 0.6], 'relaxed'), [[-99, v1 + 0.2, () => aim('dow', dz, DX, [VAL[0] + 46 * Math.cos(ra), VAL[1] + 46 * Math.sin(ra)], 1, [0.6, 0.6], 'grip')]], 0.2);
  const lk = sm(t, lift0, lift1);
  const jarP: P = lp([DX - 70, -230], [DX - 20, -640], lk);
  dz.armL = aim('dow', dz, DX, [jarP[0], jarP[1] - 30], -1, [-0.95, 0.05], 'grip'); // elbow out to the side as the jar goes up
  const drops = flow > 0 ? Array.from({length: 10}).map((_, i) => { const ph = (t * 1.6 + i / 10) % 1; return <path key={i} d={ellipseD(DX + 330 + (i % 3) * 8, -560 + ph * 70, 5, 9)} fill="#DCEFF2" opacity={flow} />; }) : null;
  return {
    world: 'works', light: 'works', cam, set: <WorksSet t={t} />, card: true,
    body: (
      <>
        <Prop15 x={DX + 330} d={60} name="burlap"><Burlap t={t * (0.3 + flow)} /></Prop15>
        <Plane d={40} name="pipe">
          <path d={`M ${DX + 120} -380 L ${DX + 330} -380 L ${DX + 330} -560`} stroke="#5D6470" strokeWidth={22} fill="none" strokeLinejoin="round" />
          {drops}
          <g transform={`translate(${VAL[0]} ${VAL[1]}) rotate(${valveA})`}><path d={circleD(0, 0, 46)} fill="none" stroke="#8E3A2E" strokeWidth={12} /><path d="M -46 0 L 46 0 M 0 -46 L 0 46" stroke="#8E3A2E" strokeWidth={8} /><path d={circleD(0, 0, 10)} fill="#5E2A22" /></g>
        </Plane>
        <Cast15 look="dow" x={DX} d={0} pose={dz} name="dow" ready />
        <Plane d={-1} name="dowJar"><WJar p={jarP} label="bare" s={JS * 1.2} />{lk > 0.9 ? <path d={circleD(jarP[0] + 8, jarP[1] - 60, 10 + 30 * sm(t, lift1 - 0.05, lift1 + 0.3))} fill="#FFF6D8" opacity={0.6 * (1 - sm(t, lift1 + 0.2, lift1 + 0.6))} /> : null}</Plane>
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
  const wide = duo(-430, 500, {maxH: 640, d: 40}); // closer, less sky: Vik, Nik, Gus
  const cam = path(wide, [[END - 1.7, FR1_15, 0.95]])(t);
  const cartIn = EASE.out(ramp(t, SC.s8 + 0.1, SC.s8 + 1.4));
  const mp = person15('hat', t, frame, 'sad', 0.4, {eyes: 'half'});
  const mx = lerp(STALL.x - 400, STALL.x - 330, cartIn) - 900 * sm(t, END - 2.4, END - 1.0);
  const v = vik1(-0.8, frame);
  const np = person15('nik', t, frame, 'smile', -0.3);
  // "buy everything he's selling": Nik holds out both arms, wide
  const wideK = sm(t, T('buy') - 0.15, T('buy') + 0.15) * (1 - sm(t, END - 1.0, END - 0.8));
  np.armL = {target: lp([-46, -76], [-108, -142], wideK), pole: [-0.5, 0.9], hand: 'open', hand2: wideK > 0.5 ? 'open' : 'relaxed'};
  np.armR = {target: lp([46, -76], [108, -142], wideK), pole: [0.5, 0.9], hand: 'open', hand2: wideK > 0.5 ? 'open' : 'relaxed'};
  np.mouth = wideK > 0.5 ? 'AI' : 'smirk'; np.eyes = wideK > 0.5 ? 'wide' : 'open';
  // Gus eats his apple: two bites, chewing between
  const bites = [SC.s8 + 0.5, T('ruin', 2) + 0.1];
  const toMouth = Math.max(...bites.map((b) => sm(t, b - 0.45, b) * (1 - sm(t, b + 0.15, b + 0.6))));
  const nb = bites.filter((b) => t > b).length;
  const chew = nb > 0 && toMouth < 0.3 ? Math.floor((t * 8) % 2) : 0;
  const gp = person15('gus', t, frame, 'smile', -0.25, {lean: -4, mouth: toMouth > 0.8 ? 'O' : chew ? 'rest' : 'smirk', eyes: toMouth > 0.8 ? 'squeeze' : 'open', look: [-0.8, 0]});
  const gz = body15('gus', gp);
  gz.armR = aim('gus', gz, 360, lp([340, -110], [352, -205], toMouth), 1, [0.6, 0.6], 'grip');
  return {
    world: 'town', light: 'day', cam,
    set: <TownSet t={t} light="day" jars={10} />,
    body: (
      <>
        <Cast15 look="nik" x={170} d={60} pose={np} name="nik" />
        <Prop15 x={450} d={90} name="crate8"><Crate label="orange" w={200} lid /></Prop15>
        <Cast15 look="gus" x={360} d={80} pose={gz} name="gus" ready holdR={<g transform="translate(0 -6)"><Apple />{nb > 0 ? <path d={circleD(10, -20, 8)} fill="#F4EEE0" /> : null}{nb > 1 ? <path d={circleD(-8, -8, 8)} fill="#F4EEE0" /> : null}</g>} />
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
