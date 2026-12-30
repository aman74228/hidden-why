// Short #17 "He Sold the Eiffel Tower. Then He Sold It Again." (slug 17-eiffel): costumes. Faces, skin and builds never
// change (Vik keeps his own face and skin, no moustache). Registered into costume16's opt-in EXT16 table, so all the #16
// kit (Cast16, h16 helpers) works with these looks. Strong red is NOT used on any costume (red = SOLD sign, seal, book).
//  off    Vik, "the official": dove-grey three-piece suit, spats, pale homburg, white silk scarf (a spring: x.sc = bend)
//  trav   Vik travelling: long camel coat over the suit, homburg, scarf
//  vik17  Vik as himself (his own teal jacket), before the revolving door
//  gus17  Gus, old scrap dealer: flat cap, leather apron over a waistcoat, iron-dust hands, white beard (front + side art)
//  nik17  Nik, hotel bellboy: pillbox hat, short plum jacket with brass buttons
//  yd     the young dealer (never named): too-new blue suit, big bow tie, nervous hands
//  d1..d4 the other four dealers at the first meeting · d5..d8 four different dealers at the second meeting
//  pol1 pol2  policemen in capes and kepis · clerk  the ministry clerk, sleeve garters · paint  a painter on a rope
//  pris   a man in prison grey, only ever from behind
import React from 'react';
import {Arm, Pose, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P, Who, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {Bowler16, EXT16, Extra16, FlatCap} from './costume16';

export const C17 = {
  dove: '#A9AEB6', doveDk: '#8E939C', doveLt: '#C4C8CE', silk: '#F7F4EE', silkSh: '#DEDAD2', homburg: '#D8D2C4', homburgDk: '#B8B0A0', band: '#6E6A64',
  camel: '#B8925E', camelDk: '#9A7646', leather: '#6E4630', leatherDk: '#553422', waist: '#4E5560', plum: '#6A3A62', plumDk: '#552C4E', brass: '#D2A84A',
  newBlue: '#3E66B0', bow: '#F2C84A', cape: '#2E3A5A', capeDk: '#222C46', kepi: '#2E3A5A', kepiTop: '#3E4C70', garter: '#8E6EA8', grey: '#8E9096', greyDk: '#6E7076',
};
type L17 = {pal: Record<string, string>; who: Who};
// every face keeps one skin (rule 8): these are fixed per person for the whole film
export const LOOK17: Record<string, L17> = {
  off: {who: 'vik', pal: {blazer: C17.dove, shirt: '#F4F2EC', tie: '#6E7A8E', pants: C17.doveDk, shoe: '#EEEAE2'}},
  trav: {who: 'vik', pal: {blazer: C17.camel, shirt: '#F4F2EC', tie: '#6E7A8E', pants: C17.doveDk, shoe: '#EEEAE2'}},
  vik17: {who: 'vik', pal: {tie: '#E8B33A'}},
  plain: {who: 'vik', pal: {blazer: '#7A5A3E', shirt: '#F0E8D8', tie: '#C9A24A', pants: '#5E4630', shoe: '#3A2A22'}}, // Vik before the con (brown suit, cap)
  gus17: {who: 'gus', pal: {apron: C17.leather, shirt: '#D8CEB8', sleeve: '#D8CEB8', border: C17.leatherDk, pants: '#4E4A52', shoe: '#2E2420'}},
  nik17: {who: 'nik', pal: {kurta: C17.plum, trim: C17.brass, pants: '#3A2E44', shoe: '#2A2028'}},
  yd: {who: 'vik', pal: {skin: '#E6B994', hair: '#B8642E', blazer: C17.newBlue, shirt: '#FFFFFF', tie: C17.bow, pants: '#34548E', shoe: '#2A2230', cheek: '#EE9A86'}},
  d1: {who: 'gus', pal: {skin: '#C68E6A', beard: '#4A3428', shave: '', apron: '#5E6E4A', shirt: '#E0D6C0', sleeve: '#5E6E4A', pants: '#3E3A36', shoe: '#2A2020', specs: '#C68E6A', border: '#4E5C3C'}},
  d2: {who: 'vik', pal: {skin: '#D8A880', hair: '#3A3036', blazer: '#5E5A66', shirt: '#EEE8DC', tie: '#2E5E5A', pants: '#4A4652', shoe: '#1E1A22'}},
  d3: {who: 'vik', pal: {skin: '#8E5A3C', hair: '#1A1418', blazer: '#7A5A3E', shirt: '#E8DCC4', tie: '#7A5A3E', pants: '#3E3A44', shoe: '#2A2020'}},
  d4: {who: 'gus', pal: {skin: '#E0B094', beard: '#9A9088', shave: '1', apron: '#3E4E5E', shirt: '#EDE6D6', sleeve: '#3E4E5E', pants: '#2E3440', shoe: '#1E1A1E', specs: '#5E5A56', border: '#2E3A48'}},
  d5: {who: 'vik', pal: {skin: '#C28C66', hair: '#6E4A30', blazer: '#3E5E4A', shirt: '#F0E8D8', tie: '#C9A24A', pants: '#2E4436', shoe: '#2A2020'}},
  d6: {who: 'gus', pal: {skin: '#A86F4A', beard: '#1E1A1E', shave: '', apron: '#6E5E7E', shirt: '#E4DCCC', sleeve: '#6E5E7E', pants: '#3A3446', shoe: '#2A2020', specs: '#A86F4A', border: '#5A4C6A'}},
  d7: {who: 'vik', pal: {skin: '#E2B48E', hair: '#C8C0B8', blazer: '#2E2E3A', shirt: '#F4F0E6', tie: '#4E6E8E', pants: '#24242E', shoe: '#18171E', cheek: '#E39A88'}},
  d8: {who: 'vik', pal: {skin: '#9A6446', hair: '#2A2226', blazer: '#8E7E5A', shirt: '#E8DCC0', tie: '#5E4A2E', pants: '#4E4636', shoe: '#2A2020'}},
  pol1: {who: 'vik', pal: {skin: '#D8A27E', hair: '#4A3028', blazer: C17.cape, shirt: '#E8E4DC', tie: C17.capeDk, pants: '#2A3248', shoe: '#18171E', cheek: '#E88A7A'}},
  pol2: {who: 'vik', pal: {skin: '#B07250', hair: '#1A1418', blazer: C17.cape, shirt: '#E8E4DC', tie: C17.capeDk, pants: '#2A3248', shoe: '#18171E'}},
  clerk: {who: 'vik', pal: {skin: '#E0B094', hair: '#6E6A66', blazer: '#F2EEE4', shirt: '#F2EEE4', tie: '#4E5A7A', pants: '#3A3A48', shoe: '#2A2230', cheek: '#E39A88'}},
  paint: {who: 'vik', pal: {skin: '#C68E6A', hair: '#3A2A22', blazer: '#E8E2D4', shirt: '#E8E2D4', tie: '#E8E2D4', pants: '#D8D0C0', shoe: '#5E4A3A'}},
  pris: {who: 'vik', pal: {skin: '#C3825A', hair: '#4A3A34', blazer: C17.grey, shirt: C17.grey, tie: C17.grey, pants: C17.greyDk, shoe: '#2E2A2E'}},
};
export type Look17 = keyof typeof LOOK17;
export const DEALERS1 = ['d1', 'd2', 'd3', 'd4'] as const;
export const DEALERS2 = ['d5', 'd6', 'd7', 'd8'] as const;
export const EXTRA17 = Array.from(new Set([...Object.values(LOOK17).flatMap((l) => Object.values(l.pal).filter((v) => v.startsWith('#'))), ...Object.values(C17)]));

// ---------- geometry helpers (copied from costume16: torso frame, visible arms) ----------
const torsoFrame = (who: Who, pose: Pose) => {
  const S = SPEC[who], th = pose.turn ?? 0, widthK = 0.62 + 0.38 * Math.abs(Math.cos(th));
  const tw = S.torsoWT * widthK * (1 + 0.05 * (pose.breathe ?? 0)), bw = S.torsoWB * widthK;
  return {S, th, tw, bw, top: S.torsoTop - (pose.shrug ?? 0) * 0.7, bot: S.torsoBot, ox: Math.sin(th) * tw * 0.28, back: Math.cos(th) < -0.2, cs: pose.coatSway ?? 0, flip: Math.sin(th) < 0 ? -1 : 1};
};
const arms = (who: Who, pose: Pose) => ([-1, 1] as const).filter((side) => Math.cos(side * Math.PI / 2 + (pose.turn ?? 0)) >= -0.25).map((side) => {
  const a: Arm = (side === -1 ? pose.armL : pose.armR) ?? {sh: 8, el: 6};
  return {side, g: armGeom2(who, pose.turn ?? 0, side, a, pose.shrug ?? 0)};
});
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

// ---------- Vik, the official ----------
// three-piece: coat skirts, a waistcoat V with a watch chain, lapels, a pocket square; c / c2 = coat colours (travel coat)
const Suit3: React.FC<{pose: Pose; c?: string; dk?: string; long?: boolean}> = ({pose, c = C17.dove, dk = C17.doveDk, long = false}) => {
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose), h = bot - top, len = long ? 128 : 60; // the long coat ends at the knee: a floor-length one hides the legs and cuts into the ground
  if (back) return <g><path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 10 + (long ? 20 : 0) + cs} ${bot + len} L ${-bw / 2 - 10 - (long ? 20 : 0) + cs} ${bot + len} Z`} fill={c} /><path d={`M 0 ${top + h * 0.3} L ${cs * 0.6} ${bot + len - 4}`} stroke={dk} strokeWidth={4} /></g>;
  return (
    <g>
      <path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 10 + (long ? 24 : 0) + cs} ${bot + len} L ${ox + 8 + cs} ${bot + len - 6} L ${ox - 8 + cs} ${bot + len - 6} L ${-bw / 2 - 10 - (long ? 24 : 0) + cs} ${bot + len} Z`} fill={c} />
      {/* waistcoat V (lighter grey) with the shirt and tie in the neck */}
      <path d={`M ${ox - 34} ${top + 2} L ${ox} ${top + h * 0.56} L ${ox + 34} ${top + 2} Z`} fill="#F4F2EC" />
      <path d={`M ${ox - 6} ${top + 4} L ${ox + 6} ${top + 4} L ${ox + 5} ${top + h * 0.4} L ${ox} ${top + h * 0.46} L ${ox - 5} ${top + h * 0.4} Z`} fill="#6E7A8E" />
      <path d={`M ${ox - 26} ${top + h * 0.3} L ${ox} ${top + h * 0.62} L ${ox + 26} ${top + h * 0.3} L ${ox + 24} ${bot - 2} L ${ox - 24} ${bot - 2} Z`} fill={C17.doveLt} />
      {[0.66, 0.78, 0.9].map((u) => <path key={u} d={circleD(ox, top + h * u, 4)} fill={C17.doveDk} />)}
      <path d={`M ${ox - 20} ${bot - 26} Q ${ox + 2} ${bot - 6} ${ox + 22} ${bot - 26}`} stroke="#D8D2C2" strokeWidth={3} fill="none" />
      {/* lapels */}
      <path d={`M ${ox - 42} ${top + 2} L ${ox - 10} ${top + h * 0.6} L ${ox - 48} ${top + h * 0.28} Z M ${ox + 42} ${top + 2} L ${ox + 10} ${top + h * 0.6} L ${ox + 48} ${top + h * 0.28} Z`} fill={dk} />
      <path d={rrectD(ox + 26, top + h * 0.36, 18, 8, 2)} fill={C17.silk} />
      {long ? <path d={`M ${ox - 2} ${bot + 4} L ${ox - 2 + cs} ${bot + len - 8}`} stroke={dk} strokeWidth={4} /> : null}
    </g>
  );
};
// the white silk scarf: round the neck, one end over the chest, the other trailing (sc = bend deg, a spring)
const Scarf: React.FC<{pose: Pose; sc: number}> = ({pose, sc}) => {
  const {top, ox, back, flip} = torsoFrame('vik', pose);
  const b = Math.max(-70, Math.min(70, sc));
  const end = (x0: number, len: number, bend: number, w: number) => {
    const a = (bend * Math.PI) / 180, ex = x0 + Math.sin(a) * len, ey = top + 6 + Math.cos(a) * len, mx = x0 + Math.sin(a * 0.5) * len * 0.55, my = top + 6 + Math.cos(a * 0.5) * len * 0.55;
    return <path d={`M ${x0 - w / 2} ${top + 4} Q ${mx - w / 2} ${my} ${ex - w * 0.45} ${ey} L ${ex + w * 0.45} ${ey + 4} Q ${mx + w / 2} ${my} ${x0 + w / 2} ${top + 4} Z`} fill={C17.silk} />;
  };
  return (
    <g>
      {back ? end(0, 120, -b * flip, 28) : null}
      <path d={`M ${ox - 40} ${top - 6} Q ${ox} ${top + 16} ${ox + 40} ${top - 6} L ${ox + 36} ${top + 10} Q ${ox} ${top + 30} ${ox - 36} ${top + 10} Z`} fill={C17.silk} />
      <path d={`M ${ox - 30} ${top + 12} Q ${ox} ${top + 24} ${ox + 30} ${top + 12}`} stroke={C17.silkSh} strokeWidth={3} fill="none" />
      {!back ? <>{end(ox + flip * 20, 150, b * 0.35, 26)}{end(ox - flip * 18, 112, -6 * flip + b, 24)}</> : null}
      {!back ? <path d={`M ${ox - flip * 18 - 12} ${top + 22} l 24 0`} stroke={C17.silkSh} strokeWidth={3} /> : null}
    </g>
  );
};
// the pale homburg: a dented crown, a ribbon band, a curled brim (head space)
export const Homburg: React.FC<{R: number; tip?: number}> = ({R, tip = 0}) => (
  <g transform={`translate(0 ${-R * 0.7}) rotate(${tip})`}>
    <path d={`M ${-R * 1.34} 0 Q ${-R * 1.4} ${-R * 0.18} ${-R * 1.2} ${-R * 0.16} L ${R * 1.2} ${-R * 0.16} Q ${R * 1.4} ${-R * 0.18} ${R * 1.34} 0 Q 0 ${R * 0.2} ${-R * 1.34} 0 Z`} fill={C17.homburg} />
    <path d={`M ${-R * 0.82} ${-R * 0.12} L ${-R * 0.86} ${-R * 1.1} Q ${-R * 0.4} ${-R * 1.32} 0 ${-R * 1.08} Q ${R * 0.4} ${-R * 1.32} ${R * 0.86} ${-R * 1.1} L ${R * 0.82} ${-R * 0.12} Z`} fill={C17.homburg} />
    <path d={`M ${-R * 0.3} ${-R * 1.16} Q 0 ${-R * 0.96} ${R * 0.3} ${-R * 1.16}`} stroke={C17.homburgDk} strokeWidth={R * 0.06} fill="none" />
    <path d={rrectD(-R * 0.85, -R * 0.42, R * 1.7, R * 0.24, 2)} fill={C17.band} />
  </g>
);
// spats: pale covers over the shoes (the rig draws the shoe; this is just its colour) — kept in the palette

