// Short #15 "price war": costumes. Faces and builds never change; outfits are vests (spine space), headwear (head
// space), arm pieces riding the upper-arm bone (over) and PalCtx colour overrides.
//  vik  shopkeeper: cream shirt, sleeves rolled, sleeve garters, mustard waistcoat, green shop apron
//  gus  old sailor: navy coat with two rows of buttons, flat blue cap (front AND side drawings: GusSideCtx)
//  nik  errand boy: too-big flat cap, braces, rolled trousers (his orange shirt stays)
//  hat  the tall-hat man: black coat, very tall hat, cane (stiff, proud; never evil)
//  t1-t5 the five townspeople (1905): shawl, straw boater, bowler, apron, braces. The same five all through.
//  dow  Herbert Dow, only ever seen from behind: shirt sleeves, braces
import React, {useContext} from 'react';
import {GusSideCtx, isSide} from '../../flatgeo/GusSide';
import {Arm, Pose, Puppet, PalCtx, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P, Who, circleD, ellipseD, rrectD} from '../../flatgeo/style';

export type Look15 = 'vik' | 'gus' | 'nik' | 'hat' | 't1' | 't2' | 't3' | 't4' | 't5' | 'dow' | 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6';
export const whoOf15 = (l: Look15): Who => (l === 'gus' || l === 't3' || l === 't5' || l === 'a3' || l === 'a6' ? 'gus' : l === 'nik' ? 'nik' : 'vik');
// a1–a6: the giants' own customers across the sea (new colours, hats and hair; never Vik's town)
export const ABROAD: Look15[] = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
export const TOWN: Look15[] = ['t1', 't2', 't3', 't4', 't5'];

export const PAL15: Record<Look15, Record<string, string>> = {
  vik: {blazer: '#F2E8D2', shirt: '#F2E8D2', tie: '#F2E8D2', pants: '#4A4A5E', shoe: '#3A2A2A'},
  gus: {apron: '#26335A', shirt: '#2C3B66', sleeve: '#26335A', border: '#1B2544', pants: '#3A3A4E', shoe: '#2A2020'},
  nik: {pants: '#4E5E86', shoe: '#5E3A24'},
  hat: {skin: '#C9A68A', hair: '#3A3440', blazer: '#24222C', shirt: '#ECE8E0', tie: '#5A5C66', pants: '#2E2C36', shoe: '#18171E', cheek: '#C98A7A'},
  t1: {skin: '#D4A07A', hair: '#5A3424', blazer: '#6E4A6E', shirt: '#F0E0D0', tie: '#6E4A6E', pants: '#4A3A5A', shoe: '#3A2A3A', cheek: '#E88A7A'},
  t2: {skin: '#A86F4A', hair: '#2A2230', blazer: '#7A8A4A', shirt: '#E8DCC0', tie: '#8E3A2E', pants: '#5A4A3A', shoe: '#3A2A2A'},
  t3: {skin: '#B07A56', beard: '#5A4A40', apron: '#3E5E7A', shirt: '#D8CCB0', sleeve: '#3E5E7A', pants: '#4A4048', shoe: '#2E2626', specs: '#B07A56', border: '#3E5E7A'},
  t4: {skin: '#C28C66', hair: '#1A1622', blazer: '#5A5E6E', shirt: '#DCD6C8', tie: '#5A5E6E', pants: '#3A3A4A', shoe: '#2A2230'},
  t5: {skin: '#9A6446', beard: '#3A2A26', apron: '#6E4A3A', shirt: '#E4D8C0', sleeve: '#9A6446', pants: '#3E4E6A', shoe: '#2A2020', specs: '#9A6446', border: '#6E4A3A'},
  a1: {skin: '#E2B48E', hair: '#B5562E', blazer: '#2E7E7A', shirt: '#F4EEE0', tie: '#2E7E7A', pants: '#2E4E5A', shoe: '#2A2230', cheek: '#E88A7A'},
  a2: {skin: '#8E5A3C', hair: '#1A1418', blazer: '#7E2E3E', shirt: '#EDE4D4', tie: '#D9A441', pants: '#3A2E36', shoe: '#1E1A1E'},
  a3: {skin: '#E0B094', beard: '#C8642E', apron: '#C99A3A', shirt: '#F0E6CE', sleeve: '#C99A3A', pants: '#5A4E3A', shoe: '#3A2A20', specs: '#E0B094', border: '#A87E2A'},
  a4: {skin: '#C68E6A', hair: '#E8D8B0', blazer: '#8E7AB0', shirt: '#F6F0E6', tie: '#5E4E86', pants: '#4E446A', shoe: '#2A2440', cheek: '#E39A88'},
  a5: {skin: '#B07250', hair: '#3A2A22', blazer: '#B05A2E', shirt: '#EAE2D0', tie: '#3A5E8E', pants: '#3A3A4A', shoe: '#2A2020'},
  a6: {skin: '#D8A27E', beard: '#E8E4DC', apron: '#4E8E6E', shirt: '#EEE8DA', sleeve: '#4E8E6E', pants: '#3E4A3E', shoe: '#2A2420', specs: '#D8A27E', border: '#3A6E52'},
  dow: {hair: '#4A3426', blazer: '#EFE8DA', shirt: '#EFE8DA', tie: '#EFE8DA', pants: '#3E3A46', shoe: '#2A2020'},
};
export const W15 = {mustard: '#D9A441', mustardDk: '#B0822E', apron: '#3E7A4E', apronDk: '#2E5E3C', garter: '#7A2E26', navyBtn: '#E0B65A', cap: '#2E4A7A', capDk: '#1E3460', braces: '#3A2A26'};
export const EXTRA15 = Array.from(new Set([...Object.values(PAL15).flatMap((p) => Object.values(p)), ...Object.values(W15), '#24222C', '#F2A33A', '#3A3846', '#9A6A3E', '#C08E5A', '#5E3E26']));

