import math, random, re
from common import *
import cake
from cake import S, cellxy, pearl, mint, blueberry, raspberry, stand, macs, tartlet, eclair, petit, teacup, GOLD

INK = "#4b2a1a"
# ---------------- fruit (all top-down) ----------------
def strawberry(x, y, s=1.0, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})">'
    g += f'<path d="M0 -12C-8 -14 -14 -9 -13 -3C-12 5 -5 12 0 15C5 12 12 5 13 -3C14 -9 8 -14 0 -12Z" fill="#d6344a" {S(1.5)}/>'
    g += f'<path d="M0 -8C-5 -9 -9 -6 -8.5 -2C-8 3 -3 8 0 10C3 8 8 3 8.5 -2C9 -6 5 -9 0 -8Z" fill="#f48a98"/>'
    g += '<path d="M0 -4C-2.5 -6 -5 -4 -4 -1C-3 2 0 4 0 4C0 4 3 2 4 -1C5 -4 2.5 -6 0 -4Z" fill="#fde6e2"/>'
    for a in range(-60, 61, 30):
        g += f'<path d="M{5*math.sin(math.radians(a)):.1f} {3-4*math.cos(math.radians(a)):.1f}L{9*math.sin(math.radians(a)):.1f} {3-8*math.cos(math.radians(a)) :.1f}" stroke="#e8606f" stroke-width="1" stroke-linecap="round"/>'
    g += f'<path d="M-5 -12L-1 -9.5L0 -14L1 -9.5L5 -12L2 -7.5L-2 -7.5Z" fill="#6ea347" {S(1)}/>'
    return g + '</g>'

def kiwi(x, y, r=14):
    g = f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8f6a3a" {S(1.5)}/><circle cx="{x}" cy="{y}" r="{r-1.7:.1f}" fill="#9fcb45"/>'
    g += f'<circle cx="{x}" cy="{y}" r="{r*.42:.1f}" fill="#eaf3b4"/>'
    for i in range(16):
        a = i * math.pi / 8
        g += f'<path d="M{x+r*.46*math.cos(a):.1f} {y+r*.46*math.sin(a):.1f}L{x+(r-2.8)*math.cos(a):.1f} {y+(r-2.8)*math.sin(a):.1f}" stroke="#7fae35" stroke-width=".9"/>'
    for i in range(12):
        a = i * math.pi / 6 + .26
        g += f'<ellipse cx="{x+r*.56*math.cos(a):.1f}" cy="{y+r*.56*math.sin(a):.1f}" rx="1.3" ry=".8" transform="rotate({math.degrees(a):.0f} {x+r*.56*math.cos(a):.1f} {y+r*.56*math.sin(a):.1f})" fill="#2c2a1f"/>'
    return g

def bramble(x, y, r, base, dr, st):
    g = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{base}" {S(1.4)}/>'
    for dx, dy in ((0, 0), (-3.6, -2.7), (3.6, -2.7), (-3.6, 2.7), (3.6, 2.7), (0, -5.4), (0, 5.4), (-6, 0), (6, 0)):
        if dx * dx + dy * dy <= (r * 1.05) ** 2 * (7.5 / r) ** 2 * (r / 7.5) ** 2 + 0:
            pass
        g += f'<circle cx="{x+dx*r/8.4:.1f}" cy="{y+dy*r/8.4:.1f}" r="{r*.27:.1f}" fill="{dr}" stroke="{st}" stroke-width=".8"/>'
    return g

def blackberry(x, y, r=11): return bramble(x, y, r, "#34254a", "#5c4583", "#1f1530")
def rasp(x, y, r=11): return bramble(x, y, r, "#c8384f", "#e2607a", "#8e2439")

