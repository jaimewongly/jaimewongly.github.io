import math, random
from common import *
import cake
import tart2 as T
from cake import S

T.leaf = lambda *a, **k: ""          # no mint / leaf garnish anywhere
TITLE = "Tartlet"
IN = 0.9                              # thin inside-stroke for fruit
def ST(w=IN): return f'stroke="{O}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def mix(a, b, t): return T.mix(a, b, t)

# ---------------------------------------------------------------- pieces (all drawn around origin)
def shadow(sil, dx=1.3, dy=1.9, op=.3):
    return f'<g transform="translate({dx} {dy})" fill="#2a0a0c" opacity="{op}">{sil}</g>'

def blob(x, y, rx, ry, rot=-30, op=.5, col="#fff"):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" transform="rotate({rot} {x:.1f} {y:.1f})" fill="{col}" opacity="{op}"/>'

def sc(path, k, cy=0, **a):
    return f'<g transform="translate(0 {cy}) scale({k}) translate(0 {-cy})">{path}</g>'

STRAW = "M0 -10C-3 -14 -9 -15 -13 -11C-17 -6 -15 2 -12 7C-8 13 -3 17 0 19C3 17 8 13 12 7C15 2 17 -6 13 -11C9 -15 3 -14 0 -10Z"
def p_straw(rng):
    sil = f'<path d="{STRAW}"/>'
    g = shadow(sil)
    g += f'<path d="{STRAW}" fill="#c71f3b" {ST()}/>'
    g += sc(f'<path d="{STRAW}" fill="#e8405c"/>', .86, 2)
    g += sc(f'<path d="{STRAW}" fill="#f47d92"/>', .64, 2)
    g += sc(f'<path d="{STRAW}" fill="#fbb6c0"/>', .42, 3)
    g += '<path d="M0 -6C-3 -6 -4.2 -2 -3 2C-2 6 0 9 0 9C0 9 2 6 3 2C4.2 -2 3 -6 0 -6Z" fill="#fff2ee"/>'
    for a in (-62, -34, -8, 18, 44):
        ca, sa = math.cos(math.radians(a + 90)), math.sin(math.radians(a + 90))
        g += f'<path d="M{3.6*ca:.1f} {1+5*sa:.1f}L{10.5*ca:.1f} {1+12*sa:.1f}" stroke="#fdd6da" stroke-width="1" stroke-linecap="round" opacity=".8"/>'
    g += '<path d="M-12 6C-9 12 -4 16 0 18" fill="none" stroke="#9c1530" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>'
    g += blob(-7.5, -6, 3.6, 1.7, -35, .5) + blob(-3, -8.5, 1.4, .8, -20, .45)
    return g

def drupes(r, base, mid, dk, hlc, rings, dr_k, hole=None, hl_op=.75):
    g = f'<circle r="{r}" fill="{base}" {ST()}/>'
    if hole: g += f'<circle r="{r*.2:.1f}" fill="{hole}"/>'
    pts = []
    for d, n, off in rings:
        for i in range(n):
            a = i * 2 * math.pi / n + off
            pts.append((r * d * math.cos(a), r * d * math.sin(a)))
    dr = r * dr_k
    # draw top-to-bottom so lower drupelets overlap the upper ones (shingled, depth)
    for px, py in sorted(pts, key=lambda p: p[1]):
        g += f'<circle cx="{px+.5:.1f}" cy="{py+.7:.1f}" r="{dr:.1f}" fill="{dk}"/>'
        g += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{dr*.92:.1f}" fill="{mid}"/>'
        g += f'<circle cx="{px-dr*.3:.1f}" cy="{py-dr*.35:.1f}" r="{dr*.38:.1f}" fill="{hlc}" opacity="{hl_op}"/>'
    return g

def p_rasp(rng):
    r = 12.6
    sil = f'<circle r="{r}"/>'
    g = shadow(sil, 1.2, 1.7, .3)
    g += drupes(r, "#8a0f2e", "#cf1f4e", "#8f1235", "#ff9db4",
                [(.68, 8, rng.uniform(0, 6)), (.3, 4, rng.uniform(0, 6))], .36, hole=None, hl_op=.6)
    g += f'<circle r="{r*.2:.1f}" fill="#a3153c" opacity=".8"/>'
    g += blob(-r * .4, -r * .5, r * .25, r * .12, -35, .35)
    return g