const torsoFrame = (who: Who, pose: Pose) => {
  const S = SPEC[who], th = pose.turn ?? 0, widthK = 0.62 + 0.38 * Math.abs(Math.cos(th));
  const tw = S.torsoWT * widthK * (1 + 0.05 * (pose.breathe ?? 0)), bw = S.torsoWB * widthK;
  return {S, th, tw, bw, top: S.torsoTop - (pose.shrug ?? 0) * 0.7, bot: S.torsoBot, ox: Math.sin(th) * tw * 0.28, back: Math.cos(th) < -0.2, cs: pose.coatSway ?? 0};
};

// ---------- Vik ----------
const VikVest: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose);
  const wt = tw * 0.5, wb = bw * 0.53, h = bot - top;
  const body = `M ${-wt + 6} ${top + 4} L ${wt - 6} ${top + 4} Q ${wt + 1} ${top + 6} ${wt + 1} ${top + 18} L ${wb + cs * 0.5} ${bot + 6} L ${-wb + cs * 0.5} ${bot + 6} L ${-wt - 1} ${top + 18} Q ${-wt - 1} ${top + 6} ${-wt + 6} ${top + 4} Z`;
  if (back) return <g><path d={body} fill={W15.mustard} /><path d={`M ${-wb * 0.6} ${bot - 30} L ${wb * 0.6} ${bot - 30}`} stroke={W15.apronDk} strokeWidth={8} /></g>;
  const ay = top + h * 0.34; // apron bib top
  const al = 120 - Math.min(90, Math.max(0, (pose.pelvis?.[1] ?? 0) - 40) * 0.8); // seated: the apron lies on his lap
  return (
    <g>
      <path d={body} fill={W15.mustard} />
      {/* V opening: the cream shirt */}
      <path d={`M ${ox - 26} ${top + 2} L ${ox} ${top + h * 0.44} L ${ox + 26} ${top + 2} Z`} fill="#F2E8D2" />
      <path d={`M ${ox - 26} ${top + 2} L ${ox - 2} ${top + h * 0.44}`} stroke={W15.mustardDk} strokeWidth={4} />
      <path d={`M ${ox + 26} ${top + 2} L ${ox + 2} ${top + h * 0.44}`} stroke={W15.mustardDk} strokeWidth={4} />
      {[0.52, 0.66, 0.8].map((u) => <path key={u} d={circleD(ox, top + h * u, 4.5)} fill={W15.mustardDk} />)}
      {/* green shop apron: bib, neck strap, waist tie; it hangs past the hips */}
      <path d={`M ${ox - 30} ${ay} L ${ox + 30} ${ay} L ${ox + 34} ${bot - 18} L ${ox + bw * 0.5 + cs} ${bot + al} Q ${ox} ${bot + al + 12} ${ox - bw * 0.5 + cs} ${bot + al} L ${ox - 34} ${bot - 18} Z`} fill={W15.apron} />
      <path d={`M ${ox - 28} ${ay} L ${ox - 30} ${top + 2} M ${ox + 28} ${ay} L ${ox + 30} ${top + 2}`} stroke={W15.apronDk} strokeWidth={5} />
      <path d={`M ${-wb} ${bot - 22} L ${wb} ${bot - 22}`} stroke={W15.apronDk} strokeWidth={7} />
      {al > 70 ? <path d={rrectD(ox - 22, bot + 30, 44, 34, 6)} fill={W15.apronDk} opacity={0.7} /> : null}
    </g>
  );
};
// garters and rolled sleeves, riding the upper-arm / forearm bones of the near arm(s)
const SleeveBits: React.FC<{who: Who; pose: Pose; skin: string; garter: boolean; roll: boolean}> = ({who, pose, skin, garter, roll}) => {
  const th = pose.turn ?? 0, S = SPEC[who];
  const out: React.ReactNode[] = [];
  ([-1, 1] as const).forEach((side) => {
    if (Math.cos(side * Math.PI / 2 + th) < -0.25) return;
    const a: Arm = (side === -1 ? pose.armL : pose.armR) ?? {sh: 8, el: 6};
    const g = armGeom2(who, th, side, a, pose.shrug ?? 0);
    const ang = (Math.atan2(g.el[1] - g.sp[1], g.el[0] - g.sp[0]) * 180) / Math.PI - 90;
    if (garter) out.push(<g key={`g${side}`} transform={`translate(${g.sp[0]} ${g.sp[1]}) rotate(${ang})`}><path d={rrectD(-S.armW0 * 0.56, g.sh * 0.5, S.armW0 * 1.12, 8, 3)} fill={W15.garter} /></g>);
    if (roll) {
      // forearm skin from just below the elbow to the cuff, then the rolled cream band at the elbow
      const fa = (Math.atan2(g.wr[1] - g.el[1], g.wr[0] - g.el[0]) * 180) / Math.PI - 90, fl = Math.hypot(g.wr[0] - g.el[0], g.wr[1] - g.el[1]);
      out.push(
        <g key={`r${side}`} transform={`translate(${g.el[0]} ${g.el[1]}) rotate(${fa})`}>
          <path d={`M ${-S.armW1 * 0.62} 10 L ${S.armW1 * 0.62} 10 L ${S.armW1 * 0.5} ${fl * 0.86} L ${-S.armW1 * 0.5} ${fl * 0.86} Z`} fill={skin} />
          <path d={rrectD(-S.armW0 * 0.62, -2, S.armW0 * 1.24, 16, 7)} fill="#E4D8BE" />
        </g>,
      );
    }
  });
  return <>{out}</>;
};

