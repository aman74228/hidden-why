#!/usr/bin/env bash
# Prints the Remotion entry for a slug: peg-doll What-if Shorts (kind "pegdoll") have their own root.
python3 -c "import json,sys; print('src/pegdoll/index.ts' if json.load(open('src/shots/'+sys.argv[1]+'.json')).get('kind')=='pegdoll' else 'src/index.ts')" "$1"
