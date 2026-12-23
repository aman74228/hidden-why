// Turnaround sheet: Gus at every turn used in #14 (side views on). One still, for checking the profile art.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {Dressed14, EXTRA14} from './costume14s';
export const GusTurn14: React.FC = () => (
  <AbsoluteFill style={{background: '#E3B07A'}}>
    <svg width={2400} height={1100} viewBox="0 0 2400 1100">
      <FlatDefs extra={EXTRA14} />
      <GusSideCtx.Provider value>
        {[0, -0.5, -0.95, -1.05, -1.3, -1.57].map((turn, i) => (
          <React.Fragment key={i}>
            <g transform={`translate(${200 + i * 400} 510) scale(1.45)`}><Dressed14 look="knight" pose={{turn, eyes: 'open', mouth: 'smirk', armL: {target: [-30, -112], hand2: 'relaxed', hand: 'fist', elbowDown: true}, armR: {target: [28, -106], hand2: 'relaxed', hand: 'fist', elbowDown: true}}} shadow /></g>
            <g transform={`translate(${200 + i * 400} 1050) scale(1.45)`}><Dressed14 look={i % 2 ? 'gus' : 'v5'} pose={{turn: -turn, eyes: i === 4 ? 'squeeze' : 'open', mouth: i === 3 ? 'O' : i === 4 ? 'AI' : 'smirk', armL: {sh: 10, el: 12}, armR: {sh: 10, el: 12}}} shadow /></g>
          </React.Fragment>
        ))}
      </GusSideCtx.Provider>
    </svg>
  </AbsoluteFill>
);