// ---------- Gus: navy coat, two rows of buttons, flat blue cap ----------
const GusCoat: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back} = torsoFrame('gus', pose);
  const h = bot - top;
  if (back) return <path d={`M ${-tw / 2} ${top + 10} L ${tw / 2} ${top + 10} L ${bw / 2} ${bot + 18} L ${-bw / 2} ${bot + 18} Z`} fill={W15.capDk} opacity={0.25} />;
  return (
    <g>
      {/* the coat's lower hem flares a little past the hips */}
      <path d={`M ${-bw / 2 - 4} ${bot - 8} L ${bw / 2 + 4} ${bot - 8} L ${bw / 2 + 10} ${bot + 22} Q 0 ${bot + 30} ${-bw / 2 - 10} ${bot + 22} Z`} fill="#26335A" />
      {/* collar + lapels, with the white beard over them */}
      <path d={`M ${ox - 40} ${top + 2} L ${ox - 6} ${top + h * 0.46} L ${ox - 50} ${top + h * 0.2} Z`} fill="#1B2544" />
      <path d={`M ${ox + 40} ${top + 2} L ${ox + 6} ${top + h * 0.46} L ${ox + 50} ${top + h * 0.2} Z`} fill="#1B2544" />
      {[0.5, 0.68, 0.86].map((u) => [-1, 1].map((s) => <path key={`${u}${s}`} d={circleD(ox + s * 22, top + h * u, 6)} fill={W15.navyBtn} />))}
      <path d={`M ${ox} ${top + h * 0.46} L ${ox} ${bot + 20}`} stroke="#1B2544" strokeWidth={4} />
    </g>
  );
};
const GusCoatSide: React.FC<{pose: Pose}> = ({pose}) => {
  const {top, bot} = torsoFrame('gus', pose);
  const h = bot - top;
  return (
    <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}>
      {/* side on: the coat's double front sits forward (+x), one row of buttons shows, the collar stands up at the back */}
      <path d={`M -54 ${top + 8} Q -10 ${top - 8} 40 ${top + 4} Q 66 ${top + h * 0.5} 60 ${bot + 22} Q 0 ${bot + 34} -60 ${bot + 20} Q -70 ${top + h * 0.5} -54 ${top + 8} Z`} fill="#2C3B66" />
      <path d={`M 18 ${top + 6} L 44 ${top + 2} L 30 ${top + h * 0.38} Z`} fill="#1B2544" />
      {[0.5, 0.68, 0.86].map((u) => <path key={u} d={circleD(40, top + h * u, 6)} fill={W15.navyBtn} />)}
      <path d={`M -60 ${bot + 20} Q 0 ${bot + 34} 60 ${bot + 22}`} stroke="#1B2544" strokeWidth={5} fill="none" />
    </g>
  );
};
export const SailorCap: React.FC = () => {
  const R = SPEC.gus.headR;
  return (
    <g>
      <path d={`M ${-R * 1.12} ${-R * 0.62} Q ${-R * 1.2} ${-R * 1.12} 0 ${-R * 1.18} Q ${R * 1.2} ${-R * 1.12} ${R * 1.12} ${-R * 0.62} Z`} fill={W15.cap} />
      <path d={`M ${-R * 1.0} ${-R * 0.64} Q 0 ${-R * 0.74} ${R * 1.0} ${-R * 0.64} L ${R * 0.98} ${-R * 0.5} Q 0 ${-R * 0.6} ${-R * 0.98} ${-R * 0.5} Z`} fill={W15.capDk} />
      <path d={`M ${-R * 0.72} ${-R * 0.5} Q 0 ${-R * 0.62} ${R * 0.72} ${-R * 0.5} Q ${R * 0.5} ${-R * 0.36} 0 ${-R * 0.36} Q ${-R * 0.5} ${-R * 0.36} ${-R * 0.72} ${-R * 0.5} Z`} fill="#18284A" />
      <path d={`M ${-R * 0.5} ${-R * 1.02} Q 0 ${-R * 1.12} ${R * 0.4} ${-R * 1.04}`} stroke="#4A66A0" strokeWidth={R * 0.08} fill="none" strokeLinecap="round" />
    </g>
  );
};
// side view: the cap's crown sits back, its peak points forward (+x, over the brow); mirrored by the dresser
export const SailorCapSide: React.FC = () => {
  const R = SPEC.gus.headR;
  return (
    <g>
      <path d={`M ${-R * 1.02} ${-R * 0.5} Q ${-R * 1.14} ${-R * 1.12} ${-R * 0.06} ${-R * 1.16} Q ${R * 0.84} ${-R * 1.14} ${R * 0.96} ${-R * 0.6} L ${R * 0.92} ${-R * 0.5} Z`} fill={W15.cap} />
      <path d={`M ${-R * 1.0} ${-R * 0.58} L ${R * 0.94} ${-R * 0.64} L ${R * 0.92} ${-R * 0.48} L ${-R * 0.98} ${-R * 0.44} Z`} fill={W15.capDk} />
      <path d={`M ${R * 0.6} ${-R * 0.5} Q ${R * 1.2} ${-R * 0.56} ${R * 1.42} ${-R * 0.36} Q ${R * 1.1} ${-R * 0.3} ${R * 0.6} ${-R * 0.36} Z`} fill="#18284A" />
      <path d={`M ${-R * 0.7} ${-R * 1.0} Q ${-R * 0.1} ${-R * 1.12} ${R * 0.5} ${-R * 1.02}`} stroke="#4A66A0" strokeWidth={R * 0.08} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- Nik ----------
const NikBits: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back} = torsoFrame('nik', pose);
  return (
    <g>
      {[-1, 1].map((s) => <path key={s} d={`M ${ox * 0.5 + s * tw * 0.26} ${top + 4} L ${ox * 0.5 + s * bw * 0.24} ${bot + 2}`} stroke={W15.braces} strokeWidth={9} strokeLinecap="round" />)}
      {!back ? [-1, 1].map((s) => <path key={`b${s}`} d={circleD(ox * 0.5 + s * bw * 0.24, bot - 6, 4.5)} fill="#C9A441" />) : null}
    </g>
  );
};
const FlatCapBig: React.FC = () => {
  const R = SPEC.nik.headR;
  return (
    <g>
      <path d={`M ${-R * 1.22} ${-R * 0.42} Q ${-R * 1.3} ${-R * 1.22} ${R * 0.1} ${-R * 1.22} Q ${R * 1.36} ${-R * 1.12} ${R * 1.24} ${-R * 0.46} Z`} fill="#7A6A5A" />
      <path d={`M ${-R * 1.1} ${-R * 0.46} Q 0 ${-R * 0.6} ${R * 1.2} ${-R * 0.48} Q ${R * 1.5} ${-R * 0.36} ${R * 1.3} ${-R * 0.26} Q 0 ${-R * 0.36} ${-R * 1.1} ${-R * 0.32} Z`} fill="#5E5044" />
      <path d={circleD(R * 0.05, -R * 1.18, R * 0.1)} fill="#5E5044" />
    </g>
  );
};
// rolled trouser cuffs: drawn on the ankles (legs are in body space; the dresser gets the leg pose)
const Cuffs: React.FC<{pose: Pose}> = () => null;

