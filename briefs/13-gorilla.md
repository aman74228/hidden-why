# Brief #13: 100 Men vs 1 Gorilla?
Slug: `13-gorilla` · Format: **debate Short** (Vik takes the popular wrong side) · Channel: **Vik vs Gus** · Target ≤50 s (hard cap 55 s)
**Style: flat geo v3**, same quality as `out/11-moon-fell.mp4` and `out/12-pyramid-aliens.mp4`. Read CLAUDE.md, WHATIF.md ("Brief standard", "Known pitfalls", "Self-QA", "Audio") and LESSONS.md §12 first.
Branch: `claude/debate-13-gorilla` (new). Shared engine changes opt-in (default = current look), listed in the commit message.
Topic source (proven outliers): "100 men vs. 1 gorilla" (**18M views on a 49.7K-sub channel**, ~360×); several more 4–9M Shorts on the same question. vidIQ title score: not run (save credits).
Tone: a fun thought experiment, **no fighting shown, no injuries, no blood.** The contest is a scale, a strength card and a tug-of-war. The gorilla is gentle and dignified, never a monster.

## Scorecard
| Check | Target | This brief |
|---|---|---|
| Hook ≤6 words, strange thing in frame 1, in motion | yes | "A hundred men versus one gorilla?" (6) over 100 Viks facing a chest-beating silverback |
| Bet + stake on screen by 5 s | ≤5 s | "Gorilla. Easy." + card "THE BET: VIK'S BANANAS" (~2 s) |
| Line after the bet <10 words | yes | line 3, 6 words |
| First attempt (first test) on screen by 8 s | ≤8 s | Gus's giant scale weighing the gorilla, line 4 |
| Words / runtime | 110–115 / ≤55 s | **113 words**, ~47 s at Charlie's ~143 wpm incl. gaps |
| Numbers on cards/objects | yes | 180 kg = 2.5 Viks · 10×? → ~1.5× · ≈ 4 Viks of pull · 100 Viks vs ≈ 4 |
| Explanation beats (2–3) | yes | giant scale (S4) · strength math with stacked Vik silhouettes (S5–S6) · 100-Vik tug-of-war with two stamina meters (S8–S10) |
| Vik wrong 3 times | yes | "ten times stronger" · "out-pulls a hundred men" · "smashes them one by one" |
| Vik never celebrates after the turn | yes | last smug beat is line 7, before the tug-of-war |
| Debate hook in upload | yes | "Team Gorilla 🦍 or Team 100 Men 💪?" pinned |
| Loop | yes | line 15 → line 1; S15 = S1 framing |

## Voice plan (ElevenLabs eleven_v4)
- **Charlie** (`IKne3meq5aSn9XLyUdCD`) for every line; tags set Nik/Vik tone. `voice.json` settings. With-timestamps, `scripts/vo_blocks.py`.
- Gaps 0.25 s before line 4 (so line 4 starts by ~7.5 s), 0.25–0.4 s elsewhere, **0.45 s after line 14 (payoff hold)**, nothing over 0.5 s. Never stretched or sped up.
- Commas, not "…", except line 15's trailing "…" (loop).
- Any 401/402/403/"unusual activity": stop, no retries. Over 50 s: stop and report, don't chase with re-takes.

## Script (113 words)
| # | Who | Line | Shot |
|---|---|---|---|
| 1 | **NIK** | A hundred men versus one gorilla? | S1 |
| 2 | **VIK** | Gorilla. Easy. It's ten times stronger! | S2 |
| 3 | Narrator | He bets his bananas on it. | S3 |
| 4 | Narrator | Gus weighs the gorilla: two and a half Viks. | S4 |
| 5 | Narrator | And ten times stronger? Chimp muscle tests say about one and a half. | S5 |
| 6 | Narrator | So one gorilla pulls like about four Viks. | S6 |
| 7 | **VIK** | Still! It out-pulls a hundred men! | S7 |
| 8 | Narrator | Gus ties a rope. A hundred Viks on one end. | S8 |
| 9 | Narrator | The gorilla pulls hard, then runs out of puff. | S9 |
| 10 | Narrator | Apes are built for bursts. Humans, for endurance. | S10 |
| 11 | **VIK** | Then it smashes them one by one! | S11 |
| 12 | Narrator | Experts say numbers win. But a real gorilla wouldn't even fight. | S12 |
| 13 | Narrator | It would just walk away. | S13 |
| 14 | Narrator | With Vik's bananas. | S14 (payoff) |
| 15 | Narrator | So next time someone asks you… | S15 → loop to S1 |

