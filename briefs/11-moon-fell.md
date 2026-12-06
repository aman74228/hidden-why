# Brief #11: What If the Moon Fell?
Slug: `11-moon-fell` · Strand: **What if…** · Channel: **Vik vs Gus** · Target ≤50 s (hard cap 55 s)
**Style: flat geo v3, exactly as `FlatGeoV3Test08` / `out/flatgeo-v3-08.mp4` and `out/flatgeo-v3/motion-test.mp4` (src/flatgeo + src/cine). Peg-doll is rejected.** Follow CLAUDE.md Build checks 1–9, WHATIF.md and LESSONS.md §12.
Topic source (proven outliers): "If The Moon Hit Earth" (The Gravity Well, **1.31M views on 170K subs**, ~7.7×). Demand check: "What If The Moon EXPLODED?" (Cleo Abram, 7.9M; large channel, not an outlier). vidIQ title score: n/a (no credits until Dec 16).

## Scorecard
| Check | Target | This brief |
|---|---|---|
| Hook ≤6 words, strange thing in frame 1, in motion | yes | "What if the Moon fell?" (5) over a giant Moon sliding down the night sky |
| Bet + stake on screen by 5 s | ≤5 s | "It smashes us flat!" + telescope card, 3.4 s (measured) |
| Line after the bet <10 words | yes | line 4, 7 words |
| First attempt on screen by 8 s | ≤8 s | line 4 at 7.4 s, Moon visibly bigger by 8.0 s |
| Words / runtime | 110–135 / ≤55 s | **123 words**, final VO ~51.4 s (Charlie ~142 wpm); next briefs budget 110–115 words |
| Numbers only on cards | yes | 30 Earths · 1.5 Earths · 20× · "like Saturn", all on objects/cards |
| Explanation beats (v3-08 style) | 2–3 | Earth-bead tape (S4) · tape snaps to 1.5 Earths + 20× wider Moon (S12) · toy Saturn (S15) |
| Vik wrong 3 times | yes | smashes flat · "any second, boom" · chunks crush us |
| Vik never celebrates after the turn | yes | last smug line (7) is before the turn (8) |
| Loop | yes | line 17 → line 1; S17 = S1 framing |

## Voice plan (ElevenLabs eleven_v4)
- Free plan: **Charlie** (`IKne3meq5aSn9XLyUdCD`) voices everyone; tags set Nik/Vik tone. Settings from `voice.json` (stability 0.5, similarity 0.75, speaker boost on).
- Render with `scripts/vo_blocks.py` (with-timestamps), gaps 0.25–0.4 s, none over 0.5 s. No time-stretch, never sped up. Target 160–175 wpm.
- If it runs over 50 s, cut words from lines 5–7 first.
- On any 401/402/403/"unusual activity": stop, no retries.

## Script (123 words, as recorded)
| # | Who | Line | Shot |
|---|---|---|---|
| 1 | **NIK** | What if the Moon fell? | S1 |
| 2 | **VIK** | Easy. It smashes us flat! | S2 |
| 3 | Narrator | He bets his telescope on it. | S3 |
| 4 | Narrator | The Moon creeps closer. Bigger every night. | S4 |
| 5 | Narrator | The oceans feel it first. | S5 |
| 6 | Narrator | Tides climb higher and higher, up the garden steps. | S5–S6 |
| 7 | **VIK** | Told you. Any second now, boom! | S7 |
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

## eleven_v4 text (as recorded: blocks 03/04 re-take 2, block 07 take 1)
1 NIK: [amazed] What if the Moon fell?
2 VIK: [scoffs] Easy. [smug] It smashes us flat!
3 NAR: [playful] He bets his telescope on it.
4 NAR: [curious] The Moon creeps closer. Bigger every night.
5 NAR: [ominous] The oceans feel it first.
6 NAR: [tense] Tides climb higher and higher, up the garden steps.
7 VIK: [smug] Told you. [excited] Any second now, boom!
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

## Shot list: director's spec (flat geo v3)
Read WHATIF.md "Brief standard" and "Known pitfalls" first. Shot timing = the final VO timestamps (~51.4 s total); fixed gates: hook at 0 s, bet card 3.4 s, line 4 at 7.4 s; cut on sentence boundaries. No shot over 3 s in the first 15 s. Frame = 1080×1920; x = % from left, y = % from top, sizes = % of frame width. Captions at 74–82% unless noted, never on a face.

