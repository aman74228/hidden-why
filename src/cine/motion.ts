// Motion system (v3): continuous 30 fps transforms, eased key poses with anticipation →
// action → overshoot → settle, overlapping action via per-channel delays, deterministic
// spring physics for secondary motion, and frame-accurate drawing swaps (mouths, blinks).
export const FPS = 30;

// ---------- easing: cubic-bezier (CSS semantics) ----------
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(u) - x;
      const d = dx(u);
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break;
      u -= e / d;
    }
    return sy(Math.min(1, Math.max(0, u)));
  };
};
export const EASE = {
  inOut: bezier(0.65, 0, 0.35, 1), // camera: soft start, soft stop
  out: bezier(0.22, 1, 0.36, 1),
  // anticipation (dips below 0) → action → overshoot (above 1) → settle
  aos: bezier(0.42, -0.32, 0.28, 1.32),
  // gentler anticipation/overshoot for heavy parts (body, spine)
  aosSoft: bezier(0.45, -0.12, 0.32, 1.1),
  // snappy action with overshoot, no anticipation
  snap: bezier(0.2, 0.9, 0.3, 1.25),
  linear: (x: number) => x,
};
export type Ease = (x: number) => number;

// ---------- key poses on numeric channels ----------
export type Channels = Record<string, number>;
export type Key = {t: number; v: Channels; ease?: Ease; dur?: number};
// Each key starts a transition at k.t that lasts k.dur (default 0.3 s = 9 frames) from the previous value.
// Channel groups lag: head leads, body follows 2 frames later, arms 3–4 frames later.
export const DELAY: Record<string, number> = {head: 0, face: 0, root: 2 / FPS, spine: 2 / FPS, armL: 3.5 / FPS, armR: 3 / FPS, legs: 2 / FPS, prop: 1 / FPS};
const groupOf = (ch: string) => ch.split('.')[0];

export const channel = (keys: Key[], ch: string, t: number): number => {
  const tt = t - (DELAY[groupOf(ch)] ?? 0);
  let val: number | undefined;
  for (const k of keys) {
    if (!(ch in k.v)) continue;
    if (val === undefined) {
      val = k.v[ch];
      if (tt < k.t) return val;
      continue;
    }
    if (tt < k.t) break;
    const dur = k.dur ?? 0.3;
    const u = Math.min(1, (tt - k.t) / dur);
    const e = (k.ease ?? EASE.aos)(u);
    val = val + (k.v[ch] - val) * e;
  }
  return val ?? 0;
};
export const channels = (keys: Key[], names: string[], t: number) => Object.fromEntries(names.map((n) => [n, channel(keys, n, t)]));

// ---------- deterministic springs (secondary motion) ----------
// Integrates a damped spring chasing `drive` from `settle` seconds earlier (starting at rest on it),
// so every frame is reproducible without state. Returns the spring position.
export const spring = (drive: (t: number) => number, t: number, o: {k?: number; c?: number; settle?: number} = {}) => {
  const k = o.k ?? 160, c = o.c ?? 12, settle = o.settle ?? 2;
  const dt = 1 / 120;
  let tt = t - settle;
  let x = drive(tt);
  let v = 0;
  while (tt < t) {
    const a = k * (drive(tt) - x) - c * v;
    v += a * dt;
    x += v * dt;
    tt += dt;
  }
  return x;
};
// lag of a spring behind its driver (the "follow-through" offset)
export const lag = (drive: (t: number) => number, t: number, o?: {k?: number; c?: number; settle?: number}) => spring(drive, t, o) - drive(t);

// ---------- smooth idle (continuous sines, never noise, never stepped) ----------
export const idle = (t: number, seed = 0) => ({
  bob: 0.012 * Math.sin(t * 2 * Math.PI * 0.55 + seed), // squash
  sway: 0.9 * Math.sin(t * 2 * Math.PI * 0.27 + seed * 1.7), // lean deg
  breathe: 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.4 + seed),
});

// ---------- drawing swaps (frame-accurate) ----------
// Blink: 3 frames closing, 2 held, 3 opening.
const BLINK = [0.34, 0.67, 1, 1, 1, 0.67, 0.34];
export const blinkLid = (frame: number, at: number[]) => {
  for (const a of at) {
    const f0 = Math.round(a * FPS);
    const i = frame - f0;
    if (i >= 0 && i < BLINK.length) return BLINK[i];
  }
  return 0;
};

// Quantise a per-frame drawing choice so each shape holds ≥ minHold frames (stable, deterministic):
// walks from `startFrame`, which must be a fixed point (e.g. the shot or line start).
export const holdShapes = <T,>(pick: (frame: number) => T, frame: number, startFrame: number, minHold = 2): {cur: T; prev: T; age: number} => {
  let cur = pick(startFrame);
  let prev = cur;
  let since = 0;
  for (let f = startFrame + 1; f <= frame; f++) {
    const want = pick(f);
    if (want !== cur && since + 1 >= minHold) {
      prev = cur;
      cur = want;
      since = 0;
    } else {
      since++;
    }
  }
  return {cur, prev, age: since};
};