## eleven_v4 text (send exactly)
1 NIK: [amazed] A hundred men versus one gorilla?
2 VIK: [scoffs] Gorilla. Easy. [smug] It's ten times stronger!
3 NAR: [playful] He bets his bananas on it.
4 NAR: [amused] Gus weighs the gorilla: two and a half Viks.
5 NAR: [curious] And ten times stronger? Chimp muscle tests say about one and a half.
6 NAR: [matter-of-fact] So one gorilla pulls like about four Viks.
7 VIK: [smug] Still! It out-pulls a hundred men!
8 NAR: [calm] Gus ties a rope. A hundred Viks on one end.
9 NAR: [amused] The gorilla pulls hard, then runs out of puff.
10 NAR: [matter-of-fact] Apes are built for bursts. Humans, for endurance.
11 VIK: [nervous] Then it smashes them one by one!
12 NAR: [calm] Experts say numbers win. But a real gorilla wouldn't even fight.
13 NAR: [warm] It would just walk away.
14 NAR: [deadpan] With Vik's bananas.
15 NAR: [curious] So next time someone asks you…

## Shot list: director's spec (flat geo v3)
Shot timing = final VO timestamps; fixed gates: hook at 0 s, bet card on "Gorilla" (line 2), line 4 (first test) before 8 s; cut on sentence boundaries; no shot over 3 s in the first 15 s. Frame 1080×1920; x = % from left, y = % from top, sizes = % of frame width. Captions 74–82%, never on a face.

**Global set: new `GeoForest` multiplane set** (match the v3 backyard/Giza density and finish).
- Misty mountain-forest clearing at early-morning golden light. Sky: pale saffron #F6C98A at the horizon → soft teal #4E7F86 → indigo-teal #2F4A66 at the top.
- Far: layered volcanic hills in haze (3 tones). Mid: tall tree trunks with moss, hanging vines, bamboo clumps, morning mist bands crossing at two depths, god rays through the canopy. Near: ferns, big leaves, a fallen log, wildflowers, a few butterflies, blurred foreground leaves on frame edges.
- Ground: a broad grassy clearing (needed for the 100-Vik rows), worn path, scattered leaves.
- Key = warm low sun from frame right; rim = cool sky light from left; shadows indigo-teal, never black. Grain on.
- 8+ props every shot from: giant brass balance scale, thick rope (rope coil + stake), banana bunch, fallen log, bamboo, ferns, vines, butterflies, two stamina meters (see S9), Gus's toolbox.

**New character: the silverback** (opt-in rig, reuse the IK/spring system):
- Flat-geo silverback gorilla, gentle and dignified. Body charcoal #2B2B33 with a slightly lighter chest #3A3A44; **silver saddle** #B9BCC4 across the back and hips; face/hands/feet dark slate #3C3A40; strong brow ridge, sagittal crest, small warm amber eyes #C98A3A, calm expression by default.
- Proportions: about 1.0 Vik tall when standing upright, 1.5× Vik's shoulder width; arms long (arm span ≈ 1.3× height); short legs.
- Poses: knuckle-walk (quadruped), sit, stand + chest-beat (cupped hands, quick alternating, **no teeth-baring**), pull a rope (leaning back), pant (shoulders rising, mouth slightly open), eat a banana, walk away into mist (quadruped).
- Springs: fur tufts on the crown and shoulders. Blink and slow head turns with 3/4 views.

**Cast:** Vik = teal suit, red tie, **holding a bunch of 5 yellow bananas** from S2 until S3 (then the bunch sits on the log). Nik = orange kurta, cowlick. Gus = shawl outfit ON. Check against sheet.png.
**Vik weight on cards = 72 kg.**

