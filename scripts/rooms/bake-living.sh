#!/bin/bash
# Bakes the living room, two parts at a time, then joins them: scripts/rooms/bake-living.sh <folder> [draft]
cd "$(dirname "$0")/../.." || exit 1
export B=/Applications/Blender.app/Contents/MacOS/Blender out=${1:?folder} mode=$2 keep='SEEN|UNWRAP|BAKED|SAVED|KEPT|GLB|Error|Traceback|line '; mkdir -p "$out"
printf '%s\n' ${PARTS:-shell furniture things timber upstairs door gate cup25 cup26 star26 fame} | xargs -P 2 -I{} bash -c '$B -b -P scripts/rooms/living.py -- bake "$out" {} $mode 2>&1 | grep -E "$keep"'
$B -b -P scripts/rooms/living.py -- join "$out" 2>&1 | grep -E "$keep"
rm -f assets/blender/rooms/living-*.part.blend
