"""The zoom check: the play screen at phone size, plus close-ups, on one contact sheet.

At phone size a plain prop looks fine; Jaime zooms in with her eyes. So before a helper sends a sheet, it runs
this and looks at every close-up against the prop detail bar (handbook art-bar.md). A self-check, never a wait.

    python tools/smoke/zoomcheck.py carrot-patch
    python tools/smoke/zoomcheck.py carrot-patch --theme night --sizes iphone,ipad
    python tools/smoke/zoomcheck.py stuffy-sort --theme attic --compare teddy,lamp --out C:/somewhere/sheet.png
    python tools/smoke/zoomcheck.py lantern-festival --grid 4 --zoom 3

What it does, for each size:
- opens the game (clean slate, steady clock and dice, the first-visit help put away, as smoke.py does)
- with --theme NAME, clicks the game's look switch: the radio button whose data-look / data-theme is NAME, or whose
  aria-label or title contains it (house rule "Theme toggles"); it says so if there is no such button
- takes the whole screen, then re-renders a GRIDxGRID split of it at ZOOM times (a real re-render, as a retina
  zoom is, not blown-up pixels)
- a game may name its own prop regions instead: window.__zoomRegions = [{x, y, w, h, label}] in CSS pixels,
  or elements with a data-zoom="label" attribute. Those are cropped first, then the grid.
- --compare a,b,c adds the house library's drawings of those props (house/js/props.js + props-more.js, as house/props.html
  loads it) at the same zoom, on a light and a dark wall, so the crops can be held against the library.

One sheet PNG per run (default tools/smoke/out/zoom/<game>[-theme].png; --out to choose). One headless browser and
one local web server on random high ports, both stopped at the end. Needs Pillow.
"""
import argparse, base64, io, json, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cdp  # noqa: E402
import smoke  # noqa: E402

SIZES = {s[0]: s for s in smoke.SIZES}

# The look switch: a radio button for that look, clicked the way a player would.
THEME = """((t) => { t = t.toLowerCase();
  const bs = [...document.querySelectorAll('[role=radio], button')].filter((b) => b.offsetParent !== null || b.getClientRects().length);
  const hit = bs.find((b) => [b.dataset.look, b.dataset.theme].some((v) => v && v.toLowerCase() === t))
    || bs.find((b) => (b.getAttribute('role') === 'radio') && ((b.getAttribute('aria-label') || '') + ' ' + (b.title || '')).toLowerCase().includes(t));
  if (!hit) return '';
  hit.click(); return hit.getAttribute('aria-label') || hit.title || t; })(%s)"""

REGIONS = """(() => { const out = [];
  for (const r of (window.__zoomRegions || [])) out.push({ x: +r.x, y: +r.y, w: +r.w, h: +r.h, label: String(r.label || 'region') });
  document.querySelectorAll('[data-zoom]').forEach((e) => { const b = e.getBoundingClientRect();
    if (b.width > 4 && b.height > 4 && b.bottom > 0 && b.top < innerHeight) out.push({ x: b.left, y: b.top, w: b.width, h: b.height, label: e.dataset.zoom || 'prop' }); });
  return out.slice(0, 24); })()"""

# Draw the asked-for props straight from the library, big, on a light and a dark wall (house/props.html's colours).
PROPS = """((names, px) => { const P = window.HOUSE_PROPS; if (!P) return { missing: names, have: [] };
  const known = new Set(P.names()), have = names.filter((n) => known.has(n));
  document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;padding:0;background:#efe4cc';
  const box = document.createElement('div'); box.id = 'zc'; box.style.cssText = 'display:inline-flex;flex-direction:column;gap:8px;padding:8px';
  for (const n of have) { const i = P.info(n); let row = '';
    for (const bg of ['#ece0c4', '#3f3a33']) for (let v = 0; v < (i.variants || 1); v++)
      row += `<div style="background:${bg};border-radius:10px;padding:6px"><svg width="${px}" height="${px}" viewBox="-20 -40 40 40" style="overflow:visible">${P.svg(n, { variant: v })}</svg></div>`;
    box.insertAdjacentHTML('beforeend', `<div data-name="${n}" style="display:flex;gap:6px;align-items:flex-end;font:600 13px Fredoka,system-ui,sans-serif;color:#5a3e2a"><div style="width:90px">${n}</div>${row}</div>`); }
  document.body.appendChild(box);
  return { missing: names.filter((n) => !known.has(n)), have,
    rows: [...box.children].map((e) => { const b = e.getBoundingClientRect(); return { name: e.dataset.name, x: b.left, y: b.top, w: b.width, h: b.height }; }) }; })(%s, %d)"""


