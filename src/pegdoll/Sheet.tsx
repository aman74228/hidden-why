import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PegDoll, PegName, PegPose, PegHands} from './PegDoll';
import {FONT} from '../theme';
import '../overlays/fonts';

const POSES: {pose: PegPose; label: string; mouth?: number; hands?: PegHands}[] = [
  {pose: 'idle', label: 'idle'},
  {pose: 'talk', label: 'talk (open)', mouth: 0.9},
  {pose: 'puffed', label: 'cheeks-puffed'},
  {pose: 'shock', label: 'shock'},
  {pose: 'smug', label: 'smug'},
  {pose: 'slump', label: 'slump'},
  {pose: 'ears', label: 'hands-on-ears'},
];
const WHO: {who: PegName; name: string; extra: {label: string; hands: PegHands; pose: PegPose}}[] = [
  {who: 'nik', name: 'NIK', extra: {label: 'balloon hands', hands: 'balloon', pose: 'puffed'}},
  {who: 'vik', name: 'VIK', extra: {label: 'tongs', hands: 'tongs', pose: 'smug'}},
  {who: 'gus', name: 'GUS', extra: {label: 'point', hands: 'point', pose: 'idle'}},
];

export const SHEET_W = 2400;
export const SHEET_H = 1800;

export const PegSheet: React.FC = () => {
  const colW = (SHEET_W - 380) / 7.6;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#FBE7C2 0%,#F6D7A4 100%)', fontFamily: FONT}}>
      <svg width={SHEET_W} height={SHEET_H}>
        {WHO.map((c, row) => {
          const baseY = 520 + row * 560;
          const cells = [...POSES, {pose: c.extra.pose, label: c.extra.label, hands: c.extra.hands}];
          return (
            <g key={c.who}>
              <text x={30} y={baseY - 220} fontSize={56} fontWeight={800} fill="#272463" style={{fontFamily: FONT}}>{c.name}</text>
              {cells.map((p, i) => {
                const x = 330 + i * colW;
                const sc = c.who === 'vik' ? 0.98 : 1.2;
                return (
                  <g key={i}>
                    <g transform={`translate(${x} ${baseY}) scale(${sc})`}>
                      <PegDoll who={c.who} pose={p.pose} mouth={'mouth' in p ? p.mouth : 0} hands={p.hands} />
                    </g>
                    <text x={x} y={baseY + 55} fontSize={30} fontWeight={700} textAnchor="middle" fill="#272463" style={{fontFamily: FONT}}>{p.label}</text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
