# Brief #11: What If the Moon Fell?
Slug: `11-moon-fell` · Strand: **What if…** · Channel: **Vik vs Gus** · Target ≤50 s (hard cap 55 s)
**Style: flat geo v3, exactly as `FlatGeoV3Test08` / `out/flatgeo-v3-08.mp4` and `out/flatgeo-v3/motion-test.mp4` (src/flatgeo + src/cine). Peg-doll is rejected.** Follow CLAUDE.md Build checks 1–9, WHATIF.md and LESSONS.md §12.
Topic source (proven outliers): "If The Moon Hit Earth" (The Gravity Well, **1.31M views on 170K subs**, ~7.7×). Demand check: "What If The Moon EXPLODED?" (Cleo Abram, 7.9M; large channel, not an outlier). vidIQ title score: n/a (no credits until Dec 16).

## Scorecard
| Check | Target | This brief |
|---|---|---|
| Hook ≤6 words, strange thing in frame 1, in motion | yes | "What if the Moon fell?" (5) over a giant Moon sliding down the night sky |
| Bet + stake on screen by 5 s | ≤5 s | "It smashes us flat!" + telescope card, ~3.5 s |
| Line after the bet <10 words | yes | line 4, 7 words |
| First attempt on screen by 8 s | ≤8 s | Moon visibly closer, night by night, ~6 s |
| Words / runtime | 110–135 / ≤55 s | **124 words**, ~49 s at 165 wpm with 0.3 s gaps |
| Numbers only on cards | yes | 384,400 km · ~18,000 km · ~20× on cards |
| Vik wrong 3 times | yes | smashes flat · "any second, boom" · chunks crush us |
| Vik never celebrates after the turn | yes | last smug line (7) is before the turn (8) |
| Loop | yes | line 17 → line 1; S17 = S1 framing |

## Voice plan (ElevenLabs eleven_v4)
- Free plan: **Charlie** (`IKne3meq5aSn9XLyUdCD`) voices everyone; tags set Nik/Vik tone. Settings from `voice.json` (stability 0.5, similarity 0.75, speaker boost on).
- Render with `scripts/vo_blocks.py` (with-timestamps), gaps 0.25–0.4 s, none over 0.5 s. No time-stretch, never sped up. Target 160–175 wpm.
- If it runs over 50 s, cut words from lines 5–7 first.
- On any 401/403/"unusual activity": stop, no retries.

## Script (124 words)
| # | Who | Line | Shot |
|---|---|---|---|
| 1 | **NIK** | What if the Moon fell? | S1 |
| 2 | **VIK** | Easy. It smashes us flat! | S2 |
| 3 | Narrator | He bets his telescope on it. | S3 |
| 4 | Narrator | The Moon creeps closer. Bigger every night. | S4 |
| 5 | Narrator | The oceans feel it first. | S5 |
| 6 | Narrator | Tides climb higher… and higher… right up the garden steps. | S5–S6 |
| 7 | **VIK** | Told you. Any second now… boom! | S7 |
| 8 | Narrator | Gus picks up a wet sand ball and pulls. | S8 |
| 9 | Narrator | His near hand pulls harder than his far hand. | S9 |
| 10 | Narrator | The ball stretches… cracks… and crumbles. | S10 |
| 11 | Narrator | That's what Earth does to the Moon. | S11 |
| 12 | Narrator | About twenty times closer than today, Earth's pull tears it apart. | S12 |
| 13 | **VIK** | Fine. Then the chunks crush us! | S13 |
| 14 | Narrator | The pieces don't hit all at once. They spread into a ring. | S14 |
| 15 | Narrator | Earth gets rings, like Saturn. | S15 |
| 16 | Narrator | And Vik's telescope? Gus is using it. | S16 (payoff) |
| 17 | Narrator | So next time you see the Moon, ask… | S17 → loop to S1 |

## eleven_v4 text (send exactly)
1 NIK: [amazed] What if the Moon fell?
2 VIK: [scoffs] Easy. [smug] It smashes us flat!
3 NAR: [playful] He bets his telescope on it.
4 NAR: [curious] The Moon creeps closer. Bigger every night.
5 NAR: [ominous] The oceans feel it first.
6 NAR: [tense] Tides climb higher… and higher… right up the garden steps.
7 VIK: [smug] Told you. [excited] Any second now… boom!
8 NAR: [calm] Gus picks up a wet sand ball and pulls.
9 NAR: His near hand pulls harder than his far hand.
10 NAR: [curious] The ball stretches… cracks… and crumbles.
11 NAR: [realizing] That's what Earth does to the Moon.
12 NAR: About twenty times closer than today, Earth's pull tears it apart.
13 VIK: [nervous] Fine. Then the chunks crush us!
14 NAR: [calm] The pieces don't hit all at once. They spread into a ring.
15 NAR: [amazed] Earth gets rings, like Saturn.
16 NAR: [deadpan] And Vik's telescope? Gus is using it.
17 NAR: [curious] So next time you see the Moon, ask…

