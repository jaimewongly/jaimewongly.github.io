"""Toot Toot Rally track-card pictures: the picture on each course's card in the Single Race picker ("Where to?") is a
real in-game view of that course at its showpiece spot (SPOTS below), baked once into racer/img/cards/<id>.webp.
  python racer/tools/card_shots.py                 # bake all 20 into racer/img/cards/
  python racer/tools/card_shots.py --only moon,sea # just these
  python racer/tools/card_shots.py --survey out/   # a sheet per track of 16 spots round the lap, to choose SPOTS from
Serves the repo itself on --port (127.0.0.1), drives one headless Edge on --port+1 (tools/smoke/cdp.py). The capture
helper (card-shot.js) empties the road, hides your kart and the HUD, parks the camera at the spot and draws one frame.
After a new art pass on a course, re-run it (and bump the racer CACHE so phones fetch the new pictures)."""
import argparse, base64, functools, http.server, io, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser
from PIL import Image, ImageDraw

# track id -> (how far round the lap 0..1, across the road -1..1[, camera raised this many times]): picked from --survey sheets, the landmark in view
SPOTS = {
    "garden": (0.120, 0.0),    # the big windmill gate ahead, windmills on the hills
    "harbour": (0.320, 0.0),   # onto the boardwalk: the harbour bridge, a sailboat, bunting
    "west": (0.115, 0.0),      # the Big Boot boot store on the flats
    "fair": (0.170, 0.0),      # the Big Wheel and the circus tents
    "mountain": (0.125, 0.0),  # the lake boardwalk under the snowy peaks
    "sky": (0.950, 0.0),       # the drawbridge up to the castle in the clouds
    "treetop": (0.500, 0.0),   # the rope bridge between the tree houses
    "jungle": (0.370, 0.0),    # the Great Tree's root arch, where the spiral climb starts
    "pasta": (0.500, 0.0),     # between the lasagne towers
    "pancake": (0.370, 0.0),   # on the waffle in the syrup lake: Pancake Peak and the falls ahead
    "dessert": (0.375, 0.0),   # the layer-cake mountain ahead
    "farm": (0.250, 0.0),      # the corn maze gate
    "blossom": (0.125, 0.0),   # the blossom tunnel
    "volcano": (0.490, 0.0),   # the volcano tunnel's tiki mouth
    "pirate": (0.760, 0.0),    # the pirate ship you drive through
    "sea": (0.180, 0.0),       # the glass tunnel, whales and a turtle overhead
    "mine": (0.312, 0.0),      # the giant geode ahead
    "snow": (0.290, 0.0),      # the giant holiday tree, the ice arch, the yeti peeking over the hills
    "city": (0.312, 0.0),      # the clock tower and the fireworks
    "moon": (0.345, 0.0, 3.0), # the giant ringed planet, its rings sweeping round it under the road (camera 3x higher)
    "library": (0.620, 0.0),   # across the giant open book to the pop-up castle and its dragon
    "room": (0.615, 0.0),      # ROOM: Lion's Lookout on the quilt, the pillows and the stuffy (the default room: a card can't know yours)
    "town": (0.512, 0.0),      # [track-town] the castle gate across the moat and its drawbridge (baked in summer daytime: ?season=summer&time=day)
    "hamster": (0.512, 0.0),   # [hamster] down the clear tube to the giant wheel and its runner (a test track)
    "hoodoo": (0.386, 0.0),    # HOODOO: up the Brachiosaurus's neck toward his head (test track)
    "splash": (0.045, 0.0),    # SPLASH: the slide tower ahead, its tangled tubes, palms and a mushroom fountain (cup 7)
    "clock": (0.79, 0.3),    # Tick Tock Speedway: round the bend to the open gold lid, the numerals, the bow over the start
    "beanstalk": (0.07, 0.0),  # [beanstalk] through the pea-pod tunnel, the beanstalk rising behind
}
VW, VH = 800, 560           # the game's view while capturing; the card is a 200:112 band of it (CROP_Y down), less bare road
CROP_Y, CROP_H = 34, 448
OUT_W, OUT_H = 500, 280     # the baked picture (sharp on a phone's card, ~25 KB as webp)
HIDE = ".hud, #touch, .screen { display: none !important; }"


