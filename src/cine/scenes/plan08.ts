// v3 shot plan for Short #8's opening (pure: cameras, sun, cast placement, fast segments).
import {Cam3, CamKey, camAt, frameOn} from '../camera';
import {EASE, FPS} from '../motion';
import {Sun} from '../Stage';
import {BT, M_PX, SUMMIT, TOWER_T0, altitude} from './beats08';

export const V3_SECONDS = 18.6;
export const V3_FRAMES = Math.round(V3_SECONDS * FPS);
export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.12};
const L = <T extends object>(c: T) => ({...c, ...LOOK});

export const POS3 = {nik: {x: 0, d: 0}, nikYard: {x: -420, d: 300}, vik: {x: 700, d: 180}, grill: {x: 1000, d: 230}, table: {x: -640, d: 420}, gaugePost: {x: 600, d: 1100}};

export const SUN_BASE: Sun = {
  sx: 150, sy: 560, dir: [0.72, 0.69], color: '#FFB45C', intensity: 1, fill: '#3B4C8C', sky: '#FFD39A',
  shadow: {kx: 0.85, ky: 0.28, o: 0.42},
};

// 2-D camera for the mountain/ruler set (every element on one plane): world point (cx, cy) sits at
// screen (540, 960) with scale s.
export type MCam = {cx: number; cy: number; s: number};

export type Shot3 = {
  id: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number;
  set: 'yard' | 'mtn';
  cam?: (t: number) => Cam3; // yard
  mcam?: (t: number) => MCam; // mountain
  sun?: Partial<Sun>;
  cache?: boolean;
};

const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);

// S1: ECU on the balloon at Nik's lips → rack focus → dolly back to MCU
const S1a = L(frameOn({x: 55, y: -225, d: 0}, {sx: 540, sy: 900, scale: 4.4}, {mm: 85, h: 330, N: 2, focus: -150}));
const S1b = L(frameOn({x: 0, y: -250, d: 0}, {sx: 470, sy: 860, scale: 3.6}, {mm: 85, h: 360, N: 2.2, focus: 0}));
// S6: crane down from the string lights onto the table with the five balloons
const S6a = L(frameOn({x: -560, y: -1000, d: 1100}, {sx: 540, sy: 620, scale: 0.75}, {mm: 35, h: 1150, N: 5.6, focus: 420}));
const S6b = L(frameOn({x: -600, y: -470, d: 420}, {sx: 540, sy: 920, scale: 1.22}, {mm: 35, h: 520, N: 5.6, focus: 420}));

// Mountain whip: the camera keeps the growing Vik tower a constant height on screen (scale ∝ 1/altitude),
// so the zoom-out is one smooth exponential move; then a gentle push on the whole mountain.
const TOWER_SCREEN_TOP = 520;
const towerCam = (t: number): MCam => {
  const A = altitude(t);
  const pre = Math.min(1, Math.max(0, (t - 13.6) / (TOWER_T0 - 13.6)));
  const s0 = 1.5 + 0.1 * EASE.inOut(pre);
  const s = s0 * (1.85 / A);
  const after = Math.max(0, t - 14.62);
  const sPush = s * (1 + 0.035 * after);
  const top = -A * M_PX;
  return {cx: 240 / sPush, cy: top + (960 - TOWER_SCREEN_TOP) / sPush, s: sPush};
};
// summit MS (S10) and CU (S11)
const summitCam = (from: MCam, to: MCam, t0: number, t1: number) => (t: number): MCam => {
  const k = EASE.inOut(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  return {cx: from.cx + (to.cx - from.cx) * k, cy: from.cy + (to.cy - from.cy) * k, s: Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * k)};
};
const NIK_SUMMIT_EYES = SUMMIT.y - 250;

