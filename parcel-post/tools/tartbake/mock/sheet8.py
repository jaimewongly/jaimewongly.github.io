# Tartlet round 8: layout round. One hero motif per tart, dense cover, golden crust, vanilla specks, real gold leaf, P & Co. cards.
import math, random
import sheet7 as S7
from sheet7 import G, F, S6, box, shoot, use, tuse, O, f1, blob, ol, GX, GY, WB, CX, CY, CREAM, CREAM_D, CREAM_L, dome, custard, border
D = "C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/r8/"
R4 = S6.R4

# ---------------------------------------------------------------- golden crust: deeper crests, warmer valleys
G.CR, G.CRD, G.CRDD, G.CRL, G.CRLL = "#dc9a3e", "#ad621c", "#8e4c18", "#f2bb5c", "#f9d68a"

# ---------------------------------------------------------------- vanilla bean specks: tiny, sparse, warm brown, low contrast
def specks(rng, n, R, op=.42, rmin=.32, rmax=.5, shape="disc", W=None):
    s = ""
    for _ in range(n):
        if shape == "disc":
            r = R * math.sqrt(rng.random()); a = rng.uniform(0, 2 * math.pi); x, y = r * math.cos(a), r * math.sin(a)
        else:
            x, y = rng.uniform(0, W), rng.uniform(0, W)
        s += f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rng.uniform(rmin, rmax):.2f}" fill="#9a6a3c" opacity="{op}"/>'
    return s
_ros = G.rosette
G.rosette = lambda v=0: _ros(v) + specks(random.Random(7), 3, 6.5, .3, .3, .4).replace('#9a6a3c', '#b08458')

def custard8():
    return custard() + f'<g>{specks(random.Random(3), 140, 0, .32, .45, .7, "sq", WB + 12).replace("<circle cx=", "<circle transform=\"translate(%d %d)\" cx=" % (GX - 6, GY - 6))}</g>'
def dome8(r=36):
    return dome(r) + specks(random.Random(r), int(r * .45), r * .85, .27, .3, .45).replace('#9a6a3c', '#b08458')

# ---------------------------------------------------------------- the Pudding & Co. plaque, exactly as icing-on-top draws it
def plaque(x, y, rot=-8, k=1.0):
    return (f'<g transform="translate({f1(x)} {f1(y)}) scale({k})"><g transform="rotate({rot})">'
            f'<rect x="-21.5" y="-19.5" width="46" height="27" rx="3" fill="#3a1208" opacity=".2"/>'
            f'<rect x="-23" y="-22" width="46" height="27" rx="3" fill="#f6eedd" stroke="{O}" stroke-width="1.7"/>'
            f'<text y="-4" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="10.5" fill="#c49a48">P &amp; Co.</text></g></g>')

