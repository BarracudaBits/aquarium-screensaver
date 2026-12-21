#!/bin/bash
set -euo pipefail
export REEF_TEST_DIR="$PWD/build/linux/$1"
mkdir -p "$REEF_TEST_DIR"
wait_for_frame() {
  for i in {1..75}; do
    if test -s "$REEF_TEST_DIR/$1.ok"; then cat "$REEF_TEST_DIR/$1.ok"; return 0; fi
    sleep 1
  done
  return 1
}
if [[ "$1" == wayland ]]; then
  weston --backend=headless-backend.so --socket=wayland-reef --idle-time=0 >"$REEF_TEST_DIR/weston.log" 2>&1 &
  for i in {1..30}; do test -S "$XDG_RUNTIME_DIR/wayland-reef" && break; sleep 1; done
  export WAYLAND_DISPLAY=wayland-reef GDK_BACKEND=wayland
  /usr/bin/python3 linux/reef.py &
  wait_for_frame desktop
  exit
fi
export GDK_BACKEND=x11
/usr/bin/python3 linux/reef.py &
desktop=$!
wait_for_frame desktop
import -window root "$REEF_TEST_DIR/desktop.png"
kill "$desktop"
# Use a private test home for the real XScreenSaver daemon and its demo command.
export HOME="$(mktemp -d)"
printf 'mode: one\nselected: 0\nlock: False\nprograms: /usr/bin/python3 %s/linux/reef.py\n' "$PWD" > "$HOME/.xscreensaver"
xscreensaver -no-splash -verbose >"$REEF_TEST_DIR/xscreensaver.log" 2>&1 &
for i in {1..30}; do xscreensaver-command -time && break; sleep 1; done
xscreensaver-command -demo 1
wait_for_frame preview || { tail -60 "$REEF_TEST_DIR/xscreensaver.log"; exit 1; }
import -window root "$REEF_TEST_DIR/preview.png"
xscreensaver-command -deactivate
xscreensaver-command -exit
