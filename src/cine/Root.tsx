import React from 'react';
import {Composition} from 'remotion';
import {CH, CW, CacheRender} from './cache';
import {Opening08, V2_FRAMES} from './scenes/Opening08';
import {MT_FRAMES, MotionTest08} from './scenes/MotionTest08';
import {Opening08v3} from './scenes/Opening08v3';
import {SHOTS3, SUN_BASE, V3_FRAMES} from './scenes/plan08';
import {DRILL10_FRAMES, Drill10} from './scenes/Drill10';
import {FRAMES11, Moon11} from './scenes/Moon11';
import {FRAMES12, Pyr12} from './scenes/Pyr12';
import {GorSheet} from './scenes/GorSheet';
import {FRAMES13, Gor13} from './scenes/Gor13';
import {CostumeSheet14} from './scenes/CostumeSheet14';
import {FRAMES14, Sam14} from './scenes/Sam14';
import {CastSheet14s} from './scenes/CastSheet14s';
import {GusTurn14} from './scenes/GusTurn14';
import {FRAMES14S, Story14} from './scenes/Story14';
import {CastSheet15, GusTurn15} from './scenes/CastSheet15';
import {FRAMES15, Story15} from './scenes/Story15';
import {CastSheet16, GusTurn16} from './scenes/CastSheet16';
import {CastSheet17, GusTurn17, TowerSheet17} from './scenes/CastSheet17';
import {FRAMES16, Story16} from './scenes/Story16';
import {FRAMES17, Story17} from './scenes/Story17';
import {GaitSheet} from './scenes/GaitSheet';

const resolve3 = (id: string) => {
  const s = SHOTS3.find((x) => x.id === id)!;
  const t = (s.from + s.to) / 2;
  return {cam: s.cam!(t), sun: {...SUN_BASE, ...s.sun}, t};
};
const Cache08: React.FC = () => <CacheRender resolve={resolve3} />;

export const CineRoot: React.FC = () => (
  <>
    <Composition id="FlatGeoV2Test08" component={Opening08} width={1080} height={1920} fps={30} durationInFrames={V2_FRAMES} />
    <Composition id="V3MotionTest" component={MotionTest08} width={1080} height={1920} fps={30} durationInFrames={MT_FRAMES} />
    <Composition id="FlatGeoV3Test08" component={Opening08v3} width={1080} height={1920} fps={30} durationInFrames={V3_FRAMES} />
    <Composition id="Drill10" component={Drill10} width={1080} height={1920} fps={30} durationInFrames={DRILL10_FRAMES} />
    <Composition id="11-moon-fell" component={Moon11} width={1080} height={1920} fps={30} durationInFrames={FRAMES11} />
    <Composition id="12-pyramid-aliens" component={Pyr12} width={1080} height={1920} fps={30} durationInFrames={FRAMES12} />
    <Composition id="13-gorilla" component={Gor13} width={1080} height={1920} fps={30} durationInFrames={FRAMES13} />
    <Composition id="14-samurai-armour" component={Story14} width={1080} height={1920} fps={30} durationInFrames={FRAMES14S} />
    <Composition id="15-price-war" component={Story15} width={1080} height={1920} fps={30} durationInFrames={FRAMES15} />
    <Composition id="CastSheet15" component={CastSheet15} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="GusTurn15" component={GusTurn15} width={2400} height={1100} fps={30} durationInFrames={1} />
    <Composition id="16-emperor" component={Story16} width={1080} height={1920} fps={30} durationInFrames={FRAMES16} />
    <Composition id="17-eiffel" component={Story17} width={1080} height={1920} fps={30} durationInFrames={FRAMES17} />
    <Composition id="CastSheet16" component={CastSheet16} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="GusTurn16" component={GusTurn16} width={2400} height={1100} fps={30} durationInFrames={1} />
    <Composition id="GaitSheet" component={GaitSheet} width={1080} height={1920} fps={30} durationInFrames={100} />
    <Composition id="CastSheet17" component={CastSheet17} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="GusTurn17" component={GusTurn17} width={2400} height={1100} fps={30} durationInFrames={1} />
    <Composition id="TowerSheet17" component={TowerSheet17} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="GusTurn14" component={GusTurn14} width={2400} height={1100} fps={30} durationInFrames={1} />
    <Composition id="CastSheet14s" component={CastSheet14s} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="14-samurai-knight" component={Sam14} width={1080} height={1920} fps={30} durationInFrames={FRAMES14} />
    <Composition id="CostumeSheet14" component={CostumeSheet14} width={2400} height={1500} fps={30} durationInFrames={1} />
    <Composition id="GorSheet13" component={GorSheet} width={1800} height={1300} fps={30} durationInFrames={90} />
    <Composition id="CineCache08" component={Cache08} width={CW} height={CH} fps={30} durationInFrames={1} />
  </>
);
