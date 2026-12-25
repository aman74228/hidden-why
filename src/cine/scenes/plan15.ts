// Short #15 "They Tried to Bankrupt Him. So He Bought Everything They Sold." (slug 15-price-war). Storyteller tale,
// one narrator (take A + the four holds, 79.65 s), nobody speaks. Every time below comes from the final VO captions.
// Worlds: 'town' (Vik's street, the yard round the corner, the harbour/dock: one continuous ground, x in world units),
// 'shop' (inside Vik's shop), 'hall' (the thirty hats' long table), 'abroad' (the stone harbour across the sea),
// 'works' (1905 workshop and the pull-back).
import {FPS} from '../motion';
import CAPS from '../../captions/15-price-war.json';
export {FRAME, duo, on, L} from '../framing';
import {duo} from '../framing';

export type Wd = {word: string; start: number; end: number; voice?: string};
export const WORDS = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wAt = (w: string, nth = 0) => {
  const x = WORDS.filter((q) => norm(q.word) === w)[nth];
  if (!x) throw new Error(`plan15: no word ${w} #${nth}`);
  return x;
};
// T(word, nth): start of the nth (ZERO-based) occurrence; TE: its end
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;
export const fr = (t: number) => Math.round(t * FPS) / FPS;

// ---------- town layout (x world units; d depth: + = away from the camera) ----------
export const STALL = {x: -360, d: 40}; // the giants' black cart (scene 1, 5, 8)
export const VIK1 = {x: -120, d: 0}; // Vik at the cart
export const SHOP = {x: -40, d: 720}; // Vik's shop front, behind the crowd (orange jars in its window)
export const YARD = {x: -2300}; // round the corner: the washtub
export const DOCK = {x: 2600}; // the mooring post (scene 4); barrel +230, gangplank foot +470, ship +560..
export const BARREL = {x: DOCK.x + 240, d: 30};
export const PLANK = {x: DOCK.x + 470, d: 120}; // where the gangplank meets the dock

// frame 0 and the very last frame: Vik + purse + coins + the tower, the cart top
export const FR1 = duo(VIK1.x - 420, VIK1.x + 260, {maxH: 600});

// ---------- scenes (start times). Hand-overs overlap; hard cuts are listed in CUTS15 ----------
export const SC = {
  s1: 0,
  s2: fr(T('you') - 0.12), // push into a black jar: its crystals become the crystals pouring from Vik's scoop
  sea: fr(T('across') - 0.3), // a jar goes out of the shop window: travel over the water
  hall: fr(T('thirty') - 0.05), // push into a lit window on the far coast: the hall of thirty hats
  door: fr(T('knocking') + 0.12), // HARD CUT on the cane's knock: Vik's shop door
  s3: fr(T('so', 1) - 0.12), // follow the man out of the door: the street, drizzle starts
  s4: fr(T('that') - 0.05), // a raindrop into a puddle: its ripple becomes the harbour water at night
  s5: fr(T('so', 2) - 0.2), // Vik runs up the dock toward us; night turns to morning: scene 1's street
  s6: fr(T('there', 1) - 0.1), // HARD CUT: across the sea
  s7: fr(T('and', 3) - 0.08), // HARD CUT: the real workshop
  s8: fr(T('so', 3) - 0.15), // the pull-back ends in Vik's town
};
export const END = fr(WORDS[WORDS.length - 1].end + 0.2); // "more." + a beat: the next frame is frame 0
export const FRAMES = Math.round(END * FPS);
export const ORDER = ['s1', 's2', 'sea', 'hall', 'door', 's3', 's4', 's5', 's6', 's7', 's8'] as const;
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

// every hard cut, with its reason (DIRECTOR: at most 8; brief: at most 5, never because a sentence starts)
export const CUTS15: {at: number; into: string; why: string}[] = [
  {at: SC.door, into: "Vik's shop door", why: 'brief: cut on the cane knocking (a new place: the hall across the sea → his door)'},
  {at: SC.s6, into: 'across the sea', why: 'brief: hard cut into scene 6 ("There,": the jars arrive abroad)'},
  {at: SC.s7, into: 'the real workshop, 1905', why: 'brief: hard cut into scene 7 (from the tale to what really happened)'},
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