// ---------- the tall-hat man ----------
export const TallHat: React.FC<{crush?: number}> = ({crush = 0}) => {
  const R = SPEC.vik.headR, hh = R * 2.6 * (1 - 0.45 * crush);
  return (
    <g transform={`rotate(${-8 * crush})`}>
      <path d={rrectD(-R * 1.42, -R * 0.86, R * 2.84, R * 0.24, R * 0.12)} fill="#14131A" />
      <path d={`M ${-R * 0.82} ${-R * 0.8} L ${-R * 0.88 - crush * 6} ${-R * 0.8 - hh} Q 0 ${-R * 0.8 - hh - 8 + crush * 20} ${R * 0.88 + crush * 8} ${-R * 0.8 - hh + crush * 18} L ${R * 0.82} ${-R * 0.8} Z`} fill="#1E1D24" />
      <path d={rrectD(-R * 0.84, -R * 1.18, R * 1.68, R * 0.3, 2)} fill="#5A5C66" />
      <path d={rrectD(-R * 0.6, -R * 0.8 - hh + 10, R * 0.22, hh - 30, 6)} fill="#3A3846" opacity={0.6} />
    </g>
  );
};

// ---------- the five townspeople ----------
const Shawl: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, top, ox} = torsoFrame('vik', pose);
  return <path d={`M ${-tw * 0.62} ${top + 4} Q 0 ${top - 14} ${tw * 0.62} ${top + 4} L ${tw * 0.5} ${top + 70} L ${ox} ${top + 130} L ${-tw * 0.5} ${top + 70} Z`} fill="#8E3A4E" />;
};
const Bun: React.FC = () => { const R = SPEC.vik.headR; return <g><path d={circleD(-R * 0.1, -R * 1.18, R * 0.36)} fill="#5A3424" /><path d={`M ${-R * 1.04} ${-R * 0.3} Q ${-R * 1.0} ${-R * 1.12} 0 ${-R * 1.1} Q ${R * 1.0} ${-R * 1.12} ${R * 1.04} ${-R * 0.3} Q ${R * 0.7} ${-R * 0.86} 0 ${-R * 0.88} Q ${-R * 0.7} ${-R * 0.86} ${-R * 1.04} ${-R * 0.3} Z`} fill="#5A3424" /></g>; };
const Boater: React.FC = () => { const R = SPEC.vik.headR; return <g><path d={ellipseD(0, -R * 0.74, R * 1.6, R * 0.2)} fill="#E8C878" /><path d={rrectD(-R * 0.86, -R * 1.28, R * 1.72, R * 0.56, R * 0.08)} fill="#E8C878" /><path d={rrectD(-R * 0.86, -R * 0.92, R * 1.72, R * 0.16, 2)} fill="#8E2E2A" /></g>; };
const Bowler: React.FC = () => { const R = SPEC.gus.headR; return <g><path d={ellipseD(0, -R * 0.66, R * 1.4, R * 0.18)} fill="#2E2A30" /><path d={`M ${-R * 0.9} ${-R * 0.66} Q ${-R * 0.94} ${-R * 1.5} 0 ${-R * 1.5} Q ${R * 0.94} ${-R * 1.5} ${R * 0.9} ${-R * 0.66} Z`} fill="#3A3440" /><path d={rrectD(-R * 0.9, -R * 0.86, R * 1.8, R * 0.14, 2)} fill="#1E1A22" /></g>; };
const WhiteApron: React.FC<{pose: Pose}> = ({pose}) => {
  const {bw, top, bot, ox} = torsoFrame('vik', pose);
  return <path d={`M ${ox - 30} ${top + 60} L ${ox + 30} ${top + 60} L ${ox + bw * 0.5} ${bot + 110} L ${ox - bw * 0.5} ${bot + 110} Z`} fill="#F4F0E6" />;
};
const Braces: React.FC<{pose: Pose; who: Who}> = ({pose, who}) => {
  const {tw, bw, top, bot, ox} = torsoFrame(who, pose);
  return <g>{[-1, 1].map((s) => <path key={s} d={`M ${ox * 0.5 + s * tw * 0.24} ${top + 4} L ${ox * 0.5 + s * bw * 0.22} ${bot + 2}`} stroke="#5E2A22" strokeWidth={10} strokeLinecap="round" />)}</g>;
};
const ParthairDow: React.FC = () => null;
const Cloche: React.FC<{c: string; band: string}> = ({c, band}) => { const R = SPEC.vik.headR; return <g><path d={`M ${-R * 1.12} ${-R * 0.36} Q ${-R * 1.1} ${-R * 1.42} 0 ${-R * 1.4} Q ${R * 1.1} ${-R * 1.42} ${R * 1.12} ${-R * 0.36} Q ${R * 0.6} ${-R * 0.5} 0 ${-R * 0.5} Q ${-R * 0.6} ${-R * 0.5} ${-R * 1.12} ${-R * 0.36} Z`} fill={c} /><path d={rrectD(-R * 1.06, -R * 0.74, R * 2.12, R * 0.18, 3)} fill={band} /><path d={circleD(R * 0.7, -R * 0.66, R * 0.16)} fill={band} /></g>; };
const Fedora: React.FC<{c: string; band: string}> = ({c, band}) => { const R = SPEC.vik.headR; return <g><path d={ellipseD(0, -R * 0.74, R * 1.7, R * 0.2)} fill={c} /><path d={`M ${-R * 0.9} ${-R * 0.74} L ${-R * 0.8} ${-R * 1.5} Q 0 ${-R * 1.3} ${R * 0.8} ${-R * 1.5} L ${R * 0.9} ${-R * 0.74} Z`} fill={c} /><path d={rrectD(-R * 0.9, -R * 0.98, R * 1.8, R * 0.2, 2)} fill={band} /></g>; };
const Beret: React.FC<{c: string}> = ({c}) => { const R = SPEC.gus.headR; return <g><path d={ellipseD(R * 0.2, -R * 0.86, R * 1.2, R * 0.42)} fill={c} /><path d={`M ${R * 0.2} ${-R * 1.26} l 4 -14`} stroke={c} strokeWidth={6} strokeLinecap="round" /></g>; };
const HighBun: React.FC<{c: string}> = ({c}) => { const R = SPEC.vik.headR; return <g><path d={circleD(0, -R * 1.42, R * 0.44)} fill={c} /><path d={`M ${-R * 1.04} ${-R * 0.2} Q ${-R * 1.04} ${-R * 1.16} 0 ${-R * 1.12} Q ${R * 1.04} ${-R * 1.16} ${R * 1.04} ${-R * 0.2} Q ${R * 0.7} ${-R * 0.86} 0 ${-R * 0.88} Q ${-R * 0.7} ${-R * 0.86} ${-R * 1.04} ${-R * 0.2} Z`} fill={c} /><path d={rrectD(-R * 0.5, -R * 1.2, R * 1.0, R * 0.12, 3)} fill="#C2423A" /></g>; };
const Scarf: React.FC<{pose: Pose; c: string}> = ({pose, c}) => { const {tw, top, ox} = torsoFrame('vik', pose); return <g><path d={`M ${-tw * 0.4} ${top - 2} Q 0 ${top + 18} ${tw * 0.4} ${top - 2} L ${tw * 0.36} ${top + 16} Q 0 ${top + 34} ${-tw * 0.36} ${top + 16} Z`} fill={c} /><path d={rrectD(ox + 10, top + 14, 18, 70, 6)} fill={c} /></g>; };

