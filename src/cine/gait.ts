// The walk and the run (since #17). ONE gait for every character. Never build legs from "leftmost / rightmost foot":
// that is a limp (the legs never pass each other). Here each leg keeps its identity, so they cross once per step.
//  u = distance in steps (0..n). Foot i lands one half stance ahead of the hips, stays planted (0 slip) while the body
//  rolls over it, peels off heel first, folds, swings past the other leg, and lands heel first.
//  walk: hips lowest at contact, highest when the legs pass. run: hips lowest on the planted foot, both feet off the
//  ground between steps. The body moves at a steady speed; it eases only at the start and the stop, never per step.
import {type Leg, SPEC} from '../flatgeo/Rig';
import type {P, Who} from '../flatgeo/style';

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ss = (k: number) => { const x = c01(k); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export type Seg = [number, number, number, number?]; // [t0, x1, steps, s per step]
export type GaitO = {who?: Who; run?: boolean; w?: number; stop?: boolean; deep?: boolean}; // stop: false = still at full speed at the end; deep (opt-in, #17): a long run stride crouches the hips by what the legs need to reach (default off: unchanged)
export const legLen = (who: Who) => SPEC[who].thigh + SPEC[who].shin;
// how many steps this distance needs for this character (a natural walk step is 0.68 of the leg, a run step 1.9)
export const stepsFor = (who: Who, dist: number, run = false) => Math.max(1, Math.round(Math.abs(dist) / (legLen(who) * (run ? 1.9 : 0.68))));

// distance travelled (0..1) with a short speed-up and slow-down
const profile = (q: number, T: number, stop: boolean) => {
  const a = Math.min(0.22, T / 3), b = stop ? Math.min(0.26, T / 3) : 0, v = 1 / (T - a / 2 - b / 2), x = Math.max(0, Math.min(T, q));
  if (x < a) return (v * x * x) / (2 * a);
  if (x <= T - b) return v * (x - a / 2);
  const r = T - x;
  return 1 - (v * r * r) / (2 * b);
};
export const gait = (t: number, x0: number, segs: Seg[], o: GaitO = {}) => {
  const who = o.who ?? 'vik', L = legLen(who), run = Boolean(o.run), w = o.w ?? 16 * (L / 238), fl = SPEC[who].legW1 * 1.5;
  let from = x0, seg = segs[0];
  for (let i = 0; i < segs.length; i++) { if (t >= segs[i][0]) { if (i > 0) from = segs[i - 1][1]; seg = segs[i]; } }
  const [t0, x1, n, dur = 0.32] = seg, T = n * dur, dir: 1 | -1 = x1 >= from ? 1 : -1;
  const step = Math.abs(x1 - from) / n, u = n * profile(t - t0, T, o.stop !== false), s = run ? 0.33 : 0.56; // half stance, in steps
  const env = ss((t - t0 + 0.04) / 0.18) * (1 - (o.stop === false ? 0 : ss((t - (t0 + T) + 0.16) / 0.26)));
  // ---- one foot at u: its place along the path (px from the start), height, pitch (deg, + = heel up / toe down)
  const foot = (f: 0 | 1) => {
    let pos = f === 0 ? -w : w, y = 0, pitch = 0; // at rest: foot 0 behind, so it steps first
    for (let i = f; i <= n; i += 2) { // step i swings this foot from i-1 to i+1 (the last one closes the stance beside the other)
      const last = i === n, a = i === 0 ? 0 : i - 1 + s, b = last ? n - 0.02 : i + 1 - s;
      const to = last ? n * step - w : (i + 1) * step + (i === n - 1 ? w : 0);
      if (u <= a) { // planted; the heel peels in the last part of the stance, turning over the toe
        const p = i === 0 ? 0 : c01((u - (a - 0.34)) / 0.34) ** 1.6 * (run ? 34 : 30);
        const r = (p * Math.PI) / 180;
        return {x: pos + fl * (1 - Math.cos(r)), y: y - fl * Math.sin(r) * 0.9, pitch: pitch + p * env, planted: p < 4};
      }
      const k = c01((u - a) / (b - a));
      if (k < 1) {
        const off = i === 0 ? 0 : run ? 34 : 30, r = (off * Math.PI) / 180;
        const sx = pos + fl * (1 - Math.cos(r)), sy = -fl * Math.sin(r) * 0.9;
        const m = Math.sin(Math.PI * Math.pow(k, run ? 0.72 : 0.8));
        const lift = (last ? 0.07 : run ? 0.42 : 0.13) * L;
        const pi = k < 0.3 ? lerp(off, run ? 62 : 38, k / 0.3) : k < 0.8 ? lerp(run ? 62 : 38, -16, ss((k - 0.3) / 0.5)) : last ? lerp(-16, 0, (k - 0.8) / 0.2) : -16;
        return {x: lerp(sx, to, k * 0.55 + ss(k) * 0.45), y: sy * (1 - k) - lift * m, pitch: pi, planted: false};
      }
      pos = to; y = 0;
      if (!last) { const q = c01((u - b) / 0.16); if (q < 1) return {x: pos, y: 0, pitch: -16 * (1 - ss(q)), planted: true}; }
    }
    return {x: pos, y: 0, pitch: 0, planted: true};
  };
  const A = foot(0), B = foot(1), body = u * step;
  const half = Math.min(0.94 * L, s * step), need = L - Math.sqrt(L * L - half * half); // a long step needs lower hips
  const c = Math.sin(Math.PI * u) ** 2; // 0 = legs passing, 1 = contact
  const dip = env * (run ? 0.09 * L * (1 - c) - 0.05 * L * c + 0.05 * L + (o.deep ? need * ss((t - t0) / 0.45) : 0) : 0.012 * L + need * lerp(0.2, 0.8, c));
  const leg = (q: {x: number; y: number; pitch: number}): Leg => ({hip: 0, knee: 0, foot: [dir * (q.x - body), q.y] as P, pitch: dir * q.pitch});
  // swing: +1 = leg L is forward (contact), -1 = leg R forward. The arms go the other way.
  const swing = Math.sin(Math.PI * u) * env, x = from + dir * body;
  return {x, lift: 0, dip, moving: env > 0.02 ? 1 : 0, u, env, swing, dir, run, step, planted: [A.planted, B.planted] as const,
    footX: [from + dir * A.x, from + dir * B.x] as const, legs: {legL: leg(A), legR: leg(B)},
    lean: dir * env * (run ? 13 : 4), spine: dir * env * (run ? 5 : 1.5) + 1.6 * swing, nod: -env * (run ? 3 : 1.4) * Math.cos(2 * Math.PI * u)};
};
export type Gait = ReturnType<typeof gait>;
// free arms: opposite to the legs, elbows bent the way the body goes (a run: 85 deg)
// k (opt-in, default 1): scales the swing, e.g. a smaller swing on a stair
export const gaitArm = (g: Gait, side: -1 | 1, k = 1) => {
  const f = (side < 0 ? -1 : 1) * g.swing * k, out = side * g.dir; // f > 0: this arm is forward
  return {sh: out * f * (g.run ? 46 : 26) + 6 * (1 - g.env), el: out * (g.run ? 82 : 16 + 12 * Math.max(0, f)) * g.env + 10 * (1 - g.env), hand: (g.run ? 'fist' : undefined) as 'fist' | undefined};
};
