// Short #14 costume sheet: every look, front and 3/4 (rig v2). Not part of the Short.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {FONT} from '../../theme';
import {DuelFlag, NanbanArmour} from '../props14';
import {Pose} from '../../flatgeo/Rig';
import {HayBale as Bale} from '../sets/GeoTiltyard';
import {Dressed, twoHand} from './costume14';

export const CostumeSheet14: React.FC = () => {
  const samF = {turn: 0.0, ...twoHand('vik', 0, {kind: 'katana', c: [40, -250], a: 28})};
  const sam34 = {turn: 0.7, ...twoHand('vik', 0.7, {kind: 'katana', c: [60, -270], a: 40})};
  const kF: Pose = {turn: 0, armL: {target: [-30, -110], hand: 'fist' as const, hand2: 'grip' as const}, armR: {target: [30, -110], hand: 'fist' as const}};
  const k34 = {turn: -0.7, ...twoHand('gus', -0.7, {kind: 'ksword', c: [-40, -110], a: -10})};
  const cells: [string, React.ReactNode][] = [
    ['Vik · samurai · front', <Dressed look="samurai" pose={{eyes: 'half', mouth: 'smirk', ...samF}} blade={{kind: 'katana', c: [40, -250], a: 28}} />],
    ['Vik · samurai · 3/4', <Dressed look="samurai" pose={{eyes: 'half', mouth: 'smirk', ...sam34}} blade={{kind: 'katana', c: [60, -270], a: 40}} />],
    ['Gus · knight · front', <Dressed look="knight" pose={{...kF, eyes: 'open', mouth: 'smirk'}} />],
    ['Gus · knight · 3/4', <Dressed look="knight" pose={{eyes: 'open', mouth: 'rest', ...k34}} blade={{kind: 'ksword', c: [-40, -110], a: -10}} />],
    ['Gus · shawl (S13)', <Dressed look="gus" pose={{eyes: 'open', mouth: 'smirk', turn: 0.4}} />],
    ['Vik in Gus\'s plate (S12)', <Dressed look="vik-in-plate" tight={1} pose={{eyes: 'wide', mouth: 'grimace', armL: {sh: 70, el: 6, hand: 'open'}, armR: {sh: 70, el: 6, hand: 'open'}, flatHair: 1}} />],
    ['Vik · hair flat (S13)', <Dressed look="vik" pose={{eyes: 'half', lidL: 0.6, lidR: 0.6, mouth: 'MBP', flatHair: 1}} />],
    ['Nik · hay bale + flag', <g><g transform="translate(0 0)"><Bale /></g><g transform="translate(0 -170)"><Dressed look="nik" pose={{eyes: 'wide', mouth: 'O', armR: {sh: 150, el: 10, hand: 'fist'}, legL: {hip: 80, knee: 70}, legR: {hip: -80, knee: -70}, lift: -90}} /></g></g>],
    ['Nanban armour (S11)', <NanbanArmour />],
  ];
  void DuelFlag;
  return (
    <AbsoluteFill style={{background: '#E9D2A8'}}>
      <svg width={2400} height={1500} viewBox="0 0 2400 1500"><FlatDefs />
        {cells.map(([l, el], i) => {
          const x = 160 + (i % 5) * 470, y = 650 + Math.floor(i / 5) * 720;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={-220} y={2} width={440} height={4} fill="#B08A5A" />
              <g transform="scale(1.05)">{el}</g>
              <text x={0} y={52} textAnchor="middle" fontSize={28} fontFamily={FONT} fontWeight={700} fill="#2F3C66">{l}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
