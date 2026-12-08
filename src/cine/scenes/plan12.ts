// Short #12 "Did Aliens Build the Pyramids?" — shot plan (pure: line timings, cuts, cameras, layout).
// Times come from the final eleven_v4 VO (Charlie, 46.46 s). Cuts sit in the acoustic gap before each line.
// S2 and S4 are split (S2a/S2b on the sentence boundary, S4a/S4b before "two small cars") so no shot in the
// first 15 s runs over 3 s (build check 8).
import CAPS from '../../captions/12-pyramid-aliens.json';
import {Cam3, CamKey, H, W, camAt, frameOn, project, scaleAt} from '../camera';
import {EASE, FPS} from '../motion';
import {Sun} from '../Stage';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS12 = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export const wAt = (w: string, nth = 0) => WORDS12.filter((x) => norm(x.word) === w)[nth];
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;

export const END12 = WORDS12[WORDS12.length - 1].end + 0.08;
export const HOLD = 0.12;
export const SECONDS12 = END12 + HOLD;
export const FRAMES12 = Math.round(SECONDS12 * FPS);
export const T_LAST = (FRAMES12 - 1) / FPS;

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.08};
const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// golden hour: low sun at frame right; key warm from the right, cool sky rim from the left
export const GIZA_SUN: Sun = {
  sx: 0.86 * W, sy: 0.5 * H, dir: [-0.8, 0.6], color: '#FFB45C', intensity: 1, fill: '#3A4F7A', sky: '#F6C08A',
  shadow: {kx: -0.85, ky: 0.26, o: 0.4},
};

// world layout (ground y = 0; 1 Vik ≈ 450 tall)
export const POS12 = {
  nik: {x: 0, d: 0},
  vik: {x: 600, d: 200},
  quarry: {x: -600, d: 2600}, // quarry face (mid layer)
  stack: {x: 900, d: 2200}, // stacked blocks by the quarry
  nile: {d: 5200},
  boat: {x: 1800, d: 5000},
  sledge: {x: 900, d: 420}, // S7–S10, S15: block on its sledge
  gus: {x: 200, d: 360},
  wall: {x: -1200, d: 900}, // tomb-wall fragment (S11)
  scale: {x: 1500, d: 500}, // S4 balance scale
};
export const DEPTH12 = {pyr: 9000, dunes: 6400, palms: 3600};

// ---------- S1 / S16: LOW 28 mm past Nik, looking up at the Great Pyramid ----------
// Nik bottom-left (head at y 62–80 %); the pyramid centre-right: x 62 %, apex y 34 %, base 70 % wide.
export const S1cam = L(frameOn({x: POS12.nik.x, y: -330, d: 0}, {sx: 0.19 * W, sy: 0.62 * H, scale: 2.05}, {mm: 28, h: 40, N: 4, focus: 900}));
const s1Py = scaleAt(S1cam, DEPTH12.pyr);
const s1Base = project(S1cam, 0, 0, DEPTH12.pyr).y; // ground line at the pyramids
// hero pyramid (world, at DEPTH12.pyr) solved from the S1 frame 0 targets
export const HERO = (() => {
  const hScreen = s1Base - 0.34 * H; // apex at 34 %
  const h = hScreen / s1Py;
  const b = (0.35 * W) / s1Py; // half base: 70 % of the width
  const x = S1cam.cx + (0.62 * W - W / 2) / s1Py;
  return {x, h, sx: b / h};
})();

// ---------- the rest ----------
const S2cam = L(frameOn({x: POS12.vik.x, y: -512, d: POS12.vik.d}, {sx: 0.58 * W, sy: 0.25 * H, scale: 3.5}, {mm: 35, h: 110, N: 2.8}));
const S2bcam = L(frameOn({x: POS12.vik.x + 40, y: -420, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.33 * H, scale: 3.0}, {mm: 35, h: 110, N: 2.8}));
const S3cam = L(frameOn({x: -200, y: -460, d: 300}, {sx: 0.5 * W, sy: 0.52 * H, scale: 2.6}, {mm: 50, h: 460, N: 2.2}));
const S4cam = L(frameOn({x: 900, y: -300, d: 450}, {sx: 0.5 * W, sy: 0.56 * H, scale: 0.78}, {mm: 35, h: 160, N: 4}));
const S5cam = L(frameOn({x: POS12.stack.x, y: -400, d: POS12.stack.d}, {sx: 0.5 * W, sy: 0.55 * H, scale: 0.5}, {mm: 24, h: 1800, N: 8}));
const S6cam = L(frameOn({x: POS12.vik.x, y: -452, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.4 * H, scale: 2.7}, {mm: 85, h: 260, N: 2}));
const S7cam = L(frameOn({x: POS12.sledge.x - 250, y: -330, d: POS12.sledge.d}, {sx: 0.5 * W, sy: 0.5 * H, scale: 1.05}, {mm: 35, h: 260, N: 3.2}));

