"""Draws the Vietnamese, Italian and Dessert box foods into art/viet, art/italian and art/dessert (2026-12-28).

Top-down on each food's footprint, 100 units a square, like the other lunches' art: flat fills, the one house outline
#7a4e32 (4.5 round the dish, 3 on the food), 2-3 flat tones a surface, inner detail in a darker tone with no outline,
no gradients, no faces, never pure white. The cake slices, Swiss rolls and cookies come from the house prop collection
(house/js/props.js): tools/props_bake.json holds their drawings, made from props.js by tools/props_bake.html.
Run from anywhere:  python snug-lunch/tools/new_foods.py   (then python snug-lunch/tools/bundle_art.py)
"""
import json, math, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, "..", "art")
O = "#7a4e32"
CREAM = "#fffaf3"
PROPS = json.load(open(os.path.join(HERE, "props_bake.json"), encoding="utf-8"))
FOOT = {"1": (1, 1), "2": (2, 1), "3I": (3, 1), "3L": (2, 2), "4I": (4, 1), "4L": (3, 2), "4O": (2, 2), "4T": (3, 2),
        "5P": (2, 3), "6R": (3, 2)}


def f(v):
    s = "%.1f" % v
    return s[:-2] if s.endswith(".0") else s


# ---------------- little drawing helpers (all return SVG strings) ----------------
def ol(sw):
    return f' stroke="{O}" stroke-width="{f(sw)}"' if sw else ""


def C(cx, cy, r, fill, sw=0, extra=""):
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill}"{ol(sw)}{extra}/>'


def E(cx, cy, rx, ry, fill, sw=0, rot=0, extra=""):
    if isinstance(rot, str): rot, extra = 0, rot
    t = f' transform="rotate({f(rot)} {f(cx)} {f(cy)})"' if rot else ""
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}"{ol(sw)}{t}{extra}/>'


def R(x, y, w, h, r, fill, sw=0, rot=0, extra=""):
    if isinstance(rot, str): rot, extra = 0, rot
    t = f' transform="rotate({f(rot)} {f(x + w / 2)} {f(y + h / 2)})"' if rot else ""
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="{fill}"{ol(sw)}{t}{extra}/>'


def P(d, fill, sw=0, extra=""):
    return f'<path d="{d}" fill="{fill}"{ol(sw)}{extra}/>'


def ink(d, col, w=2.6, extra=""):
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{f(w)}"{extra}/>'


def G(inner, x=0, y=0, rot=0, s=1):
    t = []
    if x or y: t.append(f"translate({f(x)} {f(y)})")
    if rot: t.append(f"rotate({f(rot)})")
    if s != 1: t.append(f"scale({f(s)})")
    return f'<g transform="{" ".join(t)}">{inner}</g>' if t else inner


def blob_d(cx, cy, rx, ry, amp, seed=1, n=36):
    """a gently lumpy closed shape (props.js blob)"""
    pts = []
    for i in range(n):
        t = i / n * math.pi * 2
        r = 1 + amp * (math.sin(t * 5 + seed) * .55 + math.sin(t * 9 + seed * 2.3) * .3 + math.sin(t * 3 + seed * .7) * .25)
        pts.append((cx + math.cos(t) * rx * r, cy + math.sin(t) * ry * r))
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    m = mid(pts[-1], pts[0]); d = f"M{f(m[0])} {f(m[1])}"
    for i in range(n):
        q = mid(pts[i], pts[(i + 1) % n]); d += f"Q{f(pts[i][0])} {f(pts[i][1])} {f(q[0])} {f(q[1])}"
    return d + "Z"


def leaf(x, y, L, w, rot, fill, vein, sw=2.6):
    """a pointed leaf from its stem end (x,y), L long"""
    d = f"M0 0C{f(L * .25)} {f(-w)} {f(L * .75)} {f(-w)} {f(L)} 0C{f(L * .75)} {f(w)} {f(L * .25)} {f(w)} 0 0Z"
    return G(P(d, fill, sw) + ink(f"M{f(L * .12)} 0L{f(L * .8)} 0", vein, 1.8), x, y, rot)


def mint(x, y, s, rot, fill="#6fb35a", vein="#4f8f42"):
    """a sprig of three small leaves"""
    o = ""
    for a, L in ((-40, 15), (40, 15), (0, 18)):
        o += leaf(0, 0, L * s, 6 * s, a - 90, fill, vein, 2.2)
    return G(o, x, y, rot)


def lime(x, y, r, rot):
    """a lime wedge: rind arc and segments"""
    d = f"M{f(-r)} 0A{f(r)} {f(r)} 0 0 1 {f(r)} 0Z"
    di = f"M{f(-r * .8)} -1A{f(r * .8)} {f(r * .8)} 0 0 1 {f(r * .8)} -1Z"
    o = P(d, "#8cc24f", 3) + P(di, "#d6ec9a") + ink(f"M0 -1V{f(-r * .74)}M0 -1L{f(-r * .55)} {f(-r * .52)}M0 -1L{f(r * .55)} {f(-r * .52)}", "#b4d870", 1.8)
    return G(o, x, y, rot)


def chili(x, y, r):
    """a slice of red chili: a ring with seeds"""
    return C(x, y, r, "#e8603c", 2.2) + C(x, y, r * .5, "#f6c08a") + C(x + r * .2, y - r * .1, r * .14, "#fff1d6") + C(x - r * .2, y + r * .15, r * .14, "#fff1d6")


def scallion(x, y, r):
    return C(x, y, r, "#9bd583", 1.6) + C(x, y, r * .45, "#e7f5c8")


def shrimp(x, y, a, s=1):
    """half a pink shrimp, the curl and its stripes"""
    return G(P("M-12 0A12 10 0 0 1 12 0L6 0A6 4.5 0 0 0 -6 0Z", "#f59a7c", 2.2) + ink("M-6 -6.5L-4 -1.5M0 -9L0 -3M6 -6.5L4 -1.5", "#fbc4ae", 1.8), x, y, a, s)


def strawberry(x, y, a, s=1):
    return G(P("M0 -12C8 -10 10 4 0 12C-10 4 -8 -10 0 -12Z", "#d9465a", 2.4) + C(-3, -2, 1.1, "#f6e3b0") + C(3, 2, 1.1, "#f6e3b0") + C(0, 6, 1.1, "#f6e3b0") +
             P("M-6 -11Q0 -16 6 -11Q0 -8 -6 -11Z", "#6fb35a", 1.8), x, y, a, s)


def specks(rng, n, box, cols, r=(1.2, 2.2), shape="c"):
    x0, y0, x1, y1 = box; o = ""
    for i in range(n):
        x, y, c = rng.uniform(x0, x1), rng.uniform(y0, y1), cols[i % len(cols)]
        rr = rng.uniform(*r)
        o += C(x, y, rr, c) if shape == "c" else E(x, y, rr * 1.8, rr * .8, c, 0, rng.uniform(0, 180))
    return o


def clip(id_, shape, inner):
    return f'<clipPath id="{id_}">{shape}</clipPath><g clip-path="url(#{id_})">{inner}</g>'


def noodles(rng, box, col, shade, n=14, w=3.2):
    """a tangle of thin noodles: wavy strands in a box"""
    x0, y0, x1, y1 = box; o = ""
    for i in range(n):
        y = y0 + (y1 - y0) * (i + .5) / n + rng.uniform(-2, 2)
        d = f"M{f(x0 - 4)} {f(y)}"; x = x0 - 4
        while x < x1 + 4:
            nx = x + rng.uniform(14, 22); d += f"Q{f((x + nx) / 2)} {f(y + rng.uniform(-7, 7))} {f(nx)} {f(y + rng.uniform(-2, 2))}"; x = nx
        o += ink(d, shade, w + 1.6) + ink(d, col, w)
    return o


def dish(x, y, w, h, r, rim, well, inset=10):
    return R(x, y, w, h, r, rim, 4.5) + R(x + inset, y + inset, w - 2 * inset, h - 2 * inset, max(4, r - inset), well, 3)


def cells_path(cells, inset=8, r=26):
    has = set(cells); rs = ""; I, S = inset, 100 - 2 * inset
    for (x, y) in cells:
        rs += f'<rect x="{x * 100 + I}" y="{y * 100 + I}" width="{S}" height="{S}" rx="{r}"/>'
        if (x + 1, y) in has: rs += f'<rect x="{x * 100 + 50}" y="{y * 100 + I}" width="100" height="{S}"/>'
        if (x, y + 1) in has: rs += f'<rect x="{x * 100 + I}" y="{y * 100 + 50}" width="{S}" height="100"/>'
        if (x + 1, y) in has and (x, y + 1) in has and (x + 1, y + 1) in has: rs += f'<rect x="{x * 100 + 50}" y="{y * 100 + 50}" width="100" height="100"/>'
    return rs


def shaped_dish(cells, rim, well, inset=8, gap=10, r=26):
    """an L/T/P-shaped dish: a rim and a well, each one outlined shape"""
    out = cells_path(cells, inset, r); inn = cells_path(cells, inset + gap, max(8, r - gap))
    return (f'<g fill="{O}" stroke="{O}" stroke-width="9">{out}</g><g fill="{rim}">{out}</g>'
            f'<g fill="{O}" stroke="{O}" stroke-width="6">{inn}</g><g fill="{well}">{inn}</g>')


def prop(name, v, x, y, size):
    """a house prop (props.js), its base point at (x, y), size wide"""
    return f'<g transform="translate({f(x)} {f(y)}) scale({f(size / 40)})">{PROPS[name + ":" + str(v)]}</g>'


