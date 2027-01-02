# Tartlet round 4: fruit quality. Pudding & Co. rules: flat colour, ONE house-brown outline,
# a shade shape + a light shape + one soft highlight blob per piece, clean silhouettes.
import math, random
O = "#7a4e32"
SW = 1.0            # outline multiplier (heroes draw with a thinner relative line)
FK = 1.45           # fill piece scale at a 64px phone cell
def ol(w=1.5): return f'stroke="{O}" stroke-width="{w*SW:.2f}" stroke-linejoin="round" stroke-linecap="round"'
def f1(v): return f"{v:.1f}"
def blob(x, y, rx, ry, rot=-30, op=.5, col="#fff"):
    return f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(rx)}" ry="{f1(ry)}" transform="rotate({rot} {f1(x)} {f1(y)})" fill="{col}" opacity="{op}"/>'
def circ(x, y, r, fill, extra=""): return f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}" fill="{fill}" {extra}/>'
def grp(s, x=0, y=0, rot=0, k=1, sx=None):
    sc = f"scale({k:.3f})" if sx is None else f"scale({k*sx:.3f} {k:.3f})"
    return f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(rot)}) {sc}">{s}</g>'
def shadow(sil, dx=1.2, dy=1.8, op=.26): return f'<g transform="translate({dx} {dy})" fill="#4a1e14" opacity="{op}">{sil}</g>'
def scaled(d, k, cx=0, cy=0, fill="", extra=""):
    return f'<g transform="translate({cx} {cy}) scale({k}) translate({-cx} {-cy})"><path d="{d}" fill="{fill}" {extra}/></g>'

# ============================================================ STRAWBERRY (cut half, hull trimmed flat)
SB = "M0 16C-6.4 12 -13 3.4 -13.4 -4.8C-13.7 -10.8 -9.6 -13.9 -4.4 -13.7C-1.6 -13.5 1.6 -13.5 4.4 -13.7C9.6 -13.9 13.7 -10.8 13.4 -4.8C13 3.4 6.4 12 0 16Z"
def straw_half(v=0, rng=None):
    rng = rng or random.Random(v)
    s = f'<path d="{SB}" fill="#c3263a"/>'
    s += '<path d="M13.4 -4.8C13 3.4 6.4 12 0 16C4.8 11 9.8 4.6 10.8 -3.4C11.1 -6.4 12.4 -7.6 13.4 -4.8Z" fill="#9c182d"/>'
    s += scaled(SB, .84, 0, -1.2, "#e34b5c")
    s += scaled(SB, .62, 0, -3.2, "#f08890")
    # fine threads running from the heart out to the rim, following the berry's shape
    for a in (-170, -150, -20, -10, 160, 135, 112, 68, 45, 20, 190, 350):
        a += rng.uniform(-6, 6)
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += f'<path d="M{f1(2.2*ca)} {f1(-4+5*sa)}Q{f1(6*ca)} {f1(-4+8.5*sa)} {f1(9.6*ca)} {f1(-4+11.4*sa)}" fill="none" stroke="#fbd3d2" stroke-width=".7" stroke-linecap="round" opacity=".8"/>'
    # the pale heart: wide at the hull, tapering to a point
    s += '<path d="M-4.2 -12.4C-4.6 -7 -3.4 -1 -1 4.6C-.5 5.6 .5 5.6 1 4.6C3.4 -1 4.6 -7 4.2 -12.4C1.4 -11.6 -1.4 -11.6 -4.2 -12.4Z" fill="#f9cdc8"/>'
    s += '<path d="M-2.4 -11.8C-2.6 -7 -1.8 -2 0 2.4C1.8 -2 2.6 -7 2.4 -11.8C.8 -11.4 -.8 -11.4 -2.4 -11.8Z" fill="#fff0ec"/>'
    s += '<path d="M-6.6 -13.2C-4 -12.2 4 -12.2 6.6 -13.2C4 -14.2 -4 -14.2 -6.6 -13.2Z" fill="#f7cfc9"/>'   # trimmed hull
    for x, y, a in ((-12.6, -8, -100), (-12, .5, -74), (-8.4, 8.4, -48), (-3.6, 13.4, -24), (12.6, -8, 100), (12, .5, 74), (8.4, 8.4, 48), (3.6, 13.4, 24)):
        s += f'<path d="M0 -1.1C.75 -.3 .6 .8 0 .8C-.6 .8 -.75 -.3 0 -1.1Z" fill="#f6d67e" transform="translate({x} {y}) rotate({a})"/>'
    s += blob(-7, -6, 3, 1.5, -50, .45)
    s += f'<path d="{SB}" fill="none" {ol(1.6)}/>'
    return s
