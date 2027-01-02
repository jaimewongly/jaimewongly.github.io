# Tartlet tarts 8 and 9 (2027-01-02): LEMON and CHERRY. Top-down, pure single fruit, golden crust, vanilla custard.
# Pieces (defs): lmh0/lmh1 candied lemon half-wheels (laid as a rose like the mango), lmw0..2 candied lemon wheels,
# chh0..3 halved black cherries cut side up, chw0..3 whole black cherries with a stem. Dark reds keep a wine outline,
# never the house brown (the raspberry-rose lesson). Centrepieces: shaped piping + a bold related-colour flower + gold.
import math, random
import tart5 as G
from tart4 import O, blob, f1
import sheet9base as B
from tart5 import use

KINDS = ("lemon", "cherry")
G.GLAZE["lemon"] = ("#f6c81c", "#e8b00c", "#fff3a0")      # bright lemon curd
G.GLAZE["cherry"] = ("#9c2036", "#7a1428", "#e07a8e")     # black-cherry glaze (oxblood, not strawberry or raspberry red)
WINE = "#3a0418"
def olc(c, w): return f'stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'

# ============================================================ LEMON (candied: deep golden flesh, bright rind, pale pith)
RIND, RIND_D, PITH, FL, FL_L, MEM = "#f2c200", "#d6a000", "#fff3b8", "#ffde36", "#fff09a", "#fff6c8"
SYR = "#ffcf1c"   # the syrup the slices were candied in: it pools at the rind and shows through the segments
LH = "M-14 0A14 14 0 0 1 14 0Z"
LH_SIL = f'<path d="{LH}"/>'
def lemon_half(v=0):
    s = f'<path d="{LH}" fill="{RIND}"/>'
    s += f'<path d="M-13.3 0A13.3 13.3 0 0 1 -9.4 -9.4" fill="none" stroke="#ffe25a" stroke-width="1.1" opacity=".85"/>'   # the glossy peel's lit side (a flat tone)
    s += f'<path d="M-12 0A12 12 0 0 1 12 0Z" fill="{PITH}" opacity=".85"/>'
    s += f'<path d="M-11.2 0A11.2 11.2 0 0 1 11.2 0Z" fill="{SYR}"/>'
    for i in range(5):                                             # five segments fanning from the core
        a0, a1 = math.pi + i * math.pi / 5 + .09, math.pi + (i + 1) * math.pi / 5 - .09
        p = [(1.6 * math.cos((a0 + a1) / 2), 1.6 * math.sin((a0 + a1) / 2)), (10 * math.cos(a0), 10 * math.sin(a0)), (10 * math.cos(a1), 10 * math.sin(a1))]
        s += f'<path d="M{f1(p[0][0])} {f1(p[0][1])}L{f1(p[1][0])} {f1(p[1][1])}A10 10 0 0 1 {f1(p[2][0])} {f1(p[2][1])}Z" fill="{FL_L if (i + v) % 2 else FL}" opacity=".72"/>'   # glassy: the syrup shows through
        m = (a0 + a1) / 2
        s += f'<path d="M{f1(4.2*math.cos(m - .12))} {f1(4.2*math.sin(m - .12))}L{f1(8.4*math.cos(m - .06))} {f1(8.4*math.sin(m - .06))}" stroke="#fff3c0" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>'
    s += f'<path d="M-14 0A14 14 0 0 1 -9.9 -9.9" fill="none" stroke="{RIND_D}" stroke-width="1.4" opacity=".6"/>'
    s += f'<path d="{LH}" fill="none" {olc(O, .9)}/>'
    return s
LW_SIL = '<circle r="14"/>'
def lemon_wheel(v=0):
    rng = random.Random(v + 11)
    rot = rng.uniform(0, 40)
    s = f'<circle r="14" fill="{RIND}"/><path d="M-9.4 9.4A13.3 13.3 0 0 1 9.4 -9.4" fill="none" stroke="#ffe25a" stroke-width="1.1" opacity=".85"/>'
    s += f'<circle r="12" fill="{PITH}" opacity=".85"/><circle r="11.2" fill="{SYR}"/>'
    n = 9
    for i in range(n):
        a0, a1 = math.radians(rot) + i * 2 * math.pi / n + .07, math.radians(rot) + (i + 1) * 2 * math.pi / n - .07
        s += (f'<path d="M{f1(1.5*math.cos((a0+a1)/2))} {f1(1.5*math.sin((a0+a1)/2))}L{f1(10*math.cos(a0))} {f1(10*math.sin(a0))}'
              f'A10 10 0 0 1 {f1(10*math.cos(a1))} {f1(10*math.sin(a1))}Z" fill="{FL_L if (i + v) % 2 else FL}" opacity=".72"/>')
    s += f'<circle r="1.6" fill="{MEM}"/>'
    s += f'<path d="M-9.9 9.9A14 14 0 0 1 -9.9 -9.9" fill="none" stroke="{RIND_D}" stroke-width="1.3" opacity=".55"/>'
    s += f'<circle r="14" fill="none" {olc(O, .9)}/>'
    return s

