// Short #12 "Did Aliens Build the Pyramids?" — shot plan (pure: line timings, cuts, cameras, layout).
// Times come from the final eleven_v4 VO (Charlie, 46.46 s). Cuts sit in the acoustic gap before each line.
// S2 and S4 are split (S2a/S2b on the sentence boundary, S4a/S4b before "two small cars") so no shot in the
// first 15 s runs over 3 s (build check 8).
import CAPS from '../../captions/12-pyramid-aliens.json';
import {Cam3, CamKey, H, W, camAt, fpx, frameOn, project, scaleAt} from '../camera';
import {EASE, FPS} from '../motion';
import {Sun} from '../Stage';
import {headCenter} from '../../flatgeo/Rig';
import {BLOCK} from '../props12';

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
// depth at which a camera's scale is s, and the world x that lands at screen x sx at depth d
export const dAt = (c: Cam3, s: number) => fpx(c.mm) / s - c.D;
export const xAt = (c: Cam3, sx: number, d: number) => c.cx + (sx - W / 2) / scaleAt(c, d);
const VHC = headCenter('vik');

// ---------- S1 / S16: LOW 28 mm past Nik, looking up at the Great Pyramid ----------
// Nik bottom-left (head at y 62–80 %); Khufu centre-right: apex x 62 % / y 34 %, base >= 70 % wide.
// Horizon at 60 % so the real proportions (half-base / height 0.78) give a base ~80 % of the frame width.
const NHC = headCenter('nik');
const S1_SY = 0.7 * H, S1_SC = 2.05;
const S1_H = (S1_SY - 0.56 * H) / S1_SC - NHC[1];
export const S1cam = L(frameOn({x: POS12.nik.x + NHC[0], y: NHC[1], d: 0}, {sx: 0.3 * W, sy: S1_SY, scale: S1_SC}, {mm: 28, h: S1_H, N: 4, focus: 900}));
const s1Py = scaleAt(S1cam, DEPTH12.pyr);
const s1Base = project(S1cam, 0, 0, DEPTH12.pyr).y;
export const HERO = (() => {
  const h = (s1Base - 0.34 * H) / s1Py / 0.66; // the unfinished top (66 % of the height) at y 34 %
  const x = S1cam.cx + (0.62 * W - W / 2) / s1Py + 0.18 * 0.78 * h * 0.5; // the top at x 62 %
  return {x, h, sx: 0.78};
})();

// ---------- S2 / S6 / S12: Vik ----------
const S2cam = L(frameOn({x: POS12.vik.x, y: -512, d: POS12.vik.d}, {sx: 0.58 * W, sy: 0.3 * H, scale: 3.1}, {mm: 35, h: 110, N: 2.8}));
const S2bcam = L(frameOn({x: POS12.vik.x + 30, y: -430, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.42 * H, scale: 2.5}, {mm: 35, h: 110, N: 2.8}));
// S3: 50 mm MCU over the block top (a surface band across the lower half); Vik's face top-right, his hand
// slaps the UFO cap down at x 50 %, y 55 % (the top band, the cap and the hand are screen-space; Vik is in the world)
export const S3 = {vik: {x: 0, d: 300}, top: 0.5, cap: {x: 0.5 * W, y: 0.6 * H, w: 0.37 * W}};
const S3cam = L(frameOn({x: VHC[0], y: VHC[1], d: S3.vik.d}, {sx: 0.86 * W, sy: 0.12 * H, scale: 3.6}, {mm: 50, h: 650, N: 2.8, focus: S3.vik.d}));
// S4a: Vik (>= 35 % of the frame height, left half) shoves the block, which runs off frame right.
// S4b: the giant balance scale: one full-size block vs two small cars (each >= 12 % of the frame width)
export const S4 = {vik: {x: -300, d: 300}, block: {x: -300 + 150 + BLOCK.w / 2, d: 300}, scale: {x: 0, d: 1200, s: 2.0}};
const S4cam = L(frameOn({x: S4.vik.x, y: -256, d: S4.vik.d}, {sx: 0.24 * W, sy: 0.6 * H, scale: 1.45}, {mm: 35, h: 230, N: 4}));
const S4bcam = L(frameOn({x: S4.scale.x, y: -1000, d: S4.scale.d}, {sx: 0.5 * W, sy: 0.47 * H, scale: 0.37}, {mm: 35, h: 230, N: 6}));
// S5: HIGH wide over the quarry; blocks self-stack
export const S5 = {stack: {x: 0, d: 1600}};
const S5cam = L(frameOn({x: 0, y: -360, d: S5.stack.d}, {sx: 0.5 * W, sy: 0.6 * H, scale: 0.62}, {mm: 24, h: 1500, N: 8}));
const S6cam = L(frameOn({x: POS12.vik.x, y: -452, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.42 * H, scale: 2.7}, {mm: 85, h: 300, N: 2}));
// S7: Gus in the foreground (>= 35 % of the frame height) bears down on two levers; the block tips onto the
// sledge in the mid-ground (block ~55 % of the frame width, sledge under it)
const S7_GUS = {x: -330, d: 300};
const S7cam = L(frameOn({x: S7_GUS.x, y: -146, d: S7_GUS.d}, {sx: 0.19 * W, sy: 0.79 * H, scale: 2.4}, {mm: 35, h: 194, N: 3.2, focus: S7_GUS.d}));
const S7_SLD = dAt(S7cam, 0.77);
export const S7 = {gus: S7_GUS, sledge: {x: xAt(S7cam, 0.8 * W, S7_SLD), d: S7_SLD}};

