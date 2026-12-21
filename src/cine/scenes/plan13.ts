// Short #13 "100 Men vs 1 Gorilla?" — shot plan (pure: line timings, cuts, cameras, layout).
// Times come from the final eleven_v4 VO (Charlie, 47.47 s). Cuts sit in the acoustic gap before each line.
// S2, S4 and S5 are split on clause boundaries (S2b at "It's", S4b at the colon, S5b at "Chimp") so no shot in the
// first 15 s runs over 3 s (build check 8). Line 4 starts at 9.28 s, so the first test (the gorilla on the giant
// scale) is already on screen in S3's background from 7.0 s and the rack focus lands on it before 8 s.
import CAPS from '../../captions/13-gorilla.json';
import {Cam3, CamKey, W, camAt, fpx, frameOn, scaleAt} from '../camera';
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
const VHC = headCenter('vik');

// cut points (midpoints of the gaps before each line / clause)
export const CUTS = {
  S1: 0, S2a: 3.07, S2b: 4.9, S3: 6.89, S4a: 9.2, S4b: 11.0, S5a: 12.4, S5b: 13.98, S6: 16.89, S7: 20.06, S8: 23.08,
  S9: 26.57, S10: 30.18, S11: 33.72, S12a: 36.52, S12b: 38.95, S13: 41.46, S14: 43.25, S15: 44.93,
};

// ---------- S1 / S15: 24 mm, low and wide. The silverback (x 70 %, ~27 % of the height) chest-beats;
// ranks of Viks recede into the mist on the left; Nik foreground bottom-left.
export const S1 = {gor: {x: 0, d: 0}, nik: {s: 1.5, fx: 0.15}, rank0: {s: 0.78}, fileDx: 150, rankDd: 300};
export const S1cam = L(frameOn({x: S1.gor.x, y: -250, d: S1.gor.d}, {sx: 0.7 * W, sy: 0.6 * 1920, scale: 1.12}, {mm: 24, h: 640, N: 5.6, focus: 0}));
const NHC = headCenter('nik');
export const S1N = {d: dAt(S1cam, S1.nik.s), x: 0};
S1N.x = xAt(S1cam, S1.nik.fx * W, S1N.d) - NHC[0];
export const S1R0 = {d: dAt(S1cam, S1.rank0.s)};
export const TEAM1 = Array.from({length: 100}, (_, k) => {
  const file = k % 10, rank = Math.floor(k / 10);
  return {k, file, rank, x: xAt(S1cam, 0.47 * W, S1R0.d) - file * S1.fileDx + rank * 70 + (rank % 2) * 75, d: S1R0.d + rank * S1.rankDd};
});

// ---------- S2a / S2b: 35 mm knee height, LOW. Vik x 58 %, head top y 24 %, knees-up; gorilla soft behind right.
export const S2 = {vik: {x: 0, d: 0}, gor: {x: 760, d: 2600}};
const S2cam = L(frameOn({x: S2.vik.x, y: -512, d: S2.vik.d}, {sx: 0.58 * W, sy: 0.24 * 1920, scale: 2.9}, {mm: 35, h: 140, N: 2.4, focus: 0}));
const S2bcam = L(frameOn({x: S2.vik.x + 10, y: -470, d: S2.vik.d}, {sx: 0.56 * W, sy: 0.3 * 1920, scale: 3.4}, {mm: 35, h: 140, N: 2.4, focus: 0}));

// ---------- S3: 50 mm MCU over the fallen log; the banana bunch (>= 30 % wide) lands at x 50 %, y 58 %; Vik's smug
// face top-right; behind, the giant scale with the seated gorilla (the first test) — rack to it before 8 s.
export const S3 = {log: {x: 0, d: 0, r: 95}, vik: {d: -680}, scale: {x: -520, d: 3200}, bunchS: 1.15};
export const S3cam = L(frameOn({x: 0, y: -2 * S3.log.r - 40, d: 0}, {sx: 0.5 * W, sy: 0.58 * 1920, scale: 1.7}, {mm: 50, h: 420, N: 2.0, focus: 0}));
export const S3V = {x: xAt(S3cam, 0.9 * W, S3.vik.d), d: S3.vik.d};
export const S3_SLAP = 7.2; // on "bets"
export const S3_RACK = [7.4, 7.9] as const;

