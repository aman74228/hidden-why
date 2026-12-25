// Short #15: cast sheet (new costumes, the five townspeople, the tall-hat man, key props) and Gus's turnaround
// (front → three-quarter → side profile, both directions; cap and coat drawn for the side view).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {FONT} from '../../theme';
import {Dressed15, EXTRA15, Look15} from './costume15';
import {BlackCart, Cane, CoinPile, Crate, FlipBoard, HandCart, Jar, JarTower, Purse, Slate, Washtub} from '../props15';

const Label: React.FC<{x: number; y: number; s: string}> = ({x, y, s}) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#FFFFFF">{s}</text>;
const ROW1: {look: Look15; label: string}[] = [
  {look: 'vik', label: 'Vik · shopkeeper'}, {look: 'gus', label: 'Gus · old sailor'}, {look: 'nik', label: 'Nik · errand boy'}, {look: 'hat', label: 'the tall-hat man'}, {look: 'dow', label: 'Dow (only from behind)'},
];
const ROW2: {look: Look15; label: string}[] = [
  {look: 't1', label: 'T1 · shawl'}, {look: 't2', label: 'T2 · straw boater'}, {look: 't3', label: 'T3 · bowler'}, {look: 't4', label: 'T4 · apron'}, {look: 't5', label: 'T5 · braces'},
];
export const CastSheet15: React.FC = () => (
  <AbsoluteFill style={{background: '#2E4A5A'}}>
    <svg width={2400} height={1500} viewBox="0 0 2400 1500">
      <FlatDefs extra={EXTRA15} />
      <text x={40} y={60} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#F2A33A">#15 price war · cast, costumes, townspeople, props · orange = Vik, black = the giants</text>
      <GusSideCtx.Provider value>
        {ROW1.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${190 + i * 330} 690) scale(0.9)`}>
              <Dressed15 look={c.look} pose={{turn: c.look === 'dow' ? Math.PI : 0.25, eyes: 'open', mouth: 'smirk', breathe: 0.5, armL: {sh: 10, el: 8}, armR: c.look === 'hat' ? {target: [70, -250], hand: 'fist', hand2: 'grip', pole: [0.4, 1]} : {sh: 10, el: 8}}}
                holdR={c.look === 'hat' ? <g transform="rotate(-6)"><Cane l={240} /></g> : undefined} shadow />
            </g>
            <Label x={190 + i * 330} y={712} s={c.label} />
          </g>
        ))}
        {ROW2.map((c, i) => (
          <g key={c.look}>
            <g transform={`translate(${170 + i * 300} 1290) scale(0.9)`}><Dressed15 look={c.look} pose={{turn: -0.25, eyes: 'open', mouth: i % 2 ? 'AI' : 'smirk', breathe: 0.5, armL: {sh: 12, el: 10}, armR: {sh: 12, el: 10}}} shadow /></g>
            <Label x={170 + i * 300} y={1335} s={c.label} />
          </g>
        ))}
      </GusSideCtx.Provider>
      {/* props */}
      <g transform="translate(1800 300)"><Jar label="orange" s={1.4} /></g>
      <g transform="translate(1910 300)"><Jar label="black" s={1.4} /></g>
      <g transform="translate(2020 300)"><Jar label="bare" s={1.4} /></g>
      <g transform="translate(2180 300) scale(0.42)"><JarTower n={5} lean={[0, 2, 3, 4, 6]} /></g>
      <Label x={1960} y={350} s="pound jars: orange · black · bare · the tower" />
      <g transform="translate(1850 560) scale(0.9)"><FlipBoard from="49" to="15" k={0.3} /></g>
      <g transform="translate(2120 560) scale(0.9)"><Slate text="27¢" /></g>
      <Label x={1980} y={700} s="flip board · chalk slate" />
      <g transform="translate(1720 1060) scale(0.55)"><BlackCart /></g>
      <g transform="translate(2010 1050) scale(0.75)"><HandCart load={<Crate label="orange" w={190} />} /></g>
      <g transform="translate(2250 1050) scale(0.5)"><Washtub t={0} /></g>
      <g transform="translate(1660 1250)"><Purse /></g>
      <g transform="translate(1760 1250)"><CoinPile n={4} /></g>
      <g transform="translate(1860 1250)"><CoinPile n={14} k="nickel" /></g>
      <g transform="translate(2050 1260) scale(0.6)"><Crate label="black" /></g>
      <g transform="translate(2220 1260) scale(0.6)"><Crate label="orange" /></g>
      <Label x={1980} y={1335} s="black cart · handcart · washtub · purse · coin piles · crates" />
    </svg>
  </AbsoluteFill>
);
export const GusTurn15: React.FC = () => (
  <AbsoluteFill style={{background: '#9FC9CC'}}>
    <svg width={2400} height={1100} viewBox="0 0 2400 1100">
      <FlatDefs extra={EXTRA15} />
      <text x={40} y={60} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#1E2A3A">#15 Gus turnaround · navy coat + flat cap, front → side (top row turns left, bottom row right)</text>
      <GusSideCtx.Provider value>
        {[0, 0.35, 0.6, 0.8, 1.1, 1.57].map((turn, i) => (
          <React.Fragment key={i}>
            <g transform={`translate(${200 + i * 400} 520) scale(1.45)`}><Dressed15 look="gus" pose={{turn: -turn, eyes: 'open', mouth: 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <g transform={`translate(${200 + i * 400} 1060) scale(1.45)`}><Dressed15 look="gus" pose={{turn, eyes: i === 4 ? 'half' : 'open', mouth: i === 3 ? 'O' : 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
            <text x={200 + i * 400} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#1E2A3A">{`turn ${turn.toFixed(2)}${turn > 0.75 ? ' · side art' : turn >= 0.6 ? ' · pass only' : ''}`}</text>
          </React.Fragment>
        ))}
      </GusSideCtx.Provider>
    </svg>
  </AbsoluteFill>
);