// ---------- Gus, the scrap dealer ----------
const Waistcoat17: React.FC<{pose: Pose; who: Who; c: string}> = ({pose, who, c}) => {
  const {tw, bw, top, bot, ox} = torsoFrame(who, pose), h = bot - top;
  return <g><path d={`M ${-tw / 2 + 6} ${top + 6} L ${ox - 18} ${top + 6} L ${ox} ${top + h * 0.36} L ${ox + 18} ${top + 6} L ${tw / 2 - 6} ${top + 6} L ${bw / 2} ${bot + 4} L ${-bw / 2} ${bot + 4} Z`} fill={c} />{[0.46, 0.62, 0.78].map((u) => <path key={u} d={circleD(ox, top + h * u, 4)} fill="#C9B88E" />)}</g>;
};
// the leather apron: a bib on a neck strap, tied at the waist, down past the knees; scuffs and a riveted pocket
const LeatherApron: React.FC<{pose: Pose}> = ({pose}) => {
  const {bw, top, bot, ox, back} = torsoFrame('gus', pose), h = bot - top;
  if (back) return <path d={`M ${-bw * 0.52} ${bot - 16} L ${bw * 0.52} ${bot - 16}`} stroke={C17.leatherDk} strokeWidth={7} />;
  return (
    <g>
      <path d={`M ${ox - 26} ${top + 4} L ${ox - 34} ${top + h * 0.4} M ${ox + 26} ${top + 4} L ${ox + 34} ${top + h * 0.4}`} stroke={C17.leatherDk} strokeWidth={6} />
      <path d={`M ${ox - 36} ${top + h * 0.38} L ${ox + 36} ${top + h * 0.38} L ${ox + bw * 0.5} ${bot + 50} Q ${ox} ${bot + 58} ${ox - bw * 0.5} ${bot + 50} Z`} fill={C17.leather} />
      <path d={`M ${-bw * 0.5} ${bot - 14} L ${bw * 0.5} ${bot - 14}`} stroke={C17.leatherDk} strokeWidth={7} />
      <path d={rrectD(ox - 24, bot + 4, 48, 30, 5)} fill={C17.leatherDk} />
      {[-20, 20].map((dx) => <path key={dx} d={circleD(ox + dx, bot + 8, 3)} fill={C17.brass} />)}
      <path d={`M ${ox - 20} ${top + h * 0.6} q 10 6 22 -2 M ${ox + 6} ${bot + 38} q 8 4 16 -4`} stroke="#8A5E42" strokeWidth={3} fill="none" />
    </g>
  );
};
const LeatherApronSide: React.FC<{pose: Pose}> = ({pose}) => {
  const {top, bot} = torsoFrame('gus', pose), h = bot - top;
  return (
    <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}>
      <path d={`M -40 ${top + 10} Q -6 ${top - 6} 34 ${top + 6} Q 52 ${top + h * 0.5} 48 ${bot + 12} Q 0 ${bot + 20} -42 ${bot + 10} Q -50 ${top + h * 0.5} -40 ${top + 10} Z`} fill={C17.waist} />
      <path d={`M 10 ${top + 2} L 34 ${top + h * 0.4}`} stroke={C17.leatherDk} strokeWidth={6} />
      <path d={`M 34 ${top + h * 0.38} Q 72 ${top + h * 0.7} 68 ${bot + 52} L 14 ${bot + 54} Q 22 ${top + h * 0.6} 34 ${top + h * 0.38} Z`} fill={C17.leather} />
      <path d={`M -56 ${bot - 14} L 62 ${bot - 14}`} stroke={C17.leatherDk} strokeWidth={7} />
      <path d={rrectD(30, bot + 6, 30, 26, 4)} fill={C17.leatherDk} />
    </g>
  );
};
// the flat cap, side art: crown rounded back over the head, peak forward over the brow
export const FlatCapSide: React.FC<{c: string; R: number}> = ({c, R}) => (
  <g>
    <path d={`M ${-R * 1.04} ${-R * 0.52} Q ${-R * 1.12} ${-R * 1.18} ${-R * 0.1} ${-R * 1.16} Q ${R * 0.9} ${-R * 1.12} ${R * 0.96} ${-R * 0.6} Z`} fill={c} />
    <path d={`M ${R * 0.5} ${-R * 0.64} Q ${R * 1.2} ${-R * 0.62} ${R * 1.42} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.38} ${R * 0.5} ${-R * 0.44} Z`} fill={c} opacity={0.85} />
    <path d={`M ${-R * 0.9} ${-R * 0.9} Q ${-R * 0.1} ${-R * 1.06} ${R * 0.6} ${-R * 0.86}`} stroke="#000" strokeOpacity={0.12} strokeWidth={R * 0.04} fill="none" />
  </g>
);
// iron dust on Gus's hands: small dark smudges riding the forearm bone, just above the hand (arm space)
const IronDust: React.FC<{pose: Pose}> = ({pose}) => (
  <>{arms('gus', pose).map(({side, g}) => {
    const a = deg(g.el, g.wr), l = Math.hypot(g.wr[0] - g.el[0], g.wr[1] - g.el[1]);
    return <g key={side} transform={`translate(${g.el[0]} ${g.el[1]}) rotate(${a})`}>{[[-5, 0.82], [6, 0.9], [-2, 0.97]].map(([dx, u], i) => <path key={i} d={circleD(dx, l * u, 4 - i)} fill="#4A4448" opacity={0.45} />)}</g>;
  })}</>
);

