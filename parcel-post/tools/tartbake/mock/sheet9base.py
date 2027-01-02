# Tartlet round 7: the full finale tarts first (gameplay slices will be cut from these later).
import sys, math, random
import sheet6 as S6
from sheet6 import G, F, tart2, box, shoot
from tart4 import O, f1, blob, ol
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r7/"
R4 = S6.R4
use, tuse = G.use, G.tuse
GX = GY = 17
WB = 320
CX = CY = GX + WB / 2

# ------------------------------------------------------------ gold leaf: a torn, crinkled flake (3 tries)
def _blobpath(pts):
    n = len(pts)
    d = f"M{f1((pts[-1][0]+pts[0][0])/2)} {f1((pts[-1][1]+pts[0][1])/2)}"
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        d += f"Q{f1(a[0])} {f1(a[1])} {f1((a[0]+b[0])/2)} {f1((a[1]+b[1])/2)}"
    return d + "Z"
def _torn(rng, R, n=22, rough=.28, sx=1.0, sy=.78):
    pts = []
    for i in range(n):
        a = i * 2 * math.pi / n + rng.uniform(-.08, .08)
        r = R * (1 + rng.uniform(-rough, rough) * (1.6 if i % 5 == 0 else 1))
        pts.append((math.cos(a) * r * sx, math.sin(a) * r * sy))
    return pts
def gold(v=0):
    rng = random.Random(100 + v)
    if v == 0:
        pts = _torn(rng, 7)
        s = f'<path d="{_blobpath(pts)}" fill="#d6a53c" stroke="#9a6c1e" stroke-width=".7" stroke-linejoin="round"/>'
        fac = _blobpath([(x * .55 - 1.6, y * .5 - 1.4) for x, y in pts[2:9]] + [(0, 0)])
        s += f'<path d="{fac}" fill="#f2cf72" opacity=".9"/>'
        s += '<path d="M-5.6 2.6Q-1 -.6 5.4 -2.6" fill="none" stroke="#a87a26" stroke-width=".8" stroke-linecap="round"/><path d="M-2 4.4Q0 2.6 2.6 3" fill="none" stroke="#b8882e" stroke-width=".6" stroke-linecap="round"/>'
        return s
    if v == 1:
        pts = _torn(rng, 7.4, rough=.3)
        s = f'<path d="{_blobpath(pts)}" fill="#e0b24a" stroke="#9a6c1e" stroke-width=".7" stroke-linejoin="round"/>'
        half = [(x, y) for x, y in pts if x + y * .4 > .5]
        if len(half) > 2:
            s += f'<path d="{_blobpath(half + [(3, 4), (-1, -5)])}" fill="#b9862c" opacity=".85"/>'
        s += '<path d="M-1.4 -5.6Q1.4 -.4 3.2 4.6" fill="none" stroke="#f6dc8c" stroke-width=".9" stroke-linecap="round"/>'
        s += blob(-3.4, -1.6, 2.4, 1.2, -30, .45, "#fff0b8")
        return s
    s = ""
    for (ox, oy, R) in ((-3.6, -1.6, 4.6), (3.4, 1.4, 3.6), (-.4, 4.8, 2.6)):
        pts = _torn(rng, R, n=14, rough=.34)
        s += f'<path d="{_blobpath([(x + ox, y + oy) for x, y in pts])}" fill="#d9a942" stroke="#9a6c1e" stroke-width=".6" stroke-linejoin="round"/>'
        s += blob(ox - R * .25, oy - R * .25, R * .45, R * .22, -30, .6, "#f6d680")
        s += f'<path d="M{f1(ox-R*.5)} {f1(oy+R*.3)}Q{f1(ox)} {f1(oy-R*.1)} {f1(ox+R*.5)} {f1(oy-R*.2)}" fill="none" stroke="#a87a26" stroke-width=".55"/>'
    return s