# ---------------------------------------------------------------- real gold leaf: attempt A's torn shape, crinkled into facets
GOLDS = {  # base, deep crease, amber, lit facet, palest facet, outline
    "a": ("#ffc82e", "#9a5a08", "#d4880e", "#ffe98a", "#fffbe6", "#b06e0c"),
    "b": ("#f6b820", "#8a4e06", "#c87a0c", "#ffdf5c", "#fff6cc", "#a0600a"),
    "c": ("#ffd23a", "#a8640c", "#e09a16", "#fff0a0", "#ffffff", "#b87810"),
}
def gold8(v="a", uid="g"):
    base, deep, amb, lit, pale, line = GOLDS[v]
    rng = random.Random(100)
    pts = S7._torn(rng, 7, n=30, rough=.36)
    d = S7._blobpath(pts)
    rf = random.Random(5)
    s = f'<clipPath id="gc_{uid}"><path d="{d}"/></clipPath><path d="{d}" fill="{base}"/><g clip-path="url(#gc_{uid})">'
    # crinkled foil: a fan of facets from two creases, each a different tone of gold
    hubs = ((-1.6, -.8), (2.4, 1.2))
    tones = (lit, amb, pale, base, deep, lit, amb, pale, base, lit, amb, pale)
    t = 0
    for hx, hy in hubs:
        n = 6
        for i in range(n):
            a0 = i * 2 * math.pi / n + rf.uniform(-.2, .2) + (.4 if hx > 0 else 0)
            a1 = a0 + 2 * math.pi / n * rf.uniform(.75, 1.0)
            p0 = (hx + 11 * math.cos(a0), hy + 11 * math.sin(a0)); p1 = (hx + 11 * math.cos(a1), hy + 11 * math.sin(a1))
            s += f'<path d="M{hx} {hy}L{f1(p0[0])} {f1(p0[1])}L{f1(p1[0])} {f1(p1[1])}Z" fill="{tones[t % len(tones)]}" opacity="{.55 if hx > 0 else .9}"/>'
            t += 1
    s += f'<path d="M-5 2.4Q-3.4 1.4 -1.6 1" fill="none" stroke="{deep}" stroke-width=".6" stroke-linecap="round"/><path d="M1.6 -.8Q3.2 -1.6 4.6 -2.2" fill="none" stroke="{deep}" stroke-width=".55" stroke-linecap="round"/>'
    s += f'<path d="M-2 4.4Q0 2.6 2.6 3" fill="none" stroke="{deep}" stroke-width=".5" stroke-linecap="round" opacity=".8"/>'
    s += "</g>"
    s += f'<path d="{d}" fill="none" stroke="{line}" stroke-width=".45" stroke-linejoin="round"/>'
    # tiny soft round glints (no streaks)
    s += '<circle cx="-2.6" cy="-2.4" r=".9" fill="#ffffff" opacity=".95"/><circle cx="-2.6" cy="-2.4" r="1.8" fill="#fffbe0" opacity=".45"/>'
    return s

# ---------------------------------------------------------------- fresh pieces for this round
def blue8(v):
    # the blossom end as a soft ring, not a five-point crown
    rng = random.Random(v * 13 + 5)
    r = 8.6
    cx, cy = rng.uniform(-.3, .3) * r, rng.uniform(-.3, .3) * r
    s = F.circ(0, 0, r, "#4a58a4")
    s += f'<path d="M{f1(-r*.92)} {f1(r*.3)}A{f1(r)} {f1(r)} 0 0 0 {f1(r*.86)} {f1(r*.5)}A{f1(r*1.02)} {f1(r*.8)} 0 0 1 {f1(-r*.92)} {f1(r*.3)}Z" fill="#35418a"/>'
    s += F.circ(-r * .18, -r * .2, r * .6, "#5a6cb4")
    s += blob(-r * .36, -r * .4, r * .34, r * .2, -35, .45, "#cfd7f4")
    s += f'<circle cx="{f1(cx)}" cy="{f1(cy)}" r="{f1(r*.2)}" fill="#3a4486" stroke="#2e3672" stroke-width=".9"/>'
    s += F.circ(0, 0, r, "none", ol(1.5))
    return s
def kiwi8(v):
    return F.kiwi(v).replace("#3b2a1c", "#6e5230")
def black8(v):
    return F.black(v)

def warm(svg):
    return svg.replace(O, "#a9673a").replace('stroke-width="1.5"', 'stroke-width="1.0"').replace('stroke-width="1.1"', 'stroke-width=".8"')
def extra_defs():
    F.SW = .72
    s0 = "".join(f'<g id="mg8">{warm(fn(v))}</g>' for pid, fn, v, sil, w in G.LIB["mango"][:1])
    s = s0 + "".join(f'<g id="bb{i}">{blue8(i)}</g>' for i in range(8))
    s += "".join(f'<g id="kk{i}">{kiwi8(i)}</g>' for i in range(5)) + f'<g id="kkh">{kiwi8(6)}</g>'
    s += f'<g id="pw7">{S7.apricot()}</g>'
    s += f'<g id="pw8">{G.peach_w(0).replace("#fcbf6c", "#ffc870").replace("#f7a276", "#f58a5a").replace("#f08a6a", "#e0604a")}</g>'
    F.SW = 1.0
    return s