def p_black(rng):
    r = 11.2
    sil = f'<circle r="{r}"/>'
    g = shadow(sil, 1.2, 1.7, .35)
    g += drupes(r, "#170a2c", "#3e2768", "#1d0f36", "#b49be6",
                [(.66, 7, rng.uniform(0, 6)), (.28, 3, rng.uniform(0, 6))], .4, hole=None, hl_op=.6)
    return g

def p_blue(rng):
    r = 9.6
    sil = f'<circle r="{r}"/>'
    g = shadow(sil, 1.1, 1.6, .33)
    g += f'<circle r="{r}" fill="#39478e" {ST()}/>'
    g += f'<path d="M{-r*.8:.1f} {r*.25:.1f}A{r*.85:.1f} {r*.85:.1f} 0 0 0 {r*.7:.1f} {r*.55:.1f}" fill="none" stroke="#252f68" stroke-width="{r*.3:.1f}" stroke-linecap="round" opacity=".75"/>'
    g += f'<circle cx="{-r*.18:.1f}" cy="{-r*.2:.1f}" r="{r*.78:.1f}" fill="#4e5fb0" opacity=".85"/>'
    # dusty bloom: soft, desaturated, uneven
    g += blob(-r * .3, -r * .35, r * .62, r * .5, -25, .42, "#c5cfee") + blob(r * .28, r * .1, r * .4, r * .3, 20, .2, "#c5cfee")
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5 + .3
        rr = r * (.46 if i % 2 == 0 else .22)
        pts.append(f"{rr*math.cos(a)+r*.05:.1f},{rr*math.sin(a)+r*.08:.1f}")
    g += f'<polygon points="{" ".join(pts)}" fill="#2f3b7c" stroke="#222c63" stroke-width=".6" stroke-linejoin="round" opacity=".85"/>'
    g += blob(-r * .5, -r * .58, r * .22, r * .12, -35, .6)
    return g

def p_kiwi(rng):
    r = 18.5
    sil = f'<circle r="{r}"/>'
    g = shadow(sil, 1.5, 2.2, .3)
    g += f'<circle r="{r}" fill="#86b52d" {ST()}/>'
    g += f'<circle r="{r-1.6}" fill="#a0cc3f"/>'
    g += f'<circle r="{r*.74:.1f}" fill="#b6da55"/><circle r="{r*.5:.1f}" fill="#cde57f"/>'
    g += f'<circle r="{r*.27:.1f}" fill="#f4f8cc"/>'
    for i in range(24):
        a = i * 2 * math.pi / 24
        g += f'<path d="M{r*.3*math.cos(a):.1f} {r*.3*math.sin(a):.1f}L{(r-3)*math.cos(a):.1f} {(r-3)*math.sin(a):.1f}" stroke="#dcee9a" stroke-width=".9" stroke-linecap="round" opacity=".7"/>'
    for i in range(15):
        a = i * 2 * math.pi / 15 + .2
        sx, sy = r * .5 * math.cos(a), r * .5 * math.sin(a)
        g += f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="2.2" ry="1.15" transform="rotate({math.degrees(a):.0f} {sx:.1f} {sy:.1f})" fill="#56711f" opacity=".8"/>'
    g += f'<path d="M{-(r-3)*.7:.1f} {(r-3)*.7:.1f}A{r-3} {r-3} 0 0 0 {(r-3)*.75:.1f} {(r-3)*.62:.1f}" fill="none" stroke="#6c9624" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>'
    g += blob(-r * .42, -r * .52, r * .2, r * .1, -40, .4)
    return g