# ============================================================ CHERRY (black cherries: oxblood skin, garnet flesh, wine outline)
SK, SK_D, SK_L, FLC, FLC_L, PIT = "#5e0818", "#3e0410", "#84162e", "#7e0c24", "#a8283e", "#2e020c"
CH_SIL = '<circle r="10"/>'
def cherry_half(v=0):
    rng = random.Random(v * 7 + 3)
    px, py = rng.uniform(-1.2, 1.2), rng.uniform(-1.2, 1.2)
    s = f'<circle r="10" fill="{SK}"/><circle r="8.9" fill="{FLC}"/>'
    s += f'<path d="M-8.4 3A8.9 8.9 0 0 0 8.2 3.6A9 7 0 0 1 -8.4 3Z" fill="{SK_D}" opacity=".5"/>'
    s += f'<circle cx="{f1(px*.6-1)}" cy="{f1(py*.6-1)}" r="5.4" fill="{FLC_L}" opacity=".8"/>'          # the paler flesh round the stone
    s += f'<ellipse cx="{f1(px)}" cy="{f1(py)}" rx="2.3" ry="2.9" fill="#c84a60" transform="rotate({rng.randrange(180)} {f1(px)} {f1(py)})"/>'
    s += f'<ellipse cx="{f1(px+.3)}" cy="{f1(py+.4)}" rx="1.6" ry="2.1" fill="#5a0818" transform="rotate({rng.randrange(180)} {f1(px)} {f1(py)})"/>'   # where the stone was
    s += blob(-4.4, -4.8, 2.2, 1.2, -35, .3, "#f08aa0")
    s += f'<circle r="10" fill="none" {olc(WINE, 1.3)}/>'
    return s
def cherry_whole(v=0, stem=True):
    rng = random.Random(v * 5 + 1)
    a = rng.uniform(0, 360)
    s = f'<circle r="10" fill="{SK}"/>'
    s += f'<path d="M-9.3 3.6A10 10 0 0 0 8.6 5.1A10.4 8.4 0 0 1 -9.3 3.6Z" fill="{SK_D}"/>'
    s += f'<circle cx="-2" cy="-2.2" r="6.2" fill="{SK_L}" opacity=".75"/>'
    s += blob(-4.2, -4.6, 2.6, 1.5, -35, .4, "#e87a92")                 # one soft bloom of light, no glint
    s += f'<circle r="10" fill="none" {olc(WINE, 1.3)}/>'
    if not stem:
        return s + f'<circle cx="0" cy="-.6" r="1.2" fill="{SK_D}"/>'
    s += f'<g transform="rotate({f1(a)})"><path d="M0 -.6C2 -2.6 4.6 -3.8 7.4 -3.6" fill="none" stroke="{WINE}" stroke-width="4" stroke-linecap="round"/>'
    s += f'<path d="M0 -.6C2 -2.6 4.6 -3.8 7.4 -3.6" fill="none" stroke="#86943a" stroke-width="2.4" stroke-linecap="round"/></g>'
    s += f'<circle cx="0" cy="-.6" r="1.3" fill="{SK_D}"/>'
    return s

def defs():
    s = f'<g id="s_LH_SIL">{LH_SIL}</g><g id="s_LW_SIL">{LW_SIL}</g><g id="s_CH_SIL">{CH_SIL}</g>'
    s += "".join(f'<g id="lmh{i}">{lemon_half(i)}</g>' for i in range(2))
    s += "".join(f'<g id="lmw{i}">{lemon_wheel(i)}</g>' for i in range(3))
    s += "".join(f'<g id="chh{i}">{cherry_half(i)}</g>' for i in range(4))
    s += "".join(f'<g id="chw{i}">{cherry_whole(i)}</g>' for i in range(2))          # on their stems
    s += "".join(f'<g id="chw{i}">{cherry_whole(i, False)}</g>' for i in range(2, 4))   # stems pulled
    return s
LMH, LMW = ["lmh0", "lmh1"], ["lmw0", "lmw1", "lmw2"]
CHH, CHW, CHS, CHP = ["chh%d" % i for i in range(4)], ["chw%d" % i for i in range(4)], ["chw0", "chw1"], ["chw2", "chw3"]

