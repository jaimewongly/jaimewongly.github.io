import random, math, sys
from common import *

TINT = ["#efb3b0", "#a9d8d0", "#b5d4ea", "#f2dc8f", "#b9dcae", "#f5c9a2", "#cdbde3"]   # plot ground tints
FACE = ["#f58aa0", "#64c8c4", "#7fb2ea", "#f2c84a", "#86cf8f", "#f5a36a", "#b99be0"]     # stake paint
def S(w=2.2): return f'stroke="{O}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def cellxy(r, c): return GX + c * P + P / 2, GY + r * P + P / 2

# ---------------- the prairie map ----------------
def field(rng):
    g = []
    g.append(f'<rect x="0" y="0" width="352" height="356" rx="26" fill="#8a5a3a" {S(2.8)}/>')
    # plank seams on the frame (rail-and-plank survey board)
    g.append(f'<rect x="7" y="7" width="338" height="342" rx="20" fill="#a8743f" {S(1.6)}/>')
    for x in (60, 120, 180, 240, 300):
        g.append(f'<path d="M{x} 9V15M{x} 341V347" stroke="{O}" stroke-width="1.3" opacity=".6"/>')
    # dust ground (gaps) = trails between the plots
    g.append(f'<rect x="{GX-4}" y="{GY-4}" width="328" height="328" rx="10" fill="#dcbf86" {S(2)}/>')
    for r in range(5):
        for c in range(5):
            x, y = GX + c * P + 2.5, GY + r * P + 2.5
            g.append(f'<rect x="{x}" y="{y}" width="{P-5}" height="{P-5}" rx="8" fill="#d9d08a"/>')
    # faint wagon trail winding through the tiles (tone on tone, no outline)
    g.append('<path d="M-2 120 C60 110 90 150 150 140 C210 128 230 200 300 190 C330 186 350 220 356 230" fill="none" stroke="#cdbf79" stroke-width="5" stroke-linecap="round" opacity=".55" clip-path="url(#gridclip)"/>')
    # calm grass tufts and pebbles on the tiles
    for r in range(5):
        for c in range(5):
            x0, y0 = GX + c * P, GY + r * P
            for _ in range(2):
                x, y = x0 + rng.uniform(10, P - 12), y0 + rng.uniform(10, P - 12)
                if rng.random() < .7:
                    g.append(f'<path d="M{x-3:.1f} {y+2:.1f} L{x-3.6:.1f} {y-3:.1f} M{x:.1f} {y+2:.1f} L{x:.1f} {y-4.5:.1f} M{x+3:.1f} {y+2:.1f} L{x+3.6:.1f} {y-3:.1f}" stroke="#b9ae62" stroke-width="1.3" stroke-linecap="round" fill="none"/>')
                else:
                    g.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="2.6" ry="1.8" fill="#c5bb78"/>')
    # brass-free corner nails
    for x, y in ((12, 12), (340, 12), (12, 344), (340, 344)):
        g.append(f'<circle cx="{x}" cy="{y}" r="3.4" fill="#d8b069" {S(1.5)}/>')
    return "\n".join(g)

def stake(cx, cy, n, face, sc=1.0):
    return f'''<g transform="translate({r2(cx)} {r2(cy)}) scale({sc})">
<rect x="-18" y="-16" width="42" height="42" rx="9" fill="#5a3420" opacity=".22"/>
<rect x="-21" y="-21" width="42" height="42" rx="8" fill="#c48e58" {S(2.3)}/>
<rect x="-15.5" y="-15.5" width="31" height="31" rx="4.5" fill="{face}" {S(1.6)}/>
<path d="M-19 -9V9M19 -9V9" stroke="#8a5a3a" stroke-width="1" opacity=".7"/>
<circle cx="-18" cy="-18" r="1.2" fill="{O}"/><circle cx="18" cy="-18" r="1.2" fill="{O}"/><circle cx="-18" cy="18" r="1.2" fill="{O}"/><circle cx="18" cy="18" r="1.2" fill="{O}"/>
{stake_txt(n, 25)}</g>'''