# ---------------- Vietnamese ----------------
def nuoc_cham(rng):
    # a small deep dish of clear amber fish sauce: a few chili rings, garlic flecks, a lime wedge on the rim
    o = C(50, 52, 36, "#cfe3ef", 4.5) + C(50, 52, 29, "#9cc4dc", 3) + C(50, 53, 24, "#e8a850", 3)
    o += ink("M34 46A17 17 0 0 1 48 36", "#f6cf86", 3, ' stroke-linecap="round"')
    for (x, y, r) in ((44, 60, 4.6), (58, 48, 4.2), (60, 63, 3.6)): o += chili(x, y, r)
    for (x, y) in ((42, 48), (52, 56), (64, 54), (50, 68), (38, 56)): o += R(x - 1.8, y - 1.4, 3.6, 2.8, 1, "#fbf3dc", 1, x * 7)
    return o + lime(78, 24, 13, 220)


def iced_coffee(rng):
    # a tall glass, side on: sweet condensed milk at the bottom, coffee over ice, a straw
    glass = "M24 18L76 18L70 88Q69 92 65 92L35 92Q31 92 30 88Z"
    o = R(54, 2, 7, 40, 3.5, "#8fd3bd", 2.6, 14)
    inner = R(0, 68, 100, 40, 0, "#f4e2b8") + R(0, 30, 100, 40, 0, "#8a5034") + P("M0 64Q25 60 50 66T100 64L100 70L0 70Z", "#b07a4e")
    for (x, y, a) in ((30, 30, -12), (50, 26, 10), (56, 44, -6), (34, 46, 16)):
        inner += R(x, y, 15, 14, 4, "#e9dccb", 2.4, a) + R(x + 3, y + 3, 5, 3, 1.5, "#f8f0e2", 0, a)
    o += clip("g", P(glass, "#fff"), inner) + P(glass, "none", 4.5) + ink("M27 24L73 24", "#efe6d6", 2.4)
    o += ink("M66 34L63 82", "#f3ecdf", 3, ' stroke-linecap="round" opacity=".7"')
    return o


def che_ba_mau(rng):
    # che ba mau in a wide glass: red beans, yellow mung bean, bright green pandan jelly, coconut cream on top
    glass = "M16 24L84 24L77 88Q76 92 72 92L28 92Q24 92 23 88Z"
    inner = R(0, 72, 100, 30, 0, "#b8443c") + specks(rng, 10, (24, 76, 76, 90), ["#8a2e2e", "#d0645a"], (2.4, 3.4))
    inner += R(0, 56, 100, 17, 0, "#ffd04a") + ink("M0 72Q25 69 50 73T100 72", "#e8aa2a", 2.4)
    inner += R(0, 40, 100, 17, 0, "#e8f2d8")
    inner += R(0, 42, 100, 14, 0, "#7ccc5a")
    for (x, y) in ((26, 46), (44, 50), (60, 45), (36, 52), (68, 51)): inner += R(x - 5, y - 2, 10, 4, 2, "#4fae3a")
    inner += ink("M0 56Q25 53 50 57T100 56", "#a8d890", 2)
    inner += R(0, 24, 100, 18, 0, "#f6efe0") + R(56, 27, 13, 11, 3, "#d8eaf2", 2, 12)
    o = clip("cb", P(glass, "#fff"), inner) + P(glass, "none", 4.5)
    o += P("M14 26Q50 6 86 26Q50 32 14 26Z", "#fbf3e2", 3.4) + ink("M30 20Q50 13 70 20", "#e6d8ba", 2.4)
    o += R(60, 0, 7, 32, 3.5, "#e8603c", 2.6, 16)
    return o


def do_chua(rng):
    # a little dish heaped with thin matchsticks of pickled carrot and daikon
    o = C(50, 50, 40, "#cfe3ef", 4.5) + C(50, 50, 31, "#f3e2a8", 3)
    for i in range(34):
        x, y = rng.uniform(30, 70), rng.uniform(32, 68)
        if (x - 50) ** 2 + (y - 50) ** 2 > 330: continue
        o += R(x - 9, y - 1.5, 18, 3, 1.4, "#ff8a3a" if i % 2 else "#fbf6e8", 1.4, rng.uniform(-30, 30))
    return o


def banh_flan(rng):
    # caramel flan on a little plate, side on, with a pool of coffee caramel and crushed ice
    o = E(50, 72, 42, 16, "#fffaf3", 4.5) + E(50, 70, 34, 11, "#c98238")
    o += P("M22 66L28 34Q50 26 72 34L78 66Q50 76 22 66Z", "#f6d070", 4) + P("M64 32Q72 34 78 66Q72 70 64 71Q70 50 64 32Z", "#e8b850")
    o += E(50, 34, 22, 7, "#b8621e", 3) + ink("M30 40Q32 48 30 54M70 40Q68 48 70 54M50 41L50 52", "#c06e28", 3)
    o += E(44, 33, 7, 2, "#d68a40")
    return o


def coconut(rng):
    # a young green coconut, side on, its top sliced off to show the white flesh, a straw in it
    body = "M50 22Q84 22 86 54Q86 88 50 90Q14 88 14 54Q16 22 50 22Z"
    o = P(body, "#8cc24f", 4.5) + P("M74 30Q86 40 86 54Q86 88 50 90Q76 78 74 30Z", "#74a83e") + ink("M28 46Q26 62 34 78", "#a8d670", 3.4, ' stroke-linecap="round"')
    o += E(50, 28, 30, 9, "#f4ecd8", 3.5) + E(50, 29, 21, 5.5, "#e8dcc0") + E(54, 29, 6, 2.4, "#d8ecf0")
    o += R(52, 2, 7, 30, 3.5, "#ff9a4a", 2.6, 16) + C(68, 26, 6, "#f6a8b4", 2.2) + C(68, 26, 2.2, "#ffd466")
    return o


def salad_rolls(rng):
    # see-through rice paper: the shrimp, herbs and noodles show through clearly
    o = ""
    for i, cx in enumerate((50, 150)):
        rot = (-6, 7)[i]
        inside = (R(-22, -38, 44, 76, 22, "#f2ecd8") + noodles(rng, (-22, 0, 22, 34), "#fbf6ea", "#e4dcc6", 5, 2.6) +
                  P("M-22 -16Q-10 -34 0 -16Q10 -36 22 -16L22 4Q0 -6 -22 6Z", "#9bd583") + ink("M-14 -18Q-4 -26 4 -16M6 -20Q14 -28 18 -16", "#6fb35a", 2.2) +
                  leaf(-14, -2, 16, 5, -30, "#4f9a4a", "#3a7a38", 2) + leaf(12, -4, 15, 5, -150, "#5fa84d", "#3f7f3a", 2))
        for (sx, sy, a) in ((-7, -22, -30), (8, 4, 30)): inside += shrimp(sx, sy, a, 1.05)
        inside += R(-22, -38, 44, 76, 22, "#fffaf3", 0, extra=' opacity=".2"')
        roll = R(-26, -42, 52, 84, 26, "#f6efe0", 3.5)
        gloss = ink("M-16 -32Q-6 -37 4 -36", "#fffaf3", 2.6, ' stroke-linecap="round"') + ink("M-20 -12L-20 18", "#fffaf3", 2.4, ' stroke-linecap="round" opacity=".8"')
        o += G(roll + clip(f"gc{i}", R(-22, -38, 44, 76, 22, "#fff"), inside) + R(-22, -38, 44, 76, 22, "none", 2, extra=' opacity=".35"') + gloss, cx, 50, rot)
    return o


def thit_nuong(rng):
    # two bamboo skewers of lemongrass pork, the sticks showing at both ends, charred edges and scallion oil
    o = P("M10 50Q40 10 100 14Q170 12 192 50Q170 90 100 86Q40 90 10 50Z", "#7cb862", 4.5) + ink("M24 50L180 50M64 50L50 32M64 50L50 68M120 50L106 30M120 50L106 70", "#5e9a4a", 2.6)
    for (y, sh) in ((34, 0), (66, 12)):
        o += ink(f"M8 {y}L194 {y}", O, 8, ' stroke-linecap="round"') + ink(f"M8 {y}L194 {y}", "#e8c890", 4, ' stroke-linecap="round"')
        for k in range(4):
            x = 52 + k * 34 + sh - 6
            o += R(x - 13, y - 11, 26, 22, 6, "#b8703c", 3, (k * 7) % 11 - 5) + R(x - 7, y - 4, 16, 10, 4, "#94522c", 0, (k * 7) % 11 - 5)
            o += ink(f"M{x - 8} {y - 7}L{x - 2} {y + 7}M{x + 2} {y - 8}L{x + 8} {y + 5}", "#5e2e18", 3)
    return o


def wontons(rng):
    # fried wonton purses: a puffed golden middle, the wrapper pinched into a frilly crinkled top, and sweet chili sauce
    o = R(6, 10, 188, 80, 16, "#f6efe0", 3)
    for (x, y, a) in ((36, 54, -10), (80, 46, 12), (124, 56, -4)):
        frill = "M-24 4"
        for i in range(8):
            ang = 3.4 - i * .42; frill += f"Q{f(math.cos(ang + .21) * 30)} {f(-math.sin(ang + .21) * 26 - 6)} {f(math.cos(ang - .21) * 24)} {f(-math.sin(ang - .21) * 20 - 4)}"
        w = P(frill + "Q20 16 0 18Q-20 16 -24 4Z", "#eeb860", 3) + ink("M0 -18L0 -10M-9 -15L-6 -8M9 -15L6 -8M-16 -6L-11 -2M16 -6L11 -2", "#c98a3a", 2.2)
        w += specks(rng, 6, (-18, -14, 18, 12), ["#f8d890", "#c47a26"], (1, 1.7))
        o += G(w, x, y, a)
    o += C(166, 50, 20, "#cfe3ef", 3.5) + C(166, 50, 13.5, "#e8503c", 2.6) + specks(rng, 6, (158, 42, 174, 58), ["#f6c08a", "#fff1d6"], (1, 1.6))
    return o


