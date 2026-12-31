"""Trick lanes bench: runs the lane robot (trick-solver.html) in one headless Edge and prints its report.

    python roly-poly-lanes/tools/trick_bench.py            every lane in world 1
    python roly-poly-lanes/tools/trick_bench.py 4          just lane 4
    python roly-poly-lanes/tools/trick_bench.py --js "JSON.stringify(TRY('alley', 4, 0.05, 6))"   one shot
    python roly-poly-lanes/tools/trick_bench.py --sheet OUT.png   a picture of every lane, as the game draws it

Serves the repo from a free local port; uses tools/smoke/cdp.py (one browser, closed at the end).
"""
import functools, http.server, json, os, socket, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke"))
import cdp  # noqa: E402


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def wait_for(b, expr, sec=20):
    end = time.time() + sec
    while time.time() < end:
        if b.js(expr):
            return True
        time.sleep(0.2)
    return False


def main():
    args = sys.argv[1:]
    srv, port = serve()
    cport = socket.socket(); cport.bind(("127.0.0.1", 0)); cp = cport.getsockname()[1]; cport.close()
    b = cdp.Browser(cdp.find_browser(), port=cp)
    try:
        if args and args[0] == "--sheet":
            sheet(b, port, args[1])
            return
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/roly-poly-lanes/tools/trick-solver.html?bench")
        wait_for(b, "!!window.SOLVE")
        if args and args[0] == "--js":
            print(b.js(args[1], timeout=900))
            return
        only = int(args[0]) - 1 if args else None
        res = b.js(f"JSON.stringify(SOLVE('alley'{'' if only is None else ', ' + str(only)}))", timeout=900)
        for r in json.loads(res):
            print(json.dumps(r))
    finally:
        b.close(); srv.shutdown()


# where the camera stands for each lane's picture (metres down the lane): close enough to see its trick
VIEW = [7.4, 4.4, 6.2, 5.6, 8.6, 4.0, 9.0, 8.2, 9.0]


def sheet(b, port, out):
    """One phone-size shot of each lane, mid-roll toward the pins, in a 3 x 3 sheet."""
    from PIL import Image, ImageDraw, ImageFont
    b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=760, deviceScaleFactor=1, mobile=True)
    tmp = os.path.join(HERE, "_sheet"); os.makedirs(tmp, exist_ok=True)
    shots = []
    for i in range(9):
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/roly-poly-lanes/?trick=1&rec=1")
        wait_for(b, "!!(window.__bowl && window.__bowl.trickLane)")
        wait_for(b, "window.__bowl.artReady()")
        b.js(f"__bowl.shotOf({i}, {VIEW[i]})")
        time.sleep(0.6)
        p = os.path.join(tmp, f"lane{i + 1}.png"); b.shot(p); shots.append(p)
    ims = [Image.open(p).convert("RGB") for p in shots]
    w, h = ims[0].size; pad = 16; lab = 34
    S = Image.new("RGB", (3 * w + 4 * pad, 3 * (h + lab) + 4 * pad), "#24327c")
    d = ImageDraw.Draw(S)
    try:
        f = ImageFont.truetype("arialbd.ttf", 22)
    except Exception:
        f = ImageFont.load_default()
    names = json.loads(b.js("JSON.stringify(TRICK.WORLDS[0].lanes.map(l => l.name))"))
    for i, im in enumerate(ims):
        x = pad + (i % 3) * (w + pad); y = pad + (i // 3) * (h + lab + pad)
        d.text((x + 4, y + 4), f"{i + 1}. {names[i]}", fill="#fff4dc", font=f)
        S.paste(im, (x, y + lab))
    S.save(out)
    for p in shots:
        os.remove(p)
    os.rmdir(tmp)
    print("sheet:", out)


if __name__ == "__main__":
    main()
