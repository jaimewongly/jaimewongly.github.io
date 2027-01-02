import sys, math, random, base64, time
import tart4 as F
import tart5 as G
from tart4 import grp, shadow
import tart2
from common import RECTS
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r5/"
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
    s += box(20, y + 14, 240, 240, grp(piece(kind, 0), 120, 120, 0, HERO_K[kind]))
    F.SW = .62
    k = HERO_K[kind] * .45
    vs = [grp(piece(kind, 1), 60, 60, 0, k * .92),
          grp(piece(kind, 2), 60, 60, 38, k * .8),
          grp(shadow(SIL[kind]) + piece(kind, 3), 44, 48, -20, k * .78) + grp(shadow(SIL[kind]) + piece(kind, 4), 74, 72, 50, k * .78)]
    F.SW = 1.0
    for i, v in enumerate(vs): s += box(276 + i * 132, y + 14, 120, 120, v)
    s += f'<text x="276" y="{y+156}" class="s">hero + variants (size, tilt, one tucked under)</text>'
    x = 690
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 64, 128)}</g><text x="{x}" y="{y+164}" class="s">1x2</text>'
    x += 84
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 128, 128)}</g><text x="{x}" y="{y+164}" class="s">2x2 (true phone size)</text>'
    x += 150
    s += f'<g transform="translate({x} {y+20})">{slice_(kind, 35, 35, .72)}</g>'
    s += f'<g transform="translate({x+48} {y+20})">{slice_(kind, 35, 70, .72)}</g><text x="{x}" y="{y+106}" class="s">9x9 cell, 1x2</text>'
    s += f'<g transform="translate({x+100} {y+20}) scale(1.6)">{slice_(kind, 128, 128)}</g><text x="{x+100}" y="{y+235}" class="s">2x2 at 1.6x zoom</text>'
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
                px, py = gx + c0 * p + inset + 17, gy + r0 * p + inset + 17
                if (r0, c0) == (nr, nc): px, py = gx + (c0 + 1) * p - 17, gy + (r0 + 1) * p - 17
                rosettes += G.tuse("t_ros", px, py, rng.uniform(0, 45), 1.4)
    b += rosettes
    for i, (r0, c0, h, w, num, (nr, nc), mid) in enumerate(RECTS):
        b += tart2.plaque(gx + nc * p + p / 2, gy + nr * p + p / 2, num, .8)
    return b

def round_tart(cx=400, cy=400, R=262, toppings=True):
    s = f'<rect width="800" height="800" fill="#e5cfcb"/>'
    s += tart2.plate(cx, cy, 385, 385)
    sh, cd = G.round_shell(cx, cy, R - 6)
    s += sh
    Rw = R - 7
    N = len(KINDS)
    for i, kind in enumerate(KINDS):
        a0 = -math.pi / 2 + i * 2 * math.pi / N; a1 = a0 + 2 * math.pi / N
        path = f"M{cx} {cy}L{cx+Rw*math.cos(a0):.1f} {cy+Rw*math.sin(a0):.1f}A{Rw} {Rw} 0 0 1 {cx+Rw*math.cos(a1):.1f} {cy+Rw*math.sin(a1):.1f}Z"
        s += f'<clipPath id="w{i}"><path d="{path}"/></clipPath><g clip-path="url(#w{i})"><g transform="translate({cx-Rw} {cy-Rw})">{G.field(kind, 2*Rw, 2*Rw, 1.0, seed=i)}</g></g>'
        s += f'<path d="M{cx} {cy}L{cx+Rw*math.cos(a0):.1f} {cy+Rw*math.sin(a0):.1f}" stroke="{O}" stroke-width="1.8" stroke-linecap="round"/>'
    # the lip shadow falls over the fruit too
    s += f'<circle cx="{cx}" cy="{cy}" r="{Rw-3}" fill="none" stroke="#5a3420" stroke-width="7" opacity=".16"/><circle cx="{cx}" cy="{cy}" r="{Rw}" fill="none" stroke="{O}" stroke-width="2"/>'
    if toppings:
        s += G.sugar_dust(800, 800, 3, .0)
        s += G.tuse("t_ros", cx, cy, 10, 2.2)
        s += G.tuse("t_gold0", cx + 14, cy - 16, 10, 1.4)
    return s

