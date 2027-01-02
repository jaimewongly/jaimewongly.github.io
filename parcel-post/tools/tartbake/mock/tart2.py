import math, random, re
from common import *
import cake
from cake import S, cellxy, GOLD, stand

TITLE = "Tartlet"
itr = [0]
def uid():
    itr[0] += 1
    return f"k{itr[0]}"

def mix(a, b, t):
    a = [int(a[i:i+2], 16) for i in (1, 3, 5)]; b = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(a[i]+(b[i]-a[i])*t):02x}" for i in range(3))

def hl(x, y, rx, ry, rot=-30, op=.55):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" transform="rotate({rot} {x:.1f} {y:.1f})" fill="#fff" opacity="{op}"/>'

def leaf(x, y, rot, s=1.0, lt="#9fd17c", dk="#5f9a4e"):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})">'
    g += f'<path d="M0 6C-7 2 -6 -7 0 -11C6 -7 7 2 0 6Z" fill="{lt}" {S(1.3)}/>'
    g += f'<path d="M0 6C2 3 6 1 5 -4C4 -7 2 -9 0 -11Z" fill="{dk}" opacity=".55"/>'
    g += f'<path d="M0 5V-8M0 -1L-3 -4M0 -1L3 -4M0 -5L-2 -7M0 -5L2 -7" stroke="{dk}" stroke-width=".8" fill="none" stroke-linecap="round"/>'
    return g + '</g>'

# ---------------------------------------------------------------- FRUIT (top-down, each ~30px at s=1)
def strawberry_half(x, y, s=1.0, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})">'
    body = "M0 -10C-9 -13 -15 -8 -14 -1C-13 7 -5 13 0 16C5 13 13 7 14 -1C15 -8 9 -13 0 -10Z"
    g += f'<path d="{body}" fill="#cf2c45" {S(1.6)}/>'
    g += '<path d="M0 -7C-7 -9 -11.5 -5.5 -10.5 -1C-9.5 5 -4 10 0 12.5C4 10 9.5 5 10.5 -1C11.5 -5.5 7 -9 0 -7Z" fill="#ef6079"/>'
    g += '<path d="M0 -4C-5 -5.5 -8 -2.5 -7 1C-6 5 -2.5 8 0 9.5C2.5 8 6 5 7 1C8 -2.5 5 -5.5 0 -4Z" fill="#fb9aa8"/>'
    g += '<path d="M0 -3.5C-2.6 -4.6 -4.8 -2.6 -4 -.2C-3.2 2.5 -1 4 0 4.8C1 4 3.2 2.5 4 -.2C4.8 -2.6 2.6 -4.6 0 -3.5Z" fill="#fff0ea"/>'
    for a in range(-70, 71, 28):
        ca, sa = math.cos(math.radians(a + 90)), math.sin(math.radians(a + 90))
        g += f'<path d="M{5*ca:.1f} {1+4*sa*.9:.1f}L{10*ca:.1f} {1+10*sa:.1f}" stroke="#fbd2d4" stroke-width="1.1" stroke-linecap="round"/>'
    g += '<path d="M-11 5C-10 9 -6 12 0 15" fill="none" stroke="#a81d36" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>'
    g += f'<path d="M-2 -10L-7 -15L-2 -13.5L0 -18L2 -13.5L7 -15L2 -10Z" fill="#5f9a3f" {S(1.2)}/><path d="M0 -10L0 -16" stroke="#8cc562" stroke-width="1.1"/>'
    g += hl(-7, -3, 2.6, 1.5, -40, .6)
    return g + '</g>'

def drupe_berry(x, y, r, base, mid, lt, edge, hlc="#fff", seedcol=None):
    g = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{base}" {S(1.5)}/>'
    dr = r * .27
    pts = []
    for ring, n, d in ((2, 12, .72), (1, 6, .38)):
        for i in range(n):
            a = i * 2 * math.pi / n + (.3 if ring == 2 else 0)
            pts.append((x + r * d * math.cos(a), y + r * d * math.sin(a)))
    pts.append((x, y))
    for px, py in pts:
        g += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{dr:.1f}" fill="{mid}" stroke="{edge}" stroke-width=".8"/>'
        g += f'<circle cx="{px-dr*.3:.1f}" cy="{py-dr*.35:.1f}" r="{dr*.42:.1f}" fill="{lt}"/>'
    return g + hl(x - r * .42, y - r * .5, r * .2, r * .11, -35, .5)

def rasp(x, y, r=15): return drupe_berry(x, y, r, "#a52038", "#d8405d", "#f58aa0", "#7c1a2e")
def blackberry(x, y, r=13): return drupe_berry(x, y, r, "#2b1d44", "#54407c", "#8c78b8", "#1a1029")

def blueberry(x, y, r=10):
    g = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#4a5ca2" {S(1.5)}/>'
    g += f'<path d="M{x-r*.8:.1f} {y+r*.2:.1f}A{r*.85:.1f} {r*.85:.1f} 0 0 0 {x+r*.6:.1f} {y+r*.6:.1f}" fill="none" stroke="#33407e" stroke-width="{r*.22:.1f}" stroke-linecap="round" opacity=".7"/>'
    g += f'<ellipse cx="{x-r*.25:.1f}" cy="{y-r*.3:.1f}" rx="{r*.58:.1f}" ry="{r*.46:.1f}" transform="rotate(-25 {x-r*.25:.1f} {y-r*.3:.1f})" fill="#9cb0e2" opacity=".5"/>'
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r * (.42 if i % 2 == 0 else .2)
        pts.append(f"{x+rr*math.cos(a):.1f},{y+rr*math.sin(a):.1f}")
    g += f'<polygon points="{" ".join(pts)}" fill="#27336b" stroke="#1d2752" stroke-width=".6" stroke-linejoin="round"/>'
    g += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.1:.1f}" fill="#0f1535"/>'
    return g + hl(x - r * .5, y - r * .58, r * .2, r * .11, -35, .7)

def currant(x, y, r=5.4):
    g = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#d82b44" {S(1.1)}/>'
    g += f'<path d="M{x+r*.3:.1f} {y-r*.75:.1f}A{r*.85:.1f} {r*.85:.1f} 0 0 1 {x+r*.8:.1f} {y+r*.3:.1f}" fill="none" stroke="#a31a30" stroke-width="{r*.35:.1f}" stroke-linecap="round" opacity=".6"/>'
    g += f'<circle cx="{x+r*.15:.1f}" cy="{y+r*.2:.1f}" r="{r*.22:.1f}" fill="#5e1020"/>'
    return g + hl(x - r * .35, y - r * .42, r * .3, r * .17, -35, .75)

