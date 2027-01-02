# Tartlet round 9: round-7 finales (custard showing) + round-8 crust/cards/gold b/specks; separate dense fields for gameplay slices.
import math, random
import sheet7 as S7
import sheet8 as S8
import sheet9base as B
from sheet7 import G, F, S6, box, shoot, use, tuse, O, f1, blob, ol, GX, GY, WB, CX, CY, CREAM, CREAM_D, CREAM_L
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r9/"
R4 = S6.R4

# ---------------------------------------------------------------- rounded rosette: piped lobes, no points (so it never reads as a star)
def rosette9(v=0):
    rng = random.Random(7)
    n, rr, lr = 8, 5.6, 3.7
    lobes = [(rr * math.cos(i * 2 * math.pi / n), rr * math.sin(i * 2 * math.pi / n)) for i in range(n)]
    s = "".join(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{lr}" fill="{CREAM}" stroke="{O}" stroke-width="1.5"/>' for x, y in lobes)
    s += "".join(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{lr - .05}" fill="{CREAM}"/>' for x, y in lobes)
    s += f'<circle r="3.6" fill="#fbf3e2"/><circle r="3.6" fill="none" stroke="{CREAM_D}" stroke-width=".6" opacity=".6"/>'
    s += blob(-3.2, -3.6, 2.4, 1.2, -35, .7, CREAM_L)
    s += S8.specks(rng, 5, 7, .42, .42, .58).replace("#9a6a3c", "#8a5a34").replace("<circle cx=", "<circle transform=\"translate(0 0)\" cx=")
    return s
G.rosette = rosette9

# ---------------------------------------------------------------- gold leaf b, with rounder torn points
_torn0 = S7._torn
S7._torn = lambda rng, R, n=22, rough=.28, sx=1.0, sy=.78: _torn0(rng, R, n=16, rough=.19, sx=sx, sy=sy)

# ---------------------------------------------------------------- the round-7 finale, with this round's crust, cards, specks and gold
B.card = lambda text, x, y, rot=-8, k=1.0: S8.plaque(x, y + 6, rot, 1.05)
B.dome = lambda r=30: S8.dome8(r)
B.custard = S8.custard8
B.gold = lambda v=0: '<use href="#gold_b"/>'
def finale9(kind, centre=True):
    """the composed finale tart in board units (viewBox 0 0 352 356): custard, medallion, border, second fruit, centrepiece, P & Co. card"""
    return B.finale(kind, centre).replace('href="#blu', 'href="#bb').replace('href="#kw', 'href="#kk')
def board9(kind, inner=None):
    """a tart inside the square fluted shell; inner defaults to the finale"""
    sh, cd = G.square_shell(352, 356, GX, GY, 5, 64)
    S6._c[0] += 1
    cid = f"b9{S6._c[0]}"
    return (sh + f'<clipPath id="{cid}"><path d="{cd}"/></clipPath><g clip-path="url(#{cid})">{inner if inner is not None else finale9(kind)}</g>'
            f'<path d="{cd}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".3"/>')

# ---------------------------------------------------------------- dense gameplay fields: edge to edge, cut cleanly into slices
BB = ["bb%d" % i for i in range(8)]; RS = ["rsp%d" % i for i in range(6)]; SB = ["sbh%d" % i for i in range(5)]; BK = ["blk%d" % i for i in range(6)]
def field9(kind):
    """a dense fruit field over the whole 5x5 board (board units), for cutting gameplay slices"""
    rng = random.Random("fd" + kind)
    s = S8.glazebed(kind)
    pick = lambda l: l[rng.randrange(len(l))]
    if kind == "strawberry":
        s += S8.hexfield(21, lambda x, y: use(pick(BB), "BLUE_SIL", x, y, 0, 1.25) if rng.random() < .07 else use(pick(SB), "STRAW_SIL", x, y, rng.uniform(0, 360), 1.55), rng)
    elif kind == "blueberry":
        s += S8.hexfield(15.6, lambda x, y: use(pick(RS), "RASP_SIL", x, y, rng.uniform(0, 360), 1.1) if rng.random() < 0 else use(pick(BB), "BLUE_SIL", x, y, rng.uniform(0, 360), 1.55), rng)
    elif kind == "raspberry":
        s += S8.hexfield(20, lambda x, y: use(pick(RS), "RASP_SIL", x, y, rng.uniform(0, 360), 1.5), rng)
    elif kind == "blackberry":
        s += S8.hexfield(22, lambda x, y: use(pick(RS), "RASP_SIL", x, y, rng.uniform(0, 360), 1.35) if rng.random() < 0 else use(pick(BK), "BLACK_SIL", x, y, rng.uniform(0, 360), 1.75), rng)
    elif kind == "kiwi":
        items = []
        for i in range(430, 0, -1):
            r = 9.8 * math.sqrt(i) + 20; a = i * 2.39996
            items.append(use("kk%d" % (i % 5), "KIWI_SIL", CX + r * math.cos(a), CY + r * math.sin(a), rng.uniform(0, 360), 1.18 + .25 * min(1, r / 160)))
        s += "".join(items)
    elif kind == "mango":
        s += G.rose_rings(CX, CY, 236, 1.7, rng, r0=4, dr=9.6, gap=17)
    elif kind == "peach":
        s += B.peach_scales(rng)
    return s
def cut9(kind, c0, r0, w, h, x, y, sc=.9, field=None):
    """one gameplay slice: cells (c0, r0), w x h, cut from field9(kind), at true phone size (sc)"""
    S6._c[0] += 1
    cid = f"c9{S6._c[0]}"
    W, H = w * 64 - 7, h * 64 - 7
    ox, oy = GX + c0 * 64 + 3.5, GY + r0 * 64 + 3.5
    return (f'<g transform="translate({x} {y}) scale({sc})"><rect x="1.5" y="2.5" width="{W}" height="{H}" rx="7" fill="#5a3420" opacity=".24"/>'
            f'<clipPath id="{cid}"><rect width="{W}" height="{H}" rx="7"/></clipPath><g clip-path="url(#{cid})"><g transform="translate({-ox} {-oy})">{field or field9(kind)}</g></g>'
            f'<rect width="{W}" height="{H}" rx="7" fill="none" stroke="{O}" stroke-width="2.4"/></g>')
def gold9():
    import re
    g = S8.gold8("b", "b")
    g = re.sub(r'<path d="M-5 2\.4[^>]*/>|<path d="M1\.6 -\.8[^>]*/>|<path d="M-2 4\.4[^>]*/>', "", g)
    return g.replace('r=".9" fill="#ffffff" opacity=".95"', 'r=".45" fill="#ffffff" opacity=".8"').replace('r="1.8" fill="#fffbe0" opacity=".45"', 'r="1.1" fill="#fffbe0" opacity=".35"')
def all_defs():
    import lemoncherry as LC   # tarts 8 and 9 (2027-01-02)
    return G.defs()[:-7] + S8.extra_defs() + f'<g id="kkh6">{S8.kiwi8(6)}</g>' + f'<g id="gold_b">{gold9()}</g>' + LC.defs() + "</defs>"
FONT = '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,600&display=swap" rel="stylesheet">'

FRUITS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]
def sheet(strip=None):
    W = 1400
    s, y0 = "", 30
    s += f'<text x="20" y="{y0}" class="h">Tartlet round 9: each finale tart (round-7 layout, custard showing) and the dense field its gameplay slices are cut from. True phone size.</text>'
    y0 += 16
    RH = 372
    for bi in range(8):
        col, row = bi % 2, bi // 2
        x, y = 20 + col * 690, y0 + row * RH
        if bi == 0:
            s += f'<svg x="{x}" y="{y}" width="300" height="304" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
            s += f'<text x="{x}" y="{y+322}" class="s">Pudding &amp; Co. finished tart (the bar)</text>'
            gx = x + 318
            s += box(gx, y, 110, 110, f'<g transform="translate(55 55) scale(5.5)"><use href="#gold_b"/></g>')
            s += box(gx + 120, y, 110, 110, f'<rect width="110" height="110" fill="#b3203a"/>' + tuse("t_ros", 55, 55, 0, 3.2) + f'<g transform="translate(55 54) scale(1.9)"><use href="#gold_b"/></g>' + tuse("t_ros", 24, 88, 0, 1.6) + f'<g transform="translate(24 87) scale(.9)"><use href="#gold_b"/></g>')
            s += f'<text x="{gx}" y="{y+128}" class="s">gold leaf b, rounder torn points: 5.5x, then true size</text>'
            s += box(gx, y + 146, 110, 110, f'<g transform="translate(55 55) scale(5)">{rosette9()}</g>')
            s += box(gx + 120, y + 146, 110, 110, f'<rect width="110" height="110" fill="#b3203a"/>' + tuse("t_rosb", 30, 32, 0, 2.0) + tuse("t_ros", 76, 40, 0, 2.0) + tuse("t_rosb", 52, 80, 0, 2.0))
            s += box(gx + 240, y + 146, 110, 110, f'<rect width="110" height="110" fill="#fbe6a4"/><g transform="translate(55 57) scale(1.35)">{S8.dome8(36)}</g>')
            s += f'<text x="{gx}" y="{y+274}" class="s">rounded rosette 5x, true size; vanilla specks on cream</text>'
            continue
        k = FRUITS[bi - 1]
        s += f'<svg x="{x}" y="{y}" width="300" height="304" viewBox="0 0 352 356">{board9(k)}</svg>'
        s += f'<text x="{x}" y="{y+322}" class="s">{k}: finale</text>'
        fld = field9(k)
        S6._c[0] += 1
        cid = f"sw{S6._c[0]}"
        s += (f'<svg x="{x+315}" y="{y}" width="170" height="170" viewBox="{GX} {GY} {WB} {WB}"><clipPath id="{cid}"><rect x="{GX}" y="{GY}" width="{WB}" height="{WB}" rx="14"/></clipPath>'
              f'<g clip-path="url(#{cid})">{fld}</g><rect x="{GX+1}" y="{GY+1}" width="{WB-2}" height="{WB-2}" rx="14" fill="none" stroke="{O}" stroke-width="3"/></svg>')
        s += f'<text x="{x+315}" y="{y+188}" class="s">its gameplay field (half size)</text>'
        s += cut9(k, 1, 1, 2, 2, x + 500, y, .9, fld)
        s += cut9(k, 3, 2, 2, 1, x + 500, y + 130, .9, fld)
        s += f'<text x="{x+500}" y="{y+200}" class="s">2x2 and 1x2 cuts, true size</text>'
    y = y0 + 4 * RH
    if strip:
        s += f'<text x="20" y="{y}" class="h">The finale, 6 frames from the GIF (tartlet-finale-9.gif)</text>'
        for i, p in enumerate(strip):
            s += f'<image href="{p}" x="{20 + i*228}" y="{y+14}" width="216" height="{216*strip_h_over_w:.0f}"/>'
        y += 30 + int(216 * strip_h_over_w)
    H = y + 10
    css = "text.h{font:700 18px Arial;fill:#5a3420}text.s{font:12px Arial;fill:#7a5a40}"
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONT}<style>html,body{{margin:0;background:#e9dfd0}}{css}</style></head><body>'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="display:block"><style>{css}</style><rect width="{W}" height="{H}" fill="#e9dfd0"/>{all_defs()}{s}</svg></body></html>'), W, H
strip_h_over_w = 1.6

if __name__ == "__main__":
    import os, sys, glob
    os.makedirs(D, exist_ok=True)
    strip = sorted(glob.glob(D + "strip_*.png")) if "--strip" in sys.argv else None
    html, W, H = sheet(strip)
    open(D + "sheet9.html", "w", encoding="utf-8").write(html)
    shoot([("file:///" + D + "sheet9.html", D + "sheet9.png")], W, H)
    print("ok", W, H, len(html) // 1000, "KB")
