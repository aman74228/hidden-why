import React from 'react';
import {Composition} from 'remotion';
import {PegSheet, SHEET_H, SHEET_W} from './Sheet';

export const PegRoot: React.FC = () => (
  <>
    <Composition id="PegSheet" component={PegSheet} width={SHEET_W} height={SHEET_H} fps={30} durationInFrames={1} />
  </>
);
