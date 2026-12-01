// Root/head screen-position trace for the v3 motion test (run via esbuild → node).
import {camAt, project} from '../camera';
import {EASE, FPS} from '../motion';
import {SPEC} from '../../flatgeo/Rig';
import {KEYS, MT_FRAMES, MT_START} from '../scenes/MotionTest08';
import {VIK, vikPoseV3} from '../scenes/vik08';

const out: {frame: number; root: [number, number]; head: [number, number]}[] = [];
for (let f = 0; f < MT_FRAMES; f++) {
  const t = MT_START + f / FPS;
  const cam = camAt(KEYS, t, EASE.inOut);
  const p = vikPoseV3(t, Math.floor(MT_START * FPS + f));
  const r = project(cam, VIK.x, -(p.lift ?? 0), VIK.d);
  // head: neck point carried by root lean + spine bend about the hips, scaled by squash
  const S = SPEC.vik;
  const sq = p.squash ?? 1;
  const lean = ((p.lean ?? 0) * Math.PI) / 180;
  const sp = ((p.spine ?? 0) * Math.PI) / 180;
  const ny = (S.neckY + (p.headNod ?? 0)) * sq;
  const hipY = S.hipY * sq;
  const bx = -Math.sin(sp) * (ny - hipY), by = hipY + Math.cos(sp) * (ny - hipY);
  const hx = bx * Math.cos(lean) - by * Math.sin(lean) / Math.sqrt(sq), hy = bx * Math.sin(lean) + by * Math.cos(lean);
  const h = project(cam, VIK.x + hx, hy - (p.lift ?? 0), VIK.d);
  out.push({frame: f, root: [r.x, r.y], head: [h.x, h.y]});
}
console.log(JSON.stringify(out));