def blue(x, y, r=7):
    g = f'<circle cx="{x}" cy="{y}" r="{r}" fill="#4d62a0" {S(1.3)}/><circle cx="{x}" cy="{y}" r="{r*.55:.1f}" fill="#6a82c4"/>'
    g += f'<circle cx="{x}" cy="{y}" r="{r*.3:.1f}" fill="#2b3a68"/>'
    for i in range(5):
        a = i * 72 * math.pi / 180 - 1.57
        g += f'<path d="M{x:.1f} {y:.1f}l{r*.5*math.cos(a):.1f} {r*.5*math.sin(a):.1f}" stroke="#2b3a68" stroke-width=".9" stroke-linecap="round"/>'
    return g

def currant(x, y, r=4.6):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#d42d44" {S(1.1)}/><circle cx="{x}" cy="{y}" r="{r*.38:.1f}" fill="#8e1a2e"/>'

def fig(x, y, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})">'
    g += f'<path d="M-12 10C-15 -3 -6 -14 5 -13C14 -10 14 1 9 10C3 15 -6 14 -12 10Z" fill="#5e3358" {S(1.5)}/>'
    g += '<path d="M-9 8C-11 -2 -4 -10 4 -9.5C10 -7.5 10 1 6.5 8C2 11 -5 10.5 -9 8Z" fill="#d05872"/>'
    g += '<path d="M-5 5C-6 -1 -2 -6 3 -5.5C6 -4 6 1 4 5C1 7 -3 7 -5 5Z" fill="#f2b3a6"/>'
    for a in range(0, 360, 45):
        g += f'<circle cx="{-0.8+3.6*math.cos(math.radians(a)):.1f}" cy="{0.4+3.0*math.sin(math.radians(a)):.1f}" r=".75" fill="#fff0d0"/>'
    return g + '<path d="M5 -13L7 -16" stroke="#5e3358" stroke-width="2" stroke-linecap="round"/></g>'

def peach(x, y, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})">'
    d = "M-13 7C-14 -9 14 -9 13 7C7 2 -7 2 -13 7Z"
    g += f'<path d="{d}" fill="#f7a63e"/><path d="M-12.6 4C-12 -7 12 -7 12.6 4" fill="none" stroke="#e4603f" stroke-width="3.2"/>'
    g += '<path d="M-8 2C-4 -2 4 -2 8 2" fill="none" stroke="#fcd47c" stroke-width="2.4" stroke-linecap="round"/>'
    g += f'<path d="{d}" fill="none" {S(1.5)}/>'
    return g + '</g>'

def mintleaf(x, y, rot, k=1): return mint(x, y, rot).replace("<g ", f'<g ', 1)

# (name, glaze tint)
GLAZE = ["#f9d5c4", "#dedcf0", "#f8d8d8", "#e2eec4", "#e7d8ee", "#f3d9e2", "#fce3ae"]

def cell_fruit(style, cx, cy, k):
    s = ""
    if style == 0:  # strawberry halves, 2x2, alternate rows flipped
        for j, dy in enumerate((-15.5, 15.5)):
            for dx in (-15.5, 15.5):
                s += strawberry(cx + dx, cy + dy, .86, 0 if j == 0 else 180)
    elif style == 1:  # blueberries with a row of currants
        for dy in (-19, 0, 19):
            for dx in (-19, 0, 19):
                s += currant(cx + dx, cy + dy, 4.8) if dy == 0 else blue(cx + dx, cy + dy, 7.2)
    elif style == 2:
        for dy in (-15.5, 15.5):
            for dx in (-15.5, 15.5): s += rasp(cx + dx, cy + dy, 12)
    elif style == 3:
        for dy in (-15.5, 15.5):
            for dx in (-15.5, 15.5): s += kiwi(cx + dx, cy + dy, 13.6)
    elif style == 4:
        for dy in (-15.5, 15.5):
            for dx in (-15.5, 15.5): s += blackberry(cx + dx, cy + dy, 12)
    elif style == 5:
        for j, dy in enumerate((-15.5, 15.5)):
            for i, dx in enumerate((-15.5, 15.5)): s += fig(cx + dx, cy + dy, 0 if (i + j) % 2 == 0 else 180)
    elif style == 6:
        for j, dy in enumerate((-15.5, 15.5)):
            for i, dx in enumerate((-15.5, 15.5)): s += peach(cx + dx, cy + dy * .9, 0 if j == 0 else 180)
    return s

