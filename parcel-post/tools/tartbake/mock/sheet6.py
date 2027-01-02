import sys, math, random, base64, time
import tart4 as F
import tart5 as G
from tart4 import grp, shadow
import tart2
from common import RECTS
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r6/"
R4 = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r4/"
O = F.O
KINDS = G.KINDS

def piece(kind, v):
    return {"strawberry": F.straw_half, "raspberry": F.rasp, "blueberry": F.blue, "kiwi": lambda v: F.kiwi(v if v < 2 else 6),
            "blackberry": F.black, "peach": G.peach_w, "mango": G.mango_rose}[kind](v)
SIL = {"strawberry": F.STRAW_SIL, "raspberry": F.RASP_SIL, "blueberry": F.BLUE_SIL, "kiwi": F.KIWI_SIL,
       "blackberry": F.BLACK_SIL, "peach": G.PW_SIL, "mango": G.ROSE_SIL}
HERO_K = {"strawberry": 6.6, "raspberry": 7.6, "blueberry": 10, "kiwi": 6.8, "blackberry": 7.2, "peach": 5.8, "mango": 4.4}

def box(x, y, w, h, inner, bg="#faeab4"):
    return (f'<g transform="translate({x} {y})"><rect width="{w}" height="{h}" rx="10" fill="{bg}" stroke="#d8c3a0" stroke-width="1.5"/>'
            f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" overflow="hidden">{inner}</svg></g>')
_c = [0]
def slice_(kind, w, h, k=1.0, rx=7, extra=""):
    _c[0] += 1
    cid = f"cl{_c[0]}"
    s = f'<rect x="1.5" y="2.5" width="{w}" height="{h}" rx="{rx}" fill="#5a3420" opacity=".24"/>'
    s += f'<clipPath id="{cid}"><rect width="{w}" height="{h}" rx="{rx}"/></clipPath><g clip-path="url(#{cid})">{G.field(kind, w, h, k, seed=_c[0])}{extra}</g>'
    s += f'<rect width="{w}" height="{h}" rx="{rx}" fill="none" stroke="{O}" stroke-width="2.4"/>'
    s += f'<rect x="1.5" y="1.5" width="{w-3}" height="{h-3}" rx="{rx-1.5}" fill="none" stroke="#fff5d8" stroke-width=".9" opacity=".5"/>'
    return s

def row(kind, y):
    s = f'<text x="20" y="{y+4}" class="h">{kind}</text>'
    F.SW = .42
    s += box(20, y + 14, 170, 170, grp(piece(kind, 0), 85, 85, 0, HERO_K[kind] * .7))
    F.SW = 1.0
    x = 210
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 64, 128)}</g><text x="{x}" y="{y+164}" class="s">1x2</text>'
    x += 84
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 128, 128)}</g><text x="{x}" y="{y+164}" class="s">2x2 (true phone size)</text>'
    x += 150
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 35, 35, .72)}</g>'
    s += f'<g transform="translate({x+48} {y+20})">{slice_(kind, 35, 70, .72)}</g><text x="{x}" y="{y+106}" class="s">9x9 cell, 1x2</text>'
    s += f'<g transform="translate({x+100} {y+20})">{slice_(kind, 320, 64)}</g><text x="{x+100}" y="{y+100}" class="s">1x5</text>'
    s += f'<g transform="translate({x+100} {y+110})">{slice_(kind, 192, 64)}</g><text x="{x+300}" y="{y+150}" class="s">1x3</text>'
    return s

# ------------------------------------------------------------ a 5x5 board with toppings in one of three places
def beads(w, h, rng):
    s, st = "", 7.2
    for (ax, ay, bx, by) in ((5, 5, w - 5, 5), (w - 5, 5, w - 5, h - 5), (w - 5, h - 5, 5, h - 5), (5, h - 5, 5, 5)):
        L = math.hypot(bx - ax, by - ay); n = max(1, int(L / st))
        for i in range(n):
            x, y = ax + (bx - ax) * i / n, ay + (by - ay) * i / n
            s += f'<circle cx="{F.f1(x)}" cy="{F.f1(y)}" r="3" fill="#fbf3e2" stroke="{O}" stroke-width=".9"/><circle cx="{F.f1(x-.9)}" cy="{F.f1(y-1)}" r="1" fill="#fff" opacity=".8"/>'
    return s
