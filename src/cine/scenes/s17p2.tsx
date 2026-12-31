// Short #17, PART 2 (SC.s3 .. SC.s4, 21.23 – 38.03 s): THE ROOM, upstairs in the Grand Hotel of the one street (no cut,
// no separate set). This file holds the room's places, props and timing; the actors carry on from Part 1 in s17p1.tsx
// (one scene function, one camera path).
//
// The room's floor has the stairwell in it (Part 1 shows the stair), so it is staged in two halves:
//   LEFT of the stairwell: the long table (front, d 104) with the lamp at its right end; behind it Vik (d 124) and the
//   dealer who was already waiting (d3, d 127).
//   RIGHT of the stairwell: the landing, where the three dealers from the street stop in the order they come up (the
//   first goes furthest: yd, then d1, then d2), so nobody walks past anybody.
// The doubter is yd (the young dealer who hugs the key in frame 0): the last one up, nearest the table and its lamp. Vik walks along the landing behind the stairwell
// (d 122, over a strip of floor drawn there) from the stair's top to his place.
import React from 'react';
import {P, rrectD} from '../../flatgeo/style';
import {C17P, CashEnvelope, HotelTable, LampGlow, Scale17, TableLamp} from '../props17';
import {ST} from '../street17';
import {Prop16} from './kit16';
import {T, TE, lerp} from './plan17';
import {sm} from './motion17';

// ---------- places (world x; y relative to the room's floor F unless noted) ----------
export const F = ST.floorY; // the room's floor (world y)
export const RM = {
  X0: 1840, X1: 2450, TOP: -205, // the long table (its top 205 above the floor)
  VIK: 1992, END: 2345, // Vik's place behind the table; two steps to its right end for the palm (past the lamp)
  MX: 2105, SCX: 2190, LX: 2315, // the model tower, the scale, the lamp (lighting the faces at the table's end)
  PALM: 2488, // Vik's open palm: just past the table's end, below its top
  D3X: 1860, // the dealer who was already waiting
  SPOT: {d2: 2815, d1: 2765, yd: 2625} as Record<string, number>, // the landing, right of the stairwell
};
export const D_TABLE = 104, D_DARK = 100, D_GLOW = 99, D_STRIP = 124;
export const D_UP = {vik: 124, d3: 127, climb: 114.5, vikClimb: 119} as const; // the climbers are behind the stair wall (113)
export const MS = 0.1, SCK = 0.5;
export const PLAT = RM.TOP - 290 * SCK; // the scale's platform (local y)
export const LEGH = 650 * MS;

// ---------- timing (from the voice) ----------
export const SH0 = T('secret') - 0.15; // Vik, stopped on the stair, looks down at them: a finger to his lips ("secret")
export const SH1 = T('secret') + 0.55;
export const LIFT1 = T('seven') + 0.7, PUT1 = T('tons') + 0.12, LIFT2 = LIFT1, PUT2 = PUT1; // one action: both pieces at once, one in each hand // the model onto the scale
export const GASP = T('tons') + 0.2;
export const UPS = [T('highest') - 0.04, T('highest') + 0.16, T('bidder') - 0.02, T('bidder') + 0.2]; // d3 yd d1 d2: hands up in turn
export const DOWN = T('and', 3) - 0.08;
export const LIP0 = T('not') - 0.06, LIPS = [LIP0 + 0.3, LIP0 + 0.5, LIP0 + 0.7, LIP0 + 0.9]; // fingers to lips in turn
export const LIPEND = T('one') + 0.1;
export const DOUBT0 = T('one') + 0.02, SEAL = T('smelled') + 0.05, ATVIK = T('trick') - 0.02;
export const WALK_END = T('so', 1) - 0.06; // Vik: one step to the table's end
export const DOOR0 = T('did') - 0.02, DOOR1 = T('clever') + 0.08; // he glances down the stairwell: nobody coming
export const PALM0 = T('he', 2) - 0.2, RUB0 = T('asked') + 0.05; // he asked for a bribe
export const LOOKS = [T('bribe') + 0.08, TE('bribe') + 0.32, T('and', 4) + 0.06]; // palm, letter, palm
export const RELAX = T('relaxed') + 0.02, SMILE = RELAX + 0.25;
export const CASH0 = T('who') - 0.1, CASH1 = CASH0 + 0.4, SLIDE0 = T('real') - 0.04, SLIDE1 = T('official') + 0.12, TAKE = SLIDE1 + 0.1, POCKET = T('crooked') + 0.08;
export const TIPHAT = T('paid') - 0.12;