PEACH_F = "M-21 5C-19 -14 19 -14 21 5C13 0 -13 0 -21 5Z"
def p_peach(rng):
    sil = f'<path d="{PEACH_F}"/>'
    g = shadow(sil, 1.2, 1.8, .3)
    g += f'<path d="{PEACH_F}" fill="#fbb53d"/>'
    g += '<path d="M-17 4C-12 -1 12 -1 17 4C12 1 -12 1 -17 4Z" fill="#ffe19a"/>'
    g += '<path d="M-19 2C-17 -9 17 -9 19 2" fill="none" stroke="#f18a2c" stroke-width="3.2" stroke-linecap="round"/>'
    g += '<path d="M-20 3C-18 -11 18 -11 20 3" fill="none" stroke="#e24a35" stroke-width="2.6" stroke-linecap="round"/>'
    for x in (-9, -3, 3, 9):
        g += f'<path d="M{x} -6C{x+.6} -3 {x+.6} -1 {x} 0.5" fill="none" stroke="#f7a93a" stroke-width=".8" opacity=".7"/>'
    g += f'<path d="{PEACH_F}" fill="none" {ST()}/>'
    g += blob(-9, -4.6, 4.2, 1.4, -12, .5)
    return g

MANGO_F = "M-30 4C-28 -9 28 -9 30 4C18 -1 -18 -1 -30 4Z"
def p_mango(rng):
    sil = f'<path d="{MANGO_F}"/>'
    g = shadow(sil, 1.2, 1.8, .28)
    g += f'<path d="{MANGO_F}" fill="#ffb416"/>'
    g += '<path d="M-26 3C-14 -2 14 -2 26 3C14 0 -14 0 -26 3Z" fill="#ffe27a"/>'
    g += '<path d="M-28 1C-24 -7 24 -7 28 1" fill="none" stroke="#f08a0d" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>'
    g += f'<path d="{MANGO_F}" fill="none" {ST()}/>'
    g += blob(-14, -4.4, 6, 1.5, -6, .5)
    return g

def p_grape(rng):
    r = 10.6
    sil = f'<circle r="{r}"/>'
    g = shadow(sil, 1.2, 1.7, .3)
    g += f'<circle r="{r}" fill="#9cbf4c" {ST()}/>'
    g += f'<circle r="{r-1.6}" fill="#bedb6c"/><circle r="{r*.66:.1f}" fill="#d9ec90"/>'
    g += f'<ellipse rx="{r*.3:.1f}" ry="{r*.42:.1f}" fill="#f3f8c4"/>'
    g += f'<path d="M0 {-r*.35:.1f}V{r*.35:.1f}" stroke="#bcd36d" stroke-width=".9" stroke-linecap="round"/>'
    g += blob(-r * .42, -r * .5, r * .26, r * .13, -35, .6)
    return g

# kind: (sx, sy, row-offset-x, nx, ny, jit, rotjit, piece, base, rotate_field)
SPEC = {
    "strawberry": (29, 20, 14.5, 4, 4, 1.2, 9, p_straw, "#8e1a2e", 0),
    "blueberry":  (15.5, 13.4, 7.75, 6, 6, .7, 0, p_blue, "#222b5c", 0),
    "raspberry":  (22.5, 19.5, 11.25, 5, 6, .8, 25, p_rasp, "#6b0c22", 0),
    "kiwi":       (25, 21.6, 12.5, 4, 6, 1, 90, p_kiwi, "#6a972a", 0),
    "blackberry": (19.5, 17, 9.75, 5, 6, .7, 25, p_black, "#120822", 0),
    "mango":      (40, 8.6, 20, 3, 10, 1, 3, p_mango, "#e58a0c", -24),
    "peach":      (30, 10.5, 15, 4, 8, 1, 9, p_peach, "#dc7a1c", 0),
    "grape":      (19, 16.4, 9.5, 5, 6, .6, 90, p_grape, "#6f9432", 0),
}
KS = {'strawberry':1.4,'blueberry':1.55,'raspberry':1.6,'kiwi':1.25,'blackberry':1.75,'mango':2.3,'peach':1.7,'grape':1.45}
KINDS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach", "grape"]
NICE = {"strawberry": "strawberry", "blueberry": "blueberry", "raspberry": "raspberry", "kiwi": "kiwi",
        "blackberry": "blackberry", "mango": "mango", "peach": "peach", "grape": "green grape"}

