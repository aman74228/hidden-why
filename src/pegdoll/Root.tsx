import React from 'react';
import {Composition} from 'remotion';
import {PegSheet, SHEET_H, SHEET_W} from './Sheet';
import {PEG08_FRAMES, PegTest08} from './PegTest08';
import {SCENES} from './shorts';
import {WhatIfShort, totalFramesOf} from './whatif/WhatIfShort';
import type {WhatIfList, Word} from './whatif/types';

// What-if Shorts: every src/shots/*.json with kind "pegdoll" that has a scene in ./shorts
declare const require: {context: (dir: string, deep: boolean, re: RegExp) => {keys(): string[]; (k: string): unknown}};
const shotCtx = require.context('../shots', false, /\.json$/);
const capCtx = require.context('../captions', false, /\.json$/);
const LISTS = shotCtx
  .keys()
  .map((k) => shotCtx(k) as WhatIfList)
  .filter((l) => l.kind === 'pegdoll' && SCENES[l.slug] && capCtx.keys().includes(`./${l.slug}.json`));

// props must be serialisable: the composition gets only its slug and looks up list, words and scene
const WhatIfBySlug: React.FC<{slug: string}> = ({slug}) => {
  const list = LISTS.find((l) => l.slug === slug)!;
  return <WhatIfShort list={list} words={capCtx(`./${slug}.json`) as Word[]} scene={SCENES[slug]} />;
};

export const PegRoot: React.FC = () => (
  <>
    <Composition id="PegSheet" component={PegSheet} width={SHEET_W} height={SHEET_H} fps={30} durationInFrames={1} />
    <Composition id="PegTest08" component={PegTest08} width={1080} height={1920} fps={30} durationInFrames={PEG08_FRAMES} />
    {LISTS.map((list) => (
      <Composition
        key={list.slug}
        id={list.slug}
        component={WhatIfBySlug}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={totalFramesOf(list)}
        defaultProps={{slug: list.slug}}
      />
    ))}
  </>
);
