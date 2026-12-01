#!/usr/bin/env python3
"""Align the first 15 s of out/08-no-oxygen.mp4 to brief lines 1-5 using scripts/align.py's
whisper aligner + its pause-onset fix. Writes src/pegdoll/words08.json (never touches src/captions)."""
import json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts"))
import align  # noqa

LINES = [
    "What if the world lost oxygen for five seconds?",
    "Easy! I'll just hold my breath!",
    "Vik bets his whole barbecue on it.",
    "Oxygen is about a fifth of the air. So when it vanishes, the air pressure suddenly drops, like jumping two kilometres up a mountain in a blink.",
    "Every ear on the planet goes pop.",
]
wav = ROOT / "public" / "pegdoll" / "audio08.wav"
words, line_of = [], []
for i, l in enumerate(LINES):
    for w in l.split():
        words.append(w); line_of.append(i + 1)
try:
    res = align.with_whisper(wav, words); how = "faster-whisper"
except Exception as e:
    print("whisper failed:", e); res = align.with_silence(wav, words); how = "silencedetect"
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "silencedetect=noise=-38dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]))
for i, w in enumerate(res):
    if sil:
        s0, s1 = min(sil, key=lambda q: abs(q[1] - w["start"]))
        after = i > 0 and re.search(r"[.,?!;:\"…]$", res[i - 1]["word"])
        if w["start"] < s1 and ((s0 - 0.02 <= w["start"]) or (after and s0 - 0.35 <= w["start"])):
            w["start"] = round(s1, 3)
            if i and res[i - 1]["end"] > s0:
                res[i - 1]["end"] = round(max(res[i - 1]["start"] + 0.05, s0), 3)
    w["end"] = round(max(w["end"], w["start"] + 0.05), 3)
    w["line"] = line_of[i]
(ROOT / "src" / "pegdoll" / "words08.json").write_text(json.dumps(res, indent=1))
print(how, len(res))
for w in res: print(w["line"], w["word"], w["start"], w["end"])