// ---------- S4a / S4b: 28 mm LOW wide; the giant brass scale centred (beam ~70 % wide, pans at y ~58 %).
export const SCALE13 = {x: 0, d: 700, arm: 420, post: 1000, pan: 470, drop: 620};
const S4cam = L(frameOn({x: SCALE13.x, y: -SCALE13.post + SCALE13.drop, d: SCALE13.d}, {sx: 0.5 * W, sy: 0.58 * 1920, scale: 0.8}, {mm: 28, h: 300, N: 5.6, focus: SCALE13.d}));
const S4bcam = L(frameOn({x: SCALE13.x, y: -SCALE13.post + SCALE13.drop - 160, d: SCALE13.d}, {sx: 0.48 * W, sy: 0.5 * 1920, scale: 0.84}, {mm: 28, h: 300, N: 5.6, focus: SCALE13.d}));
export const S4 = {gus: {d: dAt(S4cam, 1.25), fx: 0.13}, dial: {fx: 0.31}};
export const S4gus = {x: xAt(S4cam, S4.gus.fx * W, S4.gus.d), d: S4.gus.d};
export const S4dial = {x: xAt(S4cam, S4.dial.fx * W, S4.gus.d + 40), d: S4.gus.d + 40};
export const PAN_GOR = 0.9, PAN_CAST = 0.82; // seated gorilla ≈ two standing Viks wide, head ~80 % of a Vik

// ---------- S5a / S5b: 35 mm. Gorilla seated left, Gus right holding the sign up between them.
export const S5 = {gor: {x: -330, d: 0}, gus: {x: 290, d: -40}, sign: {x: 110, d: -60}};
const S5cam = L(frameOn({x: 0, y: -360, d: 0}, {sx: 0.5 * W, sy: 0.5 * 1920, scale: 1.25}, {mm: 35, h: 330, N: 3.2, focus: 0}));
const S5bcam = L(frameOn({x: 0, y: -520, d: -60}, {sx: 0.5 * W, sy: 0.42 * 1920, scale: 1.15}, {mm: 35, h: 330, N: 3.2, focus: -60}));

// ---------- S6: 28 mm wide; the seated gorilla; 4 translucent Vik silhouettes stack in behind it, each pulling a rope.
export const S6 = {gor: {x: 120, d: 0}, sil: {d: 300, x0: -560, dx: 190}};
const S6cam = L(frameOn({x: -60, y: -300, d: 0}, {sx: 0.5 * W, sy: 0.6 * 1920, scale: 1.2}, {mm: 28, h: 360, N: 4, focus: 0}));

// ---------- S7: 85 mm MCU Vik; Gus laying out the rope, soft behind.
export const S7 = {vik: {x: 0, d: 0}, gus: {x: -600, d: 2400}};
const S7cam = L(frameOn({x: VHC[0], y: VHC[1] + 40, d: 0}, {sx: 0.5 * W, sy: 0.36 * 1920, scale: 3.3}, {mm: 85, h: 360, N: 1.8, focus: 0}));

// ---------- S8: 24 mm, low-high count angle from the gorilla's end: gorilla right foreground (back three-quarter,
// ~35 % of the height) holds the rope; the rope runs into depth to a ring, then 10 ropes × 10 Viks = exactly 100.
export const S8 = {gor: {x: 140, d: 0}, ring: {x: -120, d: 1050}, flag: {x: -60, d: 650}, gus: {x: 180, d: 650},
  ropeX: (r: number) => -1040 + r * 200, d0: 1400, dd: 210};
const S8cam = L(frameOn({x: 0, y: -260, d: 0}, {sx: 0.58 * W, sy: 0.62 * 1920, scale: 1.25}, {mm: 24, h: 1050, N: 6, focus: 900}));
export const TEAM8 = Array.from({length: 100}, (_, k) => {
  const r = k % 10, i = Math.floor(k / 10);
  return {k, r, i, x: S8.ropeX(r) + (i % 2) * 18, d: S8.d0 + i * S8.dd};
});

// ---------- S9 / S10 / S11 / S12a: 35 mm side-on tug-of-war. Gorilla right foreground (pulling right); the rope runs
// left and into depth through the team (front Viks large, the rest receding); gauges on posts behind each side.
export const S9 = {gor: {x: 0, d: -160}, rope: -236, gaugeG: {fx: 0.74, d: 1400}, gaugeV: {fx: 0.3, d: 1400}};
export const S9cam = L(frameOn({x: 0, y: -260, d: -160}, {sx: 0.72 * W, sy: 0.6 * 1920, scale: 1.05}, {mm: 35, h: 420, N: 4, focus: 0}));
// the team on the rope: the first puller at x ~40 %, each next one further left and deeper
export const TEAM9 = Array.from({length: 24}, (_, i) => ({i, x: xAt(S9cam, 0.42 * W, -80) - i * 118, d: -80 + i * 200}));
const S10cam = L(frameOn({x: 0, y: -600, d: 1400}, {sx: 0.5 * W, sy: 0.4 * 1920, scale: 0.62}, {mm: 35, h: 420, N: 4, focus: 1400}));
// S11: 35 mm MS on the real Vik (front of the team), nervous; the thought bubble upper left
const S11cam = L(frameOn({x: TEAM9[0].x, y: -360, d: TEAM9[0].d}, {sx: 0.62 * W, sy: 0.52 * 1920, scale: 2.2}, {mm: 35, h: 420, N: 2.2, focus: TEAM9[0].d}));

