import random, math
from common import *

GOLD = "#e3bd6a"
FACE = ["#f29aac", "#7cc9c2", "#86b5e6", "#f3d16a", "#94cf8a", "#f4a772", "#b79be0"]
ICE = ["#f8d4d6", "#f7e3b2", "#e6dcf2", "#d3e5c0", "#e2c4a4", "#cfe2ee", "#f8d5b9"]
STYLE = ["rosette", "gold", "berry", "macaron", "curl", "violet", "petal"]
def S(w=2.2): return f'stroke="{O}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def cellxy(r, c): return GX + c * P + P / 2, GY + r * P + P / 2

# ---------- decorations (top-down, drawn at a cell centre) ----------
def rosette(x, y, r, col="#f3a6b4", dk="#d9798c"):
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}" {S(1.5)}/>'
    s += f'<circle cx="{x}" cy="{y}" r="{r*.7:.1f}" fill="none" stroke="{dk}" stroke-width="1.3"/><circle cx="{x}" cy="{y}" r="{r*.4:.1f}" fill="none" stroke="{dk}" stroke-width="1.3"/>'
    for i in range(10):
        a = i * 36 * math.pi / 180
        s += f'<path d="M{x+r*.82*math.cos(a):.1f} {y+r*.82*math.sin(a):.1f}L{x+r*.98*math.cos(a):.1f} {y+r*.98*math.sin(a):.1f}" stroke="{dk}" stroke-width="1"/>'
    return s + f'<circle cx="{x}" cy="{y}" r="1.6" fill="{dk}"/>'

def raspberry(x, y, r=7.5):
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c8384f" {S(1.4)}/>'
    for dx, dy in ((0, 0), (-3.4, -2.6), (3.4, -2.6), (-3.4, 2.6), (3.4, 2.6), (0, -5), (0, 5)):
        s += f'<circle cx="{x+dx*r/7.5:.1f}" cy="{y+dy*r/7.5:.1f}" r="{r*.3:.1f}" fill="#de5a72" stroke="#94283d" stroke-width=".8"/>'
    return s

def blueberry(x, y, r=6):
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="#55689b" {S(1.4)}/><circle cx="{x}" cy="{y}" r="{r*.38:.1f}" fill="#2f3d66"/>'
    for i in range(5):
        a = i * 72 * math.pi / 180
        s += f'<path d="M{x:.1f} {y:.1f}l{r*.62*math.cos(a):.1f} {r*.62*math.sin(a):.1f}" stroke="#2f3d66" stroke-width="1"/>'
    return s

def mint(x, y, rot):
    return f'<g transform="translate({x} {y}) rotate({rot})"><path d="M0 5C-6 1 -5 -6 0 -9C5 -6 6 1 0 5Z" fill="#7fae62" {S(1.2)}/><path d="M0 4V-7" stroke="#4f7a45" stroke-width=".9"/></g>'

def goldflake(x, y, rot, k=1):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k})"><path d="M-7 -1L-3 -5L2 -3L7 -5L6 1L8 4L1 3L-4 6L-5 1Z" fill="#e8b948" stroke="#a97c26" stroke-width="1"/><path d="M-3 -1L1 0" stroke="#b8862a" stroke-width=".8"/></g>'

def macaron(x, y, r, shell, foot):
    s = f'<circle cx="{x}" cy="{y+1.4}" r="{r+1}" fill="#5a3420" opacity=".2"/><circle cx="{x}" cy="{y}" r="{r}" fill="{foot}" {S(1.7)}/>'
    s += "".join(f'<circle cx="{x+(r-.6)*math.cos(i*math.pi/8):.1f}" cy="{y+(r-.6)*math.sin(i*math.pi/8):.1f}" r="{r*.17:.1f}" fill="{foot}" stroke="{O}" stroke-width=".9"/>' for i in range(16))
    s += f'<circle cx="{x}" cy="{y}" r="{r-1.2:.1f}" fill="{foot}"/>'
    s += f'<circle cx="{x}" cy="{y}" r="{r*.82:.1f}" fill="{shell}" stroke="{foot}" stroke-width=".9"/>'
    return s + f'<circle cx="{x-r*.25:.1f}" cy="{y-r*.3:.1f}" r="{r*.13:.1f}" fill="{foot}"/>'

