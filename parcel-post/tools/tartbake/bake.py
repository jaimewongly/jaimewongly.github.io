# Tartlet: bake the round-9 mock drawings (tools/tartbake/mock, the approved mock source) into js/tart-art.js.
# python parcel-post/tools/tartbake/bake.py
# Writes the data block between the /*BAKE-START*/ and /*BAKE-END*/ markers: the fruit piece defs (pruned to what is
# used), each fruit's dense gameplay field, each finale's base, its four corner toppings, its centrepiece and the
# square fluted shell. The <use> pairs are packed into {..} tokens that tart-art.js unpacks.
# Fixes from Jaime's review of round 9 are applied here, over the mock:
#   1. vanilla specks: small dark brown-black specks and fine flecks (not pale dots)
#   3. berry fields: bigger, fewer berries with lighter outlines
#   4. peach: radial fans, not scales
import sys, os, re, math, random, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "mock"))
import sheet9 as S9
from sheet9 import G, F, S6, B, S8, S7, use, tuse, O, f1, GX, GY, WB, CX, CY
import tart2

# ---------------------------------------------------------------- 1. vanilla bean: dark specks and fine flecks
SPK, SPK2 = "#1f1008", "#2e180c"
def specks(rng, n, R, op=.42, rmin=.32, rmax=.5, shape="disc", W=None, ox=0, oy=0):
    s = ""
    for _ in range(n):
        if shape == "disc":
            r = R * math.sqrt(rng.random()); a = rng.uniform(0, 2 * math.pi); x, y = r * math.cos(a), r * math.sin(a)
        else:
            x, y = rng.uniform(0, W), rng.uniform(0, W)
        x += ox; y += oy
        if rng.random() < .4:   # a fine fleck: a tiny elongated seed
            s += f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{rng.uniform(1.1, 1.6):.2f}" ry=".5" transform="rotate({rng.randrange(180)} {f1(x)} {f1(y)})" fill="{SPK2}" opacity=".82"/>'
        else:
            s += f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rng.uniform(.5, .8):.2f}" fill="{SPK}" opacity=".9"/>'
    return s
S8.specks = specks
def custard10():
    return S7.custard() + specks(random.Random(3), 150, 0, shape="sq", W=WB + 12, ox=GX - 6, oy=GY - 6)
B.custard = custard10
S8.custard8 = custard10

# ---------------------------------------------------------------- 3. berry fields: bigger, fewer, lighter outlines
def light(svg, tone):
    svg = svg.replace(O, tone)
    return re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{float(m.group(1)) * .62:.2f}"', svg)
def field_defs():
    F.SW = .72
    s = "".join(f'<g id="fbb{i}">{light(S8.blue8(i), "#2a3272")}</g>' for i in range(8))
    s += "".join(f'<g id="frs{i}">{light(F.rasp(i), "#861634")}</g>' for i in range(6))
    s += "".join(f'<g id="fbk{i}">{light(F.black(i), "#34102c")}</g>' for i in range(6))
    F.SW = 1.0
    return s

# ---------------------------------------------------------------- 4. peach: radial fans of slices (not scales)
def peach_fans(rng, cx=CX, cy=CY, rmax=250, k=1.12, r0=10):
    out, r, ring = [], r0, 0
    while r < rmax:
        n = max(7, int(2 * math.pi * r / (12.5 * k)))
        off = rng.uniform(0, 2 * math.pi)
        for i in range(n):
            a = off + i * 2 * math.pi / n
            out.append((r, i, cx + r * math.cos(a), cy + r * math.sin(a), math.degrees(a) + rng.uniform(-3, 3), ring))
        r += 25 * k; ring += 1
    out.sort(key=lambda t: (-t[0], t[1]))
    return "".join(use("pw8" if (i + rg) % 3 else "pw7", "PW_SIL", x, y, a, k * rng.uniform(.96, 1.04), 1, 1.5, .26) for _, i, x, y, a, rg in out)
B.peach_scales = lambda rng, *a, **kw: peach_fans(rng, k=1.02)