// ---------- S8 / S10: the count angle. Sledge + block head-on at x 50 %, y 50–58 % (block ~18 % wide);
// 4 ropes fan out from its front toward the lens, 10 Viks on each, front pullers nearest the camera.
export const HAUL = {
  sledgeD: 2600, deckY: -150,
  attach: [-300, -110, 110, 300], // rope ends on the sledge front (world x)
  front: [-720, -420, 420, 720], // rope fronts near the lens (world x)
  dFront: 320,
  uMax: 0.64, // the 10th hauler's position along the rope (0 = front, 1 = sledge)
};
const S8_BLOCK_SC = (0.2 * W) / BLOCK.w;
export const S8cam = L(frameOn({x: 0, y: HAUL.deckY - BLOCK.h / 2, d: HAUL.sledgeD}, {sx: 0.5 * W, sy: 0.54 * H, scale: S8_BLOCK_SC}, {mm: 24, h: 1000, N: 5.6, focus: 1900}));
export const glideD = (pct: number) => (S8cam.D + HAUL.sledgeD) * (1 - 1 / (1 + pct)); // depth for a +pct scale change
// S9: Gus (left) pours from a jar in front of the runners; the sledge front at x 50 %, its block runs off frame
// right and stands < 1.7× Gus on screen
const S9_GUS = {x: -330, d: 300};
const S9cam = L(frameOn({x: S9_GUS.x, y: -146, d: S9_GUS.d}, {sx: 0.26 * W, sy: 0.72 * H, scale: 2.0}, {mm: 50, h: 160, N: 2.4, focus: S9_GUS.d}));
const S9_SLD = dAt(S9cam, 1.45);
export const SLEDGE_W = 900;
export const S9 = {gus: S9_GUS, sledge: {x: xAt(S9cam, 0.68 * W, S9_SLD) + SLEDGE_W / 2 + 40, d: S9_SLD}};
// S11: tomb-wall painting; Gus (right) points at the water pourer; the push-in ends on the pourer (>= 25 % of
// the frame width) with the plaque under it, whole, inside the frame
export const S11 = {wall: {x: 0, d: 600}, gus: {x: 300, d: 540}, pour: {x: 46, y: -330}, plaque: {y: -640, s: 1.0}};
const S11cam = L(frameOn({x: S11.pour.x, y: -380, d: S11.wall.d}, {sx: 0.5 * W, sy: 0.45 * H, scale: 0.9}, {mm: 50, h: 470, N: 2.8, focus: S11.wall.d}));
const S11end = L(frameOn({x: S11.pour.x + 40, y: -230, d: S11.wall.d}, {sx: 0.5 * W, sy: 0.47 * H, scale: 1.45}, {mm: 50, h: 470, N: 2.8, focus: S11.wall.d}));
const S12cam = L(frameOn({x: POS12.vik.x, y: -330, d: POS12.vik.d}, {sx: 0.5 * W, sy: 0.5 * H, scale: 2.3}, {mm: 35, h: 150, N: 2.8, focus: POS12.vik.d}));
// S13: papyrus logbook on a block (60 % wide at y 55 %); Gus behind; the Nile boat soft behind
export const S13 = {block: {x: 60, d: 420}, gus: {x: -430, d: 400}};
const S13cam = L(frameOn({x: S13.block.x - 200, y: -BLOCK.h, d: S13.block.d}, {sx: 0.5 * W, sy: 0.6 * H, scale: 0.85}, {mm: 50, h: 760, N: 2.4, focus: S13.block.d}));
// S14: inside the relieving chamber (its own interior set; world = chamber floor)
export const S14cam = L(frameOn({x: 60, y: -420, d: 400}, {sx: 0.5 * W, sy: 0.5 * H, scale: 1.5}, {mm: 35, h: 300, N: 2.8, focus: 400}));
// S15 payoff, 50 mm waist height: Gus foreground left (>= 40 % H) pours from the UFO cap in front of the runners;
// the real Vik foreground right (x ~77 %, >= 55 % H); the sledge + block mid-ground (front at x 55 %, block
// running off left behind Gus); the 20 clones far behind on the right, small and soft. Rack Gus → Vik on "wet".
const S15_VIK = {x: 0, d: 500};
export const S15cam = L(frameOn({x: S15_VIK.x, y: -256, d: S15_VIK.d}, {sx: 0.77 * W, sy: 0.6 * H, scale: 2.25}, {mm: 50, h: 200, N: 1.8}));
const S15_GD = dAt(S15cam, 2.75), S15_SD = dAt(S15cam, 1.2);
export const S15 = {
  vik: S15_VIK, gus: {x: xAt(S15cam, 0.27 * W, S15_GD), d: S15_GD},
  sledge: {x: xAt(S15cam, 0.57 * W, S15_SD) - SLEDGE_W / 2 - 40, d: S15_SD}, front: xAt(S15cam, 0.57 * W, S15_SD), team: {d: 2600},
};