def curl(x, y, rot):
    return f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-9" y="-3.6" width="18" height="7.2" rx="3.6" fill="#6a3b26" {S(1.2)}/><path d="M-6 -1.2H5M-4 1.6H6" stroke="#8d5539" stroke-width="1.2" stroke-linecap="round"/><circle cx="6" cy="0" r="2.6" fill="#8d5539" stroke="{O}" stroke-width=".9"/></g>'

def violet(x, y, rot):
    s = f'<g transform="translate({x} {y}) rotate({rot})">'
    for i in range(5):
        s += f'<ellipse cx="0" cy="-4.6" rx="3.2" ry="4.4" transform="rotate({i*72})" fill="#9a7dd0" {S(1)}/>'
    return s + '<circle r="2" fill="#f3d16a" stroke="#7a4e32" stroke-width=".8"/></g>'

def petal(x, y, rot, col="#e8788a"):
    return f'<g transform="translate({x} {y}) rotate({rot})"><path d="M0 6C-7 2 -6 -6 0 -8C6 -6 7 2 0 6Z" fill="{col}" {S(1.1)}/><path d="M0 4V-5" stroke="#c4566a" stroke-width=".8"/></g>'

def pearl(x, y, r=1.9, c="#fff3cf"):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" stroke="{O}" stroke-width=".9"/>'

MAC = [("#f3a6b6", "#dc8496"), ("#b4d79a", "#8fb877"), ("#f5de8a", "#d8bd62"), ("#c5aee6", "#a18ac9"), ("#f7b98a", "#d99562"), ("#a9cdea", "#85add0")]

def decor(style, cx, cy, k, rng):
    """one cell's decoration, centred at cx,cy; k = cell index for variety"""
    if style == "rosette":
        cols = [("#f3a6b4", "#d9798c"), ("#fff5e2", "#e0b98a")]
        return rosette(cx, cy, 13, *cols[k % 2]) + rosette(cx - 20, cy - 20, 4.2, '#f3a6b4', '#d9798c') + rosette(cx + 20, cy + 20, 4.2, '#f3a6b4', '#d9798c') + rosette(cx + 20, cy - 20, 4.2, '#fff5e2', '#e0b98a') + rosette(cx - 20, cy + 20, 4.2, '#fff5e2', '#e0b98a')
    if style == "gold":
        return goldflake(cx - 9, cy - 6, 20 + 40 * k, 1.5) + goldflake(cx + 11, cy + 8, -30 + 20 * k, 1.1) + goldflake(cx + 8, cy - 15, 70, .8) + pearl(cx - 15, cy + 15, 2, "#e8b948")
    if style == "berry":
        return raspberry(cx - 7, cy - 3, 8.5) + raspberry(cx + 9, cy + 7, 7) + blueberry(cx + 9, cy - 10, 5.6) + mint(cx - 14, cy + 11, -30) + mint(cx + 1, cy - 14, 40)
    if style == "macaron":
        a, b = MAC[k % 6], MAC[(k + 2) % 6]
        return macaron(cx, cy, 14, *a) + pearl(cx - 20, cy + 19, 1.8) + pearl(cx + 20, cy - 19, 1.8)
    if style == "curl":
        return curl(cx - 5, cy - 8, 25 + 30 * k) + curl(cx + 3, cy + 5, -35 + 10 * k) + curl(cx - 8, cy + 15, 70) + "".join(f'<circle cx="{cx+rng.uniform(-18,18):.1f}" cy="{cy+rng.uniform(-18,18):.1f}" r="1.1" fill="#6a3b26"/>' for _ in range(7))
    if style == "violet":
        return violet(cx - 7, cy - 4, 10 * k) + violet(cx + 10, cy + 8, 40) + pearl(cx + 12, cy - 12) + pearl(cx - 14, cy + 13) + f'<path d="M{cx-10} {cy+4}q4 -6 8 0" fill="none" stroke="#7fae62" stroke-width="1.6" stroke-linecap="round"/>'
    if style == "petal":
        return petal(cx - 8, cy - 4, -30 + 25 * k) + petal(cx + 6, cy - 8, 40) + petal(cx + 8, cy + 8, 120) + "".join(f'<circle cx="{cx+rng.uniform(-16,16):.1f}" cy="{cy+rng.uniform(-16,16):.1f}" r="1.6" fill="#a6c65f" stroke="#6b8a3a" stroke-width=".5"/>' for _ in range(6))
    return ""

