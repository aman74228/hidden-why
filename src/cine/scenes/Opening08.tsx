// FLAT GEOMETRIC v2 — cinematic re-shoot of Short #8's opening on the src/cine engine.
// Characters (src/flatgeo) on twos; camera, lights, particles on ones.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {FPS, WordT, pop, wordAt} from '../../pegdoll/motion';
import WORDS_RAW from '../../pegdoll/words08.json';
import {GeoChipBag, GeoGrill, GeoLeaf, GeoNapkin, GeoSausages, GeoSmoke, GeoSnacks, GeoTable, GeoTongs, PopBurst} from '../../flatgeo/geoprops';
import {lipSync} from '../../flatgeo/lipsync';
import {Pose, Puppet, SPEC, armGeom, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who, ellipseD, mix, rrectD} from '../../flatgeo/style';
import {anticipate, breath, clamp01, easeOut, pulse, ramp, saccade, twos, weightShift} from '../acting';
import {Cam3, CamKey, H, W, camAt, easeIO, frameOn, handheld, project, scaleAt} from '../camera';
import {ColorScript, Grade, SCRIPT_GOLDEN} from '../grade';
import {FgGrass, FgPlane} from '../ground';
import {CastShadow, Dust, Glow, LightDefs, Lit} from '../light';
import {BackyardFar, DEPTH, POS} from '../sets/Backyard3D';
import {Lens, Plane, Stage, Sun} from '../Stage';

const WORDS = WORDS_RAW as WordT[];
export const V2_SECONDS = 18.6;
export const V2_FRAMES = Math.round(V2_SECONDS * FPS);
const w = (s: string, line?: number) => wordAt(WORDS, s, line);
const T = {
  what: w('what').start, five: w('five').start, seconds: w('seconds').start,
  easy: w('easy').start, ill: w("i'll").start, breath: w('breath').start, breathEnd: w('breath').end,
  bets: w('bets').start, barbecue: w('barbecue').start, oxygen: w('oxygen', 4).start, vanishes: w('vanishes').start,
  pressure: w('pressure').start, drops: w('drops').start, jumping: w('jumping').start, mountain: w('mountain').start,
  blink: w('blink').start, ear: w('ear').start, pop: w('pop').start,
};
const NIK_WORDS = WORDS.filter((x) => x.line === 1);
const VIK_WORDS = WORDS.filter((x) => x.line === 2);

// ---------------- world layout ----------------
const NIK = {x: POS.nik, d: DEPTH.nik};
const VIK = {x: 700, d: DEPTH.vik};
const GRILL = {x: POS.grill, d: DEPTH.grill};
const TABLE = {x: POS.table, d: DEPTH.table};
const TABLE_TOP = -172;
const GRATE_Y = -240;
const NIK_HC = headCenter('nik');
const VIK_HC = headCenter('vik');

// ---------------- sun (per shot cheat of the sun's screen position, same golden key) ----------------
const SUN_BASE: Sun = {
  sx: 150, sy: 560, dir: [0.72, 0.69], color: '#FFB45C', intensity: 1, fill: '#3B4C8C', sky: '#FFD39A',
  shadow: {kx: 0.85, ky: 0.28, o: 0.42},
};

// ---------------- shots ----------------
type Shot = {
  id: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; keys: CamKey[]; sun?: Partial<Sun>; grade?: Partial<ColorScript>; hand?: number;
};
const S1a = frameOn({x: 55, y: -225, d: 0}, {sx: 540, sy: 900, scale: 4.4}, {mm: 85, h: 330, N: 2, focus: -150});
const S1b = frameOn({x: 0, y: -250, d: 0}, {sx: 470, sy: 860, scale: 3.6}, {mm: 85, h: 360, N: 2.2, focus: 0});
const S6a = frameOn({x: 150, y: -1000, d: DEPTH.lights}, {sx: 540, sy: 700, scale: 0.42}, {mm: 24, h: 1200, N: 11, focus: 400});
const S6b = frameOn({x: 150, y: -150, d: 200}, {sx: 540, sy: 1150, scale: 0.62}, {mm: 24, h: 380, N: 11, focus: 400});
const S9a = frameOn({x: 0, y: 0, d: 0}, {sx: 540, sy: 1700, scale: 0.75}, {mm: 24, h: 420, N: 11, focus: 1500});
const S9b = frameOn({x: 0, y: 0, d: 0}, {sx: 540, sy: 1800, scale: 0.55}, {mm: 24, h: 1500, N: 11, focus: 1500});