def straw_whole(v=0, rng=None):
    B = "M-14 -1C-14 -8 -8 -11.5 -1 -11C8 -10.5 13 -5 16 0C13 5 8 10.5 -1 11C-8 11.5 -14 8 -14 1Z"
    s = f'<path d="{B}" fill="#cc2e3f"/>'
    s += '<path d="M16 0C13 5 8 10.5 -1 11C-8 11.5 -14 8 -14 1C-9 6 0 7.6 8 4.6C11 3.4 13.4 1.8 16 0Z" fill="#a11d31"/>'
    s += '<path d="M-10 -6C-6 -9.4 0 -9.8 5 -8.6C1 -7.2 -5 -6.6 -10 -3.6Z" fill="#e45566"/>'
    for x, y in ((-7, -6), (-2, -7.6), (3.5, -7), (8.5, -4.8), (-9, -.5), (-4, -1.8), (1.5, -2), (7, -.6), (11.5, 0), (-6, 4.6), (-.5, 4.6), (5, 4), (-1.5, 8.2), (-7.4, 8)):
        s += f'<path d="M0 -1.1C.75 -.3 .6 .8 0 .8C-.6 .8 -.75 -.3 0 -1.1Z" fill="#f4d27a" transform="translate({x} {y}) rotate({90+x*3})"/>'
    s += f'<ellipse cx="-13.2" cy="0" rx="2.6" ry="8.6" fill="#f6c9c0" stroke="{O}" stroke-width="{.9*SW:.2f}"/><ellipse cx="-13" cy="0" rx="1.3" ry="4.6" fill="#fff1ec"/>'
    s += blob(-4, -6.6, 4, 1.6, -8, .45)
    s += f'<path d="{B}" fill="none" {ol(1.6)}/>'
    return s
STRAW_SIL = f'<path d="{SB}"/>'
STRAW_W_SIL = '<ellipse rx="15" ry="11"/>'

# ============================================================ DRUPELET BERRIES
def drupelet_cluster(pts, dr, base, mid, dk, line, hi, hi_op=.6):
    """pts = [(x, y, r_scale)], drawn back to front; the brown line goes round the union, each bump has its own soft line."""
    s = "".join(circ(x, y, dr*k, O, f'stroke="{O}" stroke-width="{2.8*SW:.2f}"') for x, y, k in pts)
    s += "".join(circ(x, y, dr*k+.2, base) for x, y, k in pts)
    for x, y, k in sorted(pts, key=lambda p: p[1]):
        r = dr * k
        s += circ(x, y, r*.95, mid, f'stroke="{line}" stroke-width=".6"')
        s += f'<path d="M{f1(x-r*.84)} {f1(y+r*.34)}A{f1(r*.9)} {f1(r*.9)} 0 0 0 {f1(x+r*.6)} {f1(y+r*.68)}A{f1(r*.9)} {f1(r*.66)} 0 0 1 {f1(x-r*.84)} {f1(y+r*.34)}Z" fill="{dk}"/>'
        s += blob(x-r*.3, y-r*.38, r*.22, r*.13, -35, hi_op, hi)
    return s