def plaque(cx, cy, n, face, k=1.0):
    return f'''<g transform="translate({r2(cx)} {r2(cy)}) scale({k})"><rect x="-18" y="-16" width="42" height="42" rx="10" fill="#5a3420" opacity=".2"/>
<rect x="-21" y="-21" width="42" height="42" rx="11" fill="{GOLD}" {S(2.3)}/><rect x="-16" y="-16" width="32" height="32" rx="7" fill="{face}" {S(1.5)}/>
<circle cx="-18" cy="-18" r="1.6" fill="#fff3cf" stroke="{O}" stroke-width=".7"/><circle cx="18" cy="-18" r="1.6" fill="#fff3cf" stroke="{O}" stroke-width=".7"/><circle cx="-18" cy="18" r="1.6" fill="#fff3cf" stroke="{O}" stroke-width=".7"/><circle cx="18" cy="18" r="1.6" fill="#fff3cf" stroke="{O}" stroke-width=".7"/>
{stake_txt(n, 25)}</g>'''

def cutline(x, y, w, h):
    o = 4
    d = f"M{x-o} {y}H{x+w+o}M{x-o} {y+h}H{x+w+o}M{x} {y-o}V{y+h+o}M{x+w} {y-o}V{y+h+o}"
    return f'<path d="{d}" stroke="#9a6a45" stroke-width="2.1" stroke-linecap="round" fill="none"/>'

def slice_group(i, r0, c0, h, w, n, nr, nc, rng, with_plaque=True, x0=0, y0=0):
    """the slice at its plot; returns (art, plaque) so plaques can be placed on top"""
    x, y = GX + c0 * P + 4.5, GY + r0 * P + 4.5
    ww, hh = w * P - 9, h * P - 9
    s = f'<rect x="{x}" y="{y}" width="{ww}" height="{hh}" rx="7" fill="{ICE[i]}"/>'
    k = 0
    for r in range(r0, r0 + h):
        for c in range(c0, c0 + w):
            if (r, c) == (nr, nc): k += 1; continue
            cx, cy = cellxy(r, c)
            s += decor(STYLE[i], cx, cy, k, rng); k += 1
    s += cutline(x, y, ww, hh)
    return s

def cake_board(rng):
    g = [f'<rect x="0" y="0" width="352" height="356" rx="26" fill="{GOLD}" {S(2.8)}/>',
         f'<rect x="5" y="5" width="342" height="346" rx="21" fill="none" stroke="#c79a45" stroke-width="1.4"/>']
    # pearls round the gold board edge
    for i in range(0, 352, 16):
        for y in (4, 352):
            g.append(f'<circle cx="{i+8}" cy="{y}" r="1.7" fill="#fff3cf" stroke="{O}" stroke-width=".7"/>')
    for j in range(16, 356, 16):
        for x in (4, 348):
            g.append(f'<circle cx="{x}" cy="{j}" r="1.7" fill="#fff3cf" stroke="{O}" stroke-width=".7"/>')
    g.append(f'<rect x="9" y="9" width="334" height="338" rx="16" fill="#f3e3c4" {S(2.3)}/>')
    # piped shell border
    pts = []
    for x in range(20, 334, 9): pts += [(x, 12.6), (x, 343.4)]
    for y in range(20, 338, 9): pts += [(12.6, y), (339.4, y)]
    for px, py in pts: g.append(f'<circle cx="{px}" cy="{py}" r="3.1" fill="#fffaf0" stroke="{O}" stroke-width="1"/>')
    for px, py in ((12.6, 12.6), (339.4, 12.6), (12.6, 343.4), (339.4, 343.4)): g.append(f'<circle cx="{px}" cy="{py}" r="4.2" fill="#fffaf0" {S(1.3)}/>')
    g.append(f'<rect x="15.5" y="15.5" width="321" height="325" rx="9" fill="#fff5e2" {S(1.6)}/>')
    return g

