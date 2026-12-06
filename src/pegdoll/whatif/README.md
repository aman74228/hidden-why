# What-if template (peg-doll)

A Short = 4 files. Nothing else is per-Short.

| File | What |
|---|---|
| `audio/<slug>/blocks.json` | eleven_v4 blocks, Charlie for all (`voice`: Nik / Vik / Narrator / Gus) |
| `src/shots/<slug>.json` | shot list, `kind: "pegdoll"` (format: `types.ts` → `WhatIfList`) |
| `src/pegdoll/shorts/<slug>.tsx` | `scene(ctx)` → dolls + props per shot |
| `src/pegdoll/shorts/index.ts` | one line: slug → scene |

## Pipeline
```bash
ELEVENLABS_API_KEY=placeholder python3 scripts/vo_blocks.py <slug> render   # stop on any 401/402/403
python3 scripts/vo_blocks.py <slug> assemble 0.3   # audio/<slug>.mp3 + captions (with voice per word)
python3 scripts/whatif_check.py <slug>             # build checks 1–9 + report; exit 1 = STOP
python3 scripts/qa/sheet.py <slug>                 # contact sheet, zero flags
bash scripts/preview.sh <slug> 10                  # 10 s opening with the mix
bash scripts/render.sh <slug>                      # only after Aman's OK
```

## What the shell does for you (`WhatIfShort.tsx`)
- Hook card (`hook.card`) settled on frame 0, off when the hook line ends. `hook.text` must equal the VO's first words, ≤6.
- Bet card (`bet.stake`) pops on `bet.at`; `bet.lostAt` stamps LOST on it at the payoff.
- Number cards (`cards[]`) pop on their word cue, hard off at `until`.
- Cues: seconds, a VO word (`"bet"`, `"bet#2"`, `"breath.end"`, `"bet+0.1"`), or a shot (`"S4"`, `"S4.end"`, `"end"`).
- Camera keys `[k 0..1, x, y, zoom]` per shot, so re-timing never needs new keys; slow drift keeps it gliding.
- Lip flap from the VO automatically (per word `voice`); set `mouth` on a doll to override.
- Captions at 70%, nudged within 62–86% only to clear a face.
- `loop: true`: the last shot ends exactly on shot 1's opening framing; `payoffHold` 0.5 s, then hard cut. No end card, no fades.