export const SHOTS: Shot[] = [
  {
    id: 'S1', size: 'ECU → MCU', lens: '85 mm', angle: 'slight high', move: 'rack focus balloon→Nik, dolly back',
    from: 0, to: 2.0,
    keys: [[0, S1a], [0.12, S1a], [0.45, {...S1a, focus: 0}], [1.9, S1b], [2.0, {...S1b, D: S1b.D * 1.01}]],
    sun: {sx: 210, sy: 300}, hand: 0.6,
  },
  {
    id: 'S2', size: 'CU', lens: '50 mm', angle: 'high', move: 'slow push-in',
    from: 2.0, to: 3.9,
    keys: [[2.0, frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 640, scale: 5.6}, {mm: 50, h: 320, N: 2.4})], [3.9, frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 640, scale: 5.95}, {mm: 50, h: 320, N: 2.4})]],
    sun: {sx: 150, sy: 190},
  },
  {
    id: 'S3', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'slow push + truck right',
    from: 3.9, to: 4.9,
    keys: [[3.9, frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 360, sy: 640, scale: 3.0}, {mm: 35, h: 170, N: 2.8})], [4.9, frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 390, sy: 640, scale: 3.15}, {mm: 35, h: 170, N: 2.8})]],
    sun: {sx: 200, sy: 330},
  },
  {
    id: 'S4', size: 'CU', lens: '50 mm', angle: 'LOW', move: 'push-in',
    from: 4.9, to: 6.3,
    keys: [[4.9, frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 520, sy: 640, scale: 4.8}, {mm: 50, h: 300, N: 2})], [6.3, frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 540, sy: 640, scale: 5.2}, {mm: 50, h: 300, N: 2})]],
    sun: {sx: 140, sy: 240},
  },
  {
    id: 'S5', size: 'INSERT', lens: '85 mm', angle: 'high', move: 'slow truck along grill',
    from: 6.3, to: 8.45,
    keys: [[6.3, frameOn({x: 940, y: -268, d: GRILL.d}, {sx: 540, sy: 980, scale: 7.4}, {mm: 85, h: 470, N: 2.2})], [8.45, frameOn({x: 1060, y: -268, d: GRILL.d}, {sx: 540, sy: 980, scale: 7.8}, {mm: 85, h: 470, N: 2.2})]],
    sun: {sx: -200, sy: 200, intensity: 0.9},
  },
  {
    id: 'S6', size: 'WS', lens: '24 mm', angle: 'eye level', move: 'crane down from the string lights',
    from: 8.45, to: 10.6,
    keys: [[8.45, S6a], [10.4, S6b], [10.6, {...S6b, D: S6b.D * 0.995}]],
    sun: {sx: 170, sy: 820},
  },
  {
    id: 'S7', size: 'ECU', lens: '85 mm', angle: 'eye level', move: 'slow push-in',
    from: 10.6, to: 13.0,
    keys: [[10.6, frameOn({x: TABLE.x, y: -232, d: TABLE.d}, {sx: 540, sy: 980, scale: 7.0}, {mm: 85, h: 250, N: 1.8})], [13.0, frameOn({x: TABLE.x, y: -232, d: TABLE.d}, {sx: 540, sy: 960, scale: 8.2}, {mm: 85, h: 250, N: 1.8})]],
    sun: {sx: 120, sy: 380},
  },
  {
    id: 'S8', size: 'MS', lens: '35 mm', angle: 'slight high', move: 'truck right, leaves through foreground',
    from: 13.0, to: 15.2,
    keys: [[13.0, frameOn({x: 0, y: -250, d: 0}, {sx: 660, sy: 720, scale: 2.9}, {mm: 35, h: 380, N: 2.4})], [15.2, frameOn({x: 0, y: -250, d: 0}, {sx: 610, sy: 720, scale: 3.05}, {mm: 35, h: 380, N: 2.4})]],
    sun: {sx: 150, sy: 290}, hand: 0.8,
  },
  {
    id: 'S9', size: 'EWS', lens: '24 mm', angle: 'rising', move: 'crane up to the mountains',
    from: 15.2, to: 16.6,
    keys: [[15.2, S9a], [16.6, S9b]],
    sun: {sx: 150, sy: 900},
  },
  {
    id: 'S10', size: 'CU', lens: '50 mm', angle: 'slight high', move: 'push-in, 2-frame shake on "pop"',
    from: 16.6, to: V2_SECONDS,
    keys: [[16.6, frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 680, scale: 5.3}, {mm: 50, h: 330, N: 2.2})], [V2_SECONDS, frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 680, scale: 5.6}, {mm: 50, h: 330, N: 2.2})]],
    sun: {sx: 140, sy: 200},
  },
];
const shotAt = (t: number) => SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];

// ---------------- acting ----------------
const R_NIK = SPEC.nik.headR;
const nikMouth = (turn: number): [number, number] => [R_NIK * Math.sin(turn) * 0.92, NIK_HC[1] + SPEC.nik.mouthY * R_NIK];
const PUFFS = [0, 0.2, 0.4];
const BLOW_TURN = 0.6;