// S8 / S10: 24 mm LOW side angle along the ropes. Sledge + block at the right; 4 rope rows recede in depth.
// Ropes run INTO depth (camera low at the side, looking along them): 4 ropes side by side, 10 haulers on each,
// front pullers nearest the lens, the sledge + block at the far end (3/4 view, front to the left).
export const HAUL = {
  sledgeX: 1150, sledgeD: 3250,
  rowX: (r: number) => -480 + r * 250, // rope r's x at its front
  dFront: (r: number) => 420 + r * 90,
  pitchD: 250, // depth between haulers on a rope
  slope: 0.28, // rope drifts right as it recedes (x per unit depth)
};
export const S8cam = L(frameOn({x: -110, y: -260, d: 1200}, {sx: 0.5 * W, sy: 0.6 * H, scale: 0.56}, {mm: 24, h: 560, N: 5.6, focus: 700}));
const S9cam = L(frameOn({x: HAUL.sledgeX - 470, y: -60, d: HAUL.sledgeD}, {sx: 0.52 * W, sy: 0.6 * H, scale: 1.2}, {mm: 50, h: 120, N: 2.4}));
const S11cam = L(frameOn({x: POS12.wall.x, y: -420, d: POS12.wall.d}, {sx: 0.5 * W, sy: 0.48 * H, scale: 0.78}, {mm: 50, h: 420, N: 2.8}));
const S12cam = L(frameOn({x: POS12.vik.x, y: -330, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.5 * H, scale: 2.4}, {mm: 35, h: 150, N: 2.8}));
const S13cam = L(frameOn({x: POS12.sledge.x - 150, y: -460, d: POS12.sledge.d}, {sx: 0.5 * W, sy: 0.55 * H, scale: 1.2}, {mm: 50, h: 600, N: 2.4}));
// S14: inside the relieving chamber (its own interior set; world = chamber floor)
export const S14cam = L(frameOn({x: 60, y: -420, d: 400}, {sx: 0.5 * W, sy: 0.5 * H, scale: 1.5}, {mm: 35, h: 300, N: 2.8, focus: 400}));
export const S15cam = L(frameOn({x: POS12.sledge.x - 200, y: -300, d: POS12.sledge.d}, {sx: 0.42 * W, sy: 0.55 * H, scale: 1.0}, {mm: 50, h: 220, N: 1.8, focus: POS12.sledge.d}));

// cut points (acoustic gap midpoints before each line)
export const CUTS = {
  S1: 0, S2a: 2.37, S2b: 3.6, S3: 5.6, S4a: 7.92, S4b: 9.75, S5: 11.44, S6: 13.8, S7: 16.08, S8: 18.84, S9: 22.67,
  S10: 24.8, S11: 27.29, S12: 30.24, S13: 32.32, S14: 36.59, S15: 40.15, S16: 44.03,
};

export type Shot12 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3; sfx?: {name: string; at: number; gain?: number}[];
};
const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);
const truck = (a: Cam3, dx: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, cx: a.cx + dx}]]);

