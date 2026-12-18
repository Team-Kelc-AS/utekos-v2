#!/bin/bash
# Pass an export from sample.mjs and a local staging directory.
set -eu
base="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$2"/{source,Studio.rkassets}
cd "$2"
unzip -oq "$1" -d source
# Bridge Three r180's USD Preview Surface to Apple's current shader schema.
sed -E -i '' -e 's/token inputs:varname/string inputs:varname/g' -e 's/token inputs:in\.connect/float2 inputs:in.connect/g' source/model.usda
python3 - <<'PY'
from pathlib import Path
import re
file=Path("source/model.usda")
# Referenced materials must live under the default prim.
text=file.read_text().replace('}\n\ndef "Materials"','def Scope "Materials"').replace('</Materials/','</Root/Materials/')+'\n}\n'
file.write_text(re.sub(r'(def Shader "Texture_\d+_normal"\s+\{)',r'\1\n            float4 inputs:scale = (2, 2, 2, 1)\n            float4 inputs:bias = (-1, -1, -1, 0)',text))
PY
usdzip --arkitAsset source/model.usda Studio.rkassets/TechDown.usdz
usdchecker Studio.rkassets/TechDown.usdz
cp "$base/Scene.usda" Studio.rkassets/
usdchecker Studio.rkassets/Scene.usda
# The realitytool agent rejects a relative asset folder with exit status 64.
xcrun realitytool compile --output-reality Studio.reality --platform iphonesimulator --deployment-target 26.0 "$PWD/Studio.rkassets"
