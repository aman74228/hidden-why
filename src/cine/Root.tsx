import React from 'react';
import {Composition} from 'remotion';
import {Opening08, V2_FRAMES} from './scenes/Opening08';
import {MT_FRAMES, MotionTest08} from './scenes/MotionTest08';

export const CineRoot: React.FC = () => (
  <>
    <Composition id="FlatGeoV2Test08" component={Opening08} width={1080} height={1920} fps={30} durationInFrames={V2_FRAMES} />
    <Composition id="V3MotionTest" component={MotionTest08} width={1080} height={1920} fps={30} durationInFrames={MT_FRAMES} />
  </>
);