def flourish(w, h, rng):
    s = G.sugar_dust(w, h, rng.randrange(999), .55)
    spots = [(rng.uniform(10, w - 10), rng.uniform(10, h - 10)) for _ in range(max(2, int(w * h / 2600)))]
    for i, (x, y) in enumerate(spots):
        t = ["t_gold%d" % (i % 3), "t_alm"][i % 2]
        s += G.tuse(t, x, y, rng.uniform(0, 360), .9 if t != "t_choc" else .8)
    return s
def board(mode, n=5, gx=17, gy=17, p=64, inset=3.5, state="solved"):
    sh, cd = G.square_shell(352, 356, gx, gy, n, p)
    b = sh
    import tart3
    b += tart3.grid_dash(n, gx, gy, p, 2.2, "7 6")
    rng = random.Random(5)
    rosettes = ""
    for i, (r0, c0, h, w, num, (nr, nc), mid) in enumerate(RECTS):
        if state == "solved" or (state == "mid" and mid):
            ww, hh = w * p - 2 * inset, h * p - 2 * inset
            extra = beads(ww, hh, rng) if mode == "border" else flourish(ww, hh, rng) if mode == "win" else ""
            b += f'<g transform="translate({gx + c0*p + inset} {gy + r0*p + inset})">{slice_(KINDS[i], ww, hh, 1.0, 7, extra)}</g>'
            if mode == "rosette":
                # the rosette sits in the slice's top-left cell corner, away from the plaque
                px, py = gx + c0 * p + inset + 19, gy + r0 * p + inset + 19
                if (r0, c0) == (nr, nc): px, py = gx + (c0 + 1) * p - 19, gy + (r0 + 1) * p - 19
                rosettes += G.tuse("t_ros", px, py, rng.uniform(0, 45), 1.75)
    b += rosettes
    for i, (r0, c0, h, w, num, (nr, nc), mid) in enumerate(RECTS):
        b += tart2.plaque(gx + nc * p + p / 2, gy + nr * p + p / 2, num, .8)
    return b


# ------------------------------------------------------------ the WIN: one fruit takes over the whole tart, designed for the board
def beadring(cx, cy, r, n, rad=3.6):
    o = ""
    for i in range(n):
        a = i * 2 * math.pi / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        o += f'<circle cx="{x+1:.1f}" cy="{y+1.6:.1f}" r="{rad}" fill="#3a1208" opacity=".22"/>'
    for i in range(n):
        a = i * 2 * math.pi / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad}" fill="#f8ecd4" stroke="{O}" stroke-width="1"/><circle cx="{x-1.1:.1f}" cy="{y-1.2:.1f}" r="{rad*.34:.1f}" fill="#fff" opacity=".85"/>'
    return o
