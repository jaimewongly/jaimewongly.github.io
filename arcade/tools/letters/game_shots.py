"""Game postcards (js/letters-postcards.js): the picture side of each game's own postcard, taken from the real game.

make_letter_art.py calls shoot(b, base, gid) for every postcard whose src is "game:<id>". Each game is opened in the
one headless Edge (fresh profile, 860 x 550, landscape), its How to play box pressed away (game-shot.js), and then:
  - a scene (the default): only the game's own backdrop, its big drawings (svg, canvas, img) and its board are kept;
    the title plate, buttons, chips and tips are hidden. keep: the board, when it is made of plain HTML.
  - page: the whole page, only the chrome hidden (games whose play screen is the picture: Ducks Ahoy!, Chess Pals...).
  - compose: the game's backdrop with its cover board standing on it (arcade/tools/covers/boards/<id>.png, mid-game,
    the same picture as the arcade cover), right of centre, so the sender has the lower left corner. For puzzle games
    whose fresh board would look empty on a postcard.
  - fill: the cover board alone fills the picture (a board that is already a whole scene: Sunny Slice's kitchen).
Options: go (menu steps, see game-shot.js), keep, drop (hide these), zoom (a part of the page, 0.6 = 60% of it,
centred on zoomOn or keep), dx / dy, bgdrop (compose: hide these from the backdrop), bx / bh / bw / by (compose: board
centre x and size as fractions of the picture), side "r" (compose: the sender stands lower right), bminA (compose: the
smallest drawing kept in the backdrop, as a share of the page; 0.5 by default), bg (compose: a flat colour instead of
the page), bcrop [left, top, right, bottom] (compose: trim the board picture, as fractions, to leave out its chips),
css (extra CSS for the page), flat [top, bottom] (flatten a soft sky in that band of the picture to one colour).
Every picture is cleaned of pure white (it becomes a warm off-white).
A new game: add its line here, add its postcard to js/letters-postcards.js, then
    python arcade/tools/letters/make_letter_art.py --only post-<id>
and look at the picture (cards_postcards.html?all=1) before it ships."""
import base64, io, json, os, re, time
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
W, H = 860, 550            # the page, landscape; the picture is 644:412 (the same shape)
PW, PH = 966, 618          # the baked picture (644 x 412 at 1.5x)

