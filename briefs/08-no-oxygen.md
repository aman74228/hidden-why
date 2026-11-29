# Brief #8: What If the World Lost Oxygen for 5 Seconds?
Slug: `08-no-oxygen` · Series: **What if…** · Channel: **Vik vs Gus** · Global audience · Target 55–65 s
Read CLAUDE.md (Build checks), LESSONS.md §10–11 and CHARACTERS.md first. Cast: **Nik**, **Vik**, **Gus**.
Footage: Google Flow clips `public/flow/08/01.mp4`–`09.mp4` (720x1280, 8 s each).

**Scenario (keep it honest):** only the oxygen *in the air* (O₂) vanishes for 5 seconds. We do NOT use the viral "all oxygen atoms vanish" version (concrete crumbling, oceans turning to hydrogen): it's a different, much darker premise and its claims don't fit a 5-second gas loss.

## Voice plan
- **[FLOW]** lines are spoken inside their Flow clip (−14 LUFS, duck the music, don't render them in Chatterbox).
- All other lines: Chatterbox (default voice, base exaggeration 0.5, cfg 0.3, seed 1750), line by line, whisper-checked, then a pitch-preserving stretch of **0.90**. Never speed up.
- Pauses: 0.25–0.4 s in the first 15 s; 0.5–0.6 s only before the payoff.
- Target: ≤200 wpm overall incl. pauses, final 55–65 s. Report the wpm, the length and the time the bet lands.

## Script (184 spoken words: 169 narration + 15 [FLOW])
| # | Who | Line | Exag. | Pause after | Clip |
|---|---|---|---|---|---|
| 1 | **[FLOW] Nik** | What if the world lost oxygen for five seconds? | — | 0.25 s | 01 |
| 2 | **[FLOW] Vik** | Easy! I'll just hold my breath! | — | 0.25 s | 02 |
| 3 | Narrator | Vik bets his whole barbecue on it. | 0.7 | 0.3 s | 02 (tail: grill + sausages on screen) |
| 4 | Narrator | Oxygen is about a fifth of the air. So when it vanishes, the air pressure suddenly drops, like jumping two kilometres up a mountain in a blink. | 0.55 | 0.3 s | 03 |
| 5 | Narrator | Every ear on the planet goes pop. | 0.65 | 0.3 s | 03 (tail: Nik clutches ears) |
| 6 | Narrator | And Vik's held breath? The air in his lungs swells by about a quarter, and forces its way straight out. | 0.65 | 0.35 s | 04 |
| 7 | Narrator | That's why pilots are trained never to hold their breath when a cabin loses pressure. | 0.5 | 0.35 s | 04 (tail) |
| 8 | Narrator | Then the fires go out. Fire needs oxygen, so every candle, stove and grill on Earth dies at once. | 0.6 | 0.35 s | 05 |
| 9 | Narrator | Gus puts a glass jar over a candle. The flame eats the oxygen inside, shrinks… and goes out. | 0.55 | 0.4 s | 06 |
| 10 | Narrator | Car engines burn fuel with oxygen too, so on every road, they cough and stall. | 0.55 | 0.35 s | 07 |
| 11 | Narrator | Five seconds later, the oxygen is back. Ears pop again. | 0.55 | 0.3 s | 07 (tail) / 08 (start) |
| 12 | Narrator | But the flames don't relight themselves. | 0.55 | 0.55 s | 08 |
| 13 | Narrator | And Vik's barbecue? A cold grill, raw sausages, and he couldn't even hold his breath. | 0.75 | 0.4 s | 08 (payoff) |
| 14 | Narrator | So the next time you blow out a candle, ask… | 0.6 | none (loop cut to frame 0) | 09 |
If over 65 s: shorten pauses first (min 0.25 s), then cut line 7.

## Build checks (must pass before the full render)
1. **Frame 0 in motion:** clip 01 opens mid-action (Nik sucking in a huge breath, cheeks puffing). No title card, no fade.
2. **Hook text, 0–2 s:** large, centred: **"NO OXYGEN FOR 5 SECONDS?"** (5 words).
3. **Bet by 5 s:** Vik's [FLOW] line with the grill and sausages on screen. Trim 01 to Nik's line only. If it lands later, STOP and report.
4. **No shot longer than 3 s in the first 15 s:** split clips 02–04 into 2–3 framings on sentence boundaries.
5. **Noun on screen:** at 0/1/2/5/10/15 s the spoken noun is visible (Nik's breath, Vik + grill, the air/backyard with chip bag swelling, ears, Vik's cheeks).
6. **Payoff:** Vik is the loser. He never laughs or celebrates after line 4 (LESSONS §10). Ding on his defeated face on "breath".
7. **Loop:** clip 09's last frame hard-cuts into frame 0 of clip 01.

## Shot list (re-time to the real VO; trim or hold, never speed-ramp)
| # | Clip | Lines | Use | On-screen |
|---|---|---|---|---|
| 1 | 01 | 1 | Backyard barbecue at golden hour. Nik takes a giant breath (cheeks puff), lets it out, asks the camera | Hook "NO OXYGEN FOR 5 SECONDS?" 0–2 s |
| 2 | 02 | 2–3 | Vik at a **gas** grill flipping sausages: "Easy! I'll just hold my breath!", then sucks in a huge breath, pinches his nose, cheeks ballooned; punch-in on the grill for line 3 | Card: "THE BET: VIK'S BARBECUE" (by 5 s, under the grill) |
| 3 | 03 | 4–5 | The air "drops": a sealed bag of chips on the picnic table swells up tight, napkins and leaves lift and flutter, Nik grabs his ears, eyes wide | Card: "OXYGEN = 21% OF AIR" then "LIKE JUMPING 2 KM UP A MOUNTAIN" |
| 4 | 04 | 6–7 | Close on Vik: cheeks balloon bigger and bigger, the air bursts out of his mouth in a comic puff (hair and moustache-less face blown back), he gasps, stunned | — |
| 5 | 05 | 8 | Every flame dies at once: the gas grill's blue flame, candles on the party table and a string of lanterns snuff out together, thin smoke curls | — |
| 6 | 06 | 9 | Gus's demo on his workbench: lit candle, he lowers a glass jar over it, the flame shrinks, flickers and dies, smoke swirls inside the jar; Vik watches, arms crossed, smirk gone (keep Nik at a distance from the flame) | Label on the jar (small): "OXYGEN USED UP" |
| 7 | 07 | 10–11 | A busy city street at dusk: cars and a bus cough, exhaust puffs stop, they roll to a halt, drivers peer out puzzled | — |
| 8 | 08 | 12–13 | Payoff: Vik back at his dead grill, pokes pale raw sausages, sighs and slumps; never smiles | Ding on Vik's face on "breath" |
| 9 | 09 | 14 | Nik in the backyard, filling his lungs for the big breath (matches frame 0) | — |

## SFX (CC0 only, no whooshes)
Backyard birds + grill sizzle (01, 02, from clip audio at −30 LUFS), chip-bag crinkle + ear "pop" (pop-soft, 03), cheek puff/raspberry (04), flame snuff (soft "fft" ×3, 05), candle snuff + glass clink (06), engines sputtering out (07), ding (payoff only).

## Fact sheet
| Claim | Source |
|---|---|
| Oxygen is about 21% (20.946%) of dry air; nitrogen ~78% | Britannica, "Air"; NOAA JetStream, "Introduction to the Atmosphere" |
| Oxygen is necessary for combustion (burning) | NOAA JetStream, "Introduction to the Atmosphere" |
| Removing O₂ leaves ~79% of sea-level pressure ≈ the pressure ~2 km up (78.5% at 2,000 m by the standard barometric formula) | Engineering ToolBox, "Atmospheric Pressure vs. Elevation" (formula); our calculation |
| Gas held in the lungs expands ~27% (Boyle's law: 1 ÷ 0.79) → "swells by about a quarter" | Boyle's law; our calculation |
| Holding your breath during a sudden pressure drop risks lung barotrauma; decompression training stresses this | PMC7654002 (rapid-decompression training case report); Wikipedia, "Uncontrolled decompression" |
| Engines burn fuel with oxygen; with no O₂ they stall | Basic combustion (NOAA: oxygen needed for burning) |
| **Nuance:** cartoon thought experiment. 5 s without O₂ in the air isn't deadly for a healthy person; we only claim ears pop, held breath gets forced out, flames and engines die. Flames needing a spark/ignition don't come back on their own (gas grill, candles); we never say "everyone dies". | — |
| Vik's bet, the barbecue | Invented cartoon storyline |

## Flow notes
- Fire + children: keep Nik away from open flames in every prompt (the filter blocked kids near medicine; flames may trip it too).
- Single-paragraph prompts; one clip per request; approve each (24 credits).

## Upload pack
- **Title:** What If the World Lost Oxygen for 5 Seconds?
- **Description:**
  Oxygen is just a fifth of the air. So what happens if it vanishes for only five seconds? Vik says he'll just hold his breath. Gus has a candle and a jar. 🔥🫁

  #whatif #science #oxygen #shorts
- **Tags:** what if the world lost oxygen for 5 seconds, no oxygen for 5 seconds, what if oxygen disappeared, oxygen facts, air pressure, science explained, what if, animated what if, vik vs gus
- **Settings:** Not made for kids · Education, Type: Concept overview · Altered or synthetic: No · Comments on
- **Pinned comment:** "Could YOU hold your breath through it? 😮‍💨"
- **Thumbnail frame:** Vik with cheeks ballooned, about to burst
- **Schedule:** Sat Dec 5, 11:00 PM IST