// ---------- Nik, the bellboy ----------
const BellJacket: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back} = torsoFrame('nik', pose), h = bot - top;
  return (
    <g>
      <path d={`M ${-tw / 2 - 2} ${top + 2} L ${tw / 2 + 2} ${top + 2} L ${bw / 2 + 4} ${bot - 4} L ${-bw / 2 - 4} ${bot - 4} Z`} fill={C17.plum} />
      {!back ? <>{[0.26, 0.46, 0.66].map((u) => [-1, 1].map((s) => <path key={`${u}${s}`} d={circleD(ox + s * 14, top + h * u, 5)} fill={C17.brass} />))}
        <path d={`M ${ox - 26} ${top} L ${ox + 26} ${top} L ${ox + 22} ${top + 16} L ${ox - 22} ${top + 16} Z`} fill={C17.plumDk} /><path d={`M ${ox - 24} ${top + 14} L ${ox + 24} ${top + 14}`} stroke={C17.brass} strokeWidth={3} /></> : null}
      <path d={`M ${-bw / 2 - 4} ${bot - 6} L ${bw / 2 + 4} ${bot - 6}`} stroke={C17.plumDk} strokeWidth={6} />
    </g>
  );
};
const Pillbox: React.FC<{R: number; tip?: number}> = ({R, tip = 0}) => (
  <g transform={`translate(${R * 0.18} ${-R * 0.92}) rotate(${10 + tip})`}>
    <path d={rrectD(-R * 0.5, -R * 0.42, R * 1.0, R * 0.42, R * 0.08)} fill={C17.plum} />
    <path d={ellipseD(0, -R * 0.42, R * 0.5, R * 0.1)} fill={C17.plumDk} />
    <path d={`M ${-R * 0.5} ${-R * 0.1} L ${R * 0.5} ${-R * 0.1}`} stroke={C17.brass} strokeWidth={R * 0.07} />
    <path d={`M ${R * 0.42} 0 Q ${R * 0.6} ${R * 0.9} ${R * 0.2} ${R * 1.3}`} stroke="#2A2028" strokeWidth={R * 0.03} fill="none" opacity={0.6} />
  </g>
);

