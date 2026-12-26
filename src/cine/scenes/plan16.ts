// Short #16 "He Went Broke. So He Declared Himself Emperor." (slug 16-emperor). Storyteller tale, one narrator
// (take A + four holds, 81.45 s), nobody speaks. Every time below comes from the final VO captions.
// Worlds: 'office' (the newspaper office, scenes 1 and 7), 'harbour' (rice and ships; the pawnshop), 'hill' (the streets
// in clearing fog, the attic), 'cafe' (the café street, evening), 'cell' (the cell and the square), 'dawn' (scene 6).
import {FPS} from '../motion';
import CAPS from '../../captions/16-emperor.json';
export {FRAME, duo, on, L} from '../framing';

export type Wd = {word: string; start: number; end: number};
export const WORDS = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wAt = (w: string, nth = 0) => {
  const x = WORDS.filter((q) => norm(q.word) === w)[nth];
  if (!x) throw new Error(`plan16: no word ${w} #${nth}`);
  return x;
};
// T(word, nth): start of the nth (ZERO-based) occurrence; TE: its end
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;
export const fr = (t: number) => Math.round(t * FPS) / FPS;

// ---------- scenes (start times). Hand-overs overlap; hard cuts are listed in CUTS16 ----------
export const SC = {
  s1: 0,
  s2: fr(T('you') - 0.15), // push into the empty watch-chain loop: it becomes rich Vik's silver chain
  pawn: fr(T('so', 1) - 0.5), // he looks up at the uniform in the pawnshop window; we follow him in
  s3: fr(T('printed') - 0.35), // the press wheel turns over the window's reflection: the press slams
  s4: fr(T('nobody') - 0.22), // the wet note held to the light: match on the note at the first shop door
  s5: fr(T('then', 1) - 0.04), // HARD CUT (brief): the policeman
  s6: fr(T('and', 9) - 0.04), // HARD CUT (brief): pearl dawn, the card
  s7: fr(T('not') - 0.1), // the gust lifts the feather off the cushion
  loop: 0, // set below: the last beat = scene 1's pre-roll (the door bursting)
};
export const END = fr(WORDS[WORDS.length - 1].end + 0.2);
export const FRAMES = Math.round(END * FPS);
SC.loop = fr(END - 0.6);
export const ORDER = ['s1', 's2', 'pawn', 's3', 's4', 's5', 's6', 's7', 'loop'] as const;
export type SceneId = (typeof ORDER)[number];
export const sceneAt = (t: number): SceneId => {
  let id: SceneId = 's1';
  for (const k of ORDER) if (t >= SC[k]) id = k;
  return id;
};
export const sceneEnd = (id: SceneId) => {
  const i = ORDER.indexOf(id);
  return i + 1 < ORDER.length ? SC[ORDER[i + 1]] : END;
};

// every hard cut, with its reason (brief: into 5, into 6, at most three more only if a hand-over fails)
export const CUTS16: {at: number; into: string; why: string}[] = [
  {at: SC.s5, into: 'the arrest', why: 'brief: one hard cut into scene 5'},
  {at: SC.s6, into: 'pearl dawn, the real man', why: 'brief: hard cut into scene 6'},
  {at: SC.loop, into: 'the door bursting (frame 0)', why: 'the loop: the bow ends, the door bursts again: the last frame is frame 0'},
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
