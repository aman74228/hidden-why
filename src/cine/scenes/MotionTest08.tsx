// v3 motion test: 4 s, one continuous low-angle MS — Vik flips a sausage, turns from the grill,
// "Easy! I'll just hold my breath!", inhales, puffs, pinches his nose.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import WORDS_RAW from '../../pegdoll/words08.json';
import {GeoGrill, GeoSausages, GeoSmoke, GeoTongs} from '../../flatgeo/geoprops';
import {Pose, Puppet} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx} from '../../flatgeo/style';
import {Cam3, H, W, camAt, frameOn} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {FgPlane} from '../ground';
import {CastShadow, Glow, LightDefs, Lit} from '../light';
import {EASE, FPS} from '../motion';
import {BackyardFar} from '../sets/Backyard3D';
import {Plane, Stage, Sun} from '../Stage';
import {GRILL, VIK, flipK, sausageWobble, vikPoseV3, vikSpeed} from './vik08';

export const MT_START = 3.0;
export const MT_FRAMES = 120;
const WORDS = WORDS_RAW as {word: string; start: number; end: number}[];

export const LOOK_V3 = {dof: 0.5, haze: 0.4};
const SUN: Sun = {
  sx: 200, sy: 330, dir: [0.72, 0.69], color: '#FFB45C', intensity: 1, fill: '#3B4C8C', sky: '#FFD39A',
  shadow: {kx: 0.85, ky: 0.28, o: 0.42},
};
export const KEYS: [number, Cam3][] = [
  [3.0, {...frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 380, sy: 640, scale: 2.85}, {mm: 35, h: 170, N: 2.8}), ...LOOK_V3}],
  [7.0, {...frameOn({x: VIK.x, y: -456, d: VIK.d}, {sx: 420, sy: 640, scale: 3.2}, {mm: 35, h: 170, N: 2.8}), ...LOOK_V3}],
];

const Scene: React.FC = () => {
  const f = useCurrentFrame(); // may be fractional inside the motion-blur sampler
  const t = MT_START + f / FPS;
  const frame = Math.floor(MT_START * FPS + f + 1e-6);
  const cam = camAt(KEYS, t, EASE.inOut);
  const pose: Pose = vikPoseV3(t, frame);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'contrast(1.12)'}}>
      <FlatDefs />
      <ShapeRimCtx.Provider value={false}>
        <Stage cam={cam} sun={SUN} t={t} id="mt">
          <LightDefs />
          <BackyardFar t={t} sway={0.15} />
          <Plane d={GRILL.d} name="grill" haze={0}>
            <g transform={`translate(${GRILL.x} 0)`}>
              <Lit><GeoGrill t={t} /></Lit>
              <g transform="translate(0 -240)">
                <GeoSmoke t={t} n={5} />
                <g transform={`rotate(${sausageWobble(t) * 0.4})`}>
                  <Lit><GeoSausages t={t} flip={{i: 1, k: flipK(t)}} /></Lit>
                </g>
              </g>
            </g>
          </Plane>
          <Glow x={GRILL.x} y={-260} d={GRILL.d} r={300} color="#FF9A3C" o={0.38} />
          <Plane d={VIK.d} name="vik" haze={0} blur={0}>
            <g transform={`translate(${VIK.x} 0)`}>
              <CastShadow>
                <Puppet who="vik" pose={pose} shadow={false} holdR={<g transform="translate(0 10)"><GeoTongs /></g>} />
              </CastShadow>
              <Lit rimPx={2.5} core={14}>
                <Puppet who="vik" pose={pose} holdR={<g transform="translate(0 10)"><GeoTongs /></g>} />
              </Lit>
            </g>
          </Plane>
          <FgPlane d={-cam.D + 170}>
            <g transform={`translate(${cam.cx + 60} ${-cam.h + 40})`} opacity={0.5}>
              <GeoSmoke t={t + 3} n={4} />
            </g>
          </FgPlane>
        </Stage>
      </ShapeRimCtx.Provider>
    </svg>
  );
};

export const MotionTest08: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = MT_START + f / FPS;
  const fast = vikSpeed(t) > 140; // only fast actions get multi-sample motion blur (180° shutter)
  return (
    <AbsoluteFill style={{background: '#2A2660'}}>
      {fast ? (
        <CameraMotionBlur shutterAngle={180} samples={6}>
          <Scene />
        </CameraMotionBlur>
      ) : (
        <Scene />
      )}
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.06)'}} frame={f} grain={0.02} />
      <Captions words={WORDS} offset={MT_START} />
      <Audio src={staticFile('pegdoll/audio08.wav')} startFrom={Math.round(MT_START * FPS)} />
    </AbsoluteFill>
  );
};