// ---------- S12a / S12b: 50 mm, the tug-of-war ground (S9 world). The gorilla lets go and sits back where it was
// (right); the slack drops the team onto their backs at THEIR end (left, away from the gorilla); they sit up laughing.
// S12a frames both with a wide gap; S12b is closer on the gorilla picking at leaves, the laughing team soft behind left.
export const S12 = {gor: {x: 60, d: -160}, teamDx: -300, fallDx: -150, gus: {x: -330, d: 700}};
const S12cam = L(frameOn({x: -600, y: -230, d: 0}, {sx: 0.5 * W, sy: 0.64 * 1920, scale: 0.62}, {mm: 50, h: 420, N: 3.2, focus: 0}));
const S12bcam = L(frameOn({x: -60, y: -240, d: -160}, {sx: 0.64 * W, sy: 0.6 * 1920, scale: 1.3}, {mm: 50, h: 380, N: 2.2, focus: -160}));

// ---------- S13: 28 mm wide; the gorilla knuckle-walks right along the path into the mist, picks up the bananas from
// the log on the way; the camera trucks right with it.
export const S13 = {d: 300, x0: -410, log: {x: -60, d: 380}};
export const S13cam = L(frameOn({x: -300, y: -200, d: S13.d}, {sx: 0.5 * W, sy: 0.6 * 1920, scale: 1.3}, {mm: 28, h: 300, N: 4, focus: S13.d}));

// ---------- S14 payoff, 50 mm waist height: Vik foreground right (x 60–92 %, >= 55 % of the height), slumped;
// the gorilla background left at the mist's edge, peeling a banana; rack Vik → gorilla on "bananas" → Vik (ding).
export const S14 = {vik: {x: 0, d: 0}, gor: {x: 0, d: 0}};
export const S14cam = L(frameOn({x: S14.vik.x, y: -256, d: 0}, {sx: 0.76 * W, sy: 0.58 * 1920, scale: 2.2}, {mm: 50, h: 300, N: 1.8, focus: 0}));
export const S14G = {d: dAt(S14cam, 0.68), x: 0};
S14G.x = xAt(S14cam, 0.26 * W, S14G.d);
export const S14_RACK = {out: T('bananas', 1) - 0.25, back: T('bananas', 1) + 0.45};

export type Shot13 = {
  id: string; lines: string; size: string; lens: string; angle: string; move: string;
  from: number; to: number; cam: (t: number) => Cam3; nouns?: string[];
};
const keys = (k: CamKey[]) => (t: number) => camAt(k, t, EASE.inOut);
const push = (a: Cam3, k: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, D: a.D / k}]]);
const truck = (a: Cam3, dx: number, t0: number, t1: number) => keys([[t0, a], [t1, {...a, cx: a.cx + dx}]]);
export const rackAt = (c: Cam3, keysF: [number, number][], t: number): Cam3 => {
  let f = keysF[0][1];
  for (let i = 0; i < keysF.length - 1; i++) {
    const [t0, a] = keysF[i], [t1, b] = keysF[i + 1];
    if (t >= t0 && t <= t1) f = lerp(a, b, EASE.inOut(clamp01((t - t0) / Math.max(1e-6, t1 - t0))));
    else if (t > t1) f = b;
  }
  return {...c, focus: f};
};

