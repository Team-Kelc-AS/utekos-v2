#!/bin/bash
set -euo pipefail
base="$(cd "$(dirname "$0")" && pwd)"
app="$1/Proverom.app"
public="${2:-$base/../../../public/fittingroom}"
mkdir -p "$app"/web/studio
cp "$public"/{full-3dc3e605865b.glb,parka-f87dbf2cf36a.glb,ask-7420f818b496.glb,liten-2195f1bf7dbf.bin,techdown*.webp} "$app/web/"
cp "$public"/studio/{index.html,studio.js,fjord.jpg,eira.glb,jacket.glb,raised.glb,waist.glb} "$app/web/studio/"
cp "$public"/studio/fjord.jpg "$app/"
if [ ! -f "$1/Studio.reality" ];then
 mkdir -p "$1/Studio.rkassets"
 cp "$public/studio/TechDown.usdz" "$base/Scene.usda" "$1/Studio.rkassets/"
 xcrun realitytool compile --output-reality "$1/Studio.reality" --platform iphonesimulator --deployment-target 26.0 "$1/Studio.rkassets"
fi
cp "$1/Studio.reality" "$app/"
cp "$base/Info.plist" "$app/"
xcrun --sdk iphonesimulator swiftc -parse-as-library -target arm64-apple-ios26.0-simulator -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" "$base/Studio.swift" -o "$app/Proverom"
codesign --sign - --force "$app"
