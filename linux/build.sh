#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
pkg="$stage/pkg"
app="$pkg/usr/share/barracuda-aquarium"
install -d "$app/linux" "$pkg/DEBIAN" "$pkg/usr/bin" "$pkg/usr/share/doc/barracuda-aquarium" dist
cp -R web "$app/"
install -m 755 linux/reef.py "$app/linux/reef.py"
ln -s ../share/barracuda-aquarium/linux/reef.py "$pkg/usr/bin/barracuda-aquarium"
install -Dm644 linux/barracuda-aquarium.desktop "$pkg/usr/share/applications/barracuda-aquarium.desktop"
install -Dm644 web/aquarium.png "$pkg/usr/share/icons/hicolor/512x512/apps/barracuda-aquarium.png"
install -Dm644 linux/barracuda-aquarium.xml "$pkg/usr/share/xscreensaver/config/barracuda-aquarium.xml"
install -m644 LICENSE ASSETS.md "$pkg/usr/share/doc/barracuda-aquarium/"
install -m644 linux/control "$pkg/DEBIAN/control"
dpkg-deb --root-owner-group --build "$pkg" dist/barracuda-aquarium_1.0.1_all.deb