def win_design(kind, gx=17, gy=17, n=5, p=64):
    """Composed like a Pudding & Co. finished cake: one glazed medallion with a focal centre, open custard round it, a framing border."""
    W = n * p
    cx, cy = gx + W / 2, gy + W / 2
    rng = random.Random(kind)
    b, d_, hi = G.GLAZE[kind]
    s = f'<rect x="{gx-6}" y="{gy-6}" width="{W+12}" height="{W+12}" fill="#fbe6a4"/>'
    s += f'<ellipse cx="{cx-70}" cy="{cy-90}" rx="90" ry="40" fill="#fff6d2" opacity=".5"/>'
    # the glazed medallion
    s += f'<circle cx="{cx+2}" cy="{cy+3}" r="134" fill="#5a3420" opacity=".18"/><circle cx="{cx}" cy="{cy}" r="132" fill="{b}" stroke="{O}" stroke-width="1.6"/>'
    s += f'<ellipse cx="{cx-46}" cy="{cy-58}" rx="60" ry="26" fill="{hi}" opacity=".2" transform="rotate(-35 {cx-46} {cy-58})"/>'
    if kind == "strawberry":
        sid, sil = "sbh", "STRAW_SIL"
        # the border along the crust: halves laid head to tail
        pts, L = G._rr_points(gx + 16, gy + 16, W - 32, W - 32, 26, 34)
        for i, (x, y, nx, ny, _) in enumerate(pts):
            s += G.use(f"{sid}{i % 5}", sil, x, y, math.degrees(math.atan2(-ny, -nx)) - 90, 1.45)
        for r, nn, kk in ((108, 19, 1.7), (76, 15, 1.5), (46, 10, 1.25), (20, 6, 1.0)):
            off = rng.uniform(0, 1)
            for i in range(nn):
                a = (i + off) * 2 * math.pi / nn
                s += G.use(f"{sid}{i % 5}", sil, cx + r * math.cos(a), cy + r * math.sin(a), math.degrees(a) + 90, kk)
    else:
        pts, L = G._rr_points(gx + 10, gy + 10, W - 20, W - 20, 26, 40)
        for i, (x, y, nx, ny, _) in enumerate(pts):
            s += G.use("kwh6", "KIWI_H_SIL", x - nx * 2, y - ny * 2, math.degrees(math.atan2(ny, nx)) - 90, 1.35)
        for r, nn, kk in ((106, 17, 1.5), (72, 12, 1.32), (40, 7, 1.12)):
            off = rng.uniform(0, 1)
            for i in range(nn):
                a = (i + off) * 2 * math.pi / nn
                s += G.use(f"kw{i % 5}", "KIWI_SIL", cx + r * math.cos(a), cy + r * math.sin(a), rng.uniform(0, 360), kk)
    # the corners of open custard: one cream rosette topped with a raspberry each
    for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        s += G.tuse("t_rosb", gx + 40 + qx * (W - 80), gy + 40 + qy * (W - 80), qx * 40 + qy * 20, 2.2)
    s += G.tuse("t_rosb", cx, cy, 0, 3.1)
    return s
def win_board(kind, reveal=None, numbers_op=0.0):
    """reveal=None: the finished win tart. reveal=R: the takeover sweeping in from the top-left corner to radius R."""
    gx = gy = 17
    sh, cd = G.square_shell(352, 356, gx, gy, 5, 64)
    out = sh
    _c[0] += 1
    cid = f"wb{_c[0]}"
    out += f'<clipPath id="{cid}"><path d="{cd}"/></clipPath>'
    if reveal is None:
        out += f'<g clip-path="url(#{cid})">{win_design(kind)}</g>'
    else:
        out += board_inner()
        _c[0] += 1
        rid = f"rv{_c[0]}"
        out += f'<clipPath id="{rid}"><circle cx="{gx}" cy="{gy}" r="{reveal}"/></clipPath>'
        out += f'<g clip-path="url(#{cid})"><g clip-path="url(#{rid})">{win_design(kind)}</g>'
        out += f'<circle cx="{gx}" cy="{gy}" r="{reveal+3}" fill="none" stroke="{G.GLAZE[kind][0]}" stroke-width="8" opacity=".35"/><circle cx="{gx}" cy="{gy}" r="{reveal}" fill="none" stroke="{O}" stroke-width="1.4" opacity=".5"/></g>'
        out += f'<g opacity="{numbers_op}">' + "".join(tart2.plaque(gx + nc * 64 + 32, gy + nr * 64 + 32, num, .8) for (r0, c0, h, w, num, (nr, nc), mid) in RECTS) + "</g>"
    out += f'<path d="{cd}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".3"/>'
    return out
