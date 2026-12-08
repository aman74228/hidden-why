# Short #12 · Did Aliens Build the Pyramids? · self-QA (pre-render)

**Numbers:** bet card on "Obviously" at 2.48 s · first attempt visible (Vik shoves the block, S4a) at 7.72 s · 115 words · 150 wpm (no stretch) · longest pause 0.45 s at 36.2 s (≤0.36 s before 15 s) · total 46.37 s.
**Mix (`12-pyramid-aliens.mix.levels.json`):** voice −14.0 LUFS · music −25.4 LUFS (steady, floor OK, peak −14.8 dBTP) · SFX windows within 6 dB of the voice: 0 · mix true peak −0.9 dBTP.
**scripts/qa/sheet.py:** 93 frames, **0 flags** (S4 had 41–43% low detail; fixed with foreground props).
**VO:** the three gaps before line 4 were trimmed to 0.25 s by reassembling the file (no API calls), so line 4 now starts at 7.92 s.

| Shot | Spec check | Result |
|---|---|---|
| S1 | strange object moving from frame 0, hook card from 0 s, 28 mm low, pyramid centre-right with an unfinished top, block settles by 1.5 s, Nik's head 62–80%, proper mouth shapes, dense near layer + foreground grains | ✅ |
| S2a/b | bet card on "Obviously" (2.48 s), taps the cap, flicks at the pyramid, each part under 3 s | ✅ |
| S3 | cap slapped onto the block at "it" (metal-ting) | ✅ |
| S4a/b | shove before 8 s (7.72), scale block = 2 cars, card "1 BLOCK ≈ 2.5 t ≈ 2 SMALL CARS" | ✅ |
| S5 | counter rolls to 2,300,000 BLOCKS over a growing stack | ✅ |
| S6 | Vik: "Tractor beams!", saucer beam behind | ✅ |
| S7 | Gus levers the block onto the wooden sledge (thump) | ✅ (Gus sits at about 35%, not 45%, so he can reach the levers) |
| S8 | camera-facing count angle, sledge + block at x 50% / y 50–58% (~20% wide), thick taut ropes converging, 40 Viks leaning about 22°, knees bent, sand kicks, lit dry ridge, creep +2% | ✅ 4 ropes × 10 = 40 |
| S9 | Gus pours water in front of the runners | ✅ |
| S10 | same framing, dark wet sheen, 20 vanish in 5 pops → 2 ropes × 10 = **20**, upright, glide +6% | ✅ |
| S11 | Djehutihotep wall: the water-pourer painted at the sledge front, plaque | ✅ |
| S12 | Vik: "Then aliens taught them!", hands up | ✅ |
| S13 | Merer's logbook unrolls; card ~4,500 years old · found 2013 | ✅ |
| S14 | clay oil lamp in Gus's raised hand, light pool on the graffiti, Khufu cartouche (circle, quail, viper, quail) + tally, +25%, no stick | ✅ |
| S15 | Gus pours with the UFO cap in front of the sledge, 20-Vik team behind, real Vik at ~76%, bare-headed with flattened hair, hands in pockets, rack focus on "wet" + ding, 0.45 s hold | ✅ |
| S16 | S1 framing, unfinished top, saucer arriving; last frame → S1 frame 0 | ✅ |

Global: pyramid in 3/4 view with two faces (#E6CFA0 / #9C7E6A + teal), casing on the top third from S8, the other two pyramids smaller and hazier · captions at 74–82%, off faces · no whooshes · no mid-video music dip · no end card or fade.
Notes: 150 wpm is under the 160–175 target, but the VO is never sped up (house rule). No shot runs over 3 s before 15 s.
