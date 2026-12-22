// Short #14 story version: costume and villager sheet (one still). Every look in its scene, plus key props.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FlatDefs} from '../../flatgeo/style';
import {FONT} from '../../theme';
import {Dressed14, EXTRA14, Look14} from './costume14s';
import {ClayJar, CookPot, GunCrate, Horse, Matchlock, RoundShell, ShellClip, TestPost} from '../props14s';

const ROW1: {look: Look14; label: string; cloak?: boolean}[] = [
  {look: 'kimono', label: 'Vik · kimono (sc. 1, 4–8)'}, {look: 'samurai', label: 'Vik · samurai (sc. 2–3)'}, {look: 'vik-shell', label: 'Vik · in the round shell (sc. 5)'},
  {look: 'knight', label: 'Gus · knight + cloak (sc. 2)', cloak: true}, {look: 'gus', label: 'Gus · shawl (sc. 8)'}, {look: 'nik', label: "Nik · smith's boy, apron, soot"},
];
const ROW2: {look: Look14; label: string}[] = [
  {look: 'v1', label: 'V1 · straw hat'}, {look: 'v2', label: 'V2 · headscarf'}, {look: 'v3', label: 'V3 · bald, basket'}, {look: 'v4', label: 'V4 · topknot'}, {look: 'v5', label: 'V5 · the smith (headband)'},
];
const Label: React.FC<{x: number; y: number; s: string}> = ({x, y, s}) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#FFFFFF">{s}</text>;
export const CastSheet14s: React.FC = () => (
  <AbsoluteFill style={{background: '#2E3656'}}>
    <svg width={2400} height={1500} viewBox="0 0 2400 1500">
      <FlatDefs extra={EXTRA14} />
      <ShellClip />
      <text x={40} y={60} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#F2A33A">#14 He Spent Everything on Armor · cast, costumes, villagers, props</text>
      {ROW1.map((c, i) => (
        <g key={c.look + i}>
          <g transform={`translate(${200 + i * 380} 650) scale(0.95)`}><Dressed14 look={c.look} cloak={c.cloak} pose={{turn: 0.25, eyes: 'open', mouth: 'smirk', breathe: 0.5, armL: {sh: 10, el: 8}, armR: {sh: 10, el: 8}}} shadow /></g>
          <Label x={200 + i * 380} y={700} s={c.label} />
        </g>
      ))}
      {ROW2.map((c, i) => (
        <g key={c.look}>
          <g transform={`translate(${170 + i * 300} 1290) scale(0.9)`}><Dressed14 look={c.look} pose={{turn: -0.25, eyes: 'open', mouth: i % 2 ? 'AI' : 'smirk', breathe: 0.5, armL: {sh: 12, el: 10}, armR: {sh: 12, el: 10}}} shadow /></g>
          <Label x={170 + i * 300} y={1335} s={c.label} />
        </g>
      ))}
      <g transform="translate(1720 1300) scale(0.55)"><TestPost swing={6} /></g>
      <g transform="translate(1700 980) scale(0.8)"><RoundShell dent={1} /></g>
      <g transform="translate(1880 980) scale(0.8)"><CookPot /></g>
      <g transform="translate(1850 1170)"><Matchlock cord={1} /></g>
      <g transform="translate(2150 1310) scale(0.55)"><Horse t={0} /></g>
      <g transform="translate(2050 1000) scale(0.5)"><GunCrate open={1} /></g>
      <g transform="translate(2280 1080) scale(0.5)"><ClayJar /></g>
      <Label x={1720} y={1440} s="post · shell (dent) · pot (same outline)" />
      <Label x={2150} y={1480} s="matchlock · horse · crate · jar" />
    </svg>
  </AbsoluteFill>
);