def plaque(cx, cy, n, k=1.0):
    return f'''<g transform="translate({r2(cx)} {r2(cy)}) scale({k})"><circle cx="1.5" cy="3" r="21" fill="#5a3420" opacity=".22"/>
<circle r="21" fill="{GOLD}" {S(2.2)}/><circle r="17.5" fill="none" stroke="#fff3cf" stroke-width="1.6" stroke-dasharray="1.2 3" stroke-linecap="round"/>
<circle r="15" fill="{INK}" {S(1.4)}/><circle r="12.6" fill="none" stroke="#7b4a30" stroke-width="1"/>
<text x="0" y="8.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#ffeec2">{n}</text></g>'''

def cutline(x, y, w, h, rx=7):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="none" stroke="#a36d3c" stroke-width="2.6"/>'
            f'<rect x="{x+1.6}" y="{y+1.6}" width="{w-3.2}" height="{h-3.2}" rx="{rx-1.5}" fill="none" stroke="#fff5d8" stroke-width="1"/>')

def slice_art(i, r0, c0, h, w, n, nr, nc, shadow=True):
    x, y = GX + c0 * P + 3.5, GY + r0 * P + 3.5
    ww, hh = w * P - 7, h * P - 7
    s = ""
    if shadow: s += f'<rect x="{x+1.5}" y="{y+2.5}" width="{ww}" height="{hh}" rx="7" fill="#5a3420" opacity=".22"/>'
    s += f'<rect x="{x}" y="{y}" width="{ww}" height="{hh}" rx="7" fill="{GLAZE[i]}"/>'
    for r in range(r0, r0 + h):
        for c in range(c0, c0 + w):
            cx, cy = cellxy(r, c)
            s += cell_fruit(i, cx, cy, 0)
    return s + cutline(x, y, ww, hh)

# ---------------- tart board ----------------
def perim_points(x, y, w, h, rad, step):
    segs = []
    for (ax, ay, bx, by) in ((x + rad, y, x + w - rad, y),):
        segs.append(("L", ax, ay, bx, by))
    pts = []
    path = []
    # sample rounded rect clockwise
    def arc(cx, cy, a0):
        for t in range(0, 91, 3):
            a = math.radians(a0 + t)
            path.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    def line(ax, ay, bx, by):
        n = int(math.hypot(bx - ax, by - ay) / 1)
        for t in range(n): path.append((ax + (bx - ax) * t / n, ay + (by - ay) * t / n))
    line(x + rad, y, x + w - rad, y); arc(x + w - rad, y + rad, -90)
    line(x + w, y + rad, x + w, y + h - rad); arc(x + w - rad, y + h - rad, 0)
    line(x + w - rad, y + h, x + rad, y + h); arc(x + rad, y + h - rad, 90)
    line(x, y + h - rad, x, y + rad); arc(x + rad, y + rad, 180)
    out, acc, last = [], 0, path[0]
    out.append(last)
    for p in path[1:]:
        acc += math.hypot(p[0] - last[0], p[1] - last[1]); last = p
        if acc >= step: out.append(p); acc = 0
    return out

