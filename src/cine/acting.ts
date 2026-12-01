// Acting helpers (12 principles): on-twos time, anticipation, overshoot/settle,
// eye darts, weight shifts, overlapping action (offset limbs), follow-through.
export const twos = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);

const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Eye darts: hold a gaze 0.7–1.6 s, snap to a new one in ~2 frames.
export const saccade = (t: number, seed = 0, amt = 0.35): [number, number] => {
  let acc = 0;
  let i = 0;
  while (acc + 0.7 + rnd(i + seed * 31) * 0.9 < t && i < 200) {
    acc += 0.7 + rnd(i + seed * 31) * 0.9;
    i++;
  }
  const k = clamp01((t - acc) / 0.07);
  const cur: [number, number] = [(rnd(i * 2 + seed) - 0.5) * 2 * amt, (rnd(i * 2 + 1 + seed) - 0.5) * amt];
  const prev: [number, number] = i ? [(rnd((i - 1) * 2 + seed) - 0.5) * 2 * amt, (rnd((i - 1) * 2 + 1 + seed) - 0.5) * amt] : cur;
  return [prev[0] + (cur[0] - prev[0]) * k, prev[1] + (cur[1] - prev[1]) * k];
};

// Weight shift in idle: slow lean + hip settle (deg)
export const weightShift = (t: number, seed = 0) => 1.4 * Math.sin(t * 1.25 + seed) + 0.5 * Math.sin(t * 2.9 + seed * 2);

// Breathing 0..1
export const breath = (t: number, seed = 0, rate = 2.3) => 0.5 + 0.5 * Math.sin(t * rate + seed);

// Anticipation wind-up before `at`, then overshoot + settle after it (additive offset, 0 at rest).
export const anticipate = (t: number, at: number, pre = 0.16, windup = 0.18, overshoot = 0.12) => {
  if (t < at - pre) return 0;
  if (t < at) return -windup * smooth((t - (at - pre)) / pre);
  const d = t - at;
  return -windup * Math.exp(-d * 20) + overshoot * Math.exp(-d * 7) * Math.sin(d * 18);
};

// Squash/stretch pulse on a beat: stretch, squash, settle
export const pulse = (t: number, at: number, amp = 0.1) => {
  const d = t - at;
  if (d < 0 || d > 1) return 0;
  return amp * Math.exp(-6 * d) * Math.sin(2 * Math.PI * 3 * d);
};

// Damped follow-through of a driver signal (call with the driver's velocity)
export const follow = (fn: (t: number) => number, t: number, lag = 1 / 12, gain = 1) => (fn(t - lag) - fn(t)) * gain;