## Shot list (flat geo v3; cut every 2–3 s in the first 15 s; one move per shot)
| # | Lines | Shot | In-world explanation / card |
|---|---|---|---|
| S1 | 1 | **Frame 1:** the v3 backyard from FlatGeoV3Test08 regraded to NIGHT (indigo sky, string lights glowing, mountains, multiplane depth). A huge Moon already sliding down the sky over the fence, growing as it moves. Nik in the foreground at frame edge, eyes wide, pointing up. Hook text from 0 s, centred: **"WHAT IF THE MOON FELL?"** Slow push-in. | Moon in motion |
| S2 | 2 | LOW MS. Vik beside a brass telescope on a tripod, arms crossed, smug half-lidded. | — |
| S3 | 3 | CU. The telescope slides onto the picnic table; bet card springs in **"THE BET: VIK'S TELESCOPE"** (on screen by ~3.5 s, during line 2's tail). | Stake on screen |
| S4 | 4 | Wide, locked sky. Three quick night beats (string lights flicker between): the Moon a bit bigger each time. Distance card rolls down: **"TODAY: 384,400 km"** → digits ticking down. | Distance counter |
| S5 | 5–6a | MS. The birdbath water tilts and bulges toward the Moon (squash on the water shape). | Water leans to the Moon |
| S6 | 6b | Garden steps: water climbs step by step past a painted tide stick (marks 1, 2, 3); Vik's slipper floats by. | Tide stick |
| S7 | 7 | MCU Vik, both hands over his ears, bracing for the boom, smug squint at the sky. | Wrong guess #2 |
| S8 | 8 | Gus's bench under the string lights. Gus holds a wet sand ball in both hands and pulls gently apart. Calm tiny smile. | — |
| S9 | 9 | CU. The near hand tugs visibly harder (bigger motion, a strap stretched tight) than the far hand (loose strap). Small labels on the straps: **"NEAR"** / **"FAR"**. | Uneven pull, in the hands |
| S10 | 10 | ECU. Ball stretches to an egg, cracks, crumbles; grains drift in a curve. | — |
| S11 | 11 | Match-cut: crumbling sand ball → the Moon in the same screen position. | Ball = Moon |
| S12 | 12 | Wide sky. The Moon stretches and cracks along the same lines. Card: **"~18,000 km · ABOUT 20× CLOSER THAN TODAY"**. | — |
| S13 | 13 | MS Vik, shocked, ducks with both arms over his head. | Wrong guess #3 |
| S14 | 14 | Sky: chunks smear out along the orbit into a glowing band; most keep circling, a few streak down far away. | Ring forms |
| S15 | 15 | Hero wide: backyard under a bright ring arc across the sky. Gus sets a small toy Saturn on the table beside the telescope; its ring lines up with the sky ring. Card: **"LIKE SATURN"**. | Saturn toy |
| S16 | 16 | Payoff: Gus at Vik's telescope looking at the rings, Nik peeking too; Vik slumped behind them. Ding on Vik's face. Vik never smiles. Hold 0.5 s. | — |
| S17 | 17 | **Same framing as S1:** night sky, a normal Moon starts to slide and grow → hard cut to frame 0. No end card, no fade. | Loop |

New assets needed (keep it small; reuse the v3 backyard, rigs and props from FlatGeoV3Test08 / src/cine/props3.tsx): night grade for the backyard, Moon disc with stretch/crack states, ring band, telescope, sand ball + crumble particles, water layer for birdbath/steps, tide stick, toy Saturn, two-hand hold pose on the v3 rig.
Explanation beats (WHATIF.md, v3-08 style: numbers on real objects): distance counter (S4), tide stick (S6), NEAR/FAR straps + sand ball (S9–S10), Roche card + stretching Moon (S12), ring + toy Saturn (S15).

## SFX (CC0, no whooshes)
crickets (library, S1–S4) · water slosh/lapping rising (S5–S6, new) · metal-ting as the telescope lands (S3) · wet sand crumble (S10, new) · low rock crack, kept 6 dB+ under voice (S12, new) · soft shimmer as the ring forms (S14) · ding (payoff only). Music bed steady, no dips.

## Fact sheet
| Claim | Source |
|---|---|
| Average Earth–Moon distance ≈ 384,400 km | Universe Today, "How Close Can Moons Orbit?" |
| Tidal force: Earth pulls the Moon's near side harder than its far side; inside the Roche limit this beats the Moon's own gravity and tears it apart | Wikipedia, "Roche limit"; Sky at Night, "Roche limit explained" |
| Earth–Moon Roche limit ≈ 18,000 km (fluid-body estimate; 18,470 km in Darling; ~19,900 km cited from NASA) → about 20× closer than today | Wikipedia, "Destruction of the Moon"; David Darling, *Encyclopedia of Science*; Sky at Night |
| A moon broken inside the Roche limit spreads into a ring; Saturn's rings may come from a destroyed moon ("Chrysalis") | Wikipedia, "Roche limit" and "Destruction of the Moon"; SYFY Wire, "What would happen if the Moon really fell" |
| Tides would grow hugely as the Moon approached | Universe Today; ARY News, "What If the Moon Fell to Earth?" |
| The real Moon is moving **away**, 3.8 cm a year (Apollo laser reflectors) | Space.com / The Conversation; Live Science, "Will Earth ever lose its moon?" |
| **Nuance:** a rigid-solid estimate puts the limit nearer 9,500 km (~40×), so we say "about twenty times". Ring debris would still rain down over time and the tides would be catastrophic, so we say the pieces "don't hit all at once", not "never". Pure thought experiment. | Universe Today; Futurism, "What would happen if Earth's Moon was broken apart" |
| Vik's bet, the telescope | Invented cartoon storyline |

## Upload pack
- **Title:** What If the Moon Fell to Earth?
- **Description:** Vik bet his telescope the falling Moon would smash us flat. Relax, the real Moon drifts 3.8 cm farther away every year. #shorts #moon #space · Voice: elevenlabs.io
- **Settings:** Not made for kids · Education · Altered or synthetic: No · Comments on
- **Pinned comment:** "Would you trade our Moon for Saturn-style rings? 🌙💍"
- **Thumbnail frame:** S15, backyard under the ring arc
- **Schedule (suggested):** Fri Dec 11, 3:30 AM IST (after #10 on Wed Dec 9), only once stills + 10 s preview pass
