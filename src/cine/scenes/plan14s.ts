// Short #14 story version "He Spent Everything on Armor" — scene plan (GATE: story reel + scene 4).
// One narrator, nobody speaks. Every time below comes from the final VO (take B + the four holds, 74.19 s).
// World (village set, one continuous ground, x in world units): FX forge · HX harbour · PX the test post field.
// The duel reuses Sam14's shots S6a / S6b / S8 (tiltyard ring) time-shifted so the contacts land on "slid" / "Twice" / "sat".
import {Cam3, W, frameOn} from '../camera';
import {FPS} from '../motion';
import {CUTS as OLD, S8 as OLD_S8, T as TOLD} from './plan14';
import CAPS from '../../captions/14-samurai-armour.json';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wAt = (w: string, nth = 0) => {
  const x = WORDS.filter((q) => norm(q.word) === w)[nth];
  if (!x) throw new Error(`plan14s: no word ${w} #${nth}`);
  return x;
};
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;
export const fr = (t: number) => Math.round(t * FPS) / FPS;

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.08};
export const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
export const FRAME = {cardY: 0.12, headTop: 0.2, feet: 0.7, caption: 0.78, side: 0.05};
const H = 1920;
export const duo = (x0: number, x1: number, o: {mm?: number; h?: number; maxH?: number; feet?: number; d?: number} = {}): Cam3 => {
  const fit = ((1 - 2 * FRAME.side) * W) / (x1 - x0);
  const tall = (((o.feet ?? FRAME.feet) - FRAME.headTop) * H) / (o.maxH ?? 540);
  return L(frameOn({x: (x0 + x1) / 2, y: 0, d: o.d ?? 0}, {sx: W / 2, sy: (o.feet ?? FRAME.feet) * H, scale: Math.min(fit, tall)}, {mm: o.mm ?? 35, h: o.h ?? 300, N: 4, focus: o.d ?? 0}));
};
// a framing on a point (x, y, d) at screen (sx, sy) and scale
export const on = (x: number, y: number, d: number, sy: number, scale: number, mm = 35, h = 260, sx = 0.5): Cam3 =>
  L(frameOn({x, y, d}, {sx: sx * W, sy: sy * H, scale}, {mm, h, N: 3.2, focus: d}));

// ---------- world layout ----------
export const FX = 0, HX = 1100, PX = -1500; // the post field is on the far side of the village from the harbour
export const POST = {x: PX + 330, d: 0};
export const VIK_SHOOT = {x: PX - 290, d: 0}; // the muzzle stops ~230 short of the shell: you can see the gap he shoots across
// FR1: frame 0 and the very last frame (the loop): Vik + gun + the post, both whole
export const FR1 = duo(PX - 410, PX + 450, {maxH: 560});

// ---------- the duel (Sam14 shots, time-shifted) ----------
const ctA = TOLD('slash') - OLD.S6a + 0.06; // contact inside S6a
const ctB = TOLD('slashes') - OLD.S6b + 0.06; // contact inside S6b
export const DUEL = {
  a: fr(T('slid') - ctA), // S6a starts so its clang lands ON "slid"
  b: fr(T('twice') - ctB), // S6b: the second swing on "Twice"
  c: fr(T('sat') - OLD_S8.sit), // S8: Gus's landing on "sat"
};

// ---------- scenes (start times). Hand-overs overlap; hard cuts are listed in CUTS14S. ----------
export const SC = {
  s1: 0,
  s2: fr(T('you') - 0.15), // smoke -> sea mist
  duel: DUEL.a,
  s4: fr(T('that') - 0.05), // the shell's glint -> the lamp (picture starts under the end of the sit gag)
  s5: fr(T('so') - 0.05), // the lamp flame -> the forge fire
  s6: fr(T('but', 1) - 0.25), // follow Vik from the forge to the harbour (same take into 7)
  store: fr(T('real') - 0.1), // hard cut
  s8: fr(T('by') - 0.1), // hard cut
};
export const END = fr(WORDS[WORDS.length - 1].end + 0.24); // the last "it." + a beat: the next frame is frame 0
export const FRAMES = Math.round(END * FPS);

// every hard cut, with its reason (DIRECTOR: at most 8, never because a sentence starts)
export const CUTS14S: {at: number; into: string; why: string}[] = [
  {at: DUEL.a, into: 'duel 1 (S6a)', why: 'the blade lands ON "slid": cut on the action, into the ring the crowd just formed'},
  {at: DUEL.b, into: 'duel 2 (S6b)', why: 'the second swing on "Twice": cut on the action, reverse angle'},
  {at: DUEL.c, into: 'duel 3 (S8)', why: 'Gus strolls in and sits: a new action needs the low wide (cut on his first step)'},
  {at: SC.store, into: 'storehouse', why: 'brief: hard cut into the storehouse (a new place and time: "Real samurai armour")'},
  {at: SC.s8, into: 'smith\'s door, spring', why: 'brief: hard cut out of the storehouse (time jump "By spring")'},
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