# ------------------------------------------------------------ piped cream shapes, top-down
CREAM, CREAM_D, CREAM_L = "#f6e9cc", "#d2b27c", "#fffaf0"
def shell_pipe():
    d = "M0 -9C5.6 -9 8 -3.6 6.4 .6C5 4.4 2 7 0 11C-2 7 -5 4.4 -6.4 .6C-8 -3.6 -5.6 -9 0 -9Z"
    s = f'<path d="{d}" fill="{CREAM}" {ol(1.2)}/>'
    for a in (-5, -2.6, 0, 2.6, 5):
        s += f'<path d="M{a} -7.6Q{a*.7} 0 0 9.6" fill="none" stroke="{CREAM_D}" stroke-width=".9" stroke-linecap="round"/>'
    return s + blob(-3, -5, 2.2, 1.1, -30, .7, CREAM_L)
def swirl_dome():
    s = f'<circle r="10" fill="{CREAM}" {ol(1.2)}/>'
    d = "M0 0"
    for i in range(1, 60):
        t = i / 59 * 3.2 * math.pi
        r = 1 + 8.2 * i / 59
        d += f"L{f1(r*math.cos(t))} {f1(r*math.sin(t))}"
    s += f'<path d="{d}" fill="none" stroke="{CREAM_D}" stroke-width="1.2" stroke-linecap="round"/>'
    return s + blob(-3.6, -4.4, 3, 1.4, -30, .75, CREAM_L)
def star_tip():
    s = ""
    for i in range(6):
        s += f'<g transform="rotate({i*60})"><path d="M0 0C3.4 -2 3.6 -7.4 0 -9.6C-3.6 -7.4 -3.4 -2 0 0Z" fill="{CREAM}" {ol(1.1)}/><path d="M0 -1.4V-8.2" stroke="{CREAM_D}" stroke-width=".9" stroke-linecap="round"/></g>'
    return s + f'<circle r="2.2" fill="{CREAM_L}" stroke="{CREAM_D}" stroke-width=".7"/>'
def bead_border(n=5):
    s = ""
    for i in range(n):
        x = (i - (n - 1) / 2) * 9
        s += f'<g transform="translate({x} 0)"><path d="M-4.6 0C-4.6 -3.4 -1.6 -4.4 .6 -4C4 -3.4 6 -1 7.4 .2C6 1.2 4 3.4 .6 4C-1.6 4.4 -4.6 3.4 -4.6 0Z" fill="{CREAM}" {ol(1.1)}/>'
        s += f'<path d="M-2.4 -1.6Q1 -2.6 4 -.6" fill="none" stroke="{CREAM_L}" stroke-width="1.2" stroke-linecap="round"/></g>'
    return s
def rope(n=5):
    s = ""
    for i in range(n):
        x = (i - (n - 1) / 2) * 8
        s += f'<g transform="translate({x} 0) rotate(-35)"><ellipse rx="3.4" ry="6" fill="{CREAM}" {ol(1.1)}/><path d="M-1.2 -4.4Q1.6 0 -.6 4.4" fill="none" stroke="{CREAM_D}" stroke-width=".9"/></g>'
    return s

# ------------------------------------------------------------ the finale centrepiece: a whipped dome, a showpiece, a name card
def card(text, x, y, rot=-8, k=1.0):
    # after Pudding & Co.'s T.plaque: an ivory card, one brown line, tilted, serif italic lettering in gold
    return (f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})">'
            f'<path d="M-1 5V20" stroke="#8a6a4a" stroke-width="2" stroke-linecap="round"/>'
            f'<rect x="-26" y="-14" width="52" height="22" rx="3" fill="#3a1208" opacity=".22" transform="translate(1.5 2.5)"/>'
            f'<rect x="-26" y="-14" width="52" height="22" rx="3" fill="#f6eedd" stroke="{O}" stroke-width="1.6"/>'
            f'<rect x="-23" y="-11" width="46" height="16" rx="2" fill="none" stroke="#c49a48" stroke-width=".8"/>'
            f'<text y="1.6" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="{11 if len(text) < 8 else 9}" fill="#b0803a">{text}</text></g>')
def dome(r=30):
    s = f'<circle cx="2" cy="4" r="{r+1}" fill="#3a1208" opacity=".22"/><circle r="{r}" fill="{CREAM}" {ol(1.5)}/>'
    for j in range(5):
        rr = r * (1 - j * .19)
        s += f'<path d="M{f1(-rr*.95)} {f1(rr*.2)}A{f1(rr)} {f1(rr)} 0 1 1 {f1(rr*.2)} {f1(rr*.97)}" fill="none" stroke="{CREAM_D}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>'
    s += blob(-r * .38, -r * .45, r * .36, r * .17, -35, .75, CREAM_L)
    return s
