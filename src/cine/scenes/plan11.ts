// Short #11 "What If the Moon Fell?" — shot plan (pure: line timings, cameras, Moon, cast placement).
// Times come from the final eleven_v4 VO (Charlie, 51.5 s). One shot per script line; S4 and S6 are split on
// their sentence / comma boundary so no shot in the first 15 s runs over 3 s (build check 8).
import CAPS from '../../captions/11-moon-fell.json';
import {Cam3, CamKey, W, camAt, frameOn, project} from '../camera';
import {EASE, FPS} from '../motion';
import {Sun} from '../Stage';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS11 = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export const wAt = (w: string, nth = 0) => WORDS11.filter((x) => norm(x.word) === w)[nth];
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;

export const END11 = WORDS11[WORDS11.length - 1].end + 0.08;
export const HOLD = 0.12; // S17 hard-cuts to frame 0 right after the last syllable (loop)
export const SECONDS11 = END11 + HOLD;
export const FRAMES11 = Math.round(SECONDS11 * FPS);
// the last rendered frame: S17 lands exactly on S1 frame 0 here (seamless loop)
export const T_LAST = (FRAMES11 - 1) / FPS;

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.1};
const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// world layout (yard, same coordinates as the v3 backyard)
export const POS11 = {
  nik: {x: 0, d: 0},
  vik: {x: 700, d: 180},
  grill: {x: 1000, d: 230},
  table: {x: -640, d: 420},
  reel: {x: -840, d: 420}, // brass tape reel at the table's left end
  scope: {x: -300, d: 420}, // S15: telescope beside the picnic table
  crate: {x: 590, d: 200}, // S2: telescope on a crate beside Vik (x 22 %)
  gus: {x: -330, d: 300}, // S8–S10: Gus behind his workbench
  bench: {x: -330, d: 215}, // S8–S10: workbench (top at y -128)
  globe: {x: -545, d: 215}, // Earth desk globe on the workbench's left end
  gusTable: {x: -470, d: 420}, // S15
  saturn: {x: -690, d: 420},
  gardenBench: {x: 260, d: 1000},
  birdbath: {x: 380, d: 700},
  steps: {x: 1500, d: 820},
  stick: {x: 2180, d: 760},
  roof: {x: -900, d: 3300},
  gus16: {x: 160, d: 300}, // S16: Gus at the telescope
  nik16: {x: 30, d: 250},
  vik16: {x: 430, d: 760},
};
export const SCOPE_S = 1.25; // telescope scale (eyepiece at Gus's eye; on the crate, at Vik's shoulder)

// Moonlight = the rig's "sun": a cool rim from above; the warm key comes from the string lights.
export const MOON_LIGHT: Sun = {
  sx: 700, sy: 420, dir: [0.42, 0.9], color: '#CFE0FF', intensity: 0.85, fill: '#141A48', sky: '#2F5684',
  shadow: {kx: 0.35, ky: 0.16, o: 0.3},
};

export type MoonS = {x: number; y: number; r: number; crack?: number; blur?: number; front?: boolean; pieces?: number; glowEdge?: number};
export type Shot11 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3;
  moon?: (t: number) => MoonS | null; // screen space
  ring?: (t: number) => number; // sky ring formation 0..1
  key?: 'L' | 'R'; // side of the warm string-light key on close-ups
  sfx?: {name: string; at: number}[]; // absolute times
};

const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);
const tilt = (a: Cam3, dy: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, hy: a.hy + dy}]]);

// cut points: middle of the gap before each line / sentence
export const CUTS = {
  S1: 0, S2: 2.13, S3: 5.06, S4a: 7.25, S4b: 9.13, S5: 10.77, S6a: 12.76, S6b: 15.17, S7: 16.61, S8: 19.78, S9: 23.02,
  S10: 26.12, S11: 29.95, S12: 32.29, S13: 36.71, S14: 39.67, S15: 43.8, S16: 46.3, S17: 49.11,
};