// cut points (acoustic gap midpoints before each line; S4a lands on the block shove before 8 s)
export const CUTS = {
  S1: 0, S2a: 2.37, S2b: 3.52, S3: 5.44, S4a: 7.72, S4b: 9.45, S5: 11.15, S6: 13.5, S7: 15.79, S8: 18.54, S9: 22.38,
  S10: 24.5, S11: 26.99, S12: 29.95, S13: 32.02, S14: 36.3, S15: 39.86, S16: 43.72,
};

export type Shot12 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3; sfx?: {name: string; at: number; gain?: number}[];
};
const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);
const truck = (a: Cam3, dx: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, cx: a.cx + dx}]]);

export const SHOTS12: Shot12[] = [
  {id: 'S1', lines: '1', size: 'WS past Nik', lens: '28 mm', angle: 'LOW looking up', move: 'push-in 100→105 %', from: CUTS.S1, to: CUTS.S2a, cam: push(S1cam, 1.05, 0, CUTS.S2a), sfx: [{name: 'shimmer', at: 0}, {name: 'press-thump', at: 1.4, gain: -6}]},
  {id: 'S2a', lines: '2a', size: 'MS knees-up', lens: '35 mm', angle: 'knee height', move: 'push-in 100→106 %', from: CUTS.S2a, to: CUTS.S2b, cam: push(S2cam, 1.06, CUTS.S2a, CUTS.S3), sfx: [{name: 'pop-soft', at: T('obviously') + 0.1, gain: -4}]},
  {id: 'S2b', lines: '2b', size: 'MS (cut-in)', lens: '35 mm', angle: 'knee height', move: 'push-in (continues)', from: CUTS.S2b, to: CUTS.S3, cam: push(S2bcam, 1.04, CUTS.S2b, CUTS.S3)},
  {id: 'S3', lines: '3', size: 'MCU cap on block', lens: '50 mm', angle: 'block height', move: 'rack focus', from: CUTS.S3, to: CUTS.S4a, cam: push(S3cam, 1.03, CUTS.S3, CUTS.S4a), sfx: [{name: 'metal-ting', at: T('cap') + 0.04}]},
  {id: 'S4a', lines: '4a', size: 'WS', lens: '35 mm', angle: 'waist', move: 'truck right 0→2 %', from: CUTS.S4a, to: CUTS.S4b, cam: truck(S4cam, 0.02 * W / 1.45, CUTS.S4a, CUTS.S4b), sfx: [{name: 'footsteps-stone', at: CUTS.S4a + 0.1, gain: -6}]},
  {id: 'S4b', lines: '4b', size: 'WS', lens: '35 mm', angle: 'waist', move: 'slow push 100→104 %', from: CUTS.S4b, to: CUTS.S5, cam: push(S4bcam, 1.04, CUTS.S4b, CUTS.S5), sfx: [{name: 'gate-creak', at: CUTS.S4b + 0.2, gain: -6}]},
  {id: 'S5', lines: '5', size: 'EWS quarry', lens: '24 mm', angle: 'HIGH wide', move: 'slow push 100→104 %', from: CUTS.S5, to: CUTS.S6, cam: push(S5cam, 1.04, CUTS.S5, CUTS.S6), sfx: [{name: 'counter-tick', at: CUTS.S5 + 0.2}]},
  {id: 'S6', lines: '6', size: 'MCU', lens: '85 mm', angle: 'LOW', move: 'push-in 100→106 %', from: CUTS.S6, to: CUTS.S7, cam: push(S6cam, 1.06, CUTS.S6, CUTS.S7)},
  {id: 'S7', lines: '7', size: 'MS', lens: '35 mm', angle: 'waist', move: 'slow push 100→103 %', from: CUTS.S7, to: CUTS.S8, cam: push(S7cam, 1.03, CUTS.S7, CUTS.S8), sfx: [{name: 'gate-creak', at: CUTS.S7 + 0.5, gain: -4}, {name: 'press-thump', at: T('sledge') + 0.05}]},
  {id: 'S8', lines: '8', size: 'WS count angle', lens: '24 mm', angle: 'high-ish, down the ropes', move: 'slow truck left', from: CUTS.S8, to: CUTS.S9, cam: truck(S8cam, -0.02 * W / S8_BLOCK_SC, CUTS.S8, CUTS.S9), sfx: [{name: 'coin-scrape', at: CUTS.S8 + 0.3, gain: -6}]},
  {id: 'S9', lines: '9', size: 'CU sledge front', lens: '50 mm', angle: 'sand level', move: 'push-in 100→104 %', from: CUTS.S9, to: CUTS.S10, cam: push(S9cam, 1.04, CUTS.S9, CUTS.S10), sfx: [{name: 'water-splash', at: T('wets') + 0.1}]},
  {id: 'S10', lines: '10', size: 'WS (= S8)', lens: '24 mm', angle: 'high-ish, down the ropes', move: 'faster truck left', from: CUTS.S10, to: CUTS.S11, cam: truck(S8cam, -0.05 * W / S8_BLOCK_SC, CUTS.S10, CUTS.S11), sfx: [0, 1, 2, 3, 4].map((k) => ({name: 'pop-soft', at: CUTS.S10 + 0.25 + k * 0.28, gain: -4}))},
  {id: 'S11', lines: '11', size: 'MS tomb wall', lens: '50 mm', angle: 'eye level', move: 'push-in onto the water pourer', from: CUTS.S11, to: CUTS.S12, cam: keys([[CUTS.S11 + 0.2, S11cam], [CUTS.S12 - 0.15, S11end]])},
  {id: 'S12', lines: '12', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'quick push 100→108 % on "aliens"', from: CUTS.S12, to: CUTS.S13, cam: keys([[CUTS.S12, S12cam], [T('aliens', 1) - 0.1, S12cam], [T('aliens', 1) + 0.25, {...S12cam, D: S12cam.D / 1.08}]])},
  {id: 'S13', lines: '13', size: 'MS logbook', lens: '50 mm', angle: 'HIGH over the block', move: 'push-in 100→103 %', from: CUTS.S13, to: CUTS.S14, cam: push(S13cam, 1.03, CUTS.S13, CUTS.S14), sfx: [{name: 'paper-rustle', at: CUTS.S13 + 0.25, gain: -4}]},
  {id: 'S14', lines: '14', size: 'MS chamber', lens: '35 mm', angle: 'eye level', move: 'slow pan 0→6 %', from: CUTS.S14, to: CUTS.S15, cam: truck(S14cam, 0.06 * W / scaleAt(S14cam, 400), CUTS.S14, CUTS.S15)},
  {id: 'S15', lines: '15', size: 'MS', lens: '50 mm', angle: 'waist', move: 'rack focus Gus → Vik', from: CUTS.S15, to: CUTS.S16, cam: (t) => ({...S15cam, focus: lerp(S15.gus.d, S15.vik.d, EASE.inOut(clamp01((t - T('wet')) / 0.45)))}), sfx: [{name: 'water-splash', at: T('wet') - 0.3, gain: -4}, {name: 'ding', at: T('wet') + 0.45}]},
  {id: 'S16', lines: '16', size: 'WS past Nik (= S1)', lens: '28 mm', angle: 'LOW looking up', move: 'push into S1', from: CUTS.S16, to: SECONDS12, cam: (t) => camAt([[CUTS.S16, {...S1cam, D: S1cam.D * 1.01}], [T_LAST, S1cam]], t, EASE.inOut), sfx: [{name: 'shimmer', at: CUTS.S16 + 0.6, gain: -6}]},
];
export const shot12At = (t: number) => SHOTS12.find((s) => t >= s.from && t < s.to) ?? SHOTS12[SHOTS12.length - 1];

// ---------- S1 hero action (screen space): the saucer beams a block onto the unfinished top ----------
export const SAUCER = {x: 0.6 * W, y: 0.19 * H, w: 0.3 * W};
export const S1_LAND = 1.5; // the block settles on the top step by 1.5 s
