#!/usr/bin/env bash
# Prints the Remotion entry for a slug: peg-doll What-if Shorts (kind "pegdoll") have their own root.
# Flat-geo v3 Shorts (kind "cine") render from src/cine/index.ts.
python3 -c "import json,sys; k=json.load(open('src/shots/'+sys.argv[1]+'.json')).get('kind'); print({'pegdoll':'src/pegdoll/index.ts','cine':'src/cine/index.ts'}.get(k,'src/index.ts'))" "$1"