const nikPose = (t: number): Pose => {
  const base: Pose = {breathe: breath(t), lean: weightShift(t) * 0.6, lid: 0};
  const blinkLid = (t + 0.6) % 3.7 < 0.12 ? 1 : 0;
  if (t < 3.9) {
    if (t < 0.6) {
      const cyc = 1 - ((t % 0.2) / 0.2); // cheeks fill on each puff
      const [mx, my] = nikMouth(BLOW_TURN);
      return {
        ...base, turn: BLOW_TURN, mouth: 'puffed', puff: cyc, eyes: 'open', look: [0.6, 0.1],
        browL: {lift: 0.1, tilt: 8}, browR: {lift: 0.06, tilt: 4}, squash: 1 + 0.035 * cyc,
        armR: {target: [mx + 12, my + 28], hand: 'fist', elbowDown: true},
        armL: {target: [mx - 4, my + 40], hand: 'fist', elbowDown: true},
        headTilt: 3,
      };
    }
    const lead = easeOut(ramp(t, 0.6, 0.76)); // head leads ...
    const body = easeOut(ramp(t, 0.68, 0.9)); // ... body follows
    const talk = lipSync(t, NIK_WORDS);
    const gesture = easeOut(ramp(t, T.five - 0.12, T.five + 0.12)) + anticipate(t, T.five - 0.12, 0.12, 0.25, 0.1);
    const g = clamp01(gesture);
    return {
      ...base,
      turn: BLOW_TURN * (1 - body),
      headTilt: 3 - 13 * lead,
      headNod: t < 0.68 ? 5 * (1 - lead) : 0,
      browL: {lift: 0.17, tilt: 9}, browR: {lift: 0.05, tilt: 2},
      eyes: 'open', lid: blinkLid,
      look: talk ? [saccade(t, 3, 0.12)[0], -0.05] : saccade(t, 3, 0.3),
      mouth: talk ?? 'rest',
      squash: 1 + pulse(t, T.seconds, 0.09) + 0.012 * Math.sin(t * 5),
      armR: {sh: 16, el: 14, hand: 'fist'},
      armL: {sh: 10 + 62 * g, el: 8 + 66 * g, hand: g > 0.4 ? 'open' : 'fist', wr: -12},
    };
  }
  if (t < 15.2) {
    // in the yard as the pressure drops: startled, guarding, hair blown
    const startled = t >= T.drops;
    const guard = easeOut(ramp(t, T.drops + 0.05, T.drops + 0.3));
    const hop = ramp(t, T.jumping, T.jumping + 0.5);
    const lift = hop > 0 && hop < 1 ? Math.sin(Math.PI * hop) * 45 : 0;
    return {
      ...base,
      turn: -0.25, lift,
      eyes: startled ? 'wide' : 'open', lid: startled ? 0 : blinkLid,
      look: startled ? [-0.5, -0.3] : saccade(t, 5),
      mouth: startled ? (lift > 0 ? 'AI' : 'O') : 'rest',
      browL: startled ? {lift: 0.16, tilt: 10} : {lift: 0.04}, browR: startled ? {lift: 0.18, tilt: 8} : {},
      squash: 1 + pulse(t, T.drops, 0.1) + anticipate(t, T.jumping, 0.14, 0.12, 0.1) + (lift > 0 ? 0.08 : 0),
      armL: {sh: 8 + 120 * guard, el: 10 + 50 * guard, hand: 'open'},
      armR: {sh: 8 + 100 * guard, el: 10 + 70 * guard, hand: 'open'},
      legL: {hip: lift > 0 ? 16 : 4, knee: lift > 0 ? 28 : 0}, legR: {hip: lift > 0 ? 12 : 4, knee: lift > 0 ? 22 : 0},
    };
  }
  if (t < 16.6) {
    return {...base, look: [0, -0.9], headTilt: -14, eyes: t >= T.blink && t < T.blink + 0.2 ? 'shut' : 'wide', mouth: 'O', browL: {lift: 0.16, tilt: 8}, browR: {lift: 0.16, tilt: 8}};
  }
  // ears: anticipation (arms flare out) → clap onto ears → squeeze; squash on "pop"
  const pre = ramp(t, T.ear - 0.22, T.ear);
  const clap = t >= T.ear + 0.04;
  return {
    ...base,
    eyes: clap ? 'squeeze' : 'wide', lid: 0,
    mouth: clap ? 'grimace' : 'O',
    look: clap ? [0, 0] : saccade(t, 9, 0.4),
    browL: clap ? {tilt: -18, lift: -0.03} : {lift: 0.16, tilt: 10},
    browR: clap ? {tilt: -18, lift: -0.03} : {lift: 0.14, tilt: 12},
    headTilt: clap ? 4 : -4,
    squash: 1 + pulse(t, T.ear + 0.04, 0.1) + pulse(t, T.pop, 0.13),
    armL: clap ? {target: [NIK_HC[0] - R_NIK * 1.08, NIK_HC[1] + R_NIK * 0.32], hand: 'open'} : {sh: 8 + 100 * pre, el: 10 + 34 * pre, hand: 'open'},
    // the right hand lands two frames later (no two limbs in perfect sync)
    armR: t >= T.ear + 0.11 ? {target: [NIK_HC[0] + R_NIK * 1.08, NIK_HC[1] + R_NIK * 0.32], hand: 'open'} : {sh: 8 + 92 * pre, el: 10 + 40 * pre, hand: 'open'},
  };
};

const vikPinch = () => {
  const nose: [number, number] = [VIK_HC[0], VIK_HC[1] + SPEC.vik.headR * 0.1];
  const reach = SPEC.vik.handR * 3.12;
  let target: [number, number] = [nose[0] - 12, nose[1] + reach];
  for (let i = 0; i < 4; i++) {
    const g = armGeom('vik', 0, -1, {target, elbowDown: true});
    target = [nose[0] - g.d2[0] * reach, nose[1] - g.d2[1] * reach];
  }
  return {target, hand: 'pinch' as const, elbowDown: true};
};