def png(b, clip=None, scale=1):
    p = dict(format="png")
    if clip:
        p["clip"] = dict(x=clip[0], y=clip[1], width=clip[2], height=clip[3], scale=scale)
    from PIL import Image
    return Image.open(io.BytesIO(base64.b64decode(b.cmd("Page.captureScreenshot", timeout=60, **p)["data"]))).convert("RGB")


def open_game(chk, path, size, theme):
    """The game's play screen at this size: a first visit, the help put away, then a second visit (as smoke.py's 'again')."""
    b, st = chk.b, dict(errors=[], failed=[], open={}, quiet=time.time(), loaded=None)
    sname, w, h, dpr = size
    b.cmd("Page.navigate", url="about:blank"); time.sleep(0.15)
    b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dpr, mobile=True)
    b.cmd("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    b.cmd("Storage.clearDataForOrigin", origin=chk.base.rstrip("/"), storageTypes="all")
    url = f"{chk.base}/{path}/"

    def load():
        st["loaded"] = None
        b.cmd("Page.navigate", url=url); t0 = time.time()
        while not st["loaded"] and time.time() - t0 < 25:
            chk._wait(st, 0.1)
        chk._wait(st, 1.5)
        while (st["open"] or time.time() - st["quiet"] < 0.5) and time.time() - t0 < 12:
            chk._wait(st, 0.1)
        b.js(smoke.SHUT_DIALOGS); chk._wait(st, 0.5)

    load(); load()
    note = ""
    if theme:
        hit = b.js(THEME % json.dumps(theme))
        note = f"look: {hit}" if hit else f"no look switch for '{theme}' found: this is the default look"
        chk._wait(st, 1.5); b.js(smoke.SHUT_DIALOGS); chk._wait(st, 0.4)
    # the house "Tap anywhere to bring the sound back" reminder only shows because the robot never taps: hide it
    b.js("(() => { const s = document.createElement('style'); s.textContent = '.house-wake{display:none!important}'; document.head.appendChild(s); return 1; })()")
    # hold animations still for the pictures (a frame mid-tween is not what a player stares at)
    b.cmd("Animation.enable"); b.cmd("Animation.setPlaybackRate", playbackRate=0)
    return note, st["errors"]


def label(img, text, sub=""):
    from PIL import Image, ImageDraw, ImageFont
    try:
        f = ImageFont.truetype("arialbd.ttf", 22); fs = ImageFont.truetype("arial.ttf", 16)
    except OSError:
        f = fs = ImageFont.load_default()
    out = Image.new("RGB", (img.width, img.height + (52 if sub else 32)), "#2b2420")
    d = ImageDraw.Draw(out); d.text((8, 4), text, fill="#f5ecd6", font=f)
    if sub: d.text((8, 30), sub, fill="#c9b99a", font=fs)
    out.paste(img, (0, out.height - img.height)); return out


def fit(img, longest):
    s = min(1, longest / max(img.size))
    return img if s == 1 else img.resize((round(img.width * s), round(img.height * s)))


def sheet(rows, title, path):
    """rows: lists of PIL images; each row laid out left to right, wrapping at 2400 px."""
    from PIL import Image, ImageDraw, ImageFont
    MAXW, GAP = 2400, 12
    lines = []
    for r in rows:
        line, w = [], 0
        for im in r:
            if line and w + im.width + GAP > MAXW:
                lines.append(line); line, w = [], 0
            line.append(im); w += im.width + GAP
        if line: lines.append(line)
    W = max(sum(i.width for i in l) + GAP * (len(l) + 1) for l in lines)
    H = 50 + sum(max(i.height for i in l) + GAP for l in lines) + GAP
    out = Image.new("RGB", (W, H), "#1c1815"); d = ImageDraw.Draw(out)
    try: f = ImageFont.truetype("arialbd.ttf", 26)
    except OSError: f = ImageFont.load_default()
    d.text((GAP, 12), title, fill="#ffd36a", font=f)
    y = 50
    for l in lines:
        x = GAP
        for im in l:
            out.paste(im, (x, y)); x += im.width + GAP
        y += max(i.height for i in l) + GAP
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    out.save(path, optimize=True)
    return out.size


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("game", help="the game's folder / URL path, e.g. carrot-patch")
    ap.add_argument("--theme", help="the look to switch to first (e.g. night, manor, attic)")
    ap.add_argument("--sizes", default="iphone", help="comma list of " + ",".join(SIZES))
    ap.add_argument("--grid", type=int, default=3, help="split the screen GRIDxGRID (default 3)")
    ap.add_argument("--zoom", type=float, default=3, help="close-up magnification (default 3)")
    ap.add_argument("--compare", default="", help="comma list of house prop names to draw beside the crops")
    ap.add_argument("--out", help="the sheet PNG (default tools/smoke/out/zoom/<game>[-theme].png)")
    ap.add_argument("--edge", help="path to Edge or Chrome")
    a = ap.parse_args()
    try:
        import PIL  # noqa: F401
    except ImportError:
        sys.exit("Needs Pillow: pip install pillow")
    sizes = [SIZES[s.strip()] for s in a.sizes.split(",") if s.strip()]
    folder = os.path.join(smoke.REPO, a.game)
    if not os.path.isfile(os.path.join(folder, "index.html")):
        sys.exit(f"No {a.game}/index.html in {smoke.REPO}")
    out = a.out or os.path.join(HERE, "out", "zoom", a.game + (f"-{a.theme}" if a.theme else "") + ".png")

    srv = smoke.start_server({a.game: folder}, smoke.free_port())
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    b = cdp.Browser(cdp.find_browser(a.edge), port=smoke.free_port())
    rows, notes = [], []
    try:
        b.cmd("Page.addScriptToEvaluateOnNewDocument", source=smoke.STEADY)
        chk = smoke.Checker(b, base, None)
        crop_px = 0
        for size in sizes:
            sname, w, h, dpr = size
            note, errs = open_game(chk, a.game, size, a.theme)
            if note: notes.append(f"{sname}: {note}")
            if errs: notes.append(f"{sname}: {len(errs)} console error(s): {errs[0][:120]}")
            whole = png(b)
            # the close-ups: the same screen drawn again ZOOM times sharper (vectors and canvases re-render, as a
            # retina zoom does), then cut up; every ninth then shows as big as the whole phone screen did
            b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=a.zoom, mobile=True)
            time.sleep(1.2); b.js(smoke.SHUT_DIALOGS)
            big = png(b)
            b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dpr, mobile=True)
            k = big.width / w
            cw, ch = w / a.grid, h / a.grid
            crops = [(r["x"], r["y"], r["w"], r["h"], r["label"]) for r in (b.js(REGIONS) or [])]
            crops += [(c * cw, r * ch, cw, ch, f"r{r + 1} c{c + 1}") for r in range(a.grid) for c in range(a.grid)]
            imgs = []
            for x, y, cw2, ch2, lab in crops:
                x, y = max(0, x), max(0, y); cw2, ch2 = min(cw2, w - x), min(ch2, h - y)
                if cw2 < 4 or ch2 < 4: continue
                im = fit(big.crop((round(x * k), round(y * k), round((x + cw2) * k), round((y + ch2) * k))), 1400)
                crop_px = max(crop_px, im.height)
                imgs.append(label(im, f"{lab}  x{a.zoom:g}"))
            shown = fit(whole, max(crop_px, 600))
            rows.append([label(shown, f"{a.game} {a.theme or ''} {sname} {w}x{h}".replace("  ", " "), "as on the device")] + imgs)
        names = [n.strip() for n in a.compare.split(",") if n.strip()]
        if names:
            b.cmd("Emulation.setDeviceMetricsOverride", width=1600, height=1200, deviceScaleFactor=1, mobile=False)
            b.cmd("Page.navigate", url=f"{base}/house/props.html"); time.sleep(1.5)
            px = round(96 * a.zoom / 2)
            r = b.js(PROPS % (json.dumps(names), px)) or {}
            if r.get("missing"): notes.append("not in house/js/props*.js: " + ", ".join(r["missing"]))
            time.sleep(0.3)
            lib = [label(png(b, (x["x"], x["y"], x["w"], x["h"]), 1), f"library: {x['name']}", "house/js/props*.js, every variant, light + dark wall") for x in r.get("rows", [])]
            if lib: rows.append(lib)
    finally:
        b.close(); srv.shutdown(); srv.server_close()
    W, H = sheet(rows, f"Zoom check: {a.game}" + (f" ({a.theme})" if a.theme else "") + f"  - compare every close-up with art-bar.md", out)
    print(f"zoomcheck: {out} ({W}x{H}, {sum(len(r) for r in rows)} pictures)")
    for n in notes: print("  note: " + n)


if __name__ == "__main__":
    main()