R = {
    'balance': {"fill": 1, "fy": 0.85, "flat": [0, 0.5]},
    'balloon-heights': {"compose": 1, "bminA": 0.1},
    'bath-time': {"compose": 1},
    'beetle-match': {"compose": 1},
    'big-top-meadow': {"compose": 1, "go": []},
    'billiards': {},
    'bonk-a-clown': {"compose": 1, "bcrop": [0, 0.25, 0, 0.12]},
    'cake-stacks': {"compose": 1, "go": []},
    'carousel': {},
    'carrot-patch': {"compose": 1},
    'chess-pals': {"go": ["button.pal-card", "t:^(Play|Start|Let)"], "page": 1, "drop": ".board-col .bar, .side-name, #sideName, .bubble, .say", "css": "html, body, .page, main, #game, .screen { background-image: none !important; background-color: #f6e6d2 !important; }", "zoom": 0.9, "dx": -70},
    'circuit-trace': {"compose": 1},
    'clockwork-workshop': {},
    'cookie-box': {"compose": 1, "go": []},
    'crossroads': {"go": ["t:^Play"], "page": 1},
    'double-bubble': {"keep": "#board"},
    'fish-tanks': {"compose": 1},
    'fours-company': {"compose": 1, "go": []},
    'galaxies': {"compose": 1, "go": []},
    'garden-strands': {"compose": 1, "go": []},
    'hamster-tubes': {"compose": 1, "go": []},
    'hanagrams': {},
    'hive-five': {"compose": 1, "go": []},
    'hoodoo-digs': {"compose": 1},
    'just-a-splash': {"compose": 1, "bcrop": [0, 0.2, 0, 0.13]},
    'kakuro': {"compose": 1, "go": []},
    'lantern-festival': {"compose": 1, "go": []},
    'little-constellations': {"flat": [0, 0.8]},
    'little-lagoons': {"compose": 1, "go": []},
    'little-pinball': {"compose": 1, "go": []},
    'marble-run': {"compose": 1, "go": ["t:^Play", "t:^Let's play"]},
    'masyu': {"compose": 1, "go": []},
    'mole-pop': {"go": ["t:^Play"], "page": 1},
    'music-box': {"compose": 1, "bcrop": [0, 0, 0, 0.09]},
    'noon-and-moon': {"compose": 1, "bminA": 0.03, "bh": 0.74},
    'orbit-cipher': {"zoom": 0.72, "zoomOn": "#board", "drop": "#console"},
    'paper-plane-post': {"drop": ".hud, #where", "zoom": 0.7, "zoomOn": "body", "dy": 110},
    'parcel-post': {"compose": 1, "go": []},
    'patchwork-sums': {"compose": 1, "go": []},
    'plain-crossword': {"compose": 1, "go": []},
    'rain-garden': {"compose": 1},
    'raindrop-run': {"zoom": 0.75, "zoomOn": "#board"},
    'roly-poly-lanes': {"compose": 1, "bh": 0.86},
    'shunting-yard': {},
    'sliding-vines': {},
    'slitherlink': {"compose": 1, "bminA": 0.03, "bgdrop": "#board, .board, .boardwrap, #wrap, .board-wrap"},
    'turtle-tilt': {"zoom": 0.62, "zoomOn": "#board", "dy": 30},
    'snowfall-stars': {"compose": 1, "bminA": 0.01, "bgdrop": "#board-wrap, #board, .board", "flat": [0, 0.55]},
    'snug-lunch': {"compose": 1, "go": ["t:^Bento", "t:^Pack"]},
    'sock-drawer': {"compose": 1, "go": []},
    'sparkle-swap': {"compose": 1, "bminA": 0.5},
    'spider-solitaire': {"keep": "#board"},
    'spot-of-tea': {},
    'stained-glass': {"zoom": 0.65, "zoomOn": "#board"},
    'strata': {"go": ["js:(async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); __strata.bg('eras'); let q = 11; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; __strata.fresh(); await __strata.rise(3); await __strata.taps(1); document.querySelectorAll('.tip, .hint, .pts, .hand, .hot, .crack, .run, .find').forEach(e => e.remove()); })()", "wait:1500"], "keep": "#cliff", "drop": ".hint, .tip, .find"},
    'stuffy-sort': {"keep": "#stage"},
    'sunny-stacks': {"compose": 1, "go": ["t:^Play"], "flat": [0, 0.7]},
    'sweet-sleuth': {"compose": 1, "bcrop": [0, 0, 0.2, 0]},
    'teacup-cryptics': {"compose": 1, "go": []},
    'teeny-golf': {"compose": 1, "bh": 0.9, "by": 0.02},
    'the-usual': {"compose": 1},
    'tide-pools': {"compose": 1, "bcrop": [0, 0.06, 0, 0]},
    'tile-garden': {"compose": 1, "bg": "#f1f4e4"},
    'toy-box': {"compose": 1, "go": []},
    'trail-ride': {"compose": 1, "bw": 0.7},
    'trench-lights': {},
    'vine-weaver': {},
    'word-square': {"compose": 1, "go": []},
    'yarn-paws': {"compose": 1, "go": []},
}


def _url(gid):
    s = open(os.path.join(ROOT, "arcade", "js", "games.js"), encoding="utf-8").read()
    m = re.search(r'\bid: "' + re.escape(gid) + r'", name: "[^"]+", url: "([^"]+)"', s)
    return m.group(1) if m else f"/{gid}/"


def board(gid, r):
    return Image.open(os.path.join(ROOT, "arcade", "tools", "covers", "boards", r.get("board", gid) + ".png")).convert("RGBA")


def compose(bg, gid, r):
    """the game's backdrop with its cover board (mid-game) standing on it, clear of the sender's corner"""
    bd = board(gid, r)
    if r.get("bcrop"):
        l, t, rr, bb = r["bcrop"]; w, h = bd.size; bd = bd.crop((int(w * l), int(h * t), int(w * (1 - rr)), int(h * (1 - bb))))
    if r.get("bg"): bg = Image.new("RGB", bg.size, r["bg"])
    bh = PH * r.get("bh", 0.78); bw = PW * r.get("bw", 0.62)
    k = min(bh / bd.height, bw / bd.width); bd = bd.resize((int(bd.width * k), int(bd.height * k)), Image.LANCZOS)
    cx = PW * r.get("bx", 0.57); cx = PW - cx if r.get("side") == "r" else cx
    x = int(cx - bd.width / 2); y = int(PH * r.get("by", 0.045) + (bh - bd.height) / 2)
    out = bg.convert("RGBA"); a = bd.split()[3]
    sh = Image.new("RGBA", bd.size, (94, 58, 36, 0)); sh.putalpha(a.point(lambda v: int(v * 0.26)))
    out.alpha_composite(sh, (x + 7, y + 9)); out.alpha_composite(bd, (x, y))
    if a.getextrema()[0] > 250 and r.get("outline", 1):   # an opaque board gets the house outline
        ImageDraw.Draw(out).rectangle([x - 2, y - 2, x + bd.width + 1, y + bd.height + 1], outline=(122, 78, 50, 255), width=4)
    return out.convert("RGB")


