// Template sample (5 s): Nik's hook with oxygen bubbles popping out of the air from frame 0,
// Vik's bet at the grill. Shows the minimum a Short supplies: a scene function per shot.
import React from 'react';
import {clamp, easeOut, pop, pulse} from '../motion';
import {GasBubble, Grill, PopStars, Sausages, Smoke, Sticker} from '../props';
import type {Doll, WhatIfScene} from '../whatif/types';

const NIK_X = 0;
const VIK_X = 900;
const GRILL_X = 1150;

// O2 bubbles around Nik: each pops at `gone` (the first is already bursting on frame 0)
const BUBBLES = [
  {x: -150, y: -400, gone: 0.35, o: true},
  {x: 185, y: -330, gone: 1.1, o: true},
  {x: 120, y: -440, gone: 1.8, o: true},
  {x: -175, y: -250, gone: 9, o: false},
  {x: 205, y: -200, gone: 9, o: false},
  {x: -40, y: -450, gone: 9, o: false},
];

const Bubbles: React.FC<{t: number}> = ({t}) => (
  <g>
    {BUBBLES.map((b, i) => {
      const fx = b.x + Math.sin(t * 1.4 + i) * 14;
      const fy = b.y + Math.cos(t * 1.1 + i * 2) * 12 - t * 6;
      const g = clamp((t - b.gone) / 0.2);
      if (g >= 1 && t - b.gone > 0.6) return null;
      return (
        <g key={i}>
          {g < 1 ? (
            <Sticker x={fx} y={fy} p={(1 - easeOut(g)) * (1 + 0.15 * Math.sin(t * 9 + i))} s={b.o ? 1 : 0.8}>
              <GasBubble label={b.o ? 'O2' : 'N2'} c={b.o ? '#FFB547' : '#CFE3EC'} r={40} />
            </Sticker>
          ) : null}
          {t >= b.gone ? (
            <g transform={`translate(${fx} ${fy})`}>
              <PopStars k={clamp((t - b.gone) / 0.5)} r={95} n={6} seed={i} />
            </g>
          ) : null}
        </g>
      );
    })}
  </g>
);

const GrillSet: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(${GRILL_X} 0)`}>
    <Grill t={t} />
    <g transform="translate(0 -212)">
      <Smoke t={t} />
      <Sausages t={t} />
    </g>
  </g>
);

export const scene: WhatIfScene = ({t, shot, T}) => {
  // first attempt: Vik gulps a big breath on "breath" (cheeks puff), lets it out to say the bet
  const breath = T('breath');
  const puffing = t >= breath && t < T('bet') - 0.12;
  const puff = puffing ? easeOut(clamp((t - breath) / 0.18)) : 0;
  const vik: Doll = {
    who: 'vik', x: VIK_X, pose: puffing ? 'puffed' : 'smug', puff, hands: 'tongs', look: 0.15, seed: 3, tilt: -2,
    squash: 1 + pulse(t, [T('easy'), breath, T('barbecue')], 0.1) + 0.04 * puff,
    ...(puffing ? {mouth: 0} : {}),
  };
  if (shot.id === 'S1') {
    const nik: Doll = {
      who: 'nik', x: NIK_X, pose: 'shock', look: 0.1, seed: 1,
      squash: 1 + pulse(t, [0, T('seconds')], 0.1),
    };
    return {dolls: [nik], back: <Bubbles t={t} />};
  }
  // S2 + S3: Vik at the grill; S3 pushes in to the barbecue on "bet"
  const jolt = shot.id === 'S3' ? pop(t, T('bet'), {damping: 8, stiffness: 260, mass: 0.6}) : 0;
  return {
    dolls: [{...vik, squash: (vik.squash ?? 1) + 0.04 * Math.sin(jolt * Math.PI)}],
    front: <GrillSet t={t} />,
  };
};
