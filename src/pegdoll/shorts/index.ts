// What-if Shorts: slug -> scene. Add one line per Short; the shot list and captions
// are picked up from src/shots/<slug>.json and src/captions/<slug>.json.
import type {WhatIfScene} from '../whatif/types';
import {scene as sample00} from './00-whatif-sample';

export const SCENES: Record<string, WhatIfScene> = {
  '00-whatif-sample': sample00,
};
