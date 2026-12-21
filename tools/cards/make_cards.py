"""Card pictures for Jaime's games, house style "framed screen" (Option B, picked 2026-12-19).

One source capture per game feeds both sites:
    arcade tile     480x480  -> arcade/img/<arcade name>.jpg  (square, no mascot)
    portfolio card  800x480  -> portfolio/images/<portfolio name>.jpg

Source: raw/<id>.jpg, a 1200x720 (5:3) screenshot of the live game mid-play
        (no title or menu screen, no finished picture or solved answer).
SUBJECT: the board or scene box inside that capture, in capture pixels (x0, y0, x1, y1).
MASCOT:  art/<file>.png (transparent) for every game with a house-style mascot. The board always sits centred
         at full size (the same rule for every tile); the mascot peeks out from behind its lower-left corner,
         leaning out (option C, picked by Jaime 2026-12-20). Games without a mascot are just the centred board.

Usage:
    python make_cards.py build            # writes out/<id>-tile.jpg and out/<id>-card.jpg
    python make_cards.py install ARCADE_DIR PORTFOLIO_DIR   # copies them under the real file names

Portfolio-only cards (SPOOK!, Unity games, Elmo, early work): PORTFOLIO_ONLY lists the source in
portfolio-src/, a tint and the portfolio file name; the whole source picture is the screen.

Adding a game: take one 1200x720 capture into raw/<id>.jpg, add a SUBJECT, COLOR and NAMES line, run both commands.
"""
import math
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
INK = (122, 78, 50)          # house outline #7a4e32