def banh_mi(rng):
    o = P("M12 60Q10 84 40 86L262 86Q290 84 288 60Z", "#e8a85a", 4.5) + P("M20 62L280 62Q280 70 272 74L28 74Q20 70 20 62Z", "#f6dca8")
    o += P("M18 62Q80 50 150 58T284 60L284 64L16 64Z", "#d07a5a", 3)                                    # a band of pork
    clumps = "M16 50"
    for k in range(14): clumps += f"Q{f(26 + k * 19.5)} {38 + (k % 3) * 4} {f(36 + k * 19.5)} {50 - (k % 2) * 3}"
    o += P(clumps + "L284 58L16 58Z", "#ff9a4a", 3)                                                        # pickled carrot
    for k in range(7): o += E(36 + k * 38, 46 + (k % 2) * 3, 9, 4, "#f8f1e2", 2.2, -10 + k * 5)            # and daikon
    for x in (60, 142, 224): o += R(x - 14, 40, 28, 8, 4, "#9bd583", 2.4, -6) + ink(f"M{x - 10} 44L{x + 10} 43", "#cfeab0", 1.8)
    for x in (30, 104, 184, 266): o += mint(x, 38, .9, 0, "#5fa84d", "#3f7f3a")
    o += chili(124, 40, 5)
    o += P("M10 40Q8 8 56 8L244 8Q292 8 290 40Q240 46 150 44Q60 46 10 40Z", "#f0b25e", 4.5) + P("M24 18Q30 13 56 13L244 13Q270 13 276 18Q240 17 150 17Q60 17 24 18Z", "#f6c98a")
    for x in (70, 120, 170, 220): o += P(f"M{x - 18} 29Q{x} 20 {x + 18} 25Q{x} 29 {x - 18} 29Z", "#f8dca0", 2.4)
    return o


def herbs(rng):
    # a herb plate filled along the whole L: overlapping lettuce, sprigs of Thai basil and mint, a lime wedge
    o = shaped_dish([(0, 0), (0, 1), (1, 1)], "#cfe3ef", "#f4f8f6")
    o += G(leaf(0, 0, 60, 22, -60, "#a0589a", "#7a3a78", 3) + leaf(0, 0, 54, 18, -60, "#5fa84d", "#3f7f3a", 0), 120, 178)   # a perilla leaf, purple underneath
    for (x, y, rx, ry, sd, c) in ((50, 46, 32, 36, 3, "#9bd583"), (46, 116, 32, 30, 5, "#b2e090"), (98, 152, 30, 28, 7, "#9bd583")):
        o += P(blob_d(x, y, rx, ry, .14, sd), c, 3) + ink(f"M{x - 18} {y - 10}Q{x} {y} {x + 16} {y + 14}", "#6fb35a", 2.6)
    for (x, y, a) in ((40, 70, -60), (58, 36, -110), (36, 128, -80)):   # Thai basil sprigs, purple stems
        o += G(ink("M0 0L0 -26", O, 5, ' stroke-linecap="round"') + ink("M0 0L0 -26", "#8a5a7a", 2.6, ' stroke-linecap="round"') + leaf(0, -8, 16, 6, -40, "#4f9a4a", "#3a7a38", 2.2) + leaf(0, -14, 16, 6, -140, "#4f9a4a", "#3a7a38", 2.2) + leaf(0, -24, 14, 5.6, -90, "#4f9a4a", "#3a7a38", 2.2), x, y, a + 90)
    o += mint(96, 146, 1.5, 10, "#3f8a3a", "#2e6a2e") + mint(160, 126, 1.3, -30, "#3f8a3a", "#2e6a2e") + chili(150, 168, 5)
    return o + lime(166, 156, 18, 160)


def cha_gio(rng):
    # golden fried spring rolls, blistered and bumpy, on lettuce; one cut open to show the filling
    o = dish(6, 10, 388, 80, 34, "#fffaf3", "#f6efe0")
    o += P(blob_d(200, 50, 172, 26, .06, 2, 60), "#9bd583", 3) + ink("M40 50Q120 40 200 52T360 48", "#6fb35a", 2.6)
    for k in range(3):
        x = 66 + k * 96
        o += R(x - 42, 32, 84, 36, 17, "#d98a3e", 3.5)
        o += specks(rng, 10, (x - 32, 38, x + 32, 62), ["#eeb466", "#b8661e"], (1.8, 3)) + ink(f"M{x - 30} 41Q{x} 36 {x + 30} 41", "#f2c076", 2.6)
    x = 346
    o += R(x - 26, 32, 42, 36, 17, "#d98a3e", 3.5) + E(x + 14, 50, 10, 18, "#f2d6a0", 3)
    o += C(x + 12, 44, 3.4, "#f59a7c") + C(x + 16, 56, 2.6, "#ff9a4a") + C(x + 10, 57, 2.2, "#9bd583") + ink(f"M{x + 8} 40Q{x + 14} 48 {x + 9} 52", "#fbf3dc", 1.8)
    return o


def com_tam(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1), (2, 1)], "#fffaf3", "#f6efe0")
    o += R(42, 120, 216, 60, 30, "#fbf3dc", 3) + ink("M54 136Q150 122 246 136", "#fffaf3", 3, ' stroke-linecap="round"') + specks(rng, 46, (48, 128, 256, 172), ["#ebdcb6", "#e2d0a6"], (1.4, 2.2), "e")   # a rounded mound of broken rice
    o += P(blob_d(52, 72, 30, 44, .1, 2), "#b8663a", 3.5) + ink("M36 46L66 66M32 66L64 92M40 90L62 102", "#7e3e22", 3) + E(44, 54, 7, 4, "#d48a5a", 0, -30)   # grilled pork chop
    o += C(80, 66, 3, "#9bd583") + C(38, 84, 2.6, "#9bd583")
    o += P(blob_d(206, 144, 32, 27, .12, 6), "#fbf6ea", 3) + C(210, 146, 12, "#ffc23a", 2.6) + E(214, 144, 4, 2.4, "#ffdb7a", 0, -30)   # fried egg
    for k in range(3):
        o += G(P("M-12 0A12 12 0 0 1 12 0Z", "#9bd583", 2.4) + P("M-8 0A8 8 0 0 1 8 0Z", "#e7f5c8"), 74 + k * 12, 152 - k * 3, -20 + k * 10)
        o += G(P("M-12 0A12 12 0 0 1 12 0Z", "#e8603c", 2.4) + P("M-8 0A8 8 0 0 1 8 0Z", "#f59a7c"), 74 + k * 12, 168 - k * 3, 160 + k * 10)
    for (x, y, a, c) in ((140, 140, 30, 1), (148, 146, -20, 0), (144, 152, 70, 1), (152, 138, 100, 0)): o += R(x - 10, y - 3, 20, 6, 3, "#ff9a4a" if c else "#f6ecd6", 2, a)
    for (x, y) in ((96, 120), (180, 170), (250, 126)): o += scallion(x, y, 3.4)
    return o


def pho(rng):
    o = C(100, 100, 92, "#fffaf3", 4.5) + C(100, 100, 83, "none", 0, ' stroke="#8fb8d8" stroke-width="5"') + C(100, 100, 74, "#e9b45e", 3)
    inner = noodles(rng, (26, 92, 174, 176), "#fbf3dc", "#e4cf9e", 9, 3.4)
    for (x, y, a) in ((70, 76, -20), (104, 70, 10), (132, 92, 30), (86, 104, -5)):   # thin slices of beef
        inner += G(P(blob_d(0, 0, 22, 13, .12, x), "#b8735a", 2.6) + ink("M-10 2Q0 -4 10 1", "#d89a80", 2.2), x, y, a)
    for (x, y) in ((60, 122), (124, 128), (144, 70), (96, 142)): inner += C(x, y, 7, "none", 0, ' stroke="#f6ecd6" stroke-width="3"')   # onion rings
    for (x, y) in ((76, 56), (118, 54), (150, 112), (54, 96), (110, 114)): inner += scallion(x, y, 4)
    inner += mint(72, 136, .9, 30, "#5fa84d", "#3f7f3a") + mint(140, 142, .8, -40, "#6fb35a")
    o += clip("ph", C(100, 100, 72, "#fff"), inner) + lime(150, 46, 16, 35)
    return o


