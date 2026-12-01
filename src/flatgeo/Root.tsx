import React from 'react';
import {Composition} from 'remotion';
import {FG_SHEET_H, FG_SHEET_W, FlatGeoSheet} from './Sheet';

export const FlatGeoRoot: React.FC = () => (
  <>
    <Composition id="FlatGeoSheet" component={FlatGeoSheet} width={FG_SHEET_W} height={FG_SHEET_H} fps={30} durationInFrames={1} />
  </>
);
