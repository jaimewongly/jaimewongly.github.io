"""Grab each cover's buddy on its own (transparent), straight from covers.html, at the covers' true scale.

  python arcade/tools/covers/square/grab_friends.py [ids]     -> arcade/tools/covers/square/fr/<id>.png (960x960, 2x)

Everything but the friend layers (img.fr, .clip, .art on the left, the extras svg layers at z-index 3+) is hidden:
the wall, motif, shelf and board. The covers already stand every buddy at the house scale (0.825 px a closet unit),
feet on the shelf line, so one fixed scale later keeps every body the same size (hats and ears are not counted).
"""
import base64, functools, http.server, os, random, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
COV = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(COV, "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke")); sys.path.insert(0, COV)
import cdp
from check_covers import games

HIDE = r"""(() => {
  const sc = document.getElementById('scene'), keepArt = (e) => e.getBoundingClientRect().left < 200;
  document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
  document.querySelectorAll('body > *:not(#scene):not(script)').forEach((e) => e.style.visibility = 'hidden');
  for (const e of sc.children) {
    const z = getComputedStyle(e).zIndex, fr = e.matches('img.fr, .clip, svg.lion') || (e.matches('.art') && keepArt(e)) || (e.matches('svg.layer') && z !== 'auto' && +z >= 3);
    if (!fr) e.style.visibility = 'hidden';
  }
  return true; })()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def main():
    ids = [x for a in sys.argv[1:] for x in a.split(",")] or [g["id"] for g in games() if not g["hidden"]]
    os.makedirs(os.path.join(HERE, "fr"), exist_ok=True)
    port = random.randint(21000, 29000)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = cdp.Browser(cdp.find_browser(), port=port + 1)
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=480, height=480, deviceScaleFactor=2, mobile=False)
        b.cmd("Emulation.setDefaultBackgroundColorOverride", color={"r": 0, "g": 0, "b": 0, "a": 0})
        for id in ids:
            b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/arcade/tools/covers/covers.html?c={id}&code=http://127.0.0.1:{port}/")
            ok = False
            for _ in range(60):
                time.sleep(0.3)
                try:
                    if b.js("document.title") == "ready": ok = True; break
                except Exception: pass
            time.sleep(0.8)
            b.js(HIDE); time.sleep(0.2)
            shot = b.cmd("Page.captureScreenshot", format="png")
            open(os.path.join(HERE, "fr", id + ".png"), "wb").write(base64.b64decode(shot["data"]))
            print(id, "ok" if ok else "not ready", flush=True)
    finally:
        b.close(); srv.shutdown()


if __name__ == "__main__":
    main()
