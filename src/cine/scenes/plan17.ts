// Short #17 "He Sold the Eiffel Tower. Then He Sold It Again." (slug 17-eiffel). Storyteller tale, one narrator
// (one take, eleven_v4 Charlie, five holds, 76.2 s), nobody speaks. Every time below comes from the final VO captions.
import {FPS} from '../motion';
import CAPS from '../../captions/17-eiffel.json';
import {FRAME} from '../framing';
export {FRAME, duo, on, L} from '../framing';

export type Wd = {word: string; start: number; end: number};
export const WORDS = CAPS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wAt = (w: string, nth = 0) => {
  const x = WORDS.filter((q) => norm(q.word) === w)[nth];
  if (!x) throw new Error(`plan17: no word ${w} #${nth}`);
  return x;
};
// T(word, nth): start of the nth (ZERO-based) occurrence; TE: its end
export const T = (w: string, nth = 0) => wAt(w, nth).start;
export const TE = (w: string, nth = 0) => wAt(w, nth).end;
export const fr = (t: number) => Math.round(t * FPS) / FPS;

// ---------- scenes (start times). Hand-overs overlap; hard cuts are listed in CUTS17 ----------
export const SC = {
  s1: 0,
  s2: fr(T('you') - 0.12), // a rust flake falls to the lens and becomes a rivet on the new tower (1889)
  s3: fr(T('told') - 0.3), // the last envelope opens: inside it, the hotel room
  s4: fr(T('vik', 3) - 0.05), // HARD CUT (brief): "Vik ran" — suitcase, platform, train
  shame: fr(T('poor') - 0.12), // HARD CUT (brief): Paris, the police-station door
  s5: fr(T('so', 2) - 0.08), // the newspaper on the kiosk folds shut = the hotel door swinging open
  s6: fr(T('now', 1) - 0.05), // HARD CUT (brief): the card, the ferry
  s7: fr(T('so', 3) - 0.12), // the red book lands, opens: the tower pops up
  loop: 0, // set below: the last beat = scene 1's pre-roll (Vik swings up the ladder with the sign)
};
export const END = fr(WORDS[WORDS.length - 1].end + 0.25);
export const FRAMES = Math.round(END * FPS);
// the caption's height (fraction of the frame) for a caption starting at t0: lower while a face would sit under it
// ("city's scrap dealers" under the letter hand-off; the crane up the stair, faces passing down the frame)
export const CAP_AT = (t0: number) => (t0 > 71.0 && t0 < 71.9 ? 0.645 : t0 > 69.5 && t0 < 71.0 ? 0.85 : t0 > 63.8 && t0 < 69.5 ? 0.87 : (t0 > 20 && t0 < 21.2) || (t0 > 22.15 && t0 < 26.0) ? 0.855 : t0 > 51.65 && t0 < 52.2 ? 0.63 : t0 > 48.6 && t0 < 53.0 ? 0.86 : FRAME.caption); // 48.6-53: off Nik waiting under Gus (below him; up while the camera comes down to him)
SC.loop = fr(END - 0.6);
export const ORDER = ['s1', 's2', 's3', 's4', 'shame', 's5', 's6', 's7', 'loop'] as const;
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

// every hard cut, with its reason (brief: into 4, into the police-station beat, into 6; at most three more)
export const CUTS17: {at: number; into: string; why: string}[] = [
  {at: SC.s4, into: 'the platform, the train', why: 'brief: hard cut into scene 4 on "Vik ran"'},
  {at: SC.shame, into: 'the police-station door', why: 'brief: hard cut into the police-station beat'},
  {at: SC.s6, into: 'the card, the ferry', why: 'brief: hard cut into scene 6'},
  {at: SC.loop, into: 'Vik on the ladder (frame 0)', why: 'the loop: he swings up the ladder with the sign; the last frame is frame 0'},
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
