// Camera moves v2: every move has a reason (follow / reveal / punch / impact) and a hold on both sides.
// Slow 3-8 % push-ins are only for a held emotional beat. Use with shot plans: cam: (t) => Cam3.
import {Cam3, H, W, mixCam} from './camera';
import {bezier, spring} from './motion';

const c01 = (v: number) => Math.min(1, Math.max(0, v));
const TRAVEL = bezier(0.6, 0, 0.12, 1); // leaves softly, arrives early, long cushion
export type Move = (t: number) => Cam3;

// hold a -> travel -> hold b. 0.45-0.8 s for a real pan or reveal.
export const travel = (a: Cam3, b: Cam3, at: number, dur = 0.6): Move => (t) => mixCam(a, b, TRAVEL(c01((t - at) / dur)));
// chain several framings in one take: [[time the move starts, framing, duration], ...]
export const path = (first: Cam3, stops: [number, Cam3, number?][]): Move => (t) => {
  let c = first;
  for (const [at, to, dur = 0.6] of stops) if (t > at) c = mixCam(c, to, TRAVEL(c01((t - at) / dur)));
  return c;
};
// tight on the thing, then pull out to show the surprise around it (k = how much wider, 1.6-3)
export const reveal = (tight: Cam3, k: number, at: number, dur = 0.7): Move => travel(tight, {...tight, D: tight.D * k}, at, dur);
// punch in on a word: 18-30 % in 5-7 frames, tiny overshoot, then hold
export const punch = (c: Cam3, k = 1.22, at = 0, dur = 0.2): Move => (t) => {
  const s = spring((x) => (x >= at ? 1 : 0), t, {k: 420 * (0.2 / dur) ** 2, c: 30 * (0.2 / dur), settle: 1.2});
  return {...c, D: c.D / (1 + (k - 1) * s)};
};
// follow a moving subject: the camera is late to start, catches up, and drifts past when the subject stops
export const follow = (c: Cam3, subjectX: (t: number) => number, o: {lead?: number; k?: number; c?: number} = {}): Move => (t) =>
  ({...c, cx: c.cx + spring(subjectX, t, {k: o.k ?? 38, c: o.c ?? 10.5, settle: 3}) - subjectX(0) + (o.lead ?? 0)});
// impact: screen-space kick for a hit, landing or slam. Put it on a <g> around the stage. px at 1080 wide.
export const impact = (t: number, hits: {at: number; amp?: number}[]) => {
  let x = 0, y = 0, r = 0;
  for (const {at, amp = 16} of hits) {
    const d = t - at;
    if (d < 0 || d > 0.6) continue;
    const e = amp * Math.exp(-9 * d);
    y += e * Math.cos(d * 62); x += e * 0.45 * Math.sin(d * 51); r += e * 0.02 * Math.sin(d * 47);
  }
  return `translate(${W / 2 + x} ${H / 2 + y}) rotate(${r}) scale(${1 + Math.hypot(x, y) / 700}) translate(${-W / 2} ${-H / 2})`;
};