export const SHOTS12: Shot12[] = [
  {id: 'S1', lines: '1', size: 'WS past Nik', lens: '28 mm', angle: 'LOW looking up', move: 'push-in 100→105 %', from: CUTS.S1, to: CUTS.S2a, cam: push(S1cam, 1.05, 0, CUTS.S2a)},
  {id: 'S2a', lines: '2a', size: 'MS knees-up', lens: '35 mm', angle: 'knee height', move: 'push-in 100→106 %', from: CUTS.S2a, to: CUTS.S2b, cam: push(S2cam, 1.06, CUTS.S2a, CUTS.S3)},
  {id: 'S2b', lines: '2b', size: 'MS (cut-in)', lens: '35 mm', angle: 'knee height', move: 'push-in (continues)', from: CUTS.S2b, to: CUTS.S3, cam: push(S2bcam, 1.04, CUTS.S2b, CUTS.S3)},
  {id: 'S3', lines: '3', size: 'MCU cap on block', lens: '50 mm', angle: 'block height', move: 'rack focus', from: CUTS.S3, to: CUTS.S4a, cam: (t) => ({...S3cam, focus: lerp(900, 300, EASE.inOut(clamp01((t - CUTS.S3 - 0.5) / 0.5)))})},
  {id: 'S4a', lines: '4a', size: 'WS', lens: '35 mm', angle: 'waist', move: 'truck right 0→2 %', from: CUTS.S4a, to: CUTS.S4b, cam: truck(S4cam, 28, CUTS.S4a, CUTS.S4b)},
  {id: 'S4b', lines: '4b', size: 'WS', lens: '35 mm', angle: 'waist', move: 'truck right 2→4 %', from: CUTS.S4b, to: CUTS.S5, cam: truck({...S4cam, cx: S4cam.cx + 28}, 27, CUTS.S4b, CUTS.S5)},
  {id: 'S5', lines: '5', size: 'EWS quarry', lens: '24 mm', angle: 'HIGH wide', move: 'slow push 100→104 %', from: CUTS.S5, to: CUTS.S6, cam: push(S5cam, 1.04, CUTS.S5, CUTS.S6)},
  {id: 'S6', lines: '6', size: 'MCU', lens: '85 mm', angle: 'LOW', move: 'push-in 100→106 %', from: CUTS.S6, to: CUTS.S7, cam: push(S6cam, 1.06, CUTS.S6, CUTS.S7)},
  {id: 'S7', lines: '7', size: 'MS', lens: '35 mm', angle: 'waist', move: 'slow push 100→103 %', from: CUTS.S7, to: CUTS.S8, cam: push(S7cam, 1.03, CUTS.S7, CUTS.S8)},
  {id: 'S8', lines: '8', size: 'WS along the ropes', lens: '24 mm', angle: 'LOW side', move: 'slow truck left', from: CUTS.S8, to: CUTS.S9, cam: truck(S8cam, -60, CUTS.S8, CUTS.S9)},
  {id: 'S9', lines: '9', size: 'CU sledge front', lens: '50 mm', angle: 'sand level', move: 'push-in 100→104 %', from: CUTS.S9, to: CUTS.S10, cam: push(S9cam, 1.04, CUTS.S9, CUTS.S10)},
  {id: 'S10', lines: '10', size: 'WS (= S8)', lens: '24 mm', angle: 'LOW side', move: 'faster truck left', from: CUTS.S10, to: CUTS.S11, cam: truck({...S8cam, cx: S8cam.cx - 60}, -160, CUTS.S10, CUTS.S11)},
  {id: 'S11', lines: '11', size: 'MS tomb wall', lens: '50 mm', angle: 'eye level', move: 'push-in 100→106 %', from: CUTS.S11, to: CUTS.S12, cam: push(S11cam, 1.06, CUTS.S11, CUTS.S12)},
  {id: 'S12', lines: '12', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'quick push 100→108 % on "aliens"', from: CUTS.S12, to: CUTS.S13, cam: keys([[CUTS.S12, S12cam], [T('aliens', 1) - 0.1, S12cam], [T('aliens', 1) + 0.25, {...S12cam, D: S12cam.D / 1.08}]])},
  {id: 'S13', lines: '13', size: 'MS logbook', lens: '50 mm', angle: 'HIGH over the block', move: 'push-in 100→103 %', from: CUTS.S13, to: CUTS.S14, cam: push(S13cam, 1.03, CUTS.S13, CUTS.S14)},
  {id: 'S14', lines: '14', size: 'MS chamber', lens: '35 mm', angle: 'eye level', move: 'slow pan 0→6 %', from: CUTS.S14, to: CUTS.S15, cam: truck(S14cam, 0.06 * W / scaleAt(S14cam, 400), CUTS.S14, CUTS.S15)},
  {id: 'S15', lines: '15', size: 'MS', lens: '50 mm', angle: 'waist', move: 'rack focus Gus → Vik', from: CUTS.S15, to: CUTS.S16, cam: (t) => S15cam},
  {id: 'S16', lines: '16', size: 'WS past Nik (= S1)', lens: '28 mm', angle: 'LOW looking up', move: 'push into S1', from: CUTS.S16, to: SECONDS12, cam: (t) => camAt([[CUTS.S16, {...S1cam, D: S1cam.D * 1.01}], [T_LAST, S1cam]], t, EASE.inOut)},
];
export const shot12At = (t: number) => SHOTS12.find((s) => t >= s.from && t < s.to) ?? SHOTS12[SHOTS12.length - 1];

// ---------- S1 hero action (screen space): the saucer beams a block onto the unfinished top ----------
export const SAUCER = {x: 0.6 * W, y: 0.185 * H, w: 0.3 * W};
export const S1_LAND = 1.5; // the block settles on the top step by 1.5 s
