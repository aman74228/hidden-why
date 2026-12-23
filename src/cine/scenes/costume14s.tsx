// Short #14 story version: costumes. Cast faces/builds never change; outfits come from vests (spine space),
// headwear (head space) and PalCtx colour overrides (opt-in, Rig.tsx). The five villagers are re-skinned cast rigs.
import React, {useContext} from 'react';
import {GusSideCtx, isSide} from '../../flatgeo/GusSide';
import {Pose, Puppet, PalCtx, SPEC} from '../../flatgeo/Rig';
import {Who, ellipseD, rrectD} from '../../flatgeo/style';
import {ARM, KnightArms, KnightHelmet, KnightHelmetSide, KnightVestSide, KnightVest, SamuraiArms, SamuraiVest} from '../props14';
import {Blade} from './costume14';
import {Katana, KnightSword} from '../props14';

export type Look14 = 'samurai' | 'kimono' | 'vik-shell' | 'knight' | 'gus' | 'nik' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'tr';
export const whoOf14 = (l: Look14): Who => (l === 'samurai' || l === 'kimono' || l === 'vik-shell' || l === 'v1' || l === 'v2' || l === 'v4' ? 'vik' : l === 'nik' ? 'nik' : 'gus'); // 'tr' (the ship's trader / merchant) is a Gus rig

// Vik's plain dark-teal kimono top (no tie, cream under-collar), indigo hakama
const KIMONO = {blazer: '#1E5A5E', shirt: '#E9DFC8', tie: '#1E5A5E', pants: '#2C3358'};
// villagers: v1 straw hat (farmer) · v2 headscarf (fish seller) · v3 bald with a basket on his back · v4 topknot ·
// v5 the smith (big arms, headband). Skin and clothes differ from the cast so nobody reads as Vik or Gus.
export const VILLAGER_PAL: Record<string, Record<string, string>> = {
  v1: {skin: '#A86F4A', hair: '#2A2230', blazer: '#7A8A4A', shirt: '#E8DCC0', tie: '#7A8A4A', pants: '#5A4A3A', shoe: '#3A2A2A'},
  v2: {skin: '#D4A07A', hair: '#3A2430', blazer: '#8A4A6E', shirt: '#F0E0D0', tie: '#8A4A6E', pants: '#4A3A5A', shoe: '#3A2A3A', cheek: '#E88A7A'},
  v3: {skin: '#B07A56', beard: '#5A4A40', apron: '#3E5E7A', shirt: '#D8CCB0', sleeve: '#B07A56', pants: '#4A4048', shoe: '#2E2626', specs: '#B07A56', border: '#3E5E7A'},
  v4: {skin: '#C28C66', hair: '#1A1622', blazer: '#5A5E6E', shirt: '#DCD6C8', tie: '#5A5E6E', pants: '#3A3A4A', shoe: '#2A2230'},
  tr: {skin: '#E0B090', beard: '#8A5A3A', apron: '#2E3E6E', shirt: '#E8E0D0', sleeve: '#2E3E6E', pants: '#3A3040', shoe: '#2A2020', specs: '#E0B090', border: '#C9A441'},
  v5: {skin: '#9A6446', beard: '#3A2A26', apron: '#5E3A24', shirt: '#C9A27A', sleeve: '#9A6446', pants: '#3E3230', shoe: '#2A2020', specs: '#9A6446', border: '#5E3A24'},
};
export const EXTRA14 = Array.from(new Set([...Object.values(VILLAGER_PAL).flatMap((p) => Object.values(p)), ...Object.values(KIMONO), '#6B4A2E', '#7A2E26', '#D9B45A', '#3A2A20']));