def flatten(im, band):
    """a soft (gradient) sky in rows band[0]..band[1] becomes one flat colour: each row's main colour, and the pixels
    close to it, are set to the band's middle row's main colour (drawings in front keep their own colours)"""
    im = im.convert("RGB"); px = im.load(); W_, H_ = im.size; y0, y1 = int(H_ * band[0]), int(H_ * band[1])
    def main(y):
        c = {}
        for x in range(0, W_, 3):
            q = tuple(v // 6 for v in px[x, y]); c[q] = c.get(q, 0) + 1
        q = max(c, key=c.get); return tuple(v * 6 + 3 for v in q)
    T = main((y0 + y1) // 2); near = lambda a, b, d: sum(abs(a[i] - b[i]) for i in range(3)) <= d
    for y in range(y0, y1):
        m = main(y)
        if not near(m, T, 60): continue
        for x in range(W_):
            if near(px[x, y], m, 14): px[x, y] = T
    return im


def no_white(im):
    """never pure white: the brightest pixels become a warm off-white"""
    im = im.convert("RGB"); r, g, b = im.split()
    from PIL import ImageChops
    m = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v >= 252 else 0)
    im.paste((251, 247, 239), mask=m); return im


def fill(gid, r):
    bd = board(gid, r).convert("RGB")
    if r.get("bcrop"):
        l, t, rr, bb = r["bcrop"]; w, h = bd.size; bd = bd.crop((int(w * l), int(h * t), int(w * (1 - rr)), int(h * (1 - bb))))
    k = max(PW / bd.width, PH / bd.height)
    bd = bd.resize((round(bd.width * k), round(bd.height * k)), Image.LANCZOS)
    x = (bd.width - PW) // 2; y = int((bd.height - PH) * r.get("fy", 0.5))
    return bd.crop((x, y, x + PW, y + PH))


def shoot(b, base, gid):
    im = _shoot(b, base, gid); r = R[gid]
    if r.get("flat"): im = flatten(im, r["flat"])
    return no_white(im)


def _shoot(b, base, gid):
    r = R[gid]
    if r.get("fill"): return fill(gid, r)
    b.cmd("Emulation.setDeviceMetricsOverride", width=W, height=H, deviceScaleFactor=1.125, mobile=False)
    b.cmd("Page.navigate", url=f"{base}{_url(gid)}index.html?nosw{r.get('q', '')}")
    time.sleep(2.5)
    b.js(open(os.path.join(HERE, "game-shot.js"), encoding="utf-8").read(), timeout=10)
    log = b.js(f"__PC_DISMISS().then(() => __PC_GO({json.dumps(r.get('go', []))}))", timeout=60)
    if log and "MISSING" in log: print("  ", gid, log)
    if r.get("css"): b.js(f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(r['css'])}; document.head.appendChild(s); }})()")
    time.sleep(float(r.get("settle", 0.8)))
    opt = {k: r[k] for k in ("keep", "drop", "page", "minA") if k in r}
    if r.get("compose"): opt = {"minA": r.get("bminA", 0.5), **({"drop": r["bgdrop"]} if r.get("bgdrop") else {})}
    b.js(f"__PC_SCENE({json.dumps(opt)})", timeout=20)
    time.sleep(0.4)
    clip = dict(x=0, y=0, width=W, height=H, scale=1)
    if r.get("zoom"):
        f = r["zoom"]; on = r.get("zoomOn") or r.get("keep") or "body"
        c = json.loads(b.js(f"JSON.stringify((() => {{ const e = [...document.querySelectorAll({json.dumps(on)})].find(x => x.getBoundingClientRect().width > 4); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }})())"))
        cx, cy = c[0] + r.get("dx", 0), c[1] + r.get("dy", 0); w, h = W * f, H * f
        clip = dict(x=min(max(0, cx - w / 2), W - w), y=min(max(0, cy - h / 2), H - h), width=w, height=h, scale=1 / f)
    sh = b.cmd("Page.captureScreenshot", format="png", clip=clip, timeout=60)
    im = Image.open(io.BytesIO(base64.b64decode(sh["data"]))).convert("RGB").resize((PW, PH), Image.LANCZOS)
    return compose(im, gid, r) if r.get("compose") else im