### S1 · line 1 · Hook
- 24 mm, low (grass level), wide. **In motion from frame 0:** the silverback (x 70%, full body, ~28% wide, y 48–70%) rises onto two legs and **chest-beats** (frame 0 = mid-beat). Facing it from the left, **rows of Viks** recede into the mist (front row x 5–45%, y 66–90%, rows shrinking into depth; at least 30 visible, the rest implied by haze).
- Nik bottom-left in the foreground (x 0–30%, head y 60–76%), pointing at the gorilla, mouth on the line.
- Hook card "100 MEN VS 1 GORILLA?" top centre y 6–18% from frame 0.
- Move: push-in 100% → 105%. SFX: chest-beat thumps (Earshot), forest bed.
- Must not: teeth, aggression beyond the chest-beat, stray limbs.

### S2 · line 2 · bet
- 35 mm, knee height, low. Vik x 58%, knees-up, head top y 24%, banana bunch in his left hand. Gorilla soft in the background right.
- Acting: on "Gorilla" chin up, smug; on "Easy" waves the bananas; on "ten times stronger" flexes one arm (thin arm, comic). Tie springs.
- Bet card "THE BET: VIK'S BANANAS" springs in at y 8–16% **on "Gorilla"** (~2 s).
- Light: sun key from right, cool rim left. Move: push-in 100% → 106%. SFX: pop-soft on the card.

### S3 · line 3
- 50 mm MCU. Vik slaps the banana bunch onto the fallen log (anticipation, overshoot, settle; bananas bounce once). Bunch ≥30% frame width at x 50%, y 58%. Vik's smug face top-right.
- Rack focus bananas (sharp) → gorilla in the background (soft) glancing at the bananas (tiny head turn). Plant this for the payoff.
- SFX: soft fruit thud on wood.

### S4 · line 4 · EXPLANATION BEAT 1 (first test, on screen before 8 s)
- 28 mm, low, wide. **Giant brass balance scale** centred (beam 70% wide, pans y 58%). Left pan: the gorilla sitting calmly. Right pan: **two Viks plus Nik** (Nik = "half a Vik", standing proudly). The beam wobbles and settles level.
- Card above: "SILVERBACK ≈ 180 kg ≈ 2½ VIKS" (sub-label "1 Vik = 72 kg").
- Gus at the scale's base (x 15%) checking a brass dial. Move: slow push-in 100% → 104%.
- SFX: scale creak, settle clunk.

### S5 · line 5 · EXPLANATION BEAT 2a
- 35 mm. The gorilla sits beside a **big signboard prop** Gus holds up, reading "10× STRONGER?"; on "chimp muscle tests" Gus flips it: "PER KG: ~1.5×" (small line under it: "chimp lab tests"). The "10×" gets a red cross stamped on it.
- Gorilla looks at the sign, unimpressed, scratches its head.
- SFX: stamp thunk, board flip.

### S6 · line 6 · EXPLANATION BEAT 2b
- 28 mm, wide. Behind the seated gorilla, **4 translucent Vik silhouettes** (teal, 40% opacity) stack in, side by side, each pulling a little rope, adding up its pulling power.
- Math card: "2½ × 1.5 ≈ 4 VIKS OF PULL" (rolling digits).
- Move: slow truck left 0 → 4%. SFX: soft pop per silhouette (4).

### S7 · line 7
- 85 mm MCU Vik, smug again, finger wagging. Behind him soft: the rope being laid out on the grass by Gus.
- Move: push-in 100% → 106%.

### S8 · line 8 · EXPLANATION BEAT 3a
- 24 mm, low, along the rope, camera at the gorilla's end looking back. The gorilla in the right foreground (x 60–95%, back three-quarter, holding the rope, ~35% frame height). The rope runs into depth to **exactly 100 Viks in 10 rows of 10** holding it (camera-facing count angle, as in #12's S8), rows shrinking and hazing into the mist.
- Card: "100 VIKS vs ≈ 4 VIKS OF PULL".
- Gus at the centre marker flag (a ribbon on the rope) with a whistle. SFX: whistle (short, soft), rope creak.