// ---------- the dresser ----------
export const Dressed15: React.FC<{look: Look15; pose: Pose; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; crush?: number}> = ({look, pose, mid, holdR, holdL, shadow = false, crush = 0}) => {
  const who = whoOf15(look);
  const side = useContext(GusSideCtx) && who === 'gus' && isSide(pose.turn ?? 0);
  const pal = PAL15[look];
  let vest: React.ReactNode = null, over: React.ReactNode = null, headwear: React.ReactNode = null, shawl = false;
  const mirror = Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined;
  if (look === 'vik') { vest = <VikVest pose={pose} />; over = <SleeveBits who="vik" pose={pose} skin="#B57A54" garter roll />; }
  if (look === 'dow') { vest = <Braces pose={pose} who="vik" />; over = <SleeveBits who="vik" pose={pose} skin="#C48E68" garter={false} roll />; }
  if (look === 'gus') { shawl = true; vest = side ? <GusCoatSide pose={pose} /> : <GusCoat pose={pose} />; headwear = side ? <g transform={mirror}><SailorCapSide /></g> : <SailorCap />; }
  if (look === 'nik') { vest = <><NikBits pose={pose} /><Cuffs pose={pose} /></>; headwear = <FlatCapBig />; }
  if (look === 'hat') headwear = crush < 0 ? null : <TallHat crush={crush} />; // crush < 0: hat off
  if (look === 't1') { vest = <Shawl pose={pose} />; headwear = <Bun />; }
  if (look === 't2') headwear = <Boater />;
  if (look === 't3') headwear = <Bowler />;
  if (look === 't4') vest = <WhiteApron pose={pose} />;
  if (look === 't5') vest = <Braces pose={pose} who="gus" />;
  if (look === 'a1') { headwear = <Cloche c="#E2C46A" band="#2E7E7A" />; vest = <Scarf pose={pose} c="#E2C46A" />; }
  if (look === 'a2') headwear = <Fedora c="#5A4E44" band="#D9A441" />;
  if (look === 'a3') headwear = <Beret c="#7E2E3E" />;
  if (look === 'a4') { headwear = <HighBun c="#E8D8B0" />; vest = <WhiteApron pose={pose} />; }
  if (look === 'a5') { headwear = <Fedora c="#2E3E5A" band="#B05A2E" />; vest = <Scarf pose={pose} c="#3A5E8E" />; }
  if (look === 'a6') headwear = <Beret c="#2E7E7A" />;
  return (
    <PalCtx.Provider value={pal}>
      <Puppet who={who} pose={pose} rig="v2" shadow={shadow} shawl={shawl || look === 't3'} cuff={who === 'vik' ? 0.6 : 1} vest={vest} over={over} mid={mid} headwear={headwear} holdR={holdR} holdL={holdL} />
    </PalCtx.Provider>
  );
};
export const _unused15 = {ParthairDow, P: null as P | null};
