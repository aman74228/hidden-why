// Kinematics of the "explain it in the world" beats for line 4 (pure; QA tools sample it).
import WORDS_RAW from '../../pegdoll/words08.json';
import {bezier} from '../motion';

type Wd = {word: string; start: number; end: number; line?: number};
const WORDS = WORDS_RAW as Wd[];
const w = (s: string, line?: number) => WORDS.find((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === s && (line === undefined || x.line === line))!;
export const BT = {
  oxygen: w('oxygen', 4).start, fifth: w('fifth').start, air: w('air', 4).start, so: w('so').start, vanishes: w('vanishes').start,
  pressure: w('pressure').start, suddenly: w('suddenly').start, drops: w('drops').start,
  like: w('like').start, two: w('two').start, kilometres: w('kilometres').start, mountain: w('mountain').start, blink: w('blink').start,
  ear: w('ear').start, pop: w('pop').start, barbecue: w('barbecue').start,
};

// ---------- a) five gas balloons tied to the picnic table; O2 (1 of 5) pops on "vanishes" ----------
export const BALLOONS = [
  {gas: 'N2', c: '#8FC3D6', x: -830, y: -650},
  {gas: 'N2', c: '#A8D8C8', x: -735, y: -775},
  {gas: 'O2', c: '#F2A33A', x: -640, y: -690},
  {gas: 'N2', c: '#B9C8EE', x: -545, y: -785},
  {gas: 'N2', c: '#9DCFE0', x: -450, y: -655},
];
export const BALLOON_R = 62;
export const TABLE_TIE = {y: -172}; // strings tie to the table top
export const balloonPos = (i: number, t: number) => {
  const b = BALLOONS[i];
  // continuous breeze sway (sines, never noise) + a gust when the air "vanishes"
  const gust = t > BT.vanishes ? 26 * Math.exp(-(t - BT.vanishes) * 2.2) * Math.sin((t - BT.vanishes) * 9) : 0;
  return {x: b.x + 14 * Math.sin(t * 1.1 + i * 1.7) + gust, y: b.y + 9 * Math.sin(t * 1.4 + i * 0.9), rot: 4 * Math.sin(t * 1.1 + i * 1.7 - 0.6)};
};
// O2 wobble (growing from "So"), anticipation squeeze, then gone on "vanishes"
export const o2Squash = (t: number): [number, number] => {
  if (t >= BT.vanishes) return [0, 0];
  const grow = Math.min(1, Math.max(0, (t - BT.so) / 0.35));
  const wob = 0.07 * grow * Math.sin((t - BT.so) * 18);
  const pre = Math.min(1, Math.max(0, (t - (BT.vanishes - 0.1)) / 0.1));
  return [1 + wob + 0.14 * pre, 1 - wob - 0.12 * pre];
};
export const o2Pop = (t: number) => (t - BT.vanishes) / 0.6; // 0..1 burst progress

// ---------- b) brass pressure gauge: 100 % → 79 % with a spring overshoot, landing on "drops" ----------
const G_T0 = BT.drops - 0.22;
export const gaugeValue = (t: number) => {
  if (t < G_T0) return 100;
  const u = t - G_T0;
  return 100 - 21 * (1 - Math.exp(-6 * u) * Math.cos(14 * u));
};

// ---------- c) "two kilometres up a mountain": altitude ruler + a tower of Viks ----------
export const M_PX = 525 / 1.85; // world px per metre (Vik is 1.85 m)
export const MOUNT_FOOT = 1500; // the mountain starts a little to the right of Vik and the ruler
export const SUMMIT = {x: MOUNT_FOOT + 260000, y: -2000 * M_PX};
export const MOUNT_HALF = 260000;
const towerEase = bezier(0.55, 0, 0.45, 1);
export const TOWER_T0 = BT.two;
export const TOWER_T1 = BT.kilometres + 0.2;
export const altitude = (t: number) => {
  const u = Math.min(1, Math.max(0, (t - TOWER_T0) / (TOWER_T1 - TOWER_T0)));
  return 1.85 * Math.pow(2000 / 1.85, towerEase(u));
};
export const vikCount = (t: number) => (altitude(t) >= 1999 ? 1080 : Math.max(1, Math.floor(altitude(t) / 1.85)));

// ---------- Nik pops to the summit on "blink" (2-frame smear) ----------
export const NIK_POP = BT.blink;
