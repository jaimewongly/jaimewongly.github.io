# Tartlet round 4: fruit quality. Pudding & Co. rules: flat colour, ONE house-brown outline,
# a shade shape + a light shape + one soft highlight blob per piece, clean silhouettes.
import math, random
O = "#7a4e32"
SW = 1.0            # outline multiplier (heroes draw with a thinner relative line)
def ol(w=1.5): return f'stroke="{O}" stroke-width="{w*SW:.2f}" stroke-linejoin="round" stroke-linecap="round"'
def f1(v): return f"{v:.1f}"
def blob(x, y, rx, ry, rot=-30, op=.5, col="#fff"):
    return f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(rx)}" ry="{f1(ry)}" transform="rotate({rot} {f1(x)} {f1(y)})" fill="{col}" opacity="{op}"/>'
def circ(x, y, r, fill, extra=""): return f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}" fill="{fill}" {extra}/>'
def grp(s, x=0, y=0, rot=0, k=1, sx=None):
    sc = f"scale({k:.3f})" if sx is None else f"scale({k*sx:.3f} {k:.3f})"
    return f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(rot)}) {sc}">{s}</g>'
def shadow(sil, dx=1.2, dy=1.8, op=.26): return f'<g transform="translate({dx} {dy})" fill="#4a1e14" opacity="{op}">{sil}</g>'

# ============================================================ STRAWBERRY (cut half, hull trimmed)
SB = "M0 15C-7 12 -13.2 4 -13.2 -4.6C-13.2 -10.8 -8.6 -14.6 -3.4 -13.8C-1.6 -13.5 -.6 -12.9 0 -12.3C.6 -12.9 1.6 -13.5 3.4 -13.8C8.6 -14.6 13.2 -10.8 13.2 -4.6C13.2 4 7 12 0 15Z"
def scaled(d, k, cx=0, cy=0, fill="", extra=""):
    return f'<g transform="translate({cx} {cy}) scale({k}) translate({-cx} {-cy})"><path d="{d}" fill="{fill}" {extra}/></g>'
def straw_half(v=0):
    s = f'<path d="{SB}" fill="#c4283a"/>'
    s += '<path d="M13.2 -4.6C13.2 4 7 12 0 15C4.6 10.6 9.6 4.4 10.6 -3.4C11 -6.6 12.2 -7.6 13.2 -4.6Z" fill="#9e1a2e"/>'   # shade on the skin
    s += scaled(SB, .85, 0, -.6, "#e2485a")
    s += scaled(SB, .68, 0, -1.6, "#f07f84")
    s += scaled(SB, .5, 0, -2.6, "#f8b0ae")
    # threads from the heart out into the flesh
    for a in (-150, -120, -60, -30, 0, 180, 30, 150, 110, 70):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += f'<path d="M{f1(2*ca)} {f1(-3+4*sa)}Q{f1(5*ca)} {f1(-3+7.5*sa)} {f1(8.4*ca)} {f1(-3+9.8*sa)}" fill="none" stroke="#fde2dc" stroke-width=".75" stroke-linecap="round" opacity=".85"/>'
    s += '<path d="M0 -11.2C-3.4 -8.6 -4.3 -2 -2.8 4.2C-2 7.2 2 7.2 2.8 4.2C4.3 -2 3.4 -8.6 0 -11.2Z" fill="#fff1ec"/>'   # the pale heart
    for x, y, a in ((-12.4, -8, -100), (-11.6, 1, -70), (-7.6, 9, -45), (12.4, -8, 100), (11.6, 1, 70), (7.6, 9, 45), (-7, -13.6, -170), (7, -13.6, 170)):
        s += f'<path d="M0 -1.2C.8 -.3 .6 .9 0 .9C-.6 .9 -.8 -.3 0 -1.2Z" fill="#f6d67e" transform="translate({x} {y}) rotate({a})"/>'
    s += blob(-6.5, -6.5, 3.2, 1.6, -40, .5)
    s += f'<path d="{SB}" fill="none" {ol(1.6)}/>'
    return s
