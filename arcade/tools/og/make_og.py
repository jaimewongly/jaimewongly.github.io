"""One standard share picture (1200x630) for every Cozy Arcade game.

Left: cream name plate (game name, the arcade blurb, a small Cozy Arcade tag).
Right: the game's square arcade tile. Background = the tile's own colour.
Renders each card with headless Edge from a tiny HTML page.
Usage: python make_og.py <out_dir> [id ...]
       python make_og.py --install [id ...]   writes each picture where its game's page points (og:image), the
                                              hidden games left alone; check with arcade/tools/covers/check_covers.py
"""
import os, re, sys, subprocess, html, base64
from PIL import Image

# the arcade folder this tool sits in (the one repo); COZY_ARCADE points it somewhere else
ARCADE = os.environ.get("COZY_ARCADE") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

src = open(os.path.join(ARCADE, "js/games.js"), encoding="utf-8").read()
# every game in games.js, one entry at a time (so a "fresh:" flag or a comment between the fields never hides a game,
# as it once hid Teacup Cryptics, Comfy Clues, Four's Company, Wobble Rock and Pixel Pals); theme variants share their game's picture
games = []
_starts = list(re.finditer(r'\{\s*id:\s*"', src))
for _n, _m in enumerate(_starts):
    _b = src[_m.start(): _starts[_n + 1].start() if _n + 1 < len(_starts) else len(src)]
    _f = lambda k: (re.search(r"\b" + k + r':\s*"((?:[^"\\]|\\.)*)"', _b) or [None, None])[1]
    if _f("id") and _f("img") and _f("blurb") and not any(g["id"] == _f("id") for g in games):
        games.append(dict(id=_f("id"), name=_f("name"), url=_f("url"), img=_f("img"), blurb=_f("blurb").replace('\\"', '"')))

def b64(path):
    return base64.b64encode(open(path, "rb").read()).decode()

icon = b64(os.path.join(ARCADE, "icons/icon-192.png"))

TEMPLATE = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=block" rel="stylesheet">
<style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:%(bg)s;font-family:Nunito,sans-serif;position:relative}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.55) 2.5px,transparent 3px);background-size:34px 34px}
.tile{position:absolute;left:612px;top:45px;width:540px;height:540px}
.plate{position:absolute;left:56px;top:50%%;transform:translateY(-50%%);width:500px;box-sizing:border-box;
 background:#fffaf0;border:5px solid #7a4e32;border-radius:30px;box-shadow:0 9px 0 #7a4e32;padding:34px 38px 30px}
h1{margin:0;color:#7a4e32;font-weight:900;font-size:%(fs)dpx;line-height:1.02;letter-spacing:-.5px}
p{margin:16px 0 0;color:#9a7458;font-weight:700;font-size:28px;line-height:1.25}
.tag{display:flex;align-items:center;gap:10px;margin-top:24px;padding-top:18px;border-top:3px dashed #e6d3bd;
 color:#b08a68;font-weight:800;font-size:22px}
.tag img{width:38px;height:38px;border-radius:9px}
</style></head><body><div class="dots"></div>
<img class="tile" src="data:image/jpeg;base64,%(tile)s">
<div class="plate"><h1>%(name)s</h1><p>%(blurb)s</p>
<div class="tag"><img src="data:image/png;base64,%(icon)s">A Cozy Arcade game</div></div>
</body></html>"""

def render(g, out_dir):
    tile_path = os.path.join(ARCADE, g["img"])
    t = Image.open(tile_path).convert("RGB")
    # the wall colour: the top-left corner, unless something covers it (Lofty's balloon), then the top-right
    c = t.getpixel((4, 4)) if t.getpixel((4, 4)) == t.getpixel((t.width - 5, 4)) or sum(abs(a - b) for a, b in zip(t.getpixel((4, 4)), t.getpixel((t.width - 5, 4)))) < 12 else t.getpixel((t.width - 5, 4))
    bg = "#%02x%02x%02x" % c
    n = len(g["name"])
    fs = 70 if n <= 12 else 62 if n <= 16 else 56
    page = TEMPLATE % dict(bg=bg, tile=b64(tile_path), name=html.escape(g["name"]).replace(" &amp; ", " &amp;&#160;"),   # a wrapped name breaks before "&", never after
                           blurb=html.escape(g["blurb"]), icon=icon, fs=fs)
    hp = os.path.abspath(os.path.join(out_dir, g["id"] + ".html"))
    open(hp, "w", encoding="utf-8").write(page)
    png = os.path.abspath(os.path.join(out_dir, g["id"] + ".png"))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--window-size=1200,630",
                    "--virtual-time-budget=4000", "--screenshot=" + png,
                    "file:///" + hp.replace("\\", "/")], check=True, capture_output=True, timeout=60)
    im = Image.open(png).convert("RGB")
    assert im.size == (1200, 630), im.size
    return im

if __name__ == "__main__":
    if sys.argv[1:2] == ["--install"]:
        import tempfile
        sys.path.insert(0, os.path.join(ARCADE, "tools", "covers"))
        from check_covers import games as listed, og_path
        want = sys.argv[2:]; out = tempfile.mkdtemp(prefix="cozy-og-")
        for g in listed():
            if g["hidden"] or g["of"] or (want and g["id"] not in want): continue
            mine = next((x for x in games if x["id"] == g["id"]), None)
            dest = og_path(g)
            if not mine or not dest: print("SKIPPED (no blurb or og:image)", g["id"]); continue
            im = render(mine, out)
            if dest.lower().endswith(".png"): im.save(dest)
            else: im.save(dest, quality=88)
            print("ok", g["id"], "->", os.path.relpath(dest, os.path.join(ARCADE, "..")).replace("\\", "/"))
        sys.exit(0)
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    want = sys.argv[2:]
    for g in games:
        if want and g["id"] not in want: continue
        render(g, out); print("ok", g["id"])
