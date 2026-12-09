# Brief #12: Did Aliens Build the Pyramids?
Slug: `12-pyramid-aliens` · Format: **debate Short** (Vik takes the popular wrong side) · Channel: **Vik vs Gus** · Target ≤50 s (hard cap 55 s)
**Style: flat geo v3**, exactly as `FlatGeoV3Test08` / `out/flatgeo-v3-08.mp4` and the approved `out/11-moon-fell.mp4`. Read CLAUDE.md, WHATIF.md ("Brief standard", "Known pitfalls", "Self-QA") and LESSONS.md §12 first.
Branch: `claude/debate-12-pyramid-aliens` (new). Ancient-strand files (briefs/10, its scenes) are read-only: reuse Egyptian props if they exist, never edit them. Any shared engine change is opt-in (default = current look).
Topic source (proven outliers): "DID ALIENS BUILD THE PYRAMIDS?" (Flagrant Clips, **7.1M views on 1.04M subs**, ~6.8×); "How Were The Pyramids Built? 😱" (Harsh Vikas, **3.2M on 737K**, ~4.3×); "How were the pyramids REALLY built??" (6.8M). vidIQ title score: n/a (no credits until Dec 16).

## Scorecard
| Check | Target | This brief |
|---|---|---|
| Hook ≤6 words, strange thing in frame 1, in motion | yes | "Did aliens build the pyramids?" (5) over a UFO beaming a block onto the Great Pyramid |
| Bet + stake on screen by 5 s | ≤5 s | "Obviously…" + card "THE BET: VIK'S UFO CAP" on "Obviously" (~2 s) |
| Line after the bet <10 words | yes | line 4, 9 words |
| First attempt on screen by 8 s | ≤8 s | Vik shoves a block, it won't budge (line 4, ~5.5 s) |
| Words / runtime | 110–115 / ≤55 s | **115 words**, ~48 s at Charlie's ~143 wpm incl. gaps |
| Numbers only on cards/objects | yes | 2.5 t = 2 small cars · 2.3 million blocks · 40 Viks → 20 Viks · ~4,500 years |
| Explanation beats (2–3) | yes | balance scale block vs 2 cars (S4) · rope teams of 40 vs 20 Viks (S8–S10) · logbook + "Friends of Khufu" graffiti (S13–S14) |
| Vik wrong 3 times | yes | "humans couldn't lift that" · "tractor beams" · "the aliens taught them" |
| Vik never celebrates after the turn | yes | last smug beat is line 6, before the demo |
| Debate hook in upload | yes | "Team Vik 👽 or Team Gus 🏺?" pinned |
| Loop | yes | line 16 → line 1; S16 = S1 framing |

## Voice plan (ElevenLabs eleven_v4)
- **Charlie** (`IKne3meq5aSn9XLyUdCD`) for every line; tags set Nik/Vik tone. `voice.json` settings. With-timestamps endpoint, `scripts/vo_blocks.py`.
- Gaps 0.25–0.4 s; **0.45 s after line 15 (payoff hold)**; nothing over 0.5 s. No time-stretch, never sped up.
- Use commas, not "…", except where marked (line 16 trailing "…" is intentional for the loop).
- On any 401/402/403/"unusual activity": stop, no retries. Don't chase length with re-takes; if over 50 s, stop and report.

## Script (115 words)
| # | Who | Line | Shot |
|---|---|---|---|
| 1 | **NIK** | Did aliens build the pyramids? | S1 |
| 2 | **VIK** | Obviously. Humans couldn't lift that! | S2 |
| 3 | Narrator | He bets his UFO cap on it. | S3 |
| 4 | Narrator | Each block weighs as much as two small cars. | S4 |
| 5 | Narrator | And there are over two million of them. | S5 |
| 6 | **VIK** | See? Tractor beams! | S6 |
| 7 | Narrator | Gus loads a block onto a wooden sledge. | S7 |
| 8 | Narrator | On dry sand, it takes forty Viks to drag it. | S8 |
| 9 | Narrator | Then Gus wets the sand. | S9 |
| 10 | Narrator | Twenty Viks. Half the crew. | S10 |
| 11 | Narrator | Egyptians even painted this trick on a tomb wall. | S11 |
| 12 | **VIK** | Then the aliens taught them! | S12 |
| 13 | Narrator | Gus unrolls the logbook of Merer, who shipped stones to Giza. | S13 |
| 14 | Narrator | Inside the pyramid, the crews even signed their names. | S14 |
| 15 | Narrator | Vik's UFO cap? Gus uses it to wet the sand. | S15 (payoff) |
| 16 | Narrator | So next time someone asks you… | S16 → loop to S1 |

