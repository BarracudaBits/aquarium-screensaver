#!/usr/bin/python3
"""Barracuda Bits Aquarium for GTK desktops and XScreenSaver."""
import argparse
import locale
import os
from pathlib import Path
from urllib.parse import urlsplit, urlencode

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("WebKit2", "4.1")

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--settings", action="store_true", help="configure the screensaver")
parser.add_argument("-window-id", "--window-id", default=os.environ.get("XSCREENSAVER_WINDOW"))
parser.add_argument("-root", "--root", action="store_true", help=argparse.SUPPRESS)
args = parser.parse_args()
if args.window_id:
    os.environ["GDK_BACKEND"] = "x11"
from gi.repository import Gdk, Gio, GLib, Gtk, WebKit2
GLib.set_prgname("barracuda-aquarium")
GLib.set_application_name("Barracuda Bits Aquarium")
root = Path(__file__).resolve().parents[1] / "web"
window = Gtk.Window(title="Barracuda Bits Aquarium")
window.set_icon_from_file(str(root / "aquarium.png"))
window.set_default_size(900, 560)
window.connect("destroy", Gtk.main_quit)
mode = "settings" if args.settings else "desktop"
screen_index = 0
if args.window_id:
    gi.require_version("GdkX11", "3.0")
    from gi.repository import GdkX11
    from Xlib import display
    connection = display.Display()
    parent = connection.create_resource_object("window", int(args.window_id, 0))
    geometry = parent.get_geometry()
    monitor = window.get_display().get_monitor_at_point(geometry.x, geometry.y)
    screen = monitor.get_geometry()
    display_info = window.get_display()
    screen_index = next((i for i in range(display_info.get_n_monitors())
                         if display_info.get_monitor(i) == monitor), 0)
    mode = "saver" if geometry.width >= screen.width and geometry.height >= screen.height else "preview"
    window.set_decorated(False)
    window.set_default_size(geometry.width, geometry.height)
    window.realize()
    child = connection.create_resource_object("window", window.get_window().get_xid())
    child.reparent(parent, 0, 0)
    connection.sync()

    def resize():
        area = parent.get_geometry()
        if window.get_size() != (area.width, area.height):
            window.resize(area.width, area.height)
        return True

    GLib.timeout_add(300, resize)

view = WebKit2.WebView()
manager = view.get_user_content_manager()

def message(controller, result):
    value = result.get_js_value().to_string()
    if args.window_id:
        return  # The XScreenSaver host owns activation and dismissal.
    if value in ("exit", "saved"):
        window.close()
    elif value == "fullscreen":
        if window.get_window().get_state() & Gdk.WindowState.FULLSCREEN:
            window.unfullscreen()
        else:
            window.fullscreen()

manager.connect("script-message-received::aquarium", message)
manager.register_script_message_handler("aquarium")

def navigate(web, decision, kind):
    if kind not in (WebKit2.PolicyDecisionType.NAVIGATION_ACTION,
                    WebKit2.PolicyDecisionType.NEW_WINDOW_ACTION):
        return False
    action = decision.get_navigation_action()
    uri = action.get_request().get_uri()
    if uri.startswith(page + "?") or uri.startswith("blob:") or uri == "about:blank":
        return False
    decision.ignore()
    if mode == "desktop" and action.is_user_gesture() and urlsplit(uri).scheme == "https":
        Gio.AppInfo.launch_default_for_uri(uri, None)
    return True

def choose_file(download, suggested):
    dialog = Gtk.FileChooserNative.new("Save", window, Gtk.FileChooserAction.SAVE, None, None)
    dialog.set_current_name(Path(suggested).name)
    dialog.set_do_overwrite_confirmation(True)
    if dialog.run() == Gtk.ResponseType.ACCEPT:
        download.set_allow_overwrite(True)
        download.set_destination(dialog.get_uri())
    else:
        download.cancel()
    dialog.destroy()
    return True

def download_started(context, download):
    if mode == "desktop":
        download.connect("decide-destination", choose_file)
    else:
        download.cancel()

view.get_context().connect("download-started", download_started)
view.connect("decide-policy", navigate)
view.set_is_muted(mode == "preview" or (mode == "saver" and screen_index > 0))
page = (root / "index.html").as_uri()
language = (locale.getlocale()[0] or "en").split("_")[0]
window.add(view)
window.show_all()
view.load_uri(page + "?" + urlencode({"mode": mode, "lang": language, "screen": screen_index, "platform": "linux"}))
Gtk.main()