**Global set (all backyard shots):** the v3 backyard from FlatGeoV3Test08 regraded to NIGHT. Sky gradient indigo #1E2350 (top) → teal-indigo #3A4F7A (horizon), stars sparse. Key light = warm string lights (#F2C77A); rim = cool moonlight (#CFE0FF) from the Moon's side; mountains, trees and fence stay readable (mid layers at least 25% lighter than the sky top). God rays from the Moon, soft grain, foreground grass blurred. **No flat pill clouds**: use v3 layered clouds or none. 8+ props per shot: picnic table, bench, barbecue, string-light posts, birdbath, garden steps, Earth desk globe (on Gus's bench), brass measuring-tape reel, telescope, toy Saturn (from S15).
**Cast:** Vik = teal suit, red tie (spring), half-lidded smug eyes, raised brow. Nik = orange kurta, cowlick (spring). Gus = cream shawl with saffron border over brown robe, tan sleeves on the arm segments, round glasses, white cloud beard. Check all against sheet.png.
**Moon:** full Moon, craters, soft glow; it only ever grows and descends; its crack pattern is defined once (3 main cracks) and reused on the sand ball (S10) and the Moon (S11–S12).

### S1 · line 1 · APPROVED (style gate) with motion fix
- 28 mm, low (Nik's chest height), looking up. Hook card "WHAT IF THE MOON FELL?" top centre, y 8–22%, from frame 0.
- Moon centre x 55%, y 50%, 46% wide at start → **58% wide and 8% lower by 2.0 s** (must read as falling on a phone). Lower edge in front of the ridge glow, string lights + post silhouetted across it.
- String lights **sway toward the Moon** (2–3% drift up/right, spring settle); Nik's cowlick tugs upward. These foreshadow the pull.
- Nik bottom-left, x 0–40%, head at y 62–80%, pointing up with right hand, left hand on chest, mouth "What" → "fell?" lip sync, eyes on the Moon.
- Move: push-in 100% → 105%. Anchor: v3-08 opening backyard depth.
- Must not: stray limb fragments at edges, pill cloud.

### S2 · line 2 · "Easy. It smashes us flat!"
- 35 mm, knee height, low angle. Vik x 58%, framed knees-up, head top y 20%. Brass telescope on tripod x 22%, eyepiece at Vik's shoulder height. Moon upper right (blurred, ~35% visible), string lights bokeh behind.
- Acting: starts arms crossed, smug; on "Easy" chin lifts, brow up; on "smashes" uncrosses and **slaps fist into flat palm** (anticipation pull-back 4 frames, overshoot, tie flips up and settles); on "flat" palm presses down. Smirk throughout.
- Light: warm key from left (string lights), moon rim on his right edge and hair.
- Move: slow push-in 100% → 106%. Anchor: v3-08 "Easy!" Vik shot.
- SFX: soft fist-on-palm pat (low, under VO).

### S3 · line 3 · "He bets his telescope on it."
- 50 mm, table-top height. Picnic table fills the bottom third. The telescope slides in from the right along the table and stops at x 50%, y 62% (overshoot 6 px, settle). Vik's hand (sleeve + cuff visible) pats it once from the left edge.
- Bet card "THE BET: VIK'S TELESCOPE" springs in top centre y 14–22% **at 3.4 s, on "smashes"** (VO timestamp; must be on screen before 5 s; it may overlap the S2→S3 cut), scale 0 → 110% → 100%.
- Rack focus: telescope sharp → background string-light bokeh soft.
- SFX: metal-ting on the stop.

### S4 · line 4 · "The Moon creeps closer. Bigger every night." · EXPLANATION BEAT 1
- 24 mm, grass level, wide. Brass measuring-tape reel on the picnic table at x 18%, y 74%. The tape runs diagonally up to the Moon (x 72%, y 26%). **Exactly 30 Earth beads** (blue-green with white cloud swirls, each 2.4% wide) evenly spaced on the tape.
- Card top centre y 8–18%, rolling digits: "384,400 km" then a second line "= 30 EARTHS IN A ROW".
- Three night beats on the two sentences: string lights dip to 30% for 4 frames, come back; each beat the Moon grows +8% and moves down/closer along the tape, and 3 beads click back into the reel (ratchet click each). Line 4 starts at 7.4 s: the first beat lands on "closer" and the Moon is visibly bigger by 8.0 s (build check 4).
- Move: none (locked), the beats are the motion. Anchor: v3-08 mountain-ruler shot (stacked Viks) for how a measuring prop sits in the set.
- Must not: a bead count that differs from the card.

### S5 · line 5 · "The oceans feel it first."
- 50 mm, waist height. Stone birdbath centre x 50%, bowl 42% wide at y 58%. Water surface **tilts toward the Moon** (upper right) and bulges into a dome (+15% height), a few drops spill over the rim with contact splashes on the stone. The Moon's reflection stretches on the water.
- Nik's shoulder/cheek in soft foreground at left edge (x 0–15%), blurred, watching.
- Light: moon rim on the water edge and stone; warm string-light glow from the left.
- Move: slow push-in 100% → 104%.
- SFX: water slosh (soft).

### S6 · line 6 · "Tides climb higher and higher, up the garden steps."
- 35 mm, side-on, low. Four stone garden steps rise left → right. Painted tide stick at x 80%, from y 40% to y 85%, with three marks labelled "1 VIK", "2 VIKS", "3 VIKS" (each with a tiny Vik silhouette icon).
- Water rises in **three surges** synced to "higher" / "and higher" / "up the garden steps", reaching the 1, 2, 3 marks; wet darkening on each step it passes. Vik's slipper floats left → right across the water on the last surge.
- Move: tilt up 0 → 6% following the water. Light: string-light reflections ripple on the water.
- SFX: rising water lapping, one surge per beat.

### S7 · line 7 · "Told you. Any second now, boom!"
- 85 mm, low, MCU. Vik centre x 50%, head at y 30–48%. Background: the huge Moon fills the top half, soft-focused, cracks not yet visible.
- Acting: "Told you": points up at the Moon, smug squint. "Any second now": both hands clamp over his ears, shoulders up, eyes squeeze half shut but smirk stays. "Boom!": mouth wide on the word, tie springs.
- Light: strong cool moon rim on head, ears, shoulders; warm key low from the right.
- Move: slow push-in 100% → 106%.

### S8 · line 8 · "Gus picks up a wet sand ball and pulls."
- 35 mm, chest height. Gus's workbench (wood, under string lights) across the lower third. **Earth desk globe on the bench at x 14%, y 62%** (introduce it here; it stays in S9–S10). Wet sand ball (football-sized, 22% wide, darker damp sand with sparkles) on a cloth at x 52%.
- Acting: Gus (x 50%, head y 30–44%) looks at the ball, tiny smile, slow nod; picks it up with both hands (anticipation dip, lift to chest height, settle) and starts to pull gently apart.
- Light: warm key from right, moon rim on beard, glasses glint once.
- Move: push-in 100% → 105%. Anchor: v3-08 close-up warmth.

### S9 · line 9 · "His near hand pulls harder than his far hand." · APPROVED (style gate) with changes
- Keep the approved relight and framing. **Remove the red straps.** Instead: the Earth desk globe sits at frame left (x 10%, y 60%, 16% wide), so "near" means near Earth.
- Both hands on the ball. Small tags on the hands: "NEAR" on the hand closest to the globe, "FAR" on the other (indigo, #F2A33A border, ~9% wide).
- On "near hand pulls harder": the near hand moves toward the globe twice as far as the far hand moves away; the ball **stretches toward the globe** (egg shape, +18% length).
- **Fix Gus's arms:** sleeves are part of the IK arm segments (cream/tan), no separate white tubes; two arms only.
- Must not: straps, doubled arms, red cup.

### S10 · line 10 · "The ball stretches… cracks… and crumbles."
- 100 mm, ECU. Ball fills 50% of frame width at centre; Gus's fingertips at the edges; globe a soft blue blur at the left.
- Three beats on the three words (keep the "…" timing): **stretches** (egg toward the globe), **cracks** (the 3 defined crack lines appear with a light flash inside), **crumbles** (chunks and grains break off and drift left toward the globe in a curve, contact puffs of sand).
- Move: none, rack focus from globe (soft) to ball (sharp) at the start.
- SFX: wet sand crumble on "crumbles".

### S11 · line 11 · "That's what Earth does to the Moon."
- **Match-cut:** the crumbling ball's last frame → the Moon in exactly the same screen position, size and crack lines (x 50%, y 45%, 50% wide). The night backyard ridge and string lights at the bottom 25%.
- Move: slow push-in 100% → 103%.

### S12 · line 12 · "About twenty times closer than today, Earth's pull tears it apart." · EXPLANATION BEAT 2
- Same framing as S4 (24 mm, grass level). The measuring tape **snaps back** with recoil until only 1.5 Earth beads (one full bead + one half bead) remain between the reel and the Moon. The Moon is now huge: centre x 55%, y 30%, 80% wide.
- Cards top centre, in sequence: "~18,000 km = 1.5 EARTHS" (on "twenty times closer"), then "20× CLOSER → LOOKS 20× WIDER" (on "today").
- On "tears it apart": the Moon cracks along the 3 defined lines and the pieces start to separate slowly; dust glows at the edges.
- SFX: tape snap (on recoil), low rock crack kept 6 dB+ under the voice.

### S13 · line 13 · "Fine. Then the chunks crush us!"
- 35 mm, low, MS. Vik x 50%, full upper body. Background: Moon pieces drifting apart high in the sky (soft focus), one or two small glowing chunks streak across far behind the mountains (not toward camera).
- Acting: "Fine" (sulky shrug), then shock: eyes wide, crouches, both arms crossed over his head, tie flips up.
- Move: quick push-in 100% → 108% on "crush".

### S14 · line 14 · "The pieces don't hit all at once. They spread into a ring."
- 24 mm, wide, tilt up from the backyard roofline (bottom 20%) into the sky. The Moon fragments smear along an arc, left → right, into a glowing band over ~2 s; a few tiny streaks fall far away behind the mountains (no explosions, no impacts in the backyard).
- Move: tilt up 0 → 10% following the band.
- SFX: soft shimmer as the ring forms.

### S15 · line 15 · "Earth gets rings, like Saturn." · EXPLANATION BEAT 3 · APPROVED (style gate)
- Keep the approved still exactly: Gus pointing to the toy Saturn on the table, ring tilt matched to the sky ring, telescope at right, card "LIKE SATURN", caption at ~82%.
- **Replace the flat pill cloud** behind the card with a v3 layered cloud or remove it.

### S16 · line 16 · "And Vik's telescope? Gus is using it." · PAYOFF
- 50 mm, waist height. Gus at the telescope, eye to the eyepiece (x 40%); Nik on tiptoe beside him (x 22%), peeking up at the rings with a delighted grin. Vik behind at x 76%, out of focus.
- On "Gus is using it": **rack focus to Vik**: he slumps, tie droops, half-lidded defeated eyes, mouth flat. Vik never smiles. Ding on his face as the focus lands. Hold 0.5 s.
- Rings across the top 30% of the sky. Light: rings give a soft cool top light; string lights warm from the left.

### S17 · line 17 · "So next time you see the Moon, ask…"
- **Identical framing to S1** (same lens, same Nik position), but the Moon starts at normal size (20% wide, x 60%, y 30%) and begins to slide and grow. Rings gone (this is the loop).
- Hard cut to frame 0 on the last syllable. No end card, no fade.

## SFX (CC0, no whooshes)
fist-on-palm pat (S2, soft) · crickets (library, S1–S4) · soft tape-ratchet clicks as beads drop (S4) and a tape snap (S12) · water slosh/lapping rising (S5–S6, new) · metal-ting as the telescope lands (S3) · wet sand crumble (S10, new) · low rock crack, kept 6 dB+ under voice (S12, new) · soft shimmer as the ring forms (S14) · ding (payoff only). Music bed steady, no dips.

## Fact sheet
| Claim | Source |
|---|---|
| Average Earth–Moon distance ≈ 384,400 km, about 30 Earths in a row | NASA Space Place, "How Far Away Is the Moon?"; ESA, "Moon facts: Distance"; HyperPhysics (30.1 Earth diameters) |
| Tidal force: Earth pulls the Moon's near side harder than its far side; inside the Roche limit this beats the Moon's own gravity and tears it apart | Wikipedia, "Roche limit"; Sky at Night, "Roche limit explained" |
| Earth–Moon Roche limit ≈ 18,000 km (fluid-body estimate; 18,470 km in Darling; ~19,900 km cited from NASA) → about 20× closer than today; 18,000 ÷ 12,742 km (Earth's diameter) ≈ 1.4, shown as "1.5 Earths" (centre to centre, same as the 384,400 km figure) | Wikipedia, "Destruction of the Moon"; David Darling, *Encyclopedia of Science*; Sky at Night |
| 20× closer → looks 20× wider (apparent size scales with 1/distance) | Basic geometry |
| A moon broken inside the Roche limit spreads into a ring; Saturn's rings may come from a destroyed moon ("Chrysalis") | Wikipedia, "Roche limit" and "Destruction of the Moon"; SYFY Wire, "What would happen if the Moon really fell" |
| Tides would grow hugely as the Moon approached (shown in Vik-heights, no number claimed) | Universe Today; ARY News, "What If the Moon Fell to Earth?" |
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