def sprig(x0, y0, x1, y1, n=5, bend=8):
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - bend
    g = f'<path d="M{x0} {y0}Q{mx:.1f} {my:.1f} {x1} {y1}" fill="none" stroke="{O}" stroke-width="3.6" stroke-linecap="round"/><path d="M{x0} {y0}Q{mx:.1f} {my:.1f} {x1} {y1}" fill="none" stroke="#8aae55" stroke-width="1.7" stroke-linecap="round"/>'
    cs = ""
    for i in range(n):
        t = (i + .8) / (n + .4)
        bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1
        by = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1
        side = -1 if i % 2 == 0 else 1
        cx, cy = bx + side * 3, by + side * 6.5
        g += f'<path d="M{bx:.1f} {by:.1f}L{cx:.1f} {cy:.1f}" stroke="#7da04a" stroke-width="1.3" stroke-linecap="round"/>'
        cs += currant(cx, cy + side * 1.4, 5.4)
    g += leaf(x0 + 4, y0 - 1, -70, .9)
    return g + cs

def kiwi(x, y, r=22, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})">'
    g += f'<circle r="{r}" fill="#8a6533" {S(1.6)}/>'
    g += f'<circle r="{r-2}" fill="#a2cb44"/>'
    g += f'<path d="M{-(r-3)*.75:.1f} {(r-3)*.7:.1f}A{r-3} {r-3} 0 0 0 {(r-3)*.8:.1f} {(r-3)*.6:.1f}" fill="none" stroke="#86b235" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
    g += f'<circle r="{r*.66:.1f}" fill="#c4e070"/><circle r="{r*.3:.1f}" fill="#f7fbd6"/>'
    for i in range(22):
        a = i * 2 * math.pi / 22
        g += f'<path d="M{r*.32*math.cos(a):.1f} {r*.32*math.sin(a):.1f}L{(r-3.5)*math.cos(a):.1f} {(r-3.5)*math.sin(a):.1f}" stroke="#8fbd3a" stroke-width=".9" stroke-linecap="round" opacity=".85"/>'
    for i in range(20):
        a = i * 2 * math.pi / 20 + .15
        sx, sy = r * .5 * math.cos(a), r * .5 * math.sin(a)
        g += f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="1.9" ry=".9" transform="rotate({math.degrees(a):.0f} {sx:.1f} {sy:.1f})" fill="#23241a"/>'
    g += hl(-r * .45, -r * .55, r * .2, r * .1, -40, .5)
    return g + '</g>'

def peach(x, y, s=1.0, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})">'
    out = "M-25 10C-23 -22 23 -22 25 10"
    full = out + "C15 -2 -15 -2 -25 10Z"
    g += f'<path d="{full}" fill="#ffb845"/>'
    g += '<path d="M-24 6C-22 -18 22 -18 24 6" fill="none" stroke="#eb5a3a" stroke-width="4" stroke-linecap="round"/>'
    g += '<path d="M-21 2C-14 -12 14 -12 21 2" fill="none" stroke="#ffd47c" stroke-width="2.6" stroke-linecap="round"/>'
    g += '<path d="M-19 7C-10 0 10 0 19 7" fill="none" stroke="#ec7a36" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>'
    g += f'<path d="{full}" fill="none" {S(1.6)}/>'
    g += hl(-11, -8, 4, 1.6, -15, .55)
    return g + '</g>'

def fig(x, y, s=1.0, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})">'
    body = "M0 -15C-3 -15 -4 -12 -6 -9C-13 -4 -14 5 -9 11C-5 15 5 15 9 11C14 5 13 -4 6 -9C4 -12 3 -15 0 -15Z"
    g += f'<path d="{body}" fill="#4a2654" {S(1.6)}/>'
    g += '<path d="M0 -11.5C-2 -11.5 -3 -9.5 -4.5 -7C-10 -3 -10.5 4 -7 8.5C-4 12 4 12 7 8.5C10.5 4 10 -3 4.5 -7C3 -9.5 2 -11.5 0 -11.5Z" fill="#e9cbb8"/>'
    g += '<path d="M0 -10C-1.6 -10 -2.4 -8.4 -3.6 -6.4C-8.6 -2.6 -9 3.2 -6 7.4C-3.4 10.4 3.4 10.4 6 7.4C9 3.2 8.6 -2.6 3.6 -6.4C2.4 -8.4 1.6 -10 0 -10Z" fill="#c9425f"/>'
    g += '<path d="M0 -6C-5 -3 -6 2 -3.5 6C-1.5 8 1.5 8 3.5 6C6 2 5 -3 0 -6Z" fill="#ea7a8a"/>'
    g += '<ellipse cx="0" cy="0.5" rx="2.6" ry="3.6" fill="#fbd8cc"/>'
    rr = random.Random(5)
    for i in range(34):
        a = rr.uniform(0, 6.28); d = rr.uniform(3.2, 7.6)
        px, py = d * math.cos(a) * .85, d * math.sin(a) * 1.0 + .6
        g += f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx=".8" ry=".5" transform="rotate({math.degrees(a):.0f} {px:.1f} {py:.1f})" fill="#ffe7a8"/>'
    g += '<path d="M0 -15L0 -18.5" stroke="#4a2654" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -15L0 -18.5" stroke="#7a8f4a" stroke-width="1" stroke-linecap="round"/>'
    g += hl(-7.5, -4, 2.2, 1.3, -60, .4)
    return g + '</g>'

