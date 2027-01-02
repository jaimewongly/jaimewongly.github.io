"""Seasonal cards and postcards: bake their pictures into arcade/img/letters/ (js/letters-cards.js shows them).

    python arcade/tools/letters/make_letter_art.py                  # everything
    python arcade/tools/letters/make_letter_art.py --only cards     # just the card fronts ("posts" for the postcards,
                                                                     # or ids: post-moon,card-spring-daisy)
    python arcade/tools/letters/make_letter_art.py --survey out/    # a sheet of crop choices per postcard (to pick SPOT)

Card fronts: the scenes drawn in card-scenes-a.js / -b.js / -c.js / -h.js (the holiday cards) / -t.js (Typhoon) (680 x 480), baked at 1.5x to card-<scene>.webp.
The friend and the greeting are NOT baked: letters-cards.js lays them over live, so a friend wears their closet outfit.
Postcard pictures: each place's own art, taken from the game with one headless Edge:
  racer:<track>     a Toot Toot Rally course at its card spot (racer/tools/card_shots.py SPOTS; card-shot.js empties
                    the road and parks the camera), the HUD hidden
  room:<id>         a town room (arcade/room.html?b=<id>), its buttons and pills hidden
  museum:<room>     a museum room (arcade/museum.html#<room>), its header and chips hidden
  jazz:<look>       a Jazz Jam venue's stage drawing (jazz-jam/img/stage-<look>.svg), the solo tags hidden
  game:<id>         a game's own postcard (js/letters-postcards.js): its scene, or its backdrop with its cover board
                    (the recipes are in game_shots.py)
SPOT below picks the band of each picture (top of the crop as a fraction of the scene's height, and how wide).
Serves the repo itself on --port (127.0.0.1) and drives one Edge on --port+1 (tools/smoke/cdp.py).
Re-run after a redraw of a place, then bump the town's ?v for letters-cards.js and the arcade CACHE."""
import argparse, base64, functools, http.server, io, json, os, re, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke")); sys.path.insert(0, os.path.join(ROOT, "racer", "tools"))
from cdp import Browser, find_browser  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402
from card_shots import SPOTS as RACER_SPOTS  # noqa: E402

OUT = os.path.join(ROOT, "arcade", "img", "letters")
PW, PH = 966, 618          # a postcard picture (the 644 x 412 window, at 1.5x)
CW, CH = 1020, 720         # a card front (680 x 480 at 1.5x)
# where each postcard's band sits: (top as a fraction of the scene's height, width as a fraction of the scene's width)
SPOT = {
    "room:castle2": (0.47, 1.0), "room:harbour2": (0.12, 1.0), "room:observatory2": (0.42, 1.0), "room:station2": (0.28, 1.0),
    "room:fair2": (0.08, 1.0), "room:booknook2": (0.30, 1.0),
    "room:conservatory": (0.30, 1.0),
    "jazz:ska": (0.215, 1.0),
}
HIDE_ROOM = ".rm-actpin, .rm-say, .rm-top, .rm-bar, .rm-picks, .rm-act, .rm-pill, header, nav, [class*='pill'], [class*='chip'], .rm-tabs, .rm-opts { display: none !important; }"
HIDE_MUSEUM = "header, .mu-top, .mu-chips, .mu-chip, .mu-floor, .mu-scroll, .mu-hint, [class*='chip'], .mu-all, .mu-tip, .mu-note, .mu-bubble { display: none !important; }"


def posts():
    src = "".join(open(os.path.join(ROOT, "arcade", "js", n), encoding="utf-8").read() for n in ("letters-cards.js", "letters-postcards.js")
                  if os.path.exists(os.path.join(ROOT, "arcade", "js", n)))
    return re.findall(r'\{ id: "(post-[^"]+)", f: "[^"]+",.*?src: "([^"]+)"', src)


