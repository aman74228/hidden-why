// Cue resolution + shot timing for the What-if template (mirrored in scripts/whatif_check.py).
import {FPS} from '../motion';
import type {Cue, ShotSpec, Word} from './types';

export const shotFrames = (shots: ShotSpec[]) => shots.map((s) => Math.max(1, Math.round(s.duration * FPS)));

export const shotTimes = (shots: ShotSpec[]) => {
  const f = shotFrames(shots);
  let acc = 0;
  return shots.map((s, i) => {
    const from = acc / FPS;
    acc += f[i];
    return {id: s.id, from, to: acc / FPS};
  });
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');

export const makeResolver = (words: Word[], shots: ShotSpec[]) => {
  const times = shotTimes(shots);
  return (c: Cue): number => {
    if (typeof c === 'number') return c;
    const m = /^([^+#.\-]+?)(?:#(\d+))?(\.end)?([+-]\d*\.?\d+)?$/.exec(c.trim());
    if (!m) throw new Error(`bad cue: ${c}`);
    const [, name, nth, end, off] = m;
    const o = off ? parseFloat(off) : 0;
    const sh = times.find((s) => s.id === name);
    if (sh) return (end ? sh.to : sh.from) + o;
    if (name === 'end') return times[times.length - 1].to + o;
    const hits = words.filter((w) => norm(w.word) === norm(name));
    const w = hits[(nth ? parseInt(nth, 10) : 1) - 1];
    if (!w) throw new Error(`cue word not found in VO: ${c}`);
    return (end ? w.end : w.start) + o;
  };
};
