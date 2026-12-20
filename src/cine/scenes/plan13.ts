// Short #13 "100 Men vs 1 Gorilla?" — shot plan (pure: line timings, cuts, cameras, layout).
// Times come from the final eleven_v4 VO (Charlie, 47.47 s). Cuts sit in the acoustic gap before each line.
// S2, S4 and S5 are split on clause boundaries (S2b at "It's", S4b at the colon, S5b at "Chimp") so no shot in the
// first 15 s runs over 3 s (build check 8).
import CAPS from '../../captions/13-gorilla.json';
import {Cam3, CamKey, H, W, camAt, fpx, frameOn, scaleAt} from '../camera';
import {EASE, FPS} from '../motion';
import {headCenter} from '../../flatgeo/Rig';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS13 = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export const wAt = (w: string, nth = 0) => WORDS13.filter((x) => norm(x.word) === w)[nth];
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;

export const END13 = WORDS13[WORDS13.length - 1].end + 0.08;
export const HOLD = 0.12;
export const SECONDS13 = END13 + HOLD;
export const FRAMES13 = Math.round(SECONDS13 * FPS);
export const T_LAST = (FRAMES13 - 1) / FPS;

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.08};
const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const dAt = (c: Cam3, s: number) => fpx(c.mm) / s - c.D;
export const xAt = (c: Cam3, sx: number, d: number) => c.cx + (sx - W / 2) / scaleAt(c, d);

// cut points (midpoints of the gaps before each line / clause)
export const CUTS = {
  S1: 0, S2a: 3.07, S2b: 4.9, S3: 6.89, S4a: 9.2, S4b: 11.0, S5a: 12.4, S5b: 13.98, S6: 16.89, S7: 20.06, S8: 23.08,
  S9: 26.57, S10: 30.18, S11: 33.72, S12: 36.52, S13: 41.46, S14: 43.25, S15: 44.93,
};

// ---------- S1 / S15: 24 mm, low and wide. The silverback (x 70 %, ~22 % of the height, feet at y 70 %) chest-beats;
// ranks of Viks recede into the mist on the left (front rank heads ~y 46–60 %); Nik foreground bottom-left.
export const S1 = {gor: {x: 0, d: 0}, nik: {s: 1.5, fx: 0.15}, rank0: {s: 0.78}, files: 10, ranks: 10, fileDx: 150, rankDd: 300};
export const S1cam = L(frameOn({x: S1.gor.x, y: -250, d: S1.gor.d}, {sx: 0.7 * W, sy: 0.6 * H, scale: 1.12}, {mm: 24, h: 640, N: 5.6, focus: 0}));
const NHC = headCenter('nik');
export const S1N = {d: dAt(S1cam, S1.nik.s), x: 0};
S1N.x = xAt(S1cam, S1.nik.fx * W, S1N.d) - NHC[0];
export const S1R0 = {d: dAt(S1cam, S1.rank0.s)};
// the 100: 10 files across (world x, left of the gorilla) × 10 ranks into depth
export const TEAM1 = Array.from({length: 100}, (_, k) => {
  const file = k % 10, rank = Math.floor(k / 10);
  return {k, file, rank, x: xAt(S1cam, 0.47 * W, S1R0.d) - file * S1.fileDx + rank * 70 + (rank % 2) * 75, d: S1R0.d + rank * S1.rankDd};
});

// ---------- S4a: 28 mm low wide; the giant brass scale centred (beam ~70 % wide, pans at y ~58 %); gorilla seated
// on the left pan, two Viks + Nik on the right; Gus foreground left (x ~15 %) at a brass weight dial.
export const SCALE13 = {x: 0, d: 700, arm: 470, post: 1000, pan: 500, drop: 620};
const S4cam = L(frameOn({x: SCALE13.x, y: -SCALE13.post + SCALE13.drop, d: SCALE13.d}, {sx: 0.5 * W, sy: 0.58 * H, scale: 0.8}, {mm: 28, h: 300, N: 5.6, focus: SCALE13.d}));
export const S4 = {gus: {d: dAt(S4cam, 1.25), fx: 0.13}, dial: {fx: 0.31}};
export const S4gus = {x: xAt(S4cam, S4.gus.fx * W, S4.gus.d), d: S4.gus.d};
export const S4dial = {x: xAt(S4cam, S4.dial.fx * W, S4.gus.d + 40), d: S4.gus.d + 40};

// ---------- S9 / S10: 35 mm side-on tug-of-war. Gorilla right (x ~72 %, pulling right), the rope runs left to the
// front Viks (x 8–40 %); two brass stamina gauges on posts behind each side.
export const S9 = {gor: {x: 0, d: -160}, rope: -236, gaugeG: {fx: 0.68, d: 1300}, gaugeV: {fx: 0.26, d: 1300}};
export const S9cam = L(frameOn({x: S9.gor.x, y: -260, d: S9.gor.d}, {sx: 0.72 * W, sy: 0.62 * H, scale: 1.0}, {mm: 35, h: 330, N: 4, focus: 0}));
export const TEAM9 = Array.from({length: 10}, (_, i) => ({i, x: xAt(S9cam, 0.38 * W, 60) - i * 230, d: 60 + i * 26}));

// ---------- S13: 28 mm wide; the gorilla knuckle-walks right along the path into the mist, passing the log (bananas);
// the camera trucks right with it
export const S13 = {d: 300, x0: -900, speed: 260, log: {x: 260, d: 520}};
export const S13cam = L(frameOn({x: -560, y: -200, d: S13.d}, {sx: 0.5 * W, sy: 0.6 * H, scale: 1.3}, {mm: 28, h: 300, N: 4, focus: S13.d}));

export type Shot13 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3;
};
const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);

export const SHOTS13: Shot13[] = [
  {id: 'S1', lines: '1', size: 'WS', lens: '24 mm', angle: 'LOW wide', move: 'push-in 100→105 %', from: CUTS.S1, to: CUTS.S2a, cam: push(S1cam, 1.05, 0, CUTS.S2a)},
  {id: 'S4a', lines: '4a', size: 'WS scale', lens: '28 mm', angle: 'LOW wide', move: 'slow push 100→104 %', from: CUTS.S4a, to: CUTS.S4b, cam: push(S4cam, 1.04, CUTS.S4a, CUTS.S5a)},
  {id: 'S13', lines: '13', size: 'WS', lens: '28 mm', angle: 'waist', move: 'truck right with the gorilla', from: CUTS.S13, to: CUTS.S14, cam: (t) => ({...S13cam, cx: S13cam.cx + S13.speed * (t - CUTS.S13) * 0.85})},
  {id: 'S9', lines: '9', size: 'WS side-on', lens: '35 mm', angle: 'waist', move: 'slow truck', from: CUTS.S9, to: CUTS.S10, cam: push(S9cam, 1.03, CUTS.S9, CUTS.S10)},
];
export const shot13At = (t: number) => SHOTS13.find((s) => t >= s.from && t < s.to) ?? SHOTS13[0];
export const GATE = {S1: 1.2, S4a: 10.6, S9: 27.4};
export {H};