def lemon_rose(cx, cy, rmax, k, rng, r0=4, dr=7.4, gap=17):
    """candied half-wheels laid as a rose like the mango, round edge out, each ring shingled over the next"""
    out, r = [], r0 * k
    while r < rmax:
        n = max(3, int(2 * math.pi * r / (gap * k)))
        off = rng.uniform(0, 2 * math.pi)
        for i2 in range(n):
            a = off + i2 * 2 * math.pi / n + rng.uniform(-.03, .03)
            out.append((r, cx + r * math.cos(a), cy + r * math.sin(a), math.degrees(a) + 90 + rng.uniform(-5, 5), rng.uniform(.94, 1.04), LMH[i2 % 2]))
        r += dr * k * rng.uniform(.96, 1.04)
    out.sort(key=lambda t: -t[0])
    return "".join(use(pid, "LH_SIL", x, y, a, s2 * k * min(1, .5 + r / (40 * k)), 1, 1.5, .26) for r, x, y, a, s2, pid in out)
def wheel_rings(rng, spec):
    """rings of overlapping candied wheels, shingled so each one tucks under the next"""
    s = ""
    for r, n, k in spec:
        off = rng.uniform(0, 1)
        s += "".join(use(LMW[i % 3], "LW_SIL", B.CX + r * math.cos((i + off) * 2 * math.pi / n), B.CY + r * math.sin((i + off) * 2 * math.pi / n), rng.uniform(0, 360), k, 1, 1.6, .26) for i in range(n))
    return s

OPT = {"lemon": 0, "cherry": 0}   # Picky 2027-01-02: lemon A; cherry = A's tidy rings under B's rosette crown   # finale layout option (A = 0, B = 1): set by the pick
def finale_body(kind, rng, uid):
    """the finale's fruit, on top of the vanilla custard (board units); no centre, no corners"""
    b, d_, hi = G.GLAZE[kind]
    o = OPT[kind]
    if kind == "lemon":
        s = B.medallion(b, hi, 138)
        # round 3 (Jaime): no ring of wheels round the border: custard and crust show round the swirl, like the mango
        cid = uid("lmr")
        if o == 0:
            s += f'<clipPath id="{cid}"><circle cx="{B.CX}" cy="{B.CY}" r="132"/></clipPath><g clip-path="url(#{cid})">{lemon_rose(B.CX, B.CY, 136, 2.7, rng, r0=3, dr=7.0, gap=16.5)}</g>'
        else:
            s += wheel_rings(rng, ((118, 34, 1.02), (96, 28, 1.0), (74, 22, .98), (52, 15, .96), (31, 9, .92)))
        return s
    s = B.medallion(b, hi, 138)
    s += B.border(["chw0", "chw2", "chw1", "chw3"], "CH_SIL", 1.15, 36, inset=15, rot_in=False, spin=53)
    if o == 0:   # rings: halves on the outside and inside, whole cherries with stems between
        s += B.rings(CHH, "CH_SIL", ((116, 30, 1.2),), rng, "any")
        s += B.rings(CHP, "CH_SIL", ((92, 22, 1.2),), rng, "any")
        s += B.rings(CHH, "CH_SIL", ((69, 17, 1.18),), rng, "any")
        s += B.rings(CHP, "CH_SIL", ((47, 11, 1.1),), rng, "any")
    else:        # a dense heap of halves with whole cherries scattered through
        items = [(126 * math.sqrt(rng.random()), rng.uniform(0, 2 * math.pi)) for _ in range(1200)]
        items.sort(key=lambda t: -t[0]); placed = []
        for r, a in items:
            x, y = B.CX + r * math.cos(a), B.CY + r * math.sin(a)
            if all(math.hypot(x - px, y - py) > 21 for px, py in placed): placed.append((x, y))
        s += "".join(use((CHP if i % 4 == 0 else CHH)[i % 2], "CH_SIL", x, y, rng.uniform(0, 360), 1.15) for i, (x, y) in enumerate(placed))
    return s
def field(kind):
    """the dense gameplay field over the whole board"""
    rng = random.Random("fd" + kind)
    bed = f'<rect x="{B.GX}" y="{B.GY}" width="{B.WB}" height="{B.WB}" rx="22" fill="{G.GLAZE[kind][0]}"/>'
    if kind == "lemon":
        return bed + lemon_rose(B.CX, B.CY, 240, 3.2, rng, r0=3, dr=7.0, gap=16.5)   # bigger, fewer slices: light enough for the win's moving board
    import sheet8 as S8
    return bed + S8.hexfield(22, lambda x, y: use((CHP if rng.random() < .22 else CHH)[rng.randrange(2)], "CH_SIL", x, y, rng.uniform(0, 360), 1.2), rng)