# ---------------------------------------------------------------- layout helpers
def hexfield(sp, fn, rng, jit=.18, margin=10):
    """every point of a jittered hex grid over the board, handed to fn(x, y) which returns svg (or '')."""
    out = []
    y, row = GY - margin, 0
    while y < GY + WB + margin:
        x = GX - margin + (sp / 2 if row % 2 else 0)
        while x < GX + WB + margin:
            out.append((x + rng.uniform(-sp * jit, sp * jit), y + rng.uniform(-sp * jit, sp * jit)))
            x += sp
        y += sp * .866
        row += 1
    rng.shuffle(out)
    out.sort(key=lambda p: p[1])
    return "".join(fn(x, y) for x, y in out)
def polar(x, y):
    dx, dy = x - CX, y - CY
    return math.hypot(dx, dy), math.atan2(dy, dx)
def clip_inset(inner, inset):
    S6._c[0] += 1
    cid = f"ci{S6._c[0]}"
    return f'<clipPath id="{cid}"><rect x="{GX+inset}" y="{GY+inset}" width="{WB-2*inset}" height="{WB-2*inset}" rx="22"/></clipPath><g clip-path="url(#{cid})">{inner}</g>'
def glazebed(kind, inset=0):
    b, d_, hi = G.GLAZE[kind]
    return f'<rect x="{GX+inset}" y="{GY+inset}" width="{WB-2*inset}" height="{WB-2*inset}" rx="22" fill="{b}"/>'
def rope_border(inset=12, n=46, k=1.45):
    pts, L = G._rr_points(GX + inset, GY + inset, WB - 2 * inset, WB - 2 * inset, 26, n)
    s = ""
    for x, y, nx, ny, _ in pts:
        a = math.degrees(math.atan2(ny, nx)) + 90 - 35
        s += (f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(a)}) scale({k})"><ellipse rx="3.6" ry="6.2" fill="#3a1208" opacity=".18" transform="translate(1 1.6)"/>'
              f'<ellipse rx="3.6" ry="6.2" fill="{CREAM}" {ol(1.1)}/><path d="M-1.2 -4.4Q1.6 0 -.6 4.4" fill="none" stroke="{CREAM_D}" stroke-width=".9"/></g>')
    return s
def sunburst(pids, sil, rng, r_in, r_out, k0, gap, dr, orient="out", kgrow=0.0):
    """dense concentric radial placement from r_out down to r_in: reads as one big flower of fruit"""
    items = []
    r = r_in
    while r < r_out:
        k = k0 * (1 + kgrow * (r - r_in) / max(1, r_out - r_in))
        n = max(5, int(2 * math.pi * r / (gap * k)))
        off = rng.uniform(0, 1)
        for i in range(n):
            a = (i + off) * 2 * math.pi / n
            rot = math.degrees(a) + (90 if orient == "out" else -90) + rng.uniform(-6, 6)
            items.append((r, CX + r * math.cos(a), CY + r * math.sin(a), rot, k))
        r += dr * k
    items.sort(key=lambda t: -t[0])
    return "".join(use(pids[i % len(pids)], sil, x, y, a, k) for i, (r, x, y, a, k) in enumerate(items))
def ros8(x, y, k=2.0, berry=True):
    return tuse("t_rosb" if berry else "t_ros", x, y, 0, k)
def corner_ros(k=2.0, inset=36):
    return "".join(ros8(GX + inset + qx * (WB - 2 * inset), GY + inset + qy * (WB - 2 * inset), k) for qx in (0, 1) for qy in (0, 1))

SB = ["sbh%d" % i for i in range(5)]
RS = ["rsp%d" % i for i in range(6)]
BB = ["bb%d" % i for i in range(8)]
BK = ["blk%d" % i for i in range(6)]