def fence(x, y, w, h):
    d = f"M{x} {y}H{x+w}V{y+h}H{x}Z"
    s = [f'<path d="{d}" fill="none" stroke="{O}" stroke-width="8.2" stroke-linejoin="round"/>',
         f'<path d="{d}" fill="none" stroke="#e2b478" stroke-width="4.4" stroke-linejoin="round"/>',
         f'<path d="{d}" fill="none" stroke="{O}" stroke-width=".9" opacity=".55"/>']
    pts = []
    nx, ny = max(1, round(w / P)), max(1, round(h / P))
    for i in range(nx + 1):
        pts += [(x + i * w / nx, y), (x + i * w / nx, y + h)]
    for j in range(1, ny):
        pts += [(x, y + j * h / ny), (x + w, y + j * h / ny)]
    for (px, py) in pts:
        s.append(f'<circle cx="{r2(px)}" cy="{r2(py)}" r="4.7" fill="#eac58a" {S(2)}/><circle cx="{r2(px)}" cy="{r2(py)}" r="1.4" fill="#b47645"/>')
    return "".join(s)

# ---------------- top-down homestead things ----------------
def well(cx, cy):
    s = f'<ellipse cx="{cx+2}" cy="{cy+4}" rx="25" ry="23" fill="#5a3420" opacity=".2"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="23" fill="#cfc5ac" {S(2.3)}/>'
    for i in range(10):
        a = i * 36 * math.pi / 180
        s += f'<path d="M{cx+16*math.cos(a):.1f} {cy+16*math.sin(a):.1f}L{cx+23*math.cos(a):.1f} {cy+23*math.sin(a):.1f}" stroke="#a89b7e" stroke-width="1.3"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="15" fill="#4f8a9a" {S(1.8)}/><circle cx="{cx}" cy="{cy}" r="9" fill="#6fa8b4"/>'
    s += f'<rect x="{cx-27}" y="{cy-3.5}" width="54" height="7" rx="3" fill="#b47645" {S(2)}/>'
    s += f'<rect x="{cx-30}" y="{cy-6}" width="8" height="12" rx="2.5" fill="#8a5a3a" {S(1.8)}/><rect x="{cx+22}" y="{cy-6}" width="8" height="12" rx="2.5" fill="#8a5a3a" {S(1.8)}/>'
    s += f'<path d="M{cx+6} {cy}V{cy+8}" stroke="{O}" stroke-width="1.3"/><circle cx="{cx+6}" cy="{cy+10}" r="4" fill="#c9a050" {S(1.6)}/><ellipse cx="{cx+6}" cy="{cy+10}" rx="2.3" ry="2.3" fill="#4f8a9a"/>'
    return s

def hay(x, y, w, h, rot=0):
    cx, cy = x + w / 2, y + h / 2
    s = f'<g transform="rotate({rot} {cx} {cy})"><rect x="{x+2}" y="{y+3}" width="{w}" height="{h}" rx="3" fill="#5a3420" opacity=".2"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#e7c469" {S(2)}/>'
    for i in range(1, 5):
        yy = y + i * h / 5
        s += f'<path d="M{x+3} {yy}H{x+w-3}" stroke="#c9a04a" stroke-width="1.1"/>'
    for fx in (.3, .7):
        s += f'<rect x="{x+w*fx-1.5}" y="{y-.5}" width="3" height="{h+1}" fill="#8a5a3a" {S(1)}/>'
    return s + "</g>"