// ---------- the model tower: its top piece and its legs, from the plinth to the scale ----------
export const piece = (t: number, which: 'up' | 'legs'): {p: P; held: boolean; k: number} => {
  const [l0, p0] = which === 'up' ? [LIFT1, PUT1] : [LIFT2, PUT2];
  const home: P = [RM.MX, RM.TOP - 24 - (which === 'up' ? LEGH : 0)];
  const dest: P = which === 'up' ? [RM.SCX + 30, PLAT - LEGH + 2] : [RM.SCX - 34, PLAT];
  const k = sm(t, l0 + 0.06, p0);
  const arc = Math.sin(Math.PI * k) * 26; // a low carry
  return {p: [lerp(home[0], dest[0], k), lerp(home[1], dest[1], k) - arc], held: t > l0 && t < p0 + 0.06, k};
};
export const scaleV = (t: number) => {
  const a = t > PUT1 ? 0.36 * (1 + 0.25 * Math.exp(-6 * (t - PUT1)) * Math.cos(16 * (t - PUT1))) : 0;
  const b = t > PUT2 ? 0.64 * (1 - Math.exp(-5 * (t - PUT2)) * Math.cos(11 * (t - PUT2))) : 0;
  return Math.min(1.08, a + b);
};
const BR = '#9A6A3E', BRD = '#6E4628';
const ModelLegs: React.FC = () => {
  const w = 62, h = LEGH;
  return <g><path d={`M ${-w} 0 Q ${-w * 0.6} ${-h * 0.5} ${-w * 0.5} ${-h} L ${w * 0.5} ${-h} Q ${w * 0.6} ${-h * 0.5} ${w} 0 L ${w * 0.62} 0 Q 0 ${-h * 0.75} ${-w * 0.62} 0 Z`} fill={BR} /><path d={rrectD(-w * 0.62, -h - 8, w * 1.24, 10, 2)} fill={BRD} /></g>;
};
export const ModelTop: React.FC = () => {
  const b = 31, h = 260 * MS * 10 * 0.95;
  return <g><path d={`M ${-b} ${-LEGH} Q ${-b * 0.4} ${-LEGH - h * 0.45} -3 ${-LEGH - h} L 3 ${-LEGH - h} Q ${b * 0.4} ${-LEGH - h * 0.45} ${b} ${-LEGH} Z`} fill={BR} /><path d={rrectD(-b * 0.75, -LEGH - h * 0.42, b * 1.5, 8, 2)} fill={BRD} /><path d={rrectD(-6, -LEGH - h * 0.85, 12, 8, 2)} fill={BRD} /></g>;
};

// ---------- the table, everything on it, the room's light (Z children: plain functions) ----------
// env: the cash envelope on the table (local point) when it is not in a hand
// o.day (opt-in, Part 3): the same room by bright day (no veil, the lamp off); o.noTop: the model's top piece is in someone's hand
export const roomProps = (t: number, o: {env?: P | null; day?: boolean; noTop?: boolean}) => {
  const up = piece(t, 'up'), lg = piece(t, 'legs');
  const w = RM.X1 - RM.X0, cx = (RM.X0 + RM.X1) / 2;
  return (
    <>
      {/* a strip of floor behind the stairwell (the walk from the stair's top to the table), seen through the slab's gap */}
      <Prop16 x={0} y={F} d={D_STRIP} name="strip" lit={false}><path d={rrectD(ST.stairTop - 140, -4, 240, 64, 0)} fill="#B9AA90" /><path d={rrectD(ST.stairTop - 140, -4, 240, 10, 0)} fill="#CFC2A6" /></Prop16>
      <Prop16 x={0} y={F} d={D_TABLE} name="table" lit={false}>
        <g transform={`translate(${cx} 0) scale(1 0.62)`}><HotelTable w={w} /></g>
        <path d={rrectD(RM.MX - 60, RM.TOP - 24, 120, 24, 4)} fill={C17P.woodDk} />
        <g transform={`translate(${RM.SCX} ${RM.TOP}) scale(${SCK})`}><Scale17 v={scaleV(t)} /></g>
        <g transform={`translate(${lg.p[0]} ${lg.p[1]})`}><ModelLegs /></g>
        {o.noTop ? null : <g transform={`translate(${up.p[0]} ${up.p[1] + LEGH})`}><ModelTop /></g>}
        <g transform={`translate(${RM.LX} ${RM.TOP}) scale(0.62)`}><TableLamp /></g>
        {o.env ? <g transform={`translate(${o.env[0]} ${o.env[1]})`}><CashEnvelope w={110} /></g> : null}
      </Prop16>
      {/* the room is dim (the curtains drawn), lit by the one low lamp: a dark veil with a hole of light round the lamp */}
      {o.day ? null : <><Prop16 x={0} y={F} d={D_DARK} name="dark" lit={false}>
        <defs>
          <radialGradient id="roomDark17" cx={RM.LX} cy={RM.TOP - 60} r={900} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#0E2A26" stopOpacity={0} /><stop offset="0.22" stopColor="#0E2A26" stopOpacity={0.1} /><stop offset="0.5" stopColor="#0E2A26" stopOpacity={0.42} /><stop offset="0.8" stopColor="#0B2320" stopOpacity={0.62} /><stop offset="1" stopColor="#0B2320" stopOpacity={0.7} />
          </radialGradient>
        </defs>
        <path d={rrectD(ST.hotL + 40, ST.ceilY - F, ST.hotR - ST.hotL - 80, -(ST.ceilY - F) - 14, 0)} fill="url(#roomDark17)" />
      </Prop16>
      <Prop16 x={RM.LX} y={F + RM.TOP - 100} d={D_GLOW} name="glow" lit={false}><LampGlow id="glow17r" r={620} o={0.46} /></Prop16></>}
    </>
  );
};