def board_inner(gx=17, gy=17, p=64, inset=3.5):
    b = ""
    for i, (r0, c0, h, w, num, (nr, nc), mid) in enumerate(RECTS):
        ww, hh = w * p - 2 * inset, h * p - 2 * inset
        b += f'<g transform="translate({gx + c0*p + inset} {gy + r0*p + inset})">{slice_(KINDS[i], ww, hh, 1.0, 7)}</g>'
    return b

def round_tart(cx=400, cy=400, R=262, toppings=True):
    s = f'<rect width="800" height="800" fill="#e5cfcb"/>'
    s += tart2.plate(cx, cy, 385, 385)
    sh, cd = G.round_shell(cx, cy, R - 14)
    s += sh
    Rw = R - 15
    N = len(KINDS)
    for i, kind in enumerate(KINDS):
        a0 = -math.pi / 2 + i * 2 * math.pi / N; a1 = a0 + 2 * math.pi / N
        path = f"M{cx} {cy}L{cx+Rw*math.cos(a0):.1f} {cy+Rw*math.sin(a0):.1f}A{Rw} {Rw} 0 0 1 {cx+Rw*math.cos(a1):.1f} {cy+Rw*math.sin(a1):.1f}Z"
        s += f'<clipPath id="w{i}"><path d="{path}"/></clipPath><g clip-path="url(#w{i})"><g transform="translate({cx-Rw} {cy-Rw})">{G.field(kind, 2*Rw, 2*Rw, 1.0, seed=i)}</g></g>'
    # the lip shadow falls over the fruit too
    s += f'<circle cx="{cx}" cy="{cy}" r="{Rw-3}" fill="none" stroke="#5a3420" stroke-width="7" opacity=".16"/><circle cx="{cx}" cy="{cy}" r="{Rw}" fill="none" stroke="{O}" stroke-width="2"/>'
    if toppings:
        for j in range(N):
            a = -math.pi / 2 + j * 2 * math.pi / N
            # a piped cream line along each seam, so the fruits meet softly instead of at a hard edge
            for q in range(5, int(Rw / 6.6)):
                rr = q * 6.6
                s += f'<circle cx="{cx + rr*math.cos(a) + 1:.1f}" cy="{cy + rr*math.sin(a) + 1.6:.1f}" r="3.4" fill="#3a1208" opacity=".22"/>'
            for q in range(5, int(Rw / 6.6)):
                rr = q * 6.6
                s += f'<circle cx="{cx + rr*math.cos(a):.1f}" cy="{cy + rr*math.sin(a):.1f}" r="3.4" fill="#f8ecd4" stroke="{O}" stroke-width=".9"/><circle cx="{cx + rr*math.cos(a) - 1:.1f}" cy="{cy + rr*math.sin(a) - 1.1:.1f}" r="1.1" fill="#fff" opacity=".8"/>'
        for j in range(N):
            a = -math.pi / 2 + j * 2 * math.pi / N
            rr = Rw * .64
            s += G.tuse("t_rosb", cx + rr * math.cos(a), cy + rr * math.sin(a), j * 23, 1.9)
        s += G.tuse("t_ros", cx, cy, 10, 2.6)

    return s