def field10(kind):
    rng = random.Random("fd" + kind)
    s = S8.glazebed(kind)
    pick = lambda l: l[rng.randrange(len(l))]
    if kind == "blueberry":
        s += S8.hexfield(22, lambda x, y: use("fbb%d" % rng.randrange(8), "BLUE_SIL", x, y, rng.uniform(0, 360), 2.15), rng)
    elif kind == "raspberry":
        s += S8.hexfield(26, lambda x, y: use("frs%d" % rng.randrange(6), "RASP_SIL", x, y, rng.uniform(0, 360), 1.95), rng)
    elif kind == "blackberry":
        s += S8.hexfield(27.5, lambda x, y: use("fbk%d" % rng.randrange(6), "BLACK_SIL", x, y, rng.uniform(0, 360), 2.15), rng)
    elif kind == "peach":
        return C.field_peach()          # Jaime 2027-01-02: peach slices laid as a rose like the mango
    elif kind in ("lemon", "cherry"):   # tarts 8 and 9 (2027-01-02): mock/lemoncherry.py
        import lemoncherry as LC
        return LC.field(kind)
    elif kind == "strawberry":
        s += S8.hexfield(21, lambda x, y: use("sbh%d" % rng.randrange(5), "STRAW_SIL", x, y, rng.uniform(0, 360), 1.55), rng)
    else:
        return S9.field9(kind)
    return s

# ---------------------------------------------------------------- Jaime 2027-01-02: every tart is PURE single fruit
# the second-fruit rings become cream rosette rings, every corner gets a plain cream rosette (no berry on it), and the
# strawberry field loses its odd blueberry; the centrepiece is a plain top-down cream swirl until the redesign lands
_tuse0 = B.tuse
B.tuse = lambda tid, *a, **kw: _tuse0("t_ros" if tid == "t_rosb" else tid, *a, **kw)
B.accent_ring = lambda kind, r, n, k, rng: B.cream_ring(r, n, k, rng)
B.corners2 = lambda kind, rng, k=2.0: "".join(_tuse0("t_ros", GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76), 0, k) for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)))
_border0 = B.border
CUR = [None]
def _border(pid, sil, k, n, **kw):
    if CUR[0] == "blackberry" and sil == "RASP_SIL": pid, sil, k = ["blk%d" % i for i in range(6)], "BLACK_SIL", k * 1.15
    return _border0(pid, sil, k, n, **kw)
B.border = _border
def pure_centre(kind, rng=None):
    return f'<g transform="translate({CX} {CY})">{S8.dome8(34)}</g>'

FRUITS = S9.FRUITS + ["lemon", "cherry"]   # appended, so the old rotation order (and old saves' tarts) stay put
fix = lambda s: s.replace('href="#blu', 'href="#bb').replace('href="#kw', 'href="#kk')

# ---------------------------------------------------------------- Jaime 2027-01-02 (round 3): the final centrepieces
# mock/centres.py: finale_pure (own fruit only, no plain cream dots), shaped star-tip corner rosettes, and her picked
# top-down piped-cream centrepieces with edible flowers and gold leaf (the gold comes last, in the form the win lifts)
import centres as C
def finale_parts(kind):
    base = C.finale_pure(kind, corners=False)
    tops = [[round(x, 1), round(y, 1), a] for x, y, a in C.corner_tops(kind)]
    return base, tops, C.tartCentre(kind)
def finale_parts_r9(kind):
    CUR[0] = kind
    c2 = B.corners2
    B.corners2 = lambda kind, rng, k=2.0: ""
    base = fix(B.finale(kind, False))
    B.corners2 = c2
    rng = random.Random("tops")
    tops = []
    for qx, qy in ((0, 0), (1, 1), (1, 0), (0, 1)):
        x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
        art = _tuse0("t_ros", x, y, qx * 40, 2.0)
        tops.append([round(x, 1), round(y, 1), art])
    show = pure_centre(kind)
    return base, tops, show

# ---------------------------------------------------------------- packing
PAIR = re.compile(r'<use href="#s_(\w+)" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\) scale\(([-\d.]+)\)" fill="#3a1208" opacity="([\d.]+)"/>'
                  r'<use href="#([\w]+)" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(\4\) scale\(\5\)"/>')
ONE = re.compile(r'<use href="#([\w]+)" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\) scale\(([-\d.]+)\)"/>')
def num(v):
    v = float(v); s = ("%.2f" % v).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s.replace("0.", ".", 1) if s.startswith("0.") else s.replace("-0.", "-.", 1)