def banh_xeo(rng):
    # on a T-shaped plate: the crisp turmeric crepe folded across the top row, shrimp on top, bean sprouts peeking out
    # of its open end; lettuce, mint and a little dish of dipping sauce in the square below
    o = shaped_dish([(0, 0), (1, 0), (2, 0), (1, 1)], "#cfe3ef", "#e6eff2")
    for (x, y, a) in ((252, 66, 0), (258, 58, 20), (250, 74, -20)):
        o += G(ink("M0 0Q10 -4 20 0", O, 5, ' stroke-linecap="round"') + ink("M0 0Q10 -4 20 0", "#fbf3dc", 2.6, ' stroke-linecap="round"') + E(21, 0, 3, 2.4, "#e6e8a0", 1.4), x - 10, y, a)
    o += leaf(256, 50, 18, 6, -10, "#6fb35a", "#4f8f42", 2.2)
    edge = ""
    for i in range(19):
        t = math.pi * i / 18; rr = 1 + (.05 if i % 2 else 0)
        edge += ("M" if i == 0 else "L") + f"{f(146 - math.cos(t) * 118 * rr)} {f(80 - math.sin(t) * 56 * rr)}"
    o += P(edge + "Z", "#f6c84a", 4.5) + P("M44 80Q146 70 248 80Q224 48 146 34Q70 48 44 80Z", "#ffd96a")
    o += specks(rng, 14, (50, 38, 240, 74), ["#e0a032", "#fbe39a"], (2, 3.4)) + ink("M30 80L262 80", O, 3)
    for (x, y, a) in ((96, 60, -16), (146, 50, 8), (196, 60, 20)): o += shrimp(x, y, a, 1.25)
    o += scallion(120, 68, 3.4) + scallion(172, 70, 3.4) + scallion(70, 70, 3)
    for (x, y, a) in ((124, 124, -40), (124, 166, 30), (150, 134, 200), (122, 146, 120), (148, 120, 60)): o += P(blob_d(x, y, 22, 15, .16, x + y), "#9bd583", 3) + ink(f"M{x - 12} {y}L{x + 12} {y}", "#6fb35a", 2.2, f' transform="rotate({a} {x} {y})"')   # a stack of lettuce
    o += mint(128, 146, 1.1, 20, "#4f9a4a", "#3a7a38")
    o += C(168, 162, 20, "#cfe3ef", 3) + C(168, 162, 14, "#e8a850", 2.4) + chili(164, 158, 4) + chili(173, 167, 3.4)
    return o


def bun_cha(rng):
    # one dish: round nests of rice vermicelli, lettuce and herbs, pickled papaya and carrot, and a big bowl of
    # dipping broth with grilled pork
    o = shaped_dish([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)], "#cfe3ef", "#eaf1f2", 6, 10, 30)
    for (x, y) in ((56, 56), (144, 56), (56, 142)):
        b = C(0, 0, 32, "#fbf3e2", 3) + clip(f"bn{x}{y}", C(0, 0, 30, "#fff"), noodles(rng, (-32, -32, 32, 32), "#fbf6ea", "#d8cca8", 12, 2.8))
        b += C(0, 0, 32, "none", 3)
        o += G(b, x, y, (x * 3 + y) % 40)
    for (x, y, a) in ((124, 126, -30), (160, 128, 40), (150, 162, 100), (120, 160, 160)): o += leaf(x, y, 26, 10, a, "#6fb35a", "#4f8f42", 2.6)
    o += mint(142, 144, 1.2, 0, "#4f9a4a", "#3a7a38")
    for (x, y, a, c) in ((100, 96, 20, 1), (104, 104, -30, 0), (96, 108, 70, 1)): o += R(x - 9, y - 3, 18, 6, 3, "#ff9a4a" if c else "#f6ecd6", 2, a)
    o += chili(176, 108, 5) + lime(182, 168, 11, 210)
    o += C(56, 244, 46, "#cfe3ef", 4) + C(56, 244, 38, "#e09a48", 3) + ink("M30 232A30 30 0 0 1 50 216", "#eeb466", 3, ' stroke-linecap="round"')
    for (x, y, a) in ((38, 232, -20), (64, 226, 25), (48, 254, 5), (74, 250, -35)):
        o += G(P(blob_d(0, 0, 12, 9, .14, x), "#9e5a32", 2.4) + ink("M-6 -2L6 -2M-5 3L5 3", "#6a341c", 1.8), x, y, a)
    for (x, y, a) in ((30, 252, 20), (78, 236, -30), (58, 270, 10)): o += R(x - 6, y - 2.5, 12, 5, 2.5, "#ff9a4a", 1.6, a)
    return o


def bun_bowl(rng):
    # a vermicelli bowl (bun thit nuong): noodles, grilled pork, crispy spring roll, herbs, pickles, peanuts, sauce
    o = R(6, 6, 288, 188, 50, "#cfe3ef", 4.5) + R(14, 14, 272, 172, 42, "none", 0, ' stroke="#8fb8d8" stroke-width="3" stroke-dasharray="7 8"') + R(24, 24, 252, 152, 34, "#f6efe0", 3)
    inner = R(24, 24, 252, 152, 0, "#efe6cf") + noodles(rng, (24, 24, 276, 176), "#fbf6ea", "#d8cca8", 18, 3)
    inner += P(blob_d(70, 70, 44, 36, .14, 3), "#9bd583", 3) + ink("M44 58Q70 72 98 84M70 46L68 96", "#6fb35a", 2.6)   # lettuce and herbs
    inner += mint(80, 66, 1.1, -20, "#5fa84d", "#3f7f3a") + leaf(52, 86, 22, 7, -30, "#4f9a4a", "#3a7a38")
    for (x, y, a) in ((150, 60, -10), (186, 70, 15), (164, 92, 5)):   # grilled pork
        inner += G(R(-20, -12, 40, 24, 8, "#b06a3a", 3) + ink("M-12 -5L0 7M2 -8L12 4", "#6e3a22", 2.6) + E(-8, -6, 5, 2.4, "#d08a52"), x, y, a)
    for (x, a) in ((222, -30), (246, -10)):   # crispy spring roll pieces
        inner += G(R(-16, -11, 32, 22, 10, "#d98a3e", 3) + E(-12, 0, 5, 9, "#f0c890", 2.2) + specks(rng, 4, (-6, -6, 12, 6), ["#ecae5e", "#c06e2c"], (1.6, 2.4)), x, 66 + (x - 222), a)
    for (x, y, a, c) in ((70, 132, 30, 1), (80, 128, -20, 0), (76, 140, 70, 1), (90, 136, 10, 0), (84, 146, -50, 1), (66, 146, 100, 0)): inner += R(x - 10, y - 3, 20, 6, 3, "#ff9a4a" if c else "#f6ecd6", 2, a)   # a heap of pickles
    inner += R(150, 120, 30, 9, 4.5, "#9bd583", 2.2, -8) + R(158, 136, 30, 9, 4.5, "#9bd583", 2.2, 6)   # cucumber
    for (x, y) in ((122, 108), (130, 116), (116, 118), (126, 126)): inner += E(x, y, 4.4, 3, "#d8a868", 1.8)   # a little pile of peanuts
    o += clip("bb", R(24, 24, 252, 152, 34, "#fff"), inner)
    o += C(240, 146, 22, "#cfe3ef", 3.5) + C(240, 146, 15, "#f0a848", 2.6) + chili(236, 142, 4) + chili(246, 152, 3.6)   # a little cup of nuoc cham
    return o


# ---------------- Italian ----------------
def biscotti(rng):
    o = ""
    for (x, y, a, sc) in ((28, 50, -24, .92), (50, 50, -24, .92), (72, 50, -24, .92)):
        sh = "M-13 -32Q-15 0 -13 32L13 32Q15 0 13 -32Q0 -38 -13 -32Z"
        b = P(sh, "#c98a48") + P("M-9 -28Q-11 0 -9 28L9 28Q11 0 9 -28Q0 -33 -9 -28Z", "#f0cc8e")
        for (ax, ay, r) in ((-3, -18, 0), (3, -1, 30), (-2, 16, -20)):
            b += E(ax, ay, 4.6, 3.2, "#fbeccc", 0, r) + P(f"M{ax - 4.6} {ay}A4.6 3.2 0 0 0 {ax + 4.6} {ay}", "#a8743f", 0, f' transform="rotate({r} {ax} {ay})"')
        b += specks(rng, 8, (-8, -26, 8, 26), ["#d09a56", "#e0b070"], (.9, 1.5)) + P(sh, "none", 3.5)
        o += G(b, x, y, a, sc)
    return o


def cannoli(rng):
    shell = R(-28, -17, 56, 34, 15, "#e3a35a", 3.5) + specks(rng, 10, (-20, -12, 20, 12), ["#c9853e", "#f2c078"], (1.8, 2.6)) + ink("M-18 -10Q0 -14 18 -10", "#f2c078", 2.6)
    ends = ""
    for sx in (-1, 1):
        ends += E(sx * 29, 0, 11, 17, "#f8eedb", 3) + specks(rng, 9, (sx * 29 - 8, -13, sx * 29 + 8, 13), ["#8cc24f", "#a8d860", "#6aa83a"], (1.4, 2.2))
    return G(shell + ends, 50, 50, -36) + specks(rng, 9, (26, 26, 74, 74), ["#fbf6ea"], (1.4, 1.8))


def panna_cotta(rng):
    o = C(50, 54, 40, "#fffaf3", 4.5) + C(50, 54, 31, "#f6efe0", 3)
    o += P("M24 60Q22 30 50 28Q78 30 76 60Q76 72 50 72Q24 72 24 60Z", "#f8edd4", 3.5) + P("M66 34Q78 44 76 60Q76 72 50 72Q70 64 66 34Z", "#ecdcb8")
    o += P("M30 42Q34 26 50 26Q68 26 72 42Q66 50 62 46Q58 56 54 48Q50 58 44 48Q38 54 34 46Q30 50 30 42Z", "#c8384a", 3)
    o += C(52, 30, 7, "#d9465a", 2.4) + C(50, 28, 2, "#ec8a94") + leaf(56, 26, 14, 5, -40, "#6fb35a", "#4f8f42", 2.2)
    return o


def espresso(rng):
    o = C(48, 52, 40, "#fffaf3", 4.5) + C(48, 52, 31, "#f0e6d4") + R(70, 45, 24, 13, 6.5, "#fffaf3", 3.5)
    o += C(48, 52, 25, "#fffaf3", 3.5) + C(48, 52, 19, "#c98b4a", 2.6) + P("M36 48Q44 40 52 46Q60 52 56 60Q48 56 42 60Q34 58 36 48Z", "#e2b070") + C(50, 50, 3, "#f2cc90")
    o += R(16, 8, 8, 30, 4, "#c9a050", 2.6, -40)
    return o


