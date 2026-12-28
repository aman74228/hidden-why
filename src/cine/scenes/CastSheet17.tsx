// Short #17: cast sheet (Vik the official, travelling, as himself; Gus the scrap dealer; Nik the bellboy; the young
// dealer; the two sets of four dealers; police, clerk, painter, prisoner), Gus's turnaround (cap and apron drawn for
// the side view) and the tower drawing (the full tower, wide, and one leg close up with rivets).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {FONT} from '../../theme';
import {Dressed16, EXTRA16} from './costume16';
import {EXTRA17} from './costume17';
import {
  Book61, BookSpine, C17P, CashEnvelope, Cup, Drawer, GiantKey, GovLetter, Ladder, ModelTowerProbe, Paper17, Pigeon, QNote, Scale17, SoldBoard, SoldSign, Suitcase, Telephone, TableLamp, Tower, Envelope17, CounterBell, Brush, PaintPot,
} from '../props17';

const Label: React.FC<{x: number; y: number; s: string; c?: string; size?: number}> = ({x, y, s, c = '#FFFFFF', size = 24}) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={c}>{s}</text>;
const ROW1: {look: string; label: string; fb?: number}[] = [
  {look: 'off', label: 'Vik · the official', fb: 18}, {look: 'trav', label: 'Vik · travelling', fb: 10}, {look: 'vik17', label: 'Vik · himself'}, {look: 'gus17', label: 'Gus · scrap dealer'}, {look: 'nik17', label: 'Nik · bellboy'},
  {look: 'yd', label: 'the young dealer'}, {look: 'clerk', label: 'ministry clerk'},
];
const ROW2: {look: string; label: string; turn?: number}[] = [
  {look: 'd1', label: 'dealer 1'}, {look: 'd2', label: 'dealer 2'}, {look: 'd3', label: 'dealer 3'}, {look: 'd4', label: 'dealer 4'},
  {look: 'd5', label: 'dealer 5 (2nd)'}, {look: 'd6', label: 'dealer 6 (2nd)'}, {look: 'd7', label: 'dealer 7 (2nd)'}, {look: 'd8', label: 'dealer 8 (2nd)'},
  {look: 'pol1', label: 'policeman'}, {look: 'pol2', label: 'policeman'}, {look: 'paint', label: 'painter'}, {look: 'pris', label: 'prisoner (back only)', turn: Math.PI},
];
const EX = [...EXTRA16, ...EXTRA17, ...Object.values(C17P)];
export const CastSheet17: React.FC = () => (
  <AbsoluteFill style={{background: '#2E3E5A'}}>
    <svg width={2400} height={1500} viewBox="0 0 2400 1500">
      <FlatDefs extra={EX} />
      <text x={40} y={56} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#F2A33A">#17 eiffel · cast, costumes, both sets of dealers, props · strong red only on the SOLD sign, the seal and the 1961 book</text>
      <GusSideCtx.Provider value>
        {ROW1.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${180 + i * 330} 560) scale(0.74)`}>
              <Dressed16 look={c.look} pose={{turn: 0.25, eyes: c.look === 'off' ? 'half' : 'open', mouth: 'smirk', breathe: 0.5, headNod: c.look === 'off' ? -4 : 0, armL: {sh: 10, el: 8}, armR: {sh: 10, el: 8}}} x={{fb: c.fb}} shadow />
            </g>
            <Label x={180 + i * 330} y={590} s={c.label} />
          </g>
        ))}
        {ROW2.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${110 + i * 197} 1010) scale(0.52)`}><Dressed16 look={c.look} pose={{turn: c.turn ?? (i % 2 ? -0.25 : 0.25), eyes: 'open', mouth: i % 2 ? 'AI' : 'smirk', breathe: 0.5, armL: {sh: 12, el: 10}, armR: {sh: 12, el: 10}}} shadow /></g>
            <Label x={110 + i * 197} y={1040} s={c.label} size={20} />
          </g>
        ))}
      </GusSideCtx.Provider>
      <path d="M 0 1090 L 2400 1090" stroke="#F2A33A" strokeWidth={3} opacity={0.5} />
      <g transform="translate(110 1250)"><SoldSign L={30} w={180} /></g>
      <g transform="translate(110 1450)"><SoldBoard w={150} /></g>
      <g transform="translate(260 1470) scale(0.42)"><Ladder len={700} a={0} /></g>
      <g transform="translate(360 1400) scale(0.6)"><GiantKey /></g>
      <g transform="translate(470 1440)"><Pigeon t={0} /></g>
      <g transform="translate(560 1300)"><GovLetter w={150} /></g>
      <g transform="translate(700 1260)"><Envelope17 w={110} /></g>
      <g transform="translate(700 1400)"><CashEnvelope w={150} /></g>
      <g transform="translate(860 1470) scale(0.6)"><Scale17 v={1} /></g>
      <g transform="translate(990 1470) scale(0.7)"><TableLamp /></g>
      <g transform="translate(1110 1470)"><ModelTowerProbe /></g>
      <g transform="translate(1250 1360) scale(0.8)"><Suitcase w={160} /></g>
      <g transform="translate(1410 1320)"><Paper17 w={200} /></g>
      <g transform="translate(1410 1460)"><Cup steam={1} /></g>
      <g transform="translate(1560 1470) scale(0.7)"><Telephone /></g>
      <g transform="translate(1560 1300)"><CounterBell /></g>
      <g transform="translate(1720 1300)"><QNote w={240} /></g>
      <g transform="translate(1720 1470) scale(0.7)"><PaintPot /></g>
      <g transform="translate(1800 1470) scale(0.7)"><Brush /></g>
      <g transform="translate(1960 1470) scale(0.4)"><Drawer out={200} /></g>
      <g transform="translate(2150 1320) scale(0.7)"><Book61 /></g>
      <g transform="translate(2320 1480) scale(0.6)"><BookSpine /></g>
      <Label x={1200} y={1494} s="SOLD sign + board · ladder · giant key · pigeon · letter + seal · envelope · cash · scale · lamp · model tower · suitcase · paper · cup · telephone · bell · note · paint · drawer · the 1961 book" size={22} />
    </svg>
  </AbsoluteFill>
);
export const GusTurn17: React.FC = () => (
  <AbsoluteFill style={{background: '#E8D8B8'}}>
    <svg width={2400} height={1100} viewBox="0 0 2400 1100">
      <FlatDefs extra={EX} />
      <GusSideCtx.Provider value>
        {[0, 0.3, 0.6, 0.8, 1.1, 1.57].map((turn, i) => (
          <React.Fragment key={i}>
            <g transform={`translate(${200 + i * 400} 535) scale(1.2)`}><Dressed16 look="gus17" pose={{turn: -turn, eyes: 'open', mouth: 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <g transform={`translate(${200 + i * 400} 1075) scale(1.2)`}><Dressed16 look="gus17" pose={{turn, eyes: 'open', mouth: 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <text x={200 + i * 400} y={570} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#1E2A3A">{`turn ${turn.toFixed(2)}${turn >= 0.8 ? ' · side art · hold OK' : turn > 0.3 ? ' · pass only' : ' · hold OK'}`}</text>
          </React.Fragment>
        ))}
      </GusSideCtx.Provider>
    </svg>
  </AbsoluteFill>
);
// the tower drawing: wide (whole tower, 1925 paint and 1889 paint) and the leg close-up (rivets, gussets, rust)
export const TowerSheet17: React.FC = () => (
  <AbsoluteFill style={{background: '#CFE0EA'}}>
    <svg width={2400} height={1500} viewBox="0 0 2400 1500">
      <FlatDefs extra={EX} />
      <g transform="translate(420 1440)"><Tower s={0.46} rust={0.6} /></g>
      <Label x={420} y={1490} s="the tower, 1925 (rusty, needs paint)" c="#1E2A3A" />
      <g transform="translate(1080 1440)"><Tower s={0.3} paint="1889" flags t={0.3} /></g>
      <Label x={1080} y={1490} s="1889 colours (scene 2)" c="#1E2A3A" />
      {/* the leg: the right leg's outer edge, close (scale 9): girders, X-bracing, rivets, gussets, rust */}
      <svg x={1400} y={40} width={960} height={1420} viewBox="0 0 960 1420">
        <rect width={960} height={1420} fill="#BCD4E2" />
        <g transform="translate(-4725 1420)"><Tower s={9} rust={0.8} detail={1} /></g>
      </svg>
      <Label x={1880} y={1490} s="one leg, close up: curved outer flange, lattice, rivets, gussets, rust" c="#1E2A3A" />
    </svg>
  </AbsoluteFill>
);