const vikPose = (t: number): Pose => {
  const base: Pose = {breathe: breath(t, 1), lean: weightShift(t, 2) * 0.5};
  const blinkLid = (t + 1.9) % 4.3 < 0.12 ? 1 : 0;
  const pinch = vikPinch();
  if (t < T.breathEnd) {
    const flip = ramp(t, 3.92, 4.2);
    const headLead = easeOut(ramp(t, 4.12, 4.3));
    const bodyTurn = easeOut(ramp(t, 4.2, 4.45));
    const smug = easeOut(ramp(t, T.easy - 0.06, T.easy + 0.12));
    const talk = lipSync(t, VIK_WORDS);
    return {
      ...base,
      turn: 0.95 * (1 - bodyTurn),
      headTilt: -4 * headLead + 6 * smug,
      lean: base.lean! - 3 * clamp01(1 - Math.abs(t - 4.1) / 0.1) + 2 * (1 - bodyTurn),
      eyes: 'half', lid: blinkLid,
      lidL: 0.5 + 0.14 * smug, lidR: 0.5 - 0.14 * smug,
      browR: {lift: 0.22 * smug, tilt: -4 * smug}, browL: {lift: -0.05 * smug, tilt: -13 * smug},
      look: [0.8 * (1 - headLead) + 0.1, 0],
      mouth: talk ?? 'smirk',
      squash: 1 + pulse(t, T.easy, 0.07) + pulse(t, T.breath, 0.07),
      armR: bodyTurn < 0.5 ? {target: [GRILL.x - VIK.x - 70, -310 - 70 * Math.sin(Math.PI * flip)], hand: 'fist', wr: 10} : {sh: 25, el: 78, hand: 'fist'},
      armL: {sh: 10, el: 12, hand: 'open'},
    };
  }
  // big inhale (anticipation: chest rises, head lifts) → cheeks puff → nose pinch, then holds
  const inhale = easeOut(ramp(t, T.breathEnd, T.breathEnd + 0.3));
  const holding = t >= T.breathEnd + 0.33;
  const flinch = t >= T.pop && t < T.pop + 0.35;
  return {
    ...base,
    turn: t >= 16.6 ? -0.2 : 0,
    eyes: flinch ? 'squeeze' : 'wide', lid: holding ? blinkLid : 0,
    browL: {lift: 0.12, tilt: 6}, browR: {lift: 0.17, tilt: 4},
    look: holding ? saccade(t, 7, 0.45) : [0, -0.4],
    mouth: holding ? 'puffed' : 'O', puff: holding ? 1 : 0,
    headNod: holding ? 0 : -9 * inhale, headTilt: holding ? 2 * Math.sin(t * 7) : -4 * inhale,
    squash: (holding ? 1.04 + 0.012 * Math.sin(t * 9) : 1 + 0.07 * inhale) + pulse(t, T.pop + 0.04, 0.08),
    breathe: holding ? 1 : inhale,
    armL: holding ? pinch : {sh: 10 + 25 * inhale, el: 12, hand: 'open'},
    armR: {sh: 25, el: 78, hand: 'fist'},
  };
};

// follow-through on hair / coat
const withFollow = (fn: (t: number) => Pose, t: number, wind = 0): Pose => {
  const p = fn(t);
  const q = fn(t - 1 / 12);
  const d = (a?: number, b?: number) => (a ?? 0) - (b ?? 0);
  return {
    ...p,
    hairSway: d(q.headTilt, p.headTilt) * 1.5 + d(q.lift, p.lift) * 0.07 + d(q.turn, p.turn) * 22 + wind * 14,
    coatSway: d(q.lean, p.lean) * 1.8 - d(q.lift, p.lift) * 0.05 + d(q.turn, p.turn) * 9 + wind * 6,
  };
};

// ---------------- pieces ----------------
const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; holdR?: React.ReactNode}> = ({who, x, d, pose, name, holdR}) => (
  <Plane d={d} name={name} haze={0}>
    <g transform={`translate(${x} 0)`}>
      <CastShadow>
        <Puppet who={who} pose={pose} shadow={false} holdR={holdR} />
      </CastShadow>
      <Lit>
        <Puppet who={who} pose={pose} holdR={holdR} />
      </Lit>
    </g>
  </Plane>
);

export const balloonGrad = (
  <defs>
    <linearGradient id="cineSausage" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#E07A54" stopOpacity={0.9} />
      <stop offset="0.45" stopColor="#B9533A" stopOpacity={0} />
      <stop offset="1" stopColor="#5E1F18" stopOpacity={0.55} />
    </linearGradient>
    <radialGradient id="cineBalloon" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" stopColor="#FFD08A" />
      <stop offset="0.35" stopColor="#FFA040" />
      <stop offset="0.8" stopColor="#F07A1E" />
      <stop offset="1" stopColor="#C85A16" />
    </radialGradient>
    <radialGradient id="cineBalloonGlow">
      <stop offset="0" stopColor="#FFE2A0" stopOpacity={0.9} />
      <stop offset="1" stopColor="#FFB45C" stopOpacity={0} />
    </radialGradient>
  </defs>
);
// translucent balloon with the sun through it (front view = round; side view = teardrop)
export const Balloon: React.FC<{r: number; front: number}> = ({r, front}) => (
  <g>
    <path d={ellipseD(0, 0, r * (0.9 + 0.1 * front), r * 1.06)} fill="url(#cineBalloon)" />
    <path d={ellipseD(-r * 0.18, -r * 0.22, r * 0.5, r * 0.55)} fill="url(#cineBalloonGlow)" style={{mixBlendMode: 'screen'}} />
    <path d={ellipseD(-r * 0.38, -r * 0.5, r * 0.12, r * 0.2)} fill="#FFF3DA" opacity={0.6} transform={`rotate(25 ${-r * 0.38} ${-r * 0.5})`} />
    <path d={`M ${-r * 0.1} ${r * 1.04} L ${r * 0.1} ${r * 1.04} L 0 ${r * 1.18} Z`} fill="#C85A16" opacity={1 - front} />
  </g>
);

