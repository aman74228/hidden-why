#!/usr/bin/env python3
"""Motion QA: per-frame mean absolute difference curve + spike detection.
Usage: qa_motion.py <video> <out.png> [--cuts f1,f2,...] [--scripted f1,f2,...] [--title TEXT]
A spike > 3x the shot's median diff that is not a cut (or a scripted pop ±1 frame) = FAIL."""
import argparse, subprocess, json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--cuts', default=''); ap.add_argument('--scripted', default=''); ap.add_argument('--title', default='')
ap.add_argument('--mask', default='', help='y-bands to ignore, as fractions: 0.62-0.86,...  (caption band)')
a = ap.parse_args()
W, H = 270, 480
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
keep = np.ones(H, bool)
for band in [b for b in a.mask.split(',') if b]:
    y0, y1 = (float(v) for v in band.split('-'))
    keep[int(y0 * H):int(y1 * H)] = False
diff = np.concatenate([[0], np.abs(np.diff(fr[:, keep, :], axis=0)).mean(axis=(1, 2))])
cuts = sorted(int(x) for x in a.cuts.split(',') if x)
scripted = {int(x) for x in a.scripted.split(',') if x}
bounds = [0] + cuts + [len(diff)]
fails = []
for s, e in zip(bounds[:-1], bounds[1:]):
    seg = diff[s + 1:e]
    if len(seg) < 3:
        continue
    med = float(np.median(seg))
    for i in range(s + 1, e):
        if diff[i] > 3 * max(med, 0.15) and i not in cuts and not any(abs(i - p) <= 1 for p in scripted):
            fails.append({'frame': i, 'diff': round(float(diff[i]), 3), 'shot_median': round(med, 3)})
fig, ax = plt.subplots(figsize=(12, 3.6), dpi=110)
ax.plot(diff, color='#272463', lw=1.4)
for c in cuts:
    ax.axvline(c, color='#F2A33A', lw=1, ls='--')
for p in scripted:
    ax.axvline(p, color='#1F938F', lw=1, ls=':')
for f in fails:
    ax.plot(f['frame'], f['diff'], 'o', color='#E5533D')
ax.set_xlabel('frame'); ax.set_ylabel('mean |Δ| (0–255)')
ax.set_title(a.title or f'frame-to-frame difference — {len(fails)} unscripted spikes')
ax.grid(alpha=0.25)
fig.tight_layout(); fig.savefig(a.out)
print(json.dumps({'frames': len(diff), 'fails': fails, 'median_all': round(float(np.median(diff[1:])), 3), 'max': round(float(diff.max()), 3)}))
