// "What if…" peg-doll template: shot-list format (src/shots/<slug>.json, kind "pegdoll").
// The same file feeds scripts/mix.py (durations + sfx), scripts/qa/sheet.py and
// scripts/whatif_check.py (build checks), so timings live in one place.
import type React from 'react';
import type {CamKey} from '../motion';
import type {PegHands, PegName, PegPose} from '../PegDoll';

// A time cue: seconds, or a word from the VO captions.
//   "bet"          start of the first word "bet"
//   "bet#2"        start of its 2nd occurrence
//   "breath.end"   end of that word
//   "S3" / "S3.end" start / end of shot S3
//   "+0.2" suffix  offset in seconds, e.g. "bet+0.1"
export type Cue = number | string;

export type CardSpec = {
  label?: string; // small upper label (accent colour)
  word: string; // big lower word; "\n" for a second line
  at: Cue; // pops in on this cue
  until: Cue; // gone at this cue (hard off, no fade)
  y?: number; // vertical centre, fraction of frame height (default 0.12)
};

export type ShotSpec = {
  id: string;
  duration: number; // seconds; cut on sentence boundaries
  beat?: 'hook' | 'bet' | 'attempt' | 'setup' | 'demo' | 'turn' | 'payoff' | 'loop';
  // camera keys [k, x, y, zoom] with k = 0..1 through the shot (re-time without editing keys)
  cam: CamKey[];
  ease?: 'linear' | 'inOut' | 'out';
  sfx?: {name: string; at?: number; dur?: number; gain?: number}[]; // read by scripts/mix.py
  note?: string;
};

export type WhatIfList = {
  slug: string;
  title: string;
  kind: 'pegdoll';
  set: 'backyard';
  payoffHold: number; // 0.5: hold the payoff, then hard cut (loops into frame 0)
  loop: boolean; // true: the last shot ends on shot 1's opening framing (checked)
  hook: {text: string; card: string}; // text = the VO's first words (≤6); card = on-screen version
  bet: {at: Cue; stake: string; label?: string; until?: Cue; lostAt?: Cue}; // stake card; LOST stamp at lostAt
  firstAttempt: Cue; // when the first attempt is visible (check: ≤8 s)
  cards: CardSpec[]; // numbers, dates, sizes: always on a card over the action
  shots: ShotSpec[];
  musicDip?: unknown[]; // not allowed mid-video (checked)
};

export type Word = {word: string; start: number; end: number; voice?: string};

// One doll on stage, in lawn-layer world units (feet at y = 0).
export type Doll = {
  who: PegName;
  x: number;
  y?: number;
  pose: PegPose;
  mouth?: number; // leave undefined to auto lip-flap from the VO (voice = Nik/Vik/Gus)
  look?: number;
  hands?: PegHands;
  handsPop?: number;
  puff?: number;
  squash?: number;
  tilt?: number;
  seed: number;
};

export type SceneCtx = {
  t: number; // seconds into the Short
  shot: ShotSpec;
  k: number; // 0..1 progress through the shot
  T: (c: Cue) => number; // resolve a cue to seconds
  words: Word[];
};

// What a Short draws at time t. `back`/`front` sit in the lawn layer (world units)
// behind/in front of the dolls; `overlay` is screen-space (1080×1920) above the grain.
export type SceneFrame = {dolls: Doll[]; back?: React.ReactNode; front?: React.ReactNode; overlay?: React.ReactNode};
export type WhatIfScene = (ctx: SceneCtx) => SceneFrame;