def centrepiece(kind, x, y, label="Tartlet"):
    s = f'<g transform="translate({x} {y})">{dome(30)}'
    if kind == "strawberry":
        for i in range(5):
            a = -50 + i * 25
            s += f'<g transform="rotate({a}) translate(0 -2)">{use("sbh%d" % i, "STRAW_SIL", 0, -11, 180, .95)}</g>'
    elif kind == "mango":
        s += f'<g transform="scale(.9)">{G.mango_rose(1)}</g>'
    elif kind == "raspberry":
        for i, (dx, dy) in enumerate(((0, -6), (-9, 3), (9, 3), (0, 10), (-5, -14))):
            s += use("rsp%d" % i, "RASP_SIL", dx, dy, i * 40, .72)
    elif kind == "gold":
        s += f'<g transform="scale(2.2)">{gold(0)}</g>'
    s += "</g>" + card(label, x + 34, y - 30, -8, 1.0)
    return s

# ------------------------------------------------------------ the seven finales
def medallion(b, hi, r=132):
    return (f'<circle cx="{CX+2}" cy="{CY+3}" r="{r+2}" fill="#5a3420" opacity=".18"/><circle cx="{CX}" cy="{CY}" r="{r}" fill="{b}" stroke="{O}" stroke-width="1.6"/>'
            f'<ellipse cx="{CX-46}" cy="{CY-58}" rx="60" ry="26" fill="{hi}" opacity=".2" transform="rotate(-35 {CX-46} {CY-58})"/>')
def custard():
    return (f'<rect x="{GX-6}" y="{GY-6}" width="{WB+12}" height="{WB+12}" fill="#fbe6a4"/>'
            f'<ellipse cx="{CX-70}" cy="{CY-90}" rx="90" ry="40" fill="#fff6d2" opacity=".5"/>')
def border(pid, sil, k, n, inset=16, rot_in=True, spin=0):
    pts, L = G._rr_points(GX + inset, GY + inset, WB - 2 * inset, WB - 2 * inset, 26, n)
    s = ""
    for i, (x, y, nx, ny, _) in enumerate(pts):
        a = math.degrees(math.atan2(-ny, -nx)) - 90 if rot_in else i * spin
        s += use(pid[i % len(pid)], sil, x, y, a, k)
    return s
def rings(pids, sil, spec, rng, orient="in"):
    s = ""
    for r, nn, kk in spec:
        off = rng.uniform(0, 1)
        for i in range(nn):
            a = (i + off) * 2 * math.pi / nn
            rot = {"in": math.degrees(a) + 90, "out": math.degrees(a) - 90, "any": rng.uniform(0, 360)}[orient]
            s += use(pids[i % len(pids)], sil, CX + r * math.cos(a), CY + r * math.sin(a), rot, kk)
    return s
def corners(tid, k=2.2):
    return "".join(tuse(tid, GX + 40 + qx * (WB - 80), GY + 40 + qy * (WB - 80), qx * 40 + qy * 20, k) for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)))

def apricot():
    # a deeper apricot wedge with a rosy blush edge, so peach stands off the custard
    return G.peach_w(0).replace("#fcbf6c", "#f59a3e").replace("#ffd88e", "#ffc064").replace("#f6b486", "#f2a05a").replace("#f7a276", "#e8704e").replace("#f08a6a", "#d8503e")
ACC = {  # a second fruit for each tart
    "strawberry": ("blu", "BLUE_SIL", 8), "blueberry": ("rsp", "RASP_SIL", 6), "raspberry": ("blu", "BLUE_SIL", 8),
    "kiwi": ("sbh", "STRAW_SIL", 5), "blackberry": ("rsp", "RASP_SIL", 6), "mango": ("rsp", "RASP_SIL", 6), "peach": ("rsp", "RASP_SIL", 6)}
def accent_ring(kind, r, n, k, rng):
    pre, sil, m = ACC[kind]
    return rings(["%s%d" % (pre, i) for i in range(m)], sil, ((r, n, k),), rng, "in" if pre == "sbh" else "any")