def arancini(rng):
    o = E(50, 76, 40, 12, "#f6efe0", 3)
    o += C(36, 50, 24, "#c98438", 3.5) + specks(rng, 26, (18, 32, 54, 68), ["#a8661e", "#e8a850"], (1.4, 2.6))
    o += P("M22 42A17 17 0 0 1 38 30", "none", 0, ' stroke="#f2c068" stroke-width="3.4" stroke-linecap="round"')
    o += C(68, 60, 20, "#c98438", 3.5) + C(68, 60, 14.5, "#f6d488", 2.4) + specks(rng, 12, (58, 50, 78, 70), ["#fbe6a8", "#e8b860"], (1, 1.6), "e")
    o += C(60, 64, 2.4, "#7cc046", 1.2) + C(74, 52, 2.4, "#7cc046", 1.2)
    o += ink("M74 58Q84 62 82 74", "#fbf3dc", 3.6, ' stroke-linecap="round"') + ink("M74 58Q84 62 82 74", O, 1.2)
    o += P("M30 78Q40 72 48 78Q40 84 30 78Z", "#d9573c", 2.2) + leaf(14, 72, 14, 4.5, -10, "#6fb35a", "#4f8f42", 2)
    return o


def caprese(rng):
    o = C(50, 50, 40, "#fffaf3", 4.5) + C(50, 50, 31, "#f6efe0", 3)
    for i in range(6):
        a = i / 6 * math.pi * 2 - math.pi / 2; x, y = 50 + math.cos(a) * 19, 50 + math.sin(a) * 19
        o += (C(x, y, 11, "#e8503c", 2.6) + C(x, y, 7, "#f47a5c")) if i % 2 else C(x, y, 11, "#f8f0dc", 2.6)
    o += leaf(62, 58, 18, 6, -140, "#4f9a4a", "#3a7a38", 2.2) + leaf(62, 58, 16, 5, -70, "#5fa84d", "#3f7f3a", 2.2)
    return o


def bruschetta(rng):
    o = ""
    for i, cx in enumerate((50, 150)):
        t = P(blob_d(0, 0, 42, 26, .05, i + 2), "#c98a48", 3.5) + P(blob_d(0, 0, 34, 19, .06, i + 4), "#f2cc86")
        for k in range(10):
            x, y = rng.uniform(-24, 24), rng.uniform(-12, 12)
            t += R(x - 5, y - 5, 10, 10, 2.4, "#e8503c", 2.2, rng.uniform(0, 90)) + R(x - 2, y - 3, 3, 2.4, 1, "#f68a6c")
        t += leaf(-4, -2, 20, 6, -30 + i * 50, "#4f9a4a", "#3a7a38", 2.2)
        o += G(t, cx, 50, (-30, 28)[i])
    return o


def gelato(rng):
    o = ""
    for (cx, col, sh, top) in ((50, "#a8cf72", "#8ab45a", "pist"), (150, "#f6a8b4", "#e88898", "berry")):
        o += P(f"M{cx - 34} 46L{cx + 34} 46L{cx + 28} 88Q{cx} 94 {cx - 28} 88Z", "#f6dca8", 3.5) + ink(f"M{cx - 31} 58L{cx + 31} 58", "#e3bd8a", 2.6)
        o += P(f"M{cx - 34} 48Q{cx - 36} 10 {cx} 10Q{cx + 36} 10 {cx + 34} 48Q{cx + 20} 54 {cx} 50Q{cx - 20} 54 {cx - 34} 48Z", col, 3.5)
        o += P(f"M{cx + 12} 14Q{cx + 34} 22 {cx + 32} 46Q{cx + 22} 50 {cx + 14} 48Q{cx + 24} 30 {cx + 12} 14Z", sh)
        o += ink(f"M{cx - 18} 20Q{cx - 8} 15 {cx} 16", "#fbf6ea", 2.6, ' stroke-linecap="round" opacity=".7"')
        if top == "pist": o += specks(rng, 6, (cx - 18, 22, cx + 10, 40), ["#5e8a42", "#c8a870"], (1.6, 2.2))
        else: o += C(cx - 4, 22, 5, "#d9465a", 2.2) + ink(f"M{cx - 6} 17L{cx - 2} 14", "#6fb35a", 2)
        sp = "#d8a8e0" if top == "berry" else "#8fd3bd"
        o += G(R(-3, -18, 6, 26, 3, sp, 2.4) + P("M-7 -18Q0 -30 7 -18Z", sp, 2.4), cx + 22, 22, 28)   # a little spade spoon
    return o


def focaccia(rng):
    # a long slab of focaccia: golden, dimpled, with rosemary, olives, cherry tomatoes and flakes of salt
    o = R(8, 14, 284, 72, 20, "#d99a4e", 4.5) + R(16, 20, 268, 58, 16, "#f2c272")
    for k in range(26):
        x, y = 30 + (k % 13) * 20 + (k // 13) * 10, 36 + (k // 13) * 26
        o += E(x, y, 3.6, 2.8, "#e0a456")
    for (x, y) in ((50, 48), (150, 40), (232, 56), (120, 30), (200, 68)):   # little clusters of rosemary needles
        for a in (-50, -20, 10, 40): o += R(x - 1.6, y - 9, 3.2, 9, 1.6, "#7cae5a", 1.4, 0, f' transform="rotate({a} {x} {y})"')
    for (x, y) in ((96, 60), (196, 34), (262, 40), (30, 66)): o += C(x, y, 7, "#5a3a52", 2.4) + C(x, y, 3.2, "#9a7a8e")   # halved olives
    for (x, y) in ((124, 62), (176, 64), (80, 30)): o += C(x, y, 7.6, "#e8503c", 2.6) + C(x - 2, y - 2, 2, "#f6a08a")
    o += specks(rng, 18, (24, 24, 276, 72), ["#fbf3e2"], (1, 1.6), "e")
    return o


def antipasto(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1)], "#c48e58", "#d8a874", 8, 9, 24) + ink("M26 30L26 170M60 150L176 150", "#b98048", 2.4)
    for (x, y) in ((42, 38), (64, 52), (42, 66), (64, 80)):
        o += C(x, y, 15, "#c0484a", 3) + specks(rng, 5, (x - 9, y - 9, x + 9, y + 9), ["#f2c8b8"], (1.4, 2.2))
    o += P("M28 112Q40 100 52 112Q64 124 76 112L76 128Q64 140 52 128Q40 116 28 128Z", "#f2a8a0", 2.6) + ink("M28 126Q40 114 52 126Q64 138 76 126", "#fbe6dc", 2.6)   # prosciutto in loose folded ribbons
    o += P("M30 140Q42 130 54 142Q66 152 78 142L78 158Q66 168 54 156Q42 146 30 156Z", "#ee9a94", 2.6) + ink("M30 155Q42 145 54 155Q66 165 78 155", "#fbe6dc", 2.6)
    for (x, y) in ((112, 134), (126, 140), (114, 154), (128, 162)): o += E(x, y, 7.4, 6, "#5e7a3a" if (x + y) % 3 else "#3a3040", 2.4) + C(x - 2, y - 2, 1.6, "#8aa458")
    for (x, y, a) in ((150, 130, 8), (170, 142, -12), (150, 162, 18)): o += R(x - 10, y - 9, 20, 18, 4, "#f6d878", 2.6, a) + C(x - 3, y - 2, 1.6, "#e8c050")
    o += ink("M84 116L182 110", O, 7, ' stroke-linecap="round"') + ink("M84 116L182 110", "#e8c070", 3.6, ' stroke-linecap="round"')   # a breadstick
    return o


def ravioli(rng):
    o = dish(6, 6, 388, 88, 40, "#fffaf3", "#f6efe0", 11)
    for k in range(4):
        x = 56 + k * 96
        o += P(blob_d(x, 50, 40, 30, .14, k + 3), "#d9573c") + specks(rng, 5, (x - 30, 26, x + 30, 74), ["#c04030", "#ee7a5a"], (1.6, 2.6))
        sq = R(-30, -30, 60, 60, 8, "#f6d48a", 3)
        for t in range(-24, 25, 6): sq += ink(f"M{t} -30L{t} -24M{t} 30L{t} 24M-30 {t}L-24 {t}M30 {t}L24 {t}", "#d8a850", 1.8)
        sq += R(-17, -17, 34, 34, 14, "#f8e2a6") + ink("M-10 -8Q0 -14 10 -8", "#fbeec4", 2.4)
        o += G(sq, x, 50, rng.uniform(-8, 8))
    for x in (104, 296): o += leaf(x, 44, 18, 5.5, -60, "#4f9a4a", "#3a7a38", 2.2)
    return o


