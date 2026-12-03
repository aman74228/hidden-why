// Vik's acting for Short #8 (v3 rig): key poses on joint channels with anticipation/overshoot,
// overlapping action, spring secondaries, and frame-accurate drawing swaps. Pure (no React),
// so QA tools can sample it.
import WORDS_RAW from '../../pegdoll/words08.json';
import {lipSync} from '../../flatgeo/lipsync';
import {Arm, Mouth, Pose, SPEC, armAngles, armGeom, headCenter} from '../../flatgeo/Rig';
import {EASE, FPS, Key, blinkLid, channel, holdShapes, idle, lag} from '../motion';

type W = {word: string; start: number; end: number; line?: number};
const WORDS = WORDS_RAW as W[];
const at = (w: string) => WORDS.find((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === w)!;
export const VT = {
  easy: at('easy').start, ill: at("i'll").start, hold: at('hold').start, breath: at('breath').start, breathEnd: at('breath').end,
};
const VIK_WORDS = WORDS.filter((x) => x.line === 2);

export const VIK = {x: 700, d: 180};
export const GRILL = {x: 1000, d: 230};
const HC = headCenter('vik');

// --- arm poses as joint angles (IK targets converted once, so everything blends as angles) ---
const A = (turn: number, side: -1 | 1, a: Arm) => armAngles('vik', turn, side, a);
const FLIP_REST = A(0.95, 1, {target: [GRILL.x - VIK.x - 70, -310]});
const FLIP_DOWN = A(0.95, 1, {target: [GRILL.x - VIK.x - 60, -280]});
const FLIP_UP = A(0.95, 1, {target: [GRILL.x - VIK.x - 90, -395]});
const TONGS_UP = {sh: 25, el: 78};
const pinchArm = (): Arm => {
  const nose: [number, number] = [HC[0], HC[1] + SPEC.vik.headR * 0.1];
  const reach = SPEC.vik.handR * 3.12;
  let target: [number, number] = [nose[0] - 12, nose[1] + reach];
  for (let i = 0; i < 4; i++) {
    const g = armGeom('vik', 0, -1, {target, elbowDown: true});
    target = [nose[0] - g.d2[0] * reach, nose[1] - g.d2[1] * reach];
  }
  return {target, elbowDown: true};
};
const PINCH = A(0, -1, pinchArm());

const K = (t: number, v: Record<string, number>, ease = EASE.aos, dur = 0.3): Key => ({t, v, ease, dur});

export const VIK_KEYS: Key[] = [
  // at the grill: turned to it, leaning in, flipping sausages
  K(0, {
    'root.turn': 0.95, 'root.lean': 2, 'root.squash': 1, 'spine.bend': 4, 'head.turn': 0.95, 'head.tilt': 0, 'head.nod': 0,
    'armR.sh': FLIP_REST.sh, 'armR.el': FLIP_REST.el, 'armL.sh': 10, 'armL.el': 14,
    'face.browRl': 0, 'face.browRt': 0, 'face.browLl': 0, 'face.browLt': 0, 'face.lidL': 0.5, 'face.lidR': 0.5, 'face.puff': 0, 'face.breathe': 0, 'face.shrug': 0,
  }),
  K(3.5, {'armR.sh': FLIP_DOWN.sh, 'armR.el': FLIP_DOWN.el, 'head.nod': 2}, EASE.out, 0.2), // wind-up
  K(3.72, {'armR.sh': FLIP_UP.sh, 'armR.el': FLIP_UP.el, 'head.nod': -2}, EASE.snap, 0.18), // flick
  K(3.95, {'armR.sh': FLIP_REST.sh, 'armR.el': FLIP_REST.el, 'head.nod': 0}, EASE.out, 0.3), // settle
  // the turn to camera: head leads (aos gives the counter-turn anticipation), body 2 f later, arms 3–4 f later
  K(4.06, {'head.turn': 0}, EASE.aos, 0.42),
  K(4.08, {'root.turn': 0, 'root.lean': -0.8, 'spine.bend': -1}, EASE.aosSoft, 0.5),
  K(4.14, {'armR.sh': TONGS_UP.sh, 'armR.el': TONGS_UP.el}, EASE.aos, 0.36),
  K(4.3, {'head.tilt': 6}, EASE.aosSoft, 0.36),
  // the smug brow, just before "Easy!"
  K(VT.easy - 0.08, {'face.browRl': 0.22, 'face.browRt': -4, 'face.browLl': -0.05, 'face.browLt': -13, 'face.lidL': 0.62, 'face.lidR': 0.36}, EASE.snap, 0.2),
  // "Easy!": stretch, then a flourish of the free hand
  K(VT.easy - 0.06, {'root.squash': 1.025}, EASE.aosSoft, 0.2),
  K(VT.easy + 0.16, {'root.squash': 1}, EASE.inOut, 0.36),
  K(VT.easy + 0.02, {'armL.sh': 58, 'armL.el': 42}, EASE.aos, 0.32),
  K(VT.ill + 0.1, {'armL.sh': 12, 'armL.el': 16}, EASE.aos, 0.4),
  // beats on the stressed words
  K(VT.hold - 0.06, {'head.nod': 3}, EASE.aosSoft, 0.16),
  K(VT.hold + 0.12, {'head.nod': 0}, EASE.inOut, 0.24),
  K(VT.breath - 0.06, {'head.nod': 3.5, 'head.tilt': 8}, EASE.aosSoft, 0.16),
  K(VT.breath + 0.12, {'head.nod': 0, 'head.tilt': 6}, EASE.inOut, 0.26),
  // the big inhale: dip (anticipation) → chest and head rise
  K(VT.breathEnd - 0.06, {'head.nod': 3, 'root.squash': 0.988, 'face.shrug': -3}, EASE.inOut, 0.18),
  // shoulders and chest rise first (anticipation for the puff)
  K(VT.breathEnd + 0.04, {'face.shrug': 18}, EASE.aosSoft, 0.55),
  K(VT.breathEnd + 0.1, {'head.nod': -7, 'head.tilt': -3, 'root.squash': 1.03, 'root.lean': -2.5, 'spine.bend': -2.5, 'face.breathe': 1, 'face.browRl': 0.16, 'face.browRt': 4, 'face.browLl': 0.12, 'face.browLt': 6, 'face.lidL': 0, 'face.lidR': 0}, EASE.aosSoft, 0.55),
  // cheeks puff, the hand comes up from below and pinches the nose
  K(VT.breathEnd + 0.4, {'face.puff': 1}, EASE.snap, 0.14),
  K(VT.breathEnd + 0.4, {'root.squash': 1.02}, EASE.inOut, 0.3),
  K(VT.breathEnd + 0.7, {'face.shrug': 8}, EASE.inOut, 0.5),
  K(VT.breathEnd + 0.42, {'head.nod': -3}, EASE.aosSoft, 0.3),
  K(VT.breathEnd + 0.38, {'armL.sh': PINCH.sh, 'armL.el': PINCH.el}, EASE.aos, 0.34),
  K(VT.breathEnd + 0.75, {'head.nod': 0, 'head.tilt': 2, 'root.lean': -1, 'spine.bend': -1}, EASE.inOut, 0.5),
];

const ch = (name: string, t: number) => channel(VIK_KEYS, name, t);
const headDrive = (t: number) => ch('head.tilt', t) + ch('head.turn', t) * 35 + ch('root.lean', t) + ch('head.nod', t) * 0.6;
const bodyDrive = (t: number) => ch('root.lean', t) + ch('spine.bend', t) + ch('root.turn', t) * 25;

export const BLINKS_VIK = [3.2, 4.78, 6.75];

// mouth with ≥2-frame holds and a 1-frame blend; MBP lands on the consonant's own frame
const mouthPick = (frame: number): Mouth => {
  const t = frame / FPS;
  const talk = lipSync(t, VIK_WORDS);
  if (talk) return talk;
  if (t < VT.breathEnd) return 'smirk';
  if (t < VT.breathEnd + 0.4) return 'O';
  return 'puffed';
};

export const vikPoseV3 = (t: number, frame: number): Pose => {
  const id = idle(t, 1.3);
  const twosFrame = frame - (frame % 2); // drawing swaps (eye/hand shapes) on twos
  const tw = twosFrame / FPS;
  const m = holdShapes(mouthPick, frame, Math.round(3 * FPS), 2);
  const holding = tw >= VT.breathEnd + 0.4;
  const trem = holding ? 0.8 * Math.sin(t * 2 * Math.PI * 3.1) : 0; // straining to hold it in (smooth)
  return {
    turn: ch('root.turn', t),
    headTurn: ch('head.turn', t),
    lean: ch('root.lean', t) + id.sway * 0.5,
    spine: ch('spine.bend', t),
    squash: ch('root.squash', t) * (1 + id.bob),
    headTilt: ch('head.tilt', t) + trem,
    headNod: ch('head.nod', t),
    breathe: Math.max(id.breathe * 0.6, ch('face.breathe', t)),
    shrug: ch('face.shrug', t),
    puff: ch('face.puff', t),
    eyes: tw >= VT.breathEnd ? 'wide' : 'half',
    lid: blinkLid(frame, BLINKS_VIK),
    lidL: tw >= VT.breathEnd ? undefined : ch('face.lidL', t),
    lidR: tw >= VT.breathEnd ? undefined : ch('face.lidR', t),
    browR: {lift: ch('face.browRl', t), tilt: ch('face.browRt', t)},
    browL: {lift: ch('face.browLl', t), tilt: ch('face.browLt', t)},
    look: tw >= VT.breathEnd + 0.5 ? [0.35 * Math.sin(Math.floor(tw * 1.4) * 2.1), 0] : [Math.max(0, ch('head.turn', t)) * 0.8 + 0.1, 0],
    mouth: m.cur,
    mouthFrom: m.age === 0 ? m.prev : undefined,
    mouthBlend: m.age === 0 ? 0.5 : 1,
    armR: {sh: ch('armR.sh', t), el: ch('armR.el', t), hand: 'fist'},
    armL: {sh: ch('armL.sh', t), el: ch('armL.el', t), hand: tw >= VT.breathEnd + 0.56 ? 'pinch' : tw >= VT.easy && tw < VT.ill + 0.3 ? 'open' : 'open'},
    hairSway: -lag(headDrive, t, {k: 120, c: 9}) * 1.6,
    coatSway: -lag(bodyDrive, t, {k: 90, c: 8}) * 1.2,
    tieSway: -lag(bodyDrive, t, {k: 45, c: 3.5}) * 2.2,
  };
};

// sausage flip (prop, on ones) with a spring wobble after landing
export const flipK = (t: number) => Math.min(1, Math.max(0, (t - 3.76) / 0.5));
export const sausageWobble = (t: number) => -lag((tt) => (tt > 4.26 ? 0 : 8), t, {k: 220, c: 7});

// speed metric for adaptive motion blur (deg/s of the fastest channel)
export const vikSpeed = (t: number) => {
  const dt = 1 / 60;
  const names = ['armR.sh', 'armR.el', 'armL.sh', 'armL.el', 'head.turn', 'root.turn'];
  let mx = 0;
  for (const n of names) {
    const s = Math.abs(ch(n, t + dt) - ch(n, t - dt)) / (2 * dt) * (n.endsWith('turn') ? 57 : 1);
    mx = Math.max(mx, s);
  }
  return mx;
};
