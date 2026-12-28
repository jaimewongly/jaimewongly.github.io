"""Render arcade covers from covers.html (the one cover tool) with headless Edge.

  python arcade/tools/covers/render_covers.py all             every shown game in games.js -> arcade/img/<id>.jpg
  python arcade/tools/covers/render_covers.py marble-run ...  just these
  python arcade/tools/covers/render_covers.py --boards        first re-capture the boards drawn live by a game's own
                                                              tools/cover-board.html (Trail Ride, Ducks Ahoy!)
  --out DIR   write the covers somewhere else (to look before replacing)     --port N   (default 20610; the browser uses N+1)

Serves the repo on 127.0.0.1, so covers.html reads every game's real code (?code=). Then run
arcade/tools/og/make_og.py --install and arcade/tools/covers/check_covers.py.
"""
import base64, functools, http.server, os, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke")); sys.path.insert(0, HERE)
import cdp
from check_covers import games

# boards a game draws live with its own code: the page, and the element to capture
LIVE_BOARDS = {"trail-ride": ("trail-ride/tools/cover-board.html", "#board"), "bath-time": ("bath-time/tools/cover-board.html", "#board")}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()


def wait_ready(b, secs=20):
    t0 = time.time()
    while time.time() - t0 < secs:
        time.sleep(0.3)
        try:
            if b.js("document.title") == "ready": return True
        except Exception: pass
    return False


def errors(b):
    b.pump(); out = []
    for m in b.take_events():
        if m.get("method") == "Runtime.exceptionThrown": out.append(m["params"]["exceptionDetails"].get("exception", {}).get("description", "")[:200])
        elif m.get("method") == "Log.entryAdded" and m["params"]["entry"]["level"] == "error" and not m["params"]["entry"].get("url", "").endswith("favicon.ico"): out.append(m["params"]["entry"]["text"][:120] + " " + m["params"]["entry"].get("url", "")[-90:])
    return out


def main():
    a = sys.argv[1:]
    out = os.path.join(REPO, "arcade", "img"); port = 20610; ids = []
    if "--out" in a: i = a.index("--out"); out = a[i + 1]; del a[i:i + 2]
    if "--port" in a: i = a.index("--port"); port = int(a[i + 1]); del a[i:i + 2]
    boards = "--boards" in a; a = [x for x in a if x != "--boards"]
    for x in a: ids += [g["id"] for g in games() if not g["hidden"]] if x == "all" else x.split(",")
    os.makedirs(out, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = cdp.Browser(cdp.find_browser(), port=port + 1)
    bad = 0
    try:
        b.cmd("Page.enable"); b.cmd("Runtime.enable"); b.cmd("Log.enable")
        if boards:
            b.cmd("Emulation.setDeviceMetricsOverride", width=900, height=900, deviceScaleFactor=2, mobile=False)
            b.cmd("Emulation.setDefaultBackgroundColorOverride", color={"r": 0, "g": 0, "b": 0, "a": 0})
            for id, (page, sel) in LIVE_BOARDS.items():
                b.take_events(); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}")
                ok = wait_ready(b); time.sleep(0.8)
                r = b.js(f"(() => {{ const r = document.querySelector('{sel}').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }})()")
                shot = b.cmd("Page.captureScreenshot", format="png", clip={"x": r[0], "y": r[1], "width": r[2], "height": r[3], "scale": 1})
                open(os.path.join(HERE, "boards", id + ".png"), "wb").write(base64.b64decode(shot["data"]))
                e = errors(b); print("board", id, "ok" if ok and not e else (e or "not ready"), flush=True)
            b.cmd("Emulation.setDefaultBackgroundColorOverride")
        b.cmd("Emulation.setDeviceMetricsOverride", width=480, height=480, deviceScaleFactor=1, mobile=False)
        for id in ids:
            b.take_events()
            b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/arcade/tools/covers/covers.html?c={id}&code=http://127.0.0.1:{port}/")
            ok = wait_ready(b); time.sleep(1.2)
            e = errors(b)
            shot = b.cmd("Page.captureScreenshot", format="jpeg", quality=90)
            open(os.path.join(out, id + ".jpg"), "wb").write(base64.b64decode(shot["data"]))
            if e or not ok: bad += 1
            print(id, "ok" if ok and not e else (e or "not ready"), flush=True)
    finally:
        b.close(); srv.shutdown()
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
