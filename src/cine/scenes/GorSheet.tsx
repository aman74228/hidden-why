// Dev sheet for the silverback rig (Short #13): poses next to Vik for scale. Not part of any Short.
import React from 'react';
import {AbsoluteFill, getInputProps, useCurrentFrame} from 'remotion';
import {Puppet} from '../../flatgeo/Rig';
import {FlatDefs} from '../../flatgeo/style';
import {GAIT_T, Gorilla, gChestBeat, gKnuckleWalk, gPant, gPull, gSit, gStand, gWalkAway} from '../gorilla';

export const GorSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const walk = (getInputProps() as {walk?: boolean}).walk;
  if (walk) return (
    <AbsoluteFill style={{background: '#9FB8A8'}}>
      <svg width={1800} height={1300} viewBox="0 0 1800 1300"><FlatDefs />
        {[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((p, i) => (
          <g key={i} transform={`translate(${150 + (i % 4) * 430} ${560 + Math.floor(i / 4) * 620})`}>
            <rect x={-200} y={4} width={420} height={3} fill="#5A6E60" />
            <g transform="translate(-100 0) scale(0.85)"><Gorilla pose={gKnuckleWalk(p, 1)} /></g>
            <text x={0} y={50} textAnchor="middle" fontSize={26} fill="#24304A">{`phase ${p} (${(p * GAIT_T).toFixed(2)} s)`}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
  const cells: [string, React.ReactNode][] = [
    ['Vik (scale)', <Puppet who="vik" pose={{}} />],
    ['stand', <Gorilla pose={gStand(t)} />],
    ['chest-beat', <Gorilla pose={gChestBeat(t)} />],
    ['3/4 stand', <Gorilla pose={gStand(t, 0.6)} />],
    ['knuckle-walk R', <g transform="translate(-110 0)"><Gorilla pose={gKnuckleWalk((t * 0.9) % 1, 1)} /></g>],
    ['walk away (back)', <Gorilla pose={gWalkAway((t * 0.9) % 1)} />],
    ['sit', <Gorilla pose={gSit(t, 0.25)} />],
    ['pull L', <Gorilla pose={gPull(t, -1, 1)} />],
    ['pant', <Gorilla pose={gPant(t, gSit(t, -0.3))} />],
  ];
  return (
    <AbsoluteFill style={{background: '#9FB8A8'}}>
      <svg width={1800} height={1300} viewBox="0 0 1800 1300">
        <FlatDefs />
        {cells.map(([label, el], i) => {
          const x = 200 + (i % 5) * 340, y = 600 + Math.floor(i / 5) * 620;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={-170} y={4} width={340} height={3} fill="#5A6E60" />
              <g transform="scale(0.95)">{el}</g>
              <text x={0} y={50} textAnchor="middle" fontSize={26} fontFamily="sans-serif" fill="#24304A">{label}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
