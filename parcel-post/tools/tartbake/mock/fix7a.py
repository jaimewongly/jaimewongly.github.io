p = "sheet7.py"
s = open(p, encoding="utf-8").read()
a = s.index("def finale(kind, centre=False):")
b = s.index("def finale_board(")
new = r'''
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
def corners2(kind, rng, k=2.0):
    s = ""
    for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
        s += tuse("t_rosb", x, y, qx * 40, k) if qx == qy else cluster(kind, x, y, 1.15, rng)
    return s
NAME = {"strawberry": "Strawberry", "blueberry": "Blueberry", "raspberry": "Raspberry", "kiwi": "Kiwi", "blackberry": "Blackberry", "mango": "Mango", "peach": "Peach"}
def showpiece(kind, rng):
    s = f'<g transform="translate({CX} {CY})">'
    if kind == "mango":
        return s + f'<circle r="38" fill="#3a1208" opacity=".22" transform="translate(2 3)"/><g transform="scale(1.45)">{G.mango_rose(1)}</g></g>'
    s += dome(36)
    if kind == "strawberry":
        for i in range(5):
            s += f'<g transform="rotate({-50 + i*25}) translate(0 -2)">{use("sbh%d" % i, "STRAW_SIL", 0, -13, 180, 1.15)}</g>'
    elif kind in ("raspberry", "blueberry", "blackberry"):
        pre, sil = {"raspberry": ("rsp", "RASP_SIL"), "blueberry": ("blu", "BLUE_SIL"), "blackberry": ("blk", "BLACK_SIL")}[kind]
        kk = {"raspberry": .9, "blueberry": 1.3, "blackberry": .9}[kind]
        for i, (dx, dy) in enumerate(((0, -7), (-11, 4), (11, 4), (0, 13), (-6, -17))):
            s += use("%s%d" % (pre, i), sil, dx * kk / .9, dy * kk / .9, i * 40, kk)
        if kind != "raspberry": s += f'<g transform="translate(6 -4) scale(1.7)">{gold(1)}</g>'
    elif kind == "kiwi":
        for i in range(4):
            s += use("kwh6", "KIWI_H_SIL", 0, 0, i * 90 + 45, 1.1)
        s += use("sbh0", "STRAW_SIL", 0, 0, 200, 1.1)
    elif kind == "peach":
        s += f'<g transform="scale(1.0)">{G.rose_rings(0, 0, 27, .62, rng, pid="pw7", sil="PW_SIL", r0=6, dr=11, gap=17)}</g>'
    return s + "</g>"

def finale(kind, centre=True):
    rng = random.Random("f7" + kind)
    b, d_, hi = G.GLAZE[kind]
    if kind == "blackberry": b, hi = "#7a2c5c", "#c88ab0"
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
            if all(math.hypot(x - px, y - py) > 8.4 * (k + pk) * .5 for px, py, pk in placed): placed.append((x, y, k))
        s += "".join(use("blu%d" % (i % 8), "BLUE_SIL", x, y, rng.uniform(0, 360), k) for i, (x, y, k) in enumerate(placed))
        s += f'<circle cx="{CX}" cy="{CY}" r="134" fill="none" stroke="#141a44" stroke-width="12" opacity=".18"/>'
        s += accent_ring(kind, 90, 22, 1.2, rng)
    elif kind == "raspberry":
        s += medallion(b, hi, 138)
        s += border(RS, "RASP_SIL", 1.2, 38, rot_in=False, spin=47)
        s += rings(RS, "RASP_SIL", ((114, 21, 1.45), (54, 10, 1.4)), rng, "any")
        s += accent_ring(kind, 84, 20, 1.4, rng)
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
        s += border(["blk%d" % i for i in range(6)], "BLACK_SIL", 1.2, 38, inset=15)
        s += rings(["blk%d" % i for i in range(6)], "BLACK_SIL", ((114, 20, 1.5), (56, 10, 1.45)), rng, "out")
        s += accent_ring(kind, 85, 20, 1.3, rng)
    elif kind == "mango":
        s += medallion(b, hi, 138)
        s += border(["mgc0"], "MC_SIL", .72, 40, inset=13)
        S6._c[0] += 1; cid = f"mm{S6._c[0]}"
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="128"/></clipPath><g clip-path="url(#{cid})">{G.rose_rings(CX, CY, 132, 1.7, rng, r0=4, dr=9.6, gap=17)}</g>'
        s += accent_ring(kind, 130, 30, 1.05, rng)
    elif kind == "peach":
        s += medallion(b, hi, 138)
        s += border(["pw7"], "PW_SIL", .78, 40, inset=14)
        S6._c[0] += 1; cid = f"pp{S6._c[0]}"
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="128"/></clipPath><g clip-path="url(#{cid})">{G.rose_rings(CX, CY, 132, 1.55, rng, pid="pw7", sil="PW_SIL", r0=4, dr=10.5, gap=17)}</g>'
        s += accent_ring(kind, 130, 30, 1.05, rng)
    s += corners2(kind, rng)
    if centre:
        s += showpiece(kind, rng)
        s += card(NAME[kind], CX + 40, CY - 38, -8, 1.0)
    return s
'''
s = s[:a] + new.lstrip("\n") + s[b:]
# card: shrink long names
s = s.replace('font-size="11" fill="#b0803a">{text}</text>', 'font-size="{11 if len(text) < 8 else 9}" fill="#b0803a">{text}</text>')
# apricot wedge in defs
s = s.replace("{G.defs()}{s}</svg>", "{G.defs()[:-7]}<g id=\"pw7\">{apricot()}</g></defs>{s}</svg>")
s = s.replace("finale_board(k, CENTRE.get(k, False))", "finale_board(k, True)").replace('{" (centrepiece + name card)" if CENTRE.get(k) else ""}', "")
s = s.replace('art = finale("strawberry")', 'art = finale("strawberry", False)')
open(p, "w", encoding="utf-8").write(s)
