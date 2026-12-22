// Short #14 "Samurai vs Knight" — shot plan for the GATE (guide timing; the VO is not made yet).
// Lines are placed on a guide clock from the brief's per-shot estimates; the build re-times everything from the VO.
// Samurai (Vik) always left, knight (Gus) always right. Cameras use src/cine/moves.ts (hold → move → hold).
import {Cam3, W, fpx, frameOn, scaleAt} from '../camera';
import {FPS} from '../motion';
import {follow, impact, path, punch, reveal, travel} from '../moves';

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.08};
const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const dAt = (c: Cam3, s: number) => fpx(c.mm) / s - c.D;
export const xAt = (c: Cam3, sx: number, d: number) => c.cx + (sx - W / 2) / scaleAt(c, d);
const H = 1920;

// cuts from the final eleven_v4 VO (Charlie, 37.76 s): each cut sits in the gap just before its line (cut on the action).
// S2 is split at "I'm" (S2b) so no shot in the first 15 s runs over 3 s; S6 is two cuts by the brief.
import CAPS from '../../captions/14-samurai-knight.json';
export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS14 = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export const wAt = (w: string, nth = 0) => WORDS14.filter((x) => norm(x.word) === w)[nth];
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;
const cut = (w: string, nth = 0, pre = 0.1) => Math.round((T(w, nth) - pre) * FPS) / FPS;
export const CUTS = {
  S1: 0, S2: cut('samurai', 1), S2b: cut("i'm"), S3: cut('three'), S4: cut('ha'), S5: cut('but', 0, 0.12), S6a: cut('one', 0, 0.12), S6b: cut('two', 0, 0.12),
  S7: cut('that'), S8: cut('then'), S9: cut('so'), S10: cut('not'), S11: cut('they'), S12: cut("it's"), S13: cut('and', 2), S14: cut('so', 1),
};
// the loop: S14's swing lands on the frame after the last one (= S1 frame 0), a beat after "wins?"
export const END14 = Math.round((TE('wins', 2) + 0.25) * FPS) / FPS;
export const FRAMES14 = Math.round(END14 * FPS);

// ---------- S1 / S14: 28 mm, knee height. Frame 0 = contact: the katana edge on Gus's breastplate, spark at x 55 % y 48 %.
// Gus right (48 % tall) slightly nearer; Vik left (68 % tall, full lunge); Nik on the hay bale behind, between them.
export const S1 = {gus: {x: 0, d: -95, sGus: 2.97}, vik: {d: 0, fx: 0.14, s: 2.2}, nik: {x: -120, d: 1250}, spark: {sx: 0.55 * W, sy: 0.48 * H}};
export const S1cam = L(frameOn({x: S1.gus.x, y: -120, d: S1.gus.d}, {sx: 0.76 * W, sy: 0.41 * H, scale: S1.gus.sGus}, {mm: 28, h: 170, N: 5.6, focus: 0}));
const S1Vd = dAt(S1cam, S1.vik.s);
export const S1V = {x: xAt(S1cam, S1.vik.fx * W, S1Vd), d: S1Vd};
// impact at 0 (16 px), then travel 12 % toward Vik as he recoils (0.14 → 0.74 s). S14 (negative t) starts on that
// wider framing and travels back onto the contact framing, landing 2 frames before the hit (it rides the swing in), so the loop cut is invisible.
const S1wide = {...S1cam, cx: S1cam.cx - (0.2 * W) / scaleAt(S1cam, 0)};
export const S1move = path(S1wide, [[-0.27, S1cam, 0.22], [0.14, S1wide, 0.6]]);

// ---------- S3: 35 mm, waist height, side on. Three sword-to-sword hits (right, left, up), one every ~0.6 s; on "gone"
// the knight's sword flips out, spins 1.5 turns and sticks in the sand at x 85 %.
export const S3 = {vik: {x: -350, d: 0}, gus: {x: 280, d: 0}, hits: [0.55, 1.15, 1.75], gone: 2.25, stick: {fx: 0.85}};
export const S3cam = L(frameOn({x: -95, y: -260, d: 0}, {sx: 0.5 * W, sy: 0.55 * H, scale: 1.2}, {mm: 35, h: 330, N: 4, focus: 0}));

// ---------- S8: 28 mm, LOW. Gus walks in from the right (3 heavy steps), Vik swings weakly, Gus turns and sits on him.
export const S8 = {vik: {x: 0, d: 0}, gus0: {x: 355, d: 40}, step: 50, sitX: -25, steps: [0.2, 0.55, 0.9], swing: 1.05, turn: 1.25, sit: T('sits') - (T('then') - 0.1) + 0.03};
export const S8cam = L(frameOn({x: 250, y: -220, d: 0}, {sx: 0.5 * W, sy: 0.62 * H, scale: 1.7}, {mm: 28, h: 120, N: 4, focus: 0}));

export const SHOT_IDS = ['S1', 'S2', 'S2b', 'S3', 'S4', 'S5', 'S6a', 'S6b', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'] as const;
export type ShotId = (typeof SHOT_IDS)[number];
export const shotAt = (t: number): ShotId => {
  let id: ShotId = 'S1';
  for (const s of SHOT_IDS) if (t >= CUTS[s]) id = s;
  return id;
};
export {follow, impact, punch, reveal, travel};
// framing helper with the house look (DOF / haze / bg dim)
export const frameOnX = (p: Parameters<typeof frameOn>[0], at: Parameters<typeof frameOn>[1], lens: Parameters<typeof frameOn>[2]): Cam3 => L(frameOn(p, at, lens));
