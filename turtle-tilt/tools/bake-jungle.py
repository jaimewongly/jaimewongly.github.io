"""Bake Turtle Tilt's jungle backdrop into pictures.

    python turtle-tilt/tools/bake-jungle.py

Serves the repo, draws every part of tools/bake-jungle.html in one headless browser at 2x, and writes
turtle-tilt/img/*.webp plus turtle-tilt/js/jungle.js (the sizes and places the game needs). Re-run after a plant
redraw in house/js/plants*.js. Needs Pillow. Nothing here ships a live plant drawing: the game only places the pictures.
"""
import base64, io, json, os, sys, time
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
GAME = HERE.parent
REPO = GAME.parent
sys.path.insert(0, str(REPO / "tools" / "smoke")); sys.path.insert(0, str(REPO / "tools"))
from cdp import Browser, find_browser   # noqa: E402
from serve import serve                  # noqa: E402

WASH = (0x14, 0x38, 0x2C)
S = 2


def shot(b, url, name, w, h):
    b.cmd("Emulation.setDeviceMetricsOverride", width=int(w), height=int(h), deviceScaleFactor=S, mobile=False)
    b.cmd("Emulation.setDefaultBackgroundColorOverride", color=dict(r=0, g=0, b=0, a=0))
    b.cmd("Page.navigate", url=f"{url}turtle-tilt/tools/bake-jungle.html?part={name}")
    for _ in range(40):
        time.sleep(0.25)
        if b.js("!!document.querySelector('svg') && document.readyState==='complete'"):
            break
    time.sleep(0.3)
    r = b.cmd("Page.captureScreenshot", format="png", captureBeyondViewport=False)
    return Image.open(io.BytesIO(base64.b64decode(r["data"]))).convert("RGBA")


def washed(im):
    """the plant with the meadow's/roof's dark wash over it (alpha kept), so a swaying sprite matches the static layers"""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, bb, a = px[x, y]
            if a:
                px[x, y] = (round(r * 0.66 + WASH[0] * 0.34), round(g * 0.66 + WASH[1] * 0.34), round(bb * 0.66 + WASH[2] * 0.34), a)
    return im


def main():
    out_img = GAME / "img"; out_img.mkdir(exist_ok=True)
    with serve(str(REPO)) as url:
        b = Browser(find_browser())
        try:
            b.cmd("Page.navigate", url=f"{url}turtle-tilt/tools/bake-jungle.html"); time.sleep(2.5)
            meta = b.js("JSON.stringify(BAKE.meta)"); meta = json.loads(meta)
            files = {}
            for p in meta["parts"]:
                if p["name"].startswith("sp:"):
                    continue
                im = shot(b, url, p["name"], p["W"], p["H"])
                assert im.size == (p["W"] * S, round(p["H"] * S)) or abs(im.size[1] - p["H"] * S) <= 1, (p, im.size)
                fn = f"img/jg-{p['name']}.webp"
                if p["name"] == "wall":
                    im.convert("RGB").save(GAME / fn, "WEBP", quality=80, method=6)
                elif "-bg-" in p["name"]:
                    im.convert("RGB").save(GAME / fn, "WEBP", quality=82, method=6)
                else:
                    im.save(GAME / fn, "WEBP", quality=82, alpha_quality=92, method=6)
                files[p["name"]] = [fn, p["W"], p["H"], os.path.getsize(GAME / fn)]
                print(p["name"], files[p["name"]][3] // 1024, "KB")
            # the sprites: crop to the drawing, wash the standing ones, pack into one sheet
            crops = []
            for sp in meta["sprites"]:
                im = shot(b, url, "sp:" + sp["key"], meta["SW"], meta["SH"])
                if sp["wash"]:
                    im = washed(im)
                bb = im.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
                pad = 2
                l, t, r, btm = max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)
                crops.append((sp, im.crop((l, t, r, btm)), l, t))
        finally:
            b.close()
    # shelf-pack (2x pixels), width 2048
    AW = 2048
    order = sorted(range(len(crops)), key=lambda i: -crops[i][1].height)
    x = y = rowh = 0; pos = {}
    for i in order:
        im = crops[i][1]
        if x + im.width > AW:
            x = 0; y += rowh + 2; rowh = 0
        pos[i] = (x, y); x += im.width + 2; rowh = max(rowh, im.height)
    AH = y + rowh
    atlas = Image.new("RGBA", (AW, AH), (0, 0, 0, 0))
    for i, (sp, im, l, t) in enumerate(crops):
        atlas.paste(im, pos[i])
    atlas.save(GAME / "img/jg-sprites.webp", "WEBP", quality=84, alpha_quality=92, method=6)
    print("sprites", os.path.getsize(GAME / "img/jg-sprites.webp") // 1024, "KB", atlas.size)
    cut = {}
    for i, (sp, im, l, t) in enumerate(crops):
        ax, ay = sp["anchor"]
        # design-pixel box of the sprite relative to its anchor, its atlas rect, and the anchor inside the box
        cut[sp["key"]] = dict(dx=round(l / S - ax, 1), dy=round(t / S - ay, 1), w=round(im.width / S, 1), h=round(im.height / S, 1), ax=pos[i][0], ay=pos[i][1])
    J = dict(v=1, S=S, atlas=["img/jg-sprites.webp", AW // S, AH // S], wall=files["wall"][0],
             roof=dict(H=meta["HR"], B=meta["BR"], foot=meta["FOOT0"]), mead=dict(B=meta["BM"], above=meta["HM_ABOVE"], below=meta["HM_BELOW"], band=meta["BAND0"]))
    for v in ("n", "w"):
        J[v] = dict(W=meta["VARS"][v],
                    roofBg=files[f"r-bg-{v}"][0], roofFront=files[f"r-front-{v}"][0], meadBg=files[f"m-bg-{v}"][0], meadFront=files[f"m-front-{v}"][0],
                    roofSp=[dict(c=cut[p["s"]], cx=p["cx"], y=p["y"], d=p["delay"]) for p in meta["place"]["roof"][v]],
                    meadSp=[dict(c=cut[p["s"]], cx=p["cx"], y=p["y"], d=p["delay"]) for p in meta["place"]["mead"][v]],
                    leaves=meta["leaves"][v])
    js = ("/* Turtle Tilt: where the baked jungle pictures go (written by tools/bake-jungle.py from tools/bake-jungle.html; do not edit).\n"
          " * Every number is in design pixels of a 390x844 phone; the game scales the bands to the screen. */\n"
          "window.JUNGLE = " + json.dumps(J, separators=(",", ":")) + ";\n")
    (GAME / "js/jungle.js").write_text(js, encoding="utf-8", newline="")
    print("wrote js/jungle.js", len(js), "bytes")


if __name__ == "__main__":
    main()