// ---------- costume pieces ----------
const Sash: React.FC<{who: Who; c?: string}> = ({who, c = '#2B2244'}) => {
  const S = SPEC[who];
  const w = Math.max(S.torsoWT, S.torsoWB) * 1.05;
  return <path d={rrectD(-w / 2, S.torsoBot - 40, w, 22, 8)} fill={c} />;
};
// a wrap-front top drawn over the rig's jacket (hides lapels and tie): body in `c`, the left panel crossing over the
// right with a cream collar band, so it reads as a kimono, not a suit
const KimonoFront: React.FC<{who: Who; c: string; collar?: string}> = ({who, c, collar = '#E9DFC8'}) => {
  const S = SPEC[who];
  const t = S.torsoTop, b = S.torsoBot, wt = S.torsoWT * 0.52, wb = S.torsoWB * 0.55;
  return (
    <g>
      <path d={`M ${-wt} ${t + 8} Q ${-wt} ${t - 2} ${-wt + 14} ${t - 2} L ${wt - 14} ${t - 2} Q ${wt} ${t - 2} ${wt} ${t + 8} L ${wb} ${b + 4} L ${-wb} ${b + 4} Z`} fill={c} />
      <path d={`M ${-wt * 0.5} ${t - 2} L ${wb * 0.5} ${b - 30}`} stroke={collar} strokeWidth={11} strokeLinecap="round" />
      <path d={`M ${wt * 0.5} ${t - 2} L ${wt * 0.05} ${t + (b - t) * 0.42}`} stroke={collar} strokeWidth={11} strokeLinecap="round" />
    </g>
  );
};
// Gus's traveller's cloak, thrown over the near shoulder and hanging down his back (spine space)
const Cloak: React.FC<{sway?: number}> = ({sway = 0}) => {
  const S = SPEC.gus;
  return (
    <g transform={`rotate(${sway} 0 ${S.torsoTop})`}>
      <path d={`M ${-S.torsoWT * 0.7} ${S.torsoTop - 4} Q ${S.torsoWT * 0.2} ${S.torsoTop - 14} ${S.torsoWT * 0.62} ${S.torsoTop + 6} L ${S.torsoWB * 0.75} ${S.torsoBot + 50} Q ${S.torsoWB * 0.4} ${S.torsoBot + 66} ${S.torsoWB * 0.18} ${S.torsoBot + 46} L ${-S.torsoWT * 0.2} ${S.torsoTop + 30} Z`} fill="#7A2E26" />
      <path d={`M ${S.torsoWT * 0.3} ${S.torsoTop} L ${S.torsoWB * 0.6} ${S.torsoBot + 40}`} stroke="#5E2018" strokeWidth={6} opacity={0.6} />
    </g>
  );
};
const Apron: React.FC<{who: Who}> = ({who}) => {
  const S = SPEC[who];
  return (
    <g>
      <path d={`M ${-S.torsoWT * 0.36} ${S.torsoTop + 22} L ${S.torsoWT * 0.36} ${S.torsoTop + 22} L ${S.torsoWB * 0.48} ${S.torsoBot + 26} L ${-S.torsoWB * 0.48} ${S.torsoBot + 26} Z`} fill="#6B4A2E" />
      <path d={`M ${-S.torsoWT * 0.36} ${S.torsoTop + 22} L ${-S.torsoWT * 0.2} ${S.torsoTop - 4} M ${S.torsoWT * 0.36} ${S.torsoTop + 22} L ${S.torsoWT * 0.2} ${S.torsoTop - 4}`} stroke="#4A3220" strokeWidth={5} />
    </g>
  );
};
const Soot: React.FC = () => {
  const R = SPEC.nik.headR;
  return <path d={ellipseD(-R * 0.5, R * 0.32, R * 0.18, R * 0.09)} fill="#3A3438" opacity={0.55} />;
};
const StrawHat: React.FC<{who: Who}> = ({who}) => {
  const R = SPEC[who].headR;
  return <g><path d={`M ${-R * 1.7} ${-R * 0.55} Q 0 ${-R * 0.85} ${R * 1.7} ${-R * 0.55} L ${R * 0.4} ${-R * 1.35} Q 0 ${-R * 1.55} ${-R * 0.4} ${-R * 1.35} Z`} fill="#D9B45A" /><path d={`M ${-R * 1.6} ${-R * 0.56} Q 0 ${-R * 0.78} ${R * 1.6} ${-R * 0.56}`} stroke="#A8823A" strokeWidth={5} fill="none" /></g>;
};
const Headscarf: React.FC<{who: Who}> = ({who}) => {
  const R = SPEC[who].headR;
  return <path d={`M ${-R * 1.12} ${-R * 0.1} Q ${-R * 1.2} ${-R * 1.25} 0 ${-R * 1.28} Q ${R * 1.2} ${-R * 1.25} ${R * 1.12} ${-R * 0.1} Q ${R * 0.9} ${-R * 0.7} 0 ${-R * 0.72} Q ${-R * 0.9} ${-R * 0.7} ${-R * 1.12} ${-R * 0.1} Z`} fill="#D9A441" />;
};
const Topknot: React.FC<{who: Who}> = ({who}) => {
  const R = SPEC[who].headR;
  return <g><path d={`M ${-R * 1.04} ${-R * 0.35} Q 0 ${-R * 1.4} ${R * 1.04} ${-R * 0.35} Q 0 ${-R * 0.95} ${-R * 1.04} ${-R * 0.35} Z`} fill="#1A1622" /><path d={rrectD(-R * 0.16, -R * 1.45, R * 0.32, R * 0.42, R * 0.12)} fill="#1A1622" /></g>;
};
const Headband: React.FC<{who: Who}> = ({who}) => {
  const R = SPEC[who].headR;
  return <path d={`M ${-R * 1.02} ${-R * 0.48} Q 0 ${-R * 0.72} ${R * 1.02} ${-R * 0.48}`} stroke="#E8DCC4" strokeWidth={R * 0.2} fill="none" />;
};
const TraderHat: React.FC = () => {
  const R = SPEC.gus.headR;
  return <g><path d={`M ${-R * 1.6} ${-R * 0.62} Q 0 ${-R * 0.9} ${R * 1.6} ${-R * 0.62} Q 0 ${-R * 0.5} ${-R * 1.6} ${-R * 0.62} Z`} fill="#2A2230" /><path d={`M ${-R * 0.8} ${-R * 0.7} Q ${-R * 0.8} ${-R * 1.5} 0 ${-R * 1.55} Q ${R * 0.8} ${-R * 1.5} ${R * 0.8} ${-R * 0.7} Z`} fill="#2A2230" /><path d={`M ${-R * 0.8} ${-R * 0.82} L ${R * 0.8} ${-R * 0.82}`} stroke="#C9A441" strokeWidth={6} /></g>;
};
const BackBasket: React.FC = () => <g transform="translate(-58 -120)"><path d="M -36 -60 L 36 -60 L 28 30 L -28 30 Z" fill="#C49A5A" />{[-40, -20, 0, 20].map((y) => <path key={y} d={`M -34 ${y} L 34 ${y}`} stroke="#8E6A36" strokeWidth={4} />)}</g>;

