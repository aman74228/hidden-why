#!/usr/bin/env python3
"""Render a Short's voiceover as per-speaker blocks (ElevenLabs, with timestamps), then assemble.

Usage:
  python3 scripts/vo_blocks.py <slug> render [block ...]   # calls the API (one call per block)
  python3 scripts/vo_blocks.py <slug> assemble [gap_s]     # no API calls; default gap 0.32 s

Reads:  audio/<slug>/blocks.json  {"model_id", "voice_settings", "blocks": [{"id", "voice", "text"}]}
        voice.json  (engines.elevenlabs.voices: name -> voice_id)
Writes: audio/<slug>/<id>.mp3 + <id>.alignment.json      (render)
        audio/<slug>.mp3, audio/<slug>.vo.json, src/captions/<slug>.json   (assemble)
No time-stretch: blocks are only trimmed to their first/last spoken character and joined with gaps.
Needs ELEVENLABS_API_KEY (any placeholder when the key is injected by the network proxy).
"""
import base64, json, os, subprocess, sys, urllib.request
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voiceover import words_from_alignment  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
PRE, POST = 0.04, 0.10  # keep a little air around each block when trimming


def load(slug):
    d = ROOT / "audio" / slug
    return d, json.loads((d / "blocks.json").read_text()), json.loads((ROOT / "voice.json").read_text())


def render(slug, only):
    d, spec, vcfg = load(slug)
    voices = vcfg["engines"]["elevenlabs"]["voices"]
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("ELEVENLABS_API_KEY is not set")
    for b in spec["blocks"]:
        if only and b["id"] not in only:
            continue
        body = {"text": b["text"], "model_id": spec["model_id"], "voice_settings": spec["voice_settings"]}
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voices[b['voice']]}/with-timestamps?output_format=mp3_44100_128"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                res = json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f"{b['id']}: HTTP {e.code} {e.read()[:300]!r} — stopped, no further calls")
        (d / f"{b['id']}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        (d / f"{b['id']}.alignment.json").write_text(json.dumps(res["alignment"]))
        w = words_from_alignment(res["alignment"])
        print(f"{b['id']} ({b['voice']}): {len(w)} words, {w[0]['start']:.2f}–{w[-1]['end']:.2f} s")


def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def assemble(slug, gap):
    d, spec, _ = load(slug)
    out, words, blocks, t = [], [], [], 0.0
    for i, b in enumerate(spec["blocks"]):
        a = decode(d / f"{b['id']}.mp3")
        w = words_from_alignment(json.loads((d / f"{b['id']}.alignment.json").read_text()))
        s0 = max(0.0, w[0]["start"] - PRE)
        s1 = min(len(a) / SR, w[-1]["end"] + POST)
        seg = a[int(s0 * SR):int(s1 * SR)].copy()
        f = int(0.008 * SR)  # 8 ms fades so trims never click
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        if i:  # gap measured word-end to word-start
            sil = gap - POST - PRE
            out.append(np.zeros(int(max(0.0, sil) * SR), np.float32))
            t += max(0.0, sil)
        off = t - s0
        for x in w:
            words.append({"word": x["word"], "start": round(x["start"] + off, 3), "end": round(x["end"] + off, 3), "block": b["id"]})
        blocks.append({"id": b["id"], "voice": b["voice"], "start": round(t, 3), "end": round(t + len(seg) / SR, 3)})
        out.append(seg)
        t += len(seg) / SR
    audio = np.concatenate(out)
    wav = d / "assembled.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(wav)],
                   input=audio.tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k",
                    str(ROOT / "audio" / f"{slug}.mp3")], check=True)
    wav.unlink()
    caps = [{k: x[k] for k in ("word", "start", "end")} for x in words]
    (ROOT / "src" / "captions" / f"{slug}.json").write_text(json.dumps(caps, indent=1))
    pauses = [(round(b2["start"] - a2["end"], 3), a2["word"], b2["word"], round(a2["end"], 2)) for a2, b2 in zip(words, words[1:])]
    total = len(audio) / SR
    rep = {"engine": "elevenlabs", "model_id": spec["model_id"], "gap_s": gap, "total_s": round(total, 2),
           "words": len(words), "wpm": round(len(words) / (words[-1]["end"] - words[0]["start"]) * 60, 1),
           "longest_pause": max(pauses), "pauses_over_0_4": [p for p in pauses if p[0] > 0.4], "blocks": blocks}
    (ROOT / "audio" / f"{slug}.vo.json").write_text(json.dumps(rep, indent=1))
    print(json.dumps({k: v for k, v in rep.items() if k != "blocks"}, indent=1))
    for b in blocks:
        print(f"  {b['id']:8s} {b['start']:6.2f}–{b['end']:6.2f}  {b['voice']}")


if __name__ == "__main__":
    slug, cmd = sys.argv[1], sys.argv[2]
    if cmd == "render":
        render(slug, set(sys.argv[3:]))
    else:
        assemble(slug, float(sys.argv[3]) if len(sys.argv) > 3 else 0.32)
