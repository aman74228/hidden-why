// Nik's acting for Short #8 (v3 rig): continuous joint channels, overlap, springs,
// frame-accurate mouths/blinks. Pure (no React) so QA tools can sample it.
import WORDS_RAW from '../../pegdoll/words08.json';
import {lipSync} from '../../flatgeo/lipsync';
import {Arm, Mouth, Pose, SPEC, armAngles, headCenter} from '../../flatgeo/Rig';
import {EASE, FPS, Key, blinkLid, channel, holdShapes, idle, lag} from '../motion';
import {BT, NIK_POP} from './beats08';

type W = {word: string; start: number; end: number; line?: number};
const WORDS = WORDS_RAW as W[];
const NIK_WORDS = WORDS.filter((x) => x.line === 1);
const at = (s: string) => NIK_WORDS.find((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === s)!;
export const NT = {world: at('world').start, oxygen: at('oxygen').start, five: at('five').start, seconds: at('seconds').start};

const R = SPEC.nik.headR;
const HC = headCenter('nik');
export const BLOW_TURN = 0.6;
const mouthPos = (turn: number): [number, number] => [R * Math.sin(turn) * 0.92, HC[1] + SPEC.nik.mouthY * R];
const [MX, MY] = mouthPos(BLOW_TURN);
const A = (turn: number, side: -1 | 1, a: Arm) => armAngles('nik', turn, side, a);
const HOLD_R = A(BLOW_TURN, 1, {target: [MX + 12, MY + 28], elbowDown: true});
const HOLD_L = A(BLOW_TURN, -1, {target: [MX - 4, MY + 40], elbowDown: true});
const EAR_L = A(0, -1, {target: [HC[0] - R * 1.08, HC[1] + R * 0.32]});
const EAR_R = A(0, 1, {target: [HC[0] + R * 1.08, HC[1] + R * 0.32]});

const K = (t: number, v: Record<string, number>, ease = EASE.aos, dur = 0.3): Key => ({t, v, ease, dur});

export const NIK_KEYS: Key[] = [
  K(0, {
    'root.turn': BLOW_TURN, 'head.turn': BLOW_TURN, 'root.lean': 0, 'root.squash': 1, 'spine.bend': 1, 'head.tilt': 3, 'head.nod': 0,
    'armR.sh': HOLD_R.sh, 'armR.el': HOLD_R.el, 'armL.sh': HOLD_L.sh, 'armL.el': HOLD_L.el,
    'face.browLl': 0.1, 'face.browLt': 8, 'face.browRl': 0.06, 'face.browRt': 4, 'face.shrug': 0,
  }),
  // pinches the balloon off and lets it go: hands drop (arms lag the head)
  K(0.56, {'armR.sh': 16, 'armR.el': 14, 'armL.sh': 10, 'armL.el': 8}, EASE.aos, 0.34),
  // turns to camera: head leads, body follows; a curious tilt
  K(0.6, {'head.turn': 0, 'head.tilt': -10}, EASE.aos, 0.32),
  K(0.62, {'root.turn': 0, 'spine.bend': -1}, EASE.aosSoft, 0.4),
  K(0.66, {'face.browLl': 0.17, 'face.browLt': 9, 'face.browRl': 0.05, 'face.browRt': 2}, EASE.snap, 0.2),
  // little nods on the stressed words
  K(NT.world - 0.05, {'head.nod': 3}, EASE.aosSoft, 0.16), K(NT.world + 0.14, {'head.nod': 0}, EASE.inOut, 0.24),
  K(NT.oxygen - 0.05, {'head.nod': 3, 'head.tilt': -6}, EASE.aosSoft, 0.18), K(NT.oxygen + 0.16, {'head.nod': 0}, EASE.inOut, 0.24),
  // "five": the free hand comes up open (anticipation dip built into the curve)
  K(NT.five - 0.14, {'armL.sh': 72, 'armL.el': 74}, EASE.aos, 0.34),
  // "seconds?": brows up, head tilts further, a small stretch
  K(NT.seconds - 0.06, {'head.tilt': -13, 'root.squash': 1.025, 'face.browRl': 0.12}, EASE.aosSoft, 0.22),
  K(NT.seconds + 0.25, {'root.squash': 1}, EASE.inOut, 0.3),
  K(3.75, {'armL.sh': 10, 'armL.el': 8}, EASE.aos, 0.4),
  // later, in the yard: looks up at the balloons
  K(8.0, {'root.turn': -0.3, 'head.turn': -0.45, 'head.tilt': -8, 'armL.sh': 12, 'armL.el': 10, 'face.browLl': 0.08, 'face.browRl': 0.1}, EASE.inOut, 0.4),
  // summit (pops in on "blink"): gripping his ears, hunched
  K(NIK_POP - 0.4, {'root.turn': 0, 'head.turn': 0, 'head.tilt': 3, 'armL.sh': EAR_L.sh, 'armL.el': EAR_L.el, 'armR.sh': EAR_R.sh, 'armR.el': EAR_R.el, 'face.shrug': 6, 'face.browLt': -16, 'face.browRt': -16, 'face.browLl': -0.03, 'face.browRl': -0.03}, EASE.inOut, 0.1),
  // "ear": squeeze tighter (shoulders up), then "pop"
  K(BT.ear - 0.06, {'face.shrug': 14, 'head.nod': 3, 'root.squash': 0.97}, EASE.aosSoft, 0.2),
  K(BT.pop - 0.05, {'root.squash': 0.94, 'head.nod': 6}, EASE.snap, 0.12),
  K(BT.pop + 0.12, {'root.squash': 1, 'head.nod': 2}, EASE.aosSoft, 0.4),
];

const ch = (n: string, t: number) => channel(NIK_KEYS, n, t);
const headDrive = (t: number) => ch('head.tilt', t) + ch('head.turn', t) * 35 + ch('root.lean', t) + ch('head.nod', t) * 0.6;
const bodyDrive = (t: number) => ch('root.lean', t) + ch('spine.bend', t) + ch('root.turn', t) * 25;

export const BLINKS_NIK = [1.35, 3.45, 9.4, 10.9];

const mouthPick = (frame: number): Mouth => {
  const t = frame / FPS;
  if (t < 0.6) return 'puffed';
  const talk = lipSync(t, NIK_WORDS);
  if (talk) return talk;
  if (t >= NIK_POP) return 'grimace';
  if (t >= 8) return 'O';
  return 'rest';
};

export const nikPoseV3 = (t: number, frame: number): Pose => {
  const id = idle(t, 0.4);
  const tw = (frame - (frame % 2)) / FPS; // drawing swaps on twos
  const m = holdShapes(mouthPick, frame, t < 4 ? 0 : t < NIK_POP ? Math.round(8 * FPS) : Math.round(NIK_POP * FPS), 2);
  // balloon puffs: cheeks fill and empty smoothly every 0.2 s while blowing
  const blowing = t < 0.6;
  const puff = blowing ? 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 0.2) : Math.max(0, 1 - (t - 0.6) / 0.12) * 0.5;
  const onSummit = t >= NIK_POP;
  const wind = onSummit ? 1 : 0;
  return {
    turn: ch('root.turn', t),
    headTurn: ch('head.turn', t),
    lean: ch('root.lean', t) + id.sway * 0.6,
    spine: ch('spine.bend', t),
    squash: ch('root.squash', t) * (1 + id.bob + (blowing ? 0.025 * puff : 0)),
    headTilt: ch('head.tilt', t),
    headNod: ch('head.nod', t),
    shrug: ch('face.shrug', t),
    breathe: id.breathe,
    puff,
    eyes: onSummit ? 'squeeze' : tw >= 8 ? 'wide' : 'open',
    lid: onSummit ? 0 : blinkLid(frame, BLINKS_NIK),
    browL: {lift: ch('face.browLl', t), tilt: ch('face.browLt', t)},
    browR: {lift: ch('face.browRl', t), tilt: ch('face.browRt', t)},
    look: blowing ? [0.6, 0.1] : tw >= 8 ? [-0.5, -0.6] : [0.12 * Math.sin(Math.floor(tw * 1.3) * 2.3), -0.05],
    mouth: m.cur,
    mouthFrom: m.age === 0 ? m.prev : undefined,
    mouthBlend: m.age === 0 ? 0.5 : 1,
    armR: {sh: ch('armR.sh', t), el: ch('armR.el', t), hand: onSummit ? 'open' : blowing ? 'fist' : 'fist'},
    armL: {sh: ch('armL.sh', t), el: ch('armL.el', t), hand: onSummit ? 'open' : tw >= NT.five - 0.05 && tw < 3.9 ? 'open' : 'fist', wr: -12},
    // springs: hair cowlick / kurta hem lag the head and body; on the summit the wind keeps them streaming
    hairSway: -lag(headDrive, t, {k: 110, c: 8}) * 1.6 + wind * (14 + 5 * Math.sin(t * 13)),
    coatSway: -lag(bodyDrive, t, {k: 80, c: 7}) * 1.3 + wind * (5 + 2 * Math.sin(t * 11)),
  };
};
