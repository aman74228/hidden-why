// Writes src/shots/13-gorilla.json (the audio/QA shot list) from the visual plan (src/cine/scenes/plan13.ts).
// usage: npx -y tsx scripts/shots13.ts > src/shots/13-gorilla.json
import {SHOTS13, END13, HOLD} from '../src/cine/scenes/plan13';
const ON: Record<string, string[]> = {S1: ['nik'], S2a: ['vik'], S2b: ['vik'], S3: ['vik'], S4a: ['gus', 'vik', 'nik'], S4b: ['vik', 'nik'], S5a: ['gus'], S5b: ['gus'],
  S6: [], S7: ['vik', 'gus'], S8: ['vik', 'gus'], S9: ['vik'], S10: ['vik'], S11: ['vik'], S12a: ['vik', 'gus'], S12b: ['vik'], S13: [], S14: ['vik'], S15: ['nik']};
const shots = SHOTS13.map((s, i) => {
  const t1 = i + 1 < SHOTS13.length ? SHOTS13[i + 1].from : END13;
  return {id: s.id, duration: +(t1 - s.from).toFixed(3), set: 'forest13', sfx: [], onScreen: ON[s.id] ?? []};
});
console.log(JSON.stringify({slug: '13-gorilla', title: '100 Men vs 1 Gorilla?', audio: 'vo/13-gorilla.mp3', kind: 'cine',
  note: 'Audio/QA shot list; the visuals are src/cine/scenes/Gor13.tsx (same cut times, plan13.ts). Cues live in src/audio/13-gorilla.json.', payoffHold: HOLD, shots}, null, 1));