// ---------- the dresser ----------
export const Dressed14: React.FC<{look: Look14; pose: Pose; blade?: Blade | null; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; helmet?: boolean; cloak?: boolean; sway?: number}> = ({look, pose, blade, mid, holdR, holdL, shadow = false, helmet = true, cloak = false, sway = 0}) => {
  const who = whoOf14(look);
  const side = useContext(GusSideCtx) && isSide(pose.turn ?? 0);
  const sword = blade ? <g transform={`translate(${blade.c[0]} ${blade.c[1]}) rotate(${blade.a})`}>{blade.kind === 'katana' ? <Katana /> : <KnightSword />}</g> : null;
  let vest: React.ReactNode = null, over: React.ReactNode = null, headwear: React.ReactNode = null, behind: React.ReactNode = null;
  let pal: Record<string, string> = {};
  let torsoC: string | undefined;
  if (look === 'samurai') { vest = <SamuraiVest pose={pose} />; over = <SamuraiArms pose={pose} />; torsoC = ARM.redDk; pal = KIMONO; }
  if (look === 'kimono') { pal = KIMONO; vest = <><KimonoFront who="vik" c={KIMONO.blazer} /><Sash who="vik" /></>; }
  if (look === 'vik-shell') { pal = KIMONO; vest = <><KimonoFront who="vik" c={KIMONO.blazer} /><Sash who="vik" /><KnightVest pose={pose} who="vik" /></>; }
  if (look === 'knight') { vest = <>{cloak ? <Cloak sway={sway} /> : null}{side ? <KnightVestSide pose={pose} /> : <KnightVest pose={pose} />}</>; over = <KnightArms pose={pose} />; headwear = helmet ? (side ? <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}><KnightHelmetSide /></g> : <KnightHelmet />) : null; }
  if (look === 'nik') { vest = <Apron who="nik" />; headwear = <Soot />; }
  if (look === 'tr') { pal = VILLAGER_PAL.tr; headwear = <TraderHat />; }
  if (look[0] === 'v' && look.length === 2) {
    pal = VILLAGER_PAL[look];
    if (look === 'v1') headwear = <StrawHat who="vik" />;
    if (look === 'v2') headwear = <Headscarf who="vik" />;
    if (look === 'v4') headwear = <Topknot who="vik" />;
    if (look === 'v5') { headwear = <Headband who="gus" />; vest = <Apron who="gus" />; }
    if (look === 'v3') behind = <BackBasket />;
    if (who === 'vik') vest = <><KimonoFront who="vik" c={pal.blazer} collar={pal.shirt} /><Sash who="vik" c="#3A2A20" /></>;
  }
  return (
    <PalCtx.Provider value={pal}>
      {behind}
      <Puppet who={who} pose={pose} rig="v2" shadow={shadow} shawl={look === 'gus' || look === 'knight'} cuff={who === 'vik' ? 0.6 : 1} vest={vest} over={over} torsoC={torsoC} mid={sword ?? mid} headwear={headwear} holdR={holdR} holdL={holdL} />
    </PalCtx.Provider>
  );
};
