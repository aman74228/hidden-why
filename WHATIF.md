# "What if…" strand: handoff and rules (Dec 6 2026)

Read this with CLAUDE.md and LESSONS.md §12 before any "What if" Short. The "What if" strand restarted on Dec 6 2026 in its own chat and Claude Code session. The ancient-engineering strand (flat geo, Brief #10 copper drill) continues separately on branch `claude/loving-meitner-r6ki6t`; don't touch its files.

## Channel and cast
- Channel: **Vik vs Gus** (renamed from Hidden Why, Nov 29 2026). English, global audience, 9:16 Shorts.
- **Nik** asks the question (small kid, orange kurta, cowlick). **Vik** bets and always loses, never celebrates after the turn (tall, teal jacket, smug). **Gus** never explains, only shows the answer in the world (short, white beard, cream shawl, round glasses).
- Format: Nik's question → Vik's bet with a stake on screen → Gus demonstrates in the world → Vik loses → loop line back to the question.

## Style: flat geo v3, exactly as in the Short #8 v3 rebuild
- **Peg-doll was rejected on Dec 6 2026.** Don't use src/pegdoll.
- **Reference renders (the exact style to match):** `out/flatgeo-v3-08.mp4` / `out/flatgeo-v3-08-full.mp4` (composition `FlatGeoV3Test08`, src/cine/Root.tsx) and `out/flatgeo-v3/motion-test.mp4` (composition `V3MotionTest`). Aman approved this style ("this style which I like").
- **Engine:** src/flatgeo (Rig.tsx, lipsync.ts, style.tsx, GeoBackyard.tsx, geoprops.tsx) + src/cine (Stage, camera, light, grade, acting, motion, cache, props3.tsx, scenes, sets). Limbs with IK, springs (hair, tie, hem), anticipation/overshoot/settle, head turns with 3/4 cues, 6-shape lip sync, multiplane camera with depth of field and rack focus, rim light, cast shadows, god rays, 180° motion blur on fast frames only.
- **Explanation beats = the "mathematical" in-world visuals from v3-08 (mandatory, 2–3 per Short):** e.g. gas balloons showing "1 in 5 = 21%" and the O2 balloon popping; a brass air-pressure gauge with rolling digits 100% → 79%; a mountain with a height ruler and a tower of stacked Viks "2,000 m = × 1,080 Viks"; a giant CRUNCH product-shot insert. Prop kit in src/cine/props3.tsx. Every number is a big card or a dial reading on a real object, compared to something familiar (Vik's height, a bus, a football pitch).
- Sets: reuse the v3 golden-hour backyard (string lights, mountains, picnic table, barbecue). New sets match its density (8+ props, far/mid/near layers).
- Render cost: cache far layers and ground per shot (src/cine/cache.tsx, tools/build_cache.sh); 2x only for close-ups; motion blur only on fast moves.

## Retention rules (all Shorts, from Dec 6 analytics; LESSONS §12)
- Engaged views were 37–59% (target 70%+); viewers leave at 6–15 s.
- 110–135 words, ≤55 s hard cap. Cut the 5–20 s setup first if long.
- Frame 1 = the strange thing already in motion; hook question ≤6 words, on screen from 0 s, same words as the VO. No cast intro, title card, establishing shot or fade-in.
- Bet / first guess by 5 s (stake on screen); the next line is under 10 words; the first attempt is on screen by 8 s.
- Numbers, dates and sizes only on on-screen cards. No pause over 0.5 s; no mid-video music dip.
- Loop: the last line leads back into the hook; the last shot matches shot 1; no end card, no fade-out.
- Upload: title contains the searchable noun; #shorts + 1–2 topic hashtags; one-line description ending "Voice: elevenlabs.io" while on the free plan.

## Voice: ElevenLabs
- API via Claude Code: model **eleven_v4**, with-timestamps endpoint, audio tags written in the brief (e.g. [amazed], [smug], [deadpan]). Settings in `voice.json`: stability 0.5, similarity 0.75, speaker boost on. No time-stretch, never sped up; target 160–175 wpm.
- **Free plan limits:** API can only use built-in voices. Use **Charlie** (`IKne3meq5aSn9XLyUdCD`) for everything, including Nik and Vik (tags set the tone). Library voices (Vik = Edward `zYcjlYFOd3taleS0gkk3`, Nik = Piku `EeQEodFZVtBkjtgK3HBc`) return 402 on the free API; they work on the website, or via API on Starter.
- Free plan = non-commercial use with attribution. Before monetizing, Starter (~$5/mo) and re-render kept VOs.
- The old ElevenLabs account was flagged for "unusual activity" (shared IP). On any 401/403/"unusual activity" error: stop immediately, no retries.
- Script to render: `scripts/vo_blocks.py` (blocks file per Short, assembles with 0.25–0.4 s gaps).

## Status of "What if" Shorts
| # | Title | State |
|---|---|---|
| 05 | India medicine (What if) | scheduled Nov 29 |
| 06 | Ants | scheduled Dec 1 |
| 07 | Ocean no salt | scheduled Dec 3 |
| 08 | No oxygen for 5 s | Flow version, scheduled Dec 5 |
| 09 | What If the Sun Disappeared? | brief written (flat geo, 153 words), on hold. Must be rewritten to the rules above before building |

Analytics so far: only the ancient-engineering Shorts got reach (Iron Pillar 960, Damascus Sword 317); everything else under 50 views. Treat the next What-if Shorts as a fair test under the new rules: if one still gets under 100 views, flag it.

## Working rules with Aman
- Keep answers short; ask before big executions; act as an expert motion designer and push back.
- Topics: 3 options from proven outliers (Shorts with far more views than their channel's subscribers), with vidIQ title scores when credits allow (vidIQ is at 0 until Dec 16; use Firecrawl/YouTube search for view counts meanwhile).
- Briefs go in `briefs/NN-slug.md` (same format as briefs/10: scorecard, voice plan, script table, eleven_v4 tagged text, shot list, SFX CC0 no whooshes, fact sheet with sources, upload pack). Save each brief to the claude.ai Project too.
- Claude Code: build per the shot list, send stills (one per shot) + 10 s opening preview, STOP before the full render.