def board(solved, seed=5):
    rng = random.Random(seed)
    b = cake_board(rng)
    if not solved:
        for r in range(5):
            for c in range(5):
                x, y = GX + c * P + 2.5, GY + r * P + 2.5
                b.append(f'<rect x="{x}" y="{y}" width="{P-5}" height="{P-5}" rx="8" fill="#fbecd0"/>')
                for _ in range(3):
                    b.append(f'<circle cx="{x+rng.uniform(8,P-13):.1f}" cy="{y+rng.uniform(8,P-13):.1f}" r="1" fill="{GOLD}" opacity=".55"/>')
        for r in range(6):
            for c in range(6):
                b.append(f'<circle cx="{GX+c*P}" cy="{GY+r*P}" r="2.1" fill="#fffdf6" stroke="#dcc18a" stroke-width="1"/>')
    else:
        # the cake has been cut and every slice lifted onto its own china plate
        b.append('<rect x="15.5" y="15.5" width="321" height="325" rx="9" fill="#f6ead0"/>')
        for _ in range(60):
            b.append(f'<circle cx="{rng.uniform(22,330):.1f}" cy="{rng.uniform(22,334):.1f}" r="1" fill="{GOLD}" opacity=".5"/>')
    for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
        if solved:
            b.append(plate(i, r0, c0, h, w, n, nr, nc, rng))
        elif mid:
            b.append(slice_group(i, r0, c0, h, w, n, nr, nc, rng))
    if not solved:
        for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
            cx, cy = cellxy(nr, nc)
            b.append(plaque(cx, cy, n, FACE[i]))
    return '<svg viewBox="0 0 352 356" width="352" height="356" xmlns="http://www.w3.org/2000/svg">' + "".join(b) + "</svg>"

def plate(i, r0, c0, h, w, n, nr, nc, rng):
    px, py = GX + c0 * P + 2, GY + r0 * P + 2
    pw, ph = w * P - 4, h * P - 4
    cx, cy = px + pw / 2, py + ph / 2
    long = max(pw, ph) > 1.6 * min(pw, ph)
    rx = min(pw, ph) / 2 if long else None
    def shape(ins, **kw):
        a = " ".join(f'{k.replace("_","-")}="{v}"' for k, v in kw.items())
        if long:
            return f'<rect x="{px+ins}" y="{py+ins}" width="{pw-2*ins}" height="{ph-2*ins}" rx="{(min(pw,ph)/2-ins):.1f}" {a}/>'
        return f'<ellipse cx="{cx}" cy="{cy}" rx="{pw/2-ins}" ry="{ph/2-ins}" {a}/>'
    s = shape(0, fill="#5a3420", opacity=".2").replace(f'x="{px}"', f'x="{px+2.5}"').replace(f'y="{py}"', f'y="{py+3.5}"').replace(f'cx="{cx}"', f'cx="{cx+2.5}"').replace(f'cy="{cy}"', f'cy="{cy+3.5}"')
    s += shape(0, fill="#fffdf7", stroke=O, stroke_width="2.3")
    s += shape(3.2, fill="none", stroke=GOLD, stroke_width="2")
    s += shape(7.5, fill="none", stroke="#8fb0d6", stroke_width="1.6", stroke_dasharray="1.4 4.2", stroke_linecap="round")
    s += shape(11, fill="#fffaf0", stroke="#e9dcc0", stroke_width="1")
    k = .72
    inner = slice_group(i, r0, c0, h, w, n, nr, nc, rng)
    s += f'<g transform="translate({cx} {cy}) scale({k}) translate({-cx} {-cy})">{inner}</g>'
    ncx, ncy = cellxy(nr, nc)
    s += plaque(cx + (ncx - cx) * k, cy + (ncy - cy) * k, n, FACE[i], .82)
    return s

# ---------- backdrop: a Parisian patisserie ----------
def macs(x, y, rows, rad=8, cols=None, gap=1.0):
    """side-on macaron tower: rows of 'rows' macarons (pyramid), bottom row centred at x, base y"""
    s = ""
    cols = cols or [m[0] for m in MAC]
    n = 0
    for ri, cnt in enumerate(rows):
        yy = y - ri * (rad * 1.25)
        for ci in range(cnt):
            xx = x + (ci - (cnt - 1) / 2) * (rad * 2.1)
            col = cols[n % len(cols)]; n += 1
            s += f'<g transform="translate({xx:.1f} {yy:.1f})"><path d="M{-rad} -{rad*.25}C{-rad} {rad*.4} {rad} {rad*.4} {rad} -{rad*.25}Z" fill="{col}" {S(1.5)}/><rect x="{-rad+1}" y="-{rad*.5}" width="{2*rad-2}" height="{rad*.4}" rx="{rad*.2}" fill="#fff3df" {S(1.2)}/><path d="M{-rad} -{rad*.55}C{-rad} -{rad*1.4} {rad} -{rad*1.4} {rad} -{rad*.55}Z" fill="{col}" {S(1.5)}/></g>'
    return s