def shingles(x, y, w, h, c1, c2, vertical=False):
    s = ""
    half = h / 2
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{half}" fill="{c1}" {S(2.2)}/><rect x="{x}" y="{y+half}" width="{w}" height="{half}" fill="{c2}" {S(2.2)}/>'
    n = int(half // 6)
    for half_i, yy0 in ((0, y), (1, y + half)):
        for i in range(1, n):
            yy = yy0 + i * half / n
            s += f'<path d="M{x+2} {yy:.1f}H{x+w-2}" stroke="{O}" stroke-width=".9" opacity=".5"/>'
            off = 5 if i % 2 else 0
            k = x + 8 + off
            while k < x + w - 4:
                s += f'<path d="M{k} {yy-half/n:.1f}V{yy:.1f}" stroke="{O}" stroke-width=".7" opacity=".35"/>'
                k += 10
    s += f'<path d="M{x} {y+half}H{x+w}" stroke="{O}" stroke-width="3.4"/><path d="M{x+1} {y+half}H{x+w-1}" stroke="#d99b5f" stroke-width="1.3"/>'
    return s

def coop(x, y, w, h):
    s = f'<rect x="{x+3}" y="{y+4}" width="{w}" height="{h}" rx="4" fill="#5a3420" opacity=".2"/>'
    s += shingles(x, y, w, h, "#a9683f", "#c88a55")
    s += f'<rect x="{x+w-14}" y="{y+h-1}" width="11" height="6" rx="1.5" fill="#d9a764" {S(1.6)}/>'  # ramp
    s += f'<rect x="{x+w*.35}" y="{y+2}" width="6" height="9" rx="1" fill="#4a3a30" {S(1.2)}/>'  # vent
    return s

def cabin(x, y, w, h):
    s = f'<rect x="{x+3}" y="{y+4}" width="{w}" height="{h}" rx="4" fill="#5a3420" opacity=".22"/>'
    s += shingles(x, y, w, h * .82, "#9c5f3e", "#bb7a50")
    # log ends on the short sides
    for i in range(4):
        s += f'<circle cx="{x-1}" cy="{y+8+i*9}" r="3.2" fill="#d9a764" {S(1.3)}/><circle cx="{x+w+1}" cy="{y+8+i*9}" r="3.2" fill="#d9a764" {S(1.3)}/>'
    # chimney
    s += f'<rect x="{x+w-30}" y="{y+5}" width="15" height="15" rx="2" fill="#bdb3a2" {S(2)}/><rect x="{x+w-26.5}" y="{y+8.5}" width="8" height="8" rx="1" fill="#4a3a30"/>'
    # porch
    py = y + h * .82
    s += f'<rect x="{x+10}" y="{py}" width="{w-20}" height="{h*.18+3}" rx="2" fill="#d9a764" {S(2)}/>'
    for i in range(1, 6):
        s += f'<path d="M{x+10+i*(w-20)/6} {py+1}V{py+h*.18+2}" stroke="{O}" stroke-width=".8" opacity=".5"/>'
    for px in (x + 13, x + w - 13):
        s += f'<circle cx="{px}" cy="{py+h*.18+1}" r="2.6" fill="#8a5a3a" {S(1.4)}/>'
    return s

def barrel(cx, cy, r):
    s = f'<ellipse cx="{cx+2}" cy="{cy+3}" rx="{r+2}" ry="{r+1.5}" fill="#5a3420" opacity=".2"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="#78a457" {S(2.1)}/>'
    for i in range(12):
        a = i * 30 * math.pi / 180
        s += f'<path d="M{cx+3*math.cos(a):.1f} {cy+3*math.sin(a):.1f}L{cx+(r-1)*math.cos(a):.1f} {cy+(r-1)*math.sin(a):.1f}" stroke="#4f7a45" stroke-width="1.4"/>'
        s += f'<path d="M{cx+(r-1)*math.cos(a):.1f} {cy+(r-1)*math.sin(a):.1f}l{3.4*math.cos(a):.1f} {3.4*math.sin(a):.1f}" stroke="#f3e6c2" stroke-width="1.3" stroke-linecap="round"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{r*.3:.1f}" fill="#e8788a" {S(1.3)}/><circle cx="{cx}" cy="{cy}" r="1.8" fill="#f2c84a"/>'
    return s

def pear(cx, cy, rot):
    s = f'<g transform="rotate({rot} {cx} {cy})">'
    for dx, dy in ((0, 0), (9, -6), (-8, -7)):
        s += f'<ellipse cx="{cx+dx}" cy="{cy+dy}" rx="8" ry="5.6" fill="#8fb565" {S(1.7)}/><circle cx="{cx+dx-2}" cy="{cy+dy}" r=".9" fill="#f3e6c2"/><circle cx="{cx+dx+2}" cy="{cy+dy-1}" r=".9" fill="#f3e6c2"/>'
    s += f'<circle cx="{cx+9}" cy="{cy-11}" r="2.6" fill="#e8788a" {S(1)}/></g>'
    return s

def corral(cx, cy, r):
    s = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e3c590"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{O}" stroke-width="8"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#e2b478" stroke-width="4.4"/>'
    for i in range(14):
        a = i * 360 / 14 * math.pi / 180
        s += f'<circle cx="{cx+r*math.cos(a):.1f}" cy="{cy+r*math.sin(a):.1f}" r="4" fill="#eac58a" {S(1.8)}/>'
    for hx, hy in ((-14, -18), (10, -24), (4, 20), (-22, 14)):
        s += f'<path d="M{cx+hx-2.5} {cy+hy+2}a2.5 2.5 0 1 1 5 0" fill="none" stroke="#b9975f" stroke-width="1.4" stroke-linecap="round"/>'
    s += f'<circle cx="{cx-8}" cy="{cy+2}" r="8" fill="none" stroke="#b9975f" stroke-width="2.4"/><circle cx="{cx-8}" cy="{cy+2}" r="3.6" fill="none" stroke="#b9975f" stroke-width="1.8"/>'
    return s

def trough(x, y, w, h):
    return f'<rect x="{x+2}" y="{y+3}" width="{w}" height="{h}" rx="3" fill="#5a3420" opacity=".2"/><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#b47645" {S(2)}/><rect x="{x+3.5}" y="{y+3.5}" width="{w-7}" height="{h-7}" rx="1.5" fill="#79aebf" {S(1.3)}/><path d="M{x+7} {y+h/2}h9M{x+w-18} {y+h/2+1}h8" stroke="#a9d3de" stroke-width="1.6" stroke-linecap="round"/>'

def windmill(cx, cy):
    s = f'<circle cx="{cx+2}" cy="{cy+4}" r="26" fill="#5a3420" opacity=".2"/>'
    s += f'<path d="M{cx} {cy}H{cx+30}" stroke="{O}" stroke-width="5.5" stroke-linecap="round"/><path d="M{cx} {cy}H{cx+30}" stroke="#a8a294" stroke-width="2.4" stroke-linecap="round"/>'
    s += f'<path d="M{cx+24} {cy}l6 -8 5 0 0 16 -5 0Z" fill="#d9574a" {S(1.8)}/>'
    for i in range(12):
        a = i * 30
        s += f'<g transform="rotate({a} {cx} {cy})"><path d="M{cx+5} {cy-3.2}L{cx+25} {cy-5}L{cx+25} {cy+2.4}L{cx+5} {cy+3.2}Z" fill="{"#efe3c4" if i%2 else "#d8c9a2"}" {S(1.5)}/></g>'
    s += f'<circle cx="{cx}" cy="{cy}" r="26" fill="none" stroke="{O}" stroke-width="3.6"/><circle cx="{cx}" cy="{cy}" r="26" fill="none" stroke="#b7b0a2" stroke-width="1.6"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="5" fill="#8f8b80" {S(1.8)}/>'
    return s

def bed(x, y, w, h, kind, rng):
    s = f'<rect x="{x+2}" y="{y+3}" width="{w}" height="{h}" rx="5" fill="#5a3420" opacity=".2"/><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="#8a5a3a" {S(2.1)}/>'
    for j in (.33, .66):
        s += f'<path d="M{x+4} {y+h*j}H{x+w-4}" stroke="#74482d" stroke-width="1.4"/>'
    n = int((w - 10) // 17)
    for row, fy in enumerate((.18, .5, .82)):
        for i in range(n):
            px, py = x + 8 + 8.5 + i * (w - 16) / n, y + h * fy
            k = (i + row + kind) % 3
            if k == 0:   # cabbage
                s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="6.4" fill="#8fbf7a" {S(1.5)}/><path d="M{px-3:.1f} {py-2:.1f}q3 -3 6 0M{px-4:.1f} {py+2:.1f}q4 3 8 0" fill="none" stroke="#5d8a50" stroke-width="1.1"/>'
            elif k == 1:  # carrots
                s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.4" fill="#ee9a45" {S(1.3)}/>' + "".join(f'<path d="M{px:.1f} {py:.1f}L{px+6*math.cos(a):.1f} {py+6*math.sin(a):.1f}" stroke="#6e9a52" stroke-width="2.2" stroke-linecap="round"/>' for a in (-2.2, -1.2, -.4, 2.4, 1.6))
            else:         # pumpkin
                s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="6.2" fill="#e8893a" {S(1.5)}/><path d="M{px:.1f} {py-5.4:.1f}V{py+5.4:.1f}M{px-3:.1f} {py-5:.1f}q-2 5 0 10M{px+3:.1f} {py-5:.1f}q2 5 0 10" fill="none" stroke="#c96a26" stroke-width="1"/><circle cx="{px:.1f}" cy="{py-6:.1f}" r="1.6" fill="#6e9a52"/>'
    return s

def homestead(rid, px, py, pw, ph, rng):
    """things drawn in the plot's local area (px,py = plot origin)"""
    g = f'<g transform="translate({px} {py})">'
    if rid == 0:   # 2x1 well (stake right)
        g += well(32, 32)
    elif rid == 1: # 3x1 coop + hay (stake middle)
        g += coop(8, 12, 56, 40) + hay(136, 12, 40, 18) + hay(140, 33, 40, 18, 3)
    elif rid == 2: # 2x2 cabin (stake bottom-right)
        g += cabin(8, 6, 88, 66) + barrel_water(24, 104)
    elif rid == 3: # 2 wide x 3 tall corral (stake mid-left)
        g += corral(80, 64, 40) + trough(62, 152, 44, 18) + hay(10, 20, 28, 18, -10)
    elif rid == 4: # 1x3 cactus (stake middle)
        g += barrel(32, 26, 17) + barrel(32, 166, 15) + pear(16, 64, 10) + pear(48, 132, -20)
    elif rid == 5: # 2x1 windmill (stake left)
        g += windmill(86, 32)
    elif rid == 6: # 5x1 vegetables (stake middle)
        g += bed(8, 7, 126, 50, 0, rng) + bed(186, 7, 126, 50, 1, rng)
    return g + "</g>"

def barrel_water(cx, cy):   # a round water butt
    return f'<circle cx="{cx+2}" cy="{cy+3}" r="11" fill="#5a3420" opacity=".2"/><circle cx="{cx}" cy="{cy}" r="11" fill="#b47645" {S(2)}/><circle cx="{cx}" cy="{cy}" r="7.6" fill="#79aebf" {S(1.3)}/><path d="M{cx-11} {cy}h3M{cx+8} {cy}h3" stroke="#4a3a30" stroke-width="1.6"/>'

def board(solved, seed=3):
    rng = random.Random(seed)
    b = ['<defs><clipPath id="gridclip"><rect x="13" y="13" width="328" height="328" rx="10"/></clipPath></defs>', field(rng)]
    for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
        if not (solved or mid): continue
        x, y = GX + c0 * P + 5, GY + r0 * P + 5
        ww, hh = w * P - 10, h * P - 10
        b.append(f'<rect x="{x}" y="{y}" width="{ww}" height="{hh}" rx="6" fill="{TINT[i]}"/>')
        if solved:
            b.append(homestead(i, GX + c0 * P + 0, GY + r0 * P + 0, w * P, h * P, rng))
        b.append(fence(x, y, ww, hh))
    for i, (r0, c0, h, w, n, (nr, nc), mid) in enumerate(RECTS):
        cx, cy = cellxy(nr, nc)
        b.append(stake(cx, cy, n, FACE[i]))
    return f'<svg viewBox="0 0 352 356" width="352" height="356" xmlns="http://www.w3.org/2000/svg">' + "\n".join(b) + "</svg>"

# ---------------- the Western backdrop ----------------
def cloud(x, y, k, cls):
    return f'<g class="{cls}" transform="translate({x} {y}) scale({k})"><path d="M0 22 C-14 22 -16 6 -2 5 C-2 -8 18 -12 24 -1 C32 -10 52 -6 50 8 C62 6 64 22 50 22Z" fill="#fbf3df"/><path d="M0 22 C-14 22 -16 6 -2 5 M50 8 C62 6 64 22 50 22Z" fill="none"/><path d="M4 22H52" stroke="#e7d9b8" stroke-width="5" stroke-linecap="round"/></g>'

def saguaro(x, y, h, k=1):
    w = 22 * k
    s = f'<g transform="translate({x} {y})">'
    s += f'<ellipse cx="2" cy="2" rx="{w*1.3}" ry="4" fill="#7a4e32" opacity=".2"/>'
    s += f'<path d="M-{w/2} 0V-{h}a{w/2} {w/2} 0 0 1 {w} 0V0Z" fill="#6e9a52" {S(2.2)}/><path d="M-{w*.12} 0V-{h-8}M{w*.2} 0V-{h-10}" stroke="#4f7a45" stroke-width="1.4" fill="none"/>'
    s += f'<path d="M-{w/2} -{h*.45}H-{w*1.0}a7 7 0 0 1 -7 -7V-{h*.7}a{w*.3} {w*.3} 0 0 1 {w*.6} 0V-{h*.5}H-{w/2}" fill="#6e9a52" {S(2)}/>'
    s += f'<path d="M{w/2} -{h*.35}H{w*1.0}a7 7 0 0 0 7 -7V-{h*.58}a{w*.3} {w*.3} 0 0 0 -{w*.6} 0V-{h*.4}H{w/2}" fill="#6e9a52" {S(2)}/>'
    s += f'<circle cx="0" cy="-{h+1}" r="3" fill="#e8788a" {S(1)}/></g>'
    return s

def wheel(cx, cy, r):
    s = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#c48e58" {S(2.6)}/><circle cx="{cx}" cy="{cy}" r="{r-5}" fill="#e2b478" {S(1.6)}/>'
    for i in range(8):
        a = i * 45 * math.pi / 180
        s += f'<path d="M{cx} {cy}L{cx+(r-5)*math.cos(a):.1f} {cy+(r-5)*math.sin(a):.1f}" stroke="{O}" stroke-width="2.4"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#8a5a3a" {S(1.8)}/>'
    return s

def wagon(x, y):
    s = f'<g transform="translate({x} {y})">'
    s += '<ellipse cx="72" cy="104" rx="84" ry="7" fill="#7a4e32" opacity=".22"/>'
    s += f'<path d="M-4 66 L-30 88" stroke="{O}" stroke-width="5" stroke-linecap="round"/><path d="M-4 66 L-30 88" stroke="#b47645" stroke-width="2.4" stroke-linecap="round"/>'
    s += f'<path d="M0 68 H148 L140 92 H8Z" fill="#b47645" {S(2.4)}/>'
    for px in (32, 60, 88, 116): s += f'<path d="M{px} 70V91" stroke="{O}" stroke-width="1.3" opacity=".6"/>'
    s += f'<rect x="6" y="64" width="142" height="7" rx="2.5" fill="#d9a764" {S(2)}/>'
    s += f'<path d="M10 64 C10 6 140 6 140 64Z" fill="#f3e8cc" {S(2.5)}/>'
    for px in (34, 58, 82, 106):
        s += f'<path d="M{px} 64C{px-2} 30 {px+0} 16 {px+2} 12" stroke="#b9a57e" stroke-width="1.3" fill="none"/>'
    s += f'<path d="M10 64 C10 6 140 6 140 64" fill="none" stroke="{O}" stroke-width="2.5"/>'
    s += f'<path d="M140 64 C140 44 132 24 120 16 C126 30 126 50 124 64Z" fill="#dccda6" {S(1.6)}/>'
    s += f'<path d="M22 64V36" stroke="#d9574a" stroke-width="3" stroke-linecap="round"/><path d="M22 36l16 5-16 5Z" fill="#d9574a" {S(1.4)}/>'
    s += wheel(34, 94, 20) + wheel(118, 94, 20)
    s += f'<rect x="80" y="54" width="36" height="16" rx="3" fill="#d9574a" {S(1.8)}/><path d="M84 62H112" stroke="#f3e8cc" stroke-width="2"/>'
    s += "</g>"
    return s

def crate(x, y, w, h):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="#c48e58" {S(2.2)}/><path d="M{x+3} {y+3}L{x+w-3} {y+h-3}M{x+w-3} {y+3}L{x+3} {y+h-3}" stroke="{O}" stroke-width="1.4"/><rect x="{x+3}" y="{y+3}" width="{w-6}" height="{h-6}" fill="none" stroke="{O}" stroke-width="1"/>'

def keg(x, y):
    return f'<ellipse cx="{x+15}" cy="{y+44}" rx="17" ry="4" fill="#7a4e32" opacity=".22"/><path d="M{x+2} {y+6}Q{x-3} {y+26} {x+2} {y+44}H{x+28}Q{x+33} {y+26} {x+28} {y+6}Z" fill="#b47645" {S(2.3)}/><ellipse cx="{x+15}" cy="{y+6}" rx="13" ry="4.6" fill="#d9a764" {S(2)}/><path d="M{x+1.5} {y+16}H{x+28.5}M{x+1.5} {y+34}H{x+28.5}" stroke="#4a4a48" stroke-width="3" /><path d="M{x+8} {y+8}V{y+44}M{x+15} {y+10}V{y+44}M{x+22} {y+8}V{y+44}" stroke="{O}" stroke-width=".9" opacity=".55"/>'

def tumbleweed(x, y, r):
    s = f'<g transform="translate({x} {y})" class="tumble"><ellipse cx="3" cy="{r+2}" rx="{r}" ry="3.4" fill="#7a4e32" opacity=".2"/><circle r="{r}" fill="#d9c28a" {S(1.8)}/>'
    for i in range(7):
        a = i * 51
        s += f'<path d="M0 0 Q{r*.7:.1f} {-r*.2:.1f} {r*.95:.1f} {r*.3:.1f}" transform="rotate({a})" stroke="#8a6a3a" stroke-width="1.5" fill="none"/>'
    s += f'<circle r="{r*.55:.1f}" fill="none" stroke="#a88a52" stroke-width="1.3"/></g>'
    return s

def railfence(y, x0=-10, x1=400):
    s = f'<path d="M{x0} {y}H{x1}M{x0} {y+16}H{x1}" stroke="{O}" stroke-width="8" stroke-linecap="round"/><path d="M{x0} {y}H{x1}M{x0} {y+16}H{x1}" stroke="#e2b478" stroke-width="4.2" stroke-linecap="round"/>'
    for px in range(x0 + 14, x1, 52):
        s += f'<rect x="{px-5}" y="{y-12}" width="10" height="46" rx="3" fill="#c48e58" {S(2.2)}/><path d="M{px-1.5} {y-10}V{y+32}" stroke="{O}" stroke-width=".9" opacity=".45"/>'
    return s

def rock(x, y, w, h):
    return f'<ellipse cx="{x+w/2+2}" cy="{y+h}" rx="{w*.6}" ry="3.6" fill="#7a4e32" opacity=".2"/><path d="M{x} {y+h}C{x} {y+h*.3} {x+w*.3} {y} {x+w*.55} {y}C{x+w*.9} {y} {x+w} {y+h*.5} {x+w} {y+h}Z" fill="#c9b9a0" {S(2)}/><path d="M{x+w*.2} {y+h*.6}l{w*.2} -{h*.2}" stroke="{O}" stroke-width="1.1" opacity=".5"/>'

def scene():
    s = []
    # sky: flat soft bands, not too bright
    s.append('<rect width="390" height="844" fill="#8cc1cf"/><rect y="150" width="390" height="180" fill="#9fcdd3"/><rect y="300" width="390" height="140" fill="#b6d8d2"/><rect y="420" width="390" height="120" fill="#d2e2cc"/><rect y="500" width="390" height="120" fill="#ecdcb0"/>')
    # sun
    s.append('<circle cx="318" cy="132" r="62" fill="#f3e1a3" opacity=".55"/><circle cx="318" cy="132" r="40" fill="#f6d77a"/>')
    # drifting clouds
    s.append(cloud(-6, 112, .8, "c1") + cloud(256, 184, .7, "c2") + cloud(150, 40, .6, "c2") + cloud(-20, 236, .8, "c1") + cloud(300, 262, .6, "c2"))
    # far mesas and buttes: a long pale range, tall buttes at the edges, a nearer rust range
    s.append('<path d="M-10 640V560L30 556L44 540H92L108 556H170L184 572H250L262 552H318L330 566H400V640Z" fill="#dcb8a6"/>')
    s.append('<path d="M-10 640V404H36L46 392H84L92 430V640Z" fill="#d6ac9c"/><path d="M-10 404H36L46 392H84L92 404Z" fill="#e3c0ae"/><path d="M60 410V640H92V430L84 392Z" fill="#c99684"/><path d="M-10 470H92M-10 530H92" stroke="#c48d7c" stroke-width="5"/>')
    s.append('<path d="M320 640V316H350L356 300H400V640Z" fill="#d6ac9c"/><path d="M320 316H350L356 300H400V316Z" fill="#e3c0ae"/><path d="M320 316V640H338V330Z" fill="#c99684"/><path d="M320 380H400M320 450H400M320 520H400" stroke="#c48d7c" stroke-width="5"/>')
    s.append('<path d="M-10 640V600L20 592L34 578H84L98 598L140 604L160 620V640Z" fill="#c2846a" stroke="#a96a52" stroke-width="2"/><path d="M-10 618H160" stroke="#b4755c" stroke-width="4"/>')
    s.append('<path d="M230 640V608L262 596L276 580H330L346 596L400 600V640Z" fill="#c2846a" stroke="#a96a52" stroke-width="2"/><path d="M230 620H400" stroke="#b4755c" stroke-width="4"/>')
    # distant plains and dry hills
    s.append('<path d="M-10 640C60 622 120 616 200 624C280 632 330 618 400 628V700H-10Z" fill="#b8b978"/><path d="M-10 664C80 646 160 650 240 658C300 664 350 652 400 656V720H-10Z" fill="#c9c27a"/>')
    # small distant windmill (right) and dry brush
    s.append(f'<g transform="translate(370 688) scale(.85)"><path d="M0 0L-7 0L-2 -44H2L7 0Z" fill="#b9b2a2" {S(1.6)}/><circle cx="0" cy="-46" r="13" fill="#efe3c4" {S(1.6)}/><path d="M0 -46L-12 -34M0 -46L12 -58M0 -46L12 -34M0 -46L-12 -58" stroke="{O}" stroke-width="1.4"/><circle cx="0" cy="-46" r="2.6" fill="#8f8b80" {S(1.2)}/></g>')
    # the big foreground ground
    s.append('<path d="M-10 684C90 674 180 690 260 684C320 680 370 686 400 682V844H-10Z" fill="#e6cb92"/><path d="M-10 720C100 706 190 730 280 720C340 714 380 722 400 720V844H-10Z" fill="#dcbf82"/>')
    # wagon ruts and dust road
    s.append('<path d="M-10 770C80 742 190 760 270 748C330 740 370 744 400 736" fill="none" stroke="#efd9a4" stroke-width="16" stroke-linecap="round"/><path d="M-10 766C80 738 190 756 270 744C330 736 370 740 400 732M-10 776C80 748 190 766 270 754C330 746 370 750 400 742" fill="none" stroke="#c9a868" stroke-width="2" stroke-dasharray="7 6"/>')
    # dry grass tufts
    rng = random.Random(9)
    for i in range(22):
        x, y = rng.uniform(0, 390), rng.uniform(700, 836)
        s.append(f'<path d="M{x:.0f} {y:.0f}l-3 -8M{x:.0f} {y:.0f}l0 -10M{x:.0f} {y:.0f}l3 -8" stroke="#b4a45a" stroke-width="1.8" stroke-linecap="round"/>')
    s.append(saguaro(352, 832, 96, 1.0) + rock(250, 806, 30, 16) + rock(28, 812, 22, 12))
    s.append(wagon(14, 716))
    s.append(keg(196, 778) + crate(226, 796, 26, 26) + crate(196, 826 - 2, 1, 1))
    s.append(tumbleweed(292, 806, 15))
    s.append(railfence(800, -10, 190) if False else "")
    return "".join(s)

CSS = """
.c1{animation:drift 60s linear infinite}.c2{animation:drift 90s linear infinite}
.tumble{animation:roll 12s linear infinite}
.hf-plate{box-shadow:0 3px 0 rgba(122,78,50,.25)}
"""
ORN = f'<svg viewBox="0 0 40 40"><ellipse cx="22" cy="35" rx="11" ry="3" fill="#7a4e32" opacity=".2"/><path d="M19 37V16" stroke="{O}" stroke-width="5.2" stroke-linecap="round"/><path d="M19 37V16" stroke="#c48e58" stroke-width="2.6" stroke-linecap="round"/><rect x="7" y="4" width="26" height="17" rx="4" fill="#c48e58" {S(2.2)}/><rect x="10.5" y="7.2" width="19" height="10.6" rx="2.2" fill="#f5c9a2" {S(1.5)}/><path d="M15 12.4h10M20 8.6V16" stroke="{O}" stroke-width="0"/><text x="20" y="16.2" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="11" fill="#5a3420">6</text></svg>'

def build(solved):
    return page("Claim Stakes", ORN, "#d9574a", scene(), board(solved), "<b>Drag</b> to fence a claim. <b>Tap</b> to pull it up.", CSS, solved)

if __name__ == "__main__":
    open("claim.html", "w", encoding="utf-8").write(build(False))
    open("claim_solved.html", "w", encoding="utf-8").write(build(True))