def field(kind, W, H):
    sx, sy, off, nx, ny, jit, rj, piece, base, rot = SPEC[kind]
    K = KS[kind]; sx, sy, off, jit = sx*K, sy*K, off*K, jit*K
    cx, cy = W / 2, H / 2
    half = math.hypot(W, H) / 2 + 26 if rot else 0
    if rot:
        x0, x1, y0, y1 = cx - half, cx + half, cy - half, cy + half
    else:
        x0, x1, y0, y1 = -26, W + 26, -26, H + 26
    j0, j1 = int(math.floor(y0 / sy)), int(math.ceil(y1 / sy))
    i0, i1 = int(math.floor((x0 - off) / sx)), int(math.ceil(x1 / sx))
    items = []
    for j in range(j0, j1 + 1):
        for i in range(i0, i1 + 1):
            items.append((j * sy, i * sx + (off if j % 2 else 0), i, j))
    items.sort()
    kseed = KINDS.index(kind) * 7919
    out = ""
    for y, x, i, j in items:
        rng = random.Random(kseed + (i % nx) * 131 + (j % ny) * 17)
        px, py = x + rng.uniform(-jit, jit), y + rng.uniform(-jit, jit)
        a = rng.uniform(-rj, rj)
        k = rng.uniform(.95, 1.06) * K
        out += f'<g transform="translate({px:.1f} {py:.1f}) rotate({a:.1f}) scale({k:.2f})">{piece(rng)}</g>'
    if rot: out = f'<g transform="rotate({rot} {cx} {cy})">{out}</g>'
    return f'<rect width="{W}" height="{H}" fill="{base}"/>' + out

_id = [0]
def clipped(kind, ww, hh, rx=7):
    _id[0] += 1
    cid = f"c3_{_id[0]}"
    return (f'<clipPath id="{cid}"><rect width="{ww}" height="{hh}" rx="{rx}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{field(kind, ww, hh)}</g>')

def cutline(w, h, rx=7):
    return (f'<rect width="{w}" height="{h}" rx="{rx}" fill="none" stroke="{O}" stroke-width="2.4"/>'
            f'<rect x="1.5" y="1.5" width="{w-3}" height="{h-3}" rx="{rx-1.5}" fill="none" stroke="#fff5d8" stroke-width=".9" opacity=".55"/>')

def slice_local(kind, ww, hh, shadow_on=True, rx=7):
    s = ""
    if shadow_on: s += f'<rect x="1.5" y="2.5" width="{ww}" height="{hh}" rx="{rx}" fill="#5a3420" opacity=".24"/>'
    return s + clipped(kind, ww, hh, rx) + cutline(ww, hh, rx)

# ---------------------------------------------------------------- tart board
def custard():
    g = []
    for x, y, rx, ry, c, o in ((100, 90, 80, 34, "#fff3c6", .5), (250, 215, 90, 40, "#fff3c6", .45), (120, 290, 70, 28, "#fff3c6", .4),
                               (270, 70, 60, 22, "#fff3c6", .4), (60, 200, 40, 70, "#f4d88e", .3), (300, 300, 50, 36, "#f4d88e", .3),
                               (180, 160, 70, 50, "#f6df9a", .28)):
        g.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}"/>')
    g.append('<ellipse cx="110" cy="62" rx="56" ry="13" fill="#fff" opacity=".2"/><ellipse cx="236" cy="252" rx="44" ry="10" fill="#fff" opacity=".16"/>')
    g.append('<rect x="20" y="20" width="312" height="316" rx="6" fill="none" stroke="#e3b95c" stroke-width="3" opacity=".4"/>')
    return g