def rasp(v=0, rng=None):
    rng = random.Random(v * 31 + 7)
    R = 12.5
    pts = []
    off = rng.uniform(0, 1)
    for i in range(9):
        a = (i + off) * 2*math.pi/9
        pts.append((R*.7*math.cos(a), R*.7*math.sin(a), rng.uniform(.95, 1.05)))
    for i in range(4):
        a = (i + off*1.7 + .5) * 2*math.pi/4
        pts.append((R*.36*math.cos(a), R*.36*math.sin(a), rng.uniform(.88, .96)))
    s = drupelet_cluster(pts, R*.36, "#8a1830", "#d83a58", "#b02844", "#9c2038", "#ffb4c0", .6)
    # the dome: the far side of the berry sits in shadow
    s += f'<path d="M{f1(-R*.9)} {f1(R*.36)}A{f1(R)} {f1(R)} 0 0 0 {f1(R*.7)} {f1(R*.74)}A{f1(R*1.02)} {f1(R*.86)} 0 0 1 {f1(-R*.9)} {f1(R*.36)}Z" fill="#6a0c26" opacity=".28"/>'
    # the hollow where the stem came out: a small deep cup with a lit inner wall
    s += circ(0, 0, R*.15, "#c23352")
    s += f'<path d="M{f1(-R*.15)} {f1(R*.03)}A{f1(R*.15)} {f1(R*.15)} 0 0 0 {f1(R*.15)} {f1(R*.03)}A{f1(R*.15)} {f1(R*.09)} 0 0 1 {f1(-R*.15)} {f1(R*.03)}Z" fill="#b8325a"/>'
    return s
RASP_SIL = '<circle r="12.7"/>'

def black(v=0, rng=None):
    rng = random.Random(v * 17 + 3)
    rx, ry, dr = 9.6, 12.6, 3.5
    pts = []
    row = 0
    y = -ry + 3.8
    while y <= ry - 3.4:
        x = -rx + (4.4 if row % 2 else 2.1)
        while x <= rx - 1.2:
            if (x/(rx-1.9))**2 + (y/(ry-2.2))**2 <= 1.04:
                pts.append((x + rng.uniform(-.35, .35), y + rng.uniform(-.35, .35), rng.uniform(.95, 1.1)))
            x += 4.6
        y += 4.0
        row += 1
    s = drupelet_cluster(pts, dr, "#1c0a24", "#4a2460", "#2c1340", "#22102e", "#d6c2f2", .62)
    s += f'<path d="M{-rx*.95} {ry*.3}A{rx} {ry} 0 0 0 {rx*.7} {ry*.72}A{rx*1.02} {ry*.86} 0 0 1 {-rx*.95} {ry*.3}Z" fill="#0c0414" opacity=".3"/>'
    if False:   # a little olive calyx at the stem end on some
        for a in (-64, -22, 22, 64):
            d = f"M0 -{ry-1.2} l{f1(3.4*math.sin(math.radians(a)))} {f1(-2.6*math.cos(math.radians(a)))}"
            s += f'<path d="{d}" stroke="{O}" stroke-width="{2.8*SW:.2f}" stroke-linecap="round"/><path d="{d}" stroke="#8c9a4c" stroke-width="1.2" stroke-linecap="round"/>'
    return s
BLACK_SIL = '<ellipse rx="10" ry="13"/>'

# ============================================================ BLUEBERRY
def blue(v=0, rng=None):
    rng = random.Random(v * 13 + 5)
    r = 8.6
    cx, cy = rng.uniform(-.3, .3)*r, rng.uniform(-.3, .3)*r
    s = circ(0, 0, r, "#44519a")
    s += f'<path d="M{f1(-r*.92)} {f1(r*.3)}A{f1(r)} {f1(r)} 0 0 0 {f1(r*.86)} {f1(r*.5)}A{f1(r*1.02)} {f1(r*.8)} 0 0 1 {f1(-r*.92)} {f1(r*.3)}Z" fill="#323d7a"/>'
    s += circ(-r*.18, -r*.2, r*.6, "#5263aa")
    s += blob(-r*.36, -r*.4, r*.34, r*.2, -35, .4, "#c9d2f0")      # the dusty bloom
    s += blob(r*.3, r*.32, r*.26, r*.14, 20, .18, "#c9d2f0")
    pts = []
    rot = rng.uniform(0, 1.2)
    for i in range(10):
        a = i*math.pi/5 + rot
        rr = r*.27 if i % 2 == 0 else r*.13
        pts.append(f"{f1(cx+rr*math.cos(a))} {f1(cy+rr*math.sin(a))}")
    for i in range(5):
        aa = i * 2 * math.pi / 5 + rot
        s += circ(cx + r*.15*math.cos(aa), cy + r*.15*math.sin(aa), r*.1, '#2f3870')
    s += circ(cx, cy, r*.12, '#262d5e')
    s += circ(0, 0, r, "none", ol(1.5))
    return s
