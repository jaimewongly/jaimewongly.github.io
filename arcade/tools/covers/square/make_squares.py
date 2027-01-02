"""The SQUARE card pictures (Jaime, 2027-01-02, tiles mock 2 "A"): the game's best square view, no wallpaper, no floor,
its cover buddy small and full body in the bottom-left corner, feet tucked inside the picture. The brown frame and cream
mat round the photo are drawn by the card's CSS (town.css / arcade.css), not baked in.

  python arcade/tools/covers/square/make_squares.py [ids|all]   -> arcade/img/sq/<id>.jpg (480x480)
  python arcade/tools/covers/square/make_squares.py --audit     also writes square/audit.json (aspect, resolution, friend size)

Inputs:
  boards/<id>.png          the board capture (the same one the covers use; recapture with render_covers.py --boards <id>)
  boards/sq-<id>.png       OPTIONAL: a square view made for the card (a recapture or a chosen moment); used instead of
                           the board when it exists, drawn to fill the square (cover-cropped to square if it isn't)
  square/fr/<id>.png       the buddy alone at the covers' true scale (grab_friends.py <id>)
  SQ[id] below             per-game tweaks: crop box of the board, alignment, buddy crop/flip

Body size: every cover stands its buddy at the house scale (0.825 px a closet unit, a body of ~158 px feet to head top
on the 480 cover, hats and ears not counted), so one fixed scale gives every friend the same BODY height: BODY (0.385)
of the picture. The feet (the lowest solid row, not the soft ground shadow) sit FEET_GAP above the bottom edge.
"""
import json, os, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
COV = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(COV, "..", "..", ".."))
sys.path.insert(0, COV)
from check_covers import games

N = 960                  # composed at 2x, saved at OUT
OUT = 480
BODY = 0.385             # the friend's body (feet to head top, no hat/ears) as a share of the picture height
HOUSE_BODY = 158.4 * 2   # that body on the 2x friend grab: 192 closet units x 0.825 px x 2
FEET_GAP = 0.035         # the feet's solid bottom this far above the picture's bottom edge
LEFT_GAP = 0.025         # the friend's leftmost pixel this far from the left edge

# per-game tweaks:
#   crop: [x0, y0, x1, y1] fractions of the board picture to use (a chosen square moment from a tall/wide capture)
#   align: "right" | "center" | "left" (where a board narrower than the square sits; tall boards default right, so the
#          friend stands in the free band)   valign: "top" | "center" | "bottom"
#   frcrop: [y0, y1] fraction rows of the friend grab to keep (e.g. Lofty: the basket, not the whole balloon)
#   frscale: multiply the friend's scale (for a drawing bigger than a body, e.g. Lofty's pig in its basket)
#   frfade: fraction of the (cropped) friend's height to fade out at its top (soft cut for ropes/strings)
#   fr: another game's friend grab to use   solo: True keeps only the friend (drops loose bits, e.g. juggled gems)
#   nofriend: True (no buddy on the card)
SQ = {
    # The game fills the whole square, never a plain strip beside it (Jaime, 2027-01-02): tall and wide boards are cut
    # where nothing is sliced through (between rows, above a header)
    "cookie-box": {"crop": [0.0, 0.03, 1.0, 0.915]},
    "just-a-splash": {"crop": [0.01, 0.0, 0.99, 0.848]},
    "circuit-trace": {"crop": [0.0, 0.157, 1.0, 0.938]},
    "trail-ride": {"crop": [0.0, 0.125, 1.0, 0.94]},
    "sliding-vines": {"crop": [0.0, 0.0, 1.0, 0.877]},
    "garden-strands": {"crop": [0.07, 0.06, 0.93, 0.816]},
    "seating-plan": {"crop": [0.0, 0.202, 1.0, 1.0]},
    "rain-garden": {"crop": [0.0, 0.135, 1.0, 0.933]},
    "beetle-match": {"crop": [0.0, 0.0, 1.0, 0.796]},
    "clover-journal": {"crop": [0.06, 0.065, 0.94, 0.945]},
    "strata": {"crop": [0.01, 0.127, 0.985, 1.0]},
    "shunting-yard": {"crop": [0.01, 0.175, 0.99, 0.9917]},
    "plain-crossword": {"crop": [0.0, 0.066, 1.0, 1.0]},
    "picross": {"crop": [0.105, 0.0, 1.0, 1.0]},
    "spider-solitaire": {"crop": [0.131, 0.04, 0.97, 0.955]},
    "tile-garden": {"crop": [0.0, 0.131, 1.0, 1.0]},
    "snug-lunch": {"crop": [0.03, 0.0, 0.97, 1.0]},
    "hanagrams": {"fit": True},   # its own page colour runs to the edges, so nothing to trim
    "racer": {"crop": [0.2, 0.0, 0.7107, 0.715]},
    "hamster-tubes": {"crop": [0.05, 0.035, 0.945, 0.93]},   # clear of the cut-off toys under the board
    "billiards": {"crop": [0.0, 0.21, 1.0, 0.7636]},
    "balloon-heights": {"fr": "weigh-in"},   # Lofty: Snowball standing with his pinwheel, as on Best in Show (Jaime, 2027-01-02)
    "little-pinball": {"solo": True},        # Luigi without the loose sparks, so he stands as far left as the others
    "sparkle-swap": {"solo": True},          # the bear without his juggled gems: they got lost on the gem board (Jaime)
    "teacup-cryptics": {"frscale": 0.8},     # Rosie at her Hanagrams size (Jaime)
}