def grid_dash(n, gx, gy, p, wd=2.2, dash="7 6"):
    lo_x, hi_x, lo_y, hi_y = gx, gx + n * p, gy, gy + n * p
    s = ""
    for k in range(1, n):
        cxp, cyp = gx + k * p, gy + k * p
        s += (f'<path d="M{cxp} {lo_y+3}V{hi_y-3}M{lo_x+3} {cyp}H{hi_x-3}" stroke="#d4405f" stroke-width="{wd}" '
              f'stroke-dasharray="{dash}" stroke-linecap="round" opacity=".6" fill="none"/>')
    return s

def plaque(cx, cy, n, k=1.0): return T.plaque(cx, cy, n, k)

def board(state, rects, n=5, gx=17, gy=17, p=64, inset=3.5, pk=.8, slice_rx=7):
    b = T.tart_base() + custard()
    b.append(grid_dash(n, gx, gy, p, 2.2 if p > 50 else 1.6, "7 6" if p > 50 else "5 5"))
    for i, (r0, c0, h, w, n_, nn, mid, kind) in enumerate(rects):
        if state == "solved" or (state == "mid" and mid):
            ww, hh = w * p - 2 * inset, h * p - 2 * inset
            b.append(f'<g transform="translate({gx + c0*p + inset} {gy + r0*p + inset})">{slice_local(kind, ww, hh, True, slice_rx)}</g>')
    for i, (r0, c0, h, w, n_, (nr, nc), mid, kind) in enumerate(rects):
        b.append(plaque(gx + nc * p + p / 2, gy + nr * p + p / 2, n_, pk))
    return '<svg viewBox="0 0 352 356" width="352" height="356" xmlns="http://www.w3.org/2000/svg">' + "".join(b) + "</svg>"

R5 = [r + (KINDS[i],) for i, r in enumerate(RECTS)]

# 9x9 solved layout
def partition(seed=5, N=9):
    rng = random.Random(seed)
    out = []
    def split(r, c, h, w):
        if h * w <= rng.choice((4, 6, 8)) or h * w < 4:
            out.append((r, c, h, w)); return
        opts = []
        if h >= w:
            for k in range(1, h):
                if k * w >= 2 and (h - k) * w >= 2: opts.append(("h", k))
        else:
            for k in range(1, w):
                if k * h >= 2 and (w - k) * h >= 2: opts.append(("w", k))
        if not opts: out.append((r, c, h, w)); return
        d, k = rng.choice(opts)
        if d == "h": split(r, c, k, w); split(r + k, c, h - k, w)
        else: split(r, c, h, k); split(r, c + k, h, w - k)
    split(0, 0, N, N)
    return out
def rects9():
    parts = partition(11)
    cells = {}
    for idx, (r, c, h, w) in enumerate(parts):
        for rr in range(r, r + h):
            for cc in range(c, c + w): cells[(rr, cc)] = idx
    assigned, use = {}, {k: 0 for k in KINDS}
    for idx, (r, c, h, w) in enumerate(parts):
        bad = set()
        for rr in range(r - 1, r + h + 1):
            for cc in range(c - 1, c + w + 1):
                j = cells.get((rr, cc))
                if j is not None and j != idx and j in assigned: bad.add(assigned[j])
        choices = [k for k in KINDS if k not in bad] or KINDS
        m = min(use[k] for k in choices)
        k = random.Random(idx).choice([k for k in choices if use[k] == m])
        assigned[idx] = k; use[k] += 1
    rng = random.Random(3)
    res = []
    for idx, (r, c, h, w) in enumerate(parts):
        nr, nc = r + rng.randrange(h), c + rng.randrange(w)
        res.append((r, c, h, w, h * w, (nr, nc), True, assigned[idx]))
    return res

# ---------------------------------------------------------------- html pages
ORN = T.ORN
def build(state):
    h = page(TITLE, ORN, "#a8324a", T.scene(), board(state, R5), "<b>Drag</b> to cut a slice. <b>Tap</b> to put it back.", T.CSS, state == "solved")
    if state == "start": h = h.replace('<b class="hs-v">3</b>', '<b class="hs-v">0</b>').replace("1:12", "0:02")
    return h

def build9():
    h = page(TITLE, ORN, "#a8324a", T.scene(), board("solved", rects9(), 9, 24, 27, 34, 2.2, .5, 5), "<b>Drag</b> to cut a slice. <b>Tap</b> to put it back.", T.CSS, True)
    return h

