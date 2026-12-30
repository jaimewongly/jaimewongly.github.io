"""Legs check (robot): every outfit with legs on every friend, bare feet, boots and sneakers (dress-up/tools/legs.html).

    python dress-up/tools/check_legs.py [--sheets OUTDIR] [--keys overalls,braces] [--who tumble,lion]

Prints every look where fur shows inside a leg (holes), one leg is filled less than the other, or fur shows between a
hem and a shoe top; exits 1 if any. --sheets saves a contact sheet per outfit (bad cells pink). One headless Edge and
one local web server, both stopped at the end.
"""
import argparse, base64, functools, http.server, json, os, socketserver, sys, threading, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser  # noqa: E402

HOLES, FILL_DIFF, GAP = 40, 0.04, 40   # px at 4x (16 px = one drawing unit square)


def bad(r):
    return r["holes"] > HOLES or abs(r["fillL"] - r["fillR"]) > FILL_DIFF or r["gap"] > GAP


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--sheets"); ap.add_argument("--keys"); ap.add_argument("--who"); ap.add_argument("--px", type=int, default=0); ap.add_argument("--show", help="friend:option:style-colour,... drawn big into --sheets/show.png, no checks"); ap.add_argument("--width", type=int, default=900)
    a = ap.parse_args()

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    with socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)) as srv:
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        b = Browser(find_browser(), port=9471)
        try:
            b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/dress-up/tools/legs.html")
            for _ in range(60):
                time.sleep(0.25)
                if b.js("!!window.LEGS"): break
            errs = b.js("window.ERRS")
            if errs: print("page errors:", errs)
            if a.show:
                looks = [x.split(":") for x in a.show.split(",")]
                html = "".join(f'<div class="cell">{{}}<br>{f}:{o}:{sh}</div>' for f, o, sh in looks)
                b.js("document.getElementById('root').innerHTML = '<div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr)\">' + " +
                     " + ".join(f"'<div class=\"cell\">' + LEGS.one({json.dumps(f)}, {json.dumps(o)}, {json.dumps(sh.split('-'))}, {a.px or 400}) + '<br>{f} {o} {sh}</div>'" for f, o, sh in looks) + " + '</div>'")
                time.sleep(0.4); h = b.js("document.documentElement.scrollHeight")
                b.cmd("Emulation.setDeviceMetricsOverride", width=a.width, height=int(h), deviceScaleFactor=1, mobile=False); time.sleep(0.4)
                r = b.cmd("Page.captureScreenshot", format="png", clip=dict(x=0, y=0, width=a.width, height=h, scale=1), captureBeyondViewport=True)
                os.makedirs(a.sheets, exist_ok=True)
                with open(os.path.join(a.sheets, "show.png"), "wb") as fh: fh.write(base64.b64decode(r["data"]))
                print("->", os.path.join(a.sheets, "show.png")); return
            keys = json.dumps(a.keys.split(",") if a.keys else None); who = json.dumps(a.who.split(",") if a.who else None)
            res = b.js(f"LEGS.run({keys}, {who})", timeout=1200)
            real = [] if os.environ.get("LEGS_QUICK") else b.js(f"LEGS.runReal({who})", timeout=3000)
            print(f"{len(real)} colourways checked in real colours")
            # in real colours a cloth the colour of the friend's fur (cream overalls on Jingles) reads as fur, so these are
            # only listed, to look at on the sheets; the magenta checks below are the pass / fail
            rbad = [r for r in real if r["holes"] > HOLES]
            if rbad: print(f"  {len(rbad)} look like fur in real colours (cloth close to the fur colour? check by eye):")
            for r in rbad:
                print(f"   look {r['f']:10} {r['opt']:20} {r['shoe']:15} holes {r['holes']:5} (L {r['holesL']} R {r['holesR']}) of {r['area']}")
            fails = [r for r in res if "error" in r or bad(r)]
            print(f"{len(res)} looks checked, {len(fails)} with a problem")
            for r in fails:
                print("  ", r.get("error") or f"{r['f']:10} {r['key']:13} {r['shoe']:15} holes {r['holes']:5}  fill L {r['fillL']:.3f} R {r['fillR']:.3f}  gap {r['gap']}")
            if a.sheets:
                os.makedirs(a.sheets, exist_ok=True)
                for k in (a.keys.split(",") if a.keys else b.js("Object.keys(LEGS.KINDS)")):
                    badmap = {f"{r['f']}|{r['shoe']}": 1 for r in fails if r.get("key") == k}
                    b.js(f"LEGS.sheet({json.dumps(k)}, {json.dumps(badmap)}, {who}, {a.px})")
                    w, h = b.js("[document.documentElement.scrollWidth, document.documentElement.scrollHeight]")
                    b.cmd("Emulation.setDeviceMetricsOverride", width=a.width, height=int(h), deviceScaleFactor=1, mobile=False)
                    time.sleep(0.4)
                    h = b.js("document.documentElement.scrollHeight")
                    r = b.cmd("Page.captureScreenshot", format="png", clip=dict(x=0, y=0, width=a.width, height=h, scale=1), captureBeyondViewport=True)
                    with open(os.path.join(a.sheets, f"legs-{k}.png"), "wb") as fh: fh.write(base64.b64decode(r["data"]))
                print("sheets ->", a.sheets)
        finally:
            b.close(); srv.shutdown()
    if os.environ.get("LEGS_DEBUG"):
        for r in fails[:6]: print(r["f"], r["key"], r["shoe"], [(x // 4 + 40, y // 4 + 150) for x, y in r["holeAt"][:40:3]])
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
