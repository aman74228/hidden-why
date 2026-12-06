// Short #11 "What If the Moon Fell?" — shot plan (pure: line timings, cameras, moonlight, cast placement).
// Times come from the final eleven_v4 VO (Charlie): block 07 take 1, blocks 03/04 take 3, 51.46 s.
import CAPS from '../../captions/11-moon-fell.json';
import {Cam3, CamKey, camAt, frameOn} from '../camera';
import {EASE, FPS} from '../motion';
import {Sun} from '../Stage';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS11 = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export const wAt = (w: string, nth = 0) => WORDS11.filter((x) => norm(x.word) === w)[nth];

// cut points: middle of the gap before each script line (1-based)
const CUT = [0, 2.13, 5.06, 7.25, 10.77, 12.76, 16.61, 19.78, 23.02, 26.12, 29.95, 32.29, 36.71, 39.67, 43.8, 46.3, 49.0];
export const LINE = (n: number) => CUT[n - 1];
export const END11 = WORDS11[WORDS11.length - 1].end + 0.08;
export const HOLD = 0.5;
export const SECONDS11 = END11 + HOLD;
export const FRAMES11 = Math.round(SECONDS11 * FPS);

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.1};
const L = (c: Cam3): Cam3 => ({...c, ...LOOK});

// world layout (yard, same coordinates as the v3 backyard)
export const POS11 = {
  nik: {x: 0, d: 0},
  vik: {x: 700, d: 180},
  grill: {x: 1000, d: 230},
  table: {x: -640, d: 420},
  scope: {x: -300, d: 420}, // telescope beside the picnic table
  gus: {x: -330, d: 300}, // S8–S10: Gus at the table under the string lights
  gusTable: {x: -470, d: 420}, // S15: Gus at the table, setting the toy Saturn down
  saturn: {x: -690, d: 420},
};

// Moonlight = the rig's "sun": a cool rim from above; the warm key comes from the string lights.
export const MOON_LIGHT: Sun = {
  sx: 700, sy: 420, dir: [0.42, 0.9], color: '#CFE0FF', intensity: 0.85, fill: '#141A48', sky: '#2F5684',
  shadow: {kx: 0.35, ky: 0.16, o: 0.3},
};

export type Shot11 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3;
  moon?: (t: number) => {x: number; y: number; r: number; stretch?: number; crack?: number} | null; // screen space
  ring?: (t: number) => number; // sky ring formation 0..1
};

const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);

// S1: LOW wide past Nik (frame edge) up at the sky; the Moon slides down over the fence and grows.
const S1cam = L(frameOn({x: 0, y: -250, d: 0}, {sx: 250, sy: 1400, scale: 2.5}, {mm: 28, h: 70, N: 4, focus: 600}));
const moonS1 = (t: number, t0: number) => {
  // ~48% of frame width, sitting on the mountain ridge behind the string lights; slides down + grows ~10% in 2 s
  const k = EASE.inOut(Math.min(1, Math.max(0, (t - t0) / 2.0)));
  return {x: 600 - 20 * k, y: 950 + 70 * k, r: 250 + 25 * k};
};

// S9: CU on Gus's hands and the sand ball, 85 mm, shallow focus.
const S9cam = L(frameOn({x: POS11.gus.x - 10, y: -170, d: POS11.gus.d}, {sx: 540, sy: 980, scale: 3.3}, {mm: 85, h: 260, N: 2.2}));

// S15: hero wide, LOW behind the table: the ring arcs across the sky; toy Saturn + telescope on the table.
const S15cam = L(frameOn({x: -470, y: -220, d: 420}, {sx: 540, sy: 1330, scale: 1.75}, {mm: 28, h: 90, N: 5.6}));

export const SHOTS11: Shot11[] = [
  {id: 'S1', lines: '1', size: 'WS (Nik at frame edge)', lens: '28 mm', angle: 'LOW', move: 'slow push-in', from: LINE(1), to: LINE(2),
    cam: push(S1cam, 1.05, LINE(1), LINE(2)), moon: (t) => moonS1(t, 0)},
  {id: 'S9', lines: '9', size: 'CU (hands + ball)', lens: '85 mm', angle: 'eye level', move: 'slow push-in', from: LINE(9), to: LINE(10),
    cam: push(S9cam, 1.05, LINE(9), LINE(10))},
  {id: 'S15', lines: '15', size: 'HERO WS', lens: '28 mm', angle: 'LOW', move: 'slow crane up', from: LINE(15), to: LINE(16),
    cam: keys([[LINE(15), S15cam], [LINE(16), {...S15cam, hy: S15cam.hy + 60, D: S15cam.D / 1.03}]]), ring: () => 1},
];
export const shot11At = (t: number) => SHOTS11.find((s) => t >= s.from && t < s.to) ?? SHOTS11[SHOTS11.length - 1];