SUBJECT = {
    "sock-drawer":           (106, 66, 704, 712),    # Day 6 mid-play: four pairs, a few dots, the clothesline above (no full answer)
    "cozy-kitchen":          (368, 0, 832, 720),    # home screen at 2x, fresh save: the centre panel (Pepper peeks beside it; house eyes 2026-12-20)
    "fish-tanks":            (374, 168, 834, 628),    # Easy puzzle 1 with three tanks part-filled (refreshed 2026-12-21)
    "little-lagoons":        (334, 64, 868, 604),
    "double-bubble":         (293, 52, 908, 668),    # early fish board, tiers 2-128 only (no spoilers), fins-and-frosting 53f5972
    "noon-and-moon":         (446, 312, 754, 620),    # 6x6 Easy after eight hints (refreshed 2026-12-21)
    "little-constellations": (372, 217, 828, 673),
    "patchwork-sums":        (140, 66, 740, 668),
    "picross":               (290, 66, 910, 632),
    "carrot-patch":          (368, 192, 830, 658),
    "sunny-stacks":          (196, 180, 680, 664),
    "sunny-slice":           (30, 84, 1000, 600),    # Day 2 kitchen, doors open: Rory at the counter (house eyes, 2026-12-20)
    "snack-snake":           (0, 0, 1200, 720),      # crop of the sage board from the snake session (commit 9409558, house-style snacks)
    "cookie-rush":           (24, 0, 860, 720),      # ovens, shelves and bowl (Cubby peeks beside them)
    "fours-company":         (294, 160, 906, 528),
    "moss-and-pip":          (234, 60, 966, 634),
    "music-shrine":          (284, 74, 902, 680),
    "lantern-festival":      (424, 322, 776, 674),    # 7x7 Easy with lanterns lit after four hints (refreshed 2026-12-21)
    "big-top-meadow":        (428, 192, 772, 524),
    "lets-go-fishing-remake": (24, 150, 744, 490),    # Sheba in the boat, rod up, fish shadows (house eyes, 2026-12-20)
    "flying-pig-racers":     (232, 54, 968, 592),    # 760x720 capture of ?shot&round=5&steps=40, centred: mid-race, rainbow trail
    "snowfall-stars":        (420, 356, 796, 714),    # 8x8 Medium with three stars placed (refreshed 2026-12-21)
    "yarn-paws":             (522, 128, 1120, 720),    # 6x6 Medium Endless, fresh: kittens with the house eyes (2026-12-20)
    "teacup-cryptics":       (102, 118, 674, 610),   # puzzle 3 just started: clue bar + grid, three scattered letters, no whole answer (Rosie era)
    "spider-solitaire":      (796, 170, 1090, 412),   # three columns close up, card tops showing: 6, a crowned J Suit Buddy and the smiling A (square tile, 2026-12-21)
    "chess-pals":            (176, 140, 702, 664),    # warm-wood board, classic pieces (fbe135c), mid-game vs Daisy: the board only (Daisy peeks beside it)
    "parcel-post":           (517, 88, 1043, 613),    # 7x7 Medium mid-sheet, 7 of 12 parcels wrapped
    "tile-garden":           (538, 110, 1006, 650),   # values from the Tile Garden session (d5f7fdc); rebuilds the live tile (2026-12-20)
    "flying-pig-racers":     (96, 60, 1104, 636),     # ?shot&round=3&steps=40: mid-race, rainbow trails, the sky obstacles (2026-12-20)
    "sparkle-swap":          (430, 96, 1112, 716),     # Midnight sky look: board, bombs, a cross gem and rainbow gem D (8ab6ebd), the sky and stitched lining around it (2026-12-20)
    # coming-soon placeholders (2026-12-21): fresh boards, the art will change, so re-capture when it does
    "bath-time":             (446, 334, 753, 640),
    "cake-stacks":           (460, 284, 740, 570),    # Cake Stacks café look, after hints (2026-12-21 graduation)
    "masyu":                 (420, 298, 780, 658),    # Breezy Blimp: hot-air balloon wallpaper, part of the flight path from hints (2026-12-21 graduation)
    "slitherlink":           (460, 325, 745, 610),    # Choo-Choo Circuit: mountain scene, partial track from hints (2026-12-21 graduation)
    "crossroads":            (400, 180, 800, 580),    # Beep Beep Crossing: a busy moment at n=300 (refreshed 2026-12-21)
    "galaxies":              (450, 308, 750, 608),    # Many Monsters: 5x5 after hints (2026-12-21 graduation)
    "balance":               (452, 238, 752, 538),    # Wobble Rock island look: stone heads in the teal sea, plank and dome on top (2026-12-21)
    "toy-box":               (433, 263, 767, 594),    # Tiki Getaway: torch-lit dusk look, Level 1 Easy after one move (2026-12-21)
    "cookie-box":            (590, 205, 1050, 466),   # the cookie box and tray, one hint in (2026-12-21)
    "circuit-trace":         (630, 180, 1010, 650),   # the green board with net labels, two hints in (retaken 2026-12-21 from 7eed6f0)
    "hamster-tubes":         (414, 252, 788, 626),    # Level 1 after eight hints, seeds wallpaper and new hamsters (refreshed 2026-12-21)
}
COLOR = {  # each game's tile colour in arcade/js/games.js
    "sock-drawer": "#e6d2f3",
    "cozy-kitchen": "#bfe3d2",
    "fish-tanks": "#a8dcf0", "little-lagoons": "#9fdad0", "double-bubble": "#a8dcf0", "noon-and-moon": "#ffe08a",
    "little-constellations": "#c8c4f0", "patchwork-sums": "#ffd0dc", "picross": "#ffe3a8", "carrot-patch": "#b6e29c",
    "sunny-stacks": "#bfe5cb", "sunny-slice": "#ffb39a", "snack-snake": "#c8e89a", "cookie-rush": "#ffc7a3",
    "fours-company": "#d9c4f0", "moss-and-pip": "#c5e3a5", "music-shrine": "#f3b9a0",
    "lantern-festival": "#ffc4b0", "big-top-meadow": "#ffb8b0", "lets-go-fishing-remake": "#9fd8dc",
    "flying-pig-racers": "#ffc9d5", "yarn-paws": "#f6c8e0", "snowfall-stars": "#cfe4f7",
    "teacup-cryptics": "#ffe6c4", "spider-solitaire": "#cde3c0", "chess-pals": "#d6ebc4", "tile-garden": "#cfe8b8", "parcel-post": "#b8d8f8", "sparkle-swap": "#d3d6f3", "flying-pig-racers": "#ffd6e4",
    "bath-time": "#a8dcf0", "cake-stacks": "#ffcfb8", "masyu": "#b9daf3", "slitherlink": "#b5e3d3", "crossroads": "#b8e3a0", "balance": "#a9dedb", "toy-box": "#8fa883", "galaxies": "#d9cdf0",
    "cookie-box": "#f9cdd6", "circuit-trace": "#b9dcc4", "hamster-tubes": "#f3dca6",
}
NAMES = {  # id: (arcade img name, portfolio images name)
    "sock-drawer": ("sock-drawer", "sockdrawer"),
    "cozy-kitchen": ("cozy-kitchen", "cozykitchen"),
    "fish-tanks": ("fish-tanks", "fishtanks"),
    "little-lagoons": ("little-lagoons", "littlelagoons"),
    "double-bubble": ("double-bubble", "finsandfrosting"),
    "noon-and-moon": ("noon-and-moon", "noonandmoon"),
    "little-constellations": ("little-constellations", "littleconstellations"),
    "patchwork-sums": ("patchwork-sums", "bentosums"),
    "picross": ("picross", "pixelpals"),
    "carrot-patch": ("carrot-patch", "carrotpatch"),
    "sunny-stacks": ("sunny-stacks", "sunnystacks"),
    "sunny-slice": ("sunny-slice", "sunnyslice"),
    "snack-snake": ("snack-snake", "snakegame"),
    "cookie-rush": ("cookie-rush", "cookierush"),
    "fours-company": ("fours-company", "fourscompany"),
    "moss-and-pip": ("moss-and-pip", "mossandpip"),
    "music-shrine": ("music-shrine", "jukebox"),
    "lantern-festival": ("lantern-festival", "lanternfestival"),
    "big-top-meadow": ("big-top-meadow", "bigtopmeadow"),
    "lets-go-fishing-remake": ("lets-go-fishing", "letsgofishingremake"),
    "flying-pig-racers": ("flying-pig-racers", "flyingpigracersremake"),
    "yarn-paws": ("yarn-paws", "yarnpaws"),
    "snowfall-stars": ("snowfall-stars", "snowfallstars"),
    "spider-solitaire": ("spider-solitaire", "spidersolitaire"),
    "teacup-cryptics": ("teacup-cryptics", "teacupcryptics"),
    "chess-pals": ("chess-pals", "chesspals"),
    "tile-garden": ("tile-garden", "tilegarden"),
    "parcel-post": ("parcel-post", "parcelpost"),
    "sparkle-swap": ("sparkle-swap", "sparkleswap"),
    "bath-time": ("bath-time", "bathtime"), "cake-stacks": ("cake-stacks", "cakestacks"),
    "masyu": ("masyu", "masyu"), "slitherlink": ("slitherlink", "slitherlink"),
    "crossroads": ("crossroads", "crossroads"), "balance": ("balance", "balance"), "toy-box": ("toy-box", "toybox"),
    "galaxies": ("galaxies", "galaxies"),
    "cookie-box": ("cookie-box", "cookiebox"), "circuit-trace": ("circuit-trace", "circuittrace"), "hamster-tubes": ("hamster-tubes", "hamstertubes"),
    "flying-pig-racers": ("flying-pig-racers", "flyingpigracersremake"),
}