def cluster(kind, x, y, k, rng):
    pre, sil, m = ACC[kind]
    s = ""
    for i, (dx, dy) in enumerate(((-7, 4), (7, 4), (0, -7))):
        s += use("%s%d" % (pre, i % m), sil, x + dx * k, y + dy * k, rng.uniform(0, 360) if pre != "sbh" else i * 120 + 180, k * (.9 if pre != "sbh" else .75))
    return s
def cream_ring(r, n, k, rng):
    return "".join(tuse("t_ros", CX + r * math.cos(i * 2 * math.pi / (n * 2 // 3)), CY + r * math.sin(i * 2 * math.pi / (n * 2 // 3)), 0, k * .78) for i in range(n * 2 // 3))
    s = ""
    for i in range(n):
        a = i * 2 * math.pi / n
        s += f'<g transform="translate({f1(CX + r*math.cos(a))} {f1(CY + r*math.sin(a))}) rotate({f1(math.degrees(a)+90)}) scale({k})"><path d="M-4.6 0C-4.6 -3.4 -1.6 -4.4 .6 -4C4 -3.4 6 -1 7.4 .2C6 1.2 4 3.4 .6 4C-1.6 4.4 -4.6 3.4 -4.6 0Z" fill="#3a1208" opacity=".2" transform="translate(1 1.6)"/><path d="M-4.6 0C-4.6 -3.4 -1.6 -4.4 .6 -4C4 -3.4 6 -1 7.4 .2C6 1.2 4 3.4 .6 4C-1.6 4.4 -4.6 3.4 -4.6 0Z" fill="{CREAM}" {ol(1.1)}/><path d="M-2.4 -1.6Q1 -2.6 4 -.6" fill="none" stroke="{CREAM_L}" stroke-width="1.2" stroke-linecap="round"/></g>'
    return s
def corners2(kind, rng, k=2.0):
    s = ""
    for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
        s += tuse("t_rosb", x, y, qx * 40, k) if (qx == qy or kind in ("kiwi", "mango", "peach")) else cluster(kind, x, y, 1.15, rng)
    return s
NAME = {"strawberry": "Strawberry", "blueberry": "Blueberry", "raspberry": "Raspberry", "kiwi": "Kiwi", "blackberry": "Blackberry", "mango": "Mango", "peach": "Peach"}
def showpiece(kind, rng):
    s = f'<g transform="translate({CX} {CY})">'
    if kind == "mango":
        return s + dome(38) + f'<g transform="scale(1.2)">{G.mango_rose(1)}</g><g transform="translate(8 -6) scale(1.6)">{gold(0)}</g></g>'
    s += dome(36)
    if kind == "strawberry":
        for i in range(5):
            s += f'<g transform="rotate({-50 + i*25}) translate(0 -2)">{use("sbh%d" % i, "STRAW_SIL", 0, -17, 180, 1.5)}</g>'
        s += f'<g transform="translate(2 -6) scale(1.6)">{gold(0)}</g>'
    elif kind in ("raspberry", "blueberry", "blackberry"):
        pre, sil = {"raspberry": ("rsp", "RASP_SIL"), "blueberry": ("blu", "BLUE_SIL"), "blackberry": ("blk", "BLACK_SIL")}[kind]
        kk = {"raspberry": .9, "blueberry": 1.3, "blackberry": .9}[kind]
        for i, (dx, dy) in enumerate(((0, -7), (-11, 4), (11, 4), (0, 13), (-6, -17))):
            s += use("%s%d" % (pre, i), sil, dx * kk / .9, dy * kk / .9, i * 40, kk)
        if kind != "raspberry": s += f'<g transform="translate(6 -4) scale(1.7)">{gold(0)}</g>'
    elif kind == "kiwi":
        for i in range(4):
            s += use("kwh6", "KIWI_H_SIL", 0, 0, i * 90 + 45, 1.1)
        s += use("sbh0", "STRAW_SIL", 0, 0, 200, 1.1)
    elif kind == "peach":
        s += f'<g transform="scale(1.0)">{G.rose_rings(0, 0, 27, .62, rng, pid="pw7", sil="PW_SIL", r0=6, dr=11, gap=17)}</g>'
    return s + "</g>"

def peach_scales(rng, x0=GX - 10, y0=GY - 6, x1=GX + WB + 30, y1=GY + WB + 30):
    # peach: overlapping five-slice fans laid like scales (the mango is a rose; the peach is a scale pattern)
    out, j, y = [], 0, y0
    while y < y1:
        x = x0 + (21 if j % 2 else 0)
        while x < x1:
            for i2 in range(5):
                aa = -44 + i2 * 22 + rng.uniform(-4, 4)
                out.append(f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(aa)}) translate(0 -15)"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{G.PW_SIL}</g><use href="#{"pw8" if (i2 + j) % 3 else "pw7"}"/></g>')
            x += 42
        y += 23; j += 1
    return "".join(out)
def corner_fill(kind, rng):
    # mango: a small mango rose in each corner; peach: a small fan of peach slices with a rosette
    s = ""
    for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        x, y = GX + 36 + qx * (WB - 72), GY + 36 + qy * (WB - 72)
        if kind == "mango":
            s += f'<g transform="translate({x} {y}) scale(.9)"><circle r="24" fill="#3a1208" opacity=".2" transform="translate(1.5 2.5)"/>{G.mango_rose(qx + 2 * qy)}</g>'
        else:
            ang = math.degrees(math.atan2(CY - y, CX - x)) + 90 + 180
            for i2 in range(5):
                aa = ang - 44 + i2 * 22
                s += f'<g transform="translate({x} {y}) rotate({f1(aa)}) translate(0 -13) scale(.95)"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{G.PW_SIL}</g><use href="#pw8"/></g>'
            s += tuse("t_rosb", x, y, 0, 1.5)
    return s
def finale(kind, centre=True):
    rng = random.Random("f7" + kind)
    b, d_, hi = G.GLAZE[kind]
    if kind == "blackberry": b, hi = "#8e3a6c", "#d8a0c4"
    if kind == "raspberry": b, hi = "#ee9aae", "#ffdce4"
    s = custard()
    SB = ["sbh%d" % i for i in range(5)]
    RS = ["rsp%d" % i for i in range(6)]
    if kind == "strawberry":
        s += medallion(b, hi, 138)
        s += border(SB, "STRAW_SIL", 1.3, 30)
        s += rings(SB, "STRAW_SIL", ((112, 18, 1.5), (62, 11, 1.3)), rng)
        s += accent_ring(kind, 86, 22, 1.25, rng)
    elif kind == "blueberry":
        s += medallion(b, hi, 138)
        s += border(["blu%d" % i for i in range(8)], "BLUE_SIL", 1.35, 42, inset=14, rot_in=False, spin=53)
        items = [(124 * math.sqrt(rng.random()), rng.uniform(0, 2 * math.pi)) for _ in range(900)]
        items.sort(key=lambda t: -t[0]); placed = []
        for r, a in items:
            if 80 < r < 100: continue          # leave a lane for the raspberry band
            x, y = CX + r * math.cos(a), CY + r * math.sin(a)
            k = 1.35 + .4 * (1 - r / 124)
            if all(math.hypot(x - px, y - py) > 10.4 * (k + pk) * .5 for px, py, pk in placed): placed.append((x, y, k))
        s += "".join(use("blu%d" % (i % 8), "BLUE_SIL", x, y, rng.uniform(0, 360), k) for i, (x, y, k) in enumerate(placed))
        s += f'<circle cx="{CX}" cy="{CY}" r="134" fill="none" stroke="#141a44" stroke-width="12" opacity=".18"/>'
        s += accent_ring(kind, 90, 22, 1.2, rng)
    elif kind == "raspberry":
        s += medallion(b, hi, 138)
        s += border(RS, "RASP_SIL", 1.2, 38, rot_in=False, spin=47)
        s += rings(RS, "RASP_SIL", ((114, 21, 1.45), (54, 10, 1.4)), rng, "any")
        s += accent_ring(kind, 84, 20, 1.4, rng)
        s += cream_ring(99, 30, 1.15, rng)
    elif kind == "kiwi":
        s += medallion(b, hi, 138)
        pts, L = G._rr_points(GX + 10, GY + 10, WB - 20, WB - 20, 26, 38)
        for i, (x, y, nx, ny, _) in enumerate(pts):
            s += use("kwh6", "KIWI_H_SIL", x - nx * 2, y - ny * 2, math.degrees(math.atan2(ny, nx)) - 90, 1.3)
        # shingled: each slice overlaps the one before it round the ring
        for r, nn, kk in ((112, 20, 1.3), (60, 12, 1.15)):
            for i in range(nn):
                a = i * 2 * math.pi / nn
                s += use("kw%d" % (i % 5), "KIWI_SIL", CX + r * math.cos(a), CY + r * math.sin(a), rng.uniform(0, 360), kk)
        s += accent_ring(kind, 86, 18, 1.2, rng)
    elif kind == "blackberry":
        s += medallion(b, hi, 138)
        s += border(["rsp%d" % i for i in range(6)], "RASP_SIL", 1.2, 38, inset=15, rot_in=False, spin=47)
        s += rings(["blk%d" % i for i in range(6)], "BLACK_SIL", ((114, 20, 1.5), (56, 10, 1.45)), rng, "out")
        s += accent_ring(kind, 85, 20, 1.3, rng)
    elif kind == "mango":
        s += medallion(b, hi, 138)
        s += border(["mgc0"], "MC_SIL", .72, 40, inset=13)
        S6._c[0] += 1; cid = f"mm{S6._c[0]}"
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="128"/></clipPath><g clip-path="url(#{cid})">{G.rose_rings(CX, CY, 132, 1.7, rng, r0=4, dr=9.6, gap=17)}</g>'
        s += cream_ring(130, 34, 1.5, rng)
    elif kind == "peach":
        s += medallion(b, hi, 138)
        s += border(["pw7"], "PW_SIL", .78, 40, inset=14)
        S6._c[0] += 1; cid = f"pp{S6._c[0]}"
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="128"/></clipPath><g clip-path="url(#{cid})">{peach_scales(rng)}</g>'
        s += accent_ring(kind, 96, 24, 1.15, rng)
        s += cream_ring(130, 34, 1.5, rng)
    s += corners2(kind, rng) if kind not in ("mango", "peach") else corner_fill(kind, rng)
    if centre:
        s += showpiece(kind, rng)
        s += card(NAME[kind], CX + 40, CY - 38, -8, 1.0)
    return s
def finale_board(kind, centre=False):
    sh, cd = G.square_shell(352, 356, GX, GY, 5, 64)
    S6._c[0] += 1
    cid = f"fb{S6._c[0]}"
    return (sh + f'<clipPath id="{cid}"><path d="{cd}"/></clipPath><g clip-path="url(#{cid})">{finale(kind, centre)}</g>'
            f'<path d="{cd}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".3"/>')

CENTRE = {"strawberry": True, "raspberry": True, "mango": True}
def sheet():
    W = 1340
    s = ""
    y = 30
    s += f'<text x="20" y="{y}" class="h">Tartlet finales, round 7: a full tart for every fruit, true phone size. The bar is Pudding &amp; Co.&apos;s finished tart (left).</text>'
    y += 14
    cells = ["ref", "strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]
    for i, k in enumerate(cells):
        col, rowi = i % 4, i // 4
        x, yy = 20 + col * 330, y + rowi * 372
        if k == "ref":
            s += f'<svg x="{x}" y="{yy}" width="316" height="320" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
            s += f'<text x="{x}" y="{yy+340}" class="s">Pudding &amp; Co. finished tart (the bar)</text>'
        else:
            s += f'<svg x="{x}" y="{yy}" width="316" height="320" viewBox="0 0 352 356">{finale_board(k, True)}</svg>'
            s += f'<text x="{x}" y="{yy+340}" class="s">{k}</text>'
    y += 2 * 372 + 20
    s += f'<text x="20" y="{y}" class="h">Gold leaf, three tries: drawn 6x, then at true size on a rosette</text>'
    for v in range(3):
        x = 20 + v * 300
        s += box(x, y + 14, 130, 130, f'<g transform="translate(65 65) scale(6)">{gold(v)}</g>')
        s += box(x + 140, y + 14, 130, 130, f'<rect width="130" height="130" fill="#b3203a"/>' + tuse("t_ros", 65, 65, 0, 3.0) + f'<g transform="translate(65 64) scale(1.9)">{gold(v)}</g>' + tuse("t_ros", 28, 104, 0, 1.6) + f'<g transform="translate(28 103) scale(.9)">{gold(v)}</g>')
        s += f'<text x="{x}" y="{y+162}" class="s">{["A: one flake, a fold crease, a lit facet", "B: folded over, the turned half darker", "C: three small torn scraps"][v]}</text>'
    y += 190
    s += f'<text x="20" y="{y}" class="h">Piped cream, top-down: drawn 4x, then at true size on fruit</text>'
    shapes = [("rosette", G.rosette(), "raspberry"), ("shell", shell_pipe(), "blueberry"), ("swirl dome", swirl_dome(), "kiwi"), 
              ("teardrop beads", bead_border(), "mango"), ("rope twist", rope(), "strawberry")]
    for i, (name, art, fr) in enumerate(shapes):
        x = 20 + i * 218
        s += box(x, y + 14, 100, 100, f'<g transform="translate(50 50) scale(4)">{art}</g>')
        inner = f'<g transform="translate(32 34) scale(1.7)">{art}</g><g transform="translate(70 76) scale(1.7) rotate(30)">{art}</g>'
        s += f'<g transform="translate({x+106} {y+14})">{S6.slice_(fr, 100, 100, 1.0, 7, inner)}</g>'
        s += f'<text x="{x}" y="{y+132}" class="s">{name}</text>'
    y += 160
    s += f'<text x="20" y="{y}" class="h">Finale centrepieces (2x): a whipped dome, a showpiece, a name card after Pudding &amp; Co.&apos;s plaque</text>'
    for i, k in enumerate(("strawberry", "mango", "raspberry", "gold")):
        x = 20 + i * 330
        s += box(x, y + 14, 300, 200, f'<rect width="300" height="200" fill="#fbe6a4"/><g transform="translate(150 112) scale(2)"><g transform="translate({-CX} {-CY-4})">{centrepiece(k, CX, CY + 4)}</g></g>')
        s += f'<text x="{x}" y="{y+232}" class="s">{["fanned strawberry", "mango rose", "raspberry cluster", "gold leaf"][i]}</text>'
    y += 256
    # proof: gameplay slices cut straight out of a finished tart
    s += f'<text x="20" y="{y}" class="h">Proof: gameplay slices cut straight out of the strawberry finale (true phone size)</text>'
    art = finale("strawberry", False)
    for j, (ox, oy, w, h) in enumerate(((GX + 64 * 0, GY + 64 * 1, 128, 64 * 2), (GX + 64 * 2, GY + 64 * 2, 128, 128), (GX + 64 * 3, GY, 64, 128))):
        S6._c[0] += 1
        cid = f"cut{S6._c[0]}"
        x = 20 + j * 170
        s += (f'<g transform="translate({x} {y+16})"><rect x="1.5" y="2.5" width="{w-7}" height="{h-7}" rx="7" fill="#5a3420" opacity=".24"/>'
              f'<clipPath id="{cid}"><rect width="{w-7}" height="{h-7}" rx="7"/></clipPath><g clip-path="url(#{cid})"><g transform="translate({-ox-3.5} {-oy-3.5})">{art}</g></g>'
              f'<rect width="{w-7}" height="{h-7}" rx="7" fill="none" stroke="{O}" stroke-width="2.4"/></g>')
        s += f'<text x="{x}" y="{y+160}" class="s">{["2x2 from the left edge", "2x2 from the centre", "1x2 from the top edge"][j]}</text>'
    y += 180
    H = y
    css = "text.h{font:700 19px Arial;fill:#5a3420}text.s{font:12px Arial;fill:#7a5a40}"
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,600&display=swap" rel="stylesheet"><style>html,body{{margin:0;background:#e9dfd0}}{css}</style></head><body>'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="display:block"><style>{css}</style><rect width="{W}" height="{H}" fill="#e9dfd0"/>{G.defs()[:-7]}<g id="pw7">{apricot()}</g></defs>{s}</svg></body></html>'), W, H

if __name__ == "__main__":
    import os
    os.makedirs(D, exist_ok=True)
    html, W, H = sheet()
    open(D + "sheet7.html", "w", encoding="utf-8").write(html)
    shoot([("file:///" + D + "sheet7.html", D + "sheet7.png")], W, H)
    print("ok", W, H)