## eleven_v4 text (send exactly)
1 NIK: [amazed] Did aliens build the pyramids?
2 VIK: [scoffs] Obviously. [smug] Humans couldn't lift that!
3 NAR: [playful] He bets his UFO cap on it.
4 NAR: [amused] Each block weighs as much as two small cars.
5 NAR: [impressed] And there are over two million of them.
6 VIK: [smug] See? Tractor beams!
7 NAR: [calm] Gus loads a block onto a wooden sledge.
8 NAR: [strained] On dry sand, it takes forty Viks to drag it.
9 NAR: [calm] Then Gus wets the sand.
10 NAR: [amazed] Twenty Viks. Half the crew.
11 NAR: [curious] Egyptians even painted this trick on a tomb wall.
12 VIK: [nervous] Then the aliens taught them!
13 NAR: [calm] Gus unrolls the logbook of Merer, who shipped stones to Giza.
14 NAR: [impressed] Inside the pyramid, the crews even signed their names.
15 NAR: [deadpan] Vik's UFO cap? Gus uses it to wet the sand.
16 NAR: [curious] So next time someone asks you…

## Shot list: director's spec (flat geo v3)
Shot timing = final VO timestamps; fixed gates: hook at 0 s, bet card on "Obviously", line 4 (first attempt) before 8 s; cut on sentence boundaries; no shot over 3 s in the first 15 s. Frame 1080×1920; x = % from left, y = % from top, sizes = % of frame width. Captions at 74–82%, never on a face.

