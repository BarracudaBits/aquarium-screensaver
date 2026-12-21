#!/usr/bin/python3
"""Exercise the installed application in the real GTK event loop on CI."""
import os
from pathlib import Path
import runpy

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("WebKit2", "4.1")
from gi.repository import GLib, Gtk

dest = Path(os.environ["REEF_TEST_DIR"])
first = None
def sample():
    windows = Gtk.Window.list_toplevels()
    if not windows:
        return True
    view = windows[0].get_child()
    script = """(()=>{
      const mode=new URLSearchParams(location.search).get('mode');
      if(mode==='settings'){
        const spots=[...document.querySelectorAll('input[data-spot]')];
        if(spots.length!==(new Date().getMonth()>=10?13:12))return '';
        if(!document.querySelector('#single'))return '';
        document.querySelector('#single').click();
        document.querySelector('#save').click();
        return 'saved';
      }
      const c=document.querySelector('#tank[open] .water');
      if(!c||!document.querySelector('.where span')?.textContent)return '';
      const t=document.createElement('canvas');t.width=96;t.height=60;
      const g=t.getContext('2d');g.drawImage(c,0,0,96,60);
      const d=g.getImageData(0,0,96,60).data;let h=0,colors=new Set;
      for(let i=0;i<d.length;i+=4){let v=d[i]*65536+d[i+1]*256+d[i+2];
      colors.add(v);h=(Math.imul(h,31)+v)|0}
      return colors.size>40?[mode,document.querySelector('.where span').textContent,h].join('|'):'';
    })()"""
    def sampled(web, result):
        global first
        value = web.evaluate_javascript_finish(result).to_string()
        if not value or value == "saved":
            return
        mode, habitat, pixels = value.split("|")
        if first and first != pixels:
            target = os.environ.get("XSCREENSAVER_WINDOW")
            # The preceding settings session saved the coral reef as its only stop.
            if habitat != "Coral reef":
                raise RuntimeError("Unexpected habitat " + habitat)
            (dest / (mode + ".ok")).write_text(f"{mode}: {habitat}; target={target}; pixels={first}/{pixels}\n")
            if target:
                (dest / "target").write_text(target)
        first = pixels
    view.evaluate_javascript(script, -1, None, None, None, sampled)
    return True

GLib.timeout_add(650, sample)
runpy.run_path("/usr/bin/barracuda-aquarium", run_name="__main__")