export const SHOTS3: Shot3[] = [
  {id: 'S1', size: 'ECU → MCU', lens: '85 mm', angle: 'slight high', move: 'rack focus balloon→Nik, dolly back', from: 0, to: 2.0, set: 'yard', cache: true,
    cam: keys([[0, S1a], [0.12, S1a], [0.45, {...S1a, focus: 0}], [1.95, S1b], [2.0, {...S1b, D: S1b.D * 1.004}]]), sun: {sx: 210, sy: 300}},
  {id: 'S2', size: 'CU', lens: '50 mm', angle: 'slight high', move: 'slow push-in', from: 2.0, to: 3.9, set: 'yard', cache: true,
    cam: keys([[2.0, L(frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 640, scale: 5.6}, {mm: 50, h: 320, N: 2.4}))], [3.9, L(frameOn({x: 0, y: -250, d: 0}, {sx: 540, sy: 640, scale: 5.95}, {mm: 50, h: 320, N: 2.4}))]]), sun: {sx: 150, sy: 190}},
  {id: 'S3', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'slow push', from: 3.9, to: 4.9, set: 'yard', cache: true,
    cam: keys([[3.9, L(frameOn({x: 700, y: -456, d: 180}, {sx: 380, sy: 640, scale: 2.9}, {mm: 35, h: 170, N: 2.8}))], [4.9, L(frameOn({x: 700, y: -456, d: 180}, {sx: 400, sy: 640, scale: 3.05}, {mm: 35, h: 170, N: 2.8}))]]), sun: {sx: 200, sy: 330}},
  {id: 'S4', size: 'CU', lens: '50 mm', angle: 'LOW', move: 'push-in', from: 4.9, to: 6.3, set: 'yard', cache: true,
    cam: keys([[4.9, L(frameOn({x: 700, y: -456, d: 180}, {sx: 520, sy: 640, scale: 4.6}, {mm: 50, h: 300, N: 2}))], [6.3, L(frameOn({x: 700, y: -456, d: 180}, {sx: 540, sy: 660, scale: 4.95}, {mm: 50, h: 300, N: 2}))]]), sun: {sx: 140, sy: 240}},
  {id: 'S5', size: 'INSERT', lens: '85 mm', angle: 'high', move: 'slow truck along the grill', from: 6.3, to: 8.45, set: 'yard', cache: true,
    cam: keys([[6.3, L(frameOn({x: 960, y: -268, d: 230}, {sx: 540, sy: 980, scale: 7.4}, {mm: 85, h: 470, N: 2.2}))], [8.45, L(frameOn({x: 1040, y: -268, d: 230}, {sx: 540, sy: 980, scale: 7.8}, {mm: 85, h: 470, N: 2.2}))]]), sun: {sx: -200, sy: 200, intensity: 0.9}},
  {id: 'S6', size: 'WS', lens: '35 mm', angle: 'eye level', move: 'crane down from the string lights to the balloons', from: 8.45, to: 10.6, set: 'yard', cache: true,
    cam: keys([[8.45, S6a], [10.45, S6b], [10.6, {...S6b, D: S6b.D * 0.996}]]), sun: {sx: 170, sy: 700}},
  {id: 'S7', size: 'MCU', lens: '85 mm', angle: 'eye level', move: 'slow push-in', from: 10.6, to: 12.0, set: 'yard', cache: true,
    cam: keys([[10.6, L(frameOn({x: -640, y: -700, d: 420}, {sx: 540, sy: 820, scale: 2.55}, {mm: 85, h: 700, N: 2.2}))], [12.0, L(frameOn({x: -640, y: -700, d: 420}, {sx: 540, sy: 820, scale: 2.75}, {mm: 85, h: 700, N: 2.2}))]]), sun: {sx: 160, sy: 300}},
  {id: 'S8', size: 'CU (gauge)', lens: '85 mm', angle: 'eye level', move: 'slow push-in', from: 12.0, to: 13.6, set: 'yard', cache: true,
    cam: keys([[12.0, L(frameOn({x: 600, y: -640, d: 1100}, {sx: 540, sy: 860, scale: 2.9}, {mm: 85, h: 640, N: 2.4}))], [13.6, L(frameOn({x: 600, y: -640, d: 1100}, {sx: 540, sy: 860, scale: 3.1}, {mm: 85, h: 640, N: 2.4}))]]), sun: {sx: 150, sy: 250}},
  {id: 'S9', size: 'EWS (whip)', lens: '—', angle: 'rising', move: 'whip up the ruler with the Vik tower, zoom out to the mountain', from: 13.6, to: 15.3, set: 'mtn', mcam: towerCam, sun: {sx: 190, sy: 380}},
  {id: 'S10', size: 'MS', lens: '—', angle: 'eye level', move: 'push on the summit', from: 15.3, to: 16.6, set: 'mtn',
    mcam: summitCam({cx: SUMMIT.x - 120, cy: SUMMIT.y - 190, s: 1.65}, {cx: SUMMIT.x - 100, cy: SUMMIT.y - 180, s: 1.8}, 15.3, 16.6), sun: {sx: 180, sy: 380}},
  {id: 'S11', size: 'CU', lens: '—', angle: 'slight high', move: 'push-in, 2-frame shake on "pop"', from: 16.6, to: V3_SECONDS, set: 'mtn',
    mcam: summitCam({cx: SUMMIT.x, cy: NIK_SUMMIT_EYES + (960 - 680) / 5.2, s: 5.2}, {cx: SUMMIT.x, cy: NIK_SUMMIT_EYES + (960 - 680) / 5.5, s: 5.5}, 16.6, V3_SECONDS), sun: {sx: 150, sy: 260}},
];
export const shot3At = (t: number) => SHOTS3.find((s) => t >= s.from && t < s.to) ?? SHOTS3[SHOTS3.length - 1];
export const CUTS3 = SHOTS3.slice(1).map((s) => Math.round(s.from * FPS));

// fast actions get multi-sample motion blur (180° shutter); everything else renders once
export const FAST3: [number, number][] = [
  [0.58, 0.86], [3.72, 3.95], [4.08, 4.45], [6.2, 6.45], [BT.vanishes - 0.02, BT.vanishes + 0.2], [BT.drops - 0.22, BT.drops + 0.12],
  [TOWER_T0, 14.62], [BT.blink - 0.02, BT.blink + 0.08], [BT.ear - 0.08, BT.ear + 0.08], [BT.pop - 0.02, BT.pop + 0.08],
];
export const isFast = (t: number) => FAST3.some(([a, b]) => t >= a && t < b);
// scripted pops (frames the motion QA should not flag)
export const SCRIPTED3 = [BT.vanishes, BT.blink, BT.blink + 1 / FPS, BT.pop, BT.pop + 1 / FPS].map((t) => Math.round(t * FPS));