# ---------------------------------------------------------------- slices (drawn in a local frame 0..w*P, 0..h*P)
TINT = ["#fbdcc8", "#dfe2f3", "#f9d2d6", "#e4efc0", "#e6dbef", "#f3d8e0", "#fde2ac"]
def fruit_fill(i, W, H):
    s = ""
    if i == 0:  # strawberry halves, shingled, alternating
        xs = [12, 36, 60, 84, 108]
        for k, x in enumerate(xs + [132]):
            s += strawberry_half(x + 6, 33 + (4 if k % 2 else -3), 1.3, 0 if k % 2 == 0 else 180)
        s += leaf(64, 6, 20, 1.1) + leaf(66, 60, 200, 1.1)
    elif i == 1:  # blueberries piled, currant sprig on top
        rr = random.Random(11)
        for row, y in enumerate((16, 34, 52)):
            for k in range(9):
                x = 8 + k * 22.5 + (11 if row % 2 else 0) + rr.uniform(-1, 1)
                s += blueberry(x, y + rr.uniform(-1.5, 1.5), 11 + rr.uniform(-.5, .8))
        s += sprig(28, 34, 86, 22, 5, 8) + sprig(120, 40, 182, 30, 5, 7)
    elif i == 2:  # raspberries packed
        for row in range(5):
            for j in range(4 + (row % 2) * 0):
                x = 17 + j * 31.5 + (16 if row % 2 else 0)
                if x > W - 6: continue
                s += rasp(x, 16 + row * 24.5, 16.2)
        s += leaf(110, 104, 55, 1.2) + leaf(14, 8, -50, 1.0)
    elif i == 3:  # kiwi slices fanned, overlapping
        rr = random.Random(2)
        for row in range(7):
            cols = (24, 64, 104) if row % 2 == 0 else (44, 84, 124)
            for x in cols:
                s += kiwi(x, 20 + row * 29, 23, rr.uniform(0, 90))
    elif i == 4:  # blackberries
        for row in range(10):
            s += blackberry(17 if row % 2 == 0 else 43, 13 + row * 19.6, 15.4)
        s += leaf(32, 100, 70, 1.0) + leaf(34, 178, 100, 1.0)
    elif i == 5:  # figs
        s += leaf(64, 32, 90, 1.5) + fig(32, 33, 1.9, -14) + fig(97, 33, 1.9, 16) + leaf(63, 9, 20, .9) + leaf(64, 56, 190, .9)
    elif i == 6:  # peach wedges shingled like fish scales, all bulging up
        rr = random.Random(9)
        for row, y in enumerate((22, 44)):
            for k in range(9):
                x = (4 if row % 2 == 0 else 24) + k * 40
                s += peach(x, y + 12, 1.32, rr.uniform(-6, 6))
        s += leaf(150, 20, 70, .9)
    return s

def cutline(x, y, w, h, rx=7):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="none" stroke="#a36d3c" stroke-width="2.6"/>'
            f'<rect x="{x+1.6}" y="{y+1.6}" width="{w-3.2}" height="{h-3.2}" rx="{rx-1.5}" fill="none" stroke="#fff5d8" stroke-width="1"/>')

def slice_local(i, h, w, shadow=True):
    """in slice-local coords: origin at the inset top-left of the slice"""
    ww, hh = w * P - 7, h * P - 7
    cid = uid()
    s = ""
    if shadow: s += f'<rect x="1.5" y="2.5" width="{ww}" height="{hh}" rx="7" fill="#5a3420" opacity=".22"/>'
    s += f'<clipPath id="{cid}"><rect width="{ww}" height="{hh}" rx="7"/></clipPath>'
    s += f'<rect width="{ww}" height="{hh}" rx="7" fill="{TINT[i]}"/>'
    s += f'<g clip-path="url(#{cid})"><g transform="translate(-3.5 -3.5)">{fruit_fill(i, w * P, h * P)}</g></g>'
    return s + cutline(0, 0, ww, hh)

def slice_art(i, r0, c0, h, w):
    return f'<g transform="translate({GX + c0 * P + 3.5} {GY + r0 * P + 3.5})">{slice_local(i, h, w)}</g>'

def plaque(cx, cy, n, k=1.0):
    return f'''<g transform="translate({r2(cx)} {r2(cy)}) scale({k})"><circle cx="1.5" cy="3" r="21" fill="#5a3420" opacity=".24"/>
<circle r="21" fill="{GOLD}" {S(2.2)}/><path d="M-15 -10A18 18 0 0 1 10 -15" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round" opacity=".8"/>
<circle r="15" fill="#4b2a1a" {S(1.4)}/>
<text x="0" y="8.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#ffeec2">{n}</text></g>'''

# ---------------------------------------------------------------- tart board
def perim_points(x, y, w, h, rad, step):
    path = []
    def arc(cx, cy, a0):
        for t in range(0, 91, 3):
            a = math.radians(a0 + t); path.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    def line(ax, ay, bx, by):
        n = int(math.hypot(bx - ax, by - ay))
        for t in range(n): path.append((ax + (bx - ax) * t / n, ay + (by - ay) * t / n))
    line(x + rad, y, x + w - rad, y); arc(x + w - rad, y + rad, -90)
    line(x + w, y + rad, x + w, y + h - rad); arc(x + w - rad, y + h - rad, 0)
    line(x + w - rad, y + h, x + rad, y + h); arc(x + rad, y + h - rad, 90)
    line(x, y + h - rad, x, y + rad); arc(x + rad, y + rad, 180)
    out, acc, last = [path[0]], 0, path[0]
    for p in path[1:]:
        acc += math.hypot(p[0] - last[0], p[1] - last[1]); last = p
        if acc >= step: out.append(p); acc = 0
    return out

def speck(x, y, rot, ln=2.8, col="#4e321e", op=.85):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{ln:.1f}" ry="1.15" transform="rotate({rot:.0f} {x:.1f} {y:.1f})" fill="{col}" opacity="{op}"/>'

def gridlines(kind, rng):
    s = ""
    lo, hi = GX, GX + 5 * P
    for k in range(1, 5):
        c = GX + k * P
        if kind == "a":  # vanilla-speck lines
            for axis in (0, 1):
                t = lo + 5
                while t < hi - 3:
                    j = rng.uniform(-.8, .8)
                    x, y = (c + j, t) if axis == 0 else (t, c + j)
                    base = 90 if axis == 0 else 0
                    s += speck(x, y, base + rng.uniform(-16, 16), rng.uniform(1.8, 2.6), "#5e3c24", .8)
                    t += rng.uniform(4.6, 6.2)
        elif kind == "b":  # raspberry dashes
            s += f'<path d="M{c} {lo+3}V{hi-3}M{lo+3} {c}H{hi-3}" stroke="#d4405f" stroke-width="2.2" stroke-dasharray="7 6" stroke-linecap="round" opacity=".62" fill="none"/>'
        else:  # soft dots
            s += f'<path d="M{c} {lo+3}V{hi-3}M{lo+3} {c}H{hi-3}" stroke="#c4803c" stroke-width="3.6" stroke-dasharray="0.1 7" stroke-linecap="round" opacity=".85" fill="none"/>'
    return s

