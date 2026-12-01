// Reusable motion helpers for the peg-doll style: springs, camera keys, bob,
// blink, squash pulses and mouth flaps driven by word timings.
import {spring} from 'remotion';

export const FPS = 30;
export type WordT = {word: string; start: number; end: number; line?: number};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeInOut = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);

// Sticker pop: springy overshoot, ~6 frames to first peak. 0 before `at`.
export const pop = (t: number, at: number, cfg = {damping: 9, stiffness: 320, mass: 0.6}) =>
  t < at ? 0 : spring({frame: (t - at) * FPS, fps: FPS, config: cfg});

// Smooth 0..1 ramp over [a, b]
export const ramp = (t: number, a: number, b: number, ease = easeInOut) => ease((t - a) / Math.max(1e-6, b - a));

// Camera keyframes: [t, x, y, zoom]; eased between keys. Never stops: callers add drift.
export type CamKey = [number, number, number, number];
export type Cam = {x: number; y: number; z: number};
export const camAt = (keys: CamKey[], t: number, ease: (k: number) => number = (k) => k): Cam => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2], z: keys[0][3]};
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, x0, y0, z0] = keys[i];
    const [t1, x1, y1, z1] = keys[i + 1];
    if (t <= t1) {
      const k = ease((t - t0) / (t1 - t0));
      return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: z0 * Math.pow(z1 / z0, k)};
    }
  }
  const l = keys[keys.length - 1];
  return {x: l[1], y: l[2], z: l[3]};
};

// Idle bob ±2% (squash value around 1)
export const bob = (t: number, phase = 0, amp = 0.02, hz = 0.9) => 1 + amp * Math.sin(2 * Math.PI * hz * t + phase);

// Squash-and-stretch pulse on key words: stretch first, then damped wobble.
export const pulse = (t: number, times: number[], amp = 0.12) =>
  times.reduce((acc, at) => {
    const d = t - at;
    if (d < 0 || d > 1) return acc;
    return acc + amp * Math.exp(-6 * d) * Math.sin(2 * Math.PI * 3 * d);
  }, 0);

// Blink every 3–5 s (deterministic per seed), 4 frames closed-ish.
export const blink = (t: number, seed = 0) => {
  const period = 3 + ((seed * 7) % 5) * 0.4; // 3.0–4.6 s
  const local = (t + seed * 1.37) % period;
  const d = local - (period - 0.15);
  if (d < 0) return 0;
  return Math.sin((Math.PI * d) / 0.15);
};

// Mouth flap from word timings: a flap per ~syllable, quantised to cut-out mouth shapes.
export const mouthFlap = (t: number, words: WordT[]) => {
  const w = words.find((x) => t >= x.start && t < x.end);
  if (!w) return 0;
  const dur = Math.max(0.08, w.end - w.start);
  const n = Math.max(1, Math.round(dur / 0.16));
  const v = Math.abs(Math.sin((Math.PI * n * (t - w.start)) / dur));
  return v > 0.66 ? 1 : v > 0.25 ? 0.55 : 0.12;
};

export const wordAt = (words: WordT[], text: string, line?: number) => {
  const w = words.find((x) => x.word.toLowerCase().replace(/[^a-z0-9']/g, '') === text && (line === undefined || x.line === line));
  if (!w) throw new Error(`word not found: ${text}`);
  return w;
};
