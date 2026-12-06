// Title-card style (CLAUDE.md): indigo panel, #F2A33A border, small upper label + big lower word.
// Pops in on its cue with a springy overshoot; hard off at `until` (no fades anywhere).
import React from 'react';
import {C, FONT} from '../../theme';
import {W} from '../Backyard';
import {pop} from '../motion';

export type CardVariant = 'hook' | 'bet' | 'number';

export const Card: React.FC<{
  t: number;
  at: number;
  until: number;
  label?: string;
  word: string;
  y: number;
  variant?: CardVariant;
  stamp?: {text: string; at: number}; // e.g. LOST across the bet card at the payoff
}> = ({t, at, until, label, word, y, variant = 'number', stamp}) => {
  if (t < at || t >= until) return null;
  // the hook card is already settled on frame 0 (nothing fades or grows in on the first frame)
  const p = variant === 'hook' && at <= 0 ? 1 : pop(t, at);
  const big = variant === 'hook';
  const sp = stamp && t >= stamp.at ? pop(t, stamp.at, {damping: 10, stiffness: 400, mass: 0.6}) : 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div
        style={{
          position: 'relative',
          transform: `translateY(-50%) scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -6 - (variant === 'bet' ? 2.5 : 1.5)}deg)`,
          opacity: Math.min(1, p * 2),
          background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`,
          border: `${big ? 10 : 7}px solid ${C.accent}`,
          borderRadius: big ? 34 : 24,
          padding: big ? '22px 44px 14px' : '10px 30px 4px',
          textAlign: 'center',
          boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`,
          maxWidth: 0.9 * W,
        }}
      >
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
        {sp > 0 ? (
          <div
            style={{
              position: 'absolute', left: '50%', top: '50%',
              transform: `translate(-50%, -50%) rotate(-12deg) scale(${2.2 - 1.2 * sp})`,
              opacity: Math.min(1, sp * 1.6),
              border: `8px solid #E0483B`, borderRadius: 18, padding: '0 26px',
              color: '#E0483B', fontWeight: 800, fontSize: 92, letterSpacing: 6, lineHeight: 1.1,
              background: 'rgba(255,246,228,0.92)',
            }}
          >
            {stamp!.text}
          </div>
        ) : null}
      </div>
    </div>
  );
};