**Global set: new `GeoGiza` multiplane set** (match the v3 backyard's density and finish).
- Golden hour. Sky gradient saffron #F2A33A (horizon) → dusty rose → indigo-teal #3A4F7A (top). Low sun at frame right, god rays through dust.
- Far: the three Giza pyramids (Khufu largest; smooth white casing on the top third only), soft haze. Mid: dunes, a palm cluster, the Nile strip with a wooden boat under sail (Merer's boat; reuse in S13), a quarry face with stacked blocks. Near: sand ripples, rope coils, clay water jars, wooden sledge tracks, timber levers, a tomb-wall fragment with a painted sledge scene (used in S11).
- Key = warm sun from right; rim = cool sky from left; shadows indigo-teal, never black. Foreground sand grains blurred. Grain on.
- 8+ props every shot from: sledge, ropes, water jars, quarry blocks, levers, palm, boat, papyrus scroll, giant balance scale, toy-like cars, tomb-wall fragment.
- **Block:** limestone, pale cream #E8D9B5 with chisel marks, 1 Vik tall × 1.5 Vik wide (keep this scale every time).

**Cast:** Vik = teal suit, red tie, **plus a silver UFO cap** (dome with a little saucer brim and one antenna with a ball, spring on the antenna) from S2 until S15. Nik = orange kurta, cowlick. Gus = shawl outfit ON (cream shawl, saffron border, brown robe, tan sleeves on the arm segments). Check against sheet.png.

### S1 · line 1 · Hook
- 28 mm, low (sand level), looking up. Great Pyramid centre-right (x 62%, apex y 34%, base 70% wide), top third unfinished (stepped).
- **In motion from frame 0:** a classic flying saucer (silver, ring of lights; ~30% wide, x 60%, y 16%) beams a green-white cone down onto the apex; a block floats up the beam and **settles onto the top step** by 1.5 s (overshoot + dust puff). Saucer wobbles gently. This is Vik's version; keep it slightly too clean and toy-like.
- Nik bottom-left (x 0–38%, head y 62–80%), pointing up, mouth on "Did aliens build the pyramids?", eyes on the saucer.
- Hook card "DID ALIENS BUILD THE PYRAMIDS?" top centre y 6–20%, from frame 0.
- Move: push-in 100% → 105%. Must not: whoosh SFX, stray limb fragments.
- SFX: soft shimmer under the beam, dust puff (press-thump, low).

### S2 · line 2 · bet
- 35 mm, knee height, low. Vik x 58%, knees-up, head top y 24%. UFO cap on. Pyramid soft behind left.
- Acting: arms crossed, smug; on "Obviously" taps the UFO cap (antenna boings); on "couldn't lift that" flicks a hand at the pyramid.
- Bet card "THE BET: VIK'S UFO CAP" springs in at y 8–16% **on "Obviously"** (by ~2 s), scale 0 → 110% → 100%.
- Light: sun key from right on his face, cool rim on the left edge.
- Move: push-in 100% → 106%. SFX: pop-soft as the card lands.

### S3 · line 3
- 50 mm, head height, MCU of the cap. Vik lifts the UFO cap off and slaps it onto a quarry block like a poker chip (anticipation, overshoot, settle); antenna wobbles. Bet card stays top.
- Rack focus cap (sharp) → pyramid (soft).
- SFX: metal-ting on the slap.

### S4 · line 4 · first attempt + EXPLANATION BEAT 1
- 35 mm, low, wide. Left half: **Vik shoves a block with both hands and shoulder**, feet slipping in the sand, block doesn't move (visible on screen by ~5.5 s).
- Right half: a **giant brass balance scale** (x 72%, pans y 58%): one block on the left pan, **two small cartoon cars** (teal + saffron, each ~12% wide) on the right pan; the beam settles level.
- Card above the scale: "1 BLOCK ≈ 2.5 t ≈ 2 SMALL CARS".
- Move: slow truck right 0 → 4%. SFX: sand shuffle (footsteps-stone, low), scale creak (gate-creak, low).

### S5 · line 5
- 24 mm, high wide over the quarry toward the pyramid. Blocks stack themselves into a growing pyramid silhouette with a fast **counter card**: "2,300,000 BLOCKS" rolling up from 0 (rolling digits, v3-08 gauge style).
- Must read: the counter object, not a diagram. Keep at least 30 blocks individually visible in the foreground stack.
- SFX: counter-tick roll.

### S6 · line 6
- 85 mm, MCU Vik (cap back on, he grabbed it), pointing up, smug; the saucer from S1 reflected in his eyes (small highlight). Behind him, soft: the saucer's beam.
- Move: push-in 100% → 106%.

### S7 · line 7
- 35 mm, waist height. Gus (x 45%) and two levers tip a block onto a wooden sledge (x 50%, y 66%); ropes already tied to the front. Calm tiny smile, slow nod. Dry sand, pale and loose.
- SFX: wood thump (press-thump), rope creak (gate-creak).

### S8 · line 8 · EXPLANATION BEAT 2a
- 24 mm, low side angle along the rope. **A team of exactly 40 Vik clones** (4 ropes × 10, staggered depth, far ones smaller and hazier) haul the sledge; dry sand **piles up in a ridge in front of the sledge runners**; sledge crawls.
- Card: "DRY SAND: 40 VIKS".
- Clones keep the cap; faces strained (one or two near ones sweat-drop). Original Vik is the front puller, nearest camera.
- Move: slow truck left with the sledge. SFX: sand drag (coin-scrape, low), effort grunts none (VO only).

### S9 · line 9
- 50 mm, sledge-front close shot. Gus pours water from a clay jar onto the sand just in front of the runners; the sand darkens and firms (no puddle, no mud).
- Light: water catches the sun (small sparkles).
- SFX: water pour (water-splash, soft).

### S10 · line 10 · EXPLANATION BEAT 2b
- Same framing as S8. **20 Vik clones vanish in pops** (pop-soft, 4 at a time), leaving exactly 20 (2 ropes × 10); the sledge now glides smoothly over dark wet sand, no sand ridge.
- Card replaces S8's: "WET SAND: 20 VIKS · ½ THE CREW".
- Move: same truck, faster.

### S11 · line 11
- 50 mm, the **tomb-wall fragment** (painted plaster, flat Egyptian style, warm ochres): a statue on a sledge, rows of haulers, and **one man on the front pouring water**. A small bronze plaque under it: "TOMB OF DJEHUTIHOTEP · ~1880 BC".
- Gus's hand points to the water-pourer; slow push-in 100% → 106% onto him.

### S12 · line 12
- 35 mm, MS Vik, desperate: cap askew, hands up "wait, wait", then points at the sky. Eyes wide, brows up. Behind him, the 20 clones relax and lean on the rope.
- Move: quick push-in 100% → 108% on "aliens".

### S13 · line 13 · EXPLANATION BEAT 3a
- 50 mm, waist height. Gus unrolls a long papyrus logbook across a quarry block (papyrus 60% wide, y 55%): neat columns of red and black hieratic in day boxes, plus small drawings of a boat and stone blocks.
- Behind, soft: the Nile boat carrying blocks toward the pyramids.
- Card: "MERER'S LOGBOOK · ~4,500 YEARS OLD · FOUND 2013".
- SFX: paper rustle (source CC0 if missing; else skip).

### S14 · line 14 · EXPLANATION BEAT 3b
- 35 mm, inside a narrow relieving chamber: rough granite blocks lit by Gus's oil lamp (warm pool, indigo shadows). **Red-ochre graffiti** painted on the stone: a cartouche-style gang mark and the English card under it: **"FRIENDS OF KHUFU"** (card styled as a museum label, small).
- Nik's face peeks in beside Gus, amazed. Lamp flicker.
- Move: slow pan across the graffiti 0 → 6%.

### S15 · line 15 · PAYOFF (hold 0.45 s)
- 50 mm, waist height. Gus scoops water from a jar **with Vik's UFO cap** and pours it in front of the sledge; the 20 Viks pull smoothly behind him.
- Real Vik in the right third (x 78%), slumped, bare-headed, hair flattened by the cap, hands in pockets, tie droops. Rack focus Gus → Vik on "wet the sand". Ding as the focus lands. Vik never smiles. Hold 0.45 s.

### S16 · line 16 · loop
- **Identical framing to S1** (same lens, Nik position and expression as S1 frame 0). The pyramid's top is unfinished again and the saucer is just appearing at frame top, starting its beam.
- Hard cut to frame 0 on the last syllable. No end card, no fade. Diff the last frame against S1 frame 0.

## Audio plan (v2, Dec 9: own music per Short + original SFX)
Re-mix only (`scripts/splice.py 12-pyramid-aliens --audio-only`); the picture is locked. Run Claude Code **locally** (the cloud machine can't reach Freesound or Jamendo).

**Music: mood = curious, adventurous, light Egyptian/Middle-Eastern colour; mild, never louder than the voice.** Audition all three, pick one:
| Pick | Track | Licence | Length | Link |
|---|---|---|---|---|
| A (first choice) | "Desert background music" by Sunsai | CC BY (Freesound) | 62 s | https://freesound.org/people/Sunsai/sounds/415806 |
| B | "Egyptian music" by PureDesignGirl | CC BY (Freesound) | 61 s | https://freesound.org/people/PureDesignGirl/sounds/433021 |
| C | "Egyptian Fandango" by Lucas Gonze | CC BY (Jamendo) | 73 s | https://www.jamendo.com/track/427707 |
Audition rules (Earshot listen/measure): no lead vocal; no busy melody in 1–4 kHz while the voice talks (if there is, high-shelf −4 dB under speech); steady dynamics (short-term loudness range ≤6 LU); covers 46.4 s without an obvious loop seam; mood fits the playful-mystery tone (not horror). Reject any track that fails; if all fail, stop and tell me.
Levels: music −25 LUFS integrated (~11 dB under the voice), ducked a further 3 dB under speech, 0.3 s fade-in, no mid-video dips, ends on the hard cut (no fade-out).
Credit: add to the description: `Music: "<title>" by <artist> (CC BY <version>), <link>`. Log in public/sfx/credits.json with licence "CC BY".

**SFX: original, made with Earshot** (`earshot make` / `earshot build`; listen and measure each one; 2–3 variations per cue, pick the best). No whooshes or swooshes. Every cue at least 6 dB under the voice (momentary ≤ −20 LUFS). Save as public/sfx/pyr12/<name>.wav and log in credits.json as "original (Earshot)".
| Shot | Anchor | Cue (Earshot prompt idea) | Level |
|---|---|---|---|
| S1 | 0.0 s → end of S1 | soft warm sci-fi saucer hum, gentle wobble, no sweep | −30 LUFS |
| S1 | block settles (~1.5 s) | heavy stone set down on stone + small sand puff | −24 |
| S1–S13 | under everything | light desert wind bed, no gusts | −34 |
| S2 | "Obviously" (cap tap) | springy antenna boing, short | −26 |
| S3 | "it" | metal-and-felt cap slapping onto limestone | −22 |
| S4 | shove | shoe scuffs slipping on sand, effort without voice | −27 |
| S4 | scale settles | brass balance creak + two small car-sized clunks | −25 |
| S5 | counter roll | rapid soft stone clicks accelerating | −27 |
| S6 | under line 6 | saucer hum swell, faint | −31 |
| S7 | lever + drop | wooden lever creak, heavy block thump onto timber | −23 |
| S8 | whole shot | slow gritty sledge drag on dry sand + rope strain creaks + many soft footsteps | −24 |
| S9 | pour | clay jar water pour onto sand, gentle hiss as it soaks | −25 |
| S10 | each pop (5) | soft comic pop, slightly different pitch each | −27 |
| S10 | glide | smoother, lighter sledge slide on firm wet sand | −26 |
| S13 | unroll | dry papyrus unrolling, crisp but quiet | −27 |
| S14 | whole shot | small oil-lamp flame flutter + low stone-chamber room tone (wind bed off) | −30 |
| S15 | pour from cap | water scooped and poured from a metal cap | −25 |
| S15 | focus lands on Vik | existing ding (library) | −21 |
| S16 | from S16 start | the same saucer hum as S1, so the loop is seamless | −30 |
Placement: anchor each cue to its word/frame from the VO timestamps and the shot list; sync impacts to the exact frame of contact.

## SFX (v1, replaced by the audio plan above)
shimmer (beam, S1) · press-thump (dust puff S1, wood thump S7) · pop-soft (card S2, clone pops S10) · metal-ting (cap slap S3) · footsteps-stone (sand shuffle S4) · gate-creak (scale S4, rope S7) · counter-tick (S5) · coin-scrape (sand drag S8) · water-splash (pours S9, S15) · paper rustle (S13, source CC0 or skip) · ding (payoff only). Music bed steady, no dips.

## Fact sheet
| Claim | Source |
|---|---|
| Great Pyramid: ~2.3 million blocks, average ~2.5 tons (some far heavier) | National Geographic, "How were the Pyramids of Giza built?"; EBSCO Research Starters, "Great Pyramid" |
| 2.5 t ≈ two small cars (small cars ~1.1–1.3 t) | General reference (shown as "≈") |
| Wetting the sand in front of a sledge cut the pulling force so much that about half the workers were needed | University of Amsterdam / Physical Review Letters (Fall et al. 2014, "Sliding Friction on Wet and Dry Sand") |
| Dry sand piles up in front of the sledge; wet sand doesn't | Daniel Bonn / University of Amsterdam via CS Monitor and NBC/Live Science (2014) |
| "40 Viks → 20 Viks": illustrative crew for one 2.5 t block (order of magnitude from a ~0.5 friction coefficient and ~300 N per hauler); the **halving** is the measured fact | Estimate; halving from UvA 2014 |
| Tomb painting of Djehutihotep shows a man pouring water in front of a sledge carrying a statue | UvA 2014; Archaeology Magazine (2014) |
| Diary of Merer: papyri found 2013 at Wadi al-Jarf, the oldest inscribed papyri, logging limestone hauled by boat from Tura to Giza for Khufu's pyramid | Wikipedia, "Diary of Merer"; National Geographic (2024); History.com |
| Work gangs painted their names, including "Friends of Khufu", in the relieving chambers above the King's Chamber | Wikipedia, "Great Pyramid of Giza"; Mark Lehner via NOVA (cited by Ancient Origins); Zahi Hawass, guardians.net |
| **Nuance:** the exact ramp method is still debated; we show only what's attested (sledges, wet sand, boats, gang marks). Claims that the graffiti was forged are not supported. | National Geographic; Hawass |
| Vik's bet, the UFO cap, the Vik clones | Invented cartoon storyline |

## Upload pack
- **Title:** Did Aliens Build the Pyramids? 👽
- **Description:** Vik bet his UFO cap that aliens built the pyramids. Gus had a sledge, some water and a 4,500-year-old logbook. Team Vik 👽 or Team Gus 🏺? #shorts #pyramids #ancientegypt · Music: <credit line from the audio plan> · Voice: elevenlabs.io
- **Tags:** did aliens build the pyramids, how were the pyramids built, pyramids aliens, great pyramid of giza, diary of merer, ancient egypt, ancient engineering, wet sand sledge, vik vs gus
- **Settings:** Not made for kids · Education · Altered or synthetic: No · Comments on
- **Pinned comment:** "Aliens or humans? Team Vik 👽 or Team Gus 🏺, pick a side 👇"
- **Thumbnail frame:** S8 (40 Vik clones hauling) or S1 (saucer beaming the block); A/B if available
- **Schedule (suggested):** Mon Dec 14, 3:30 AM IST, after #11 on Fri Dec 11; only once stills + 10 s preview pass