// ---------- the dealers ----------
const BowTie: React.FC<{pose: Pose; c: string; s?: number}> = ({pose, c, s = 1}) => {
  const {top, ox, back} = torsoFrame('vik', pose);
  if (back) return null;
  return <g transform={`translate(${ox} ${top + 10}) scale(${s})`}><path d="M 0 0 L -30 -16 Q -36 0 -30 16 Z M 0 0 L 30 -16 Q 36 0 30 16 Z" fill={c} /><path d={circleD(0, 0, 7)} fill="#D8A83A" /><path d={circleD(-18, -4, 3)} fill="#FFFFFF" opacity={0.6} /><path d={circleD(20, 5, 3)} fill="#FFFFFF" opacity={0.6} /></g>;
};
// a too-new suit: sharp creases, bright cloth, a stiff pocket square (every edge crisp)
const NewSuit: React.FC<{pose: Pose}> = ({pose}) => {
  const {bw, top, bot, ox, back, cs} = torsoFrame('vik', pose), h = bot - top;
  return (
    <g>
      <path d={`M ${-bw / 2 - 2} ${bot - 10} L ${bw / 2 + 2} ${bot - 10} L ${bw / 2 + 6 + cs} ${bot + 50} L ${-bw / 2 - 6 + cs} ${bot + 50} Z`} fill={C17.newBlue} />
      {!back ? <><path d={`M ${ox - 30} ${top + 2} L ${ox} ${top + h * 0.5} L ${ox + 30} ${top + 2} Z`} fill="#FFFFFF" />
        <path d={`M ${ox - 40} ${top + 2} L ${ox - 8} ${top + h * 0.54} L ${ox - 46} ${top + h * 0.26} Z M ${ox + 40} ${top + 2} L ${ox + 8} ${top + h * 0.54} L ${ox + 46} ${top + h * 0.26} Z`} fill="#2E52A0" />
        {[0.62, 0.8].map((u) => <path key={u} d={circleD(ox, top + h * u, 5)} fill="#22407E" />)}
        <path d={`M ${ox + 24} ${top + h * 0.34} l 10 -12 l 8 12 Z`} fill="#FFFFFF" /></> : null}
    </g>
  );
};
const PlainCoat: React.FC<{pose: Pose; c: string; len?: number}> = ({pose, c, len = 70}) => {
  const {bw, top, bot, ox, back, cs} = torsoFrame('vik', pose), h = bot - top;
  return <g><path d={`M ${-bw / 2 - 2} ${bot - 10} L ${bw / 2 + 2} ${bot - 10} L ${bw / 2 + 8 + cs} ${bot + len} L ${-bw / 2 - 8 + cs} ${bot + len} Z`} fill={c} />{!back ? <>{[0.5, 0.7, 0.9].map((u) => <path key={u} d={circleD(ox, top + h * u, 4)} fill="#000" opacity={0.25} />)}<path d={`M ${ox} ${top + h * 0.4} L ${ox + cs * 0.4} ${bot + len - 4}`} stroke="#000" strokeOpacity={0.15} strokeWidth={4} /></> : null}</g>;
};
const Boater: React.FC<{R: number; c?: string}> = ({R, c = '#E8D8A8'}) => <g transform={`translate(0 ${-R * 0.7})`}><path d={ellipseD(0, 0, R * 1.36, R * 0.18)} fill={c} /><path d={rrectD(-R * 0.82, -R * 0.56, R * 1.64, R * 0.56, R * 0.1)} fill={c} /><path d={rrectD(-R * 0.82, -R * 0.26, R * 1.64, R * 0.16, 2)} fill="#2E3A5A" /></g>;