def finale8(kind, centre=True):
    rng = random.Random("f8" + kind)
    s = custard8()
    cen = ""
    if kind == "strawberry":
        # one big strawberry sunflower: halves radiate to the corners, tips out; a crown of halves tips-in round the crust
        s += clip_inset(glazebed(kind, 8) + sunburst(SB, "STRAW_SIL", rng, 50, 250, 1.35, 15.5, 17.5, "out", .25), 0)
        s += border(SB, "STRAW_SIL", 1.35, 32, inset=15)
        s += corner_ros(1.9, 34)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}' + "".join(
            f'<g transform="rotate({-50 + i*25}) translate(0 -2)">{use(SB[i], "STRAW_SIL", 0, -13, 180, 1.15)}</g>' for i in range(5)) + "</g>"
    elif kind == "blueberry":
        # one flat layer of blueberries in even rows, with a six-petal raspberry flower set into it
        s += glazebed(kind)
        def fn(x, y):
            r, a = polar(x, y)
            petal = r > 40 and any(math.hypot(x - (CX + 84 * math.cos(j * math.pi / 3)), y - (CY + 84 * math.sin(j * math.pi / 3))) < 33 for j in range(6))
            if petal: return use(RS[rng.randrange(6)], "RASP_SIL", x, y, rng.uniform(0, 360), 1.18)
            return use(BB[rng.randrange(8)], "BLUE_SIL", x, y, rng.uniform(0, 360), 1.62)
        s += hexfield(15.4, fn, rng)
        s += corner_ros(1.9, 30)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}' + "".join(
            use(BB[i], "BLUE_SIL", dx, dy, i * 40, 1.35) for i, (dx, dy) in enumerate(((0, -8), (-11, 4), (11, 4), (0, 14)))) + \
            f'<g transform="translate(5 -3) scale(1.9)"><use href="#gold_b"/></g></g>'
    elif kind == "raspberry":
        # raspberries everywhere, a pinwheel of six cream bead arms for relief, blueberries tucked in beside each arm
        s += glazebed(kind)
        ARMS = 6
        def arm_d(r, a):   # angular distance from the nearest pinwheel arm
            best = 1e9
            for j in range(ARMS):
                aa = j * 2 * math.pi / ARMS + r / 70
                dd = (a - aa + math.pi) % (2 * math.pi) - math.pi
                best = min(best, abs(dd) * r)
            return best
        beads = []
        for j in range(ARMS):
            r = 46
            while r < 230:
                aa = j * 2 * math.pi / ARMS + r / 70
                beads.append((CX + r * math.cos(aa), CY + r * math.sin(aa), math.degrees(aa) + 90 + 40))
                r += 19
        def fn(x, y):
            r, a = polar(x, y)
            d = arm_d(r, a)
            if 80 < r < 106: return use(BB[rng.randrange(8)], "BLUE_SIL", x, y, rng.uniform(0, 360), 1.5)
            return use(RS[rng.randrange(6)], "RASP_SIL", x, y, rng.uniform(0, 360), 1.2)
        inner = hexfield(15.6, fn, rng) + "".join(
            ros8(CX + 93 * math.cos(j * math.pi / 4 + .39), CY + 93 * math.sin(j * math.pi / 4 + .39), 2.0, True) for j in range(8))
        s += inner
        s += corner_ros(1.9, 30)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}' + "".join(
            use(RS[i], "RASP_SIL", dx, dy, i * 40, .95) for i, (dx, dy) in enumerate(((0, -7), (-12, 4), (12, 4), (0, 15), (-7, -19)))) + "</g>"
    elif kind == "kiwi":
        # a shingled swirl: slices laid in a sunflower spiral, each overlapping the last; half-moons round the crust
        s += glazebed(kind, 6)
        items = []
        N = 430
        for i in range(N, 0, -1):
            r = 9.8 * math.sqrt(i) + 20
            a = i * 2.39996
            items.append((i, CX + r * math.cos(a), CY + r * math.sin(a), rng.uniform(0, 360), 1.18 + .25 * min(1, r / 160)))
        s += clip_inset("".join(use("kk%d" % (i % 5), "KIWI_SIL", x, y, a, k) for i, x, y, a, k in items) + "".join(use(RS[i % 6], "RASP_SIL", x, y, a, 1.0) for i, x, y, a, k in items[::-1] if i % 13 == 0 and i > 8), 0)
        s += corner_ros(1.9, 34)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}' + "".join(use("kkh", "KIWI_H_SIL", 0, 0, i * 90 + 45, 1.15) for i in range(4)) + use("sbh0", "STRAW_SIL", 0, 0, 200, 1.1) + "</g>"
    elif kind == "blackberry":
        # blackberries everywhere, three sweeping raspberry arms: one swirl; a cream rope round the crust
        s += glazebed(kind)
        def fn(x, y):
            r, a = polar(x, y)
            arm = any(abs((a - (j * math.pi + r / 55) + math.pi) % (2 * math.pi) - math.pi) * r < 24 for j in range(2))
            if arm and r > 36: return use(RS[rng.randrange(6)], "RASP_SIL", x, y, rng.uniform(0, 360), 1.5)
            return use(BK[rng.randrange(6)], "BLACK_SIL", x, y, rng.uniform(0, 360), 1.95)
        s += clip_inset(hexfield(24, fn, rng), 0)
        s += corner_ros(1.9, 36)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}' + "".join(
            use(BK[i], "BLACK_SIL", dx, dy, i * 50, .95) for i, (dx, dy) in enumerate(((-6, -4), (8, -1), (0, 12)))) + \
            f'<g transform="translate(4 -12) scale(1.9)"><use href="#gold_b"/></g></g>'
    elif kind == "mango":
        # one mango rose that fills the whole tart to the crust; a big rose in the centre
        s += glazebed(kind)
        s += clip_inset(G.rose_rings(CX, CY, 236, 1.75, rng, pid="mg8", r0=4, dr=9.6, gap=17), 0)
        s += corner_ros(1.9, 30)
        cen = f'<g transform="translate({CX} {CY})"><circle r="38" fill="#3a1208" opacity=".22" transform="translate(2 3)"/>{dome8(36)}<g transform="scale(1.2)">{warm(G.mango_rose(1))}</g></g>'
    elif kind == "peach":
        # the French way: straight rows of shingled wedges, each row leaning the other way (a herringbone), not a rose
        s += glazebed(kind)
        rows = []
        j, y = 0, GY - 6
        while y < GY + WB + 30:
            x = GX - 10 + (21 if j % 2 else 0)
            while x < GX + WB + 30:
                for i2 in range(5):
                    aa = -44 + i2 * 22 + rng.uniform(-4, 4)
                    rows.append(f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(aa)}) translate(0 -15)"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{G.PW_SIL}</g><use href="#{"pw8" if (i2 + j) % 3 else "pw7"}"/></g>')
                x += 42
            y += 23; j += 1
        s += clip_inset("".join(rows), 0)
        s += corner_ros(1.9, 34)
        cen = f'<g transform="translate({CX} {CY})">{dome8(34)}<g>{G.rose_rings(0, 0, 27, .62, rng, pid="pw8", sil="PW_SIL", r0=6, dr=11, gap=17)}</g></g>'
    if centre:
        s += cen + plaque(CX + 44, CY - 28, -8, 1.05)
    return s

