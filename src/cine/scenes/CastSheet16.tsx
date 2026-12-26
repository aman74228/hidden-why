// Short #16: cast sheet (the Emperor, rich and broke Vik, Gus the cook, Nik the newsboy, the policeman, the six
// townspeople, office and café folk, key props) and Gus's turnaround (cook's cap and jacket drawn for the side view).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {FONT} from '../../theme';
import {Dressed16, EXTRA16, Look16} from './costume16';
import {
  BeaverHat, Card16, Parasol, CafeCounter, CafeTable, CellDoor, Desk, Feather, HatStall, HorseTram, Letter, Newspaper, Note, PawnWindow, Press, RiceHeap, Sack, SailShip, ToyPress, Cushion, Mouse,
} from '../props16';

const Label: React.FC<{x: number; y: number; s: string; c?: string}> = ({x, y, s, c = '#FFFFFF'}) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={c}>{s}</text>;
const ROW1: {look: Look16; label: string; fb?: number; ep?: number}[] = [
  {look: 'emp', label: 'Vik · Emperor', fb: 14, ep: 18}, {look: 'rich', label: 'Vik · rich'}, {look: 'shirt', label: 'Vik · broke'}, {look: 'gus', label: 'Gus · cook'}, {look: 'nik', label: 'Nik · newsboy'},
  {look: 'cop', label: 'the new policeman'}, {look: 'norton', label: 'Norton (from behind)'},
];
const ROW2: {look: Look16; label: string}[] = [
  {look: 'lady', label: 'lady · parasol'}, {look: 'dock', label: 'dock worker'}, {look: 'chin', label: 'shopkeeper'}, {look: 'baker', label: 'baker'}, {look: 'banker', label: 'banker'}, {look: 'gran', label: 'grandmother'},
  {look: 'ed', label: 'editor'}, {look: 'pr1', label: 'printer'}, {look: 'pr2', label: 'printer'}, {look: 'own1', label: 'café owner'}, {look: 'own2', label: 'café owner'},
];
export const CastSheet16: React.FC = () => (
  <AbsoluteFill style={{background: '#2E3E5A'}}>
    <svg width={2400} height={1500} viewBox="0 0 2400 1500">
      <FlatDefs extra={EXTRA16} />
      <text x={40} y={56} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#F2A33A">#16 emperor · cast, costumes, the six townspeople, props · gold only on the Emperor and his notes</text>
      <GusSideCtx.Provider value>
        {ROW1.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${180 + i * 310} 560) scale(0.74)`}>
              <Dressed16 look={c.look} pose={{turn: c.look === 'norton' ? Math.PI : 0.25, eyes: c.look === 'emp' ? 'half' : 'open', mouth: 'smirk', breathe: 0.5, headNod: c.look === 'emp' ? -5 : 0, armL: {sh: 10, el: 8}, armR: {sh: 10, el: 8}}} x={{fb: c.fb, ep: c.ep}} shadow />
            </g>
            <Label x={180 + i * 310} y={590} s={c.label} />
          </g>
        ))}
        {ROW2.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${130 + i * 212} 1010) scale(0.56)`}><Dressed16 look={c.look} pose={{turn: -0.25, eyes: 'open', mouth: i % 2 ? 'AI' : 'smirk', breathe: 0.5, armL: {sh: 12, el: 10}, armR: c.look === 'lady' ? {sh: 30, el: 70, hand: 'fist', hand2: 'grip'} : {sh: 12, el: 10}}} holdR={c.look === 'lady' ? <Parasol a={-10} /> : undefined} shadow /></g>
            <Label x={130 + i * 212} y={1040} s={c.label} />
          </g>
        ))}
      </GusSideCtx.Provider>
      {/* props: one band along the bottom */}
      <path d="M 0 1090 L 2400 1090" stroke="#F2A33A" strokeWidth={3} opacity={0.5} />
      <g transform="translate(130 1400) scale(0.36)"><Press a={20} /></g>
      <g transform="translate(330 1250)"><Newspaper w={120} /></g>
      <g transform="translate(330 1420)"><Letter w={90} /></g>
      <g transform="translate(520 1320)"><Note w={170} /></g>
      <g transform="translate(520 1440) scale(0.62)"><Card16 /></g>
      <g transform="translate(720 1440) scale(0.55)"><Sack /></g>
      <g transform="translate(830 1440) scale(0.55)"><RiceHeap v={0.8} /></g>
      <g transform="translate(1000 1440) scale(0.2)"><SailShip /></g>
      <g transform="translate(1240 1440) scale(0.3)"><HorseTram /></g>
      <g transform="translate(1440 1440) scale(0.33)"><PawnWindow /></g>
      <g transform="translate(1600 1440) scale(0.5)"><HatStall /></g>
      <g transform="translate(1730 1440) scale(0.7)"><ToyPress a={1} /></g>
      <g transform="translate(1860 1440) scale(0.32)"><CafeCounter coins={12} open={0.6} /></g>
      <g transform="translate(1990 1440) scale(0.36)"><CafeTable up={1} candle={1} bowl /></g>
      <g transform="translate(2130 1440) scale(0.3)"><CellDoor /></g>
      <g transform="translate(2300 1440) scale(0.5)"><Cushion /></g>
      <g transform="translate(2300 1400)"><BeaverHat feather={20} s={0.7} /></g>
      <g transform="translate(2230 1440)"><Mouse /></g>
      <Label x={1200} y={1490} s="press · paper · sealed letter · 50¢ note · card · rice sack + heap · ship · horse tram · pawnshop · hat stall · toy press · till · table · cell door · cushion + hat · mouse" />
    </svg>
  </AbsoluteFill>
);
export const GusTurn16: React.FC = () => (
  <AbsoluteFill style={{background: '#E8D8B8'}}>
    <svg width={2400} height={1100} viewBox="0 0 2400 1100">
      <FlatDefs extra={EXTRA16} />
      <text x={1200} y={1096} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={0} fill="#1E2A3A">#16 Gus turnaround · cook: white jacket, long apron, soft cap · front → side (top row turns left, bottom row right)</text>
      <GusSideCtx.Provider value>
        {[0, 0.3, 0.6, 0.8, 1.1, 1.57].map((turn, i) => (
          <React.Fragment key={i}>
            <g transform={`translate(${200 + i * 400} 535) scale(1.2)`}><Dressed16 look="gus" pose={{turn: -turn, eyes: 'open', mouth: 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <g transform={`translate(${200 + i * 400} 1075) scale(1.2)`}><Dressed16 look="gus" pose={{turn, eyes: 'open', mouth: 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <text x={200 + i * 400} y={570} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#1E2A3A">{`turn ${turn.toFixed(2)}${turn >= 0.8 ? ' · side art · hold OK' : turn > 0.3 ? ' · pass only' : ' · hold OK'}`}</text>
          </React.Fragment>
        ))}
      </GusSideCtx.Provider>
    </svg>
  </AbsoluteFill>
);