def straw_whole(v=0, rng=None):
    # a whole hulled berry lying on its side: seeded red skin, the trimmed pale top
    B = "M-14 -1C-14 -8 -8 -11.5 -1 -11C8 -10.5 13 -5 16 0C13 5 8 10.5 -1 11C-8 11.5 -14 8 -14 1Z"
    s = f'<path d="{B}" fill="#cc2e3f"/>'
    s += '<path d="M16 0C13 5 8 10.5 -1 11C-8 11.5 -14 8 -14 1C-9 6 0 7.6 8 4.6C11 3.4 13.4 1.8 16 0Z" fill="#a11d31"/>'
    s += '<path d="M-10 -6C-6 -9.4 0 -9.8 5 -8.6C1 -7.2 -5 -6.6 -10 -3.6Z" fill="#e45566"/>'
    for x, y in ((-7, -6), (-2, -7.6), (3.5, -7), (8.5, -4.8), (-9, -.5), (-4, -1.8), (1.5, -2), (7, -.6), (11.5, 0), (-6, 4.6), (-.5, 4.6), (5, 4), (-1.5, 8.2), (-7.4, 8)):
        s += f'<path d="M0 -1.1C.75 -.3 .6 .8 0 .8C-.6 .8 -.75 -.3 0 -1.1Z" fill="#f4d27a" transform="translate({x} {y}) rotate({90+x*3})"/>'
    s += '<ellipse cx="-13.2" cy="0" rx="2.6" ry="8.6" fill="#f6c9c0" stroke="#d9606a" stroke-width=".8"/><ellipse cx="-13" cy="0" rx="1.3" ry="4.6" fill="#fff1ec"/>'
    s += blob(-4, -6.6, 4, 1.6, -8, .45)
    s += f'<path d="{B}" fill="none" {ol(1.6)}/>'
    return s
STRAW_SIL = f'<path d="{SB}"/>'

# ============================================================ DRUPELET BERRIES
def drupelet_cluster(pts, dr, base, mid, dk, hi, hi_op=.85, red=None, rng=None):
    """pts = [(x, y, r_scale)], drawn back to front; the brown line goes round the union."""
    s = "".join(circ(x, y, dr*k, O, f'stroke="{O}" stroke-width="{2.6*SW:.2f}"') for x, y, k in pts)
    s += "".join(circ(x, y, dr*k+.2, base) for x, y, k in pts)
    for i, (x, y, k) in enumerate(sorted(pts, key=lambda p: p[1])):
        r = dr * k
        m = mid if not (red and rng and rng.random() < .22) else red
        s += circ(x, y, r*.93, m)
        s += f'<path d="M{f1(x-r*.86)} {f1(y+r*.3)}A{f1(r*.9)} {f1(r*.9)} 0 0 0 {f1(x+r*.55)} {f1(y+r*.72)}A{f1(r*.9)} {f1(r*.7)} 0 0 1 {f1(x-r*.86)} {f1(y+r*.3)}Z" fill="{dk}"/>'
        s += blob(x-r*.32, y-r*.36, r*.36, r*.24, -35, hi_op, hi)
    return s

def rasp(v=0, rng=None):
    rng = rng or random.Random(v)
    R = 12.5
    pts = []
    off = rng.uniform(0, 1)
    for i in range(11):
        a = (i + off) * 2*math.pi/11
        pts.append((R*.74*math.cos(a), R*.74*math.sin(a), rng.uniform(.95, 1.08)))
    for i in range(7):
        a = (i + off*1.7 + .5) * 2*math.pi/7
        pts.append((R*.42*math.cos(a), R*.42*math.sin(a), rng.uniform(.8, .9)))
    s = drupelet_cluster(pts, R*.3, "#8c1434", "#d8345c", "#ad1e45", "#ffc2cf", .8)
    # the hollow where the stem came out: a deep rose cup with a lit inner wall
    s += circ(0, 0, R*.27, O, f'stroke="{O}" stroke-width="{1*SW:.2f}"')
    s += circ(0, 0, R*.25, "#6e0f28")
    s += f'<path d="M{f1(-R*.2)} {f1(R*.02)}A{f1(R*.2)} {f1(R*.2)} 0 0 0 {f1(R*.2)} {f1(R*.02)}A{f1(R*.2)} {f1(R*.13)} 0 0 1 {f1(-R*.2)} {f1(R*.02)}Z" fill="#b8325a"/>'
    return s
RASP_SIL = '<circle r="12.6"/>'

