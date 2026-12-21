#!/bin/bash
set -euo pipefail
out=build/macos
mkdir -p "$HOME/Library/Screen Savers"
ditto "$out/Reef.saver" "$HOME/Library/Screen Savers/Reef.saver"
xcrun swiftc macos/SettingsProbe.swift -o "$out/SettingsProbe"
open 'x-apple.systempreferences:com.apple.Wallpaper-Settings.extension'
sleep 4
"$out/SettingsProbe"
for i in {1..20}; do
  /usr/bin/log show --last 2m --style compact --predicate 'eventMessage CONTAINS "BBReef moving." AND process != "Reef"' > "$out/settings-host.log"
  if grep -Eq 'thumbnail: 0 width: [1-9][0-9]{2,}' "$out/settings-host.log"; then
    cat "$out/settings-host.log"
    exit 0
  fi
  sleep 2
done
cat "$out/settings-host.log"
echo "Preview was pressed but motion in Apple's full-screen host could not be verified" >&2
exit 1