def tart_base():
    g = []
    g.append('<rect x="3" y="5" width="352" height="356" rx="24" fill="#5a3420" opacity=".22"/>')
    pts = perim_points(7, 7, 338, 342, 18, 11.5)
    cx0, cy0 = 176, 178
    for px, py in pts:   # fluted edge: dark baked bump, lighter body pulled inward, crease between bumps
        dx, dy = px - cx0, py - cy0; d = math.hypot(dx, dy) or 1
        ux, uy = dx / d, dy / d
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="7.6" fill="#c07a2c"/>')
    g.append('<rect x="6.5" y="6.5" width="339" height="343" rx="18" fill="#dc9c48"/>')
    for px, py in pts:
        dx, dy = px - cx0, py - cy0; d = math.hypot(dx, dy) or 1
        ux, uy = dx / d, dy / d
        g.append(f'<circle cx="{px-ux*1.3:.1f}" cy="{py-uy*1.3:.1f}" r="6.1" fill="#ebb35a"/>')
        g.append(f'<circle cx="{px-ux*2.3-1:.1f}" cy="{py-uy*2.3-1.2:.1f}" r="3" fill="#f7d68e" opacity=".9"/>')
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="7.6" fill="none" {S(1.7)}/>')
    # crease ticks between bumps
    for a, b in zip(pts, pts[1:] + pts[:1]):
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dy = mx - cx0, my - cy0; d = math.hypot(dx, dy) or 1
        g.append(f'<path d="M{mx-dx/d*2:.1f} {my-dy/d*2:.1f}L{mx-dx/d*7:.1f} {my-dy/d*7:.1f}" stroke="#a9651f" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>')
    g.append('<rect x="10.5" y="10.5" width="331" height="335" rx="12" fill="#e7ad57" stroke="#a9651f" stroke-width="2"/>')
    g.append('<rect x="12" y="12" width="328" height="332" rx="11" fill="none" stroke="#f4cc82" stroke-width="2" opacity=".8"/>')
    # baked inner shoulder then custard
    g.append('<rect x="13.5" y="13.5" width="325" height="329" rx="9" fill="#c98a36" stroke="#7a4e32" stroke-width="1.8"/>')
    g.append('<rect x="15" y="15" width="322" height="326" rx="8" fill="#ecc878"/>')
    g.append('<rect x="17" y="17" width="318" height="322" rx="7" fill="#f7dd98"/>')
    g.append('<rect x="20" y="20" width="312" height="316" rx="6" fill="#faeab4"/>')
    return g

def board(state, grid="b"):
    rng = random.Random(7)
    b = tart_base()
    # soft creamy pools, no crumbs
    for x, y, rx, ry in ((90, 90, 60, 26), (250, 220, 70, 30), (120, 290, 55, 22), (270, 60, 40, 16)):
        b.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#fff6d2" opacity=".5"/>')
    b.append('<rect x="20" y="20" width="312" height="316" rx="6" fill="none" stroke="#e3b95c" stroke-width="3" opacity=".45"/>')
    b.append(gridlines(grid, random.Random(3)))
    # vanilla bean specks across the custard (a few, lighter on top of grid treatment)
    n = 24 if grid == "a" else 80
    sr = random.Random(21)
    for _ in range(n):
        x, y = sr.uniform(24, 328), sr.uniform(24, 332)
        # keep specks off the grid lines for b/c
        if grid != "a" and (min((x - GX) % P, P - (x - GX) % P) < 7 or min((y - GY) % P, P - (y - GY) % P) < 7): continue
        if grid == "a" and (min((x - GX) % P, P - (x - GX) % P) < 5 or min((y - GY) % P, P - (y - GY) % P) < 5): continue
        b.append(speck(x, y, sr.uniform(0, 180), sr.uniform(3.4, 4.6), "#4a2e1b", .9))
    for i, (r0, c0, h, w, n_, (nr, nc), mid) in enumerate(RECTS):
        if state == "solved" or (state == "mid" and mid):
            b.append(slice_art(i, r0, c0, h, w))
    for i, (r0, c0, h, w, n_, (nr, nc), mid) in enumerate(RECTS):
        cx, cy = cellxy(nr, nc)
        b.append(plaque(cx, cy, n_, .8))
    return '<svg viewBox="0 0 352 356" width="352" height="356" xmlns="http://www.w3.org/2000/svg">' + "".join(b) + "</svg>"

# ---------------------------------------------------------------- backdrop
def mac2(x, y, rad, col):
    dk = mix(col, "#7a4e32", .22); lt = mix(col, "#ffffff", .45)
    s = f'<g transform="translate({x:.1f} {y:.1f})">'
    s += f'<path d="M{-rad} -{rad*.25}C{-rad} {rad*.45} {rad} {rad*.45} {rad} -{rad*.25}Z" fill="{dk}" {S(1.4)}/>'
    s += f'<rect x="{-rad+1}" y="-{rad*.5}" width="{2*rad-2}" height="{rad*.4}" rx="{rad*.2}" fill="#fff6e2" {S(1.1)}/>'
    s += f'<path d="M{-rad} -{rad*.55}C{-rad} -{rad*1.45} {rad} -{rad*1.45} {rad} -{rad*.55}Z" fill="{col}" {S(1.4)}/>'
    s += f'<path d="M{-rad*.55} -{rad*.95}C{-rad*.3} -{rad*1.15} {rad*.1} -{rad*1.2} {rad*.2} -{rad*1.15}" fill="none" stroke="{lt}" stroke-width="{max(1,rad*.22):.1f}" stroke-linecap="round" opacity=".8"/>'
    return s + '</g>'

def macs2(x, y, rows, rad=8, cols=None):
    cols = cols or [m[0] for m in cake.MAC]
    s = ""; n = 0
    for ri, cnt in enumerate(rows):
        yy = y - ri * (rad * 1.3)
        for ci in range(cnt):
            xx = x + (ci - (cnt - 1) / 2) * (rad * 2.1)
            s += mac2(xx, yy, rad, cols[n % len(cols)]); n += 1
    return s