def tart_base(rng):
    g = []
    g.append(f'<rect x="3" y="5" width="352" height="356" rx="24" fill="#5a3420" opacity=".2"/>')
    pts = perim_points(7, 7, 338, 342, 18, 11.5)
    for px, py in pts:
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="7.4" fill="#e9b266" {S(1.8)}/>')
    g.append(f'<rect x="6.5" y="6.5" width="339" height="343" rx="18" fill="#e9b266"/>')
    # flute ridges: short darker ticks pointing inwards between bumps
    for px, py in pts:
        dx, dy = 176 - px, 178 - py
        d = math.hypot(dx, dy)
        g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.6" fill="#f3c97c"/>')
    # crumb speckle on the crust
    for _ in range(90):
        x, y = rng.uniform(3, 349), rng.uniform(3, 353)
        edge = min(x, 352 - x, y, 356 - y)
        if edge < 10: g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r=".9" fill="#c07d34" opacity=".8"/>')
    g.append(f'<rect x="11" y="11" width="330" height="334" rx="11" fill="#d89a4c" {S(1.6)}/>')
    # custard
    g.append(f'<rect x="13.5" y="13.5" width="325" height="329" rx="9" fill="#f9dc94" {S(2)}/>')
    g.append(f'<rect x="16" y="16" width="320" height="324" rx="7" fill="#fbe6ab"/>')
    # piped delicate edge of cream pearls
    for x in range(22, 332, 9):
        for y in (15.2, 340.8): g.append(f'<circle cx="{x}" cy="{y}" r="2.1" fill="#fffaf0" stroke="{O}" stroke-width=".8"/>')
    for y in range(24, 336, 9):
        for x in (15.2, 336.8): g.append(f'<circle cx="{x}" cy="{y}" r="2.1" fill="#fffaf0" stroke="{O}" stroke-width=".8"/>')
    return g

def board(state):
    """state: 'start' | 'mid' | 'solved'"""
    rng = random.Random(7)
    b = tart_base(rng)
    for _ in range(45):
        b.append(f'<circle cx="{rng.uniform(22,330):.1f}" cy="{rng.uniform(22,334):.1f}" r=".8" fill="#b98a46" opacity=".55"/>')
    if state == "start":
        for fx, fy, ro in ((60,120,20),(270,60,70),(300,250,10),(130,300,50),(200,150,30),(40,250,80),(250,160,5)):
            b.append(cake.goldflake(fx, fy, ro, .55))
        # soft sugar dusting and lattice pin-points
        for _ in range(55):
            b.append(f'<circle cx="{rng.uniform(22,330):.1f}" cy="{rng.uniform(22,334):.1f}" r="{rng.choice([.7,.9,1.1])}" fill="#fffdf3" opacity=".9"/>')
        for r in range(6):
            for c in range(6):
                b.append(f'<circle cx="{GX+c*P}" cy="{GY+r*P}" r="2" fill="#f0cc78" stroke="#dcae55" stroke-width=".8"/>')
    for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
        if state == "solved" or (state == "mid" and mid):
            b.append(slice_art(i, r0, c0, h, w, n, nr, nc))
    if state != "solved":
        pass
    for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
        if state == "start" or state == "solved" or (state == "mid"):
            cx, cy = cellxy(nr, nc)
            b.append(plaque(cx, cy, n, .8))
    return '<svg viewBox="0 0 352 356" width="352" height="356" xmlns="http://www.w3.org/2000/svg">' + "".join(b) + "</svg>"

# ---------------- backdrop (cleaner) ----------------
def scene():
    s = cake.scene()
    s = re.sub(r'<g transform="translate\([\d.]+ [\d.]+\) scale\(\.8\)" fill="#c3dace">.*?</g>', "", s)
    s = re.sub(r'<path d="M-4 30C90 46[^>]*/>', "", s)
    s = re.sub(r'<path d="M[-\d.]+ [\d.]+H[\d.]+L[\d.]+ [\d.]+Z" fill="#(?:f8d4d6|fff0cf|d3e5c0|e6dcf2|cfe2ee)"[^>]*/>', "", s)
    # quiet gilded picture rail under the cornice instead of bunting
    s += f'<rect x="0" y="16" width="390" height="5" fill="#e7cf97" opacity="0"/>'
    # soft sparkle in the glass case (fades), not streaks
    sp = ""
    for i, (x, y) in enumerate(((60, 742), (210, 770), (330, 745), (110, 812), (290, 812))):
        sp += f'<g class="spk" style="animation-delay:{i*.8}s" transform="translate({x} {y})"><path d="M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6Z" fill="#fffdf0" stroke="#e7c86a" stroke-width=".8"/></g>'
    return s + sp

CSS = ("@keyframes steamfade{0%,100%{opacity:.15}50%{opacity:.85}}.steam{animation:steamfade 4s ease-in-out infinite}"
       "@keyframes spk{0%,100%{opacity:0}50%{opacity:1}}.spk{animation:spk 3.2s ease-in-out infinite}")