# Portfolio-only cards (no arcade tile): the card's old picture, framed whole.
# name: (source in portfolio-src/, backdrop tint from the game's own colours, portfolio file name)
PORTFOLIO_ONLY = {
    "spook":                ("spook.jpg",               "#c9b6e4", "spook.jpg"),               # zine's purple
    "bearvania":            ("bearvania.png",           "#b8dca0", "bearvania.png"),           # cave grass
    "in-love-with-a-ghost": ("inlovewithaghost.png",    "#b7c7e0", "inlovewithaghost.png"),    # town's navy shop
    "elmo-portfolio":       ("elmo.jpg",                "#f4a39b", "elmo.jpg"),                # Elmo red
    "elmo-future":          ("elmo2.png",               "#f4a39b", "elmo2.jpg"),               # old file was AVIF named .jpg
    "music-shrine-classic": ("musicshrine-classic.jpg", "#e8c48a", "musicshrine-classic.jpg"), # candle glow
    "flying-pig-racers":    ("flyingpigracers.png",     "#f7bfd0", "flyingpigracers.png"),     # the pig
    "rocket-pilot":         ("rocketpilot.png",         "#f3b27a", "rocketpilot.png"),         # orange blocks
    "laser-defender":       ("laserdefender.png",       "#b9a6ec", "laserdefender.png"),       # purple ships
    "lets-go-fishing":      ("letsgofishing.jpg",       "#8fd0d8", "letsgofishing.jpg"),       # the lake
}
MASCOT = {"carrot-patch": "carrot-patch-bunny.png", "big-top-meadow": "big-top-meadow-bear.png",
          "sock-drawer": "sock-drawer-tumble.png", "teacup-cryptics": "teacup-cryptics-rosie.png",
          "parcel-post": "parcel-post-mabel.png", "snowfall-stars": "snowfall-stars-snowball.png", "yarn-paws": "yarn-paws-mochi.png",
          "cookie-rush": "cookie-rush-cubby.png", "cozy-kitchen": "cozy-kitchen-pepper.png", "chess-pals": "chess-pals-daisy.png",
          "tile-garden": "tile-garden-hazel.png", "spider-solitaire": "spider-solitaire-lacey.png", "flying-pig-racers": "flying-pig-racers-rosie.png"}
