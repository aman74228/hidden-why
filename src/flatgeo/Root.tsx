import React from 'react';
import {Composition} from 'remotion';
import {FG_SHEET_H, FG_SHEET_W, FlatGeoSheet} from './Sheet';
import {FG08_FRAMES, FlatGeoTest08} from './FlatGeoTest08';

export const FlatGeoRoot: React.FC = () => (
  <>
    <Composition id="FlatGeoSheet" component={FlatGeoSheet} width={FG_SHEET_W} height={FG_SHEET_H} fps={30} durationInFrames={1} />
    <Composition id="FlatGeoTest08" component={FlatGeoTest08} width={1080} height={1920} fps={30} durationInFrames={FG08_FRAMES} />
  </>
);
