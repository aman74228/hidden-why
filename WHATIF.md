# "What if…" strand: handoff and rules (Dec 6 2026, updated Dec 7)

**Dec 22 2026: `claude/DIRECTOR.md` (repo: `.claude/skills/vvg-director/SKILL.md`) is now the standard for story, hooks, word count, acting, hands and camera. Where this file disagrees, DIRECTOR.md wins.** **Format since Dec 22 (evening): one narrator tells one tale, characters never speak, Vik / Gus / Nik are named in every story, 200-235 words, 75-95 s.** Style, voice, audio and workflow rules below still apply.

Read this with CLAUDE.md and LESSONS.md §12 before any "What if" Short. The "What if" strand restarted on Dec 6 2026 in its own chat and Claude Code session. The ancient-engineering strand (flat geo, Brief #10 copper drill) continues separately on branch `claude/loving-meitner-r6ki6t`; don't touch its files.

## Channel and cast
- Channel: **Vik vs Gus** (renamed from Hidden Why, Nov 29 2026). English, global audience, 9:16 Shorts.
- **Nik** asks the question (small kid, orange kurta, cowlick). **Vik** bets and always loses, never celebrates after the turn (tall, teal suit, red tie, smug). **Gus** never explains, only shows the answer in the world (short, round, white beard, round glasses; **cream shawl with saffron border over a brown robe, tan sleeves**, per CHARACTERS.md and sheet.png; never the brown apron).
- Old format (until #13): Nik's question → Vik's bet → Gus demonstrates → Vik loses → loop. **New format: see DIRECTOR.md Part 1.**

## Style: flat geo v3, exactly as in the Short #8 v3 rebuild
- **Peg-doll was rejected on Dec 6 2026.** Don't use src/pegdoll.
- **Reference renders (the exact style to match):** `out/flatgeo-v3-08.mp4` / `out/flatgeo-v3-08-full.mp4` (composition `FlatGeoV3Test08`, src/cine/Root.tsx) and `out/flatgeo-v3/motion-test.mp4` (composition `V3MotionTest`). Aman approved this style.
- **Engine:** src/flatgeo (Rig.tsx, lipsync.ts, style.tsx, GeoBackyard.tsx, geoprops.tsx) + src/cine (Stage, camera, light, grade, acting, motion, cache, props3.tsx, scenes, sets). Limbs with IK, springs (hair, tie, hem), anticipation/overshoot/settle, head turns with 3/4 cues, 6-shape lip sync, multiplane camera with depth of field and rack focus, rim light, cast shadows, god rays, 180° motion blur on fast frames only.
- **Explanation beats (mandatory, 2–3 per Short):** every number becomes a real object with the math on screen, compared to something familiar (Vik's height, a bus, Earths in a row). v3-08 examples: balloons "1 in 5 = 21%" with the O2 balloon popping; brass gauge rolling 100% → 79%; mountain ruler with stacked Viks "2,000 m = × 1,080 Viks". Never diagrams. Every analogy prop needs a visible anchor (e.g. "NEAR" needs the Earth globe in frame so "near" means near Earth).
- Sets: reuse the v3 backyard (string lights, mountains, picnic table, barbecue). New sets match its density (8+ props, far/mid/near layers).
- Render cost: cache far layers and ground per shot (src/cine/cache.tsx, tools/build_cache.sh); 2× only for close-ups; motion blur only on fast moves.
- Shared engine changes (Rig.tsx, style.tsx, props3.tsx) can change the other strand's renders. Make them opt-in (a prop/flag, default = current approved look) and list them in the commit message.

## Brief standard: director's spec (since Dec 7 2026, to cut revision rounds)
Every brief gives Claude Code nothing to guess. Each shot has a spec block with:
1. **Time / lines** (from the VO timestamps; cut on sentence boundaries).
2. **Lens + camera height + angle** (e.g. 35 mm, knee height, low).
3. **Layout in % of frame** (x from left, y from top, size as % of frame width): every character, key prop and card.
4. **Light:** key (colour, side), rim (colour, which edges), background (bokeh, god rays). Night shots: never crushed; mid and far layers must stay readable.
5. **Acting:** pose, hands, expression, eye line, the action on which word, anticipation/overshoot/settle beats.
6. **Camera move:** follow / reveal / punch / travel / impact from DIRECTOR.md, with its reason, hold → move → hold times and values. Slow push-ins: once per Short at most.
7. **Cards and caption:** exact text, position, timing; caption height (62–86%, off faces).
8. **SFX on the frame** where it lands.
9. **Must not contain:** anything that would break the shot.
10. **Style anchor:** the v3-08 shot to match for lighting/depth.

### Known pitfalls (check every still against this list)
- Captions on faces → auto-nudge within 62–86% height.
- Night grades crushed to murk → every shot keeps mid/far contrast; every close-up has a rim light and bokeh.
- Floating props → every prop is held or rests on a surface with a contact shadow.
- Custom hand shapes (blades, mittens) → only the rig v2 hands (`rig="v2"`).
- Clothing that doesn't follow the IK limbs (sleeves as separate tubes = "four arms") → sleeves are part of the arm segments.
- Placeholder shapes (flat pill clouds, grey bars) → real v3 layered clouds or nothing.
- Stray limb fragments at frame edges → crop on joints or keep the limb whole.
- Frame-1 motion too subtle for a phone → the strange object moves ≥6% of frame height or scales ≥15% in the first 2 s.
- Counts on screen must match the card exactly (30 beads = 30 beads).
- Wrong outfits → check every character against sheet.png (Gus: cream shawl, not apron).
- "…" in VO lines makes Charlie drag → use commas, keep "…" only where the brief marks a timed pause.
- Explanation objects too small to read on a phone → the counted object (beads, Viks, balloons) is ≥4% of frame width each, and the whole prop sits in the middle 80% of the frame.
- Props that read as something else (sand ball looking like a cookie) → colour and texture must say the material (sand = pale tan, grainy, damp patches).
- Disembodied limbs entering from the edge → show the rig hand with contact, or don't show the limb.
- Shirt cuffs drawn as big white blocks look like held sticks → cuffs ≤ hand width.
- Empty sky shots (over ~40% of frame with nothing in it) → the subject (fragments, ring) fills the void.
- Loop shot expression must match S1 frame 0 exactly (pose, eyes, mouth), not just the framing.
- Payoff needs its 0.5 s hold → leave a 0.4–0.5 s gap after the payoff line in the VO (gaps ≤0.5 s are allowed).
- Partial faces at frame edges read as creepy → full head, clean over-the-shoulder, or nothing.

### Self-QA before every stop (plus DIRECTOR.md Part 4)
Before sending any stills, previews or renders, Claude Code checks each frame against its shot's spec block and the pitfalls list, fixes every fail, and sends a pass/fail table (shot × check) with the stills. Aman only sees work that already passes.

## Retention rules (all Shorts, from Dec 6 analytics; LESSONS §12)
- Engaged views were 37–59% (target 70%+); viewers leave at 6–15 s.
- **Word budget 200–235 words, 75–95 s** (storyteller format, since Dec 22). Charlie on eleven_v4 reads ~143–150 wpm.
- Frame 1 = the strange thing already in motion; a short hook card on screen from 0 s. No cast intro, title card, establishing shot or fade-in.
- The strange act is on screen from frame 0 and its result stays hidden until the test scene.
- Numbers, dates and sizes only on on-screen cards. No pause over 0.5 s; no mid-video music dip.
- Loop: the last line leads back into the hook; the last shot matches shot 1; no end card, no fade-out.
- Upload: title contains the searchable noun; #shorts + 1–2 topic hashtags; one-line description ending "Voice: elevenlabs.io" while on the free plan.

## Voice: ElevenLabs
- API via Claude Code: model **eleven_v4**, with-timestamps endpoint, audio tags written in the brief (e.g. [amazed], [smug], [deadpan]). Settings in `voice.json`: stability 0.5, similarity 0.75, speaker boost on. No time-stretch, never sped up.
- **Free plan limits:** API can only use built-in voices. Use **Charlie** (`IKne3meq5aSn9XLyUdCD`) for everything, including Nik and Vik (tags set the tone). Library voices (Vik = Edward `zYcjlYFOd3taleS0gkk3`, Nik = Piku `EeQEodFZVtBkjtgK3HBc`) return 402 on the free API; they work on the website, or via API on Starter.
- Free plan = non-commercial use with attribution. Before monetizing, Starter (~$5/mo) and re-render kept VOs.
- On any 401/402/403/"unusual activity" error: stop immediately, no retries.
- Takes vary ±0.5 s per re-render; don't chase length with repeated re-takes. Keep earlier takes and assemble the best blocks.
- Storyteller format: send the whole script as ONE request so the voice flows. `scripts/vo_blocks.py` is only for old multi-voice Shorts.

## Audio (since Dec 9 2026)
- **Own music per Short**, matched to its mood (playful, suspense, wonder…), never reused back to back. Source: Openverse. **CC0 or CC BY** allowed for music (no NC, no ND, no SA); CC BY needs a credit line in the description and an entry in public/sfx/credits.json.
- Music stays mild (updated Dec 9 after #12 sounded too loud; Dec 21: #12 and #13 both needed about −32 to pass): **start at −29 LUFS integrated and lower it until the quietest 5% of the mix (momentary) is ≤ −28 LUFS; expect about −32**, −31 LUFS under speech, never louder than −27 LUFS between lines (2 dB duck swing, no pumping). Always carve the voice band: −4 dB bell at ~2.5 kHz (1–4 kHz) on the music, high-pass at 100 Hz. Tracks with a lead melody instrument need the carve most. No mid-video dips. Check on a phone speaker, not only by numbers.
- **SFX are original**, made with Earshot (github.com/Leonxlnx/earshot; MCP + Claude Code plugin; listen/measure every cue). Library CC0 sounds only as a fallback. Still no whooshes.
- Each brief has an audio plan: 3 music picks with links and audition rules, plus an SFX spot sheet (shot, anchor word/frame, cue, level). Claude Code places cues from the VO timestamps.
- Run Claude Code **locally** for audio sourcing (Freesound and Jamendo block the cloud machine).

## Status of "What if" Shorts
| # | Title | State |
|---|---|---|
| 05 | India medicine (What if) | scheduled Nov 29 |
| 06 | Ants | scheduled Dec 1 |
| 07 | Ocean no salt | scheduled Dec 3 |
| 08 | No oxygen for 5 s | Flow version, scheduled Dec 5 |
| 09 | What If the Sun Disappeared? | brief written (153 words), on hold; rewrite to the rules above before building |
| 11 | What If the Moon Fell? | published; 13 views, 56% viewed (Dec 22) |
| 12 | Did Aliens Build the Pyramids? | published; 1,355 views, 60% viewed (Dec 22) |
| 13 | 100 Men vs 1 Gorilla? | published Dec 21; 1,319 views, no retention data yet (Dec 22) |

Analytics so far: only the ancient-engineering Shorts got reach (Iron Pillar 960, Damascus Sword 317); everything else under 50 views. Treat the next What-if Shorts as a fair test under the new rules: if one still gets under 100 views, flag it.

## Working rules with Aman
- Keep answers short; ask before big executions; act as an expert motion designer and push back.
- **Minimise revision rounds:** briefs and prompts are director's specs (above); one paste-ready message per round, covering every fix at once.
- Topics: 3 options from proven outliers (Shorts with far more views than their channel's subscribers), with vidIQ title scores when credits allow (vidIQ is at 0 until Dec 16; use Firecrawl/YouTube search for view counts meanwhile).
- Briefs go in `briefs/NN-slug.md` (scorecard, voice plan, script table, eleven_v4 tagged text, director's-spec shot list, SFX CC0 no whooshes, fact sheet with sources, upload pack). Save each brief to the claude.ai Project too.
- Claude Code: build per the shot list, self-QA, send stills (one per shot) + 10 s opening preview, STOP before the full render.
