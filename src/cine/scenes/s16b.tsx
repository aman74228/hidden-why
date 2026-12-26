// Short #16 — scenes 2, pawn, 3, 5, 6, 7 (story-reel blocking: every sentence staged, posed and framed; full
// animation comes after the gate). Each beat is staged at the word it illustrates.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {ellipseD, rrectD} from '../../flatgeo/style';
import {path} from '../moves';
import {kick, pendulum} from '../physics';
import {
  Attic, BareRoom, BayHouse, Beam, BeaverHat, Bunk, C16, CellDoor, CellWall, Cushion, Feather, Fog, HatStall, HorseTram, Newspaper,
  Note, PawnWindow, Peg, Pothole, Press, RiceHeap, RiceStream, Sack, SackPile, SailShip, Shovel, SlopeStreet, SmallTable, Station, Stick, T16, ToyPress, Mouse,
} from '../props16';
import {Extra16, Look16, SIX} from './costume16';
import {stride} from './Story14';
import {Cast16, Light16, Prop16, World16, Z, body16, person16, sm} from './kit16';
import {END, SC, T, TE, duo, lerp, on} from './plan16';
import {R16, scene1} from './s16a';

const D = 150;
const fbOf = (t: number, gain = 1) => gain * (6 * Math.sin(t * 2.3) + 14 * kick(t % 3, {rise: 0.05, damp: 2, w: 9}));
const vikPose = (look: Look16, t: number, frame: number, mood: Parameters<typeof person16>[3] = 'idle', turn = 0.2, extra: Pose = {}): Pose => ({...person16(look, t, frame, mood, turn), ...extra});
const salute: Pose = {armR: {sh: 150, el: 150, hand: 'open'}};
const Shadow: React.FC<{d: number; children: React.ReactNode}> = ({children}) => <g style={{filter: 'brightness(0)', opacity: 0.42}}>{children}</g>;

export {scene2, scenePawn, scene3} from './s16b23';

export {scene5, scene6, scene7, sceneLoop} from './s16b57';
