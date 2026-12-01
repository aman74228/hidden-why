// Grade & finish (screen-space HTML overlays): colour script per shot (warm highlights from the
// sun side, cool shadows from the far side), vignette, edge softness, fine film grain. Never pure black.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grain} from '../overlays/Grain';

export type ColorScript = {
  warm: string; // rgba for highlights (screen)
  cool: string; // rgba for shadows (multiply)
  angle: number; // deg, direction the warm light comes from (CSS linear-gradient angle)
  vignette?: number; // 0..1
  lift?: string; // shadow lift colour (keeps blacks off pure black)
};

export const SCRIPT_GOLDEN: ColorScript = {warm: 'rgba(255,186,98,0.16)', cool: 'rgba(48,52,124,0.34)', angle: 135, vignette: 0.45};

export const Grade: React.FC<{script: ColorScript; frame: number; grain?: number; edge?: number}> = ({script, frame, grain = 0.045, edge = 1.3}) => (
  <>
    <AbsoluteFill style={{background: `linear-gradient(${script.angle}deg, ${script.warm} 0%, rgba(0,0,0,0) 55%)`, mixBlendMode: 'screen', pointerEvents: 'none'}} />
    <AbsoluteFill style={{background: `linear-gradient(${script.angle}deg, rgba(255,255,255,0) 40%, ${script.cool} 100%)`, mixBlendMode: 'multiply', pointerEvents: 'none'}} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(30,26,78,${script.vignette ?? 0.4}) 100%)`,
        mixBlendMode: 'multiply',
        pointerEvents: 'none',
      }}
    />
    {script.lift ? <AbsoluteFill style={{background: script.lift, mixBlendMode: 'lighten', pointerEvents: 'none'}} /> : null}
    {edge > 0 ? (
      <AbsoluteFill
        style={{
          backdropFilter: `blur(${edge}px)`,
          WebkitBackdropFilter: `blur(${edge}px)`,
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 48%, transparent 60%, black 100%)',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 48%, transparent 60%, black 100%)',
          pointerEvents: 'none',
        }}
      />
    ) : null}
    {/* dither: fine static noise breaks gradient banding before 8-bit encoding */}
    <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.18, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="cineDither">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={(frame % 7) + 3} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cineDither)" />
      </svg>
    </AbsoluteFill>
    <Grain frame={frame} opacity={grain} />
  </>
);