def tartlet2(x, y, col, fruit=0):
    s = f'<ellipse cx="{x+1}" cy="{y+1}" rx="13" ry="2.4" fill="#5a3420" opacity=".2"/>'
    s += f'<path d="M{x-9} {y}L{x-11} {y-9}H{x+11}L{x+9} {y}Z" fill="#dea24d" {S(1.6)}/>'
    s += f'<path d="M{x-11} {y-9}L{x-9} {y}L{x-5} {y}L{x-6} {y-9}Z" fill="#f0c47a"/><path d="M{x+6} {y-9}L{x+5} {y}L{x+9} {y}L{x+11} {y-9}Z" fill="#b97a35" opacity=".6"/>'
    s += f'<path d="M{x-4} {y-8}V{y-1}M{x+1} {y-8}V{y-1}" stroke="#a9651f" stroke-width=".9"/>'
    s += f'<path d="M{x-11} {y-9}C{x-11} {y-18} {x+11} {y-18} {x+11} {y-9}Z" fill="{col}" {S(1.6)}/>'
    if fruit == 0:
        s += f'<circle cx="{x-3.5}" cy="{y-13}" r="3" fill="#d82b44" {S(1)}/><circle cx="{x+3}" cy="{y-13}" r="3" fill="#4a5ca2" {S(1)}/><circle cx="{x}" cy="{y-15.5}" r="2.6" fill="#d82b44" {S(1)}/>'
    elif fruit == 1:
        s += f'<circle cx="{x}" cy="{y-13.5}" r="4.6" fill="#a2cb44" {S(1)}/><circle cx="{x}" cy="{y-13.5}" r="1.7" fill="#f7fbd6"/><circle cx="{x+6}" cy="{y-11}" r="2" fill="#4a5ca2" {S(.9)}/>'
    else:
        s += f'<path d="M{x-5} {y-12}C{x-5} {y-18} {x+5} {y-18} {x+5} {y-12}C{x+3} {y-10} {x-3} {y-10} {x-5} {y-12}Z" fill="#ffb845" {S(1)}/><circle cx="{x+6.5}" cy="{y-12}" r="2.1" fill="#d82b44" {S(.9)}/>'
    return s + hl(x - 6, y - 15.5, 2.6, 1.1, -20, .6)

def eclair2(x, y):
    s = f'<ellipse cx="{x+1}" cy="{y+1}" rx="20" ry="2.5" fill="#5a3420" opacity=".2"/>'
    s += f'<rect x="{x-17}" y="{y-11}" width="34" height="11" rx="5.5" fill="#d99a50" {S(1.7)}/>'
    s += f'<path d="M{x-14} {y-5}H{x+14}" stroke="#fff3d0" stroke-width="3" stroke-linecap="round"/><path d="M{x-14} {y-5}H{x+14}" stroke="{O}" stroke-width=".8" stroke-dasharray="2 2.5"/>'
    s += f'<path d="M{x-16} {y-8}C{x-13} {y-17} {x+13} {y-17} {x+16} {y-8}C{x+12} {y-9} {x+10} {y-6} {x+7} {y-9} C{x+3} {y-10} {x+1} {y-6} {x-3} {y-9}C{x-8} {y-10} {x-12} {y-6} {x-16} {y-8}Z" fill="#6a3b26" {S(1.5)}/>'
    s += f'<path d="M{x-11} {y-13}C{x-6} {y-15} {x} {y-15} {x+4} {y-14}" stroke="#a87552" stroke-width="2" fill="none" stroke-linecap="round"/>'
    return s + f'<path d="M{x+6} {y-12}h6" stroke="#f3e3c4" stroke-width="1.5" stroke-linecap="round"/>'

def petit2(x, y, col, top):
    s = f'<ellipse cx="{x+1}" cy="{y+.5}" rx="9" ry="2" fill="#5a3420" opacity=".2"/>'
    s += f'<rect x="{x-7}" y="{y-13}" width="14" height="13" rx="2" fill="#f3e3c4" {S(1.4)}/>'
    s += f'<path d="M{x+3} {y-13}H{x+5}a2 2 0 0 1 2 2V{y-2}a2 2 0 0 1 -2 2H{x+3}Z" fill="#d9c08f" opacity=".6"/><path d="M{x-7} {y-7}H{x+7}" stroke="#c9a56a" stroke-width="1"/>'
    s += f'<rect x="{x-7.7}" y="{y-14}" width="15.4" height="7" rx="2.4" fill="{col}" {S(1.4)}/>'
    s += f'<circle cx="{x}" cy="{y-17}" r="2.6" fill="{top}" {S(1)}/>' + hl(x - .8, y - 17.8, 1, .6, 0, .7)
    return s

def tart_on_stand(x, y):
    s = f'<ellipse cx="{x+2}" cy="{y}" rx="22" ry="3.2" fill="#5a3420" opacity=".2"/>'
    s += f'<ellipse cx="{x}" cy="{y-1}" rx="16" ry="3" fill="#f0d794" {S(1.6)}/>'
    s += f'<path d="M{x-2.5} {y-4}C{x-2} {y-12} {x-4} {y-15} {x-4} {y-18}H{x+4}C{x+4} {y-15} {x+2} {y-12} {x+2.5} {y-4}Z" fill="#f0d794" {S(1.6)}/>'
    s += f'<ellipse cx="{x}" cy="{y-19}" rx="28" ry="4.2" fill="#f0d794" {S(1.8)}/>'
    s += f'<path d="M{x-21} {y-21}L{x-18} {y-34}H{x+18}L{x+21} {y-21}C{x+14} {y-18} {x-14} {y-18} {x-21} {y-21}Z" fill="#dea24d" {S(1.8)}/>'
    s += f'<path d="M{x-21} {y-21}L{x-18} {y-34}H{x-11}L{x-13} {y-19}C{x-16} {y-19.4} {x-19} {y-20} {x-21} {y-21}Z" fill="#f0c47a"/>'
    for k in range(-3, 4): s += f'<path d="M{x+k*6.4} {y-33}L{x+k*6.6} {y-20.5}" stroke="#a9651f" stroke-width="1"/>'
    s += f'<path d="M{x-18} {y-34}C{x-18} {y-46} {x+18} {y-46} {x+18} {y-34}Z" fill="#fde7a3" {S(1.7)}/>'
    for fx, fy, f in ((-10, -39, "r"), (0, -42, "s"), (10, -39, "b"), (-4, -37, "k"), (6, -36.5, "r"), (-13, -35.5, "b"), (13, -35.5, "k")):
        X, Y = x + fx, y + fy
        if f == "r": s += f'<circle cx="{X}" cy="{Y}" r="4.3" fill="#d8405d" {S(1.2)}/><circle cx="{X-1}" cy="{Y-1}" r="1.2" fill="#f58aa0"/>'
        elif f == "b": s += f'<circle cx="{X}" cy="{Y}" r="3.7" fill="#4a5ca2" {S(1.2)}/><circle cx="{X}" cy="{Y}" r="1.1" fill="#27336b"/>'
        elif f == "k": s += f'<circle cx="{X}" cy="{Y}" r="4.6" fill="#a2cb44" {S(1.2)}/><circle cx="{X}" cy="{Y}" r="1.7" fill="#f7fbd6"/>'
        else: s += f'<path d="M{X-4.5} {Y-1}C{X-4.5} {Y-7} {X+4.5} {Y-7} {X+4.5} {Y-1}C{X+2} {Y+2} {X-2} {Y+2} {X-4.5} {Y-1}Z" fill="#e0334b" {S(1.2)}/>'
    s += hl(x - 11, y - 43, 4, 1.4, -15, .5) + leaf(x + 3, y - 46, 10, .55)
    return s

