# Short #14 "He shot his own armour" (storyteller version): full render QA

Render: `out/14-samurai-armour.mp4`, 1080x1920, 30 fps, 74.5 s, H.264 + AAC. Integrated −14.1 LUFS, peak −1.5 dBFS.
Narration unchanged (take B + holds, Charlie / eleven_v4, no new takes, no stretch).

## Rig QA (`npx tsx scripts/qa/rig14s.tsx all`)
| scene | max elbow jump / frame (≤25 %) | planted-foot drift (≤2 px) | hand reach (≤1.08) |
|---|---|---|---|
| s1 | 7.8 % | 0.45 px | 0.94 |
| s2 | 22.1 % | 0.50 px | 0.94 |
| duel | 76.0 % at f676 = the hard cut into S6b (ignored as asked); 25.6 % at f683, a fast sword swing | 0.49 px | 1.00 |
| s4 | 23.5 % | 0.49 px | 1.05 |
| s5 | 39.8 % smith5 R f1148–1171 = the fast hammer strike (allowed); everything else ≤25 % | 0.48 px | 1.05 |
| s6 + s7 | 23.6 % | 0.48 px | 1.05 |
| store | 7.4 % | 0.48 px | 1.00 |
| s8 | 23.9 % | 0.50 px | 1.00 |

All flags from the list are fixed. One exception is the hammer strike, which you allowed. vik2, vik5, c5-v2, vik6, nik-pf, nik7 and vik7 are all under 25 %. The drift is ≤0.5 px everywhere, including merchant, vik6s, s8-0, gus2 and vik1. The reach is ≤1.05 everywhere, including h-v2, nik5, nik7 and merchant.

## Framing QA (`npx tsx scripts/qa/framing14.tsx 1`)
PASS: framing clean (card 0.12, feet 0.7, caption 0.78). s6 no longer too small.

## Sound (`scripts/mix.py`, plan `src/audio/14-samurai-armour.json`)
| stem | result |
|---|---|
| voice | −14.0 LUFS, −1.3 dBTP |
| music | −32.0 LUFS integrated (−34.4 between lines), peak −21.3 dBFS. "Minstrel Dance" by RandomMind, CC0 (the #14 track, three copies crossfaded to 76 s) |
| sfx | 0 windows within 6 dB of the voice; peak −7.4 dBFS. Original Earshot sounds, no whooshes |
| each shot | crack → steel clang (+50 ms) → cords creaking (+220 ms): frame 0, Vik's shot 50.96 s, the three scene 8 shots |
| mix | −14.0 LUFS, −0.9 dBTP; momentary p5 −25.7 LUFS (the narration is almost unbroken, so the quietest 5 % is still speech) |

## Contact sheets
- `full2fps.png`: the whole film at 2 fps.
- `s2-6fps.png`, `s5-6fps.png`, `s7-6fps.png` and `s8-6fps.png`: those scenes at 6 fps.
