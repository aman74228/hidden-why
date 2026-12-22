#!/usr/bin/env python3
"""Storyteller VO (one take): set every measured silence between words to at most `cap` s, and hold chosen
beats at an exact length (silence inserted or cut in the middle; never stretched). Shifts word times to match.
usage: vo_story_gaps.py <take.mp3> <take.words.json> <slug> <cap> [word=secs ...]   e.g. fired=0.45 dent=0.35
writes audio/<slug>.mp3, src/captions/<slug>.json, audio/<slug>.gaps.json"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from vo_blocks import decode, silences, SR, ROOT

mp3, wj, slug, cap = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
holds = {k.lower(): float(v) for k, v in (x.rsplit('=', 1) for x in sys.argv[5:])}
a, words = decode(mp3), json.load(open(wj))
runs = silences(a, thr_db=-40, min_d=0.08)
runs = [tuple(r) for r in runs]
norm = lambda s: re.sub(r"[^a-z']", '', s.lower())
edits = []  # (at, delta) delta<0 = samples removed at `at`, >0 = silence inserted
report = []
# holds name a word with its punctuation ("fired." "dent."): only that exact token, first match
held = {}
for k, v in holds.items():
    base, nth = (k.split('#') + ['1'])[:2]  # "him.#2" = the second "him."
    js = [j for j, w in enumerate(words[:-1]) if w['word'].lower() == base]
    j = js[int(nth) - 1] if len(js) >= int(nth) else None
    if j is None: sys.exit(f'hold word {k!r} not found')
    held[j] = v
done = set()
for j, v in held.items():
    w0, w1 = words[j], words[j + 1]
    run = next((r for r in runs if r[0] < w1['start'] + 0.1 and r[1] > w0['end'] - 0.1), None)
    dur = (run[1] - run[0]) if run else 0.0
    mid = (run[0] + run[1]) / 2 if run else (w0['end'] + w1['start']) / 2
    edits.append((mid, v - dur)); report.append({'after': w0['word'], 'was': round(dur, 3), 'now': v})
    if run: done.add(run)
for r in runs:  # every other measured silence: at most `cap`
    if r in done or r[0] < 0.05 or r[1] > len(a) / SR - 0.05: continue
    d = r[1] - r[0]
    if d > cap:
        edits.append(((r[0] + r[1]) / 2, cap - d)); report.append({'at': round(r[0], 2), 'was': round(d, 3), 'now': cap})
edits.sort()
out, pos = [], 0
for at, d in edits:
    i = int(at * SR)
    if d < 0:
        h = int(-d * SR / 2); out.append(a[pos:i - h]); pos = i + h
    else:
        out.append(a[pos:i]); out.append(np.zeros(int(d * SR), np.float32)); pos = i
out.append(a[pos:]); y = np.concatenate(out)
sh = lambda t: t + sum(d for at, d in edits if t > at)
for w in words: w['start'], w['end'] = round(sh(w['start']), 3), round(sh(w['end']), 3); w['voice'] = 'Narrator'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', str(ROOT / 'audio' / f'{slug}.mp3')], input=y.tobytes(), check=True)
json.dump(words, open(ROOT / 'src' / 'captions' / f'{slug}.json', 'w'), indent=1)
json.dump({'source': mp3, 'cap': cap, 'holds': holds, 'edits': report, 'length': round(len(y) / SR, 3)}, open(ROOT / 'audio' / f'{slug}.gaps.json', 'w'), indent=1)
print('length', round(len(y) / SR, 2), 'edits', len(report))