# mascot art is rendered from each game's own drawing code (transparent PNG, cropped to the character)
# each mascot's head: (top of the skull, under any hat or ears; the chin) as shares of the art's height, and the face's centre across;
# round all-in-one characters (Lacey, the teapot, Rosie the pig) count their whole round body-head.
# Every mascot is sized so its head is the same height on every tile, its head top at the same spot (Jaime, 2026-12-21)
HEAD = {"big-top-meadow-bear.png": (0.260, 0.661, 0.450),
        "carrot-patch-bunny.png": (0.296, 0.706, 0.529),
        "chess-pals-daisy.png": (0.300, 0.701, 0.480),
        "cookie-rush-cubby.png": (0.180, 0.638, 0.420),
        "cozy-kitchen-pepper.png": (0.180, 0.619, 0.420),
        "flying-pig-racers-rosie.png": (0.100, 0.596, 0.560),
        "parcel-post-mabel.png": (0.140, 0.636, 0.460),
        "snowfall-stars-snowball.png": (0.020, 0.564, 0.500),
        "sock-drawer-tumble.png": (0.100, 0.624, 0.433),
        "spider-solitaire-lacey.png": (0.080, 0.767, 0.500),
        "teacup-cryptics-rosie.png": (0.330, 0.893, 0.480),
        "tile-garden-hazel.png": (0.183, 0.652, 0.592),
        "yarn-paws-mochi.png": (0.119, 0.633, 0.433)}
SCREEN_H = 0.86              # screen height as a share of the card height
SCREEN_W = 0.90              # ...and the most width it may take
HEAD_H = 0.28                # every peeking mascot's head height, as a share of the card height
HEAD_Y = 0.52                # ...and where its head top sits
FACE_OUT = 0.50              # its face centre sits this many head-heights left of the board


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


# Boxes cropped tight inside the game's own board outline, with no pad, so no game wallpaper shows between
# the board and the tile frame (Jaime, 2026-12-21). The tile frame stands in for the board's own outline.
TIGHT = {
    "hamster-tubes":         (428, 267, 772, 611),
    "yarn-paws":             (543, 143, 1102, 712),
    "toy-box":               (441, 268, 761, 588),
    "masyu":                 (428, 305, 773, 648),
    "double-bubble":         (299, 62, 894, 660),
    "patchwork-sums":        (145, 69, 738, 654),
    "sock-drawer":           (128, 131, 685, 688),
    "little-constellations": (384, 228, 840, 664),
    "noon-and-moon":         (456, 322, 744, 610),
    "lantern-festival":      (435, 331, 770, 656),
    "galaxies":              (450, 311, 751, 612),
    "snowfall-stars":        (432, 364, 768, 698),
    "sunny-stacks":          (207, 191, 671, 656),
    "cake-stacks":           (464, 286, 738, 557),
    "teacup-cryptics":       (173, 187, 600, 607),
    "parcel-post":           (520, 90, 1041, 622),
    "sparkle-swap":          (481, 110, 1061, 690),
    "circuit-trace":         (642, 184, 998, 640),
    "picross":               (381, 154, 818, 548),     # refreshed capture (graph paper look, 2026-12-21)
    "chess-pals":            (187, 150, 691, 654),
    "crossroads":            (370, 166, 830, 626),     # inside the board, softer greens (2026-12-21)
}
# Not tight: Fish Tanks and Big Top Meadow keep clue numbers outside the board; Spider Solitaire, Tile Garden and
# Four's Company have no board frame.