def black(v=0, rng=None):
    rng = rng or random.Random(v)
    rx, ry, dr = 9.6, 12.6, 2.75
    pts = []
    row = 0
    y = -ry + 3.2
    while y <= ry - 3.0:
        x0 = -rx + (3.1 if row % 2 else 1.3)
        x = x0
        while x <= rx - 1.2:
            if (x/(rx-1.9))**2 + (y/(ry-2.2))**2 <= 1.04:
                pts.append((x + rng.uniform(-.35, .35), y + rng.uniform(-.35, .35), rng.uniform(.94, 1.1)))
            x += 3.6
        y += 3.2
        row += 1
    s = drupelet_cluster(pts, dr, "#1a0b26", "#432458", "#2a1439", "#e6d6f6", .95, red="#5e2250", rng=rng)
    if v == 0:   # a little sepal crown at the stem end on some
        for a in (-60, -20, 20, 60, 180):
            s += f'<path d="M0 -{ry-.6} l{f1(4*math.sin(math.radians(a)))} {f1(-3.2*math.cos(math.radians(a)))}" stroke="{O}" stroke-width="{2.6*SW:.2f}" stroke-linecap="round"/>'
            s += f'<path d="M0 -{ry-.6} l{f1(4*math.sin(math.radians(a)))} {f1(-3.2*math.cos(math.radians(a)))}" stroke="#7d8a44" stroke-width="1.2" stroke-linecap="round"/>'
    return s
BLACK_SIL = '<ellipse rx="10" ry="13"/>'

# ============================================================ BLUEBERRY
def blue(v=0, rng=None):
    rng = rng or random.Random(v)
    r = 8.6
    cx, cy = rng.uniform(-.28, .28)*r, rng.uniform(-.28, .28)*r
    s = circ(0, 0, r, "#44519a")
    s += f'<path d="M{f1(-r*.92)} {f1(r*.3)}A{f1(r)} {f1(r)} 0 0 0 {f1(r*.86)} {f1(r*.5)}A{f1(r*1.02)} {f1(r*.8)} 0 0 1 {f1(-r*.92)} {f1(r*.3)}Z" fill="#323d7a"/>'
    s += circ(-r*.2, -r*.22, r*.62, "#5565ae")
    # the dusty bloom: soft, uneven, pale periwinkle
    s += blob(-r*.35, -r*.38, r*.5, r*.3, -30, .42, "#c7d0ee")
    s += blob(r*.35, r*.25, r*.34, r*.2, 20, .25, "#c7d0ee")
    # the crown: five little points round a dimple
    pts = []
    for i in range(10):
        a = i*math.pi/5 + rng.uniform(0, .6)
        rr = r*.34 if i % 2 == 0 else r*.15
        pts.append(f"{f1(cx+rr*math.cos(a))} {f1(cy+rr*math.sin(a))}")
    s += f'<path d="M{"L".join(pts)}Z" fill="#2a3266" stroke="#6f7dc0" stroke-width=".7" stroke-linejoin="round"/>'
    s += circ(cx, cy, r*.08, "#8d98cf")
    s += circ(0, 0, r, "none", ol(1.5))
    return s
BLUE_SIL = '<circle r="8.7"/>'

# ============================================================ KIWI
def kiwi(v=0, rng=None):
    rng = rng or random.Random(v)
    r = 14.5
    half = (v == 2)
    if half:
        clip_d = f"M{-r-2} 0H{r+2}V{r+2}H{-r-2}Z"
    s = ""
    # the fuzzy skin: a short tan fringe just outside the line
    for i in range(34):
        a = i*2*math.pi/34 + rng.uniform(-.05, .05)
        if half and math.sin(a) < 0: continue
        s += f'<path d="M{f1(r*math.cos(a))} {f1(r*math.sin(a))}l{f1(1.5*math.cos(a+.3))} {f1(1.5*math.sin(a+.3))}" stroke="#9c7a4a" stroke-width=".9" stroke-linecap="round"/>'
    disc = (lambda rr, fill, extra="": f'<path d="M{f1(-rr)} 0A{f1(rr)} {f1(rr)} 0 0 0 {f1(rr)} 0Z" fill="{fill}" {extra}/>') if half else (lambda rr, fill, extra="": circ(0, 0, rr, fill, extra))
    s += disc(r, "#8a6838")
    s += disc(r-1.5, "#5f9a2c")
    s += disc(r-3.2, "#82b83a")
    s += disc(r*.62, "#a5cf55")
    # seed rays from the core
    n = 18
    for i in range(n):
        a = i*2*math.pi/n + rng.uniform(-.06, .06)
        if half and math.sin(a) < .05: continue
        s += f'<path d="M{f1(r*.28*math.cos(a))} {f1(r*.28*math.sin(a))}L{f1(r*.78*math.cos(a))} {f1(r*.78*math.sin(a))}" stroke="#d4ea94" stroke-width=".9" stroke-linecap="round" opacity=".9"/>'
    # the seed ring: neat radial teardrops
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

