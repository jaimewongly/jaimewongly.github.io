"""Draws the Vietnamese, Italian and Dessert box foods into art/viet, art/italian and art/dessert (2026-12-28).

Top-down on each food's footprint, 100 units a square, like the other lunches' art: flat fills, the one house outline
#7a4e32 (4.5 round the dish, 3 on the food), 2-3 flat tones a surface, inner detail in a darker tone with no outline,
no gradients, never pure white. Always seen straight from the top, like the live foods: cake slices show their
top as a wedge, drinks show the cup's top, rolls and eclairs lie flat. One house face a food (face(), the old foods'
exact eyes, cheeks and mouth), on its plainest hero piece; cream eyes on dark foods. The cake slices, Swiss rolls and cookies are drawn
here from the top (slice_top, roll_top); the side-view ones in house/js/props.js stay props for rooms and games.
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
    o = C(50, 52, 40, "#cfe3ef", 4.5) + C(50, 52, 32, "#9cc4dc", 3) + C(50, 53, 27, "#f2b860", 3)
    for (x, y, a) in ((36, 36, 20), (62, 34, -30), (30, 60, 70), (52, 76, 10), (70, 66, 50)): o += R(x - 2.2, y - 1.6, 4.4, 3.2, 1, "#d9302a", 0, a)
    for (x, y) in ((44, 30), (72, 50), (40, 72)): o += C(x, y, 2.4, "#fbf3dc", 1.2)
    for (x, y, a) in ((28, 48, 30), (64, 74, -40)): o += R(x - 4.5, y - 1.3, 9, 2.6, 1.2, "#ff8a3a", 1, a)
    return o + lime(80, 22, 13, 220) + face(50, 55, .52)


def iced_coffee(rng):
    # ca phe sua da seen from above: a glass of milky coffee over ice, a swirl of condensed milk, a straw
    o = C(50, 50, 43, "#dcebef", 4.5) + C(50, 50, 36, "#c99060", 3)
    inner = ink("M26 64Q40 76 58 72Q74 66 72 52", "#e2b884", 3.4)
    for (x, y, a) in ((26, 34, 14), (68, 26, -12), (74, 66, 20), (30, 70, -18)): inner += R(x - 8, y - 8, 16, 16, 4, "#eef4f4", 2.2, a) + R(x - 5, y - 5, 6, 3, 1.4, "#fbfdfe", 0, a)
    o += clip("icf", C(50, 50, 35, "#fff"), inner) + C(50, 50, 36, "none", 3)
    o += R(64, -4, 7, 44, 3.5, "#8fd3bd", 2.4, 32)
    return o + face(48, 48, .58)


def che_ba_mau(rng):
    # three-colour che from above: red beans, yellow mung bean and green jelly in three clear bands round a pool of
    # coconut cream, a straw at the rim
    o = C(50, 50, 43, "#dcebef", 4.5)
    o += P("M50 50L50 14A36 36 0 0 1 81.2 68Z", "#b8443c") + P("M50 50L81.2 68A36 36 0 0 1 18.8 68Z", "#ffd04a") + P("M50 50L18.8 68A36 36 0 0 1 50 14Z", "#7ccc5a")
    for (x, y, a) in ((62, 24, 20), (72, 34, -30), (76, 48, 60), (66, 32, 0), (78, 58, 40), (60, 18, 80)): o += E(x, y, 4.4, 3.2, "#8a2e2e", 1.4, a)
    for (x, y) in ((36, 78), (54, 82), (68, 74), (44, 72)): o += C(x, y, 2.6, "#f2b82a")
    for (x, y, a) in ((22, 40, -60), (30, 26, -30), (20, 54, -80)): o += R(x - 7, y - 2.6, 14, 5.2, 2, "#4fae3a", 1.4, a)
    o += C(50, 50, 36, "none", 3) + C(50, 50, 19, "#f6efe0", 3)
    o += R(76, 2, 7, 24, 3.5, "#e8603c", 2.4, 30)
    return o + face(50, 50, .52)


def do_chua(rng):
    # pickled carrot and daikon in a bowl of pale brine: two loose bundles of chunky carrot and daikon sticks and a
    # carrot flower slice (the carrot cut into a five-petal coin), which wears the face
    o = C(50, 50, 42, "#cfe3ef", 4.5) + C(50, 50, 33, "#f2e6c0", 3)
    inner = ""
    for (bx, by, a, ks) in ((48, 30, -20, (-1.5, -.5, .5, 1.5)), (74, 58, 75, (-1.5, -.5, .5, 1.5))):
        px, py = math.cos(math.radians(a + 90)), math.sin(math.radians(a + 90))
        for k in ks:
            inner += G(R(-14, -2.5, 28, 5, 2.2, ("#ff8a3a", "#fbf6e2")[(int(k + 1.5) + (a > 0)) % 2], 1.8), bx + px * k * 6, by + py * k * 6, a + k * 5)
    o += clip("dch", C(50, 50, 32, "#fff"), inner) + C(50, 50, 33, "none", 3)
    o += P(_flower_d(43, 61, 18), "#ff8a3a", 3) + C(43, 61, 6, "#ffa04e")
    return o + face(43, 60, .44)


def banh_flan(rng):
    o = C(50, 50, 44, "#fffaf3", 4.5)
    o += P(blob_d(50, 52, 35, 33, .06, 3), "#b8621e", 2.6)
    o += C(50, 49, 27, "#f6d070", 3.5) + C(50, 49, 21, "#e09a48", 2.4)
    for (x, y, a) in ((78, 70, 20), (24, 30, -14)): o += R(x - 6, y - 5.5, 12, 11, 3, "#e8f2f4", 2, a)
    return o + face(50, 50, .58)


def coconut(rng):
    o = C(50, 50, 44, "#8cc24f", 4.5)
    o += C(50, 48, 30, "#f4ecd8", 3.5) + C(50, 48, 22, "#e4f0ea", 2.4)
    o += R(62, -2, 7, 42, 3.5, "#ff9a4a", 2.4, 30)
    for k in range(5):
        a = k / 5 * math.pi * 2; o += C(24 + math.cos(a) * 5, 76 + math.sin(a) * 5, 4.4, "#f6a8b4", 1.8)
    o += C(24, 76, 2.6, "#ffd466", 1.4)
    return o + face(50, 50, .56)


def salad_rolls(rng):
    o = ""
    for i, cx in enumerate((50, 150)):
        rot = (-6, 7)[i]
        inside = (R(-22, -38, 44, 76, 22, "#f2ecd8") + noodles(rng, (-22, 10, 22, 34), "#fbf6ea", "#ece4cf", 4, 2.4) +
                  P("M-22 -14Q-10 -32 0 -14Q10 -34 22 -14L22 2Q0 -6 -22 4Z", "#9bd583") + ink("M-14 -16Q-4 -24 4 -14M6 -18Q14 -26 18 -14", "#6fb35a", 2.2) +
                  leaf(-14, 0, 14, 4.5, -30, "#4f9a4a", "#3a7a38", 2) + leaf(12, -2, 14, 4.5, -150, "#5fa84d", "#3f7f3a", 2))
        for (sx, sy, a) in ((-7, -24, -25), (9, -22, 25)): inside += shrimp(sx, sy, a, .95)
        inside += R(-22, -38, 44, 76, 22, "#fffaf3", 0, extra=' opacity=".22"')
        roll = R(-26, -42, 52, 84, 26, "#f6efe0", 3.5)
        o += G(roll + clip(f"gc{i}", R(-22, -38, 44, 76, 22, "#fff"), inside), cx, 50, rot)
    return o + face(52, 70, .5)


def thit_nuong(rng):
    o = P("M10 50Q40 8 100 12Q170 10 192 50Q170 92 100 88Q40 92 10 50Z", "#7cb862", 4.5) + ink("M24 50L180 50M64 50L50 32M64 50L50 68M140 50L154 32M140 50L154 68", "#5e9a4a", 2.6)
    for (y, sh) in ((30, 0), (70, 12)):
        o += ink(f"M8 {y}L194 {y}", O, 8) + ink(f"M8 {y}L194 {y}", "#e8c890", 4)
        for k in range(4):
            x = 52 + k * 34 + sh - 6
            rot = (k * 7) % 11 - 5
            if y == 70 and k == 1:
                o += R(x - 16, y - 14, 32, 28, 8, "#cc8a52", 3) + ink(f"M{x + 10} {y - 9}L{x + 13} {y - 4}", "#94522c", 2.4); continue
            o += R(x - 14, y - 12, 28, 24, 7, "#b8703c", 3, rot)
            o += R(x - 8, y - 5, 16, 10, 4, "#94522c", 0, rot) + ink(f"M{x - 8} {y - 7}L{x - 2} {y + 7}M{x + 2} {y - 8}L{x + 8} {y + 5}", "#5e2e18", 3)
    return o + face(85, 71, .46)


def wontons(rng):
    # fried wonton purses seen from above: four crisp pointed wrapper corners gathered round a puffed golden middle
    o = R(6, 10, 188, 80, 16, "#f6efe0", 3)
    for j, (x, y, a) in enumerate(((36, 50, 10), (84, 50, 40), (130, 50, 20))):
        w = ""
        for k in range(4):
            b = k * 90
            w += G(P("M-15 -8Q-8 -22 -2 -27Q0 -29 2 -27Q8 -22 15 -8Z", "#f2c070", 2.6) + ink("M-6 -12Q0 -16 6 -12M-3 -18Q0 -21 3 -18", "#d89a48", 1.6), 0, 0, b + 45)
        w += P(blob_d(0, 0, 17, 17, .08, j + 2), "#e8a850", 3)
        if j != 1: w += specks(rng, 4, (-10, -10, 10, 10), ["#f8d890"], (1, 1.6))
        o += G(w, x, y, a)
    o += C(166, 50, 20, "#cfe3ef", 3.5) + C(166, 50, 13.5, "#e8503c", 2.6) + specks(rng, 6, (158, 42, 174, 58), ["#f6c08a", "#fff1d6"], (1, 1.6))
    return o + face(84, 50, .48)


def banh_mi(rng):
    # a banh mi from straight above: the baguette split open along its length, the fillings showing in the split
    o = R(8, 6, 284, 88, 40, "#e8a85a", 4.5) + R(18, 12, 264, 74, 34, "#f0b25e")
    o += R(28, 22, 244, 30, 15, "#f6dca8", 3)
    fill = R(30, 24, 240, 26, 13, "#9bd583")
    for k in range(9): fill += R(38 + k * 26, 28 + (k % 2) * 10, 22, 6.4, 3.2, "#ff9a4a" if k % 2 else "#f8f1e2", 1.8, -6 + (k % 3) * 6)
    fill += R(78, 30, 26, 16, 6, "#d07a5a", 2) + R(170, 30, 26, 16, 6, "#d07a5a", 2) + chili(140, 37, 5) + chili(234, 36, 4.6)
    for x in (56, 212): fill += mint(x, 37, .7, 0, "#4f9a4a", "#3a7a38")
    o += clip("bmi", R(30, 24, 240, 26, 13, "#fff"), fill) + R(30, 24, 240, 26, 13, "none", 2.6)
    for x in (52, 92, 208, 248): o += P(f"M{x - 13} 72Q{x - 3} 60 {x + 13} 63Q{x + 3} 71 {x - 13} 72Z", "#f8dca0", 2.2)
    return o + face(150, 68, .54)


def herbs(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1)], "#cfe3ef", "#f4f8f6")
    for (x, y, a) in ((96, 130, 20), (172, 132, -10), (40, 140, 80)):
        o += P(blob_d(x, y, 26, 18, .12, x + y), "#8cca72", 3) + ink(f"M{x - 16} {y}L{x + 16} {y}", "#5e9a4a", 2.2, f' transform="rotate({a} {x} {y})"')
    o += P(blob_d(50, 54, 34, 36, .1, 3), "#9bd583", 3) + ink("M50 22L50 30M50 80L50 90M20 44L28 48M80 44L72 48", "#6fb35a", 2.4)
    for (x, y, a) in ((70, 166, 170), (76, 172, 150), (64, 172, 190)): o += R(x - 10, y - 2, 20, 4, 2, "#fbf3dc", 1.8, a)
    o += C(132, 152, 22, "#5e9a4a", 3) + C(132, 152, 18, "#e7f5c8")
    for k in range(8):
        a = k / 8 * math.pi * 2; o += E(132 + math.cos(a) * 8, 152 + math.sin(a) * 8, 2.4, 1.4, "#c8e0a0", 0, math.degrees(a))
    o += mint(30, 170, 1.3, 60, "#3f8a3a", "#2e6a2e") + mint(168, 118, 1.2, 30, "#3f8a3a", "#2e6a2e")
    o += chili(160, 170, 5.6) + chili(174, 176, 5)
    return o + lime(186, 150, 14, 150) + face(50, 56, .6)


def cha_gio(rng):
    o = dish(6, 10, 388, 80, 34, "#fffaf3", "#f6efe0")
    o += P(blob_d(200, 50, 172, 26, .06, 2, 60), "#9bd583", 3) + ink("M40 50Q120 40 200 52T360 48", "#6fb35a", 2.6)
    for k in range(4):
        x = 60 + k * 93
        o += R(x - 40, 32, 80, 36, 17, "#d98a3e", 3.5) + ink(f"M{x - 28} 41Q{x} 36 {x + 28} 41", "#f2c076", 2.6)
        o += away(rng, 10, (x - 32, 38, x + 32, 63), (153, 52, 13) if k == 1 else (0, 0, 0), 0, ["#eeb466", "#b8661e"], (1.8, 3))
    return o + face(153, 51, .52)


def com_tam(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1), (2, 1)], "#fffaf3", "#f6efe0")
    o += R(42, 120, 216, 60, 30, "#fbf3dc", 3)
    o += away(rng, 16, (52, 128, 252, 172), (150, 152, 22), 2, ["#ebdcb6"], (1.4, 2.2), "e")
    o += P(blob_d(50, 64, 34, 46, .1, 2), "#b8663a", 3.5) + ink("M32 34L66 54M28 56L68 82M34 84L64 98", "#7e3e22", 3)
    o += C(82, 36, 3, "#9bd583") + C(26, 98, 2.6, "#9bd583")
    o += P(blob_d(224, 146, 30, 26, .12, 6), "#fbf6ea", 3) + C(228, 148, 12, "#ffc23a", 2.6)
    for (x, y, a, cu) in ((58, 166, 200, 0), (70, 160, 150, 0), (62, 142, -30, 1), (78, 136, 10, 1), (94, 132, 50, 1)):
        if cu: o += G(P("M-12 0A12 12 0 0 1 12 0Z", "#9bd583", 2.4) + P("M-8 0A8 8 0 0 1 8 0Z", "#e7f5c8"), x, y, a)
        else: o += G(P("M-12 0A12 12 0 0 1 12 0Z", "#e8603c", 2.4) + P("M-8 0A8 8 0 0 1 8 0Z", "#f59a7c"), x, y, a)
    for (x, y, a, c) in ((180, 132, 30, 1), (188, 138, -20, 0), (184, 168, 70, 1), (192, 162, 100, 0)): o += R(x - 10, y - 3, 20, 6, 3, "#ff9a4a" if c else "#f6ecd6", 2, a)
    for (x, y) in ((176, 150), (254, 124)): o += scallion(x, y, 3.4)
    return o + face(146, 150, .6)


def pho(rng):
    o = C(100, 100, 92, "#fffaf3", 4.5) + C(100, 100, 83, "none", 0, ' stroke="#8fb8d8" stroke-width="5"') + C(100, 100, 74, "#e9b45e", 3)
    inner = noodles(rng, (26, 132, 174, 180), "#fbf3dc", "#e4cf9e", 4, 3.4)
    for (x, y, a) in ((62, 70, -30), (96, 56, 0), (132, 68, 30), (150, 104, 70), (52, 106, -70)):   # thin slices of beef round the bowl
        inner += G(P(blob_d(0, 0, 20, 12, .12, x), "#b8735a", 2.6) + ink("M-9 2Q0 -4 9 1", "#d89a80", 2.2), x, y, a)
    for (x, y) in ((70, 136), (130, 140)): inner += C(x, y, 7, "none", 0, ' stroke="#f6ecd6" stroke-width="3"')   # onion rings
    for (x, y) in ((80, 46), (118, 42), (154, 84), (44, 84), (100, 150)): inner += scallion(x, y, 4)
    inner += mint(64, 150, .9, 30, "#5fa84d", "#3f7f3a") + mint(142, 154, .8, -40, "#6fb35a")
    o += clip("ph", C(100, 100, 72, "#fff"), inner) + lime(150, 46, 16, 35)
    return o + face(100, 100, .72)


def banh_xeo(rng):
    o = shaped_dish([(0, 0), (1, 0), (2, 0), (1, 1)], "#cfe3ef", "#e6eff2")
    edge = ""
    for i in range(25):
        t = math.pi * i / 24
        edge += ("M" if i == 0 else "L") + f"{f(150 - math.cos(t) * 122)} {f(78 - math.sin(t) * 56)}"
    o += P(edge + "Q150 88 28 78Z", "#f8cf52", 4.5)
    o += away(rng, 9, (50, 30, 250, 76), (150, 54, 22), 4, ["#e0a032"], (2, 3))
    o += shrimp(84, 44, -30, 1.1) + shrimp(214, 68, 20, 1.05) + ink("M96 72Q104 66 112 70", "#9bd583", 3) + ink("M190 38Q198 34 206 38", "#9bd583", 3)
    o += scallion(122, 36, 3.4) + scallion(186, 60, 3.4) + scallion(238, 50, 3)
    for (x, y, a) in ((134, 124, -30), (166, 134, 40), (140, 162, 100)): o += P(blob_d(x, y, 18, 14, .12, x + y), "#9bd583", 3) + ink(f"M{x - 11} {y}L{x + 11} {y}", "#6fb35a", 2.2, f' transform="rotate({a} {x} {y})"')
    o += mint(150, 146, 1.1, 20, "#4f9a4a", "#3a7a38")
    o += C(170, 172, 14, "#cfe3ef", 3) + C(170, 172, 9.5, "#e8a850", 2.2) + chili(170, 172, 3)
    return o + face(150, 54, .66)


def bun_cha(rng):
    o = shaped_dish([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)], "#cfe3ef", "#eaf1f2", 6, 10, 30)
    o += C(62, 62, 44, "#f6efe0", 4) + C(62, 62, 37, "#e09a48", 3)
    for (x, y, a) in ((36, 42, -20), (90, 46, 5), (64, 93, 25)):
        o += G(P(blob_d(0, 0, 9, 7.4, .14, x), "#9e5a32", 2.4) + ink("M-5 -2L5 -2M-4 3L4 3", "#6a341c", 1.8), x, y, a)
    o += chili(84, 40, 3.4)
    for (x, y, r) in ((148, 54, 36), (146, 146, 36), (44, 244, 26)):
        b = C(0, 0, r, "#fbf3e2", 3) + clip(f"bn{x}{y}", C(0, 0, r - 2, "#fff"), noodles(rng, (-r, -r, r, r), "#fbf6ea", "#e2d8bc", 11, 2.8)) + C(0, 0, r, "none", 3)
        o += G(b, x, y, (x * 3 + y) % 40)
    o += P(blob_d(54, 146, 30, 26, .12, 3), "#9bd583", 3) + ink("M34 136Q54 146 74 158M54 124L52 168", "#6fb35a", 2.4)
    for (x, y, a) in ((38, 128, -30), (72, 134, 40), (64, 164, 100)): o += leaf(x, y, 20, 8, a, "#4f9a4a", "#3a7a38", 2.4)
    for (x, y, a, c) in ((96, 140, 20, 1), (100, 148, -30, 0), (92, 154, 70, 1)): o += R(x - 9, y - 3, 18, 6, 3, "#ff9a4a" if c else "#f6ecd6", 2, a)
    o += lime(74, 262, 11, 200) + mint(76, 226, 1, -30, "#4f9a4a", "#3a7a38")
    return o + face(60, 58, .64)


def bun_bowl(rng):
    o = R(6, 6, 288, 188, 50, "#cfe3ef", 4.5) + R(24, 24, 252, 152, 34, "#f6efe0", 3)
    inner = R(24, 24, 252, 152, 0, "#efe6cf") + noodles(rng, (24, 24, 276, 176), "#fbf6ea", "#ddd2b4", 16, 3)
    inner += P(blob_d(70, 70, 44, 38, .12, 3), "#9bd583", 3) + ink("M42 58Q70 72 98 84M70 44L68 96", "#6fb35a", 2.6)
    inner += mint(80, 64, 1.2, -20, "#4f9a4a", "#3a7a38") + leaf(48, 86, 24, 8, -30, "#4f9a4a", "#3a7a38")
    for (x, y, a) in ((212, 52, -10), (244, 76, 15)):
        inner += G(R(-22, -13, 44, 26, 8, "#b06a3a", 3) + ink("M-12 -5L0 7M2 -8L12 4", "#6e3a22", 2.6), x, y, a)
    inner += G(R(-26, -12, 52, 24, 12, "#d98a3e", 3) + specks(rng, 6, (-18, -6, 18, 6), ["#eeb466", "#b8661e"], (1.6, 2.4)) + ink("M-18 -5Q0 -9 18 -5", "#f2c076", 2.2), 160, 158, -4)
    for (x, y, a, c) in ((62, 136, 30, 1), (72, 132, -20, 0), (68, 146, 70, 1), (82, 140, 10, 0), (78, 152, -50, 1)): inner += R(x - 11, y - 3.4, 22, 6.8, 3.4, "#ff9a4a" if c else "#f6ecd6", 2, a)
    o += clip("bb", R(24, 24, 252, 152, 34, "#fff"), inner)
    o += R(118, 80, 64, 44, 14, "#b8703c", 3.5) + ink("M130 88Q150 84 170 88", "#d08a52", 2.6)
    o += C(240, 146, 22, "#cfe3ef", 3.5) + C(240, 146, 15, "#f0a848", 2.6) + chili(234, 141, 3.4) + chili(246, 144, 3.2) + chili(240, 153, 3.2)
    return o + face(150, 102, .62)


# ---------------- Italian ----------------
def biscotti(rng):
    o = ""
    for j, (x, y, a) in enumerate(((32, 50, -20), (68, 50, -20))):
        sh = "M-16 -38Q-18 0 -16 38L16 38Q18 0 16 -38Q0 -44 -16 -38Z"
        b = P(sh, "#c98a48") + P("M-12 -34Q-14 0 -12 34L12 34Q14 0 12 -34Q0 -39 -12 -34Z", "#f0cc8e")
        alm = ((-3, -27, 0), (3, 27, -20)) if j == 1 else ((-3, -20, 0), (3, -1, 30), (-2, 18, -20))
        for (ax, ay, r) in alm:
            b += E(ax, ay, 5, 3.4, "#fbeccc", 0, r) + P(f"M{ax - 5} {ay}A5 3.4 0 0 0 {ax + 5} {ay}", "#a8743f", 0, f' transform="rotate({r} {ax} {ay})"')
        b += away(rng, 6, (-9, -32, 9, 32), (0, 0, 15) if j == 1 else (0, 0, 0), 0, ["#d09a56", "#e0b070"], (.9, 1.5)) + P(sh, "none", 3.5)
        o += G(b, x, y, a)
    return o + face(68, 50, .5)


def cannoli(rng):
    sh = P("M-30 -16Q0 -19 30 -16Q34 0 30 16Q0 19 -30 16Q-34 0 -30 -16Z", "#e3a35a", 3.5)
    sh += away(rng, 12, (-26, -12, 26, 12), (0, 0, 14), 0, ["#c9853e", "#f2c078"], (1.4, 2.4))
    ends = ""
    for sx in (-1, 1):
        ends += P(blob_d(sx * 34, 0, 13, 16, .12, 3 + sx), "#f8eedb", 3)
        for (dx, dy, c) in ((40, -7, "#8cc24f"), (43, 3, "#6aa83a"), (38, 9, "#8cc24f")): ends += C(sx * dx, dy, 2.2, c)
    return G(ends + sh, 50, 50, -40, 1.12) + face(50, 50, .6)


# ---------------- Vietnamese, top-down ----------------


def panna_cotta(rng):
    o = C(50, 50, 44, "#fffaf3", 4.5)
    o += P(blob_d(50, 52, 36, 34, .1, 5), "#c8384a", 2.6)   # a round pool of berry sauce
    o += C(48, 48, 26, "#f8edd4", 3.5)
    o += raspberry(78, 70, .9) + leaf(70, 78, 10, 3.6, 150, "#5fa84d", "#3f7f3a", 1.6)
    return o + face(48, 49, .54)


def espresso(rng):
    o = C(48, 52, 40, "#fffaf3", 4.5) + R(70, 45, 24, 13, 6.5, "#fffaf3", 3.5)
    o += C(48, 52, 26, "#fffaf3", 3.5) + C(48, 52, 21, "#c98b4a", 2.6) + P("M30 52Q32 38 46 34Q60 32 64 44Q56 40 48 44Q38 46 30 52Z", "#e2b070")
    o += R(14, 6, 8, 30, 4, "#c9a050", 2.6, -40) + C(80, 22, 6, "#a8784e", 1.8) + ink("M80 17L80 27", "#6e4630", 1.4)
    return o + face(48, 54, .5)


def arancini(rng):
    o = C(50, 50, 44, "#fffaf3", 4.5)
    o += P(blob_d(50, 52, 32, 30, .1, 4), "#d9473a", 2.6)
    o += C(48, 46, 27, "#eab458", 3.5)
    o += away(rng, 30, (24, 22, 72, 70), (48, 48, 17), 1, ["#c0802e", "#f0c070"], (1.2, 2))
    o += leaf(72, 28, 11, 4, -60, "#5fa84d", "#3f7f3a", 1.8) + leaf(72, 28, 10, 4, 10, "#4f9a4a", "#3a7a38", 1.8)
    return o + face(48, 48, .6)


def caprese(rng):
    # caprese seen from above: a ring of tomato and mozzarella slices with basil, a ball of fresh mozzarella in the middle
    o = C(50, 50, 46, "#fffaf3", 4.5) + C(50, 50, 39, "#f6efe0", 2.6)
    for i in range(8):
        a = i / 8 * math.pi * 2 - math.pi / 2; x, y = 50 + math.cos(a) * 28, 50 + math.sin(a) * 28
        o += (C(x, y, 10, "#e8503c", 2.6) + C(x, y, 6.4, "#f47a5c") + C(x - 2, y - 1, 1.2, "#fbd8a8") + C(x + 2, y + 2, 1.2, "#fbd8a8")) if i % 2 else C(x, y, 10, "#f8f0dc", 2.6)
    for a in (22, 112, 202, 292):
        r = math.radians(a); o += leaf(50 + math.cos(r) * 33, 50 + math.sin(r) * 33, 12, 4.4, a + 90, "#4f9a4a", "#3a7a38", 1.8)
    o += C(50, 50, 17, "#fbf6e8", 3)
    return o + face(50, 50, .5)


def bruschetta(rng):
    o = ""
    for i, cx in enumerate((50, 150)):
        t = P(blob_d(0, 0, 42, 27, .05, i + 2), "#c98a48", 3.5) + P(blob_d(0, 0, 34, 20, .06, i + 4), "#f2cc86")
        for k in range(34):
            x, y = rng.uniform(-26, 26), rng.uniform(-13, 13)
            if i == 0 and x < 8: continue
            if (x / 28) ** 2 + (y / 15) ** 2 > 1: continue
            t += R(x - 5, y - 5, 10, 10, 2.4, "#e8503c", 2.2, rng.uniform(0, 90)) + R(x - 2, y - 3, 3, 2.4, 1, "#f68a6c")
        t += leaf(20 if i == 0 else -4, -6, 16, 5.4, -30 + i * 50, "#4f9a4a", "#3a7a38", 2.2)
        o += G(t, cx, 50, (-24, 26)[i])
    return o + face(36, 56, .52)


def gelato(rng):
    # two paper gelato cups from above: a plain round cup rim with one colour band, a scoop in each with curved
    # paddle ridges (pistachio with the face, chopped pistachios and a flat gelato paddle; berry with raspberry bits,
    # a raspberry and a rolled wafer)
    o = ""
    for (cx, col, rid, band, kind) in ((50, "#b2d47a", "#8fb85a", "#8fd3bd", "pist"), (150, "#f6b0bc", "#e48c9c", "#f6a8b4", "berry")):
        o += C(cx, 50, 43, "#fbf0dc", 3.5) + C(cx, 50, 38.5, "none", 0, f' stroke="{band}" stroke-width="4"')
        o += P(blob_d(cx, 50, 31, 30, .05, 3 if kind == "pist" else 8), col, 3.4)
        o += ink(f"M{cx - 22} 40Q{cx - 6} 31 {cx + 12} 35", rid, 3) + ink(f"M{cx - 24} 63Q{cx - 4} 72 {cx + 16} 66", rid, 3) + ink(f"M{cx - 26} 52Q{cx - 24} 46 {cx - 20} 44", rid, 2.6)
        if kind == "pist":
            for (x, y, a) in ((cx + 14, 35, 20), (cx - 17, 36, 60), (cx + 19, 58, -30), (cx - 14, 66, 10)):
                o += E(x, y, 3.2, 2, "#d2e6a0", 1.3, a) + E(x, y, 1.5, .9, "#7fa848", 0, a)
            o += G(R(-3, 0, 6, 16, 3, "#8fd3bd", 2.2) + R(-7, -14, 14, 16, 5, "#8fd3bd", 2.2), cx + 24, 68, -45)
            o += face(cx - 3, 48, .6)
        else:
            o += raspberry(cx - 10, 30, 1.2) + leaf(cx - 2, 25, 10, 3.4, -30, "#6fb35a", "#4f8f42", 1.6)
            w = R(-4.5, -22, 9, 44, 4.5, "#ecbc6a", 2.4) + ink("M-4 -14L4 -10M-4 -4L4 0M-4 6L4 10M-4 16L4 18", "#c98a48", 1.6)
            o += G(w, cx + 20, 56, 35)
    return o


def focaccia(rng):
    # a long slab of focaccia: golden, dimpled, with rosemary, olives, cherry tomatoes and flakes of salt
    o = R(8, 14, 284, 72, 20, "#d99a4e", 4.5) + R(16, 20, 268, 58, 16, "#f2c272")
    fx, fy = 150, 50
    for k in range(26):
        x, y = 30 + (k % 13) * 20 + (k // 13) * 10, 36 + (k // 13) * 26
        if abs(x - fx) < 22: continue
        o += E(x, y, 3.6, 2.8, "#e0a456")
    for (x, y) in ((50, 48), (232, 56), (110, 30), (196, 68)):
        for a in (-50, -20, 10, 40): o += R(x - 1.6, y - 9, 3.2, 9, 1.6, "#7cae5a", 1.4, 0, f' transform="rotate({a} {x} {y})"')
    for (x, y) in ((96, 60), (196, 34), (262, 40), (30, 66)): o += C(x, y, 7, "#5a3a52", 2.4) + C(x, y, 3.2, "#9a7a8e")
    for (x, y) in ((118, 64), (184, 64), (76, 30), (250, 66)): o += C(x, y, 7.6, "#e8503c", 2.6) + C(x - 2, y - 2, 2, "#f6a08a")
    o += away(rng, 18, (24, 24, 276, 72), (fx, fy, 20), 0, ["#fbf3e2"], (1, 1.6), "e")
    return o + face(fx, fy, .6)


def antipasto(rng):
    o = shaped_dish([(0, 0), (0, 1), (1, 1)], "#c48e58", "#d8a874", 8, 9, 24)
    for (x, y) in ((42, 38), (64, 52), (42, 66), (64, 80)):
        o += C(x, y, 15, "#c0484a", 3) + specks(rng, 5, (x - 9, y - 9, x + 9, y + 9), ["#f2c8b8"], (1.4, 2.2))
    for (x, y) in ((40, 124), (64, 140), (38, 156)):
        o += P(blob_d(x, y, 15, 14, .2, x + y), "#f2a8a0", 2.6) + ink(f"M{x - 8} {y + 2}Q{x - 6} {y - 8} {x + 2} {y - 7}Q{x + 9} {y - 3} {x + 6} {y + 5}Q{x} {y + 9} {x - 3} {y + 3}", "#fbe0d8", 2.2)
    for (x, y) in ((96, 124), (108, 132), (96, 144), (110, 150)): o += E(x, y, 7, 5.8, "#5e7a3a" if (x + y) % 3 else "#3a3040", 2.4) + C(x - 2, y - 2, 1.6, "#8aa458")
    for (x, y, a) in ((122, 122, 8), (128, 156, -10)): o += R(x - 8, y - 7, 16, 14, 3, "#f6d878", 2.4, a)
    o += C(158, 144, 20, "#fbf6e8", 3.2)
    o += ink("M88 172L176 168", O, 7) + ink("M88 172L176 168", "#e8c070", 3.6)
    return o + face(158, 146, .52)


def ravioli(rng):
    o = dish(6, 6, 388, 88, 40, "#fffaf3", "#f6efe0", 11)
    for k in range(4):
        x = 56 + k * 96
        o += P(blob_d(x, 50, 40, 30, .14, k + 3), "#d9573c") + specks(rng, 5, (x - 30, 26, x + 30, 74), ["#c04030", "#ee7a5a"], (1.6, 2.6))
        sq = R(-30, -30, 60, 60, 8, "#f6d48a", 3)
        for t in range(-24, 25, 6): sq += ink(f"M{t} -30L{t} -24M{t} 30L{t} 24M-30 {t}L-24 {t}M30 {t}L24 {t}", "#d8a850", 1.8)
        sq += R(-19, -19, 38, 38, 15, "#f8e2a6")
        o += G(sq, x, 50, 0 if k == 1 else rng.uniform(-8, 8))
    for x in (104, 296): o += leaf(x, 44, 18, 5.5, -60, "#4f9a4a", "#3a7a38", 2.2)
    o += specks(rng, 8, (20, 20, 380, 80), ["#fbf0c8"], (1.2, 1.8))
    return o + face(152, 50, .58)


def farfalle(rng):
    # a pasta dish of farfalle tossed in pesto: the dish floor one even coat of pesto, a few big bows not touching,
    # cherry tomato halves, a couple of pine nuts and basil; one big bow in the corner wears the face across its middle
    o = shaped_dish([(0, 0), (0, 1), (1, 1), (2, 1)], "#f5ecd6", "#a8c868", 8, 10, 26)
    o += away(rng, 14, (26, 26, 74, 118), (0, 0, 0), 0, ["#8cb04e", "#c0d888"], (1.2, 2.2))
    o += away(rng, 22, (100, 126, 274, 174), (0, 0, 0), 0, ["#8cb04e", "#c0d888"], (1.2, 2.2))
    for (x, y, a, s) in ((50, 44, 8, .98), (50, 94, -8, .98), (160, 150, 6, 1.1), (240, 150, -6, 1.1)):
        o += bow(x, y, a, s)
    def tom(x, y):
        return C(x, y, 8, "#e8503c", 2.4) + C(x, y, 5, "#f68a6c") + C(x - 2, y - 1, 1.1, "#fbe0b0") + C(x + 2, y + 1.4, 1.1, "#fbe0b0") + C(x + .5, y - 2.4, 1.1, "#fbe0b0")
    for (x, y) in ((70, 74), (30, 62), (200, 132), (200, 168), (118, 132)): o += tom(x, y)
    for (x, y, a) in ((272, 132, 20), (120, 170, -60)): o += E(x, y, 3.6, 2, "#f6e6b8", 1.4, a)
    o += leaf(30, 116, 14, 5, -60, "#4f9a4a", "#3a7a38", 2.2) + leaf(272, 172, 13, 4.6, -160, "#4f9a4a", "#3a7a38", 2.2)
    hd = "M-8 -9Q-16 -16 -27 -15L-25 -10L-28 -5L-25 0L-28 5L-25 10L-27 15Q-16 16 -8 9Q0 6 8 9Q16 16 27 15L25 10L28 5L25 0L28 -5L25 -10L27 -15Q16 -16 8 -9Q0 -6 -8 -9Z"
    h = P(hd, "#f6dc8c", 2.4) + ink("M-20 -10Q-22 0 -20 10M20 -10Q22 0 20 10", "#e6c46a", 1.4)
    h += P(blob_d(-22, 6, 2.4, 1.8, .25, 3), "#7aa848") + P(blob_d(22, -6, 2.2, 1.7, .25, 5), "#7aa848")
    o += G(h, 66, 150, 0, 1.42)
    return o + face(66, 149, .62)


def spaghetti_pomodoro(rng):
    o = C(100, 100, 92, CREAM, 4.5) + C(100, 100, 82, "none", 0, ' stroke="#8fb8d8" stroke-width="3"') + C(100, 100, 74, "#f6efe0", 3)
    nest = ""
    for i in range(22):
        r = rng.uniform(16, 52); a0 = rng.uniform(0, 6.3); d = ""
        for j in range(15):
            a = a0 + j * .32; rr = r + math.sin(j * .9 + i) * 6
            d += ("M" if j == 0 else "L") + f"{f(100 + math.cos(a) * rr)} {f(98 + math.sin(a) * rr * .9)}"
        nest += ink(d, "#e8c070", 5.4) + ink(d, "#f8dc92", 3)
    o += P(blob_d(100, 98, 60, 54, .1, 7), "#f8dc92", 3) + nest
    o += P(blob_d(98, 98, 38, 32, .14, 3), "#d9473a", 3) + away(rng, 10, (70, 74, 126, 120), (98, 102, 14), 2, ["#b83a30", "#ee7a5a"], (1.6, 2.8))
    for (x, y) in ((74, 84), (124, 110)): o += C(x, y, 6, "#e8503c", 2.2) + C(x - 1.6, y - 1.6, 1.6, "#f6a08a")
    o += leaf(118, 74, 22, 8, -50, "#4f9a4a", "#3a7a38", 2.4) + leaf(118, 74, 20, 7, 30, "#5fa84d", "#3f7f3a", 2.4) + leaf(118, 74, 16, 6, 150, "#4f9a4a", "#3a7a38", 2.2)
    for (x, y, a) in ((70, 112, 20), (130, 128, -30), (84, 70, 60)): o += G(P("M-7 -3L7 -4L6 3L-6 4Z", "#fbf0c8", 1.8), x, y, a)
    return o + face(96, 100, .64)


def wedding_soup(rng):
    o = shaped_dish([(0, 0), (1, 0), (2, 0), (1, 1)], "#c48e58", "#d8a874", 8, 9, 24)
    o += C(150, 62, 50, "#f5ecd6", 4.5) + C(150, 62, 43, "none", 0, ' stroke="#4f6688" stroke-width="3"') + C(150, 62, 39, "#f8e6b0", 3)
    inner = ""
    for k in range(4):
        a = k / 4 * math.pi * 2 - .8; inner += C(150 + math.cos(a) * 30, 62 + math.sin(a) * 30, 5.4, "#b86e48", 2.4)
    for k in range(8):
        a = k / 8 * math.pi * 2 - .4; inner += leaf(150 + math.cos(a) * 29, 62 + math.sin(a) * 29, 10, 4.2, math.degrees(a) + 90, "#4f8a3a", "#3a6a2a", 1.8)
    for k in range(12):
        a = k / 12 * math.pi * 2 + .2; rr = 22 + (k % 2) * 12
        inner += C(150 + math.cos(a) * rr, 62 + math.sin(a) * rr, 1.8, "#fffaf0", 1)
    o += clip("ws", C(150, 62, 37, "#fff"), inner)
    o += P("M24 76L78 76L66 28Z", "#f6dc8a", 3.5) + ink("M28 72L74 72", "#d8a850", 2) + C(56, 60, 2.6, "#e8c870") + C(46, 68, 2, "#e8c870")
    for (x, y) in ((250, 40), (250, 70)):
        o += G(P(blob_d(0, 0, 26, 13, .05, x + y), "#c98a48", 3) + P(blob_d(0, 0, 20, 8.6, .06, x + 1), "#f2cc86") + C(-8, -1, 2.2, "#d9b058") + C(6, 2, 2.2, "#d9b058"), x, y)
    o += C(150, 150, 40, "#f6efe0", 3.5)
    for (dx, a) in ((-12, -8), (0, 4), (12, 14)):   # a few breadsticks
        o += G(R(-5, -30, 10, 60, 5, "#e0a858", 3) + C(0, -16, 1.4, "#fbf0cc") + C(0, 4, 1.4, "#fbf0cc") + C(0, 20, 1.4, "#fbf0cc"), 150 + dx, 150, a)
    return o + face(150, 63, .58)


def pizza_margherita(rng):
    o = shaped_dish([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)], "#c48e58", "#d8a874", 6, 10, 28)
    o += C(100, 100, 84, "#e3a35a", 4.5) + C(100, 100, 70, "#d9473a", 3)
    for k in range(14):
        a = k / 14 * math.pi * 2; o += E(100 + math.cos(a) * 78, 100 + math.sin(a) * 78, 5, 3, "#c9853e", 0, a * 57.3 + 90)
    for (x, y) in ((66, 70), (128, 64), (142, 116), (84, 136), (54, 108), (118, 146), (100, 58)):
        o += P(blob_d(x, y, 13, 11, .16, x + y), "#fbf0d6", 2.6)
    for (x, y, a) in ((80, 86, -30), (126, 90, 40), (106, 128, 160), (64, 130, 80), (146, 72, -100)): o += leaf(x, y, 16, 6.4, a, "#4f9a4a", "#3a7a38", 2.2)
    o += P(blob_d(100, 102, 20, 17, .1, 4), "#fbf0d6", 2.6)   # the middle mozzarella carries the face
    o += away(rng, 8, (50, 50, 150, 150), (100, 102, 22), 0, ["#b83a30"], (1.4, 2.2))
    o += P("M24 278L50 214L76 278Q50 286 24 278Z", "#d9473a", 3.5) + P("M22 276Q50 288 78 276L76 284Q50 294 24 284Z", "#e3a35a", 3)
    o += P(blob_d(50, 252, 9, 8, .16, 5), "#fbf0d6", 2.2) + P(blob_d(44, 270, 7, 6, .16, 9), "#fbf0d6", 2) + leaf(58, 266, 12, 5, -40, "#4f9a4a", "#3a7a38", 2)
    return o + face(100, 101, .56)


def tiramisu(rng):
    # a dish of tiramisu cut into six squares: a mascarpone edge, a cocoa-dusted top, a dollop of cream and a coffee
    # bean on each square; the face (cream eyes, it is a cocoa food) on the bottom-middle square
    o = R(6, 8, 288, 184, 28, "#e8eef2", 4.5) + R(13, 15, 274, 170, 23, "none", 0, ' stroke="#fbfdfe" stroke-width="3"')
    o += R(20, 22, 260, 156, 18, "#f4e6cf", 3) + R(30, 32, 240, 136, 12, "#a87850", 2.4)
    o += away(rng, 170, (34, 36, 266, 164), (150, 136, 24), 0, ["#8e603e", "#bc8c62", "#9a6a46"], (.9, 1.7))
    o += ink("M110 33V167M190 33V167M31 100H269", "#86583a", 2)
    def bean(x, y, a):
        return G(E(0, 0, 4.6, 6.2, "#5a3826", 1.8) + ink("M0 -4.4Q-1.8 0 0 4.4", "#a8784e", 1.4), x, y, a)
    for (x, y, k) in ((70, 66, 0), (150, 66, 1), (230, 66, 2), (70, 134, 3), (230, 134, 4)):
        o += dollop(x - 3, y + 2, 14) + bean(x + 18, y - 15, (30, -20, 60, -40, 10)[k])
    return o + face(150, 134, .8, True)


def slice_(v):
    def draw(rng):
        o = C(50, 50, 46, "#fbf4e4", 4)
        s = .8; ox, oy = 50 - 52.6 * s, 50 - 47.4 * s
        return o + slice_top(v, ox, oy, s, False) + face(ox + 50 * s, oy + 58 * s, .56, v in (2, 5))
    return draw


def roll_(v):
    return lambda rng: roll_top(v)


def eclairs(rng):
    o = ""
    for (y, top, fc) in ((28, "#6e4630", False), (72, "#f6b8c4", True)):
        e = R(-86, -18, 172, 36, 18, "#e8ac62", 3.5) + ink("M-70 12Q0 16 70 12", "#c98a48", 2.4)
        e += R(-76, -12, 152, 24, 12, top, 2.6)
        if fc:
            for k, x in enumerate((-64, -54, -44, -34, 34, 44, 54, 64)):
                e += R(x - 3.6, (-3, 3)[k % 2] - 1.3, 7.2, 2.6, 1.3, ["#ffd466", "#8fd3bd", "#fffaf3", "#8fb8d8"][k % 4], 0, (30, -40, 60, -20)[k % 4])
            e += face(0, -1, .6)
        else:
            e += ink("M-62 -1Q-52 -8 -42 -1T-22 -1T-2 -1T18 -1T38 -1T58 -1", "#f4e6cf", 2.2)
        o += G(e, 100, y)
    return o


def brownies(rng):
    # two brownie squares from above: a thin darker baked edge, the crackly top (paler flat crust plates with crack
    # lines round them) and square chocolate chunks; on the face square everything keeps to the corners
    o = ""
    for i, cx in enumerate((50, 150)):
        b = R(-40, -40, 80, 80, 9, "#865438", 4) + R(-37.5, -37.5, 75, 75, 7.5, "#9a6242")
        fl = ((-20, -22, 11, 10), (12, -24, 9, 25), (24, 4, 8, 40), (-24, 12, 9, 55), (-2, 26, 9, 70), (22, 24, 7, 85), (2, 0, 9, 99)) if i == 1 else \
             ((-23, -23, 10, 10), (23, -24, 9, 25), (-24, 24, 9, 55), (24, 24, 10, 85))
        for (x, y, r, sd) in fl:
            rg = random.Random(sd + i); pts = []
            for k in range(6):
                t = k / 6 * math.pi * 2 + rg.uniform(-.3, .3); rr = r * rg.uniform(.75, 1.1)
                pts.append(f"{f(x + math.cos(t) * rr)} {f(y + math.sin(t) * rr)}")
            b += P(blob_d(x, y, r * .95, r * .8, .12, sd), "#b27c56", 1.5, "").replace(f'stroke="{O}"', 'stroke="#7a4a30"')
        for (x, y, a) in ((-2, -27, 20), (3, 28, -15), (-28, -6, 40), (28, 10, -30)) if i == 0 else ((-12, 0, 15), (12, 14, -25), (-2, -12, 40), (16, -8, 0)):
            b += R(x - 4.6, y - 4.2, 9.2, 8.4, 2, "#4e3020", 1.6, a)
        if i == 0: b += face(0, 2, .66, True)
        o += G(b, cx, 50, (-2, 3)[i])
    return o



def mille_feuille(rng):
    # one long mille-feuille bar from above, cut into three: a chunky golden pastry rim with flaky layer marks, white
    # fondant on top with five thin chocolate lines along the whole length feathered into chevrons (a knife dragged
    # across every 22 units, alternate ways); in the middle of the bar the lines run straight round a small plain
    # patch of fondant for the face
    o = R(4, 8, 292, 84, 12, "#e8a85a", 3.5) + R(9, 13, 282, 74, 9, "#f2be72")
    for x in range(18, 272, 16):
        o += ink(f"M{x} 11L{x + 8} 11M{x + 4} 89L{x + 12} 89", "#f8d494", 1.8) + ink(f"M{x + 3} 15.6L{x + 9} 15.6M{x + 1} 84.4L{x + 7} 84.4", "#c98040", 1.5)
    for y in (24, 46):
        o += ink(f"M6.8 {y}L6.8 {y + 10}M293.2 {y + 8}L293.2 {y + 18}", "#f8d494", 1.8)
    o += R(16, 20, 268, 60, 6, "#fcf2dc", 2.2)
    lines = ""
    for j, y in enumerate((27, 38.5, 50, 61.5, 73)):
        d = f"M10 {y}"; pen = True
        for k in range(13):
            x = 18 + 22 * k; dr = 1 if k % 2 == 0 else -1
            mid = 118 < x < 182
            if j == 2 and mid:
                if pen: d += f"L{x - 14} {y}"; pen = False
                continue
            if not pen: d += f"M{x - 8} {y}"; pen = True
            if j in (1, 3) and mid: d += f"L{x + 8} {y}"
            else: d += f"L{x - 8} {y}Q{x - .6} {y} {x} {y + dr * 5}Q{x + .6} {y} {x + 8} {y}"
        d += f"L290 {y}" if pen else ""
        lines += ink(d, "#8a5a3a", 1.7)
    o += clip("mfb", R(17, 21, 266, 58, 5.4, "#fff"), lines)
    return o + face(150, 49, .56)


# ---------------- faces for the foods kept from round 4 ----------------


def petit_fours(rng):
    o = ""
    for (cx, cy, col, sh, fl, fc) in ((50, 50, "#f6b8c4", "#e898a8", "#fffaf3", True), (50, 150, "#a8dcc8", "#86c4ae", "#f6b8c4", False), (150, 150, "#f6e08a", "#e0c460", "#a8dcc8", False)):
        o += R(cx - 41, cy - 41, 82, 82, 14, "#f4e6cf", 3)   # the paper case, pleated
        for k in range(-3, 4):
            t = k * 10
            o += ink(f"M{cx + t} {cy - 40}L{cx + t} {cy - 34}M{cx + t} {cy + 40}L{cx + t} {cy + 34}M{cx - 40} {cy + t}L{cx - 34} {cy + t}M{cx + 40} {cy + t}L{cx + 34} {cy + t}", "#e0cfae", 2)
        o += R(cx - 31, cy - 31, 62, 62, 10, col, 3.5)
        for k in range(8):   # piped dots round the edge
            t = -24 + k * 6.86
            for (x, y) in ((cx + t, cy - 25), (cx + t, cy + 25)): o += C(x, y, 2.2, sh)
        if fc:
            fx, fy = cx + 18, cy - 15
            o += face(cx - 2, cy + 5, .56)
        else: fx, fy = cx, cy
        for k in range(5):
            a = k / 5 * math.pi * 2 - math.pi / 2; o += C(fx + math.cos(a) * 6, fy + math.sin(a) * 6, 4.6, fl, 1.8)
        o += C(fx, fy, 3, "#ffd466", 1.6)
        if not fc: o += leaf(fx + 6, fy + 8, 10, 3.4, 40, "#6fb35a", "#4f8f42", 1.6) + leaf(fx - 6, fy + 8, 10, 3.4, 140, "#6fb35a", "#4f8f42", 1.6)
    return o


def tartlets(rng):
    o = ""
    for k, kind in enumerate(("lemon", "berry", "choc", "blue")):
        t = ""
        for i in range(16):
            a = i / 16 * math.pi * 2; t += C(math.cos(a) * 36, math.sin(a) * 36, 7, "#e3a35a", 3)
        t += C(0, 0, 38, "#e3a35a") + C(0, 0, 31, "none", 0, ' stroke="#c9853e" stroke-width="2" stroke-dasharray="3 6"')
        t += C(0, 0, 28, {"lemon": "#f6d04a", "berry": "#f8eed6", "choc": "#5e3a26", "blue": "#f8eed6"}[kind], 3)
        if kind == "lemon":
            t += swirl(15, -14, 7, "#fffaf3") + ink("M12 -22Q16 -26 22 -24", "#e8b820", 2.4) + face(-1, 3, .56)
        if kind == "berry":
            for (x, y, a) in ((-12, 4, -40), (0, -2, 0), (12, 4, 40)): t += strawberry(x, y, a, .9)
        if kind == "choc":
            t += ink("M-16 4Q-14 -16 4 -14Q18 -10 12 4Q4 14 -6 6", "#8a5a3a", 3) + C(0, 0, 24, "none", 0, ' stroke="#8a5a3a" stroke-width="1.6" stroke-dasharray="2 4"')
            t += raspberry(10, 12, 1) + raspberry(17, 1, 1)
        if kind == "blue":
            for (x, y) in ((-10, -8), (8, -12), (12, 6), (-6, 10), (0, -1), (-14, 4)): t += C(x, y, 5.5, "#5f78c0", 2) + C(x - 1, y - 1, 1.2, "#a8b8e8")
            t += leaf(4, 4, 14, 4.5, -30, "#6fb35a", "#4f8f42", 2)
        o += G(t, 50 + k * 100, 50)
    return o


def doughnuts(rng):
    o = ""
    looks = [("#f6a8b4", "spr"), ("#6e4630", "drz"), ("#f6dca0", "jam"), ("#a8c46c", "drz")]
    for i, (x, y) in enumerate([(0, 0), (0, 1), (1, 1), (2, 1)]):
        col, kind = looks[i]
        if kind == "jam":   # a filled doughnut, no hole, dusted with sugar: it carries the face
            d = C(0, 0, 42, "#e3a35a", 4) + C(0, 0, 36, "#f6dca0", 2.6) + specks(rng, 40, (-32, -32, 32, 32), ["#fffaf3"], (1.2, 1.8)) + P("M-12 -28Q-14 -40 0 -42Q14 -40 12 -28Q6 -20 0 -22Q-6 -20 -12 -28Z", "#d9304a", 2.6) + C(-4, -34, 2.2, "#f07888")
            d = G(d, 150, 150) + face(150, 152, .62)
            o += d; continue
        d = C(0, 0, 42, "#e3a35a", 4) + P(blob_d(0, 0, 36, 36, .06, i + 3), col, 2.6) + C(0, 0, 13, "#e3a35a", 2.6) + C(0, 0, 9, "#f6efe0", 3)
        if kind == "spr":
            for k in range(12):
                a = k / 12 * 6.28 + .3; r = 24 + (k % 3) * 3
                d += R(math.cos(a) * r - 4, math.sin(a) * r - 1.4, 8, 2.8, 1.4, ["#ffd466", "#8fd3bd", "#fffaf3", "#8fb8d8"][k % 4], 0, math.degrees(a) + 40)
        if kind == "drz": d += ink("M-26 -18L20 -28M-32 0L-16 -4M16 -10L30 -14M-28 18L-16 14M16 8L28 4M-12 30L16 24", "#f4e6cf" if col == "#6e4630" else "#5e3a26", 2.6)
        o += G(d, x * 100 + 50, y * 100 + 50, i * 25)
    return o


def layer_cake(rng):
    # a whole strawberry cream cake seen from above on its round board: a ring of cream rosettes, strawberries
    o = C(100, 100, 95, "#f4e6cf", 4.5) + C(100, 100, 88, "none", 0, ' stroke="#e6d3ae" stroke-width="2.4" stroke-dasharray="4 7"')
    o += C(100, 100, 80, "#fbf4e4", 4.5) + C(100, 100, 66, "none", 0, ' stroke="#efe2c8" stroke-width="2.6"')
    for k in range(14):
        a = k / 14 * math.pi * 2; o += swirl(100 + math.cos(a) * 71, 100 + math.sin(a) * 71, 8, "#fffaf3")
    for k in range(7):
        a = k / 7 * math.pi * 2 - math.pi / 2 + .9; x, y = 100 + math.cos(a) * 48, 100 + math.sin(a) * 48
        o += berry_top(x, y, 11, math.degrees(a) + 90) if k % 2 else strawberry(x, y, math.degrees(a) + 90, 1.05)
    o += leaf(100, 52, 12, 4, -60, "#6fb35a", "#4f8f42", 1.8) + leaf(100, 52, 12, 4, -120, "#6fb35a", "#4f8f42", 1.8)
    return o + face(100, 104, .78)


def cookie_board(rng):
    cells = [(0, 0), (1, 0), (2, 0), (1, 1)]
    o = shaped_dish(cells, "#c48e58", "#d8a874", 8, 9, 24) + ink("M28 50L272 50M150 120L150 172", "#b98048", 2.4)
    for i, (x, y) in enumerate(cells):
        cx, cy = x * 100 + 50, y * 100 + 50
        kind = ("jam", "chip", "sugar", "jam")[i]
        if kind == "chip":
            o += P(blob_d(cx, cy, 36, 35, .03, 3), "#e3a35a", 3.5) + P(blob_d(cx - 2, cy - 2, 30, 29, .04, 4), "#efb86c")
            for (dx, dy) in ((-22, -12), (20, -16), (-18, 18), (22, 14), (2, -26), (-2, 26), (26, -2), (-27, 2)): o += P(blob_d(cx + dx, cy + dy, 4, 3.4, .2, dx), "#6e4630", 1.4)
            o += face(cx, cy + 1, .64)
        elif kind == "jam":
            for k in range(14):
                a = k / 14 * math.pi * 2; o += C(cx + math.cos(a) * 32, cy + math.sin(a) * 32, 6, "#f2c478", 3)
            o += C(cx, cy, 33, "#f2c478") + C(cx, cy, 26, "none", 0, ' stroke="#e0a858" stroke-width="2" stroke-dasharray="3 5"')
            o += C(cx, cy, 13, "#c0303e", 3) + C(cx - 4, cy - 4, 3, "#e8607a") + specks(rng, 8, (cx - 24, cy - 24, cx + 24, cy + 24), ["#fbeec4"], (1, 1.6))
        else:
            o += C(cx, cy, 36, "#f2c478", 3.5) + C(cx, cy, 29, "#f6b8c4", 2.6)
            for k in range(14):
                a = k / 14 * 6.28 + .4; r = 8 + (k % 3) * 7
                o += R(cx + math.cos(a) * r - 4, cy + math.sin(a) * r - 1.4, 8, 2.8, 1.4, ["#ffd466", "#8fd3bd", "#fffaf3", "#8fb8d8"][k % 4], 0, math.degrees(a) + 40)
    return o


# ---------------- Italian, top-down ----------------


def fruit_tart(rng):
    t = ""
    for i in range(28):
        a = i / 28 * math.pi * 2; t += C(100 + math.cos(a) * 82, 100 + math.sin(a) * 82, 10, "#e3a35a", 3.5)
    t += C(100, 100, 84, "#e3a35a") + C(100, 100, 78, "none", 0, ' stroke="#c9853e" stroke-width="2.4" stroke-dasharray="3 8"') + C(100, 100, 70, "#f6d878", 3)
    for k in range(10):
        a = k / 10 * math.pi * 2; t += strawberry(100 + math.cos(a) * 56, 100 + math.sin(a) * 56, math.degrees(a) + 90)
    def kiwi(x, y, r):
        o = C(x, y, r, "#8cc24f", 2.4) + C(x, y, r * .68, "#c8e888") + C(x, y, r * .24, "#eef6d0")
        for j in range(10):
            b = j / 10 * math.pi * 2; o += C(x + math.cos(b) * r * .44, y + math.sin(b) * r * .44, .8, "#3a3a30")
        return o
    for k in range(7):
        a = k / 7 * math.pi * 2 + .2; t += kiwi(100 + math.cos(a) * 34, 100 + math.sin(a) * 34, 10.5)
    t += C(100, 100, 21, "#f8e08a", 2.4)
    for k in range(7):
        a = k / 7 * math.pi * 2 + .65; t += C(100 + math.cos(a) * 26, 100 + math.sin(a) * 26, 4.6, "#5f78c0", 1.8) + C(99 + math.cos(a) * 26, 99 + math.sin(a) * 26, 1.1, "#a8b8e8")
    o = t + C(50, 250, 44, "#fffaf3", 4.5) + C(50, 250, 36, "none", 0, ' stroke="#efe2c8" stroke-width="2.4"')
    o += P(wedge_d(24, 276, 58, -80, -10), "#e3a35a", 3.5) + P(wedge_d(24, 276, 50, -78, -12), "#f6d878") + P(wedge_d(24, 276, 58, -80, -10), "none", 3.5)
    o += strawberry(56, 236, 20, .9) + strawberry(68, 250, 60, .9) + C(44, 254, 7.5, "#8cc24f", 2) + C(44, 254, 5, "#c8e888") + C(44, 254, 1.8, "#eef6d0") + C(56, 262, 4.6, "#5f78c0", 1.8) + C(38, 238, 4.4, "#5f78c0", 1.8)
    return o + face(100, 100, .6)


def sampler(rng):
    o = R(6, 6, 288, 188, 26, "#c48e58", 4.5) + R(16, 16, 268, 168, 18, "#d8a874", 3) + ink("M150 22L150 178M22 100L278 100", "#b98048", 2.4)
    cells = [("s", 0), ("r", 0), ("s", 2), ("r", 1), ("s", 4), ("s", 5)]
    for i, (k, v) in enumerate(cells):
        x, y = (i % 3) * 100, (i // 3) * 100
        o += C(x + 50 + (4 if i % 3 == 0 else -4 if i % 3 == 2 else 0), y + 50 + (3 if i < 3 else -3), 36, "#fbf4e4", 3)
        xx = x + 50 + (4 if i % 3 == 0 else -4 if i % 3 == 2 else 0); yy = y + 50 + (3 if i < 3 else -3)
        if k == "s": o += slice_top(v, xx - 39, yy - 33, .7, False) + (face(xx - 39 + 50 * .7, yy - 33 + 58 * .7, .52) if i == 0 else "")
        else: o += roll_top(v, xx, yy, .7, False)
    return o


def face(cx, cy, u=.66, dark=False):
    """the house food face, exactly as the older lunches draw it (eyes, a shine, pink cheeks, a small smile), scaled
    by u (u=1: eyes 6 tall, 10 apart from the middle). On dark foods (chocolate, cocoa) the eyes and smile are cream."""
    e = "#fffaf2" if dark else O; o = ""
    for sx in (-1, 1):
        ex = cx + sx * 10 * u
        o += f'<ellipse cx="{f(ex)}" cy="{f(cy)}" rx="{f(3.8 * u)}" ry="{f(6 * u)}" fill="{e}"/>'
        if not dark: o += f'<circle cx="{f(ex + 1.3 * u)}" cy="{f(cy - 2.5 * u)}" r="{f(1.3 * u)}" fill="#fffaf2"/>'
        o += f'<ellipse cx="{f(cx + sx * 20 * u)}" cy="{f(cy + 6.8 * u)}" rx="{f(5.5 * u)}" ry="{f(3.7 * u)}" fill="#ffb0c0"/>'
    o += f'<path d="M{f(cx - 4.2 * u)} {f(cy + 6.3 * u)}Q{f(cx)} {f(cy + 11 * u)} {f(cx + 4.2 * u)} {f(cy + 6.3 * u)}" fill="none" stroke="{e}" stroke-width="{f(3.12 * u)}"/>'
    return f'<g class="food-face" data-face="{f(cx)},{f(cy)}">{o}</g>'


def away(rng, n, box, keep, gap, cols, r=(1.2, 2.2), shape="c"):
    """specks like specks(), but none inside the circle keep=(x, y, r) (where the face goes)"""
    x0, y0, x1, y1 = box; o = ""; kx, ky, kr = keep; i = 0; tries = 0
    while i < n and tries < n * 30:
        tries += 1
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if (x - kx) ** 2 + (y - ky) ** 2 < (kr + gap) ** 2: continue
        rr = rng.uniform(*r); c = cols[i % len(cols)]; i += 1
        o += C(x, y, rr, c) if shape == "c" else E(x, y, rr * 1.8, rr * .8, c, 0, rng.uniform(0, 180))
    return o


def wedge_d(ax, ay, r, a0, a1):
    p0 = (ax + math.cos(math.radians(a0)) * r, ay + math.sin(math.radians(a0)) * r)
    p1 = (ax + math.cos(math.radians(a1)) * r, ay + math.sin(math.radians(a1)) * r)
    return f"M{f(ax)} {f(ay)}L{f(p0[0])} {f(p0[1])}A{f(r)} {f(r)} 0 0 1 {f(p1[0])} {f(p1[1])}Z"


def arc_pts(ax, ay, r, a0, a1, n):
    return [(ax + math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))) * r, ay + math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1))) * r) for i in range(n)]


def swirl(x, y, r, fill, line="#e0cfae"):
    """a piped cream rosette seen from above: a scalloped round with a curl in it"""
    d = ""
    for i in range(37):
        t = i / 36 * math.pi * 2; rr = r * (1 + .13 * math.cos(t * 6))
        d += ("M" if i == 0 else "L") + f"{f(x + math.cos(t) * rr)} {f(y + math.sin(t) * rr)}"
    return P(d + "Z", fill, 2.2) + ink(f"M{f(x - r * .5)} {f(y + r * .05)}Q{f(x - r * .4)} {f(y - r * .55)} {f(x + r * .1)} {f(y - r * .45)}Q{f(x + r * .55)} {f(y - r * .2)} {f(x + r * .3)} {f(y + r * .3)}", line, 1.8)


def berry_top(x, y, r, a=0):
    """a halved strawberry seen from above: red outside, pale heart inside"""
    return G(P(f"M0 {f(-r)}C{f(r * .9)} {f(-r)} {f(r)} {f(r * .4)} 0 {f(r)}C{f(-r)} {f(r * .4)} {f(-r * .9)} {f(-r)} 0 {f(-r)}Z", "#d9465a", 2.2) +
             P(f"M0 {f(-r * .55)}C{f(r * .5)} {f(-r * .55)} {f(r * .5)} {f(r * .25)} 0 {f(r * .6)}C{f(-r * .5)} {f(r * .25)} {f(-r * .5)} {f(-r * .55)} 0 {f(-r * .55)}Z", "#f6a0aa"), x, y, a)


def raspberry(x, y, s=1, col="#d9465a"):
    """a raspberry seen from above: a round berry, its little drupelets as lighter dots"""
    o = C(x, y, 5.4 * s, col, 1.8)
    for (dx, dy) in ((0, 0), (2.4, -1.8), (-2.4, -1.8), (0, -3.2), (2.4, 1.8), (-2.4, 1.8), (0, 3.2)): o += C(x + dx * s, y + dy * s, .9 * s, "#f07a8a")
    return o


# ---------------- top-down cake slices: a wedge seen from above, the point to the lower left ----------------


SLICES = {
    0: ("#fbf4e4", "#f6d060", "berries", "berry"),      # strawberry shortcake: yellow sponge, whole berries
    2: ("#9a6242", "#6e4630", "cream", "shave"),         # chocolate layer cake: cream rosettes along the arc
    3: ("#f8efe0", "#e0883a", "nuts", "carrot"),         # carrot cake: orange cake edge with walnuts
    4: ("#f8e6a8", "#c98a48", "crust", "glaze"),         # cheesecake: graham crust, berry glaze
    5: ("#c8384a", "#fbf4e4", "cream", "crumb"),          # red velvet: cream cheese frosting heaped with red crumbs
}


def slice_top(v, cx=0, cy=0, s=1, show_face=True):
    top, band, rim, tp = SLICES[v]
    ax, ay, r, a0, a1 = 18, 82, 78, -80, -10
    bw = {"thin": 6, "crust": 12, "nuts": 12, "berries": 10}.get(rim, 8)
    o = P(wedge_d(ax, ay, r, a0, a1), band, 3.5) + P(wedge_d(ax, ay, r - bw, a0 + 2, a1 - 2), top)
    o += P(wedge_d(ax, ay, r, a0, a1), "none", 3.5)
    if rim == "cream":
        for (x, y) in arc_pts(ax, ay, r - 14, a0 + 7, a1 - 7, 5): o += swirl(x, y, 6.2, "#fffaf3" if v == 5 else "#f4e6cf", "#e0cfae" if v == 5 else "#d8c4a0")
    if rim == "berries":
        for (x, y) in arc_pts(ax, ay, r - 12, a0 + 9, a1 - 9, 4): o += strawberry(x, y, 0, .8)
    if rim == "ganache":
        for (x, y) in arc_pts(ax, ay, r - 12, a0 + 6, a1 - 6, 6): o += C(x, y, 4.6, "#5a3826", 2)
    if rim == "nuts":
        for (x, y) in arc_pts(ax, ay, r - 6, a0 + 6, a1 - 6, 6): o += G(P(blob_d(0, 0, 4.4, 3.4, .2, int(x)), "#c8955a", 1.4), x, y)
    def carrot(x, y, a):
        return G(P("M0 -9Q3.4 -9 3.4 -4.5L1.3 9Q0 11 -1.3 9L-3.4 -4.5Q-3.4 -9 0 -9Z", "#ff8a3a", 1.8) + ink("M-2 -3L1 -3M-1.4 3L1.2 3", "#e06a20", 1.2) + leaf(0, -9, 7, 2.6, -110, "#6fb35a", "#4f8f42", 1.4), x, y, a)
    def walnut(x, y, a):
        return G(P(blob_d(0, 0, 5.4, 4, .2, x), "#c8955a", 1.6) + ink("M-3 0L3 0M0 -2.6L0 2.6", "#8a5a3a", 1.2), x, y, a)
    if tp == "berry":
        o += berry_top(64, 34, 8, 20)
    if tp == "glaze":
        o += P("M44 26Q60 16 76 28Q88 40 82 54Q70 50 62 42Q50 40 44 26Z", "#d9465a", 2.2) + strawberry(64, 34, 30, .8)
    if tp == "shave":
        for (x, y, a) in ((60, 30, -20), (76, 44, 40), (44, 36, 70)): o += R(x - 6, y - 2, 12, 4, 2, "#5a3826", 1.4, a)
    if tp == "carrot":
        o += carrot(58, 32, 40) + carrot(74, 46, 70) + carrot(44, 34, 10)
    if tp == "crumb":
        for (x, y) in ((54, 36), (62, 42), (46, 42), (40, 34), (58, 28), (68, 48), (50, 24), (66, 30), (72, 38), (34, 28), (44, 30), (76, 52), (62, 52), (30, 40)): o += R(x - 2.6, y - 2.4, 5.2, 4.8, 1.6, "#e05a6a" if (x + y) % 3 else "#a82a38")
    if show_face: o += face(50, 58, .6, v == 2)
    return G(o, cx, cy, 0, s)


ROLLS = {0: ("#a8cf72", "#8ab45a", "#d9465a"), 1: ("#f6b8c4", "#e898a8", "#d9465a"), 2: ("#8a5a3a", "#6e4630", "#b8203a")}


def roll_top(v, cx=50, cy=50, s=1, show_face=True):
    # a Swiss roll slice lying flat, seen from straight above: one round, the sponge spiralling through the cream
    sp, dk, cherry = ROLLS[v]
    o = C(0, 0, 40, sp, 4) + C(0, 0, 33, "#fbf3e2", 2.4)
    d = ""
    for i in range(121):
        t = i / 120 * 2.35 * math.pi * 2; rr = 5 + t * 1.75
        if t < 1.75 * math.pi: continue   # the middle of the curl stays plain cream for the face
        d += ("M" if not d else "L") + f"{f(math.cos(t) * rr)} {f(math.sin(t) * rr)}"
    o += ink(d, O, 8.4) + ink(d, sp, 5.4)
    o += swirl(23, -25, 8.5, "#fffaf3") + C(24, -25, 5.4, cherry, 2.2) + C(22.4, -26.6, 1.6, "#f6a0aa") + C(25.6, -23.6, 1, "#7a4e32")
    if show_face: o += face(-1, 2, .55, False)
    return G(o, cx, cy, 0, s)


def bow(x, y, a, s, plain=False):
    # farfalle: a pasta square pinched into a bow, round wings with pinked (zigzag) ends, flecked with pesto
    top = "M-5 -6Q-14 -15 -27 -15"; bot = "Q-14 15 -5 6"
    end = "L-25 -10L-28 -5L-25 0L-28 5L-25 10L-27 15"
    d = f"{top}{end}{bot}Q0 4 5 6Q14 15 27 15L25 10L28 5L25 0L28 -5L25 -10L27 -15Q14 -15 5 -6Q0 -4 -5 -6Z"
    b = P(d, "#f6dc8c", 3) + ink("M-19 -10Q-21 0 -19 10M19 -10Q21 0 19 10", "#e6c46a", 1.8)
    if not plain:
        b += P(blob_d(-13, 3, 5.2, 3.6, .25, x), "#7aa848") + P(blob_d(14, -4, 4.6, 3.4, .25, y), "#7aa848") + C(-14, -6, 1.6, "#5e8a3a") + C(12, 7, 1.6, "#5e8a3a")
    b += ink("M-5 -6Q-2 0 -5 6M5 -6Q2 0 5 6", "#e0bc62", 1.8)
    return G(b, x, y, a, s)


def sq_blob(cx, cy, a, b, amp, seed=1, n=64, p=6):
    """a rounded-rectangle shape (a superellipse) with a small flaky, uneven edge, for baked pastry"""
    rng = random.Random(seed); pts = []
    for i in range(n):
        t = i / n * math.pi * 2; c, s = math.cos(t), math.sin(t)
        x = a * math.copysign(abs(c) ** (2 / p), c); y = b * math.copysign(abs(s) ** (2 / p), s)
        k = 1 + (amp * rng.uniform(.4, 1) if i % 2 == 0 else -amp * .3) / max(a, b)
        pts.append((cx + x * k, cy + y * k))
    mid = lambda u, v: ((u[0] + v[0]) / 2, (u[1] + v[1]) / 2)
    m = mid(pts[-1], pts[0]); d = f"M{f(m[0])} {f(m[1])}"
    for i in range(n):
        q = mid(pts[i], pts[(i + 1) % n]); d += f"Q{f(pts[i][0])} {f(pts[i][1])} {f(q[0])} {f(q[1])}"
    return d + "Z"


def _flower_d(cx, cy, r, n=5):
    """a carrot coin cut into a flower: five round petals"""
    d = ""
    for i in range(n * 12 + 1):
        t = i / (n * 12) * math.pi * 2; rr = r * (.86 + .14 * abs(math.cos(t * n / 2)))
        d += ("M" if i == 0 else "L") + f"{f(cx + math.cos(t - math.pi / 2) * rr)} {f(cy + math.sin(t - math.pi / 2) * rr)}"
    return d + "Z"



def dollop(x, y, r, fill="#f8eed6", line="#e0cfae"):
    """a soft round dollop of cream from above, one curl in it"""
    return P(blob_d(x, y, r, r * .94, .05, int(x + y)), fill, 2.2) + ink(f"M{f(x - r * .45)} {f(y + r * .1)}Q{f(x - r * .3)} {f(y - r * .5)} {f(x + r * .2)} {f(y - r * .4)}Q{f(x + r * .5)} {f(y - r * .1)} {f(x + r * .25)} {f(y + r * .3)}", line, 1.8)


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
        entries.append({"id": fid, "name": name, "theme": theme, "footprint": fp, "svg": f"{theme}/{fid}.svg", "face": True})
    path = os.path.join(ART, "foods.json")
    raw = open(path, encoding="utf-8", newline="").read()
    nl = "\r\n" if "\r\n" in raw else "\n"
    old = [e for e in json.loads(raw) if e["theme"] not in NEW]
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(json.dumps(old + entries, indent=1, ensure_ascii=False).replace("\n", nl) + (nl if raw.endswith(("\n",)) else ""))
    print(len(entries), "foods drawn")


if __name__ == "__main__":
    main()