def scenes():
    out = []
    for n in ("card-scenes-a.js", "card-scenes-b.js", "card-scenes-c.js", "card-scenes-h.js", "card-scenes-t.js"):
        p = os.path.join(HERE, n)
        if os.path.exists(p): out += re.findall(r'S\["([a-z0-9-]+)"\]\s*=', open(p, encoding="utf-8").read())
    return out


def wait(b, expr, n=200):
    for _ in range(n):
        time.sleep(0.15)
        try:
            if b.js(expr): return True
        except Exception: pass
    return False


def png(b, clip):
    r = b.cmd("Page.captureScreenshot", format="png", clip=clip, captureBeyondViewport=True, timeout=60)
    return Image.open(io.BytesIO(base64.b64decode(r["data"]))).convert("RGB")


def band(im, top, wf):
    """the postcard band of a whole-scene picture: wf of its width, 644:412 tall, from top (a fraction of its height)"""
    W, H = im.size; w = W * wf; h = w * 412 / 644
    x0 = (W - w) / 2; y0 = min(max(0, top * H), H - h)
    return im.crop((int(x0), int(y0), int(x0 + w), int(y0 + h)))


def page(b, url, w, h, dpr):
    b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dpr, mobile=False)
    b.cmd("Page.navigate", url=url)
    wait(b, "document.readyState === 'complete'")
    time.sleep(1.2)


def style(b, css):
    b.js(f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(css)}; document.head.appendChild(s); }})()")


def rect(b, sel):
    r = b.js(f"JSON.stringify((() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height]; }})())")
    return json.loads(r) if r else None


