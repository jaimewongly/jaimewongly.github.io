"""Toot Toot Rally prop sheets: every picture a track uses, LARGE and labelled, next to a reference row of the house's
best drawings (house/js/props.js). Little roadside things hide in wide race shots; this is where Mr. Picky judges them.
  python racer/tools/prop_sheet.py --tracks clock --out sheets/            # sheets/props-clock-1.png, -2.png ... + backdrop page
  python racer/tools/prop_sheet.py --tracks clock --out sheets/ --views 0.2,0.5   # also race views at those spots round the lap
  python racer/tools/prop_sheet.py --tracks mine --only "^gem" --out sheets/      # just the pictures whose names match
Options: --frames (every frame of animated things, not just the first), --per N (cells a page, default 24).
Serves the repo itself on --port (127.0.0.1), drives one headless Edge on --port+1 (tools/smoke/cdp.py) and closes it.
See racer/docs/NEW-TRACK-RECIPE.md (the "Prop sheet" step)."""
import argparse, base64, functools, http.server, io, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser
from PIL import Image, ImageDraw

VW, VH = 800, 560
HIDE = ".hud, #touch, .screen { display: none !important; }"


def wait_ready(b):
    for _ in range(400):
        time.sleep(0.25)
        try:
            if b.js("window.__racer && __racer.state") not in (None, "loading"): return
        except Exception: pass
    raise SystemExit("the racer did not load")


def save_png(data_url, path):
    with open(path, "wb") as f: f.write(base64.b64decode(data_url.split(",", 1)[1]))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--tracks", required=True); ap.add_argument("--out", default="prop-sheets")
    ap.add_argument("--port", type=int, default=9640); ap.add_argument("--only"); ap.add_argument("--frames", action="store_true")
    ap.add_argument("--per", type=int, default=24); ap.add_argument("--views", help="race views at these spots (0..1 round the lap, comma-separated)")
    ap.add_argument("--x", type=float, default=0.0, help="with --views: across the road (-1..1)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
        def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = Browser(find_browser(), port=a.port + 1)
    errs = []
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=VW, height=VH, deviceScaleFactor=1, mobile=False)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/racer/index.html?track=garden&demo&nosw")
        wait_ready(b); time.sleep(0.5)
        b.js(f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(HIDE)}; document.head.appendChild(s); }})()")
        if not b.js("!!window.HOUSE_PROPS"):   # the reference row's drawings
            b.js("new Promise((ok) => { const s = document.createElement('script'); s.src = '../house/js/props.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); })", timeout=30)
        b.js(open(os.path.join(HERE, "prop-sheet.js"), encoding="utf-8").read())
        b.js(open(os.path.join(HERE, "card-shot.js"), encoding="utf-8").read())
        opts = {"frames": a.frames, "per": a.per}
        if a.only: opts["only"] = a.only
        for tid in a.tracks.split(","):
            res = json.loads(b.js(f"PROP_SHEET.run({json.dumps(tid)}, {json.dumps(opts)}).then((r) => JSON.stringify(r))", timeout=600))
            for i, p in enumerate(res["pages"]):
                save_png(p, os.path.join(a.out, f"props-{tid}-{i + 1}.png"))
            with open(os.path.join(a.out, f"props-{tid}.json"), "w", encoding="utf-8") as f: json.dump(res["list"], f, indent=1)
            print(f"{tid:<10} {res['world']}: {len(res['list'])} pictures, {len(res['pages'])} pages")
            if a.views:
                fr = [float(v) for v in a.views.split(",")]
                tw, th, cols = 800, 448, 2; rows = -(-len(fr) // cols)
                sheet = Image.new("RGB", (min(cols, len(fr)) * tw, rows * (th + 22)), "#fff3e4"); dr = ImageDraw.Draw(sheet)
                for i, f in enumerate(fr):
                    info = json.loads(b.js(f"JSON.stringify(CARD_SHOT({json.dumps(tid)}, {f}, {a.x}, {{}}))", timeout=120))
                    r = b.cmd("Page.captureScreenshot", format="png", clip=dict(x=0, y=34, width=VW, height=448, scale=1))
                    im = Image.open(io.BytesIO(base64.b64decode(r["data"]))).convert("RGB")
                    cx, cy = (i % cols) * tw, (i // cols) * (th + 22)
                    sheet.paste(im, (cx, cy + 22)); dr.text((cx + 6, cy + 5), f"{tid} {f:.3f} seg {info['seg']}/{info['N']}", fill="#7a4e32")
                p = os.path.join(a.out, f"props-{tid}-views.png"); sheet.save(p); print("views", p)
        for e in b.take_events():
            if e.get("method") == "Runtime.exceptionThrown":
                errs.append(e["params"]["exceptionDetails"].get("exception", {}).get("description", "error")[:200])
    finally:
        b.close(); srv.shutdown()
    for e in errs: print("PAGE ERROR", e)


if __name__ == "__main__":
    main()