def teacup2(x, y):
    s = f'<ellipse cx="{x+2}" cy="{y}" rx="27" ry="5" fill="#5a3420" opacity=".2"/>'
    s += f'<path d="M{x-25} {y-8}H{x+25}L{x+19} {y-1}H{x-19}Z" fill="#fffdf7" {S(2)}/><path d="M{x+10} {y-8}H{x+25}L{x+19} {y-1}H{x+6}Z" fill="#e9dcc0" opacity=".7"/>'
    s += f'<path d="M{x-21} {y-6}H{x+21}" stroke="{GOLD}" stroke-width="1.2"/>'
    s += f'<path d="M{x-15} {y-8}C{x-15} {y-27} {x+15} {y-27} {x+15} {y-8}Z" fill="#fffdf7" {S(2.2)}/><path d="M{x+6} {y-10}C{x+11} {y-14} {x+14} {y-18} {x+14} {y-21}L{x+15} {y-8}Z" fill="#e9dcc0" opacity=".7"/>'
    s += f'<path d="M{x-15} {y-17}H{x+15}" stroke="#8fb0d6" stroke-width="2.4"/><path d="M{x-15} {y-13.5}H{x+15}" stroke="{GOLD}" stroke-width="1.2"/>'
    for k in range(-2, 3): s += f'<circle cx="{x+k*5.5}" cy="{y-21}" r="1.3" fill="#8fb0d6"/>'
    s += f'<path d="M{x+15} {y-21}c10 -3 10 9 0 9" fill="none" stroke="{O}" stroke-width="4.2"/><path d="M{x+15} {y-21}c10 -3 10 9 0 9" fill="none" stroke="#fffdf7" stroke-width="1.7"/>'
    s += f'<ellipse cx="{x}" cy="{y-25.5}" rx="12" ry="2.6" fill="#a9703f" {S(1.6)}/><ellipse cx="{x-2}" cy="{y-26}" rx="5" ry="1" fill="#c9905a"/>'
    s += f'<g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M{x-6} {y-32}c-6 -6 6 -9 0 -16c-4 -5 3 -8 2 -12"/><path d="M{x+5} {y-32}c-6 -6 6 -9 0 -16"/></g>'
    return s

def tier_stand(x, y):
    s = f'<ellipse cx="{x+2}" cy="{y+1}" rx="24" ry="3" fill="#5a3420" opacity=".2"/>'
    s += f'<rect x="{x-2.2}" y="{y-42}" width="4.4" height="42" fill="#e2bb62" {S(1.5)}/>'
    s += f'<ellipse cx="{x}" cy="{y}" rx="16" ry="3" fill="#e2bb62" {S(1.6)}/>'
    s += f'<path d="M{x-26} {y-17}H{x+26}" stroke="{O}" stroke-width="6.5" stroke-linecap="round"/><path d="M{x-26} {y-17}H{x+26}" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round"/><path d="M{x-24} {y-15.5}H{x+24}" stroke="{GOLD}" stroke-width="1" />'
    s += f'<path d="M{x-19} {y-41}H{x+19}" stroke="{O}" stroke-width="6.5" stroke-linecap="round"/><path d="M{x-19} {y-41}H{x+19}" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round"/>'
    s += tartlet2(x - 15, y - 19, "#f8d4d6", 0) + tartlet2(x, y - 19, "#fff0cf", 1) + tartlet2(x + 15, y - 19, "#e6dcf2", 2)
    s += mac2(x - 7, y - 44, 6.6, "#f3a6b6") + mac2(x + 8, y - 44, 6.6, "#b4d79a")
    s += f'<circle cx="{x}" cy="{y-47}" r="0" />'
    return s