export const SHOTS13: Shot13[] = [
  {id: 'S1', lines: '1', size: 'WS', lens: '24 mm', angle: 'LOW wide', move: 'push-in 100→105 %', from: CUTS.S1, to: CUTS.S2a, cam: push(S1cam, 1.05, 0, CUTS.S2a)},
  {id: 'S2a', lines: '2a', size: 'MS knees-up', lens: '35 mm', angle: 'knee height', move: 'push-in 100→106 %', from: CUTS.S2a, to: CUTS.S2b, cam: push(S2cam, 1.06, CUTS.S2a, CUTS.S3)},
  {id: 'S2b', lines: '2b', size: 'MS (cut-in)', lens: '35 mm', angle: 'knee height', move: 'push-in (continues)', from: CUTS.S2b, to: CUTS.S3, cam: push(S2bcam, 1.04, CUTS.S2b, CUTS.S3)},
  {id: 'S3', lines: '3', size: 'MCU bananas on the log', lens: '50 mm', angle: 'log height', move: 'rack bananas → scale', from: CUTS.S3, to: CUTS.S4a,
    cam: (t) => rackAt(push(S3cam, 1.03, CUTS.S3, CUTS.S4a)(t), [[S3_RACK[0], 0], [S3_RACK[1], S3.scale.d]], t)},
  {id: 'S4a', lines: '4a', size: 'WS scale', lens: '28 mm', angle: 'LOW wide', move: 'slow push 100→104 %', from: CUTS.S4a, to: CUTS.S4b, cam: push(S4cam, 1.04, CUTS.S4a, CUTS.S4b)},
  {id: 'S4b', lines: '4b', size: 'MS pans', lens: '28 mm', angle: 'LOW', move: 'slow push 100→103 %', from: CUTS.S4b, to: CUTS.S5a, cam: push(S4bcam, 1.03, CUTS.S4b, CUTS.S5a)},
  {id: 'S5a', lines: '5a', size: 'MS sign', lens: '35 mm', angle: 'waist', move: 'slow push 100→103 %', from: CUTS.S5a, to: CUTS.S5b, cam: push(S5cam, 1.03, CUTS.S5a, CUTS.S5b)},
  {id: 'S5b', lines: '5b', size: 'MCU sign', lens: '35 mm', angle: 'waist', move: 'slow push 100→104 %', from: CUTS.S5b, to: CUTS.S6, cam: push(S5bcam, 1.04, CUTS.S5b, CUTS.S6)},
  {id: 'S6', lines: '6', size: 'WS', lens: '28 mm', angle: 'waist', move: 'slow truck left 0→4 %', from: CUTS.S6, to: CUTS.S7, cam: truck(S6cam, -0.04 * W / 1.0, CUTS.S6, CUTS.S7)},
  {id: 'S7', lines: '7', size: 'MCU', lens: '85 mm', angle: 'eye level', move: 'push-in 100→106 %', from: CUTS.S7, to: CUTS.S8, cam: push(S7cam, 1.06, CUTS.S7, CUTS.S8)},
  {id: 'S8', lines: '8', size: 'WS count angle', lens: '24 mm', angle: 'high, down the rope', move: 'slow push 100→103 %', from: CUTS.S8, to: CUTS.S9, cam: push(S8cam, 1.03, CUTS.S8, CUTS.S9)},
  {id: 'S9', lines: '9', size: 'WS side-on', lens: '35 mm', angle: 'waist', move: 'slow push 100→103 %', from: CUTS.S9, to: CUTS.S10, cam: push(S9cam, 1.03, CUTS.S9, CUTS.S10)},
  {id: 'S10', lines: '10', size: 'WS (= S9) → meters', lens: '35 mm', angle: 'waist', move: 'push-in 100→108 % toward the meters', from: CUTS.S10, to: CUTS.S11, cam: keys([[CUTS.S10, S9cam], [CUTS.S10 + 0.4, S9cam], [CUTS.S11 - 0.2, S10cam]])},
  {id: 'S11', lines: '11', size: 'MS', lens: '35 mm', angle: 'waist', move: 'quick push 100→108 %', from: CUTS.S11, to: CUTS.S12a, cam: keys([[CUTS.S11, S11cam], [T('smashes') - 0.1, S11cam], [T('smashes') + 0.35, {...S11cam, D: S11cam.D / 1.08}]])},
  {id: 'S12a', lines: '12a', size: 'WS', lens: '50 mm', angle: 'waist', move: 'slow push 100→103 %', from: CUTS.S12a, to: CUTS.S12b, cam: push(S12cam, 1.03, CUTS.S12a, CUTS.S12b)},
  {id: 'S12b', lines: '12b', size: 'MS', lens: '50 mm', angle: 'waist', move: 'slow push 100→104 %', from: CUTS.S12b, to: CUTS.S13, cam: push(S12bcam, 1.04, CUTS.S12b, CUTS.S13)},
  {id: 'S13', lines: '13', size: 'WS', lens: '28 mm', angle: 'waist', move: 'truck right with the gorilla', from: CUTS.S13, to: CUTS.S14, cam: (t) => ({...S13cam, cx: S13cam.cx + 170 * (t - CUTS.S13)})},
  {id: 'S14', lines: '14', size: 'MS', lens: '50 mm', angle: 'waist', move: 'rack Vik → gorilla → Vik', from: CUTS.S14, to: CUTS.S15,
    cam: (t) => rackAt(S14cam, [[S14_RACK.out - 0.3, 0], [S14_RACK.out, S14G.d], [S14_RACK.back - 0.25, S14G.d], [S14_RACK.back, 0]], t)},
  {id: 'S15', lines: '15', size: 'WS (= S1)', lens: '24 mm', angle: 'LOW wide', move: 'push into S1', from: CUTS.S15, to: SECONDS13, cam: (t) => camAt([[CUTS.S15, {...S1cam, D: S1cam.D * 1.01}], [T_LAST, S1cam]], t, EASE.inOut)},
];
export const shot13At = (t: number) => SHOTS13.find((s) => t >= s.from && t < s.to) ?? SHOTS13[SHOTS13.length - 1];