def farfalle(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1), (2, 1)], "#f2d488", "#f6efe0", 8, 10, 26)

    for (x, y, a) in ((50, 50, 20), (52, 116, -30), (110, 150, -10), (180, 146, 30), (246, 152, -20)):
        bow = ""; bow += P("M-4 -4Q-14 -20 -26 -16Q-30 -8 -27 -4Q-31 0 -27 4Q-30 8 -26 16Q-14 20 -4 4Z", "#f6e09a", 3) + P("M4 -4Q14 -20 26 -16Q30 -8 27 -4Q31 0 27 4Q30 8 26 16Q14 20 4 4Z", "#f6e09a", 3)
        bow += ink("M-24 -10L-24 10M24 -10L24 10", "#e3c46a", 2) + ink("M-10 -10Q-6 0 -10 10M10 -10Q6 0 10 10", "#e3c46a", 1.8) + R(-6, -8, 12, 16, 5, "#ead07a", 2.6)
        bow += P(blob_d(-12, 2, 6, 4, .2, x), "#8cb850") + P(blob_d(14, -4, 5, 3.6, .2, y), "#8cb850")
        o += G(bow, x, y, a, 1.25)
    for (x, y) in ((40, 80), (84, 128), (146, 168), (214, 130), (268, 128), (30, 150)): o += P(blob_d(x, y, 10, 7, .25, x), "#9cc456", 2)   # pesto
    for (x, y) in ((80, 112), (164, 166), (210, 128)): o += C(x, y, 8, "#e8503c", 2.6) + C(x - 2, y - 2, 2, "#f6a08a")
    return o


def spaghetti_pomodoro(rng):
    o = C(100, 100, 92, CREAM, 4.5) + C(100, 100, 82, "none", 0, ' stroke="#8fb8d8" stroke-width="3"') + C(100, 100, 74, "#f6efe0", 3)
    nest = ""
    for i in range(22):
        r = rng.uniform(16, 52); a0 = rng.uniform(0, 6.3); d = ""
        for j in range(15):
            a = a0 + j * .32; rr = r + math.sin(j * .9 + i) * 6
            d += ("M" if j == 0 else "L") + f"{f(100 + math.cos(a) * rr)} {f(98 + math.sin(a) * rr * .9)}"
        nest += ink(d, "#e8c070", 5.4, ' stroke-linecap="round"') + ink(d, "#f8dc92", 3, ' stroke-linecap="round"')
    o += P(blob_d(100, 98, 60, 54, .1, 7), "#f8dc92", 3) + nest
    o += P(blob_d(98, 94, 38, 32, .14, 3), "#d9473a", 3) + specks(rng, 10, (70, 70, 126, 116), ["#b83a30", "#ee7a5a"], (1.6, 2.8))
    for (x, y) in ((86, 86), (110, 102)): o += C(x, y, 6, "#e8503c", 2.2) + C(x - 1.6, y - 1.6, 1.6, "#f6a08a")   # bits of tomato
    o += leaf(100, 92, 22, 8, -50, "#4f9a4a", "#3a7a38", 2.4) + leaf(100, 92, 20, 7, 30, "#5fa84d", "#3f7f3a", 2.4) + leaf(100, 92, 16, 6, 150, "#4f9a4a", "#3a7a38", 2.2)
    for (x, y, a) in ((76, 104, 20), (120, 80, -30), (116, 116, 60)): o += G(P("M-7 -3L7 -4L6 3L-6 4Z", "#fbf0c8", 1.8), x, y, a)   # parmesan shavings
    return o


def wedding_soup(rng):
    # one wooden board: a wedge of parmesan, the bowl of Italian wedding soup, a spoon, and crusty bread in the stem
    o = shaped_dish([(0, 0), (1, 0), (2, 0), (1, 1)], "#c48e58", "#d8a874", 8, 9, 24)
    o += C(150, 60, 46, "#f5ecd6", 4.5) + C(150, 60, 39, "none", 0, ' stroke="#4f6688" stroke-width="3"') + C(150, 60, 34, "#f4dc96", 3)
    inner = specks(rng, 20, (118, 28, 182, 92), ["#fbf0c8", "#e8c870"], (1.6, 2.2), "e")
    for (x, y) in ((138, 46), (164, 42), (170, 68), (140, 76), (154, 58), (128, 62)): inner += C(x, y, 6, "#c07a52", 2.4) + C(x - 2, y - 2, 1.6, "#dc9a70")
    for (x, y, a) in ((146, 32, 20), (160, 84, -30), (122, 48, 70), (180, 52, 110)): inner += leaf(x, y, 13, 5, a, "#4f8a3a", "#3a6a2a", 2)   # spinach
    for (x, y) in ((156, 72), (134, 54), (168, 54)): inner += R(x - 3, y - 3, 6, 6, 1.6, "#f08a3c", 1.4)
    o += clip("ws", C(150, 60, 32, "#fff"), inner)
    o += C(50, 54, 30, "#fffaf3", 3.5) + P(blob_d(50, 52, 20, 15, .2, 5), "#f6e3a8", 2.6) + specks(rng, 14, (34, 40, 66, 64), ["#fbf0c8", "#e8cf88"], (1.4, 2.4), "e")   # grated parmesan in a little dish
    o += G(R(-30, -18, 60, 36, 6, "#f6d4a0", 3) + ink("M-30 -8L30 -8M-30 8L30 8", "#e8b878", 2), 250, 54, -12)   # a napkin
    o += ink("M222 70L272 40", O, 9, ' stroke-linecap="round"') + ink("M222 70L272 40", "#d9d6df", 5, ' stroke-linecap="round"') + E(276, 36, 12, 9, "#d9d6df", 3.5, -32)   # a spoon on the board
    o += E(150, 152, 42, 34, "#f6efe0", 3.5) + G(P(blob_d(0, 0, 34, 24, .05, 2), "#c98a48", 3.5) + P(blob_d(0, 1, 27, 17, .05, 3), "#f6dca2") + specks(rng, 10, (-20, -10, 20, 12), ["#e8c890"], (1.2, 2)) + ink("M-14 -14L-6 -20M4 -16L12 -22", "#a86a30", 2.4), 150, 150, -6)
    return o


def pizza_margherita(rng):
    # a Margherita pizza on a wooden board with one slice served in the cell below
    o = shaped_dish([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)], "#c48e58", "#d8a874", 6, 10, 28)
    o += C(100, 100, 84, "#e3a35a", 4.5) + C(100, 100, 70, "#d9473a", 3)
    for k in range(14):
        a = k / 14 * math.pi * 2; o += E(100 + math.cos(a) * 78, 100 + math.sin(a) * 78, 5, 3, "#c9853e", 0, a * 57.3 + 90)   # crust blisters
    for (x, y) in ((70, 70), (124, 66), (136, 116), (88, 128), (100, 98), (58, 108), (112, 142)):
        o += P(blob_d(x, y, 13, 11, .16, x + y), "#fbf0d6", 2.6)
    for (x, y, a) in ((84, 90, -30), (120, 92, 40), (104, 120, 160), (66, 130, 80), (140, 70, -100)): o += leaf(x, y, 18, 7, a, "#4f9a4a", "#3a7a38", 2.2)
    o += specks(rng, 8, (50, 50, 150, 150), ["#b83a30"], (1.4, 2.2))
    # the served slice, point up, in its own cell
    o += P("M24 278L50 214L76 278Q50 286 24 278Z", "#d9473a", 3.5) + P("M22 276Q50 288 78 276L76 284Q50 294 24 284Z", "#e3a35a", 3)
    o += P(blob_d(50, 252, 9, 8, .16, 5), "#fbf0d6", 2.2) + P(blob_d(44, 270, 7, 6, .16, 9), "#fbf0d6", 2) + leaf(58, 266, 12, 5, -40, "#4f9a4a", "#3a7a38", 2)
    return o


def tiramisu(rng):
    # tiramisu in a glass dish: cocoa dusted over the top, and the front wall shows every layer
    o = R(6, 8, 288, 184, 26, "#e8eef2", 4.5)
    o += R(18, 20, 264, 112, 16, "#9e6a44", 3) + specks(rng, 120, (26, 26, 274, 126), ["#7e5236", "#c49468", "#b07a50"], (.9, 1.9))
    for (x, y) in ((80, 76), (150, 76), (220, 76)): o += C(x, y, 14, "none", 0, ' stroke="#c49468" stroke-width="2.4" stroke-dasharray="3 5"')   # a dusted cocoa pattern
    o += R(18, 126, 264, 54, 10, "#f8eed6", 3)
    for (y, h, c) in ((128, 9, "#9e6a44"), (137, 10, "#f8eed6"), (147, 11, "#c49060"), (158, 10, "#f8eed6"), (168, 10, "#c49060")):
        o += R(20, y, 260, h, 0, c)
    o += ink("M24 152Q60 148 96 153T170 152T276 152", "#a87444", 1.6) + ink("M24 173Q80 170 140 174T276 173", "#a87444", 1.6)
    o += R(18, 126, 264, 54, 10, "none", 3) + ink("M30 132L30 172", "#fbf6ec", 3, ' stroke-linecap="round" opacity=".6"')   # the glass catching the light
    return o


def slice_(v):
    return lambda rng: E(50, 84, 42, 12, "#f6efe0", 3) + prop("cake-slice", v, 50, 86, 88)


def roll_(v):   # a Swiss roll lying on its side: the sponge log, its cut end showing the cream spiral
    sp, hi, top = (("#a8cf72", "#c4e09a", "#d9465a"), ("#f6b8c4", "#fbd8e0", "#d9465a"), ("#8a5a3a", "#a8784e", "#b8203a"))[v]
    def draw(rng):
        o = E(50, 80, 44, 10, "#f6efe0", 3)
        o += R(30, 38, 58, 40, 14, sp, 3.5) + ink("M40 44Q60 40 82 44", hi, 3, ' stroke-linecap="round"')
        o += E(30, 58, 18, 20, sp, 3.5) + E(30, 58, 14, 16, "#fbf3e2")
        o += ink("M30 58m0 -2a3 3 0 1 1 -3 4a6 6 0 1 1 8 -8a9 9 0 1 1 -12 13", sp, 3.2, ' stroke-linecap="round"')
        o += P("M56 40Q58 28 66 30Q74 28 72 40Z", "#fbf3e2", 2.6) + C(66, 26, 5.4, top, 2.2) + ink("M66 21Q68 15 72 13", O, 2)
        o += P("M60 32L72 32", "none")
        return o
    return draw