# ============================================================ PEACH (wedge on its side)
PO = "M-20 6C-17 -12.5 17 -12.5 20 6C13 1.5 -13 1.5 -20 6Z"
def peach(v=0, rng=None):
    s = f'<path d="{PO}" fill="#f9d88c"/>'
    s += '<path d="M-17.2 2.6C-11 -3.6 11 -3.6 17.2 2.6C11 -.6 -11 -.6 -17.2 2.6Z" fill="#fbe7b0"/>'   # the pale middle of the flesh
    s += '<path d="M-14 3.9C-8 .8 8 .8 14 3.9C8 2.7 -8 2.7 -14 3.9Z" fill="#ef9d70"/>'                  # red blush by the stone
    s += '<path d="M-20 6C-17 -12.5 17 -12.5 20 6C17.6 -7.4 -17.6 -7.4 -20 6Z" fill="#f0923c"/>'       # skin, orange at the ends
    s += '<path d="M-14.8 -3.4C-9 -10.2 9 -10.2 14.8 -3.4C9 -7.6 -9 -7.6 -14.8 -3.4Z" fill="#d83c36"/>' # red blush on top
    s += '<path d="M-9 -6.9C-4 -9.5 4 -9.5 9 -6.9C4 -8.2 -4 -8.2 -9 -6.9Z" fill="#b82a30"/>'
    s += blob(-8, -2.8, 4.6, 1.3, -10, .5)
    s += f'<path d="{PO}" fill="none" {ol(1.5)}/>'
    return s
PEACH_SIL = f'<path d="{PO}"/>'

# ============================================================ MANGO (rose of thin slices + diced cubes)
def mango_cube(v=0, rng=None):
    rng = rng or random.Random(v)
    a = 5.4
    q = f"M{-a} {-a+2}Q{-a} {-a} {-a+2} {-a}H{a-2}Q{a} {-a} {a} {-a+2}V{a-2}Q{a} {a} {a-2} {a}H{-a+2}Q{-a} {a} {-a} {a-2}Z"
    s = f'<g transform="translate(1.6 1.9)"><path d="{q}" fill="#d9700e" {ol(1.4)}/></g>'
    s += f'<path d="{q}" fill="#f79a17" {ol(1.4)}/>'
    s += f'<path d="M{-a+1.4} {-a+3}Q{-a+1.4} {-a+1.4} {-a+3} {-a+1.4}H{a-3}Q{a-1.8} {-a+1.4} {a-1.8} {-a+2.6}L{-a+1.4} {a-2.4}Z" fill="#fbb530"/>'
    s += f'<path d="M{-a+2.6} {a-1.8}Q0 {-1} {a-1.8} {-a+2.8}" fill="none" stroke="#fdd06a" stroke-width=".7" opacity=".8"/>'
    s += blob(-2.4, -2.6, 2, 1, -40, .5)
    return s
def petal(L, W, fill, edge):
    d = f"M0 0C{f1(W)} {f1(-L*.25)} {f1(W*.9)} {f1(-L*.85)} 0 {f1(-L)}C{f1(-W*.9)} {f1(-L*.85)} {f1(-W)} {f1(-L*.25)} 0 0Z"
    return f'<path d="{d}" fill="{fill}" {ol(1.1)}/><path d="M{f1(W*.62)} {f1(-L*.3)}C{f1(W*.75)} {f1(-L*.6)} {f1(W*.5)} {f1(-L*.9)} 0 {f1(-L)}" fill="none" stroke="{edge}" stroke-width="1.5" stroke-linecap="round"/>'
def mango_rose(v=0, rng=None):
    rng = rng or random.Random(v)
    s = ""
    spin = rng.uniform(0, 60)
    rings = ((9, 20, 8.6, "#ee8c12", "#c9620c"), (7, 14.6, 7.6, "#f59e1c", "#d4700e"), (5, 9.6, 6.4, "#f8b12c", "#dd7e12"), (3, 5.4, 4.6, "#fbc446", "#e58d1a"))
    for j, (n, L, W, c, e) in enumerate(rings):
        for i in range(n):
            a = spin + j*23 + i*360/n
            s += f'<g transform="rotate({f1(a)}) translate(0 {f1(-L*.12)})">{petal(L, W, c, e)}</g>'
    s += f'<path d="M-2.4 .6C-2.6 -2.4 1.6 -3.2 2.6 -.8C3.2 1 1.2 2.4 -.4 1.6" fill="#fcd06a" {ol(1.1)}/>'
    s += blob(-4.5, -6, 3.4, 1.4, -35, .4)
    return s
