// Gait test sheet: every walk and run on a ruler, seen from the side with a locked camera (scripts/qa: look at it every Short).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {gait, gaitArm, stepsFor} from '../gait';
import {Dressed16, EXTRA16, whoOf16} from './costume16';
import {EXTRA17} from './costume17';
import {C17P} from '../props17';
import {body16, person16} from './kit16';
const ROWS: {look: string; run?: boolean; d: number; dur: number; turn: number; s: number}[] = [
  {look: 'off', d: 1000, dur: 0.3, turn: 1.0, s: 0.62}, {look: 'trav', run: true, d: 1900, dur: 0.21, turn: 1.0, s: 0.52},
  {look: 'nik17', run: true, d: 1500, dur: 0.15, turn: 0.95, s: 0.66}, {look: 'gus17', d: 560, dur: 0.3, turn: 1.1, s: 0.8},
];
export const GaitSheet: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  return (
    <GusSideCtx.Provider value>
      <AbsoluteFill style={{background: '#E9E2D2'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FlatDefs extra={[...EXTRA16, ...EXTRA17, ...Object.values(C17P)]} />
          {ROWS.map((r, i) => {
            const who = whoOf16(r.look), n = stepsFor(who, r.d, r.run), g = gait(t, 0, [[0.3, r.d, n, r.dur]], {who, run: r.run});
            const pose = body16(r.look, {...person16(r.look, t, f, 'idle', r.turn), ...g.legs, pelvis: [0, g.dip], lean: g.lean, spine: g.spine, headNod: g.nod, armL: gaitArm(g, -1), armR: gaitArm(g, 1)});
            return (
              <g key={r.look} transform={`translate(110 ${450 + i * 470}) scale(${r.s})`}>
                <path d="M -300 0 H 2200" stroke="#8A7F6A" strokeWidth={4} />{Array.from({length: 24}).map((_, j) => <path key={j} d={`M ${j * 100 - 200} 0 v 22`} stroke="#8A7F6A" strokeWidth={4} />)}
                <g transform={`translate(${g.x} 0)`}><Dressed16 look={r.look} pose={pose} /></g>
              </g>);
          })}
        </svg>
      </AbsoluteFill>
    </GusSideCtx.Provider>
  );
};