def eclairs(rng):
    # two eclairs lying across the domino: straight golden choux logs with rounded ends, glazed along the top
    o = ""
    for (y, top, a) in ((30, "#6e4630", -2), (72, "#f6b8c4", 2)):
        e = R(-84, -17, 168, 34, 17, "#e8ac62", 3.5) + ink("M-76 12Q0 16 76 12", "#c98a48", 2.4)
        e += R(-70, -14, 140, 18, 9, top, 2.6) + ink("M-58 -9L20 -9", "#9e6c48" if top == "#6e4630" else "#fbd8e0", 2.4, ' stroke-linecap="round"')
        if top == "#6e4630": e += ink("M-60 -2Q-50 -10 -40 -2T-20 -2T0 -2T20 -2T40 -2T60 -2", "#f4e6cf", 2)
        else: e += "".join(C(x, -5, 2.4, "#d9465a", 1) for x in (-50, -28, -6, 16, 38, 58))
        o += G(e, 100, y, a)
    return o


def brownies(rng):
    o = ""
    for i, cx in enumerate((50, 150)):
        b = R(-36, -32, 72, 72, 10, "#4e2e1c", 3.5) + R(-36, -38, 72, 66, 10, "#7e5236", 3.5)   # the fudgy side, then the top
        b += P("M-28 -30L20 -30Q28 -30 28 -22L28 -8Q10 -14 -4 -6Q-20 0 -28 -6Z", "#94663f")      # a shiny crackled crust
        b += ink("M-26 -18Q-14 -22 -2 -17T22 -19M-24 6Q-10 2 4 7T26 4M-18 18Q-4 15 10 19", "#8a5a3a", 2.2)
        for (x, y) in ((14, -2), (-16, 12)): b += E(x, y, 5.4, 3.8, "#c8955a", 1.8, x * 3) + ink(f"M{x - 3} {y}L{x + 3} {y}", "#8a5a3a", 1.4)   # walnut chunks
        o += G(b, cx, 50, (-5, 6)[i])
    return o


def mille_feuille(rng):
    # two slices of mille-feuille on a long plate: flaky pastry, custard cream, a white top feathered with chocolate
    o = E(150, 86, 140, 11, "#f6efe0", 3)
    for x0 in (24, 156):
        x1 = x0 + 120
        body = R(x0, 30, 120, 56, 0, "#e8a85a")
        for (y0, y1) in ((38, 50), (58, 72)):
            body += R(x0, y0, 120, y1 - y0, 0, "#f8e8b4") + ink(f"M{x0} {y1}" + "q7.5 4 15 0" * 8, "#e6cc84", 2)
        body += "".join(ink(f"M{x0} {y}" + "q5 -2 10 0" * 12, "#c9853e", 1.6) for y in (34, 54, 78, 82))
        o += clip(f"mf{x0}", R(x0, 26, 120, 60, 6, "#fff"), body) + R(x0, 26, 120, 60, 6, "none", 4)
        o += R(x0, 8, 120, 24, 7, "#f8f0dc", 3.5)
        for k in range(3): o += ink(f"M{x0 + 8} {14 + k * 6}" + "".join(f"l{(13, 13, 13, 13, 13, 13, 13, 13)[j]} {(3 if j % 2 == 0 else -3)}" for j in range(8)), "#6e4630", 1.8)
    return o


def petit_fours(rng):
    o = ""
    for (cx, cy, col, sh, fl) in ((50, 50, "#f6b8c4", "#e898a8", "#fffaf3"), (50, 150, "#a8dcc8", "#86c4ae", "#f6b8c4"), (150, 150, "#f6e08a", "#e0c460", "#a8dcc8")):
        o += R(cx - 38, cy - 32, 76, 74, 12, "#f4e6cf", 3)
        o += "".join(ink(f"M{cx + dx} {cy + 40}L{cx + dx} {cy - 28}", "#e0cfae", 2) for dx in (-30, -15, 0, 15, 30))
        o += R(cx - 30, cy - 26, 60, 60, 9, sh, 3.5) + R(cx - 28, cy + 18, 56, 8, 2, "#f6dca0") + R(cx - 28, cy + 22, 56, 3, 1, "#d9465a")
        top = f"M{cx - 30} {cy - 14}Q{cx - 30} {cy - 30} {cx} {cy - 30}Q{cx + 30} {cy - 30} {cx + 30} {cy - 14}L{cx + 30} {cy + 6}"
        for k in range(4):
            x = cx + 30 - k * 15; top += f"Q{x - 7.5} {cy + 16 - (k % 2) * 6} {x - 15} {cy + 6}"
        o += P(top + "Z", col, 3)
        o += ink(f"M{cx - 20} {cy - 20}Q{cx - 8} {cy - 26} {cx + 4} {cy - 24}", "#fffaf3", 2.6, ' stroke-linecap="round" opacity=".7"')
        for k in range(5):
            a = k / 5 * math.pi * 2 - math.pi / 2; o += C(cx + math.cos(a) * 6, cy - 10 + math.sin(a) * 6, 4.6, fl, 1.8)
        o += C(cx, cy - 10, 3, "#ffd466", 1.6)
    return o


def tartlets(rng):
    o = ""
    for k, kind in enumerate(("lemon", "berry", "choc", "blue")):
        t = ""
        for i in range(16):
            a = i / 16 * math.pi * 2; t += C(math.cos(a) * 36, math.sin(a) * 36, 7, "#e3a35a", 3)
        t += C(0, 0, 38, "#e3a35a") + C(0, 0, 31, "none", 0, ' stroke="#c9853e" stroke-width="2" stroke-dasharray="3 6"')
        t += C(0, 0, 28, {"lemon": "#f6d04a", "berry": "#f8eed6", "choc": "#5e3a26", "blue": "#f8eed6"}[kind], 3)
        if kind == "lemon":   # smooth lemon curd, a twist of lemon and a little dollop of cream
            for (x, y) in ((-7, -5), (8, 6)): t += C(x, y, 10, "#fbe68a", 2.4) + C(x, y, 7, "#fff0a0") + ink(f"M{x} {y - 7}L{x} {y + 7}M{x - 7} {y}L{x + 7} {y}M{x - 5} {y - 5}L{x + 5} {y + 5}M{x + 5} {y - 5}L{x - 5} {y + 5}", "#f2c94a", 1.4)
        if kind == "berry":
            for (x, y, a) in ((-12, 4, -40), (0, -2, 0), (12, 4, 40)): t += strawberry(x, y, a, .9)
        if kind == "choc":   # a ganache swirl, two raspberries off to one side, a ring of cocoa dust
            t += ink("M-16 4Q-14 -16 4 -14Q18 -10 12 4Q4 14 -6 6", "#8a5a3a", 3, ' stroke-linecap="round"') + C(0, 0, 24, "none", 0, ' stroke="#8a5a3a" stroke-width="1.6" stroke-dasharray="2 4"')
            for (x, y) in ((10, 12), (17, 4)):
                for (dx, dy) in ((0, 0), (2.4, -2), (-2.4, -2), (0, -3.6), (2.4, 1.6), (-2.4, 1.6)): t += C(x + dx, y + dy, 2.2, "#d9465a", 1)
        if kind == "blue":
            for (x, y) in ((-10, -8), (8, -12), (12, 6), (-6, 10), (0, -1), (-14, 4)): t += C(x, y, 5.5, "#5f78c0", 2) + C(x - 1, y - 1, 1.2, "#a8b8e8")
            t += leaf(4, 4, 14, 4.5, -30, "#6fb35a", "#4f8f42", 2)
        o += G(t, 50 + k * 100, 50)
    return o


def doughnuts(rng):
    o = ""
    looks = [("#f6a8b4", "spr"), ("#6e4630", "drz"), ("#f6dca0", "glz"), ("#a8c46c", "drz")]
    for i, (x, y) in enumerate([(0, 0), (0, 1), (1, 1), (2, 1)]):
        col, kind = looks[i]
        d = C(0, 0, 42, "#e3a35a", 4) + P(blob_d(0, 0, 36, 36, .06, i + 3), col, 2.6) + C(0, 0, 13, "#e3a35a", 2.6) + C(0, 0, 9, "#f6efe0", 3)
        if kind == "spr":
            for k in range(12):
                a = k / 12 * 6.28 + .3; r = 24 + (k % 3) * 3
                d += R(math.cos(a) * r - 4, math.sin(a) * r - 1.4, 8, 2.8, 1.4, ["#ffd466", "#8fd3bd", "#fffaf3", "#8fb8d8"][k % 4], 0, math.degrees(a) + 40)
        if kind == "drz": d += ink("M-26 -18L20 -28M-32 0L-16 -4M16 -10L30 -14M-28 18L-16 14M16 8L28 4M-12 30L16 24", "#f4e6cf" if col == "#6e4630" else "#5e3a26", 2.6)
        if kind == "glz": d += ink("M-26 -12A28 28 0 0 1 2 -28", "#fbf0d0", 3.4, ' stroke-linecap="round"')
        o += G(d, x * 100 + 50, y * 100 + 50, i * 25)
    return o


