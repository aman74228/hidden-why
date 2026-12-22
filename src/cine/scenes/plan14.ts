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

// ---------- FRAME: the layout every shot uses (fractions of 1080x1920) ----------
//   title card 0.08-0.16 | heads, hair, helmets never above 0.20 | feet on 0.70 | caption 0.78 | below 0.84 = app buttons
//   faces, hands and hilts stay inside x 0.05-0.95 (a blade tip may cross the edge only while it is swinging)
export const FRAME = {cardY: 0.12, headTop: 0.2, feet: 0.7, caption: 0.78, side: 0.05};
// frame a duel: world x0..x1 is everything that must be seen (feet to feet, elbows, hilts); feet land on FRAME.feet
export const duo = (x0: number, x1: number, o: {mm?: number; h?: number; maxH?: number; feet?: number} = {}): Cam3 => {
  const fit = ((1 - 2 * FRAME.side) * W) / (x1 - x0);
  const tall = (((o.feet ?? FRAME.feet) - FRAME.headTop) * H) / (o.maxH ?? 540);
  return L(frameOn({x: (x0 + x1) / 2, y: 0, d: 0}, {sx: W / 2, sy: (o.feet ?? FRAME.feet) * H, scale: Math.min(fit, tall)}, {mm: o.mm ?? 35, h: o.h ?? 300, N: 4, focus: 0}));
};

// ---------- S1 / S14: frame 0 = contact, the katana on Gus's plate. Both fighters whole, title above them. ----------
export const S1 = {gus: {x: 185}, vik: {x: -205}, nik: {x: 30, d: 1150}, hit: {x: 185 - 60, y: -132, a: 122, len: 205}};
export const S1cam = duo(-336, 284);

// ---------- S3: three sword-to-sword hits; the third flicks the knight's sword up; it lands point-down between them. ----------
export const S3 = {vik: {x: -262}, gus: {x: 222}, hits: [0.55, 1.15, 1.75], gone: 1.8, land: 2.62, stickX: 10};
export const S3cam = duo(-388, 320);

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
export {follow, impact, path, punch, reveal, travel};
// framing helper with the house look (DOF / haze / bg dim)
export const frameOnX = (p: Parameters<typeof frameOn>[0], at: Parameters<typeof frameOn>[1], lens: Parameters<typeof frameOn>[2]): Cam3 => L(frameOn(p, at, lens));