const ChipBagHero: React.FC<{t: number}> = ({t}) => {
  const swell = easeOut(ramp(t, T.vanishes + 0.1, T.drops)) * 0.75 + easeOut(ramp(t, T.pressure, T.drops + 0.2)) * 0.25;
  const jig = t > T.pressure ? Math.sin((t - T.pressure) * 26) * 2.2 * Math.exp(-(t - T.pressure) * 1.4) : 0;
  const sx = 1 + 0.12 * swell;
  const sy = 1 + 0.22 * swell;
  return (
    <g>
      <GeoChipBag swell={swell} wobble={jig} />
      <g transform={`rotate(${jig}) scale(${sx} ${sy})`}>
        {/* loose crinkles fade as the foil goes taut … */}
        <g opacity={0.55 * (1 - swell)} stroke={mix('#F5C33B', '#24205A', 0.3)} strokeWidth={2.2} fill="none" strokeLinecap="round">
          <path d="M -34 -36 L -22 -46 L -12 -38" />
          <path d="M 14 -92 L 24 -84 L 32 -94" />
          <path d="M 20 -28 L 30 -38" />
        </g>
        {/* … and turn into long stretched lines from crimp to crimp */}
        <g opacity={0.65 * swell} fill="none" strokeLinecap="round">
          <path d={`M -36 -104 Q ${-58 - 10 * swell} -60 -36 -16`} stroke="#FFF7D8" strokeWidth={2.2} />
          <path d={`M 36 -104 Q ${58 + 10 * swell} -60 36 -16`} stroke={mix('#F5C33B', '#24205A', 0.35)} strokeWidth={2} />
          <path d={`M -18 -106 Q ${-26 - 6 * swell} -60 -18 -14`} stroke="#FFF7D8" strokeWidth={1.4} />
        </g>
        <path d={ellipseD(-40, -62, 3 + 2 * swell, 16 + 24 * swell)} fill="#FFFBE6" opacity={0.35 + 0.45 * swell} />
        <path d={ellipseD(0, -55, 47, 23)} fill="#E5533D" />
        <text x={0} y={-48} textAnchor="middle" fontSize={17} fontWeight={800} fill="#FFF3C4" style={{fontFamily: FONT}}>CRUNCH</text>
      </g>
    </g>
  );
};

const TableProps: React.FC<{t: number}> = ({t}) => {
  const pieces = [
    {x: -232, y: -8, k: 'n'}, {x: -196, y: -16, k: 'n', c: '#FFE3E8'}, {x: 90, y: -6, k: 'l'},
    {x: -110, y: -6, k: 'l', c: '#C9D96B'}, {x: 225, y: -6, k: 'n', c: '#E6F4F1'},
  ];
  return (
    <g transform={`translate(${TABLE.x} 0)`}>
      <GeoTable />
      <g transform={`translate(0 ${TABLE_TOP})`}>
        <GeoSnacks />
        <ChipBagHero t={t} />
      </g>
      {pieces.map((p, i) => {
        const d = Math.max(0, t - T.drops - i * 0.05);
        if (d > 0.6) return null; // they've blown toward the camera (foreground swirl takes over)
        const dy = -d * 300 - 200 * d * d;
        const dx = Math.sin(d * 9 + i) * 40 + d * (i % 2 ? 90 : -70);
        return (
          <g key={i} transform={`translate(${p.x + dx} ${TABLE_TOP + p.y + dy}) rotate(${d * 300 * (i % 2 ? 1 : -1)}) scale(1 ${0.3 + 0.7 * Math.abs(Math.cos(d * 9 + i))})`}>
            {p.k === 'n' ? <GeoNapkin c={p.c} /> : <GeoLeaf c={p.c} />}
          </g>
        );
      })}
    </g>
  );
};

