#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
out=build/macos
mkdir -p "$out"
sw_vers
xcodebuild -version
for product in Reef.app Reef.saver; do
  dir="$out/$product/Contents"
  mkdir -p "$dir/MacOS" "$dir/Resources"
  ditto web "$dir/Resources/web"
  kind=APPL; principal=NSApplication; target=Desktop; suffix=desktop; flags=()
  if [[ "$product" == Reef.saver ]]; then
    kind=BNDL; principal=BBReefSaver; target=Saver; suffix=saver; flags=(-bundle)
  fi
  if [[ "${REEF_SETTINGS_TEST:-0}" == 1 ]]; then flags+=(-DBB_SETTINGS_PROBE=1); fi
  cat > "$dir/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Barracuda Bits Reef</string>
<key>CFBundleIdentifier</key><string>de.barracudabits.reefproof.$suffix</string>
<key>CFBundleExecutable</key><string>Reef</string>
<key>CFBundlePackageType</key><string>$kind</string>
<key>CFBundleVersion</key><string>1</string>
<key>NSPrincipalClass</key><string>$principal</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
  plutil -lint "$dir/Info.plist"
  xcrun clang -arch x86_64 -arch arm64 -fobjc-arc -fmodules -mmacosx-version-min=13.0 \
    -framework Cocoa -framework WebKit -framework ScreenSaver \
    ${flags[@]:+"${flags[@]}"} macos/"$target".m -o "$dir/MacOS/Reef"
  xcrun lipo -verify_arch arm64 x86_64 "$dir/MacOS/Reef"
  xcrun lipo -info "$dir/MacOS/Reef"
  codesign --force --sign - "$out/$product"
  codesign --verify --strict "$out/$product"
done
