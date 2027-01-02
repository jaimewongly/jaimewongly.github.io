import sys, math, random
import tart4 as F
from tart4 import grp, shadow
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r4/"
O = F.O

def piece(kind, v, rng):
    return {
        "strawberry": [lambda: F.straw_half(0), lambda: F.straw_half(1), lambda: F.straw_half(2)],
        "raspberry": [lambda: F.rasp(1), lambda: F.rasp(2), lambda: F.rasp(3)],
        "blueberry": [lambda: F.blue(1), lambda: F.blue(5), lambda: F.blue(9)],
        "kiwi": [lambda: F.kiwi(0), lambda: F.kiwi(6), lambda: F.kiwi(4)],
        "blackberry": [lambda: F.black(0), lambda: F.black(1), lambda: F.black(3)],
        "peach": [lambda: F.peach(0), lambda: F.peach(0), lambda: F.peach(0)],
        "mango": [lambda: F.mango_cheek(0), lambda: F.mango_cheek(1), lambda: F.mango_cheek(2)],
    }[kind][v]()

SIL = {"strawberry": F.STRAW_SIL, "raspberry": F.RASP_SIL, "blueberry": F.BLUE_SIL, "kiwi": F.KIWI_SIL,
       "blackberry": F.BLACK_SIL, "peach": F.PEACH_SIL, "mango": F.MANGO_SIL}
HERO_K = {"strawberry": 6.6, "raspberry": 7.6, "blueberry": 10, "kiwi": 6.8, "blackberry": 7.2, "peach": 5, "mango": 5.2}

