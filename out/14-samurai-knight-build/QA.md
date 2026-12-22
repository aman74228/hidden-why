# Short #14 Samurai vs Knight: build-stage QA (before full render)

## CLAUDE.md build checks
| # | Check | Result |
|---|---|---|
| 1 | Frame 0 = object in motion | PASS: katana on breastplate, spark, mid-swing |
| 2 | Hook on screen from 0 s, ≤6 words | PASS: "SAMURAI vs KNIGHT" (3 words), 0–2.67 s |
| 3 | Bet + stake on screen by 5 s | PASS: "Samurai." 2.77 s; card "THE BET / VIK'S HAIR" from 4.85 s |
| 4 | Line after bet <10 words; first attempt by 8 s | PASS: "I'm betting my hair!" (4 words); S3 attempt visible 6.07 s |
| 5 | Numbers as on-screen cards | PASS: "NANBAN ARMOUR / JAPAN, c. 1600" |
| 6 | eleven_v4, no stretch, 110–135 words, ≤55 s | NOTE: 84 words (brief script, under the 110 floor); 37.8 s VO, 38.0 s total |
| 7 | No pause >0.5 s; 0.25–0.4 s in first 15 s; no music dip | PASS: longest 0.43 s (29.0 s); no dip |
| 8 | No shot >3 s in first 15 s | PASS: longest S5 3.00 s |
| 9 | Loop: last shot = shot 1 framing, swing lands on frame 0 | PASS (S14 uses S1 camera/set) |

## Report
- Bet lands: 2.77 s · first attempt visible: 6.07 s · words: 84 · VO 133.6 wpm · longest pause 0.43 s · total 38.0 s
- `scripts/qa/sheet.py 14-samurai-knight`: 76 frames, **0 flags**
- Rig QA (all keyed shots): elbow jump ≤22.5 %, planted-foot drift ≤0.46 px, reach ≤1.00: all PASS

## Mix (`mix.levels.json`)
- Voice −14.0 LUFS (−1.4 dBTP); music −32.0 LUFS (−21.3 dBTP), −31.2 between lines, duck 2 dB
- Quietest 5 % momentary −28.9 LUFS (≤ −28 PASS); SFX windows within 6 dB of voice: 0; bed −34 LUFS
- Music: "Medieval: Minstrel Dance" by RandomMind, CC0 (opengameart). A rejected (preview only 15.8 s, +0.5 dBFS peak, LRA 9 LU). C not needed.
- SFX: 23 original Earshot sounds (credits.json); no whooshes; clangs ≤ −22 LUFS momentary, rolled off at 7 kHz

## Deviations
- Script is 84 words (brief's script), under CLAUDE.md's 110 floor; brief targets 32–37 s, Short is 38.0 s (under 40 s cap).
- S7 (3.37 s) and S10 (4.2 s) are long, but after 15 s.
- Gus's sword is one-handed (S3), as at the gate.