BLUE_SIL = '<circle r="8.7"/>'

# ============================================================ KIWI
PEELED = True
def kiwi(v=0, rng=None):
    rng = random.Random(v * 11 + 1)
    r = 14.5
    half = (v >= 6)
    s = ""
    for i in range(34 if not PEELED else 0):
        a = i*2*math.pi/34 + rng.uniform(-.05, .05)
        if half and math.sin(a) < 0: continue
        s += f'<path d="M{f1(r*math.cos(a))} {f1(r*math.sin(a))}l{f1(.8*math.cos(a+.3))} {f1(.8*math.sin(a+.3))}" stroke="#a88a58" stroke-width=".8" stroke-linecap="round"/>'
    disc = (lambda rr, fill, extra="": f'<path d="M{f1(-rr)} 0A{f1(rr)} {f1(rr)} 0 0 0 {f1(rr)} 0Z" fill="{fill}" {extra}/>') if half else (lambda rr, fill, extra="": circ(0, 0, rr, fill, extra))
    s += disc(r, "#8a6838" if not PEELED else "#5a9228")
    s += disc(r-1.5, "#5f9a2c" if not PEELED else "#6aa52e")
    s += disc(r-3.2, "#82b83a")
    s += disc(r*.62, "#a5cf55")
    n = 18
    for i in range(n):
        a = i*2*math.pi/n + rng.uniform(-.06, .06)
        if half and math.sin(a) < .05: continue
        s += f'<path d="M{f1(r*.28*math.cos(a))} {f1(r*.28*math.sin(a))}L{f1(r*.78*math.cos(a))} {f1(r*.78*math.sin(a))}" stroke="#d4ea94" stroke-width=".6" stroke-linecap="round" opacity=".8"/>'
    for i in range(20):
        a = i*2*math.pi/20 + .08 + rng.uniform(-.05, .05)
        if half and math.sin(a) < .12: continue
        rr = r*(.43 if i % 2 else .5)
        s += f'<path d="M0 -1.5C.7 -.6 .6 1 0 1C-.6 1 -.7 -.6 0 -1.5Z" fill="#3b2a1c" transform="translate({f1(rr*math.cos(a))} {f1(rr*math.sin(a))}) rotate({f1(math.degrees(a)+90)})"/>'
    if half:
        s += f'<path d="M{f1(-r*.26)} 0A{f1(r*.26)} {f1(r*.2)} 0 0 0 {f1(r*.26)} 0Z" fill="#f4f1c8"/>'
    else:
        s += f'<ellipse rx="{f1(r*.26)}" ry="{f1(r*.19)}" fill="#f4f1c8" transform="rotate({rng.uniform(0,180):.0f})"/>'
    s += blob(-r*.42, -r*.45 if not half else r*.2, r*.3, r*.13, -35, .28)
    s += disc(r, "none", ol(1.5))
    return s
KIWI_SIL = '<circle r="14.8"/>'
KIWI_H_SIL = '<path d="M-15 0A15 15 0 0 0 15 0Z"/>'

# ============================================================ PEACH (a fat wedge on its side)
PO = "M-20 5C-16 -14 16 -14 20 5C13 -1 -13 -1 -20 5Z"
def peach(v=0, rng=None):
    s = f'<path d="{PO}" fill="#ffbf4e"/>'
    s += '<path d="M-15.4 1.6C-10 -7.4 10 -7.4 15.4 1.6C9 -1.8 -9 -1.8 -15.4 1.6Z" fill="#ffd46e"/>'      # golden middle
    s += '<path d="M-16.4 2.9C-10 -.8 10 -.8 16.4 2.9C10 1 -10 1 -16.4 2.9Z" fill="#f59a52"/>'          # rosy by the stone
    s += '<path d="M-20 5C-16 -14 16 -14 20 5C15.8 -8.6 -15.8 -8.6 -20 5Z" fill="#f2813a"/>'           # orange under the skin
    s += '<path d="M-20 5C-16 -14 16 -14 20 5C16.4 -10.6 -16.4 -10.6 -20 5Z" fill="#df4244"/>'         # blush-red skin'
    s += blob(-6, -3.6, 5, 1.4, -8, .5)
    s += f'<path d="{PO}" fill="none" {ol(1.6)}/>'
    return s