# plates
def plates_frame():
    H = 392
    s = f'<rect width="390" height="{H}" fill="#e5cfcb"/>'
    for d in ("M-10 60C60 40 90 100 160 80S260 40 400 70", "M-10 200C40 180 120 230 200 210S330 180 400 220"):
        s += f'<path d="{d}" fill="none" stroke="#d5b8b4" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    s += f'<rect x="14" y="10" width="362" height="{H-20}" rx="16" fill="#fff8ea" {S(2.2)}/><rect x="20" y="16" width="350" height="{H-32}" rx="11" fill="none" stroke="{cake.GOLD}" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>'
    R = 57
    pos = {0: (72, 78), 1: (195, 78), 2: (318, 78), 3: (72, 198), 4: (195, 198), 5: (318, 198)}
    for i, (cx, cy) in pos.items():
        r0, c0, h, w, n, nn, mid, kind = R5[i]
        s += T.plate(cx, cy, R, R)
        k = 2 * (R - 14.5) / math.hypot(w * 64, h * 64)
        ww, hh = w * 64 - 7, h * 64 - 7
        s += f'<g transform="translate({cx} {cy}) scale({k:.3f}) translate({-ww/2} {-hh/2})">{slice_local(kind, ww, hh)}</g>'
    cx, cy = 172, 322
    s += T.plate(cx, cy, 132, 44)
    k = 2 * 104 / (5 * 64)
    s += f'<g transform="translate({cx} {cy}) scale({k:.3f}) translate({-(5*64-7)/2} {-(64-7)/2})">{slice_local("peach", 5*64-7, 64-7)}</g>'
    s += T.fork(350, 298, 12)
    return s, H

def plates_html():
    body, H = plates_frame()
    sc_ = f'<svg id="scene" width="390" height="{H}" viewBox="0 0 390 {H}" xmlns="http://www.w3.org/2000/svg" style="display:block">{body}</svg>'
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#999}}</style></head><body>{sc_}</body></html>', H

# ---------------------------------------------------------------- swatch sheet
def sheet_html():
    cells = ""
    for kind in KINDS:
        sw = f'<svg width="308" height="308" viewBox="-4 -4 308 308"><g>{slice_local(kind, 300, 300, True, 14)}</g></svg>'
        a = f'<svg width="127" height="63" viewBox="-3 -3 127 63">{slice_local(kind, 121, 57)}</svg>'
        b = f'<svg width="63" height="255" viewBox="-3 -3 63 255">{slice_local(kind, 57, 249)}</svg>'
        cells += (f'<div class="c"><div class="n">{NICE[kind]}</div><div class="r">{sw}<div class="s">{b}<div>{a}</div></div></div></div>')
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#d9d2c7;font-family:Arial,sans-serif}'
            '.w{display:flex;flex-wrap:wrap;gap:22px 30px;padding:24px;width:1612px}.c{width:500px}.n{font-weight:bold;font-size:26px;color:#5a3420;margin:0 0 6px 4px}'
            '.r{display:flex;gap:18px;align-items:flex-start}.s{display:flex;flex-direction:column;gap:10px}'
            f'</style></head><body><div class="w">{cells}</div></body></html>')

