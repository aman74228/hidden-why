#!/usr/bin/env python3
"""Root/head trajectory QA: flags frame-to-frame jumps > 6 px that are not scripted.
Usage: qa_trace.py <trace.json> <out.png> [--scripted f1,f2] [--cuts f1,f2]"""
import argparse, json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
ap = argparse.ArgumentParser(); ap.add_argument('trace'); ap.add_argument('out')
ap.add_argument('--scripted', default=''); ap.add_argument('--cuts', default='')
a = ap.parse_args()
tr = json.load(open(a.trace))
skip = {int(x) for x in (a.scripted + ',' + a.cuts).split(',') if x}
fig, ax = plt.subplots(figsize=(12, 3.2), dpi=110)
fails = []
for key, col in (('root', '#272463'), ('head', '#F2A33A')):
    p = np.array([f[key] for f in tr])
    step = np.r_[0, np.hypot(*np.diff(p, axis=0).T)]
    ax.plot(step, color=col, lw=1.3, label=f'{key} step (px)')
    for i, s in enumerate(step):
        if s > 6 and i not in skip and (i - 1) not in skip:
            fails.append({'part': key, 'frame': i, 'px': round(float(s), 2)})
ax.axhline(6, color='#E5533D', ls='--', lw=1, label='6 px limit')
ax.legend(); ax.set_xlabel('frame'); ax.grid(alpha=0.25)
ax.set_title(f'character position per frame — {len(fails)} unscripted jumps > 6 px')
fig.tight_layout(); fig.savefig(a.out)
print(json.dumps({'fails': fails}))
