# Brief #9: What If the Sun Disappeared?
> **ON HOLD (Dec 6 2026):** the "What if" strand is paused, and this brief predates the §12 rules (153 words > 135). Do not build. If revived, rewrite to §12 first.
Slug: `09-sun-disappeared` · Series: **What if…** · Channel: **Vik vs Gus** · Global audience · Target 50–58 s
**Style: flat geometric v3 (the approved FlatGeo engine: src/flatgeo/ + src/cine/). No Flow, no AI video.**
Read CLAUDE.md (Build checks), LESSONS.md §10–11, CHARACTERS.md and the v3 report first. Cast: **Nik**, **Vik**, **Gus** (Gus's first scene on the v3 rig).

## Why 153 words (not 170–185)
Shorter on purpose: ~53 s keeps completion high and the render inside budget (see Render plan). Same Chatterbox pace rules.

## Voice plan
- Narrator: Chatterbox (default voice, exaggeration 0.5, cfg 0.3, seed 1750), line by line, whisper-checked, pitch-preserving stretch **0.90**. Never speed up.
- **Character lines (NIK, VIK)** are no longer from Flow. Make two character voices and send me 2 takes each BEFORE the full VO:
  - Option A: Chatterbox zero-shot from a public-domain reference clip (e.g. LibriVox) per character: Nik = young, bright, curious; Vik = adult, smug, drawn-out "Eeeasy".
  - Option B (fallback): default Chatterbox voice + formant-preserving pitch shift (Nik ≈ +4 st, Vik ≈ −1 st, slower and sneerier, exaggeration 0.8).
  - Lip sync comes from these files (6 mouth shapes, MBP on the consonant frame).
- Pauses: 0.25–0.4 s in the first 15 s; 0.5–0.6 s only before the payoff.
- Report wpm, length and the time the bet lands.

## Script (153 spoken words)
| # | Who | Line | Pause after | Shot |
|---|---|---|---|---|
| 1 | **NIK** | What if the Sun just… disappeared? | 0.25 s | S1 |
| 2 | **VIK** | Easy. We'd notice instantly! | 0.25 s | S2 |
| 3 | Narrator | Vik bets his favourite sunglasses on it. | 0.3 s | S2 tail |
| 4 | Narrator | But sunlight takes eight minutes and twenty seconds to reach us. So when the Sun vanishes, the sky stays bright… and nobody has a clue. | 0.3 s | S3–S5 |
| 5 | Narrator | Even gravity travels at the speed of light. So for eight minutes, Earth keeps circling… an empty spot. | 0.35 s | S6 |
| 6 | Narrator | Then, the lights go out. Even the Moon goes dark, because moonlight is just borrowed sunlight. | 0.35 s | S7–S8 |
| 7 | Narrator | Gus spins a ball on a string around his lamp. He cuts the string… and the ball doesn't fall. It shoots straight off. | 0.35 s | S9 |
| 8 | Narrator | That's Earth, flying off into the dark at thirty kilometres every second. | 0.35 s | S10 |
| 9 | Narrator | Within a week, the whole planet drops below freezing. Within a year, it's around minus seventy-three degrees. | 0.55 s | S11 |
| 10 | Narrator | And Vik? For eight whole minutes, he didn't notice a thing. Still in his sunglasses. | 0.4 s | S12 (payoff) |
| 11 | Narrator | So next time you look at the sunset, ask… | none (loop to frame 0) | S13 |

## Build checks
1. Frame 0 in motion (Nik squinting up at the sun, shading his eyes, already moving). 2. Hook text 0–2 s: **"THE SUN VANISHES?"**. 3. Vik's bet + sunglasses on screen by 5 s; bet card "THE BET: VIK'S SUNGLASSES". 4. No shot > 3 s in the first 15 s. 5. Noun on screen at 0/1/2/5/10/15 s. 6. Vik never celebrates after line 4; ding on his face at the payoff. 7. Loop: last frame cuts cleanly into frame 0.

## Shot list (v3 cinematography rules apply: multiplane, lens, angle, DOF, one move per shot, cut every 2–3 s early)
| # | Lines | Shot | Explanation built in the world |
|---|---|---|---|
| S1 | 1 | MCU, slight high, 50 mm. Backyard at golden hour (reuse set). Nik shading his eyes, looking up, then turns to ask. Hook card in sky space. | — |
| S2 | 2–3 | LOW MS, 35 mm. Vik in a deckchair, pushes his sunglasses up, smug: "Easy…". Punch-in CU on the sunglasses for line 3; bet card springs in. | Stake = sunglasses |
| S3 | 4a | ECU → whip to space (motion blur). The Sun pops out of existence ("vanishes" comes later; here we follow the LAST light leaving). | A glowing light beam leaves the Sun's spot |
| S4 | 4b | Space, wide, 24 mm. The light beam crawls along a giant scale ruler from Sun to Earth: "150,000,000 km". A big brass stopwatch prop in the corner runs 0:00 → 8:20 (speed-ramped digits, label "8 min 20 s"). | Ruler + stopwatch |
| S5 | 4c | Back in the backyard: everyone still in sunshine, Vik sipping a drink, oblivious. Stopwatch prop now on the picnic table still ticking. | Stopwatch continuity |
| S6 | 5 | Space: Earth keeps circling an EMPTY dashed orbit around a ghost outline where the Sun was. A small "gravity also takes 8 min 20 s" ripple ring travels outward at the same speed as the light beam. | Ripple ring = gravity |
| S7 | 6a | Backyard: stopwatch hits 8:20 → hard cut to dark. Sky goes from gold to deep indigo in one beat; string lights are the only light. | — |
| S8 | 6b | CU of the Moon in the sky fading to black; a dotted "borrowed light" arrow from the empty Sun spot to the Moon blinks out. | — |
| S9 | 7 | Gus's workshop (NEW set, warm lamp, wood bench). Gus swings a ball on a string around a desk lamp; snips the string with scissors; the ball shoots off in a STRAIGHT line (tangent), past Vik and Nik. Dashed tangent guide line draws on. Gus's first v3 acting: calm, tiny smile, slow nod. | String = gravity, tangent path |
| S10 | 8 | Space: Earth (with a tiny Moon) shoots off along the tangent; speed counter rolls to "30 km/s" (≥80 px); a small "≈ London→New York in 3 minutes" sub-label. | Speed counter |
| S11 | 9 | Backyard, night, frost creeping over everything; a big wall thermometer drops: "< 0 °C · 1 week" → "−73 °C · 1 year" with a calendar flipping beside it. Breath fog from Nik. | Thermometer + calendar |
| S12 | 10 | Payoff: CU Vik in the frozen dark, still wearing sunglasses, icicle on his nose, slowly lowers them; defeated slump. Ding on his face. Never smiles. | — |
| S13 | 11 | Backyard back at golden hour (loop), Nik looking up at the sunset, hand rising to shade his eyes = frame 0 match. | — |

## SFX (CC0, no whooshes)
Birds + soft breeze (backyard), cosmic hum low (space shots), stopwatch ticks (S4–S7), "light-off" thump at 8:20, string snip + ball zip (S9 — not a whoosh: use a short rope/cloth slide), wind + ice creak (S11), ding (payoff only).

## Render plan (budget ≤ 2.5 h total)
- Cache all static far layers AND grass/ground patches per shot.
- Render 1× for wides/space shots, 2× only for CU/ECU shots with faces.
- Motion blur only on whips/fast actions. Partial re-render via splice for fixes.

## Fact sheet
| Claim | Source |
|---|---|
| Sunlight takes about 8 min 20 s to reach Earth; ~150 million km | Live Science, "What would happen to Earth if the sun suddenly vanished?"; IFLScience (May 2026) |
| Changes in gravity travel at the speed of light, so Earth keeps orbiting for the same 8 min 20 s | LIGO/Virgo GW170817 + GRB 170817A (ApJL 848, L13, 2017); IFLScience; WorldAtlas |
| Afterwards Earth flies off in a straight line (tangent) | Neil deGrasse Tyson, via IBTimes; 1440 Daily Digest |
| Earth's orbital speed ≈ 30 km/s (London→New York in ~3 min) | Space.com, "How fast is Earth moving?"; Scientific American |
| Below freezing within ~a week; around −73 °C (−100 °F) within a year | Popular Science (2013); WorldAtlas; Futurism |
| Moonlight is reflected sunlight | General astronomy |
| **Nuance:** thought experiment (a star can't vanish). We say "around −73 °C" and "below freezing", not exact dates. | — |
| Vik's bet, the sunglasses | Invented cartoon storyline |

## Upload pack
- **Title:** What If the Sun Disappeared?
- **Description:** If the Sun vanished right now, you wouldn't notice for 8 minutes and 20 seconds. Vik says we'd know instantly. Gus has a lamp and a ball on a string. ☀️🌑
  #whatif #space #science #shorts
- **Tags:** what if the sun disappeared, what if the sun vanished, sun disappeared, 8 minutes 20 seconds, speed of light, speed of gravity, space facts, science explained, animated what if, vik vs gus
- **Settings:** Not made for kids · Education, Type: Concept overview · Altered or synthetic: No · Comments on
- **Pinned comment:** "Would you even notice in those 8 minutes? ☀️⏱️"
- **Thumbnail frame:** Vik in sunglasses in the frozen dark (S12)
- **Schedule:** next free slot after #8 (weekdays 3:30 AM IST, weekends 11 PM IST)