def sheet():
    W = 1340
    top = 380
    RH = 200
    y_top = top + len(KINDS) * RH
    H = y_top + 330 + 420 + 440 + 850
    s = f'<rect width="{W}" height="{H}" fill="#e9dfd0"/>'
    s += '<text x="20" y="30" class="h">Quality bar: Pudding &amp; Co. toppings (art.js, drawn 4x) and its tart shell at the win</text>'
    s += f'<image href="{R4}pud_top.png" x="20" y="44" width="960" height="252"/>'
    s += f'<svg x="1000" y="44" width="320" height="320" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
    for i, k in enumerate(KINDS): s += row(k, top + i * RH)
    y = y_top
    s += f'<text x="20" y="{y+10}" class="h">Topping trials: drawn 4x, then at true phone size on a 2x2 slice</text>'
    items = [("t_ros", "vanilla cream rosette", "raspberry"), ("t_rosb", "rosette + glossy raspberry", "kiwi"), ("t_kiss", "meringue kiss", "blueberry"),
             ("t_mac", "mini macaron", "mango"), ("t_quen", "cream quenelle", "blackberry")]
    for i, (t, name, fr) in enumerate(items):
        x = 20 + i * 262
        s += box(x, y + 24, 120, 120, G.tuse(t, 60, 62, 0, 4.2 if t != "t_mac" else 3.6))
        s += f'<g transform="translate({x+130} {y+20})">{slice_(fr, 128, 128, 1.0, 7, G.tuse(t, 40, 38, 15, 1.4) + G.tuse(t, 92, 90, -20, 1.4))}</g>'
        s += f'<text x="{x}" y="{y+166}" class="s">{name}</text>'
    y += 200
    s += f'<text x="20" y="{y}" class="h">Placement A on a 5x5 solved board (true phone size), then the win takeover</text>'
    s += f'<svg x="20" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{board("rosette")}</svg>'
    s += f'<svg x="392" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{win_board("strawberry", 160, .6)}</svg>'
    s += f'<svg x="764" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{win_board("strawberry", 340, .15)}</svg>'
    s += f'<text x="392" y="{y+386}" class="s">WIN takeover 1: strawberry sweeps in from the corner</text><text x="764" y="{y+386}" class="s">takeover 2: the cut lines and numbers fade</text>'
    y += 420
    s += f'<text x="20" y="{y}" class="h">The finale tarts (true phone size) beside the Pudding &amp; Co. finished tart</text>'
    s += f'<svg x="20" y="{y+14}" width="340" height="340" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
    s += f'<text x="20" y="{y+370}" class="s">Pudding &amp; Co. finished tart (the bar)</text>'
    for i2, kk in enumerate(("strawberry", "kiwi")):
        s += f'<svg x="{380 + i2 * 370}" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{win_board(kk)}</svg>'
        s += f'<text x="{380 + i2*370}" y="{y+386}" class="s">finale: the {kk} tart{" (the next puzzle)" if i2 else ""}</text>'
    y += 440
    s += f'<text x="20" y="{y}" class="h">Whole tart, clockwise from top: strawberry, blueberry, raspberry, kiwi, blackberry, mango, peach</text>'
    s += f'<image href="{D}round6.png" x="20" y="{y+14}" width="800" height="800"/>'
    css = "text.h{font:700 19px Arial;fill:#5a3420}text.s{font:12px Arial;fill:#7a5a40}"
    defs = G.defs()
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0}}{css}</style></head><body>'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="display:block"><style>{css}</style>{defs}{s}</svg></body></html>'), W, H

sys.path.insert(0, "C:/Users/justi/code/cozy-arcade-home/tools/smoke")
from cdp import Browser, find_browser
def shoot(jobs, w, h, dsf=2):
    b = Browser(find_browser())
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dsf, mobile=False)
        for url, out in jobs:
            b.cmd("Page.navigate", url=url); time.sleep(7)
            open(out, "wb").write(base64.b64decode(b.cmd("Page.captureScreenshot", format="png")["data"]))
    finally:
        b.close()
if __name__ == "__main__":
    import os
    os.makedirs(D, exist_ok=True)
    B = "file:///" + D
    rt = round_tart()
    open(D + "round6.html", "w", encoding="utf-8").write(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0}}</style></head><body><svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" style="display:block">{G.defs()}{rt}</svg></body></html>')
    shoot([(B + "round6.html", D + "round6.png")], 800, 800)
    html, W, H = sheet()
    open(D + "sheet6.html", "w", encoding="utf-8").write(html)
    shoot([(B + "sheet6.html", D + "sheet6.png")], W, H)
    print("ok", W, H)