// ---------- S1 / S17: LOW wide past Nik up at the sky ----------
export const S1cam = L(frameOn({x: 0, y: -250, d: 0}, {sx: 250, sy: 1400, scale: 2.5}, {mm: 28, h: 70, N: 4, focus: 600}));
// S1: 46 % → 58 % of frame width and 8 % lower by 2.0 s (centre x 55 %, y 50 %)
export const moonS1 = (t: number): MoonS => {
  const k = EASE.inOut(clamp01(t / 2.0));
  return {x: 0.55 * W - 10 * k, y: 960 + 154 * k, r: lerp(0.23, 0.29, k) * W};
};
// S17: starts at normal size (20 % wide, x 60 %, y 30 %) and slides/grows into S1's first frame (seamless loop)
export const moonS17 = (t: number): MoonS => {
  const k = EASE.inOut(clamp01((t - CUTS.S17) / (T_LAST - CUTS.S17)));
  const m0 = moonS1(0);
  return {x: lerp(0.6 * W, m0.x, k), y: lerp(0.3 * 1920, m0.y, k), r: lerp(0.1 * W, m0.r, k)};
};

// ---------- S2: Vik, 35 mm knee height, low; telescope on a crate at x 22 % ----------
const S2cam = L(frameOn({x: POS11.vik.x, y: -512, d: POS11.vik.d}, {sx: 0.58 * W, sy: 0.25 * 1920, scale: 3.6}, {mm: 35, h: 110, N: 2.8}));
// ---------- S3: table-top 50 mm; telescope slides in to x 50 % ----------
const S3cam = L(frameOn({x: POS11.table.x, y: -172, d: POS11.table.d}, {sx: 540, sy: 1330, scale: 2.3}, {mm: 50, h: 172, N: 2.2}));
// ---------- S4 / S12: 24 mm grass level, reel on the table at x 18 %, y 74 % ----------
// Bead legibility: every Earth bead is >= 4 % of frame width, the tape ~1.2 %, and the whole prop stays in
// the middle 80 % of the frame. The tape runs on a fixed screen diagonal from the reel; the Moon's rim sits
// at the far edge of the last bead, so the bead count, the card and the Moon always agree.
export const S4cam = L(frameOn({x: POS11.reel.x, y: -172, d: POS11.reel.d}, {sx: 0.18 * W, sy: 0.74 * 1920, scale: 1.25}, {mm: 24, h: 24, N: 5.6}));
const S4bcam = L(frameOn({x: POS11.reel.x, y: -172, d: POS11.reel.d}, {sx: 0.2 * W, sy: 0.8 * 1920, scale: 1.55}, {mm: 24, h: 24, N: 5.6}));
export const BEAD_R = 0.0205 * W; // 44 px across = 4.1 % of width
export const BEAD_PITCH = 2.04 * BEAD_R;
export const TAPE_W = 0.012 * W;
const reelTop = (c: Cam3): [number, number] => { const p = project(c, POS11.reel.x, -172 - 52, POS11.reel.d); return [p.x, p.y]; };
const TAPE_AIM: Record<string, [number, number]> = {S4a: [0.82 * W, 0.12 * 1920], S4b: [0.84 * W, 0.1 * 1920], S12: [0.82 * W, 0.12 * 1920]};
export const tapeGeom = (id: string) => {
  const a = reelTop(id === 'S4b' ? S4bcam : S4cam);
  const [bx, by] = TAPE_AIM[id] ?? TAPE_AIM.S4a;
  const l = Math.hypot(bx - a[0], by - a[1]);
  return {a, u: [(bx - a[0]) / l, (by - a[1]) / l] as [number, number]};
};
// distance from the reel to the far edge of the last bead (works for whole and half beads)
// the chain starts just outside the reel's rim (reel r 46 world units)
export const beadStart = (id: string) => 46 * (id === 'S4b' ? 1.55 : 1.25) + BEAD_R * 1.15;
export const beadReach = (n: number, id = 'S4a') => beadStart(id) + (n - 1) * BEAD_PITCH + BEAD_R;
const onTape = (id: string, n: number, r: number) => {
  const {a, u} = tapeGeom(id);
  const d = beadReach(n, id) + 3 + r * 0.98;
  return {x: a[0] + u[0] * d, y: a[1] + u[1] * d};
};
// S4: three beats (on "closer", "bigger", "night"): 3 beads click into the reel and the Moon grows +8 %
export const S4_BEATS = [T('closer'), T('bigger'), T('night')];
export const beatK = (t: number, at: number) => EASE.out(clamp01((t - at) / 0.22));
export const beadsAt = (t: number) => 30 - 3 * S4_BEATS.filter((b) => t >= b).length;
export const beadsLive = (t: number) => 30 - 3 * S4_BEATS.reduce((a, at) => a + beatK(t, at), 0);
const moonR4 = (t: number) => 0.1 * W * (1 + clamp01((t - CUTS.S4a) / 1.0) * 0.04) * Math.pow(1.08, S4_BEATS.reduce((a, at) => a + beatK(t, at), 0));
export const moonS4 = (t: number, tight = false): MoonS => {
  const r = moonR4(t);
  return {...onTape(tight ? 'S4b' : 'S4a', beadsLive(t), r), r};
};
// S12: S4 framing. The tape snaps back from 21 beads to 1.5: the Moon rides the end of the tape and swells to
// 80 % of frame width, with 1.5 Earth beads clearly between the reel and its rim.
export const S12_SNAP = CUTS.S12 + 0.25;
export const s12Beads = (t: number) => lerp(21, 1.5, EASE.out(clamp01((t - S12_SNAP) / 0.35)));
export const moonS12 = (t: number): MoonS => {
  const k = EASE.out(clamp01((t - S12_SNAP) / 0.35));
  const r = lerp(moonR4(CUTS.S5), 0.4 * W, k);
  const apart = clamp01((t - T('tears')) / 1.4);
  return {...onTape('S12', s12Beads(t), r), r, crack: clamp01((t - T('tears')) / 0.3), front: true, pieces: apart * 26, glowEdge: apart};
};
// ---------- S5: birdbath, 50 mm waist height ----------
const S5cam = L(frameOn({x: POS11.birdbath.x, y: -280, d: POS11.birdbath.d}, {sx: 540, sy: 0.58 * 1920, scale: 1.03}, {mm: 50, h: 360, N: 2.8}));
// ---------- S6: garden steps side-on, 35 mm low; tide stick x 80 %, y 40–85 % ----------
export const STICK_H = 560;
const S6cam = L(frameOn({x: POS11.stick.x, y: 0, d: POS11.stick.d}, {sx: 0.8 * W, sy: 0.85 * 1920, scale: 0.45 * 1920 / STICK_H}, {mm: 35, h: 60, N: 4}));
const S6bcam = L(frameOn({x: POS11.stick.x - 40, y: -300, d: POS11.stick.d}, {sx: 0.42 * W, sy: 0.6 * 1920, scale: 1.9}, {mm: 50, h: 60, N: 3.2}));
// ---------- S7: Vik MCU 85 mm, low; head at y 30–48 % ----------
const S7cam = L(frameOn({x: POS11.vik.x, y: -452, d: POS11.vik.d}, {sx: 540, sy: 0.39 * 1920, scale: 2.7}, {mm: 85, h: 280, N: 2}));
// ---------- S8: Gus at his workbench, 35 mm chest height ----------
const S8cam = L(frameOn({x: POS11.gus.x, y: -232, d: POS11.gus.d}, {sx: 540, sy: 0.37 * 1920, scale: 1.95}, {mm: 35, h: 330, N: 2.8}));
// ---------- S9: CU hands + ball, 85 mm (approved framing) ----------
const S9cam = L(frameOn({x: POS11.gus.x - 10, y: -170, d: POS11.gus.d}, {sx: 540, sy: 980, scale: 3.3}, {mm: 85, h: 260, N: 2.2}));
// ---------- S10: ECU ball, 100 mm: ball 50 % of frame width at x 50 %, y 45 % (= S11's Moon) ----------
export const BALL10 = {x: -8, y: -126, r: 46}; // held at the chest; Gus's face soft above it
const S10cam = L(frameOn({x: POS11.gus.x + BALL10.x, y: BALL10.y, d: POS11.gus.d}, {sx: 540, sy: 0.45 * 1920, scale: 0.25 * W / BALL10.r}, {mm: 100, h: 240, N: 2, focus: POS11.globe.d}));
// ---------- S11: the Moon, same place as the ball; ridge + string lights in the bottom 25 % ----------
const S11cam = L(frameOn({x: 0, y: -1050, d: 1100}, {sx: 540, sy: 0.8 * 1920, scale: 0.62}, {mm: 24, h: 90, N: 5.6, focus: 1100}));
// ---------- S13: Vik MS, 35 mm low ----------
const S13cam = L(frameOn({x: POS11.vik.x, y: -330, d: POS11.vik.d}, {sx: 540, sy: 0.5 * 1920, scale: 2.5}, {mm: 35, h: 150, N: 2.8}));
// ---------- S14: 24 mm wide, roofline in the bottom 20 %, tilt up into the sky ----------
const S14cam = L(frameOn({x: -300, y: -900, d: 2600}, {sx: 540, sy: 0.86 * 1920, scale: 0.4}, {mm: 24, h: 60, N: 8, focus: 2600}));
// ---------- S15: hero wide, LOW behind the table (approved) ----------
export const S15cam = L(frameOn({x: -540, y: -220, d: 420}, {sx: 540, sy: 1330, scale: 1.75}, {mm: 28, h: 90, N: 5.6}));
// ---------- S16: payoff, 50 mm waist height; rack focus to Vik ----------
export const S16_RACK = T('gus', 1);
const S16cam = L(frameOn({x: POS11.gus16.x, y: -200, d: POS11.gus16.d}, {sx: 0.42 * W, sy: 0.62 * 1920, scale: 1.75}, {mm: 50, h: 120, N: 1.8, focus: POS11.gus16.d}));

