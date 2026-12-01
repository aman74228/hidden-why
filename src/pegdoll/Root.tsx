import React from 'react';
import {Composition} from 'remotion';
import {PegSheet, SHEET_H, SHEET_W} from './Sheet';
import {PEG08_FRAMES, PegTest08} from './PegTest08';

export const PegRoot: React.FC = () => (
  <>
    <Composition id="PegSheet" component={PegSheet} width={SHEET_W} height={SHEET_H} fps={30} durationInFrames={1} />
    <Composition id="PegTest08" component={PegTest08} width={1080} height={1920} fps={30} durationInFrames={PEG08_FRAMES} />
  </>
);