def card_colour(g):
    c = (g.get("color") or "#f3e6d2").lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def board_layer(id, g, t):
    """The board (or its square view) fitted into the N x N square on the card colour. Returns (image, info)."""
    bg = Image.new("RGBA", (N, N), card_colour(g) + (255,))
    sq = os.path.join(COV, "boards", f"sq-{id}.png")
    src = sq if os.path.exists(sq) else os.path.join(COV, "boards", id + ".png")
    im = Image.open(src).convert("RGBA")
    w0, h0 = im.size
    if "crop" in t:
        x0, y0, x1, y1 = t["crop"]; im = im.crop((round(x0 * w0), round(y0 * h0), round(x1 * w0), round(y1 * h0)))
    w, h = im.size
    if not t.get("fit") and (src == sq or 0.94 < w / h < 1.07) and w != h:   # nearly square: cover-crop to square, centred
        s = min(w, h); im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)); w = h = s
    k = min(N / w, N / h); bw, bh = round(w * k), round(h * k)
    im = im.resize((bw, bh), Image.LANCZOS)
    al = t.get("align", "right" if bw < N * 0.9 else "center")
    x = {"left": 0, "center": (N - bw) // 2, "right": N - bw}[al]
    y = {"top": 0, "center": (N - bh) // 2, "bottom": N - bh}[t.get("valign", "center")]
    bg.alpha_composite(im, (x, y))
    return bg, {"src": os.path.basename(src), "aspect": round(w / h, 3), "short_px": min(w, h), "long_px": max(w, h), "fill": round(1 - (bw * bh) / (N * N), 3), "board_box": [x, y, bw, bh]}


def friend_layer(id, t):
    p = os.path.join(HERE, "fr", t.get("fr", id) + ".png")
    if t.get("nofriend") or not os.path.exists(p): return None, {"friend": None}
    fr = Image.open(p).convert("RGBA")
    if "frcrop" in t:
        y0, y1 = t["frcrop"]; H = fr.size[1]; keep = Image.new("RGBA", fr.size); keep.paste(fr.crop((0, round(y0 * H), fr.size[0], round(y1 * H))), (0, round(y0 * H))); fr = keep
    if t.get("solo"):   # flood from the middle of the lowest solid row: what it reaches is the friend
        m = fr.getchannel("A").point(lambda v: 255 if v > 200 else 0); x0, _, x1, y1 = m.getbbox()
        sx = next(x for x in sorted(range(x0, x1), key=lambda x: abs(x - (x0 + x1) / 2)) if m.getpixel((x, y1 - 6)))
        ImageDraw.floodfill(m, (sx, y1 - 6), 128)
        m = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5))
        fr.putalpha(ImageChops.multiply(fr.getchannel("A"), m))
    a = fr.getchannel("A"); bb = a.getbbox()
    if not bb: return None, {"friend": None}
    fr = fr.crop(bb); a = fr.getchannel("A")
    if t.get("frfade"):
        f = max(1, round(t["frfade"] * fr.size[1])); ramp = Image.new("L", fr.size, 255)
        for y in range(f): ramp.paste(round(255 * y / f), (0, y, fr.size[0], y + 1))
        fr.putalpha(ImageChops.multiply(a, ramp)); a = fr.getchannel("A")
    # the feet: the lowest row with a solid run (the ground shadow is soft, alpha well under 200)
    solid = a.point(lambda v: 255 if v > 200 else 0)
    feet = solid.getbbox()[3] if solid.getbbox() else fr.size[1]
    k = BODY * N / HOUSE_BODY * t.get("frscale", 1)
    fw, fh = round(fr.size[0] * k), round(fr.size[1] * k)
    fr = fr.resize((fw, fh), Image.LANCZOS)
    if t.get("flip"): fr = fr.transpose(Image.FLIP_LEFT_RIGHT)
    fx = round(LEFT_GAP * N); fy = round(N - FEET_GAP * N - feet * k)
    fy = min(fy, N - 6 - fh)   # nothing (shadow included) runs off the bottom
    return (fr, (fx, fy)), {"friend": {"w": round(fw / N, 3), "h": round(fh / N, 3), "top": round(fy / N, 3), "feet_gap": round((N - fy - feet * k) / N, 3)}}


def make(id, g):
    t = SQ.get(id, {})
    im, info = board_layer(id, g, t)
    f, finfo = friend_layer(id, t)
    if f: im.alpha_composite(f[0], f[1])
    info.update(finfo)
    os.makedirs(os.path.join(REPO, "arcade", "img", "sq"), exist_ok=True)
    im.convert("RGB").resize((OUT, OUT), Image.LANCZOS).save(os.path.join(REPO, "arcade", "img", "sq", os.path.basename(g["img"] or id + ".jpg")), quality=88)
    return info


def main():
    a = sys.argv[1:]
    audit = "--audit" in a; a = [x for x in a if x != "--audit"]
    gs = {g["id"]: g for g in games() if not g["hidden"]}
    ids = list(gs) if not a or a == ["all"] else [x for s in a for x in s.split(",")]
    res = {}
    for id in ids:
        res[id] = make(id, gs[id]); print(id, json.dumps(res[id]), flush=True)
    if audit: json.dump(res, open(os.path.join(HERE, "audit.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