# ---------------------------------------------------------------- round tart
def round_tart():
    Wd = 800
    cx = cy = 400
    s = f'<rect width="{Wd}" height="{Wd}" fill="#e5cfcb"/>'
    for d in ("M-10 120C100 90 180 180 300 150S600 80 820 140", "M-10 700C100 660 260 740 400 700S700 650 820 720"):
        s += f'<path d="{d}" fill="none" stroke="#d5b8b4" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
    s += T.plate(cx, cy, 385, 385)
    s += f'<circle cx="{cx+4}" cy="{cy+6}" r="290" fill="#5a3420" opacity=".22"/>'
    # fluted crust
    n = 48
    for k in range(n):
        a = k * 2 * math.pi / n
        s += f'<circle cx="{cx+276*math.cos(a):.1f}" cy="{cy+276*math.sin(a):.1f}" r="17" fill="#c07a2c"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="276" fill="#dc9c48"/>'
    for k in range(n):
        a = k * 2 * math.pi / n
        ux, uy = math.cos(a), math.sin(a)
        s += f'<circle cx="{cx+(276-3)*ux:.1f}" cy="{cy+(276-3)*uy:.1f}" r="14" fill="#ebb35a"/><circle cx="{cx+(276-8)*ux-2:.1f}" cy="{cy+(276-8)*uy-2.5:.1f}" r="7" fill="#f7d68e" opacity=".9"/>'
        s += f'<circle cx="{cx+276*ux:.1f}" cy="{cy+276*uy:.1f}" r="17" fill="none" {S(2)}/>'
        a2 = a + math.pi / n
        s += f'<path d="M{cx+(276-3)*math.cos(a2):.1f} {cy+(276-3)*math.sin(a2):.1f}L{cx+(276-16)*math.cos(a2):.1f} {cy+(276-16)*math.sin(a2):.1f}" stroke="#a9651f" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="262" fill="#e7ad57" stroke="#a9651f" stroke-width="3"/><circle cx="{cx}" cy="{cy}" r="257" fill="none" stroke="#f4cc82" stroke-width="3" opacity=".8"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="248" fill="#c98a36" stroke="{O}" stroke-width="2.4"/><circle cx="{cx}" cy="{cy}" r="244" fill="#ecc878"/><circle cx="{cx}" cy="{cy}" r="240" fill="#faeab4"/>'
    s += f'<ellipse cx="{cx-70}" cy="{cy-120}" rx="90" ry="30" fill="#fff6d2" opacity=".5"/><ellipse cx="{cx+90}" cy="{cy+140}" rx="100" ry="34" fill="#f4d88e" opacity=".35"/>'
    # wedges
    R = 234
    N = len(KINDS)
    for i, kind in enumerate(KINDS):
        a0 = -math.pi / 2 + i * 2 * math.pi / N
        a1 = a0 + 2 * math.pi / N
        am = (a0 + a1) / 2
        ox, oy = 3.2 * math.cos(am), 3.2 * math.sin(am)
        path = (f"M{cx+ox:.1f} {cy+oy:.1f}L{cx+ox+R*math.cos(a0):.1f} {cy+oy+R*math.sin(a0):.1f}"
                f"A{R} {R} 0 0 1 {cx+ox+R*math.cos(a1):.1f} {cy+oy+R*math.sin(a1):.1f}Z")
        cid = f"w{i}"
        s += f'<path d="{path}" fill="#5a3420" opacity=".25" transform="translate(2 3)"/>'
        s += f'<clipPath id="{cid}"><path d="{path}"/></clipPath>'
        s += f'<g clip-path="url(#{cid})"><g transform="translate({cx-260} {cy-260})">{field(kind, 520, 520)}</g></g>'
        s += f'<path d="{path}" fill="none" stroke="{O}" stroke-width="2.6" stroke-linejoin="round"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="22" fill="#faeab4" {S(2.4)}/><circle cx="{cx}" cy="{cy}" r="15" fill="#fff2c4"/>{T.hl(cx-6, cy-7, 6, 3, -30, .6)}'
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#999}}</style></head><body><svg width="{Wd}" height="{Wd}" viewBox="0 0 {Wd} {Wd}" xmlns="http://www.w3.org/2000/svg" style="display:block">{s}</svg></body></html>'

if __name__ == "__main__":
    for st in ("start", "mid", "solved"):
        open(f"t3_{st}.html", "w", encoding="utf-8").write(build(st))
    open("t3_nine.html", "w", encoding="utf-8").write(build9())
    open("t3_plates.html", "w", encoding="utf-8").write(plates_html()[0])
    open("t3_H.txt", "w").write(str(plates_html()[1]))
    open("t3_sheet.html", "w", encoding="utf-8").write(sheet_html())
    open("t3_round.html", "w", encoding="utf-8").write(round_tart())
    print("ok")