def framed(src, box, color, W, H, mascot=None, pad=10):
    S = 3                                    # draw at 3x, then shrink, for smooth edges
    w, h = W * S, H * S
    bg = mix(hexrgb(color), (255, 255, 255), 0.45)
    card = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(card)
    dot, step = mix(bg, (255, 255, 255), 0.55), round(H / 12) * S      # flat polka dots, same density at both sizes
    for row, yy in enumerate(range(0, h + step, step)):
        for xx in range((row % 2) * step // 2, w + step, step):
            r = 0.0055 * h
            d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=dot)

    x0, y0, x1, y1 = box
    sub = src.crop((max(0, x0 - pad), max(0, y0 - pad), min(src.width, x1 + pad), min(src.height, y1 + pad)))
    mas, maxw = None, w * SCREEN_W
    if mascot:      # sized first, by its head: every mascot's head is HEAD_H of the card height
        mas = Image.open(HERE / "art" / mascot).convert("RGBA")
        mas = mas.crop(mas.getbbox())
        ht, hb, hx = HEAD[mascot]
        mh = round(h * HEAD_H / (hb - ht))
        mas = mas.resize((round(mas.width * mh / mas.height), mh), Image.LANCZOS)
        maxw = min(maxw, w - 2 * (FACE_OUT + 0.65) * h * HEAD_H)   # room left of the board for the whole face
    k = min(h * SCREEN_H / sub.height, maxw / sub.width)
    sub = sub.resize((round(sub.width * k), round(sub.height * k)), Image.LANCZOS)
    r, ow, sh = round(0.044 * h), max(2 * S, round(0.011 * h)), round(0.019 * h)
    px = (w - sub.width) // 2
    py = (h - sub.height) // 2 - sh // 2

    if mas:         # peeks out from behind the board's lower-left corner, leaning out, body running off the bottom
        mas = mas.rotate(9, resample=Image.BICUBIC, expand=True)
        mx = round(px - FACE_OUT * h * HEAD_H - hx * mas.width)  # every face peeks the same way out past the board's edge
        mx = max(mx, round(0.7 * h * HEAD_H - hx * mas.width))   # ...but never runs off the card's left edge (Lacey's wide face)
        top = mas.height / 2 + (ht * mh - mh / 2) * math.cos(math.radians(9))     # the head's top, in the turned art
        my = round(h * HEAD_Y - top)
        my = max(my, h - round(mas.height * 0.97))                # short all-in-one characters still run off the bottom
        card.paste(mas, (mx, my), mas)

    d.rounded_rectangle((px, py + sh, px + sub.width, py + sub.height + sh), r, fill=INK)     # flat shadow
    mask = Image.new("L", sub.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, sub.width - 1, sub.height - 1), r, fill=255)
    card.paste(sub, (px, py), mask)
    d.rounded_rectangle((px, py, px + sub.width, py + sub.height), r, outline=INK, width=ow)
    return card.resize((W, H), Image.LANCZOS)


def build():
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    for gid, box in SUBJECT.items():
        p = HERE / "raw" / f"{gid}.jpg"
        if not p.exists():
            print("missing", p)
            continue
        src = Image.open(p).convert("RGB")
        if gid == "music-shrine":            # hide the page scrollbar in that capture
            strip = src.crop((src.width - 40, 0, src.width - 20, src.height)).resize((20, src.height))
            src.paste(strip, (src.width - 20, 0))
        # arcade tiles are square, just the game and a little of its colour round it (Jaime, 2026-12-21);
        # portfolio cards: the same wide frame, also without mascots, so every card matches (Jaime, 2026-12-21)
        for W, H, tag, mas in ((480, 480, "tile", None), (800, 480, "card", None)):
            framed(src, TIGHT.get(gid, box), COLOR[gid], W, H, mas, pad=0 if gid in TIGHT else 10).save(
                out / f"{gid}-{tag}.jpg", quality=86, optimize=True, progressive=True)
    print("built", len(SUBJECT), "games into", out)


def build_portfolio_only():
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    for name, (src, color, dest) in PORTFOLIO_ONLY.items():
        im = Image.open(HERE / "portfolio-src" / src).convert("RGB")
        card = framed(im, (0, 0, im.width, im.height), color, 800, 480)
        if dest.endswith(".png"):
            card.save(out / dest, optimize=True)
        else:
            card.save(out / dest, quality=86, optimize=True, progressive=True)
    print("built", len(PORTFOLIO_ONLY), "portfolio-only cards")


def install(arcade, portfolio):
    out = HERE / "out"
    for gid, (a, p) in NAMES.items():
        shutil.copyfile(out / f"{gid}-tile.jpg", Path(arcade) / "img" / f"{a}.jpg")
        shutil.copyfile(out / f"{gid}-card.jpg", Path(portfolio) / "images" / f"{p}.jpg")
        print(f"{gid:22s} -> arcade/img/{a}.jpg  portfolio/images/{p}.jpg")
    for name, (src, color, dest) in PORTFOLIO_ONLY.items():
        if (out / dest).exists():
            shutil.copyfile(out / dest, Path(portfolio) / "images" / dest)
            print(f"{name:22s} -> portfolio/images/{dest}")


if __name__ == "__main__":
    if sys.argv[1] == "build":
        build()
        build_portfolio_only()
    elif sys.argv[1] == "install":
        install(sys.argv[2], sys.argv[3])