def stand(x, y, w):
    return f'<path d="M{x-w/2} {y}H{x+w/2}" stroke="{O}" stroke-width="7" stroke-linecap="round"/><path d="M{x-w/2} {y}H{x+w/2}" stroke="#e2bb62" stroke-width="3.4" stroke-linecap="round"/><path d="M{x-3} {y+2}V{y+10}M{x+3} {y+2}V{y+10}" stroke="{O}" stroke-width="2"/><rect x="{x-w*.32}" y="{y+9}" width="{w*.64}" height="5" rx="2" fill="#e2bb62" {S(1.8)}/>'

def teacup(x, y):
    s = f'<ellipse cx="{x+2}" cy="{y}" rx="26" ry="5" fill="#5a3420" opacity=".2"/>'
    s += f'<path d="M{x-24} {y-8}H{x+24}L{x+18} {y-1}H{x-18}Z" fill="#fffdf7" {S(2)}/>'
    s += f'<path d="M{x-14} {y-8}C{x-14} {y-26} {x+14} {y-26} {x+14} {y-8}Z" fill="#fffdf7" {S(2.2)}/><path d="M{x-14} {y-17}H{x+14}" stroke="#8fb0d6" stroke-width="2.4"/><path d="M{x-14} {y-13}H{x+14}" stroke="{GOLD}" stroke-width="1.2"/>'
    s += f'<path d="M{x+14} {y-21}c10 -3 10 9 0 9" fill="none" stroke="{O}" stroke-width="4.2"/><path d="M{x+14} {y-21}c10 -3 10 9 0 9" fill="none" stroke="#fffdf7" stroke-width="1.7"/>'
    s += f'<path d="M{x-12} {y-25}h24" stroke="#8a5a3a" stroke-width="3" stroke-linecap="round"/>'
    s += f'<g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M{x-6} {y-32}c-6 -6 6 -9 0 -16c-4 -5 3 -8 2 -12"/><path d="M{x+5} {y-32}c-6 -6 6 -9 0 -16"/></g>'
    return s

def tartlet(x, y, col):
    s = f'<path d="M{x-11} {y}L{x-9} {y-8}H{x+9}L{x+11} {y}Z" fill="#e6b070" {S(1.8)}/><path d="M{x-9} {y-8}C{x-9} {y-16} {x+9} {y-16} {x+9} {y-8}Z" fill="{col}" {S(1.8)}/>'
    s += f'<circle cx="{x-3}" cy="{y-13}" r="2.6" fill="#c8384f" stroke="{O}" stroke-width="1"/><circle cx="{x+3.5}" cy="{y-12}" r="2.4" fill="#55689b" stroke="{O}" stroke-width="1"/>'
    return s

def eclair(x, y):
    return f'<rect x="{x-17}" y="{y-11}" width="34" height="11" rx="5.5" fill="#e6b070" {S(1.8)}/><path d="M{x-16} {y-8}C{x-12} {y-16} {x+12} {y-16} {x+16} {y-8}C{x+10} {y-10} {x-10} {y-10} {x-16} {y-8}Z" fill="#6a3b26" {S(1.6)}/><path d="M{x-10} {y-11}h6M{x+2} {y-12}h6" stroke="#f3e3c4" stroke-width="1.5" stroke-linecap="round"/>'

def petit(x, y, col):
    return f'<rect x="{x-7}" y="{y-13}" width="14" height="13" rx="2" fill="#f3e3c4" {S(1.5)}/><rect x="{x-7}" y="{y-13}" width="14" height="6" rx="2" fill="{col}" {S(1.5)}/><circle cx="{x}" cy="{y-16}" r="2" fill="#c8384f" stroke="{O}" stroke-width=".9"/>'

