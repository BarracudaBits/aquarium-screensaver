"""Offline desktop aquarium and XScreenSaver client for the reef feasibility test."""
import os
from pathlib import Path
import sys

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("WebKit2", "4.1")
from gi.repository import GLib, Gtk, WebKit2

root = Path(__file__).resolve().parents[1] / "web"
target = os.environ.get("XSCREENSAVER_WINDOW")
for flag in ("-window-id", "--window-id"):
    if flag in sys.argv:
        target = sys.argv[sys.argv.index(flag) + 1]
mode = "preview" if target else "desktop"
manager = WebKit2.UserContentManager()
settings = """try { localStorage.setItem('bb.windows.settings.v1',
 JSON.stringify({spots:[0],light:1,panView:false,mute:true})); } catch(e) {}"""
manager.add_script(WebKit2.UserScript.new(settings, WebKit2.UserContentInjectedFrames.TOP_FRAME,
                                          WebKit2.UserScriptInjectionTime.START, None, None))
view = WebKit2.WebView.new_with_user_content_manager(manager)
window = Gtk.Window(title="Barracuda Bits Aquarium")
window.set_default_size(900, 560)
window.add(view)
window.connect("destroy", Gtk.main_quit)
if target:
    from Xlib import display
    gi.require_version("GdkX11", "3.0")
    from gi.repository import GdkX11
    connection = display.Display()
    parent = connection.create_resource_object("window", int(target, 0))
    geometry = parent.get_geometry()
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

window.show_all()
view.load_uri((root / "index.html").as_uri() + "?mode=" + mode + "&lang=en")
if os.environ.get("REEF_TEST_DIR"):
    # Sample the aquarium canvas, including on Wayland where X11 captures do not apply.
    probe = """(()=>{const c=document.querySelector('#tank[open] .water');
    if(!c||document.querySelector('.where span')?.textContent!=='Coral reef'||
       document.body.className.split(' ').indexOf('MODE')<0)return '';
    const t=document.createElement('canvas');t.width=96;t.height=60;
    const g=t.getContext('2d');g.drawImage(c,0,0,96,60);
    const d=g.getImageData(0,0,96,60).data;let h=0,colors=new Set;
    for(let i=0;i<d.length;i+=4){let v=d[i]*65536+d[i+1]*256+d[i+2];
    colors.add(v);h=(Math.imul(h,31)+v)|0}return colors.size>40?String(h):''})()""".replace("MODE", mode)
    first = None
    def sampled(web, result):
        global first
        value = web.evaluate_javascript_finish(result).to_string()
        if value and first and value != first:
            directory = Path(os.environ["REEF_TEST_DIR"])
            (directory / (mode + ".ok")).write_text(
                f"Coral reef animated in {mode}, target {target}, {window.get_size()}, {first} -> {value}\n")
            if target:
                (directory / "target").write_text(target)
        elif value:
            first = value
    def sample():
        view.evaluate_javascript(probe, -1, None, None, None, sampled)
        return True
    GLib.timeout_add(600, sample)

Gtk.main()
