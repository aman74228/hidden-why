// Grapheme -> viseme lip-sync on the 6 mouth shapes, driven by word timings.
import type {WordT} from '../pegdoll/motion';
import type {Mouth} from './Rig';

const map = (ch: string): Mouth | null => {
  if ('mbp'.includes(ch)) return 'MBP';
  if ('fv'.includes(ch)) return 'FV';
  if ('ou'.includes(ch) || ch === 'w') return 'O';
  if ('ai'.includes(ch) || ch === 'y') return 'AI';
  if (ch === 'e') return 'E';
  if ('tdnlszkgcjxrh'.includes(ch)) return 'E';
  return null;
};

export const visemes = (word: string): Mouth[] => {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  const out: Mouth[] = [];
  for (let i = 0; i < w.length; i++) {
    // digraphs
    if (w.slice(i, i + 2) === 'th') { out.push('E'); i++; continue; }
    if (w.slice(i, i + 2) === 'ee' || w.slice(i, i + 2) === 'ea') { out.push('E'); i++; continue; }
    if (w.slice(i, i + 2) === 'oo' || w.slice(i, i + 2) === 'ou') { out.push('O'); i++; continue; }
    const m = map(w[i]);
    if (!m) continue;
    // consonant 'E' next to a vowel is swallowed by the vowel
    if (m === 'E' && !'e'.includes(w[i]) && out.length && out[out.length - 1] !== 'MBP' && out[out.length - 1] !== 'FV') continue;
    if (out[out.length - 1] !== m) out.push(m);
  }
  return out.length ? out : ['E'];
};

// Mouth at time t for a speaker (t should already be quantised to twos by the caller).
export const lipSync = (t: number, words: WordT[], idle: Mouth = 'rest'): Mouth | null => {
  const w = words.find((x) => t >= x.start && t < x.end);
  if (!w) {
    const next = words.find((x) => x.start > t && x.start - t < 0.09);
    if (next && /^[mbp]/i.test(next.word)) return 'MBP';
    return null;
  }
  const v = visemes(w.word);
  const k = Math.min(v.length - 1, Math.floor(((t - w.start) / Math.max(0.05, w.end - w.start)) * v.length));
  return v[k] ?? idle;
};