def wait_ready(b):
    for _ in range(400):
        time.sleep(0.25)
        try:
            if b.js("window.__racer && __racer.state") not in (None, "loading"): return
        except Exception: pass
    raise SystemExit("the racer did not load")


def grab(b, idv, frac, x, raise_=None):
    o = json.dumps({"raise": raise_} if raise_ else {})
    info = b.js(f"JSON.stringify(CARD_SHOT({json.dumps(idv)}, {frac}, {x}, {o}))", timeout=120)
    r = b.cmd("Page.captureScreenshot", format="png", clip=dict(x=0, y=CROP_Y, width=VW, height=CROP_H, scale=1))
    return Image.open(io.BytesIO(base64.b64decode(r["data"]))).convert("RGB"), json.loads(info)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--port", type=int, default=9620); ap.add_argument("--only"); ap.add_argument("--survey")
    ap.add_argument("--points", type=int, default=16); ap.add_argument("--x", type=float, default=0.0); ap.add_argument("--raise", dest="raise_", type=float)
    ap.add_argument("--fracs", help="with --survey: these spots (0..1, comma-separated) instead of --points even ones, or JSON {id: [spots]}")
    a = ap.parse_args()
    plan = json.loads(a.fracs) if a.fracs and a.fracs.startswith("{") else None   # {"moon": [0.36, 0.38], ...}
    ids = list(plan) if plan else a.only.split(",") if a.only else list(SPOTS)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = Browser(find_browser(), port=a.port + 1)
    errs = []
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=VW, height=VH, deviceScaleFactor=1, mobile=False)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/racer/index.html?track=garden&demo&nosw")
        wait_ready(b); time.sleep(0.5)
        b.js(f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(HIDE)}; document.head.appendChild(s); }})()")
        b.js(open(os.path.join(HERE, "card-shot.js"), encoding="utf-8").read())
        out = os.path.join(ROOT, "racer", "img", "cards")
        for idv in ids:
            if a.survey:
                os.makedirs(a.survey, exist_ok=True)
                fr = plan[idv] if plan else [float(v) for v in a.fracs.split(",")] if a.fracs else [i / a.points for i in range(a.points)]
                tw, th, cols = 400, 224, 4; rows = -(-len(fr) // cols)
                sheet = Image.new("RGB", (cols * tw, rows * (th + 18)), "#fff3e4"); dr = ImageDraw.Draw(sheet)
                for i, f in enumerate(fr):
                    im, info = grab(b, idv, f, a.x, a.raise_)
                    cx, cy = (i % cols) * tw, (i // cols) * (th + 18)
                    sheet.paste(im.resize((tw, th), Image.LANCZOS), (cx, cy + 18)); dr.text((cx + 4, cy + 3), f"{idv} {f:.3f} seg {info['seg']}/{info['N']}", fill="#7a4e32")
                sheet.save(os.path.join(a.survey, f"{idv}{'-fine' if a.fracs else ''}.jpg"), quality=82); print("survey", idv)
            else:
                f, x, *more = SPOTS[idv]; im, info = grab(b, idv, f, x, more[0] if more else None)
                p = os.path.join(out, idv + ".webp")
                im.resize((OUT_W, OUT_H), Image.LANCZOS).save(p, "WEBP", quality=80, method=6)
                print(f"{idv:<10} {f:.3f} x {x:+.2f}  seg {info['seg']}/{info['N']}  {os.path.getsize(p) // 1024} KB")
        for e in b.take_events():
            if e.get("method") == "Runtime.exceptionThrown":
                errs.append(e["params"]["exceptionDetails"].get("exception", {}).get("description", "error")[:200])
    finally:
        b.close(); srv.shutdown()
    for e in errs: print("PAGE ERROR", e)


if __name__ == "__main__":
    main()