// napkins / leaves swirling past the lens (S8 onward): folds, 3-D tumble, motion blur
const PaperNapkin: React.FC<{c: string; flip: number}> = ({c, flip}) => (
  <g>
    <path d="M -34 -30 L 34 -30 L 34 30 L -34 30 Z" fill={c} />
    <path d="M -34 -30 L 34 30 L -34 30 Z" fill={mix(c, '#24205A', 0.1 + 0.12 * (1 - flip))} />
    <path d="M 0 -30 L 0 30 M -34 0 L 34 0" stroke={mix(c, '#24205A', 0.18)} strokeWidth={1.4} />
    <path d="M -34 -30 L 34 -30 L 34 -22 L -34 -22 Z" fill="#FFFFFF" opacity={0.35 * flip} />
  </g>
);
const Swirl: React.FC<{t: number; cam: Cam3}> = ({t, cam}) => {
  const d0 = t - T.drops - 0.2;
  if (d0 < 0) return null;
  const items = [
    {dist: 0.42, k: 'l', c: '#E89A2E', ph: 0, size: 1.1}, {dist: 0.7, k: 'n', c: '#FFF9EF', ph: 1.4, size: 1.3}, {dist: 0.5, k: 'l', c: '#C9D96B', ph: 2.3, size: 0.9},
    {dist: 0.36, k: 'l', c: '#D9732B', ph: 3.5, size: 1.2}, {dist: 0.75, k: 'n', c: '#FFE3E8', ph: 4.3, size: 1.1}, {dist: 0.6, k: 'l', c: '#E8B23A', ph: 5.2, size: 0.8},
  ];
  return (
    <>
      {items.map((it, i) => {
        const d = -cam.D * (1 - it.dist);
        const s = scaleAt(cam, d);
        const o = project(cam, 0, 0, d);
        const life = (d0 * 0.5 + it.ph / 6) % 1;
        const sx = -200 + (W + 400) * life;
        const sy = H * (i % 2 ? 0.14 + 0.08 * ((i * 0.37) % 1) : 0.68 + 0.14 * ((i * 0.37) % 1)) + Math.sin(life * 7 + it.ph) * 70;
        const x = cam.cx + (sx - W / 2) / s;
        const y = (sy - o.y) / s;
        const ang = life * 900 * (i % 2 ? 1 : -1) + it.ph * 40;
        const flip = Math.abs(Math.cos(life * 11 + i));
        const mb = 5 / s; // motion blur along the travel direction, in world units
        const fid = `swirl-mb-${i}`;
        return (
          <FgPlane key={i} d={d}>
            <defs>
              <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={`${mb * 3} ${mb * 0.6}`} />
              </filter>
            </defs>
            <g filter={`url(#${fid})`} transform={`translate(${x} ${y}) scale(${it.size * 90 / (s * 60) * 1.0})`}>
              <g transform={`rotate(${ang}) scale(1 ${0.25 + 0.75 * flip}) skewX(${Math.sin(life * 9 + i) * 18})`}>
                {it.k === 'n' ? <PaperNapkin c={it.c} flip={flip} /> : <GeoLeaf c={it.c} />}
              </g>
            </g>
          </FgPlane>
        );
      })}
    </>
  );
};

// S5 insert: the grate seen from above with sausages lying on the bars, blue flame glow, sparks
export const GrateTop: React.FC<{t: number}> = ({t}) => {
  const bars = Array.from({length: 11}).map((_, i) => -165 + i * 33);
  return (
    <g>
      <defs>
        <radialGradient id="cineBlueGlow">
          <stop offset="0" stopColor="#7FC4FF" stopOpacity={0.95} />
          <stop offset="0.5" stopColor="#3F7BE0" stopOpacity={0.45} />
          <stop offset="1" stopColor="#1F2A5A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d="M -180 6 L 180 6 L 156 -62 L -156 -62 Z" fill="#1F2440" />
      <ellipse cx={0} cy={-26} rx={190} ry={50} fill="url(#cineBlueGlow)" opacity={0.9 + 0.1 * Math.sin(t * 20)} style={{mixBlendMode: 'screen'}} />
      {[-120, -70, -20, 30, 80, 130].map((x, i) => (
        <path key={x} d={`M ${x - 10} 2 Q ${x} ${-24 - 10 * Math.sin(t * 23 + i)} ${x + 10} 2 Z`} fill={i % 2 ? '#5AA8FF' : '#9AD2FF'} opacity={0.85} />
      ))}
      {bars.map((x) => {
        const xb = x * (156 / 180);
        return (
          <g key={x}>
            <path d={`M ${x - 3} 6 L ${xb - 2.4} -62 L ${xb + 2.4} -62 L ${x + 3} 6 Z`} fill="#C9CED6" />
            <path d={`M ${x + 1} 6 L ${xb + 0.8} -62 L ${xb + 2.4} -62 L ${x + 3} 6 Z`} fill="#7E879C" />
          </g>
        );
      })}
      <path d="M -182 4 L 182 4 L 182 12 L -182 12 Z" fill="#AEB6C6" />
    </g>
  );
};
export const InsertSausages: React.FC<{t: number}> = ({t}) => (
  <g>
    {[
      {x: -95, y: -48, sc: 0.84}, {x: 20, y: -50, sc: 0.84}, {x: 120, y: -46, sc: 0.85},
      {x: -50, y: -16, sc: 1}, {x: 70, y: -14, sc: 1},
    ].map((p, i) => {
      const j = Math.sin(t * 11 + i * 2.1) * 0.8;
      return (
        <g key={i} transform={`translate(${p.x} ${p.y + j}) scale(${p.sc}) rotate(${(i % 2 ? 3 : -4) + j})`}>
          <ellipse cx={4} cy={14} rx={42} ry={6} fill="#120F2A" opacity={0.45} />
          <path d={rrectD(-44, -15, 88, 30, 15)} fill="#B9533A" />
          <path d={rrectD(-44, -15, 88, 30, 15)} fill="url(#cineSausage)" />
          {[-24, -6, 12, 30].map((g) => (
            <path key={g} d={`M ${g - 6} 12 L ${g + 4} -12`} stroke="#5E1F18" strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
          ))}
          <path d={rrectD(-34, -11, 56, 5, 2.5)} fill="#FFD7B0" opacity={0.55} />
        </g>
      );
    })}
  </g>
);
export const Sparks: React.FC<{t: number}> = ({t}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 14}).map((_, i) => {
      const k = (t * (0.9 + (i % 4) * 0.2) + i * 0.137) % 1;
      const x = -150 + ((i * 97) % 300) + Math.sin(k * 8 + i) * 16;
      const y = -40 - k * 190;
      const tail = 10 + 8 * (1 - k);
      return (
        <g key={i} opacity={(1 - k) * 0.95}>
          <path d={`M ${x} ${y} L ${x - 2} ${y + tail}`} stroke="#FFB45C" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={x} cy={y} r={2.4} fill="#FFF0C0" />
        </g>
      );
    })}
  </g>
);

