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
# Use a disposable home only for the two XScreenSaver processes needing preferences.
prefs_dir=$(mktemp -d)
printf 'mode: one\nselected: 0\nlock: False\nprograms: /usr/bin/python3 %s/linux/reef.py\n' "$PWD" > "$prefs_dir/.xscreensaver"
env HOME="$prefs_dir" xscreensaver -no-splash -verbose >"$REEF_TEST_DIR/xscreensaver.log" 2>&1 &
for i in {1..30}; do xscreensaver-command -time && break; sleep 1; done
xscreensaver-command -demo 1
wait_for_frame preview || { tail -60 "$REEF_TEST_DIR/xscreensaver.log"; exit 1; }
import -window root "$REEF_TEST_DIR/preview.png"
xscreensaver-command -deactivate
mkdir -p "$REEF_TEST_DIR/settings"
export REEF_TEST_DIR="$REEF_TEST_DIR/settings"
env HOME="$prefs_dir" xscreensaver-settings >"$REEF_TEST_DIR/settings.log" 2>&1 &
settings_pid=$!
wait_for_frame preview || { cat "$REEF_TEST_DIR/settings.log"; exit 1; }
# Read pixels back from the child area actually embedded in the settings window.
target=$(cat "$REEF_TEST_DIR/target")
import -window "$target" "$REEF_TEST_DIR/inline.png"
sleep 1
import -window "$target" "$REEF_TEST_DIR/inline-next.png"
identify -format '%wx%h %k colors\n' "$REEF_TEST_DIR/inline.png"
test "$(identify -format '%k' "$REEF_TEST_DIR/inline.png")" -gt 40
test "$(identify -format '%w' "$REEF_TEST_DIR/inline.png")" -lt "$(identify -format '%w' "$REEF_TEST_DIR/../preview.png")"
first_pixels=$(identify -format '%#' "$REEF_TEST_DIR/inline.png")
next_pixels=$(identify -format '%#' "$REEF_TEST_DIR/inline-next.png")
test "$first_pixels" != "$next_pixels"
kill "$settings_pid"
xscreensaver-command -exit
