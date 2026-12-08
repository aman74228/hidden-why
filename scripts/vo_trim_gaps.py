#!/usr/bin/env python3
"""Shorten chosen silences in an assembled VO (no re-render, no stretch): remove samples from the middle of each
silence run so it measures `target` s, then shift captions + vo.json block times.
usage: vo_trim_gaps.py <slug> <target_s> <t1> [t2 ...]   (t = any time inside the silence to shorten)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from vo_blocks import decode, silences, SR, ROOT

slug, target, picks = sys.argv[1], float(sys.argv[2]), [float(x) for x in sys.argv[3:]]
mp3 = ROOT / "audio" / f"{slug}.mp3"
a = decode(mp3)
runs = silences(a, min_d=0.12)
cuts = []  # (at, removed)
for p in picks:
    r = next(r for r in runs if r[0] <= p <= r[1])
    dur = r[1] - r[0]
    rem = max(0.0, dur - target)
    if rem > 0: cuts.append(((r[0] + r[1]) / 2 - rem / 2, rem))
keep, pos = [], 0
for at, rem in sorted(cuts):
    i0, i1 = int(at * SR), int((at + rem) * SR)
    keep.append(a[pos:i0]); pos = i1
keep.append(a[pos:])
out = np.concatenate(keep)
def sh(tm):
    return tm - sum(rem for at, rem in cuts if tm >= at + rem / 2)
wav = ROOT / "audio" / f"{slug}.trim.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(wav)], input=out.tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
wav.unlink()
cp = ROOT / "src" / "captions" / f"{slug}.json"
caps = json.loads(cp.read_text())
for w in caps: w["start"], w["end"] = round(sh(w["start"]), 3), round(sh(w["end"]), 3)
cp.write_text(json.dumps(caps, indent=1))
vp = ROOT / "audio" / f"{slug}.vo.json"
vo = json.loads(vp.read_text())
for b in vo["blocks"]: b["start"], b["end"] = round(sh(b["start"]), 3), round(sh(b["end"]), 3)
vo["total_s"] = round(len(out) / SR, 2)
vo["gap_trim"] = {"target_s": target, "cuts": [[round(at, 3), round(rem, 3)] for at, rem in cuts]}
vp.write_text(json.dumps(vo, indent=1))
print("cuts", vo["gap_trim"], "total", vo["total_s"])