PEACH_SIL = f'<path d="{PO}"/>'

# ============================================================ MANGO (a rose of thin slices + diced cubes)
def mango_cheek(v=0, rng=None):
    rng = random.Random(v * 7 + 2)
    rx, ry = 17, 21
    s = f'<ellipse rx="{rx}" ry="{ry}" fill="#e8a033" {ol(1.6)}/>'
    s += f'<path d="M{-rx} 0A{rx} {ry} 0 0 0 {rx} 0A{rx} {ry-2} 0 0 1 {-rx} 0Z" fill="#d8443a"/>'   # ripe skin: gold into a red blush
    s += f'<path d="M{-rx*.55} {-ry*.8}A{rx} {ry} 0 0 1 {rx*.55} {-ry*.8}A{rx} {ry} 0 0 0 {-rx*.55} {-ry*.8}Z" fill="#a9ad3e"/>'
    s += f'<ellipse rx="{rx-2.4}" ry="{ry-2.4}" fill="#c85a0a"/>'
    # the cubes, pushed up and fanned apart like a hedgehog
    c = 6.6
    cubes = []
    for gy in range(-3, 4):
        for gx in range(-2, 3):
            x, y = gx * c * 1.06, gy * c * 1.02
            if (x/(rx-4.4))**2 + (y/(ry-4.4))**2 > 1: continue
            cubes.append((x*1.1 + (y*.06), y*1.08, math.degrees(math.atan2(x, 14)) * .9 + rng.uniform(-6, 6)))
    for x, y, a in sorted(cubes, key=lambda t: t[1]):
        h = c*.48
        q = f"M{-h} {-h+1.6}Q{-h} {-h} {-h+1.6} {-h}H{h-1.6}Q{h} {-h} {h} {-h+1.6}V{h-1.6}Q{h} {h} {h-1.6} {h}H{-h+1.6}Q{-h} {h} {-h} {h-1.6}Z"
        s += f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(a)})"><g transform="translate(.9 1.1)"><path d="{q}" fill="#d9650a"/></g><path d="{q}" fill="#ff9a12" {ol(1)}/>'
        s += f'<path d="M{-h+1} {-h+2}Q{-h+1} {-h+1} {-h+2} {-h+1}H{h-1.4}L{-h+1} {h-1.4}Z" fill="#ffb530"/>'
        s += f'<path d="M{-h+1.4} {f1(h*.2)}Q0 {f1(-h*.3)} {h-1.2} {f1(-h*.1)}" fill="none" stroke="#ffc85a" stroke-width=".5" opacity=".8"/></g>'
    s += blob(-6, -9, 4.5, 2, -35, .35)
    return s
MANGO_SIL = '<ellipse rx="17.6" ry="21.6"/>'
def mango_cube(v=0, rng=None): return mango_cheek(v, rng)
MANGO_CUBE_SIL = '<rect x="-5.4" y="-5.4" width="10.8" height="10.8" rx="2"/>'
ROSE_SIL = '<circle r="21"/>'

# ============================================================ piece library as <defs> + <use>
LIB = {   # kind: [(id, fn, v, sil, weight)]
    "strawberry": [("sbh%d" % i, straw_half, i, "STRAW_SIL", 1) for i in range(5)],
    "raspberry": [("rsp%d" % i, rasp, i, "RASP_SIL", 1) for i in range(6)],
    "blackberry": [("blk%d" % i, black, i, "BLACK_SIL", 1) for i in range(6)],
    "blueberry": [("blu%d" % i, blue, i, "BLUE_SIL", 1) for i in range(8)],
    "kiwi": [("kw%d" % i, kiwi, i, "KIWI_SIL", 1) for i in range(5)] + [("kwh6", kiwi, 6, "KIWI_H_SIL", .2)],
    "peach": [("pch0", peach, 0, "PEACH_SIL", 1)],
    "mango": [("mgc%d" % i, mango_cheek, i, "MANGO_SIL", 1) for i in range(4)],
}
def defs():
    global SW
    SW = .72
    s = "<defs>"
    for name in ("MANGO_SIL", "STRAW_SIL", "STRAW_W_SIL", "RASP_SIL", "BLACK_SIL", "BLUE_SIL", "KIWI_SIL", "KIWI_H_SIL", "PEACH_SIL", "MANGO_CUBE_SIL", "ROSE_SIL"):
        s += f'<g id="s_{name}">{globals()[name]}</g>'
    for kind, lst in LIB.items():
        for pid, fn, v, sil, w in lst:
            s += f'<g id="{pid}">{fn(v)}</g>'
    SW = 1.0
    return s + "</defs>"
