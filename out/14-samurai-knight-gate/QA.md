# Short #14 Samurai vs Knight — gate QA (Build order step 1)
Guide timing only (no VO). Silent preview = S1 (0–2.0 s) + S3 (4.3–7.0 s) + S8 (16.9–19.5 s), 7.3 s.
Rig: rig="v2" on every character; arms on IK targets via arcReach / wristDrag; poses from Key[] + channel(); cameras from moves.ts. No Math.sin acting.

## Part 4: arms, feet, reach (scripts/qa/rig14.tsx, per frame)
| shot | max elbow jump / frame (≤25 %) | planted-foot drift (≤2 px) | hand reach / arm (≤1.08) | max wrist bend |
|---|---|---|---|---|
| S1 | 22.5 % (vik1 L f4) | 0.00 px (vik1 R f11) | 1.00 (vik1 L f34) | 16° |
| S3 | 22.4 % (vik3 L f153) | 0.46 px (vik3 R f164) | 0.97 (vik3 L f141) | 18° |
| S8 | 15.6 % (gus8 L f560) | 0.03 px (gus8 R f523) | 0.99 (vik8 R f549) | 0° |
| S14 | 20.6 % (vik1 R f907) | 0.00 px (vik1 R f907) | 1.00 (vik1 R f909) | 20° |

| check | result |
|---|---|
| 6 fps sheet: elbow visible, hand in line with forearm, arcs, no jumps | PASS (arms-6fps-S1-S3-S8.jpg) |
| elbow ≤25 % of arm per frame | PASS (max 22.5 %) |
| planted feet ≤2 px | PASS (max 0.46 px) |
| hand target ≤ arm × 1.08 | PASS (max 1.00) |
| every hold has life | PASS: breath, blinks, petals, banner wave; S10 hold now drifts |
| subject ≥35 % of frame height in ≥70 % of shots | PASS: 12/15 (S3, S8 sit, S9 are under) |
| muted watch-through | PASS: bet → three blocked hits → sword flies → Gus sits on Vik reads with no sound |

## Camera table
| shot | move | reason |
|---|---|---|
| S1 | 28 mm knee height; impact 16 px at contact, then travel 12 % → left | hit lands on frame 0; travel reveals Vik's recoil |
| S2 | hold (still) | bet card; move added at build |
| S3 | 35 mm, follow the fighters' midpoint; impacts 10/12/18 px | keeps both blades in frame through 3 hits + flying sword |
| S4 | hold (still) | Vik laughs; move added at build |
| S5 | reveal 2.4× pull-out | tight on Gus's calm face, then the plate |
| S6a/b | holds (two cuts) | skid on the plate, two angles |
| S7 | 85 mm macro hold | the curve of the steel (card "CURVED STEEL") |
| S8 | 28 mm low, follow midpoint, settles left on the pile | Gus walks in, sits; Vik's head + quiff + hand read |
| S9 | hold (still) | Nik cheers; move added at build |
| S10 | 50 mm low, slow slide + push from Vik's eyes | sideways face in the sand |
| S11 | 28 mm wide hold | Nanban armour card |
| S12 | hold | Vik in Gus's plate |
| S13 | 50 mm hold | Gus lifts the helmet, Vik's hair flat |
| S14 | starts 20 % wide on the wind-up, rides the swing into S1's framing 2 frames before contact | the last frame + 1 = S1 frame 0 (loop) |

## Brief "Must not"
| rule | result |
|---|---|
| blood, wounds, blade touching skin/clothes/face | PASS: every contact is steel on steel (plate or blade); S1 edge now comes in under the beard; S8 swing is a low scoop into the belly plate |
| grim mood | PASS: warm sunset, slapstick |
| real crests or flags | PASS: plain red banners, plain pennants, two-sided plain flag |
| mock Japanese lettering | PASS: none |
| Gus celebrating | PASS: calm smile/nod only |
| Vik without his quiff before S12 | PASS: quiff on in every shot to S11 (S10 reframed so it shows) |
| a character standing and talking with nothing else moving | PASS at the gate; re-check with VO |

## Deviations to note
- S1: Vik is ~60–64 % of frame height, not 68 %, and the left of his head is cropped at frame 0 (the spark at x55 % y48 % fixes where he can stand). The camera's travel shows him fully by ~0.4 s.
- S3: the knight's sword sticks at x85 %, but at the end of the shot Gus is half cut at the right edge.
- Gus's arming sword is one-handed (his arms are too short to hold it two-handed).
- Static holds in S2, S4, S6, S9, S11–S13 are stills for the gate; their camera moves come with the VO build.
