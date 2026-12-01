#!/usr/bin/env python3
"""Label full-res keyframes and assemble a storyboard board.
Usage: storyboard.py <frames_dir> <out_dir>   (frames named f<frame>.png)"""
import sys
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1], sys.argv[2]
B = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 32)
rows = [
    (45, 'S1', '0.0–2.0 s', 'ECU → MCU', '85 mm', 'slight HIGH', 'rack focus balloon→Nik, dolly back', '3 puffs, pinch, turn to camera, asks'),
    (93, 'S2', '2.0–3.9 s', 'CU', '50 mm', 'slight HIGH', 'slow push-in', '"…for five seconds?" curious tilt, hand gesture'),
    (135, 'S3', '3.9–4.9 s', 'MS', '35 mm', 'LOW', 'slow push + truck', 'Vik turns from the grill, brow up: "Easy!"'),
    (187, 'S4', '4.9–6.3 s', 'CU', '50 mm', 'LOW', 'push-in', '"hold my breath", inhale, cheeks puff, nose pinch'),
    (228, 'S5', '6.3–8.45 s', 'INSERT', '85 mm', 'high', 'slow truck along the grill', 'sausages on the grate, blue flame, sparks; bet card'),
    (309, 'S6', '8.45–10.6 s', 'WS', '24 mm', 'eye level', 'crane down from the string lights', 'first full look at the yard; oxygen card in sky'),
    (387, 'S7', '10.6–13.0 s', 'ECU', '85 mm', 'eye level', 'slow push-in', 'sealed chip bag swells tight'),
    (408, 'S8', '13.0–15.2 s', 'MS', '35 mm', 'slight high', 'truck, napkins/leaves through foreground', 'napkins + leaves lift and tumble past the lens'),
    (492, 'S9', '15.2–16.6 s', 'EWS', '24 mm', 'rising', 'crane up to the mountains', '"…two kilometres up a mountain"'),
    (544, 'S10', '16.6–18.6 s', 'CU', '50 mm', 'slight HIGH', 'push-in, 2-frame shake on "pop"', 'hands clap over ears, pop bursts'),
]
thumbs = []
for f, sid, tm, size, lens, ang, move, act in rows:
    im = Image.open(f'{S}/f{f}.png').convert('RGB')
    o = Image.new('RGB', (1080, 1920 + 190), '#1A1846'); o.paste(im, (0, 0)); d = ImageDraw.Draw(o)
    d.text((30, 1940), f'{sid}  ·  {size}  ·  {lens}  ·  {ang}', fill='#F2A33A', font=B)
    d.text((30, 1995), f'{tm}   move: {move}', fill='#FFFFFF', font=F)
    d.text((30, 2040), f'{act}   (keyframe {f / 30:.2f} s)', fill='#D8D4F0', font=F)
    o.save(f'{OUT}/{sid}.png')
    thumbs.append(o.resize((360, 703)))
g = Image.new('RGB', (360 * 5, 703 * 2), '#1A1846')
for i, t in enumerate(thumbs): g.paste(t, ((i % 5) * 360, (i // 5) * 703))
g.save(f'{OUT}/board.png')
