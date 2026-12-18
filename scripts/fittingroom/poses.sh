#!/bin/bash
set -eu
# The same R13 motion file as the original fitting room. Keep hands and pivots.
web="$(cd "$(dirname "$0")"/../../public/fittingroom && pwd)"
mkdir -p "$1"
script="$(cd "$(dirname "$0")" && pwd)"
cd "$TECHDOWN_STUDIO"
# Isolate the approved storefront export from pending authoring changes.
git show a50d25b641ee271c31cdcd33b5004fafe3dd1bc5:scripts/build_first_view.mjs > "$1/frame.mjs"
# arms.patch adds ARMS/ARMS_MIX: blend the upper arms towards another frame.
patch -s "$1/frame.mjs" "$script/arms.patch"
if [ ! -e "$1/node_modules" ]; then ln -s "$TECHDOWN_STUDIO/node_modules" "$1/node_modules"; fi
# name:frame[:arm frame:mix]. In frame 520 the upper arms are abducted about 10
# degrees more than at rest; raised keeps 40 % of that so the cuffs rest on the
# raised hem instead of standing out from the body.
for pose in raised:520:1:0.6 jacket:345 waist:392; do
 IFS=: read -r name frame arms mix <<<"$pose"
 ARMS="$arms" ARMS_MIX="${mix:-1}" node "$1/frame.mjs" "$web/liten-2195f1bf7dbf.bin" "$1/body.glb" "$frame"
 node_modules/.bin/gltfpack -i "$1/body.glb" -o "$1/packed.glb" -kn -km -cc -vp 16 -vn 10 -vtf
 node "$script/textures.mjs" "$1/packed.glb" "$1/$name.glb" "$web/parka-f87dbf2cf36a.glb"
 node scripts/validate_glb.cjs "$1/$name.glb"
 cp "$1/$name.glb" "$web/studio/$name.glb"
done