MANGO_CUBE_SIL = '<rect x="-5.4" y="-5.4" width="10.8" height="10.8" rx="2"/>'
ROSE_SIL = '<circle r="21"/>'

# ============================================================ FILLS: hand-placed, edge to edge
def field(kind, W, H, k=1.0, seed=0):
    rng = random.Random(hash((kind, W, H, seed)) & 0xffffff)
    def pack(sp, jit, rots, scales, pick, sil, margin=28):
        out = []
        sy = sp * .87
        y = -margin
        row = 0
        while y < H + margin:
            x = -margin + (sp/2 if row % 2 else 0) + rng.uniform(-sp*.2, sp*.2)
            while x < W + margin:
                out.append((y + rng.uniform(-jit, jit) + rng.uniform(-2, 2), x + rng.uniform(-jit, jit), rng.uniform(*rots), rng.uniform(*scales), pick()))
                x += sp * rng.uniform(.9, 1.1)
            y += sy
            row += 1
        rng.shuffle(out)
        out.sort(key=lambda t: t[0] + rng.uniform(-sp*.35, sp*.35))
        g = ""
        for y, x, a, s, (fn, sl) in out:
            g += grp(shadow(sl) + fn(rng.randrange(99), rng), x, y, a, s*k)
        return g
    if kind == "strawberry":
        bg = "#9e1a2e"
        pick = lambda: (straw_whole, '<ellipse rx="15" ry="11"/>') if rng.random() < .16 else ((lambda v, r: straw_half(v)), STRAW_SIL)
        g = pack(25*k, 4*k, (-180, 180), (.9, 1.08), pick, None)
    elif kind == "raspberry":
        bg = "#7a1030"
        g = pack(21.5*k, 3*k, (0, 360), (.86, 1.08), lambda: (rasp, RASP_SIL), None)
    elif kind == "blackberry":
        bg = "#1a0b26"
        g = pack(19*k, 3*k, (-180, 180), (.85, 1.06), lambda: (black, BLACK_SIL), None)
    elif kind == "blueberry":
        bg = "#2c366e"
        g = pack(15.2*k, 2.4*k, (0, 360), (.82, 1.1), lambda: (blue, BLUE_SIL), None)
    elif kind == "kiwi":
        bg = "#5a8a2a"
        pick = lambda: ((lambda v, r: kiwi(2, r)), '<path d="M-15 0A15 15 0 0 0 15 0Z"/>') if rng.random() < .18 else (kiwi, KIWI_SIL)
        g = pack(23.5*k, 3*k, (-180, 180), (.9, 1.06), pick, None)
    elif kind == "peach":
        bg = "#f0a050"
        # shingled wedges in loose fanned rows, like a glazed peach tart
        out = []
        sp, sy = 27*k, 11.5*k
        y, row = -24, 0
        while y < H + 24:
            x = -30 + (sp/2 if row % 2 else 0) + rng.uniform(-6, 6)
            while x < W + 30:
                out.append((y + rng.uniform(-2.2, 2.2), x + rng.uniform(-3, 3), rng.uniform(-14, 14) + (180 if rng.random() < .12 else 0), rng.uniform(.9, 1.08)))
                x += sp * rng.uniform(.92, 1.06)
            y += sy * rng.uniform(.92, 1.08)
            row += 1
        g = "".join(grp(shadow(PEACH_SIL, 1, 1.6, .22) + peach(0), x, y, a, s*k) for y, x, a, s in out)
    elif kind == "mango":
        bg = "#c9620c"
        g = pack(12.2*k, 2*k, (-35, 35), (.9, 1.1), lambda: (mango_cube, MANGO_CUBE_SIL), None)
        # roses scattered over the dice, never in rows
        roses = []
        tries = 0
        area = W * H
        want = max(1, int(area / (58*58*k*k)))
        while len(roses) < want and tries < 400:
            tries += 1
            x, y = rng.uniform(4, W-4), rng.uniform(4, H-4)
            if all(math.hypot(x-a, y-b) > 46*k for a, b in roses):
                roses.append((x, y))
        for x, y in roses:
            g += grp(shadow(ROSE_SIL, 1.6, 2.4, .25) + mango_rose(0, rng), x, y, rng.uniform(0, 360), rng.uniform(.92, 1.08)*k)
    return f'<rect x="-40" y="-40" width="{W+80}" height="{H+80}" fill="{bg}"/>' + g

KINDS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]
