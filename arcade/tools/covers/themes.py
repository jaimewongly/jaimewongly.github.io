"""The cover-system table (B "bolder"): writes CTHEME into covers.html and every game's card colour into games.js.
usage: python arcade/tools/covers/themes.py [--check]   (--check only prints the shelf's colours and neighbour clashes)
A wall and card colour comes from the game's own board and cover as it reads at a glance (Jaime, 2026-12-29).
Each row: id: (hue, motif JS or None, wall overrides, card overrides).
  wall: S,L of the light wall (default 52, 85); dark walls give an explicit hex (and ink).
  card: hsl(hue, S, L): muted family, L 80 to 85, S 35 to 55, yellows up to 85; or an exact "#rrggbb" kept as is.
Files are written back with their own line endings (games.js is CRLF), so an unchanged table leaves them byte-identical.
"""
import colorsys, re, sys
import os
WT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))   # the repo

def hsl(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l / 100, s / 100)
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in (r, g, b))

def hue_of(hexc):
    r, g, b = (int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return h * 360, s * 100, l * 100

# id: hue, motif, wall (S, L) or dict, card (S, L)
T = {
  "snug-lunch":      (22,  'lay("onigiri", "cherry")', (70, 86), None),
  "spot-of-tea":     (78,  'lay("cup", "leaf")', (36, 82), (40, 80)),
  "the-usual":       (44,  'lay("tin", "leaf")', (70, 82), (75, 80)),
  "hamster-tubes":   (198, 'lay("seed", "flower")', (60, 85), None),
  "little-lagoons":  (172, 'lay("lily", "bubble")', (44, 82), (42, 80)),
  "toy-box":         (104, 'lay("leaf", "flower")', (24, 80), (32, 80)),
  "cookie-box":      (345, 'lay("cookie", "heart")', {"w": "#f6e5cc", "i": "#eeadb0"}, (62, 86)),   # round 2 (pick R): the game's warm cream wallpaper with its pink hearts, so the cherry box isn't red on pink
  "circuit-trace": (168, 'lay("chip", "pad")', (36, 84), (40, 80)),
  "fish-tanks":      (196, 'lay("fish", "bubble")', (58, 84), None),
  "hive-five":       (46,  '[["flower", 36, 38, 0, .9], ["spark", 110, 34, 0, .8], ["dot", 74, 76], ["flower", 108, 108, 20, .8], ["spark", 38, 114, 0, .7]]', {"w": "#f7e3a8", "i": "#efd087", "T": 150}, (85, 80)),
  "teacup-cryptics": (13,  'lay("cup", "leaf")', {"w": "#eba896", "i": "#df927e"}, (55, 80)),   # the game's own terracotta-rose wall and print tone (nits 12-29: hue 3 read pinker than the game)
  "sweet-sleuth": (34,  'lay("bonbon", "star")', (52, 85), (50, 82)),
  "little-constellations": (262, '[["spark", 32, 34, 0, 1], ["dot", 98, 26, 0, 1, "g"], ["star", 104, 96, 12, .8], ["dot", 30, 108], ["spark", 70, 70, 0, .55, "g"], ["dot", 120, 58, 0, .7]]', {"w": "#7a6caa", "i": "#887bb6", "g": "#a397cc", "T": 140, "dark": 1}, (45, 85)),
  "sparkle-swap":    (226, 'lay("gem", "spark")', (62, 88), (50, 84)),
  "yarn-paws":       (325, 'lay("yarn", "paw")', (58, 88), (50, 85)),
  "plain-crossword": (30,  'lay("pencil", "tile")', (52, 84), (52, 81)),   # Comfy Clues: its warm brown and cream grid
  "snowfall-stars":  (210, 'lay("flake", "star")', (62, 88), None),
  "noon-and-moon":   (50,  'lay("sun", "moon")', (84, 82), (85, 80)),
  "teeny-golf":      (104, 'lay("flag", "golfball")', (42, 82), (40, 80)),
  "racer":           (12,  'lay("trophy", "pennant")', (70, 88), (60, 85)),
  "bonk-a-clown":    (174, 'lay("star", "marble")', (42, 82), (42, 80)),
  "sock-drawer":     (282, 'lay("sock", "button")', (48, 88), (45, 85)),
  "double-bubble":   (194, 'lay("shell", "bubble")', (58, 83), None),
  "sunny-stacks":    (142, 'lay("sun", "tile")', (38, 84), (40, 81)),
  "mole-pop":        (92,  'lay("clover", "sprout", "flower")', {"w": "#c9e1ab", "i": "#b4d391"}, (45, 80)),
  "fours-company":   (30,  'lay("four", "heart")', (82, 85), (75, 82)),   # Four's Company: its orange category banner and gold tiles
  "galaxies":        (232, '[["smoon", 36, 38, -10, 1.05], ["cross", 102, 32, 0, .85], ["sstar", 100, 100, 12, .8], ["cross", 34, 104, 0, .8], ["dot", 68, 70, 0, .8]]', (50, 80), (40, 82)),   # Lantern Graveyard (2026-12-31): the churchyard's night-sky blue, washed light (its dark neighbours rule out a navy wall), with moons, stars and grave crosses
  "patchwork-sums": (157, 'lay("cup", "flower")', {"w": "#568c77", "i": "#7fae98", "T": 140, "dark": 1}, (34, 80)),   # Teatime Sums glow-up 13: the tea shop's jade teacup wallpaper (dark: the board is cream)
  "little-pinball": (8,   'lay("star", "marble")', (70, 88), (60, 85)),   # its red-and-cream cabinet
  "parcel-post": (28,  'lay("stamp", "bow")', (58, 81), (56, 80)),   # kraft-paper caramel
  "cake-stacks": (51,  'lay("cake", "cherry")', (80, 85), (78, 81)),   # butter-cream, the game's own yellow (clear of Little Pinball's cherry)
  "masyu":           (228, 'lay("cloud", "blimp")', (60, 88), (52, 85)),
  "stuffy-sort": (192, '[["sstar", 36, 40, -8, 1.1, "g"], ["cross", 100, 30, 0, .8], ["smoon", 104, 100, 0, 1.05, "g"], ["cross", 36, 106, 0, .8], ["sstar", 68, 72, 14, .7, "g"]]', {"w": "#356a78", "i": "#5d8d9a", "g": "#cdbf8f", "T": 136, "dark": 1}, (46, 82)),
  "balance": (164, 'lay("stones", "shell")', (42, 85), (40, 82)),   # Wobble Rock: its sea
  "beetle-match":    (100, 'lay("beetle", "leaf")', (42, 83), (40, 80)),
  "strata":          (20,  'lay("ammonite", "bone")', {"w": "#f2c1a1", "i": "#dc9468"}, (52, 80)),   # the dusk sky over the lantern-lit cave dig (the rock bands pop on it)
  "hoodoo-digs":     (192, 'lay("hoodoo", "ammonite", "bone")', {"w": "#d4ecf1", "i": "#b5dce6"}, (48, 82)),   # the badlands sky, hoodoos and fossils
  "picross":         (36,  'lay("pixheart", "pencil")', {"w": "#f2e4cf", "i": "#e6d0b0"}, (62, 82)),   # the game's paper, pixel hearts and pencils
  "slitherlink":     (158, 'lay("engine", "puff")', (40, 84), (40, 80)),
  "sunny-slice": (12,  'lay("pizza", "leaf")', (80, 86), (72, 83)),   # tomato coral
  "crossroads": (68,  'lay("car", "tree")', (56, 83), (52, 80)),   # Beep Beep Crossing: road-sign yellow-green, its green town
  "roly-poly-lanes": (215, '[["bolt", 34, 36, -14, 1.05], ["ring", 100, 30, 0, .9], ["squig", 98, 98, 20, 1], ["tri", 34, 104, -10, .9], ["star", 66, 68, 18, .7]]', {"w": "#3a4a98", "i": "#5262ae", "T": 136, "dark": 1}, (55, 82)),
  "spider-solitaire": (112, 'lay("spade", "heart", "club")', (30, 83), (32, 80)),   # the green card table
  "chess-pals": (32,  'lay("pawn", "crown")', (50, 84), (50, 81)),   # its wooden board
  "dress-up": (250, 'lay("hanger", "bow")', (48, 88), (44, 85)),   # the closet's lilac and blue outfit cards
  "billiards": (174, 'lay("pool", "star")', (40, 82), (40, 80)),   # the teal felt
  "lantern-festival": (26, 'lay("lantern", "spark")', (82, 86), (72, 83)),   # lantern glow
  "big-top-meadow":  (48,  'lay("tent", "tree")', (80, 84), (82, 80)),
  "tile-garden":     (96,  'lay("flower", "leaf")', (40, 84), (40, 80)),
  "carousel": (222, 'lay("star", "bulb")', (56, 88), (50, 85)),   # Merry Rounds: its periwinkle sky (kept 20+ deg from Lofty's)
  "balloon-heights": (196, 'lay("balloon", "cloud")', (58, 87), (52, 84)),   # Lofty: the open sky its balloons fly in
  "carrot-patch":    (100, 'lay("carrot", "clover")', (44, 82), (42, 80)),
  "kakuro": (18, 'lay("dumpling", "leaf")', {"w": "#a8452f", "i": "#bc5940", "g": "#e3ab5c", "T": 136, "dark": 1}, (50, 81)),   # Dim Sums: the teahouse's persimmon-lacquer wall (glow-up 10, 2026-12-29; the tan steamer board pops on it)
  "double-bubble-frosting": (338, 'lay("cupcake", "heart")', (66, 89), (60, 86)),
  # the five newer games (folded in from their own tile pages 2026-12-29)
  "marble-run": (285, 'lay("marble", "pennant", "spark")', {"w": "#d3c1e4", "i": "#bfa6da"}, (38, 85)),   # MARBLE MACHINE (2026-12-31): the sweet factory's plum-on-plum wall, marbles and wrapped sweets (the brass-framed board pops on it)
  "stained-glass": (228, 'lay("pane", "gem")', (46, 87), (44, 85)),   # the window's navy glass, washed light (the gold frame and jewels pop on it)
  "jazz-jam":        (228, '[["notes", 34, 38, -8, 1.05], ["note", 104, 30, 10, .95], ["notes", 100, 100, 12, .9], ["note", 36, 104, -6, .9], ["dot", 70, 70]]', {"w": "#2a345e", "i": "#3b467a", "T": 136, "dark": 1}, (38, 84)),   # the lounge's navy stage
  "trail-ride":      (25,  'lay("shoe", "cactus", "spark")', {"w": "#f6d2b6"}, (60, 82)),   # the desert trail
  "bath-time":       (219, 'lay("duck", "bubble")', {"w": "#cfdcf3"}, (50, 84)),   # the harbour's bath blue
  "raindrop-run":    (226, 'lay("raindrop", "gem")', (44, 85), (40, 82)),   # DRIP DROP (2026-12-31): the grotto's slate blue, washed light, with drips and crystals (the dark cave board pops on it)
  "turtle-tilt":     (150, 'lay("lotus", "leaf")', (38, 83), (34, 81)),   # TURTLE TILT (was Snail Mail, 2027-01-01): the jungle pond's deep green, washed light (the pale stones, turquoise water and pink lotus pop on it)
  "orbit-cipher":    (218, 'lay("planet", "spark")', (50, 86), (40, 85)),   # the painted ceiling's lapis, washed light (the gold rim pops on it)
  "shunting-yard":   (200, 'lay("wagon", "tree")', (52, 86), (44, 82)),   # the Rocky Mountain sky behind the heritage line (A3, Jaime's pick 2026-12-30; the green yard pops on it)
  "vine-weaver":     (30,  'lay("leaf", "sprout")', (64, 78, 13), (54, 80)),   # the greenhouse's honey timber bars, washed light, with the ivy's leaves (backdrop B, Jaime's pick 2026-12-30; its glass teal would sit 6 deg from Balance on the shelf)
  "rain-garden":     (204, 'lay("raindrop", "flower")', (56, 86), (46, 83)),   # the rain-washed sky over the garden (the green plot pops on it)
  "garden-strands":  (92,  'lay("sprout", "flower")', (44, 83), (42, 80)),   # the garden's leaf green, washed light (the oak bed and dark soil pop on it)
  "tide-pools":      (38,  'lay("shell", "fish")', (62, 85), (55, 81)),   # the warm beach sand round the rock pools (the teal sea pops on it)
  "paper-plane-post": (24, 'lay("plane", "cloud")', (72, 86), (66, 84)),   # the warm peach of the Fair sky and the post office's coral (the blue street pops on it)
  "trench-lights":   (214, 'lay("jelly", "spark")', (40, 84), (34, 80)),   # the trench's deep blue, washed light (the dark board and its glowing lanterns pop on it)
  "hanagrams":       (82, 'lay("blossom", "blossom")', {"w": "#c9d8a2", "i": "#eea4b6", "T": 150}, (40, 78)),   # the game's spring-grass sage with pink blossoms (reviews 12-30: warmer green, pink only on the mat and blossoms)
  "just-a-splash":   (105, 'lay("leaf", "cup")', {"w": "#4f7b47", "i": "#64935a", "g": "#8fbe7e", "T": 136, "dark": 1}, (45, 80)),   # the greenhouse theme's fern-green botanical page (Jaime's pick 2026-12-29); the cream window and the tea pop on it
  "music-box":       (182, 'lay("note", "dot")', (40, 84), (38, 82)),   # the teal velvet wall, washed light (the walnut box and brass drum pop on it)
  "clockwork-workshop": (38, 'lay("gear", "dot")', {"w": "#6b5530", "i": "#7f6840", "g": "#d9b467", "T": 136, "dark": 1}, (36, 82)),   # the clockmaker's deep bronze-gold damask wall (Jaime picked it 2026-12-30 over teal, blue, gold and navy)
  "sliding-vines":   (86,  'lay("leaf", "flower")', (42, 83), (40, 80)),   # the leafy green of the vines and the hedge behind the trellis (the cedar pergola and cream letters pop on it)
  "word-square":     (16,  'lay("sprout", "seed")', (64, 85), (56, 81)),
  "seating-plan":    (140, 'lay("leaf", "dot")', (26, 82), "#e3d3bb"),   # SEATING PLAN: the dining room's sage wallpaper with its sprigs, washed light (the cream cloth and the warm room pop on it); its card stays the linen that matches the Navy & Rust room (ad7125a7, 12-30)
  "weigh-in":        (98,  'lay("beetle", "flower")', (46, 84), (40, 80)),   # BEST IN SHOW: the summer fair meadow round the show tent (the cream cloth and brass scales pop on it)
  "juice-junction":  (66,  'lay("juice", "orange")', (56, 84), (50, 82)),   # JUICE JUNCTION (2026-12-31): a sunny lemon-lime stand wall, with juice glasses and orange slices (the teal tube board pops on it)
  "pyrotechnics":    (236, 'lay("burst", "spark")', (40, 87), (34, 82)),   # PYROTECHNICS (2027-01-01): a soft night-periwinkle wall with little firework bursts and sparks (the dark-blue board with its gold mortars pops on it)
  "icing-on-top":    (26,  'lay("swirl", "spark")', (44, 84), (40, 81)),   # ICING ON TOP: the warm latte of Pudding & Co.'s walnut and ivory, with sugar swirls and the win's sparkles (the berry cake pops on it)
}
# games drawn by their own tools/tile.html: none since 2026-12-29 (all 57 are recipes in covers.html)
OWN = {}
OWN_WALL = {}

def card(id):
    if id in OWN: return hsl(*OWN[id])
    h, m, w, c = T[id]
    if isinstance(c, str): return c   # an exact card colour, kept as is
    s, l = c or (46, 83)
    return hsl(h, s, l)

def walls(id):
    h, m, w, c = T[id]
    if isinstance(w, dict):
        d = dict(w)
        if "i" not in d:
            hh, ss, ll = hue_of(d["w"]); d["i"] = hsl(hh, ss, ll + (9 if d.get("dark") else -6))
        return d
    s, l, dl = (list(w) + [9])[:3]
    return {"w": hsl(h, s, l), "i": hsl(h, min(100, s + 8), l - dl)}

def _read(p):
    """The file's text with its own line endings untouched, and the ending it uses."""
    s = open(p, encoding="utf-8", newline="").read()
    return s, ("\r\n" if "\r\n" in s else "\n")

def _write(p, s):
    with open(p, "w", encoding="utf-8", newline="") as f: f.write(s)

def write():
    rows = []
    for id in T:
        d = walls(id); m = T[id][1]
        parts = [f'w: "{d["w"]}"', f'i: "{d["i"]}"'] + ([f'g: "{d["g"]}"'] if "g" in d else []) + ([f'T: {d["T"]}'] if "T" in d else [])
        if "own" in d: parts.append("own: " + "{" + ", ".join(f'"{a}": "{b}"' for a, b in d["own"].items()) + "}")
        if m: parts.append("m: " + m)
        rows.append(f'  "{id}": {{ {", ".join(parts)} }},   // card {card(id)}{"  DARK" if d.get("dark") else ""}')
    js = "const CTHEME = {\n" + "\n".join(rows) + "\n};\n"
    p = WT + "/arcade/tools/covers/covers.html"; s, eol = _read(p)
    js = js.replace("\n", eol)
    s = re.sub(r"(// THEME-TABLE-BEGIN[^\n]*\n)[\s\S]*?(// THEME-TABLE-END)", lambda mm: mm[1] + js + mm[2], s)
    _write(p, s)
    g = WT + "/arcade/js/games.js"; s, eol = _read(g)
    n = 0
    for id in list(T) + list(OWN):
        pat = re.compile(r'(id: "' + re.escape(id) + r'"[\s\S]*?color: ")(#[0-9a-fA-F]{6})(")')
        s, k = pat.subn(lambda mm: mm[1] + card(id) + mm[3], s, count=1); n += k
        if not k: print("NO COLOR FOR", id)
    _write(g, s)
    print("wrote", len(T), "themes,", n, "card colours")

def check():
    s = open(WT + "/arcade/js/games.js", encoding="utf-8").read()
    order = [l.split('"')[1] for l in re.search(r"ARCADE_ORDER = \[(.*?)\];", s, re.S)[1].splitlines() if l.strip().startswith('"')]
    hidden = re.findall(r'"([^"]+)"', re.search(r"ARCADE_HIDDEN = \[(.*?)\]", s)[1])
    vis = [o for o in order if o not in hidden]
    prev = None; bad = 0; darks = []
    for i, id in enumerate(vis):
        c = card(id); h, sat, l = hue_of(c)
        wall = OWN_WALL.get(id) or walls(id)["w"]; wl = hue_of(wall)[2]
        dark = wl < 60
        if dark: darks.append((i, id, wall))
        flag = ""
        if prev:
            dh = abs(h - prev[1]); dh = min(dh, 360 - dh)
            if dh < 20: flag = f"  <-- only {dh:.0f} deg from {prev[0]}"; bad += 1
        if not dark and not (78 <= wl <= 89.5): flag += f"  wall L {wl:.0f}"
        print(f"{i:2} {id:22} card {c} h{h:5.0f} s{sat:3.0f} l{l:3.0f}  wall {wall} L{wl:3.0f}{' DARK' if dark else ''}{flag}")
        prev = (id, h)
    print("neighbour clashes:", bad, " darks:", darks)
    for a, b in zip(darks, darks[1:]):
        if b[0] - a[0] == 1: print("DARK NEIGHBOURS", a, b)

if __name__ == "__main__":
    if "--check" not in sys.argv: write()
    check()

def lum(hexc):
    v = [int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    v = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
def mix(a, b, t):   # t of a into b
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x * t + y * (1 - t)) for x, y in zip(pa, pb))
def cr(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)