def sheet():
    W = 1340
    top = 380
    RH = 270
    y_top = top + len(KINDS) * RH
    H = y_top + 560 + 470 + 840
    s = f'<rect width="{W}" height="{H}" fill="#e9dfd0"/>'
    s += '<text x="20" y="30" class="h">Quality bar: Pudding &amp; Co. toppings (art.js, drawn 4x) and its tart shell at the win</text>'
    s += f'<image href="{R4}pud_top.png" x="20" y="44" width="960" height="252"/>'
    s += f'<svg x="1000" y="44" width="320" height="320" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
    for i, k in enumerate(KINDS): s += row(k, top + i * RH)
    # toppings
    y = y_top
    s += f'<text x="20" y="{y+10}" class="h">Toppings (drawn 4x): vanilla-bean cream rosette, gold leaf, chocolate curl, toasted almond flake, pistachio crumbs, powdered sugar</text>'
    items = [("t_ros", 4), ("t_gold0", 5), ("t_choc", 4.5), ("t_alm", 5), ("t_pis0", 7)]
    for i, (t, k) in enumerate(items):
        s += box(20 + i * 132, y + 24, 120, 120, G.tuse(t, 60, 60, 0, k) + (G.tuse("t_pis1", 86, 84, 40, 6) + G.tuse("t_pis2", 36, 88, 100, 6) if t == "t_pis0" else ""))
    s += box(20 + 5 * 132, y + 24, 120, 120, f'<rect width="120" height="120" fill="#b3203a"/>' + "".join(F.grp('<use href="#sbh%d"/>' % (j % 5), 20 + (j % 3) * 40, 24 + (j // 3) * 40, j * 30, 1.9) for j in range(9)) + G.sugar_dust(120, 120, 9, 1.2))
    s += f'<text x="680" y="{y+160}" class="s">powdered sugar over strawberries</text>'
    y += 190
    s += f'<text x="20" y="{y}" class="h">Where they go (5x5 solved, true phone size): A) a rosette per slice   B) piped cream beads on the cut lines   C) the win flourish</text>'
    for i, m in enumerate(("rosette", "border", "win")):
        s += f'<svg x="{20 + i * 372}" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{board(m)}</svg>'
        s += f'<text x="{20 + i*372}" y="{y+386}" class="s">{"ABC"[i]}</text>'
    y += 470 - 60
    s += f'<text x="20" y="{y}" class="h">The new shell: one continuous fluted edge, baked crests, pale valleys, a crimped rim and a lip shadow</text>'
    s += f'<svg x="20" y="{y+14}" width="352" height="356" viewBox="0 0 352 356">{board("none", state="start")}</svg>'
    s += f'<svg x="392" y="{y+14}" width="356" height="356" viewBox="0 0 800 800"><rect width="800" height="800" fill="#e5cfcb"/>{tart2.plate(400, 400, 385, 385)}{G.round_shell(400, 400, 262)[0]}</svg>'
    s += f'<svg x="770" y="{y+14}" width="300" height="300" viewBox="0 0 150 150">{G.square_shell(352, 356)[0]}</svg>'
    s += f'<text x="770" y="{y+330}" class="s">square corner, 2x zoom</text>'
    y += 400
    s += f'<text x="20" y="{y}" class="h">Whole tart, clockwise from top: strawberry, blueberry, raspberry, kiwi, blackberry, mango, peach</text>'
    s += f'<image href="{D}round5.png" x="20" y="{y+14}" width="800" height="800"/>'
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
    open(D + "round5.html", "w", encoding="utf-8").write(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0}}</style></head><body><svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" style="display:block">{G.defs()}{rt}</svg></body></html>')
    shoot([(B + "round5.html", D + "round5.png")], 800, 800)
    html, W, H = sheet()
    open(D + "sheet5.html", "w", encoding="utf-8").write(html)
    shoot([(B + "sheet5.html", D + "sheet5.png")], W, H)
    print("ok", W, H)