const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; big?: boolean}> = ({t, at, until, label, word, y, big}) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div
        style={{
          transform: `translateY(-50%) scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -6 - 1.5}deg)`,
          opacity: Math.min(1, p * 2),
          background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`,
          border: `${big ? 10 : 7}px solid ${C.accent}`,
          borderRadius: big ? 34 : 24,
          padding: big ? '22px 44px 14px' : '10px 30px 4px',
          textAlign: 'center',
          boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`,
        }}
      >
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

export const Opening08: React.FC = () => {
  useFontsReady();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tc = twos(t);
  const shot = shotAt(t);
  const cam = camAt(shot.keys, t, easeIO);
  const sun: Sun = {...SUN_BASE, ...shot.sun};
  const wind = t >= T.drops && t < 16.6 ? 1 : 0;
  const nik = withFollow(nikPose, tc, wind);
  const vik = withFollow(vikPose, tc, wind * 0.6);
  const sway = 0.15 + (t > T.vanishes ? 0.8 * Math.exp(-(t - T.vanishes) * 1.2) : 0) + (t > T.drops ? 1.3 * Math.exp(-(t - T.drops) * 0.7) : 0);
  const shake = shot.id === 'S10' && t >= T.pop && t < T.pop + 2 / FPS ? 9 : 0;

  // balloon: 3 puffs → pinched → swings to Nik's side on its string (overshoot + settle)
  const br = 28 + PUFFS.reduce((a, p0, i) => a + [10, 10, 8][i] * pop(tc, p0, {damping: 8, stiffness: 300, mass: 0.5}), 0);
  const rel = t >= 0.6 ? pop(t, 0.6, {damping: 9, stiffness: 110, mass: 0.8}) : 0;
  const [mx, my] = nikMouth(BLOW_TURN);
  // knot pinned to the lips: same screen point, but the balloon lives at d = -150 (closer → rack focus)
  const pin = (x: number, y: number, d0: number, d1: number) => {
    const p = project(cam, x, y, d0);
    const s1 = scaleAt(cam, d1);
    return {x: cam.cx + (p.x - W / 2) / s1, y: (p.y - cam.hy) / s1 - cam.h};
  };
  const kA = pin(NIK.x + mx + 3, my + 2, NIK.d, -150);
  const kB = {x: 165 + Math.sin(t * 1.7) * 10, y: -420 + br * 1.1 + Math.sin(t * 2.3) * 12};
  const relC = Math.min(1.08, rel);
  const bal = {x: kA.x + (kB.x - kA.x) * relC, y: kA.y + (kB.y - kA.y) * relC, d: -150 + 170 * Math.min(1, rel), rot: 90 + (8 + Math.sin(t * 1.7) * 6 - 90) * relC};
  const knotInNik = (() => {
    const p = project(cam, bal.x, bal.y, bal.d);
    const s0 = scaleAt(cam, NIK.d);
    return {x: cam.cx + (p.x - W / 2) / s0, y: (p.y - cam.hy) / s0 - cam.h};
  })();
  const hand = handPos('nik', nik, 1);
  const showNikYard = shot.id !== 'S3' && shot.id !== 'S4' && shot.id !== 'S5';
  const showVik = ['S3', 'S4', 'S5', 'S6', 'S10'].includes(shot.id);
  const vikX = shot.id === 'S10' ? 330 : VIK.x;
  const vikD = shot.id === 'S10' ? 260 : VIK.d;

  return (
    <AbsoluteFill style={{background: '#2A2660'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'contrast(1.1) saturate(1.06)'}}>
        <FlatDefs />
        {balloonGrad}
        <ShapeRimCtx.Provider value={false}>
        <Stage cam={cam} sun={sun} t={t} id={shot.id}>
          <LightDefs />
          <Lens roll={cam.roll} extra={handheld(t, shot.hand ?? 1, shake)}>
            <BackyardFar t={t} sway={sway} rays={shot.id !== 'S5'} sunDisk={shot.id !== 'S5'} />
            <Plane d={TABLE.d} name="table" haze={0}>
              <Lit><TableProps t={t} /></Lit>
            </Plane>
            <Plane d={GRILL.d} name="grill" haze={0}>
              <g transform={`translate(${GRILL.x} 0)`}>
                <Lit><GeoGrill t={t} /></Lit>
                <g transform={`translate(0 ${GRATE_Y})`}>
                  {shot.id === 'S5' ? (
                    <>
                      <GrateTop t={t} />
                      <Lit><InsertSausages t={t} /></Lit>
                      <Sparks t={t} />
                      <GeoSmoke t={t} n={6} />
                    </>
                  ) : (
                    <>
                      <GeoSmoke t={t} n={5} />
                      <Lit><GeoSausages t={t} flip={{i: 1, k: ramp(t, 3.95, 4.5)}} /></Lit>
                    </>
                  )}
                </g>
              </g>
            </Plane>
            <Glow x={GRILL.x} y={GRATE_Y - 20} d={GRILL.d} r={320} color="#FF9A3C" o={0.42} />
            {showVik ? <Character who="vik" x={vikX} d={vikD} pose={vik} name="vik" holdR={<g transform="translate(0 10)"><GeoTongs /></g>} /> : null}
            {showNikYard ? (
              <>
                {t >= 0.6 && t < 4 ? (
                  <Plane d={NIK.d} name="string" haze={0}>
                    {/* string with follow-through: lags behind the balloon's swing */}
                    <path d={`M ${hand[0]} ${hand[1]} Q ${knotInNik.x - 30 - 26 * Math.sin(t * 2.1 - 0.6)} ${(knotInNik.y + hand[1]) / 2 + 10} ${knotInNik.x} ${knotInNik.y}`} stroke="#FFF1D8" strokeWidth={2.2} fill="none" />
                  </Plane>
                ) : null}
                {t < 4 && bal.d >= 0 ? (
                  <Plane d={bal.d} name="balloonB" haze={0}><g transform={`translate(${bal.x} ${bal.y}) rotate(${bal.rot})`}><g transform={`translate(0 ${-br * 1.1})`}><Lit><Balloon r={br} front={0} /></Lit></g></g></Plane>
                ) : null}
                <Character who="nik" x={NIK.x} d={NIK.d} pose={nik} name="nik" />
                {t < 4 && bal.d < 0 ? (
                  <Plane d={bal.d} name="balloonA" haze={0}><g transform={`translate(${bal.x} ${bal.y}) rotate(${bal.rot})`}><g transform={`translate(0 ${-br * 1.1})`}><Lit><Balloon r={br} front={0} /></Lit></g></g></Plane>
                ) : null}
              </>
            ) : null}
            {shot.id === 'S10'
              ? (() => {
                  const k = clamp01((t - T.pop) / 0.55);
                  const p = (x: number, dir: number, r: number, kk: number) => (
                    <g transform={`translate(${x} ${NIK_HC[1]})`}><PopBurst k={kk} dir={dir} r={r} /></g>
                  );
                  return (
                    <Plane d={-5} name="pops" haze={0}>
                      {p(-R_NIK * 1.1, -2.3, 75, k)}
                      {p(R_NIK * 1.1, -0.84, 75, k)}
                      {p(330 - 64, Math.PI, 50, clamp01(k - 0.08))}
                    </Plane>
                  );
                })()
              : null}
            <Dust n={shot.id === 'S7' || shot.id === 'S5' ? 26 : 40} />
            {/* foreground framing */}
            {shot.id === 'S1' || shot.id === 'S2' || shot.id === 'S8' || shot.id === 'S10' ? <FgGrass dist={230} side={shot.id === 'S2' ? 'L' : 'both'} /> : null}
            {shot.id === 'S6' || shot.id === 'S9' ? <FgGrass dist={330} side="both" frac={0.3} /> : null}
            {shot.id === 'S3' || shot.id === 'S4' || shot.id === 'S5' ? (
              <FgPlane d={-cam.D + 160}>
                <g transform={`translate(${cam.cx + (shot.id === 'S5' ? -40 : 40)} ${-cam.h + 60})`} opacity={0.6}>
                  <GeoSmoke t={t + 3} n={4} />
                </g>
              </FgPlane>
            ) : null}
            {shot.id === 'S7' ? (
              <FgPlane d={TABLE.d - 140}>
                <g transform={`translate(${TABLE.x} ${TABLE_TOP})`}>
                  <path d="M -600 -2 L 600 -2 L 600 30 L -600 30 Z" fill="#B5753F" />
                  <path d="M -600 -2 L 600 -2 L 600 4 L -600 4 Z" fill="#D59A5C" />
                  <g transform={`translate(${cam.cx - TABLE.x - (W / 2 - 40) / scaleAt(cam, TABLE.d - 140)} -2) scale(0.35)`}>
                    <path d="M -18 -62 L 18 -62 L 13 0 L -13 0 Z" fill="#E5533D" />
                    <path d={rrectD(-20, -66, 40, 8, 4)} fill="#FFF3DA" />
                  </g>
                </g>
              </FgPlane>
            ) : null}
            {shot.id === 'S8' || shot.id === 'S9' ? <Swirl t={t} cam={cam} /> : null}
          </Lens>
        </Stage>
        </ShapeRimCtx.Provider>
      </svg>
      <Grade script={{...SCRIPT_GOLDEN, ...shot.grade}} frame={frame} />
      <Card t={t} at={-0.25} until={2.0} word={'NO OXYGEN\nFOR 5 SECONDS?'} y={0.095} big />
      <Card t={t} at={T.barbecue} until={8.45} label="The bet" word="VIK'S BARBECUE" y={0.12} />
      <Card t={t} at={T.oxygen} until={10.6} label="Oxygen" word="= 21% OF AIR" y={0.1} />
      <Card t={t} at={T.jumping} until={16.6} label="Like jumping" word="2 KM UP A MOUNTAIN" y={0.1} />
      <Captions words={WORDS} />
      <Audio src={staticFile('pegdoll/audio08.wav')} />
    </AbsoluteFill>
  );
};

export const projectFor = project; // re-export for QA tools