def layer_cake(rng):
    o = E(100, 168, 86, 22, "#f4e6cf", 4.5) + E(100, 164, 74, 16, "#fbf4e4") + R(84, 178, 32, 16, 6, "#f4e6cf", 4)
    o += P("M22 76L22 146Q22 168 100 168Q178 168 178 146L178 76Z", "#f8efe0", 4.5) + P("M140 80L178 76L178 146Q178 160 150 165Q156 120 140 80Z", "#e8dcc4")
    for k in range(7): o += strawberry(36 + k * 21.5, 128 + math.sin(k / 6 * math.pi) * 10, 180 + (k - 3) * 6, .7)
    for x in range(30, 170, 16): o += ink(f"M{x} 152Q{x + 8} 160 {x + 16} 152", "#e0cfae", 2.6)
    o += E(100, 76, 78, 30, "#fbf4e4", 4.5)
    for k in range(10):
        a = k / 10 * math.pi * 2; x, y = 100 + math.cos(a) * 60, 76 + math.sin(a) * 21
        o += P(f"M{f(x - 9)} {f(y + 3)}Q{f(x - 10)} {f(y - 6)} {f(x - 2)} {f(y - 6)}Q{f(x)} {f(y - 12)} {f(x + 4)} {f(y - 6)}Q{f(x + 10)} {f(y - 5)} {f(x + 9)} {f(y + 3)}Q{f(x)} {f(y + 7)} {f(x - 9)} {f(y + 3)}Z", "#fbf4e4", 2.4) + ink(f"M{f(x - 5)} {f(y)}Q{f(x)} {f(y - 4)} {f(x + 5)} {f(y)}", "#e0cfae", 1.8)
    for (x, y) in ((70, 70), (100, 64), (130, 72), (86, 86), (116, 88)): o += strawberry(x, y, rng.uniform(-20, 20))
    return o


def cookie_board(rng):
    cells = [(0, 0), (1, 0), (2, 0), (1, 1)]
    o = shaped_dish(cells, "#c48e58", "#d8a874", 8, 9, 24) + ink("M28 50L272 50M150 120L150 172", "#b98048", 2.4)
    for i, (x, y) in enumerate(cells): o += prop("cookie", (2, 0, 1, 2)[i], x * 100 + 50, y * 100 + 82, 80)
    return o


def fruit_tart(rng):
    t = ""
    for i in range(28):
        a = i / 28 * math.pi * 2; t += C(100 + math.cos(a) * 82, 100 + math.sin(a) * 82, 10, "#e3a35a", 3.5)
    t += C(100, 100, 84, "#e3a35a") + C(100, 100, 78, "none", 0, ' stroke="#c9853e" stroke-width="2.4" stroke-dasharray="3 8"') + C(100, 100, 70, "#f6d878", 3)
    for k in range(10):
        a = k / 10 * math.pi * 2; t += strawberry(100 + math.cos(a) * 56, 100 + math.sin(a) * 56, math.degrees(a) + 90)
    for k in range(7):
        a = k / 7 * math.pi * 2 + .2; x, y = 100 + math.cos(a) * 32, 100 + math.sin(a) * 32
        t += C(x, y, 11, "#8cc24f", 2.4) + C(x, y, 7.5, "#c8e888") + specks(rng, 5, (x - 3, y - 3, x + 3, y + 3), ["#3a3a30"], (.8, 1.1))
    for (x, y) in ((100, 100), (110, 92), (92, 110), (108, 110), (90, 92)): t += C(x, y, 6, "#5f78c0", 2) + C(x - 1.4, y - 1.4, 1.3, "#a8b8e8")
    o = t + E(50, 252, 42, 32, "#fffaf3", 4.5) + E(50, 252, 32, 23, "#f6efe0", 3)
    o += P("M22 236L80 232L48 280Z", "#f6d878", 3.5) + P("M22 236L80 232L80 240L22 244Z", "#e3a35a", 3)
    o += strawberry(54, 246, 10, .8) + C(42, 252, 7, "#8cc24f", 2) + C(42, 252, 4.6, "#c8e888") + C(52, 262, 4.6, "#5f78c0", 1.8)
    return o


def sampler(rng):
    o = R(6, 6, 288, 188, 26, "#c48e58", 4.5) + R(16, 16, 268, 168, 18, "#d8a874", 3) + ink("M150 22L150 178M22 100L278 100", "#b98048", 2.4)
    for i, (n, v) in enumerate((("cake-slice", 6), ("roll", 2), ("cake-slice", 1), ("roll", 1), ("cake-slice", 5), ("cake-slice", 0))):
        x, row = (i % 3) * 100 + 50, (i // 3) * 100
        if n == "roll": o += G(roll_(v)(rng), x - 50 + 8, row + 6, 0, .84)
        else: o += E(x, row + 80, 36, 11, "#f6efe0", 3) + prop(n, v, x, row + 84, 74)
    return o


FOODS = [
    # id, name, theme, footprint, draw
    ("nuoc-cham", "Dipping sauce", "viet", "1", nuoc_cham),
    ("iced-coffee", "Iced coffee", "viet", "1", iced_coffee),
    ("che-ba-mau", "Three-colour che", "viet", "1", che_ba_mau),
    ("banh-flan", "Banh flan", "viet", "1", banh_flan),
    ("do-chua", "Pickled carrot", "viet", "1", do_chua),
    ("coconut", "Coconut drink", "viet", "1", coconut),
    ("salad-rolls", "Salad rolls", "viet", "2", salad_rolls),
    ("thit-nuong", "Grilled pork skewers", "viet", "2", thit_nuong),
    ("wontons", "Fried wontons", "viet", "2", wontons),
    ("banh-mi", "Banh mi", "viet", "3I", banh_mi),
    ("herb-plate", "Herb plate", "viet", "3L", herbs),
    ("cha-gio", "Crispy spring rolls", "viet", "4I", cha_gio),
    ("com-tam", "Broken rice plate", "viet", "4L", com_tam),
    ("pho", "Pho", "viet", "4O", pho),
    ("banh-xeo", "Banh xeo", "viet", "4T", banh_xeo),
    ("bun-cha", "Bun cha", "viet", "5P", bun_cha),
    ("bun-bowl", "Vermicelli bowl", "viet", "6R", bun_bowl),
    ("biscotti", "Biscotti", "italian", "1", biscotti),
    ("cannoli", "Cannoli", "italian", "1", cannoli),
    ("panna-cotta", "Panna cotta", "italian", "1", panna_cotta),
    ("espresso", "Espresso", "italian", "1", espresso),
    ("arancini", "Arancini", "italian", "1", arancini),
    ("caprese", "Caprese", "italian", "1", caprese),
    ("bruschetta", "Bruschetta", "italian", "2", bruschetta),
    ("gelato", "Gelato cups", "italian", "2", gelato),
    ("focaccia", "Focaccia", "italian", "3I", focaccia),
    ("antipasto", "Antipasto board", "italian", "3L", antipasto),
    ("ravioli", "Ravioli", "italian", "4I", ravioli),
    ("farfalle", "Farfalle pesto", "italian", "4L", farfalle),
    ("spaghetti-pomodoro", "Spaghetti pomodoro", "italian", "4O", spaghetti_pomodoro),
    ("wedding-soup", "Italian wedding soup", "italian", "4T", wedding_soup),
    ("pizza-margherita", "Margherita pizza", "italian", "5P", pizza_margherita),
    ("tiramisu", "Tiramisu", "italian", "6R", tiramisu),
    ("shortcake", "Strawberry shortcake", "dessert", "1", slice_(0)),
    ("chocolate-cake", "Chocolate layer cake", "dessert", "1", slice_(2)),
    ("cheesecake", "Cheesecake", "dessert", "1", slice_(4)),
    ("carrot-cake", "Carrot cake", "dessert", "1", slice_(3)),
    ("red-velvet", "Red velvet cake", "dessert", "1", slice_(5)),
    ("matcha-roll", "Matcha roll", "dessert", "1", roll_(0)),
    ("eclairs", "Eclairs", "dessert", "2", eclairs),
    ("brownies", "Brownies", "dessert", "2", brownies),
    ("mille-feuille", "Mille-feuille", "dessert", "3I", mille_feuille),
    ("petit-fours", "Petit fours", "dessert", "3L", petit_fours),
    ("tartlets", "Fruit tartlets", "dessert", "4I", tartlets),
    ("doughnuts", "Doughnuts", "dessert", "4L", doughnuts),
    ("layer-cake", "Strawberry cream cake", "dessert", "4O", layer_cake),
    ("cookie-board", "Cookie board", "dessert", "4T", cookie_board),
    ("fruit-tart", "Fruit tart", "dessert", "5P", fruit_tart),
    ("cake-sampler", "Cake sampler", "dessert", "6R", sampler),
]
NEW = ("viet", "italian", "dessert")


def main():
    entries = []
    for (fid, name, theme, fp, draw) in FOODS:
        w, h = FOOT[fp]
        inner = draw(random.Random(fid))
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w * 100} {h * 100}" width="{w * 100}" height="{h * 100}">'
               f'<g stroke-linejoin="round" stroke-linecap="round">{inner}</g></svg>')
        os.makedirs(os.path.join(ART, theme), exist_ok=True)
        with open(os.path.join(ART, theme, fid + ".svg"), "w", encoding="utf-8", newline="\n") as fh:
            fh.write(svg)
        entries.append({"id": fid, "name": name, "theme": theme, "footprint": fp, "svg": f"{theme}/{fid}.svg", "face": False})
    path = os.path.join(ART, "foods.json")
    raw = open(path, encoding="utf-8", newline="").read()
    nl = "\r\n" if "\r\n" in raw else "\n"
    old = [e for e in json.loads(raw) if e["theme"] not in NEW]
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(json.dumps(old + entries, indent=1, ensure_ascii=False).replace("\n", nl) + (nl if raw.endswith(("\n",)) else ""))
    print(len(entries), "foods drawn")


if __name__ == "__main__":
    main()