def pack(s):
    s = PAIR.sub(lambda m: "{" + ",".join([m.group(7), m.group(1), num(m.group(8)), num(m.group(9)), num(m.group(4)), num(m.group(5)),
                                           num(float(m.group(2)) - float(m.group(8))), num(float(m.group(3)) - float(m.group(9))), num(m.group(6))]) + "}", s)
    s = ONE.sub(lambda m: "{" + ",".join([m.group(1), num(m.group(2)), num(m.group(3)), num(m.group(4)), num(m.group(5))]) + "}", s)
    s = re.sub(r'(?<=[ "(,])(-?\d+)\.0(?=[ ",)])', r"\1", s)
    s = re.sub(r'(?<=[ "(,])0\.(\d)', r".\1", s)
    s = s.replace("\n", "")
    return s

def top_elements(defs):
    """split a run of top-level elements into {id: element}"""
    out, depth, start = {}, 0, None
    for m in re.finditer(r"<(/?)(\w+)([^>]*?)(/?)>", defs):
        close, selfc = m.group(1), m.group(4)
        if not close:
            if depth == 0: start = m.start()
            if not selfc: depth += 1
            elif depth == 0:
                el = defs[start:m.end()]; i = re.search(r'id="([^"]+)"', el)
                if i: out[i.group(1)] = el
        else:
            depth -= 1
            if depth == 0:
                el = defs[start:m.end()]; i = re.search(r'id="([^"]+)"', el)
                if i: out[i.group(1)] = el
    return out

if __name__ == "__main__":
    defs_all = S9.all_defs()
    defs_all = defs_all[defs_all.index("<defs>") + 6: defs_all.rindex("</defs>")] + field_defs()
    els = top_elements(defs_all)
    data = {"field": {}, "base": {}, "tops": {}, "show": {}, "glaze": {}}
    for k in FRUITS:
        data["field"][k] = field10(k)
        b, t, sh = finale_parts(k)
        data["base"][k], data["tops"][k], data["show"][k] = b, t, sh
        data["glaze"][k] = G.GLAZE[k][0]
    x0, y0, w = GX - 3, GY - 3, 5 * 64 + 6
    pts, L = G._rr_points(x0, y0, w, w, 10, 900)
    sh = G.shell(pts, L, period=15.5, amp=4.2, band=9.5)
    c, cd = G.custard_in(pts, "tcq")
    sh += c
    data["shell"], data["shellClip"] = sh, cd
    data["custard"] = custard10()
    # the rounded rosette for the clues' spare use, the gold leaf and the rosette-with-berry are all in the defs
    # prune the defs to what is referenced (transitively)
    blob = json.dumps(data).replace('\\"', '"')
    need, todo = set(), set(re.findall(r'(?:href="#|url\(#)([\w-]+)', blob)) | set(re.findall(r"#([\w-]+)", "")) | {"t_ros", "t_rosb", "gold_b", "ts_ros"}
    # tokens name their ids too
    for tok in re.findall(r"\{([^}]*)\}", blob):
        p = tok.split(","); todo.add(p[0])
        if len(p) == 9: todo.add("s_" + p[1])
    while todo:
        i = todo.pop()
        if i in need or i not in els: continue
        need.add(i)
        todo |= set(re.findall(r'(?:href="#|url\(#)([\w-]+)', els[i]))
    defs = "".join(els[i] for i in els if i in need)
    data["defs"] = defs
    for key in ("field", "base", "show"):
        for k in FRUITS: data[key][k] = pack(data[key][k])
    for k in FRUITS: data["tops"][k] = [[x, y, pack(a)] for x, y, a in data["tops"][k]]
    data["defs"] = pack(re.sub(r"\s+", " ", data["defs"]))
    data["shell"] = pack(data["shell"]); data["custard"] = pack(data["custard"])
    js = json.dumps(data, separators=(",", ":"), ensure_ascii=True)
    path = os.path.join(HERE, "..", "..", "js", "tart-art.js")
    src = open(path, encoding="utf-8").read()
    a, b = src.index("/*BAKE-START*/"), src.index("/*BAKE-END*/")
    src = src[:a] + "/*BAKE-START*/" + js + src[b:]
    open(path, "w", encoding="utf-8", newline="\n").write(src)
    sizes = {k: len(json.dumps(v)) // 1000 for k, v in data.items()}
    print("baked", len(js) // 1000, "KB", sizes, "defs kept", len(need), "of", len(els))
