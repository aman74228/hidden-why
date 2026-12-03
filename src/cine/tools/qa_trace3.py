#!/usr/bin/env python3
"""Position QA over the whole piece. For each character, the frame-to-frame move of its root (feet) and
head measured under the same camera (pure character motion); roots moving > 6 px in one frame are
flagged unless scripted. The camera is checked by its acceleration (px/frame^2): a pop shows as a spike.
Usage: qa_trace3.py <trace.json> <out.png> --scripted f1,f2 [--whip a-b]"""
import argparse, json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
ap = argparse.ArgumentParser(); ap.add_argument('trace'); ap.add_argument('out'); ap.add_argument('--scripted', default=''); ap.add_argument('--whip', default='')
a = ap.parse_args()
tr = json.load(open(a.trace)); scripted = {int(x) for x in a.scripted.split(',') if x}
whip = tuple(int(x) for x in a.whip.split('-')) if a.whip else None
fig, axes = plt.subplots(3, 1, figsize=(13, 7.5), dpi=110, sharex=True)
report = {}
for ax, who, col in ((axes[0], 'nik', '#F5992E'), (axes[1], 'vik', '#1F938F')):
    rows = tr[who]
    fr = [r['frame'] for r in rows]; ro = [r['root'] for r in rows]; he = [r['head'] for r in rows]
    fails = [{'frame': r['frame'], 'shot': r['shot'], 'px': round(r['root'], 2)} for r in rows if r['root'] > 6 and r['frame'] not in scripted]
    ax.plot(fr, ro, '.', ms=3, color=col, label=f'{who} root (px/frame)')
    ax.plot(fr, he, '.', ms=2, color='#272463', alpha=0.45, label=f'{who} head (px/frame)')
    ax.axhline(6, color='#E5533D', ls='--', lw=1); ax.legend(loc='upper right'); ax.grid(alpha=0.25)
    report[who] = {'root_fails': fails, 'root_max': round(max(ro or [0]), 2), 'head_max': round(max(he or [0]), 2)}
cam = tr['cam']
cf = [c['frame'] for c in cam]; ca = [c['acc'] for c in cam]
ax = axes[2]; ax.plot(cf, ca, '.', ms=3, color='#E5533D', label='camera acceleration (px/frame²)'); ax.grid(alpha=0.25); ax.legend(loc='upper right')
if whip: ax.axvspan(whip[0], whip[1], color='#F2A33A', alpha=0.15)
ax.set_yscale('symlog', linthresh=1)
spikes = [c for c in cam if c['acc'] > 2.0 and not (whip and whip[0] <= c['frame'] <= whip[1])]
report['camera'] = {'acc_max_outside_whip': round(max([c['acc'] for c in cam if not (whip and whip[0] <= c['frame'] <= whip[1])] or [0]), 3), 'spikes_gt_2px': [c['frame'] for c in spikes]}
axes[2].set_xlabel('frame')
axes[0].set_title('character motion per frame (same camera) and camera acceleration — red line = 6 px root limit')
fig.tight_layout(); fig.savefig(a.out)
print(json.dumps(report))