// ---------- the police: a cape over the coat, the kepi ----------
const Cape: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose), h = bot - top;
  return (
    <g>
      <path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 10 + cs} ${bot + 80} L ${-bw / 2 - 10 + cs} ${bot + 80} Z`} fill={C17.cape} />
      {!back ? <>{[0.3, 0.5, 0.7, 0.9].map((u) => <path key={u} d={circleD(ox, top + h * u, 5)} fill={C17.brass} />)}</> : null}
      <path d={`M ${-tw / 2 - 18} ${top + 6} Q ${ox} ${top - 14} ${tw / 2 + 18} ${top + 6} L ${tw / 2 + 30 + cs} ${top + h * 0.72} Q ${ox} ${top + h * 0.82} ${-tw / 2 - 30 + cs} ${top + h * 0.72} Z`} fill={C17.capeDk} />
      <path d={`M ${ox - 26} ${top - 4} L ${ox + 26} ${top - 4} L ${ox + 22} ${top + 14} L ${ox - 22} ${top + 14} Z`} fill={C17.cape} />
    </g>
  );
};
const Kepi: React.FC<{R: number}> = ({R}) => (
  <g transform={`translate(0 ${-R * 0.66})`}>
    <path d={`M ${-R * 0.86} 0 L ${-R * 0.72} ${-R * 0.86} L ${R * 0.72} ${-R * 0.86} L ${R * 0.86} 0 Z`} fill={C17.kepi} />
    <path d={ellipseD(0, -R * 0.86, R * 0.72, R * 0.12)} fill={C17.kepiTop} />
    <path d={`M ${-R * 0.86} -4 L ${R * 0.86} -4`} stroke={C17.brass} strokeWidth={R * 0.06} />
    <path d={`M ${-R * 0.2} ${-R * 0.5} L 0 ${-R * 0.7} L ${R * 0.2} ${-R * 0.5}`} stroke={C17.brass} strokeWidth={R * 0.05} fill="none" />
    <path d={`M ${-R * 0.7} 2 Q ${R * 0.2} ${R * 0.28} ${R * 1.0} 6 Q ${R * 0.2} ${R * 0.1} ${-R * 0.7} 2 Z`} fill="#1A1E2E" />
  </g>
);
// sleeve garters: a band riding the upper-arm bone (rule: anything worn on the arm turns with it)
const Garters: React.FC<{pose: Pose}> = ({pose}) => {
  const S = SPEC.vik;
  return <>{arms('vik', pose).map(({side, g}) => { const a = deg(g.sp, g.el), l = Math.hypot(g.el[0] - g.sp[0], g.el[1] - g.sp[1]); return <g key={side} transform={`translate(${g.sp[0]} ${g.sp[1]}) rotate(${a})`}><path d={rrectD(-S.armW0 * 0.6, l * 0.55, S.armW0 * 1.2, 10, 4)} fill={C17.garter} /></g>; })}</>;
};
const Overalls: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox} = torsoFrame('vik', pose), h = bot - top;
  return <g>{[-1, 1].map((s) => <path key={s} d={`M ${ox * 0.5 + s * tw * 0.24} ${top + 4} L ${ox * 0.5 + s * bw * 0.22} ${top + h * 0.5}`} stroke="#C8C0AE" strokeWidth={10} />)}<path d={rrectD(ox - bw * 0.3, top + h * 0.46, bw * 0.6, h * 0.6, 6)} fill="#D8D0C0" />{[[-10, 0.6, '#4E7EA8'], [12, 0.75, '#E0B04A'], [-4, 0.9, '#5E9A6E']].map(([dx, u, c], i) => <path key={i} d={circleD(ox + (dx as number), top + h * (u as number), 5)} fill={c as string} />)}</g>;
};
const PaintCap: React.FC<{R: number}> = ({R}) => <g><path d={`M ${-R * 0.96} ${-R * 0.5} Q ${-R} ${-R * 1.16} 0 ${-R * 1.16} Q ${R} ${-R * 1.16} ${R * 0.96} ${-R * 0.5} Z`} fill="#F0EAE0" /><path d={`M ${R * 0.3} ${-R * 0.56} Q ${R * 1.1} ${-R * 0.6} ${R * 1.3} ${-R * 0.44} L ${R * 0.3} ${-R * 0.42} Z`} fill="#E0D8CC" /><path d={circleD(-R * 0.3, -R * 0.9, R * 0.1)} fill="#4E7EA8" /></g>;

// ---------- registration ----------
for (const [k, v] of Object.entries(LOOK17)) { EXT16.pal[k] = v.pal; EXT16.who[k] = v.who; }
const homb = (R: number, x: Extra16) => (x.hat ?? true) ? <Homburg R={R} tip={x.hel ?? 0} /> : null;
const dress = EXT16.dress;
dress.off = (pose, x, _s, R) => ({vest: <><Suit3 pose={pose} /><Scarf pose={pose} sc={x.fb ?? 0} /></>, headwear: homb(R, x)});
dress.trav = (pose, x, _s, R) => ({vest: <><Suit3 pose={pose} c={C17.camel} dk={C17.camelDk} long /><Scarf pose={pose} sc={x.fb ?? 0} /></>, headwear: homb(R, x)});
dress.vik17 = () => ({});
dress.plain = (pose, x, _s, R) => ({vest: <PlainCoat pose={pose} c="#7A5A3E" len={40} />, headwear: (x.hat ?? true) ? <FlatCap c="#5E4630" R={R} /> : null});
dress.gus17 = (pose, x, side, R) => {
  const mirror = Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined;
  return {shawl: true, vest: side ? <LeatherApronSide pose={pose} /> : <><Waistcoat17 pose={pose} who="gus" c={C17.waist} /><LeatherApron pose={pose} /></>, over: <IronDust pose={pose} />,
    headwear: (x.hat ?? true) ? (side ? <g transform={mirror}><FlatCapSide c="#5E5A52" R={R} /></g> : <FlatCap c="#5E5A52" R={R} />) : null};
};
dress.nik17 = (pose, x, _s, R) => ({vest: <BellJacket pose={pose} />, headwear: (x.hat ?? true) ? <Pillbox R={R} tip={x.hel ?? 0} /> : null});
dress.yd = (pose) => ({vest: <><NewSuit pose={pose} /><BowTie pose={pose} c={C17.bow} s={1.25} /></>});
dress.d1 = (pose, _x, _s, R) => ({shawl: true, vest: <Waistcoat17 pose={pose} who="gus" c="#4E5C3C" />, headwear: <Bowler16 c="#2A2A30" R={R} />});
dress.d2 = (pose, _x, _s, R) => ({vest: <PlainCoat pose={pose} c="#5E5A66" />, headwear: <Bowler16 c="#3A3640" R={R} />});
dress.d3 = (pose, _x, _s, R) => ({vest: <PlainCoat pose={pose} c="#7A5A3E" len={110} />, headwear: <FlatCap c="#4E4438" R={R} />});
dress.d4 = (pose) => ({shawl: true, vest: <Waistcoat17 pose={pose} who="gus" c="#2E3A48" />});
dress.d5 = (pose, _x, _s, R) => ({vest: <PlainCoat pose={pose} c="#3E5E4A" />, headwear: <Boater R={R} />});
dress.d6 = (pose, _x, _s, R) => ({shawl: true, vest: <Waistcoat17 pose={pose} who="gus" c="#5A4C6A" />, headwear: <FlatCap c="#3A3446" R={R} />});
dress.d7 = (pose, _x, _s, R) => ({vest: <><PlainCoat pose={pose} c="#2E2E3A" len={120} /><BowTie pose={pose} c="#4E6E8E" s={0.7} /></>, headwear: <Bowler16 c="#1E1E26" R={R} />});
dress.d8 = (pose, _x, _s, R) => ({vest: <><PlainCoat pose={pose} c="#8E7E5A" /><Waistcoat17 pose={pose} who="vik" c="#5E4A2E" /></>, headwear: <FlatCap c="#6E5A3A" R={R} />});
dress.pol1 = (pose, _x, _s, R) => ({vest: <Cape pose={pose} />, headwear: <Kepi R={R} />});
dress.pol2 = (pose, _x, _s, R) => ({vest: <Cape pose={pose} />, headwear: <Kepi R={R} />});
dress.clerk = (pose) => ({vest: <Waistcoat17 pose={pose} who="vik" c="#4E5A7A" />, over: <Garters pose={pose} />});
dress.paint = (pose, _x, _s, R) => ({vest: <Overalls pose={pose} />, headwear: <PaintCap R={R} />});
dress.pris = (pose) => ({vest: <PlainCoat pose={pose} c={C17.grey} len={30} />});
export const _c17 = {ellipseD};