const s1sfx = [{name: 'crickets', at: 0}];
export const SHOTS11: Shot11[] = [
  {id: 'S1', lines: '1', size: 'WS past Nik', lens: '28 mm', angle: 'LOW', move: 'push-in 100→105 %', from: CUTS.S1, to: CUTS.S2,
    cam: push(S1cam, 1.05, 0, CUTS.S2), moon: moonS1, sfx: s1sfx},
  {id: 'S2', lines: '2', size: 'MS knees-up', lens: '35 mm', angle: 'LOW knee height', move: 'push-in 100→106 %', from: CUTS.S2, to: CUTS.S3,
    cam: push(S2cam, 1.06, CUTS.S2, CUTS.S3), key: 'L', moon: () => ({x: 1010, y: 300, r: 330, blur: 9}), sfx: [{name: 'fist-pat', at: T('smashes') + 0.16}]},
  {id: 'S3', lines: '3', size: 'table-top MS', lens: '50 mm', angle: 'table height', move: 'rack focus (scope → bokeh)', from: CUTS.S3, to: CUTS.S4a,
    cam: (t) => ({...S3cam, focus: POS11.table.d + 40 * clamp01((t - CUTS.S3) / 0.6)}), moon: () => ({x: 860, y: 260, r: 150, blur: 10}), sfx: [{name: 'metal-ting', at: CUTS.S3 + 0.55}]},
  {id: 'S4a', lines: '4a', size: 'WS', lens: '24 mm', angle: 'grass level', move: 'locked (the beats move)', from: CUTS.S4a, to: CUTS.S4b,
    cam: () => S4cam, moon: (t) => moonS4(t), sfx: [{name: 'tape-click', at: S4_BEATS[0]}]},
  {id: 'S4b', lines: '4b', size: 'WS (cut-in)', lens: '24 mm', angle: 'grass level', move: 'locked (the beats move)', from: CUTS.S4b, to: CUTS.S5,
    cam: () => S4bcam, moon: (t) => moonS4(t, true), sfx: [{name: 'tape-click', at: S4_BEATS[1]}, {name: 'tape-click', at: S4_BEATS[2]}]},
  {id: 'S5', lines: '5', size: 'MS birdbath', lens: '50 mm', angle: 'waist height', move: 'push-in 100→104 %', from: CUTS.S5, to: CUTS.S6a,
    cam: push(S5cam, 1.04, CUTS.S5, CUTS.S6a), moon: () => ({x: 840, y: 230, r: 150, front: true}), key: 'L', sfx: [{name: 'water-slosh', at: CUTS.S5 + 0.2}]},
  {id: 'S6a', lines: '6a', size: 'WS steps side-on', lens: '35 mm', angle: 'LOW', move: 'tilt up 0→6 %', from: CUTS.S6a, to: CUTS.S6b,
    cam: tilt(S6cam, 0.06 * 1920, CUTS.S6a, CUTS.S6b), moon: () => ({x: 860, y: 230, r: 210}), sfx: [{name: 'water-lap', at: T('higher') - 0.1}, {name: 'water-lap', at: T('higher', 1) - 0.1}]},
  {id: 'S6b', lines: '6b', size: 'MS tide stick', lens: '50 mm', angle: 'LOW', move: 'tilt up (continues)', from: CUTS.S6b, to: CUTS.S7,
    cam: tilt(S6bcam, 0.04 * 1920, CUTS.S6b, CUTS.S7), moon: () => ({x: 900, y: 200, r: 230, blur: 6}), sfx: [{name: 'water-lap', at: T('up') - 0.1}]},
  {id: 'S7', lines: '7', size: 'MCU', lens: '85 mm', angle: 'LOW', move: 'push-in 100→106 %', from: CUTS.S7, to: CUTS.S8,
    cam: push(S7cam, 1.06, CUTS.S7, CUTS.S8), key: 'R', moon: () => ({x: 540, y: 330, r: 560, blur: 12, front: true})},
  {id: 'S8', lines: '8', size: 'MS', lens: '35 mm', angle: 'chest height', move: 'push-in 100→105 %', from: CUTS.S8, to: CUTS.S9,
    cam: push(S8cam, 1.05, CUTS.S8, CUTS.S9), key: 'R'},
  {id: 'S9', lines: '9', size: 'CU hands + ball', lens: '85 mm', angle: 'eye level', move: 'push-in 100→105 %', from: CUTS.S9, to: CUTS.S10,
    cam: push(S9cam, 1.05, CUTS.S9, CUTS.S10), key: 'R'},
  {id: 'S10', lines: '10', size: 'ECU ball', lens: '100 mm', angle: 'eye level', move: 'rack focus globe → ball', from: CUTS.S10, to: CUTS.S11,
    cam: (t) => ({...S10cam, focus: lerp(POS11.globe.d - 120, POS11.gus.d, EASE.inOut(clamp01((t - CUTS.S10) / 0.5)))}), key: 'R', sfx: [{name: 'sand-crumble', at: T('crumbles') - 0.05}]},
  {id: 'S11', lines: '11', size: 'WS Moon (match cut)', lens: '24 mm', angle: 'LOW', move: 'push-in 100→103 %', from: CUTS.S11, to: CUTS.S12,
    cam: push(S11cam, 1.03, CUTS.S11, CUTS.S12), moon: () => ({x: 540, y: 0.45 * 1920, r: 0.25 * W, crack: 1})},
  {id: 'S12', lines: '12', size: 'WS (S4 framing)', lens: '24 mm', angle: 'grass level', move: 'locked; tape snap', from: CUTS.S12, to: CUTS.S13,
    cam: () => S4cam, moon: moonS12, sfx: [{name: 'tape-snap', at: S12_SNAP}, {name: 'rock-crack', at: T('tears')}]},
  {id: 'S13', lines: '13', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'quick push-in 100→108 % on "crush"', from: CUTS.S13, to: CUTS.S14,
    cam: keys([[CUTS.S13, S13cam], [T('crush') - 0.1, S13cam], [T('crush') + 0.25, {...S13cam, D: S13cam.D / 1.08}]]), key: 'L'},
  {id: 'S14', lines: '14', size: 'WS sky', lens: '24 mm', angle: 'LOW', move: 'tilt up 0→10 %', from: CUTS.S14, to: CUTS.S15,
    cam: tilt(S14cam, 0.1 * 1920, CUTS.S14, CUTS.S15), ring: (t) => clamp01((t - T('pieces') - 0.6) / 2.4), sfx: [{name: 'shimmer', at: T('spread')}]},
  {id: 'S15', lines: '15', size: 'HERO WS', lens: '28 mm', angle: 'LOW', move: 'slow crane up', from: CUTS.S15, to: CUTS.S16,
    cam: keys([[CUTS.S15, S15cam], [CUTS.S16, {...S15cam, hy: S15cam.hy + 60, D: S15cam.D / 1.03}]]), ring: () => 1},
  {id: 'S16', lines: '16', size: 'MS three-shot', lens: '50 mm', angle: 'waist height', move: 'rack focus Gus → Vik', from: CUTS.S16, to: CUTS.S17,
    cam: (t) => ({...S16cam, focus: lerp(POS11.gus16.d, POS11.vik16.d, EASE.inOut(clamp01((t - S16_RACK) / 0.45)))}), ring: () => 1, sfx: [{name: 'ding', at: S16_RACK + 0.45}]},
  {id: 'S17', lines: '17', size: 'WS past Nik (= S1)', lens: '28 mm', angle: 'LOW', move: 'push-in (into S1)', from: CUTS.S17, to: SECONDS11,
    cam: (t) => camAt([[CUTS.S17, {...S1cam, D: S1cam.D * 1.01}], [T_LAST, S1cam]], t, EASE.inOut), moon: moonS17},
];
export const shot11At = (t: number) => SHOTS11.find((s) => t >= s.from && t < s.to) ?? SHOTS11[SHOTS11.length - 1];
