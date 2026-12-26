#!/bin/bash
# usage: scripts/qa/sheet16.sh <outdir> <scale> <cols> frames...   -> <outdir>/sheet.jpg (frame numbers stamped)
D=$1; S=$2; C=$3; shift 3
mkdir -p $D && rm -f $D/f*.png
node scripts/qa/stills16.mjs 16-emperor $D $S "$@" 2>&1 | grep -E "ERR|done"
python3 - "$D" "$C" <<'PY'
import sys,glob
from PIL import Image, ImageDraw
D,C=sys.argv[1],int(sys.argv[2])
fs=sorted(glob.glob(D+'/f*.png'));ims=[Image.open(f).convert('RGB') for f in fs]
w,h=ims[0].size;R=(len(ims)+C-1)//C;S=Image.new('RGB',(w*C,h*R))
for i,(f,im) in enumerate(zip(fs,ims)):
  d=ImageDraw.Draw(im);n=int(f[-9:-4]);d.rectangle([0,0,120,26],fill=(0,0,0));d.text((4,4),f'{n} {n/30:.2f}s',fill=(255,255,0))
  S.paste(im,((i%C)*w,(i//C)*h))
S.save(D+'/sheet.jpg',quality=80)
PY