def board8(kind, centre=True):
    sh, cd = G.square_shell(352, 356, GX, GY, 5, 64)
    S6._c[0] += 1
    cid = f"b8{S6._c[0]}"
    return (sh + f'<clipPath id="{cid}"><path d="{cd}"/></clipPath><g clip-path="url(#{cid})">{finale8(kind, centre)}</g>'
            f'<path d="{cd}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".3"/>')

def cutpiece(kind, ox, oy, w, h, x, y):
    S6._c[0] += 1
    cid = f"cut{S6._c[0]}"
    return (f'<g transform="translate({x} {y})"><rect x="1.5" y="2.5" width="{w-7}" height="{h-7}" rx="7" fill="#5a3420" opacity=".24"/>'
            f'<clipPath id="{cid}"><rect width="{w-7}" height="{h-7}" rx="7"/></clipPath><g clip-path="url(#{cid})"><g transform="translate({-ox-3.5} {-oy-3.5})">{finale8(kind, False)}</g></g>'
            f'<rect width="{w-7}" height="{h-7}" rx="7" fill="none" stroke="{O}" stroke-width="2.4"/></g>')

FRUITS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]
def sheet():
    W = 1340
    s, y = "", 30
    s += f'<text x="20" y="{y}" class="h">Tartlet finales, round 8: the layout round. True phone size. The bar: the Pudding &amp; Co. finished tart (left).</text>'
    y += 14
    for i, k in enumerate(["ref"] + FRUITS):
        col, rowi = i % 4, i // 4
        x, yy = 20 + col * 330, y + rowi * 372
        if k == "ref":
            s += f'<svg x="{x}" y="{yy}" width="316" height="320" viewBox="120 560 560 560"><image href="{R4}pud_win.png" width="780" height="1688"/></svg>'
            s += f'<text x="{x}" y="{yy+340}" class="s">Pudding &amp; Co. finished tart (the bar)</text>'
        else:
            s += f'<svg x="{x}" y="{yy}" width="316" height="320" viewBox="0 0 352 356">{board8(k)}</svg>'
            s += f'<text x="{x}" y="{yy+340}" class="s">{k}</text>'
    y += 2 * 372 + 20
    s += f'<text x="20" y="{y}" class="h">Gold leaf A, made real gold: three colour tries, drawn 6x, then at true size on a rosette</text>'
    for j, v in enumerate("abc"):
        x = 20 + j * 300
        s += box(x, y + 14, 130, 130, f'<g transform="translate(65 65) scale(6)"><use href="#gold_{v}"/></g>')
        s += box(x + 140, y + 14, 130, 130, f'<rect width="130" height="130" fill="#b3203a"/>' + ros8(65, 65, 3.0, False) + f'<g transform="translate(65 64) scale(1.9)"><use href="#gold_{v}"/></g>' + ros8(28, 104, 1.6, False) + f'<g transform="translate(28 103) scale(.9)"><use href="#gold_{v}"/></g>')
        s += f'<text x="{x}" y="{y+162}" class="s">{["a: bright yellow gold", "b: deeper rich gold", "c: brightest, pale facets"][j]}</text>'
    x = 20 + 3 * 300
    s += box(x, y + 14, 130, 130, f'<g transform="translate(-{GX+8} -{GY+8}) scale(1)">{custard8()}</g>')
    s += box(x + 140, y + 14, 130, 130, f'<rect width="130" height="130" fill="#fbe6a4"/><g transform="translate(65 65) scale(1.6)">{dome8(36)}</g>')
    s += f'<text x="{x}" y="{y+162}" class="s">vanilla specks, true size: custard, whipped dome</text>'
    y += 190
    s += f'<text x="20" y="{y}" class="h">Proof: gameplay slices cut straight out of two finales (true phone size)</text>'
    cuts = [("blueberry", 0, 64, 128, 128), ("blueberry", 128, 128, 128, 64), ("mango", 64, 0, 128, 128), ("mango", 192, 192, 64, 128)]
    for j, (k, ox, oy, w, h) in enumerate(cuts):
        s += cutpiece(k, GX + ox, GY + oy, w, h, 20 + j * 170, y + 16)
        s += f'<text x="{20 + j*170}" y="{y+160}" class="s">{k} {"2x2" if w == h else ("1x2" if w > h else "2x1")}</text>'
    y += 180
    H = y
    css = "text.h{font:700 19px Arial;fill:#5a3420}text.s{font:12px Arial;fill:#7a5a40}"
    defs = G.defs()[:-7] + extra_defs() + "".join(f'<g id="gold_{v}">{gold8(v, v)}</g>' for v in "abc") + "</defs>"
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,600&display=swap" rel="stylesheet"><style>html,body{{margin:0;background:#e9dfd0}}{css}</style></head><body>'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="display:block"><style>{css}</style><rect width="{W}" height="{H}" fill="#e9dfd0"/>{defs}{s}</svg></body></html>'), W, H

if __name__ == "__main__":
    import os
    os.makedirs(D, exist_ok=True)
    html, W, H = sheet()
    open(D + "sheet8.html", "w", encoding="utf-8").write(html)
    shoot([("file:///" + D + "sheet8.html", D + "sheet8.png")], W, H)
    from PIL import Image
    Image.open(D + "sheet8.png").crop((0, 80, 2680, 1560)).resize((1340, 740)).save(D + "top.png")
    print("ok", W, H, len(html) // 1000, "KB")
