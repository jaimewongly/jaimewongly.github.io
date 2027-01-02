"""Review pictures for the square cards (phone size, 390 wide, 2x), from a local server and a private headless Edge.

  python arcade/tools/covers/square/shots.py sheet OUT.png [ids]   every game's card as the town sheet draws it (sheet.html)
  python arcade/tools/covers/square/shots.py town OUT.png [place]  the real town, one place's sheet open (default fair)
  python arcade/tools/covers/square/shots.py list OUT.png          the real List view (arcade/index.html), its first cards
Add --old for the same picture with the old covers (?sq=0).
"""
import base64, functools, http.server, os, random, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
COV = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(COV, "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke"))
import cdp


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()


def main():
    a = sys.argv[1:]
    old = "--old" in a; a = [x for x in a if x != "--old"]
    kind, out, arg = a[0], a[1], (a[2] if len(a) > 2 else "")
    port = random.randint(30000, 39000)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = cdp.Browser(cdp.find_browser(), port=port + 1)
    sq = "sq=0" if old else "sq=1"
    base = f"http://127.0.0.1:{port}/arcade/"
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=2, mobile=True)
        if kind == "sheet":
            b.cmd("Page.navigate", url=base + f"tools/covers/square/sheet.html?{sq}" + (f"&ids={arg}" if arg else ""))
            for _ in range(80):
                time.sleep(0.3)
                if b.js("document.title") == "ready": break
            time.sleep(0.5)
            h = b.js("Math.ceil(document.documentElement.scrollHeight)")
            b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=h, deviceScaleFactor=2, mobile=True); time.sleep(0.8)
            shot = b.cmd("Page.captureScreenshot", format="png", captureBeyondViewport=True)
        else:
            b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=2, mobile=False)
            # a settled visitor: tips seen, nothing "new" everywhere; then reload with the page wanted
            b.cmd("Page.navigate", url=base + "town.html"); time.sleep(2.5)
            b.js("localStorage.setItem('cozy.sqcards', '" + ("0" if old else "1") + "'); true")
            url = base + (f"town.html?open={arg or 'fair'}&{sq}" if kind == "town" else f"index.html?list&{sq}")
            b.cmd("Page.navigate", url=url); time.sleep(4)
            b.js("document.querySelectorAll('dialog[open]').forEach(d => d.close()); true")
            if kind == "list":
                b.js("(() => { const s = document.querySelector('#shelf .tile, .shelf .tile'); if (s) s.scrollIntoView(); window.scrollBy(0, -14); return true; })()")
                time.sleep(1.5)
            shot = b.cmd("Page.captureScreenshot", format="png")
        open(out, "wb").write(base64.b64decode(shot["data"]))
        print("wrote", out)
    finally:
        b.close(); srv.shutdown()


if __name__ == "__main__":
    main()
