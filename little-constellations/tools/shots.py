"""Castles in the Sky: phone screenshots for review (7x7 and 13x13 mid-game, and the win frames).

    python little-constellations/tools/shots.py <out-dir> [--gif]

Serves the repo with tools/serve.py, opens one headless browser at iPhone size (390 x 844, 2x), and saves
mid7.png, mid13.png and win1..win5.png (plus win.gif with --gif: 390 wide). Stops the browser and server itself."""
import base64, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(REPO, "tools")); sys.path.insert(0, os.path.join(REPO, "tools", "smoke"))
from serve import serve  # noqa: E402
import cdp  # noqa: E402

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
GIF = "--gif" in sys.argv

def shot(b, name):
    r = b.cmd("Page.captureScreenshot", format="png")
    p = os.path.join(out, name)
    with open(p, "wb") as f: f.write(base64.b64decode(r["data"]))
    return p

MID = """(() => { const A = HashiApp, gm = A.game, g = A.graph; const h = Hashi.hint(g, gm.counts.map(() => 0));
  let s = %d; const rnd = () => (s = (s * 16807) %% 2147483647) / 2147483647;
  h.answer.forEach((c, k) => { gm.counts[k] = c && rnd() < %f ? c : 0; });
  const d = gm.counts.findIndex((c) => c === 2); if (d >= 0) gm.counts[d] = 1;
  Theme.onChange(); return gm.counts.filter(Boolean).length; })()"""

with serve(REPO) as url:
    b = cdp.Browser(cdp.find_browser(), 9411)
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=2, mobile=True)
        def open_size(size, seed):
            b.cmd("Page.navigate", url=url + "/little-constellations/")
            time.sleep(1.2)
            b.js(f"localStorage.setItem('hashi-bridges.v1', JSON.stringify({{size:{size}, diff:'medium', seenHow:true, games:{{}}, best:{{}}}}))")
            b.cmd("Page.navigate", url=url + "/little-constellations/")
            for _ in range(60):
                time.sleep(0.25)
                if b.js("!!(window.HashiApp && HashiApp.game && document.getElementById('loading').hidden)"): break
            time.sleep(0.5)
            b.js(f"document.querySelector('[data-size=\\'{size}\\']').click()")
            for _ in range(60):
                time.sleep(0.25)
                if b.js(f"HashiApp.game && HashiApp.game.puzzle.w === {size} && document.getElementById('loading').hidden"): break
            time.sleep(0.8)
        open_size(7, 0)
        b.js(MID % (5, 0.6)); time.sleep(0.6); shot(b, "mid7.png")
        open_size(13, 0)
        b.js(MID % (11, 0.58)); time.sleep(0.6); shot(b, "mid13.png")
        open_size(7, 0)
        b.js("__stars.solveIt()")
        t0 = time.time(); marks = [0.9, 2.9, 4.6, 6.4, 7.6]; frames = []
        if GIF:
            k = 0
            while time.time() - t0 < 8.2:
                frames.append(shot(b, f"gif{k:03d}.png")); k += 1
                time.sleep(0.12)
        else:
            for i, m in enumerate(marks):
                while time.time() - t0 < m: time.sleep(0.02)
                shot(b, f"win{i + 1}.png")
        if GIF:
            from PIL import Image
            ims = [Image.open(p).convert("RGB").resize((390, 844)) for p in frames]
            ims = [im.quantize(colors=128) for im in ims]
            ims[0].save(os.path.join(out, "win.gif"), save_all=True, append_images=ims[1:], duration=180, loop=0, optimize=True)
            for p in frames: os.remove(p)
        print("errors:", b.js("(window.__errs||[]).length"))
    finally:
        b.close()
print("done", out)