def box(x, y, w, h, inner, bg="#faeab4"):
    return (f'<g transform="translate({x} {y})"><rect width="{w}" height="{h}" rx="10" fill="{bg}" stroke="#d8c3a0" stroke-width="1.5"/>'
            f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" overflow="hidden">{inner}</svg></g>')

_c = [0]
def clip(kind, w, h, k=1.0):
    _c[0] += 1
    cid = f"cl{_c[0]}"
    s = f'<rect x="1.5" y="2.5" width="{w}" height="{h}" rx="7" fill="#5a3420" opacity=".24"/>'
    s += f'<clipPath id="{cid}"><rect width="{w}" height="{h}" rx="7"/></clipPath><g clip-path="url(#{cid})">{F.field(kind, w, h, k, seed=_c[0])}</g>'
    s += f'<rect width="{w}" height="{h}" rx="7" fill="none" stroke="{O}" stroke-width="2.4"/>'
    return s

def variants(kind):
    out = []
    F.SW = .62
    k = HERO_K[kind] * .45
    rng = random.Random(3)
    out.append(grp(piece(kind, 0, rng), 60, 60, 0, k))
    out.append(grp(piece(kind, 1, rng), 60, 60, 38, k * .85, sx=.9 if kind in ("raspberry",) else None))
    # half hidden: one tucked under another
    a = grp(shadow(SIL[kind]) + piece(kind, 2, rng), 44, 48, -20, k * .8)
    b = grp(shadow(SIL[kind]) + piece(kind, 1, rng), 74, 72, 50, k * .8)
    if kind == "peach":
        a = "".join(grp(shadow(F.PEACH_SIL) + F.peach(0), 60 + dx, 44 + i * 17, r, k * .8) for i, (dx, r) in enumerate([(-6, -8), (4, 6), (-2, -3)]))
        b = ""
    if False:
        a = "".join(grp(shadow(F.MANGO_CUBE_SIL) + F.mango_cube(i), 38 + (i % 3) * 22 + random.Random(i).uniform(-3, 3), 40 + (i // 3) * 22, random.Random(i).uniform(-25, 25), k * 1.5) for i in range(6))
        b = ""
    out.append(a + b)
    F.SW = 1.0
    return out

def row(kind, y):
    s = f'<text x="20" y="{y+4}" class="h">{kind}</text>'
    F.SW = .42
    s += box(20, y + 14, 240, 240, grp(piece(kind, 0, random.Random(1)), 120, 120, 0, HERO_K[kind]))
    F.SW = 1.0
    for i, v in enumerate(variants(kind)):
        s += box(276 + i * 132, y + 14, 120, 120, v)
    s += f'<text x="276" y="{y+156}" class="s">hero + variants (size, tilt, one tucked under)</text>'
    x = 690
    s += f'<g transform="translate({x} {y+20})">{clip(kind, 64, 128)}</g><text x="{x}" y="{y+164}" class="s">1x2</text>'
    x += 84
    s += f'<g transform="translate({x} {y+20})">{clip(kind, 128, 128)}</g><text x="{x}" y="{y+164}" class="s">2x2 (true phone size)</text>'
    x += 150
    s += f'<g transform="translate({x} {y+20})">{clip(kind, 35, 35, .72)}</g>'
    s += f'<g transform="translate({x+48} {y+20})">{clip(kind, 35, 70, .72)}</g><text x="{x}" y="{y+106}" class="s">9x9 cell, 1x2</text>'
    # 2x zoom of the 2x2 so the drawing can be judged
    s += f'<g transform="translate({x+100} {y+20}) scale(1.6)">{clip(kind, 128, 128)}</g>'
    s += f'<text x="{x+100}" y="{y+235}" class="s">2x2 at 1.6x zoom</text>'
    return s

def sheet():
    W = 1340
    top = 380
    rows = F.KINDS
    RH = 270
    H = top + len(rows) * RH + 860
    s = f'<rect width="{W}" height="{H}" fill="#e9dfd0"/>'
    s += '<text x="20" y="30" class="h">Quality bar: Pudding &amp; Co. toppings (art.js, drawn 4x) and its tart at the win</text>'
    s += f'<image href="{D}pud_top.png" x="20" y="44" width="960" height="252"/>'
    s += f'<svg x="1000" y="44" width="320" height="320" viewBox="120 560 560 560"><image href="{D}pud_win.png" width="780" height="1688"/></svg>'
    for i, k in enumerate(rows):
        s += row(k, top + i * RH)
    y = top + len(rows) * RH
    s += f'<text x="20" y="{y+10}" class="h">Whole tart, clockwise from top: strawberry, blueberry, raspberry, kiwi, blackberry, mango, peach</text>'
    s += f'<image href="{D}round4.png" x="20" y="{y+24}" width="800" height="800"/>'
    css = "text.h{font:700 19px Arial;fill:#5a3420}text.s{font:12px Arial;fill:#7a5a40}"
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0}}{css}</style></head><body>'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="display:block"><style>{css}</style>{F.defs()}{s}</svg></body></html>'), W, H

def round_html():
    import tart3
    tart3.field = lambda kind, W, H: F.field(kind, W, H, 1.15)
    tart3.KINDS = F.KINDS
    h = tart3.round_tart()
    import re
    h = h.replace('stroke-width="2.6" stroke-linejoin="round"/>', 'stroke-width="1.6" stroke-linejoin="round"/>')
    h = re.sub(r'<circle cx="400" cy="400" r="22".*?</svg>', '</svg>', h, flags=re.S)
    i = h.index('<svg '); j = h.index('>', i) + 1
    return h[:j] + F.defs() + h[j:]

import base64, time
sys.path.insert(0, "C:/Users/justi/code/cozy-arcade-home/tools/smoke")
from cdp import Browser, find_browser
def shoot(jobs, w, h, dsf=2):
    b = Browser(find_browser())
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dsf, mobile=False)
        for url, out, _ in jobs:
            b.cmd("Page.navigate", url=url); time.sleep(6)
            open(out, "wb").write(base64.b64decode(b.cmd("Page.captureScreenshot", format="png")["data"]))
    finally:
        b.close()
if __name__ == "__main__":
    B = "file:///" + D
    open(D + "round4.html", "w", encoding="utf-8").write(round_html())
    shoot([(B + "round4.html", D + "round4.png", None)], w=800, h=800, dsf=2)
    html, W, H = sheet()
    open(D + "sheet4.html", "w", encoding="utf-8").write(html)
    shoot([(B + "sheet4.html", D + "sheet4.png", None)], w=W, h=H, dsf=2)
    print("ok", W, H)