def scene():
    rng = random.Random(4)
    s = []
    s.append('<rect width="390" height="210" fill="#b3cfc2"/><rect y="150" width="390" height="60" fill="#a7c6b8"/>')
    # cornice with dentils
    s.append(f'<rect x="-6" y="-6" width="402" height="20" fill="#f3e8d0" stroke="{O}" stroke-width="2"/><path d="M0 14H390" stroke="{GOLD}" stroke-width="3"/>')
    for x in range(4, 390, 12): s.append(f'<rect x="{x}" y="3" width="6" height="7" rx="1" fill="#e2d2ae" stroke="{O}" stroke-width=".8"/>')
    s.append(f'<rect x="92" y="98" width="206" height="90" rx="6" fill="none" stroke="#f3e8d0" stroke-width="3"/><rect x="98" y="104" width="194" height="78" rx="4" fill="none" stroke="#c9ddd2" stroke-width="2"/>')
    # arched window with valance
    s.append(f'<path d="M-10 190V118C-10 96 6 82 24 82C42 82 58 96 58 118V190Z" fill="#dff0ee" {S(2.4)}/><path d="M-10 130C10 150 40 120 58 140V190H-10Z" fill="#cfe6e2" opacity=".7"/><path d="M24 82V190M-10 128H58" stroke="{O}" stroke-width="2"/><path d="M-10 190V118C-10 96 6 82 24 82C42 82 58 96 58 118V190Z" fill="none" stroke="{GOLD}" stroke-width="3.6" opacity=".9"/>')
    s.append(f'<rect x="-12" y="186" width="74" height="6" rx="2" fill="#f3e8d0" {S(1.8)}/>')
    # oval mirror
    s.append(f'<ellipse cx="356" cy="150" rx="28" ry="38" fill="#e4f0ee" {S(2.4)}/><ellipse cx="350" cy="140" rx="12" ry="20" transform="rotate(12 350 140)" fill="#fff" opacity=".35"/><ellipse cx="356" cy="150" rx="33" ry="43" fill="none" stroke="{O}" stroke-width="7"/><ellipse cx="356" cy="150" rx="33" ry="43" fill="none" stroke="{GOLD}" stroke-width="4"/>')
    s.append(f'<path d="M356 106C350 98 344 102 348 108L356 108L364 108C368 102 362 98 356 106Z" fill="{GOLD}" {S(1.6)}/><circle cx="356" cy="108" r="2.6" fill="#f3d58a" {S(1.2)}/>')
    # marble counter
    s.append('<rect y="196" width="390" height="500" fill="#e5cfcb"/>')
    for d in ("M-10 260C60 240 90 300 160 280S260 240 400 270", "M-10 400C40 380 120 430 200 410S330 380 400 420", "M30 230C50 300 20 340 60 380", "M300 300C320 350 360 360 380 420", "M120 610C180 590 220 640 300 620S380 600 400 630", "M-10 520C50 540 110 500 170 520", "M220 200C240 240 290 250 330 300"):
        s.append(f'<path d="{d}" fill="none" stroke="#d5b8b4" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="{d}" transform="translate(5 8)" fill="none" stroke="#f3e3df" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>')
    s.append(f'<rect y="192" width="390" height="8" fill="#d9b25a" stroke="{O}" stroke-width="2"/>')
    s.append(f'<rect y="690" width="390" height="16" fill="#f3e8d0" stroke="{O}" stroke-width="2.2"/><rect y="706" width="390" height="6" fill="#d9b25a" stroke="{O}" stroke-width="2"/>')
    # case front
    s.append('<rect y="712" width="390" height="140" fill="#5f8f86"/>')
    for i in range(16):
        x = -8 + i * 26
        s.append(f'<path d="M{x} 712H{x+26}A13 13 0 0 1 {x} 712Z" fill="{["#f8d4d6","#d3e5c0","#fff0cf","#e6dcf2"][i % 4]}" {S(1.8)}/>')
    s.append(f'<rect x="10" y="722" width="370" height="130" rx="10" fill="#e3efe7" {S(2.6)}/>')
    # soft glass reflections (no streaks): pale blobs
    s.append('<ellipse cx="60" cy="735" rx="38" ry="6" fill="#fff" opacity=".35"/><ellipse cx="300" cy="736" rx="30" ry="5" fill="#fff" opacity=".3"/>')
    s.append(f'<rect x="10" y="722" width="370" height="130" rx="10" fill="none" stroke="#d9b25a" stroke-width="5"/><rect x="10" y="722" width="370" height="130" rx="10" fill="none" stroke="{O}" stroke-width="1.4"/>')
    s.append(f'<path d="M14 780H376" stroke="{O}" stroke-width="5"/><path d="M14 780H376" stroke="#d9b25a" stroke-width="2.4"/>')
    s.append(f'<path d="M132 726V850M258 726V850" stroke="{O}" stroke-width="5"/><path d="M132 726V850M258 726V850" stroke="#d9b25a" stroke-width="2.4"/>')
    # upper shelf
    s.append(stand(70, 744, 48) + macs2(70, 742, [3, 2, 1], 7.2))
    s.append(tartlet2(160, 778, "#f8d4d6", 0) + tartlet2(190, 778, "#fff0cf", 1) + tartlet2(220, 778, "#e6dcf2", 2))
    s.append(eclair2(316, 778) + eclair2(350, 778))
    # lower shelf
    s.append(tart_on_stand(62, 842) + stand(195, 818, 56) + macs2(195, 816, [4, 3, 2, 1], 7, ["#f3a6b6", "#b4d79a", "#f5de8a", "#c5aee6"]))
    s.append(eclair2(312, 842) + tartlet2(352, 842, "#d3e5c0", 1) + macs2(284, 840, [3, 2], 6.4, ["#f3a6b6", "#b4d79a", "#f5de8a"]))
    s.append(petit2(112, 842, "#f8d4d6", "#d8405d") + petit2(98, 842, "#d3e5c0", "#4a5ca2") + petit2(105, 827, "#fff0cf", "#d8405d") + petit2(26, 778, "#e6dcf2", "#a2cb44") + petit2(118, 778, "#f8d4d6", "#d8405d"))
    # little price cards
    for x, y in ((100, 778), (240, 848)):
        s.append(f'<rect x="{x}" y="{y-7}" width="14" height="8" rx="1.5" fill="#fffaf0" {S(1)}/><path d="M{x+3} {y-3.5}h8" stroke="#d8405d" stroke-width="1"/>')
    s.append(teacup2(42, 688))
    s.append(tier_stand(352, 690))
    return "".join(s)

CSS = ("@keyframes steamfade{0%,100%{opacity:.15}50%{opacity:.85}}.steam{animation:steamfade 4s ease-in-out infinite}")
ORN = (f'<svg viewBox="0 0 40 40"><rect x="5" y="10" width="32" height="26" rx="8" fill="#5a3420" opacity=".2"/>'
       f'<rect x="3" y="7" width="33" height="27" rx="9" fill="#dea24d" {S(2.2)}/><rect x="7" y="11" width="25" height="19" rx="5" fill="#fcf0c6" {S(1.4)}/>'
       + strawberry_half(14, 20.5, .56) + blueberry(24.5, 16.5, 3.8) + blueberry(26, 24.5, 3.8) + '</svg>')

def build(state, grid="b"):
    h = page(TITLE, ORN, "#a8324a", scene(), board(state, grid), "<b>Drag</b> to cut a slice. <b>Tap</b> to put it back.", CSS, state == "solved")
    if state == "start":
        h = h.replace('<b class="hs-v">3</b>', '<b class="hs-v">0</b>').replace("1:12", "0:02")
    return h

# ---------------------------------------------------------------- plates
def scallop_path(cx, cy, rx, ry, n=30, amp=.009):
    pts = []
    for k in range(240):
        t = k * 2 * math.pi / 240
        m = 1 + amp * math.cos(n * t)
        pts.append(f"{cx+rx*m*math.cos(t):.1f},{cy+ry*m*math.sin(t):.1f}")
    return "M" + "L".join(pts) + "Z"

