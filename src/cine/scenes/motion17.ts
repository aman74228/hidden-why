// #17 easing (since the Part 1 rebuild): quintic "smootherstep". Its speed AND acceleration are zero at both ends and the
// acceleration never changes suddenly in the middle, so nothing starts, stops or turns round all at once
// (motion.tsx flags a jerk spike). The older eases (cubic in/out, smoothstep, EASE.inOut) step their acceleration at the
// ends or the midpoint: fine for slow moves, a visible jolt in fast ones.
export const q5 = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * x * (x * (6 * x - 15) + 10); };
export const sm = (t: number, a: number, b: number) => q5((t - a) / (b - a));
export const ease = q5;

// ---- one continuous path for a hand (since the Part 1 rebuild) -------------------------------------------------------
// keys in time order; each eases the hand from WHEREVER it is at that moment to a live target (a function: a prop that
// moves, a head that turns), so a new key never resets the hand and nothing jumps. ease defaults to q5.
type P2 = [number, number];
// via: a control point the hand curves past (a quadratic Bezier), e.g. out in front of the shoulder instead of through it
export type HandKey = {t: number; d: number; to: () => P2; e?: (k: number) => number; free?: boolean; via?: () => P2};
export const chain = (t: number, start: P2, keys: HandKey[]): {p: P2; last: number; k: number} => {
  let p = start, last = -1, k = 1;
  for (let i = 0; i < keys.length; i++) {
    const q = keys[i];
    if (t <= q.t) break;
    k = (q.e ?? q5)(Math.min(1, (t - q.t) / q.d));
    const to = q.to();
    if (q.via) { const c = q.via(), u = 1 - k; p = [u * u * p[0] + 2 * u * k * c[0] + k * k * to[0], u * u * p[1] + 2 * u * k * c[1] + k * k * to[1]]; }
    else p = [p[0] + (to[0] - p[0]) * k, p[1] + (to[1] - p[1]) * k];
    last = i;
  }
  return {p, last, k};
};
export const easeIn3 = (k: number) => Math.max(0, Math.min(1, k)) ** 3; // into a hit: starts gently, lands at full speed