def check2(tint=0.30, kind_op=0.8):
    s = open(WT + "/arcade/js/games.js", encoding="utf-8").read()
    order = [l.split('"')[1] for l in re.search(r"ARCADE_ORDER = \[(.*?)\];", s, re.S)[1].splitlines() if l.strip().startswith('"')]
    hidden = re.findall(r'"([^"]+)"', re.search(r"ARCADE_HIDDEN = \[(.*?)\]", s)[1])
    vis = [o for o in order if o not in hidden]
    hs = [hue_of(card(i))[0] for i in vis]
    d = lambda a, b: min(abs(a - b), 360 - abs(a - b))
    for i in range(len(vis)):
        if i + 2 < len(vis) and d(hs[i], hs[i + 2]) < 20: print(f"STACKED {i} {vis[i]} / {i+2} {vis[i+2]}: {d(hs[i], hs[i+2]):.0f}")
    worst = []
    for i, id in enumerate(vis):
        body = mix(card(id), "#fffdf8", tint)
        kind = mix("#9a6e50", body, kind_op)
        worst.append((cr("#9a6e50", body), cr(kind, body), cr("#7a4e32", body), id))
    worst.sort()
    print("lowest blurb/kind/title contrasts:", [(round(a, 2), round(b, 2), round(c, 2), i) for a, b, c, i in worst[:6]])