def plate(cx, cy, rx, ry):
    s = f'<path d="{scallop_path(cx+3, cy+4.5, rx, ry)}" fill="#5a3420" opacity=".2"/>'
    s += f'<path d="{scallop_path(cx, cy, rx, ry)}" fill="#fffdf7" {S(2.2)}/>'
    s += f'<path d="{scallop_path(cx, cy, rx-3, ry-3)}" fill="none" stroke="{GOLD}" stroke-width="1.6"/>'
    per = math.pi * (rx + ry) * .78
    n = max(8, int(per / 17))
    for k in range(n):
        t = k * 2 * math.pi / n
        fx, fy = cx + (rx - 9.5) * math.cos(t), cy + (ry - 9.5) * math.sin(t)
        for j in range(5):
            a = j * 72 + math.degrees(t)
            s += f'<circle cx="{fx+2*math.cos(math.radians(a)):.1f}" cy="{fy+2*math.sin(math.radians(a)):.1f}" r="1.5" fill="#6f94c8"/>'
        s += f'<circle cx="{fx:.1f}" cy="{fy:.1f}" r="1" fill="{GOLD}"/>'
        t2 = t + math.pi / n
        lx, ly = cx + (rx - 9.5) * math.cos(t2), cy + (ry - 9.5) * math.sin(t2)
        s += f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="1.1" fill="#8fb0d6"/>'
    s += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-15}" ry="{ry-15}" fill="none" stroke="{GOLD}" stroke-width="1.4"/>'
    s += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-16.5}" ry="{ry-16.5}" fill="#efe5cf"/>'
    s += f'<ellipse cx="{cx-1.5}" cy="{cy-1.5}" rx="{rx-18.5}" ry="{ry-18.5}" fill="#fffaf0"/>'
    return s

def fork(x, y, rot):
    g = f'<g transform="translate({x} {y}) rotate({rot})"><path d="M2 3 L2 3" />'
    g += f'<g opacity=".2" transform="translate(2.5 3.5)"><rect x="-3" y="-4" width="6" height="34" rx="3" fill="#5a3420"/></g>'
    g += f'<rect x="-2.6" y="6" width="5.2" height="26" rx="2.6" fill="#dfe3ea" {S(1.5)}/><path d="M-1 10V28" stroke="#fff" stroke-width="1" opacity=".8"/>'
    g += f'<path d="M-6 -16V-4C-6 1 -3 4 0 4C3 4 6 1 6 -4V-16" fill="#dfe3ea" {S(1.5)}/>'
    g += f'<path d="M-2 -16V0M2 -16V0" stroke="{O}" stroke-width="1.3"/>'
    return g + '</g>'

def plates_frame():
    H = 392
    s = f'<rect width="390" height="{H}" fill="#e5cfcb"/>'
    for d in ("M-10 60C60 40 90 100 160 80S260 40 400 70", "M-10 200C40 180 120 230 200 210S330 180 400 220"):
        s += f'<path d="{d}" fill="none" stroke="#d5b8b4" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    s += f'<rect x="14" y="10" width="362" height="{H-20}" rx="16" fill="#fff8ea" {S(2.2)}/><rect x="20" y="16" width="350" height="{H-32}" rx="11" fill="none" stroke="{GOLD}" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>'
    R = 57
    pos = {0: (72, 78), 1: (195, 78), 2: (318, 78), 3: (72, 198), 4: (195, 198), 5: (318, 198)}
    for i, (cx, cy) in pos.items():
        r0, c0, h, w, n, (nr, nc), mid = RECTS[i]
        s += plate(cx, cy, R, R)
        k = 2 * (R - 14.5) / math.hypot(w * P, h * P)
        ww, hh = w * P - 7, h * P - 7
        s += f'<g transform="translate({cx} {cy}) scale({k:.3f}) translate({-ww/2} {-hh/2})">{slice_local(i, h, w)}</g>'
    # oblong platter for the peach strip
    cx, cy = 172, 322
    s += plate(cx, cy, 132, 44)
    k = 2 * 104 / (5 * P)
    s += f'<g transform="translate({cx} {cy}) scale({k:.3f}) translate({-(5*P-7)/2} {-(P-7)/2})">{slice_local(6, 1, 5)}</g>'
    s += fork(350, 298, 12)
    s += leaf(348, 343, 40, 1.4) + leaf(358, 338, -10, 1.2)
    # mint leaves tucked on two plates
    s += leaf(268, 60, 40, 1.3) + leaf(276, 68, 100, 1.1) + leaf(30, 176, -30, 1.2) + leaf(38, 184, 10, 1.0)
    return s, H

def plates_html():
    body, H = plates_frame()
    sc = f'<svg id="scene" width="390" height="{H}" viewBox="0 0 390 {H}" xmlns="http://www.w3.org/2000/svg" style="display:block">{body}</svg>'
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap" rel="stylesheet"><style>html,body{{margin:0;background:#999}}</style></head><body>{sc}</body></html>', H

# ---------------------------------------------------------------- zoom strip
def strip_html():
    items = [("strawberry", lambda: strawberry_half(24, 27, 1.5)), ("raspberry", lambda: rasp(26, 26, 20)),
             ("blueberry", lambda: blueberry(26, 26, 17)), ("red currants", lambda: sprig(8, 34, 52, 22, 4, 6).replace("", "")),
             ("blackberry", lambda: blackberry(26, 26, 19)), ("kiwi", lambda: kiwi(24, 26, 20, 20) + kiwi(35, 20, 15, 70) ),
             ("peach", lambda: peach(26, 30, 1.0, 0)), ("fig", lambda: fig(26, 30, 1.6)), ("mint", lambda: leaf(26, 26, 20, 2.0))]
    cells = ""
    for name, fn in items:
        cells += (f'<div class="c"><svg width="220" height="220" viewBox="0 0 55 55" style="background:{"#f7ecd2"}"><rect width="55" height="55" fill="#fbe6ab"/>{fn()}</svg><span>{name}</span></div>')
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#d9d2c7;font-family:Arial,sans-serif}'
            '.w{display:flex;gap:14px;padding:14px;width:2100px}.c{text-align:center;color:#5a3420;font-size:18px;font-weight:bold}.c svg{display:block;border-radius:10px;border:2px solid #7a4e32}</style></head><body><div class="w">' + cells + '</div></body></html>')

if __name__ == "__main__":
    for st, gr in (("start_a", "a"), ("start_b", "b"), ("start_c", "c")):
        open(f"t2_{st}.html", "w", encoding="utf-8").write(build("start", gr))
    import sys
    G = sys.argv[1] if len(sys.argv) > 1 else "b"
    open("t2_mid.html", "w", encoding="utf-8").write(build("mid", G))
    open("t2_solved.html", "w", encoding="utf-8").write(build("solved", G))
    ph, H = plates_html()
    open("t2_plates.html", "w", encoding="utf-8").write(ph)
    open("t2_strip.html", "w", encoding="utf-8").write(strip_html())
    open("t2_H.txt", "w").write(str(H))
