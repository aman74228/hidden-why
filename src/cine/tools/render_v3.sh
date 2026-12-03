#!/usr/bin/env bash
# Render FlatGeoV3Test08 at 2x in frame chunks (keeps memory bounded), then join.
# Usage: render_v3.sh <chunk_dir> <from> <to>   (inclusive frame range)
set -euo pipefail
dir="$1"; a="$2"; b="$3"
mkdir -p "$dir"
npx remotion render src/cine/index.ts FlatGeoV3Test08 "$dir/c-$a-$b.mp4" --frames="$a-$b" --scale=2 --codec=h264 --crf=12 --concurrency=2 --muted 2>&1 | grep -iE "error" || true