def use(pid, sil, x, y, a, k, sdx=1.3, sdy=1.9, sop=.26):
    return (f'<use href="#s_{sil}" transform="translate({f1(x+sdx*k)} {f1(y+sdy*k)}) rotate({f1(a)}) scale({k:.3f})" fill="#4a1e14" opacity="{sop}"/>'
            f'<use href="#{pid}" transform="translate({f1(x)} {f1(y)}) rotate({f1(a)}) scale({k:.3f})"/>')

# ============================================================ FILLS: hand-placed, edge to edge
def field(kind, W, H, k=1.0, seed=0):
    k *= FK
    rng = random.Random(f"{kind}{W}{H}{seed}")
    lst = LIB[kind]
    def pick(l=lst):
        t = rng.uniform(0, sum(e[4] for e in l))
        for e in l:
            t -= e[4]
            if t <= 0: return e
        return l[-1]
    def pack(sp, jit, rots, scales, l=lst, margin=None):
        margin = margin or sp * 1.2
        out = []
        y, row = -margin, 0
        while y < H + margin:
            x = -margin + (sp/2 if row % 2 else 0) + rng.uniform(-sp*.2, sp*.2)
            while x < W + margin:
                out.append((y + rng.uniform(-jit, jit), x + rng.uniform(-jit, jit), rng.uniform(*rots), rng.uniform(*scales), pick(l)))
                x += sp * rng.uniform(.9, 1.1)
            y += sp * .87 * rng.uniform(.94, 1.06)
            row += 1
        out.sort(key=lambda t: t[0] + rng.uniform(-sp*.4, sp*.4))
        return "".join(use(e[0], e[3], x, y, a, s*k) for y, x, a, s, e in out)
    if kind == "strawberry":
        bg, g = "#b8283c", pack(20*k, 3*k, (-38, 38), (.84, 1.14))
    elif kind == "raspberry":
        bg, g = "#7a1030", pack(19.5*k, 2.6*k, (0, 360), (.84, 1.1))
    elif kind == "blackberry":
        bg, g = "#2a1034", pack(17.5*k, 2.6*k, (-180, 180), (.84, 1.1))
    elif kind == "blueberry":
        bg, g = "#34407e", pack(14*k, 2.2*k, (0, 360), (.78, 1.14))
    elif kind == "kiwi":
        bg, g = "#6fa232", pack(21.5*k, 3.4*k, (-180, 180), (.82, 1.14))
    elif kind == "peach":
        bg = "#f4a646"
        cx0, cy0 = W * rng.uniform(.3, .7), H * rng.uniform(.3, .7)
        rmax = math.hypot(max(cx0, W-cx0), max(cy0, H-cy0)) + 24*k
        out = []
        r = 6*k
        while r < rmax:
            n = max(3, int(2*math.pi*r / (22*k)))
            off = rng.uniform(0, 2*math.pi)
            for i2 in range(n):
                a = off + i2*2*math.pi/n + rng.uniform(-.05, .05)
                x, y = cx0 + r*math.cos(a), cy0 + r*math.sin(a)
                out.append((r, x, y, math.degrees(a) + 90 + rng.uniform(-10, 10), rng.uniform(.9, 1.08)))
            r += 11*k * rng.uniform(.95, 1.05)
        out.sort(key=lambda t: -t[0])   # outer rings first, inner rings tuck on top
        g = "".join(use("pch0", "PEACH_SIL", x, y, a, s2*k, 1, 1.5, .22) for _, x, y, a, s2 in out)
    elif kind == "mango":
        bg = "#c9620c"
        g = pack(30*k, 4*k, (-50, 50), (.86, 1.08))
    return f'<rect x="-40" y="-40" width="{W+80}" height="{H+80}" fill="{bg}"/>' + g

KINDS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]