def shoot(b, base, src):
    kind, what = src.split(":")
    if kind == "game":
        import game_shots
        return game_shots.shoot(b, base, what)
    if kind == "racer":
        page(b, f"{base}/racer/index.html?track={what}&demo&nosw", 800, 560, 2)
        wait(b, "window.__racer && __racer.state && __racer.state !== 'loading'", 400)
        style(b, ".hud, #touch, .screen { display: none !important; }")
        b.js(open(os.path.join(ROOT, "racer", "tools", "card-shot.js"), encoding="utf-8").read())
        f, x, *more = RACER_SPOTS[what]
        o = json.dumps({"raise": more[0]} if more else {})
        b.js(f"JSON.stringify(CARD_SHOT({json.dumps(what)}, {f}, {x}, {o}))", timeout=120)
        w = 560; h = w * 412 / 644   # the horizon and the landmark, not a lot of bare road
        return png(b, dict(x=(800 - w) / 2, y=14, width=w, height=h, scale=1))
    if kind == "room":
        page(b, f"{base}/arcade/room.html?b={what}", 390, 844, 3)
        style(b, HIDE_ROOM + " button { visibility: hidden !important; }")
        time.sleep(0.6)
        r = rect(b, "svg[viewBox]:not([width='24'])") or [0, 0, 390, 600]
        sel = b.js("(() => { let best = null, a = 0; document.querySelectorAll('svg').forEach((s) => { const r = s.getBoundingClientRect(); if (r.width * r.height > a) { a = r.width * r.height; best = s; } }); best.id = best.id || 'lc-scene'; return '#' + best.id; })()")
        r = rect(b, sel)
        return png(b, dict(x=r[0], y=r[1], width=r[2], height=r[3], scale=1))
    if kind == "museum":
        page(b, f"{base}/arcade/museum.html#{what}", 390, 844, 3)
        # a full collection to show (this browser's own fresh profile; nothing of hers is touched)
        if what == "conservatory":
            wait(b, "window.PLANT_REWARD && 1"); time.sleep(2.5)
            b.js("(() => { for (let i = 0; i < 120; i++) { try { PLANT_REWARD.give(); } catch (e) {} } return 1; })()")
            b.cmd("Page.reload"); wait(b, "document.readyState === 'complete'")
        time.sleep(3.5)
        style(b, HIDE_MUSEUM)
        sel = b.js("(() => { let best = null, a = 0; document.querySelectorAll('svg, canvas').forEach((s) => { const r = s.getBoundingClientRect(); if (r.width * r.height > a) { a = r.width * r.height; best = s; } }); best.id = best.id || 'lc-scene'; return '#' + best.id; })()")
        r = rect(b, sel)
        return png(b, dict(x=r[0], y=r[1], width=r[2], height=min(r[3], 4000), scale=1))
    if kind == "jazz":
        html = f"<!DOCTYPE html><body style='margin:0;background:#3a2a26'><style>.jz-solo,.jz-tag,.b-sad,.jv-b,.jz-fans .b-sad{{display:none!important}}</style><div id='s' style='width:390px'></div><script>fetch('/jazz-jam/img/stage-{what}.svg').then(r=>r.text()).then(t=>{{s.innerHTML=t;const v=s.querySelector('svg');v.setAttribute('width','390');v.removeAttribute('height');document.body.dataset.ok=1}})</script>"
        p = os.path.join(HERE, "_jazz.html"); open(p, "w", encoding="utf-8").write(html)
        page(b, f"{base}/arcade/tools/letters/_jazz.html", 390, 700, 3)
        wait(b, "document.body.dataset.ok")
        time.sleep(0.4)
        r = rect(b, "#s svg"); os.remove(p)
        return png(b, dict(x=r[0], y=r[1], width=r[2], height=r[3], scale=1))
    raise SystemExit("unknown source " + src)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--port", type=int, default=9640); ap.add_argument("--only"); ap.add_argument("--survey")
    a = ap.parse_args()
    want = set(a.only.split(",")) if a.only else None
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{a.port}"
    b = Browser(find_browser(), port=a.port + 1)
    os.makedirs(OUT, exist_ok=True)
    try:
        if not want or "cards" in want or any(w.startswith("card-") for w in want):
            page(b, f"{base}/arcade/tools/letters/card_scene_bake.html", CW, CH, 1)
            for sc in scenes():
                if want and "cards" not in want and f"card-{sc}" not in want: continue
                b.js(f"BAKE({json.dumps(sc)})"); time.sleep(0.25)
                im = png(b, dict(x=0, y=0, width=680, height=480, scale=CW / 680))
                p = os.path.join(OUT, f"card-{sc}.webp"); im.resize((CW, CH), Image.LANCZOS).save(p, "WEBP", quality=84, method=6)
                print(f"card-{sc:<16} {os.path.getsize(p) // 1024} KB")
        for pid, src in posts():
            if want and "posts" not in want and pid not in want: continue
            im = shoot(b, base, src)
            if a.survey:
                os.makedirs(a.survey, exist_ok=True)
                W, H = im.size; th = 520; sheet = Image.new("RGB", (int(W * th / H) + 20 + 5 * 330, th + 24), "#fff3e4"); dr = ImageDraw.Draw(sheet)
                sheet.paste(im.resize((int(W * th / H), th)), (0, 20))
                for i, t in enumerate([0.0, 0.15, 0.3, 0.45, 0.6]):
                    c = band(im, t, 1.0).resize((322, 206)); sheet.paste(c, (int(W * th / H) + 20 + i * 330, 20)); dr.text((int(W * th / H) + 20 + i * 330, 4), f"{t}", fill="#7a4e32")
                sheet.save(os.path.join(a.survey, pid + ".jpg"), quality=80); print("survey", pid); continue
            if src.startswith(("racer:", "game:")): c = im
            else: top, wf = SPOT.get(src, (0.3, 1.0)); c = band(im, top, wf)
            p = os.path.join(OUT, pid + ".webp"); c.resize((PW, PH), Image.LANCZOS).save(p, "WEBP", quality=82, method=6)
            print(f"{pid:<22} {src:<22} {os.path.getsize(p) // 1024} KB")
        for e in b.take_events():
            if e.get("method") == "Runtime.exceptionThrown":
                print("PAGE ERROR", e["params"]["exceptionDetails"].get("exception", {}).get("description", "error")[:200])
    finally:
        b.close(); srv.shutdown()


if __name__ == "__main__":
    main()