ORN = (f'<svg viewBox="0 0 40 40"><rect x="5" y="10" width="32" height="26" rx="8" fill="#5a3420" opacity=".2"/>'
       f'<rect x="3" y="7" width="33" height="27" rx="9" fill="#e9b266" {S(2.2)}/><rect x="7" y="11" width="25" height="19" rx="5" fill="#fbe6ab" {S(1.4)}/>'
       + strawberry(14, 20.5, .56) + blue(24.5, 16.5, 3.6) + blue(26, 24.5, 3.6) + '</svg>')
TITLE = "Berry Tart"

def build(state):
    h = page(TITLE, ORN, "#a8324a", scene(), board(state), "<b>Drag</b> to cut a slice. <b>Tap</b> to put it back.", CSS, state == "solved")
    if state == "start":
        h = h.replace('<b class="hs-v">3</b>', '<b class="hs-v">0</b>').replace("1:12", "0:02")
    return h

# ---------------- plates win idea ----------------
def plates_frame():
    rng = random.Random(3)
    s = '<rect width="390" height="330" fill="#e5cfcb"/>'
    for d in ("M-10 60C60 40 90 100 160 80S260 40 400 70", "M-10 200C40 180 120 230 200 210S330 180 400 220", "M30 230C50 300 20 340 60 380"):
        s += f'<path d="{d}" fill="none" stroke="#d5b8b4" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    s += f'<rect x="0" y="0" width="390" height="330" fill="none"/>'
    # a lace-edged linen runner
    s += f'<rect x="18" y="14" width="354" height="302" rx="16" fill="#fff8ea" {S(2.2)}/><rect x="24" y="20" width="342" height="290" rx="11" fill="none" stroke="{GOLD}" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>'
    pos = [(90, 80), (195, 80), (300, 80), (142, 178), (248, 178), (90, 276), (195, 276)]
    pos = [(72, 92), (195, 92), (318, 92), (72, 232), (195, 232), (318, 232)]
    R = 58
    order = [0, 1, 2, 3, 4, 5]
    for slot, i in enumerate(order):
        cx, cy = pos[slot]
        r0, c0, h, w, n, (nr, nc), mid = RECTS[i]
        s += f'<circle cx="{cx+2.5}" cy="{cy+4}" r="{R}" fill="#5a3420" opacity=".2"/>'
        s += f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#fffdf7" {S(2.2)}/><circle cx="{cx}" cy="{cy}" r="{R-3.4}" fill="none" stroke="{GOLD}" stroke-width="2"/>'
        s += f'<circle cx="{cx}" cy="{cy}" r="{R-8}" fill="none" stroke="#8fb0d6" stroke-width="1.6" stroke-dasharray="1.4 4.2" stroke-linecap="round"/>'
        s += f'<circle cx="{cx}" cy="{cy}" r="{R-13}" fill="#fffaf0" stroke="#e9dcc0" stroke-width="1"/>'
        mx, my = GX + (c0 + w / 2) * P, GY + (r0 + h / 2) * P
        k = 2 * (R - 11) / math.hypot(w * P, h * P)
        art = slice_art(i, r0, c0, h, w, n, nr, nc, shadow=False)
        s += f'<g transform="translate({cx} {cy}) scale({k:.3f}) translate({-mx} {-my})">{art}</g>'
    return s

def plates_html():
    sc = '<svg id="scene" width="390" height="330" viewBox="0 0 390 330" xmlns="http://www.w3.org/2000/svg" style="display:block">' + plates_frame() + '</svg>'
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap" rel="stylesheet"><style>html,body{{margin:0;background:#999}}</style></head><body>{sc}</body></html>'

if __name__ == "__main__":
    for st in ("start", "mid", "solved"):
        open(f"tart_{st}.html", "w", encoding="utf-8").write(build(st))
    open("tart_plates.html", "w", encoding="utf-8").write(plates_html())