def cloche_cake(x, y):
    return f'<ellipse cx="{x}" cy="{y}" rx="22" ry="4" fill="#5a3420" opacity=".2"/><rect x="{x-20}" y="{y-14}" width="40" height="14" rx="3" fill="#f8d4d6" {S(1.8)}/><rect x="{x-20}" y="{y-22}" width="40" height="8" rx="3" fill="#fff5e2" {S(1.8)}/><circle cx="{x-7}" cy="{y-27}" r="4.4" fill="#c8384f" {S(1.5)}/><circle cx="{x+4}" cy="{y-26}" r="4" fill="#c8384f" {S(1.5)}/><path d="M{x-2} {y-31}l4 -4" stroke="#4f7a45" stroke-width="2"/><path d="M{x-14} {y-8}h28" stroke="#f3e3c4" stroke-width="1.5"/>'

def scene():
    rng = random.Random(4)
    s = []
    # wall: duck-egg green with cream mouldings and tone-on-tone fleur dots
    s.append('<rect width="390" height="210" fill="#b3cfc2"/><rect y="150" width="390" height="60" fill="#a7c6b8"/>')
    for i in range(34):
        x, y = rng.uniform(4, 386), rng.uniform(22, 140)
        s.append(f'<g transform="translate({x:.0f} {y:.0f}) scale(.8)" fill="#c3dace"><path d="M0 -6C-3 -2 -3 2 0 5C3 2 3 -2 0 -6ZM-5 0C-7 -1 -8 1 -6 3C-4 4 -2 3 -1 1ZM5 0C7 -1 8 1 6 3C4 4 2 3 1 1Z"/></g>')
    s.append(f'<rect x="-6" y="-6" width="402" height="20" fill="#f3e8d0" stroke="{O}" stroke-width="2"/><path d="M0 14H390" stroke="{GOLD}" stroke-width="3"/>')
    # moulded wall panels
    for x in (-18, 148, 338):
        pass
    s.append(f'<rect x="92" y="98" width="206" height="90" rx="6" fill="none" stroke="#f3e8d0" stroke-width="3"/><rect x="98" y="104" width="194" height="78" rx="4" fill="none" stroke="#c9ddd2" stroke-width="2"/>')
    # arched window (left, half hidden) and gilded oval mirror (right)
    s.append(f'<path d="M-10 190V118C-10 96 6 82 24 82C42 82 58 96 58 118V190Z" fill="#dff0ee" {S(2.4)}/><path d="M24 82V190M-10 128H58" stroke="{O}" stroke-width="2"/><path d="M-10 190V118C-10 96 6 82 24 82C42 82 58 96 58 118V190Z" fill="none" stroke="{GOLD}" stroke-width="3.6" opacity=".9"/>')
    s.append(f'<ellipse cx="356" cy="150" rx="28" ry="38" fill="#e4f0ee" {S(2.4)}/><ellipse cx="356" cy="150" rx="33" ry="43" fill="none" stroke="{O}" stroke-width="7"/><ellipse cx="356" cy="150" rx="33" ry="43" fill="none" stroke="{GOLD}" stroke-width="4"/>')
    # a little garland of pastel pennants and gold rosettes along the cornice
    cols = ["#f8d4d6", "#fff0cf", "#d3e5c0", "#e6dcf2", "#cfe2ee"]
    s.append(f'<path d="M-4 30C90 46 150 30 195 40C240 50 300 30 394 32" fill="none" stroke="{O}" stroke-width="1.6"/>')
    for i in range(14):
        x = 10 + i * 28
        yy = 30 + 12 * math.sin((x - 10) / 390 * math.pi * 2) * 0 + (9 if 90 < x < 300 else 3)
        s.append(f'<path d="M{x-8} {yy-2}H{x+8}L{x} {yy+14}Z" fill="{cols[i % 5]}" {S(1.5)}/>')
    # marble counter top (seen from above), soft rose marble with quiet veins
    s.append('<rect y="196" width="390" height="500" fill="#e5cfcb"/>')
    vein = "#d5b8b4"
    for d in ("M-10 260C60 240 90 300 160 280S260 240 400 270", "M-10 400C40 380 120 430 200 410S330 380 400 420", "M30 230C50 300 20 340 60 380", "M300 300C320 350 360 360 380 420", "M120 610C180 590 220 640 300 620S380 600 400 630", "M-10 520C50 540 110 500 170 520", "M220 200C240 240 290 250 330 300"):
        s.append(f'<path d="{d}" fill="none" stroke="{vein}" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="{d}" transform="translate(5 8)" fill="none" stroke="#f3e3df" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>')
    s.append(f'<rect y="192" width="390" height="8" fill="#d9b25a" stroke="{O}" stroke-width="2"/>')
    # counter front edge and brass rail
    s.append(f'<rect y="690" width="390" height="16" fill="#f3e8d0" stroke="{O}" stroke-width="2.2"/><rect y="706" width="390" height="6" fill="#d9b25a" stroke="{O}" stroke-width="2"/>')
    # display case front: teal-green panel with brass frame and glass window
    s.append(f'<rect y="712" width="390" height="140" fill="#5f8f86"/>')
    for i in range(16):
        x = -8 + i * 26
        s.append(f'<path d="M{x} 712H{x+26}A13 13 0 0 1 {x} 712Z" fill="{["#f8d4d6","#d3e5c0","#fff0cf","#e6dcf2"][i % 4]}" {S(1.8)}/>')
    s.append(f'<rect x="10" y="722" width="370" height="130" rx="10" fill="#e3efe7" {S(2.6)}/><rect x="10" y="722" width="370" height="130" rx="10" fill="none" stroke="#d9b25a" stroke-width="5"/><rect x="10" y="722" width="370" height="130" rx="10" fill="none" stroke="{O}" stroke-width="1.4"/>')
    s.append(f'<path d="M14 780H376" stroke="{O}" stroke-width="5"/><path d="M14 780H376" stroke="#d9b25a" stroke-width="2.4"/>')
    s.append(f'<path d="M132 726V850M258 726V850" stroke="{O}" stroke-width="5"/><path d="M132 726V850M258 726V850" stroke="#d9b25a" stroke-width="2.4"/>')
    # treats upper shelf
    s.append(stand(70, 744, 48) + macs(70, 742, [3, 2, 1], 7.2))
    s.append(tartlet(168, 778, "#f8d4d6") + tartlet(192, 778, "#fff0cf") + tartlet(216, 778, "#e6dcf2"))
    s.append(eclair(320, 778) + eclair(346, 778))
    # lower shelf
    s.append(cloche_cake(62, 842) + stand(195, 818, 56) + macs(195, 816, [4, 3, 2, 1], 7, ["#f3a6b6", "#b4d79a", "#f5de8a", "#c5aee6"]))
    s.append(eclair(312, 842) + tartlet(352, 842, "#d3e5c0") + macs(284, 840, [3, 2], 6.4, ["#f3a6b6", "#b4d79a", "#f5de8a"]))
    s.append(petit(112, 842, "#f8d4d6") + petit(98, 842, "#d3e5c0") + petit(105, 827, "#fff0cf") + petit(26, 778, "#e6dcf2") + petit(118, 778, "#f8d4d6") + tartlet(276, 778, "#f8d4d6"))
    # counter-top props at the front edge
    s.append(teacup(42, 688))
    s.append(stand(357, 668, 44) + macs(357, 666, [3, 2, 1], 7.6, ["#f3a6b6", "#a9cdea", "#f5de8a"]))
    return "".join(s)

CSS = ".steam{animation:rise 4s ease-in-out infinite}"
ORN = f'<svg viewBox="0 0 40 40"><rect x="5" y="9" width="32" height="28" rx="8" fill="#5a3420" opacity=".2" transform="translate(2 2)"/><rect x="4" y="6" width="32" height="30" rx="9" fill="{GOLD}" {S(2.2)}/><rect x="9" y="11" width="22" height="20" rx="5" fill="#f29aac" {S(1.5)}/><path d="M20 27C14 23 13 17 17 16C19 16 20 17 20 18C20 17 21 16 23 16C27 17 26 23 20 27Z" fill="#fff5e2" {S(1.2)}/></svg>'
def build(solved):
    return page("G\u00e2teau", ORN, "#c24d66", scene(), board(solved), "<b>Drag</b> to cut a slice. <b>Tap</b> to put it back.", CSS, solved)
if __name__ == "__main__":
    open("cake.html", "w", encoding="utf-8").write(build(False))
    open("cake_solved.html", "w", encoding="utf-8").write(build(True))