### S9 · line 9
- 35 mm side-on. Tug-of-war: for the first ~1 s the **gorilla pulls the whole team forward** (front Viks skid, dust kicks); then it slows, shoulders heave, mouth slightly open panting, and sits back on the grass still holding the rope. Viks steady.
- **Two stamina meters** as in-world props on posts behind each side (brass gauges like v3-08's pressure gauge): GORILLA needle sweeps from full to near empty in ~1.5 s; 100 VIKS needle stays high, barely moving.
- SFX: rope strain, skids, gorilla puffing (non-threatening).

### S10 · line 10 · EXPLANATION BEAT 3b
- Same side-on framing, push in toward the meters. Labels on the meters: "APES: BURSTS ⚡" and "HUMANS: ENDURANCE 🏃". The Vik team takes one calm step back, pulling the ribbon across their side.
- Move: push-in 100% → 108%. SFX: soft ding-free tick as the needle drops.

### S11 · line 11
- 35 mm MS Vik (the real one, at the front of the team), nervous, imagining: a small **thought bubble** shows a cartoon bowling-pin row of Viks being knocked over (no gorilla in the bubble, no impact on any body, pins only). Then the bubble pops.
- Move: quick push-in 100% → 108%.

### S12 · line 12
- 50 mm. The gorilla lets go of the rope, sits, and calmly picks at leaves; the 100 Viks topple backward in a comic slow domino from the sudden slack (soft grass, everyone fine, a few thumbs-up). Gus nods.
- Card: "EXPERTS: THE NUMBERS WIN" (small "Dian Fossey Gorilla Fund" credit under it).
- SFX: soft group flop on grass.

### S13 · line 13
- 28 mm, wide. The gorilla knuckle-walks away along the path into the mist, unhurried. **It passes the log and picks up Vik's banana bunch** on the way (keep the bananas readable, ≥10% frame width).
- Move: slow truck right with the gorilla. SFX: soft footfalls on leaves, forest bed.

### S14 · line 14 · PAYOFF (hold 0.45 s)
- 50 mm, waist height. Foreground right (x 60–92%): the real Vik, ≥55% frame height, empty hands, slumped, tie drooping, half-lidded, mouth flat. Background left, soft then sharp: the gorilla sitting at the mist's edge peeling a banana, looking back at Vik with mild interest.
- Rack focus Vik → gorilla on "bananas", then back to Vik. Ding on Vik as the focus returns. Vik never smiles.

### S15 · line 15 · loop
- **Identical framing to S1** (same lens, gorilla position, rows, Nik scale/pose/eyes/mouth as S1 frame 0). The gorilla is just rising into the chest-beat. Hard cut on the last syllable. Diff the last frame against frame 0.

## Audio plan (v2 rules: own music + original SFX; Claude Code runs locally)
**Music: mood = playful-epic showdown, light jungle percussion, mild.** Audition all three, pick one (Earshot listen/measure):
| Pick | Track | Licence | Length | Link |
|---|---|---|---|---|
| A (first choice) | "Jungle Drums" by FlauschGAU (cajon + piano) | CC BY 3.0 (Jamendo) | 185 s | https://www.jamendo.com/track/1302035 |
| B | "Tribal Jungle Drum beat" by szegvari | CC0 (Freesound) | 48 s (must cover the full length without a seam, or loop cleanly) | https://freesound.org/people/szegvari/sounds/575447 |
| C | "Tribal Sci-Fi" by M-Murray | CC BY 4.0 (Freesound) | 100 s | https://freesound.org/people/M-Murray/sounds/648393 |
Audition rules: no vocals or chants; no busy lead in 1–4 kHz; loudness range ≤6 LU; playful, not war-like or menacing; no clipping in the master (reject anything over 0 dBTP). If all fail, stop and tell me.
Levels (WHATIF.md): music −29 LUFS integrated, −31 under speech, ≤ −27 between lines, 2 dB duck swing, high-pass 100 Hz, −4 dB bell at 2.5 kHz always on. Credit line in the description; log in credits.json.

**SFX: original via Earshot** (2–3 takes per cue, listen + measure, keep the best; no whooshes; every cue ≥6 dB under the voice). Save to public/sfx/gor13/; log as "original (Earshot)".
| Shot | Anchor | Cue | Level |
|---|---|---|---|
| S1–S15 | under everything | morning forest bed: soft birds, light breeze, distant insects | −34 LUFS |
| S1 / S15 | chest-beat frames | hollow chest-beat thumps, quick and deep (not a drum kit) | −23 |
| S2 | card | pop-soft (library) | −27 |
| S3 | bananas land | soft fruit thud on wood | −25 |
| S4 | beam settles | heavy brass scale creak + settle clunk | −24 |
| S5 | stamp, flip | rubber stamp thunk; cardboard sign flip | −25 |
| S6 | each silhouette (4) | soft airy pop, rising pitch | −28 |
| S8 | start | short soft referee whistle (one blast, not shrill) | −26 |
| S8–S10 | rope | thick rope straining and creaking | −25 |
| S9 | first pull | shoes skidding on grass, light dust | −26 |
| S9 | gorilla tires | big animal puffing breaths, calm, not a growl | −27 |
| S10 | needle drop | brass gauge needle tick-down | −28 |
| S11 | bubble | bowling pins toppling (comic), bubble pop | −26 |
| S12 | slack | many people flopping softly onto grass, one comic boing | −24 |
| S13 | walk | soft footfalls on leaves; banana bunch rustle when picked up | −29 |
| S14 | focus on Vik | existing ding (library) | −21 |

## Fact sheet
| Claim | Source |
|---|---|
| The debate went viral in April 2025; Tara Stoinski (Dian Fossey Gorilla Fund) said sheer numbers would probably eventually overpower the gorilla | NPR (May 2, 2025); USA Today/AOL (2025) |
| Primatologist Michelle Rodrigues: a real gorilla would likely just leave ("not a fair fight") | Rolling Stone AU, via Pedestrian.tv (2025) |
| Columbus Zoo gorilla expert: in a tug-of-war, the 100 men probably win | Axios Columbus (May 9, 2025) |
| "Ten times stronger" is folklore; chimp muscle measured at ~1.35× human per kg (lab studies average ~1.5×) | O'Neill et al., PNAS 2017, via UMass Amherst and Live Science |
| Apes have more fast-twitch fibres (power bursts); humans more slow-twitch (endurance) | UMass Amherst (2017); Axios (2017) |
| Silverback weight ~170–200 kg (shown as ~180 kg) | Discover Wildlife (169 kg); species weight ranges in common references |
| **Estimate (ours):** 180 kg ÷ 72 kg ≈ 2.5 Viks; × ~1.5 per kg ≈ 4 Viks of pull. Chimp data stands in for gorilla (no direct gorilla muscle measurements), so it's shown as "≈" and "about" | Calculation |
| **Nuance:** experts also note that a real fight would injure many people; we show only a scale, a sign and a tug-of-war, never a fight | NPR; The Conversation (Joannes-Boyau, 2025) |
| Vik's bet, the bananas, the Vik team | Invented cartoon storyline |

## Upload pack
- **Title:** 100 Men vs 1 Gorilla: Who Actually Wins? 🦍
- **Description:** Vik bet his bananas the gorilla wins easily. Gus got a scale, a rope and 100 Viks. Team Gorilla 🦍 or Team 100 Men 💪? #shorts #gorilla #100menvs1gorilla · Music: <credit line from the audio plan> · Voice: elevenlabs.io
- **Tags:** 100 men vs 1 gorilla, 100 men vs gorilla, who would win, gorilla strength, silverback gorilla, gorilla vs humans, tug of war, animal facts, vik vs gus
- **Settings:** Not made for kids · Education · Altered or synthetic: No · Comments on
- **Pinned comment:** "Team Gorilla 🦍 or Team 100 Men 💪? Pick a side 👇"
- **Thumbnail frame:** S8 (the gorilla vs the 100-Vik rope team)
- **Schedule (suggested):** next free weekday slot, 3:30 AM IST, once stills + 10 s preview pass
