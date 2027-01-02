# Tartlet round 5: bigger fruit on its own jam glaze, a sliced-mango rose, peach halves (no skin),
# Pudding & Co.-style toppings, and a real fluted shell (one continuous baked edge, not a ring of circles).
import math, random
import tart4 as F
from tart4 import O, blob, circ, f1, ol, shadow
FK = 1.85

# ============================================================ MANGO: thin slices rolled into a rose (no skin)
def mslice(L, W, c, face, edge):
    d = f"M0 0C{f1(W)} {f1(-L*.25)} {f1(W*.9)} {f1(-L*.85)} {f1(W*.3)} {f1(-L)}Q0 {f1(-L*1.04)} {f1(-W*.3)} {f1(-L)}C{f1(-W*.9)} {f1(-L*.85)} {f1(-W)} {f1(-L*.25)} 0 0Z"
    face_d = f"M{f1(-W*.15)} {f1(-L*.2)}C{f1(W*.35)} {f1(-L*.35)} {f1(W*.5)} {f1(-L*.8)} {f1(W*.1)} {f1(-L*.94)}C{f1(-W*.3)} {f1(-L*.8)} {f1(-W*.55)} {f1(-L*.45)} {f1(-W*.15)} {f1(-L*.2)}Z"
    return (f'<path d="{d}" fill="{c}" {ol(1.1)}/><path d="{face_d}" fill="{face}"/>'
            f'<path d="M{f1(W*.78)} {f1(-L*.55)}C{f1(W*.8)} {f1(-L*.8)} {f1(W*.5)} {f1(-L*.98)} {f1(W*.1)} {f1(-L*1.0)}" fill="none" stroke="{edge}" stroke-width="1.3" stroke-linecap="round"/>')
MC = "M-19 4.4C-19.6 3 -19 1.2 -17.6 -.6C-12 -9.6 12 -9.6 17.6 -.6C19 1.2 19.6 3 19 4.4C12 .4 -12 .4 -19 4.4Z"
def mcres(v=0, rng=None):
    s = f'<path d="{MC}" fill="#f28c12"/>'
    s += '<path d="M-15 1.8C-10 -6.4 10 -6.4 15 1.8C9 -1.4 -9 -1.4 -15 1.8Z" fill="#fbae2c"/>'      # the lit face of the slice
    s += '<path d="M-17 -1C-12 -10.2 12 -10.2 17 -1C12 -8.2 -12 -8.2 -17 -1Z" fill="#d8700a"/>'    # its curled outer edge
    s += blob(-6, -3.6, 5, 1.3, -8, .45, "#ffe08a")
    s += f'<path d="{MC}" fill="none" {ol(1.5)}/>'
    return s
MC_SIL = f'<path d="{MC}"/>'
def rose_rings(cx, cy, rmax, k, rng, pid="mgc0", sil="MC_SIL", r0=5, dr=8.6, gap=14):
    out, r = [], r0 * k
    while r < rmax:
        n = max(3, int(2 * math.pi * r / (gap * k)))
        off = rng.uniform(0, 2 * math.pi)
        for i2 in range(n):
            a = off + i2 * 2 * math.pi / n + rng.uniform(-.04, .04)
            out.append((r, cx + r * math.cos(a), cy + r * math.sin(a), math.degrees(a) + 90 + rng.uniform(-8, 8), rng.uniform(.92, 1.06)))
        r += dr * k * rng.uniform(.95, 1.05)
    out.sort(key=lambda t: -t[0])
    return "".join(use(pid, sil, x, y, a, s2 * k, 1, 1.5, .28) for _, x, y, a, s2 in out)
def mango_rose(v=0, rng=None):
    rng = random.Random(v * 5 + 9)
    # drawn standalone (hero, variants): the slices inline
    out, r = [], 6.0
    s = '<circle r="27" fill="#f08e14"/>'
    while r < 24:
        n = max(6, int(2 * math.pi * r / 10.5))
        off = rng.uniform(0, 6.3)
        for i2 in range(n):
            a = off + i2 * 2 * math.pi / n
            out.append((r, r * math.cos(a), r * math.sin(a), math.degrees(a) + 90 + rng.uniform(-8, 8)))
        r += 6.6
    out.sort(key=lambda t: -t[0])
    for rr, x, y, a in out:
        kk = .4 + rr / 48
        s += f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(a)}) scale({kk:.2f})"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{MC_SIL}</g>{mcres()}</g>'
    s += f'<path d="M-3.4 1C-3.6 -3.2 2.4 -4.2 3.6 -1C4.2 1.4 1.4 3.4 -.8 2.2" fill="#fbae2c" {ol(1.3)}/>'   # the rolled bud in the middle
    return s
ROSE_SIL = '<circle r="21.5"/>'
def mango_loose(v=0, rng=None):   # a single slice laid flat, to tuck between roses
    return f'<g transform="rotate(90) translate(0 11)">{mslice(22, 6.4, "#f39a18", "#fbb534", "#d8760c")}</g>'
LOOSE_SIL = '<ellipse rx="11.5" ry="6.5"/>'

# ============================================================ PEACH: poached halves, cut side up, no skin
PW = "M-19 5C-16 -13 16 -13 19 5C12 -.6 -12 -.6 -19 5Z"
def peach_w(v=0, rng=None):
    s = f'<path d="{PW}" fill="#fdc684"/>'
    s += '<path d="M-14.6 1.6C-10 -7 10 -7 14.6 1.6C9 -1.4 -9 -1.4 -14.6 1.6Z" fill="#ffdfa8"/>'       # pale middle
    s += '<path d="M-19 5C-16 -13 16 -13 19 5C15.8 -8.8 -15.8 -8.8 -19 5Z" fill="#f7a276"/>'            # a soft blush where the skin was
    s += '<path d="M-9 -6.4C-4.5 -8.6 4.5 -8.6 9 -6.4C4.5 -7.6 -4.5 -7.6 -9 -6.4Z" fill="#f08a6a"/>'
    s += blob(-6, -3.4, 5, 1.4, -8, .5, "#fff3dc")
    s += f'<path d="{PW}" fill="none" {ol(1.5)}/>'
    return s
PW_SIL = f'<path d="{PW}"/>'
def peach_fan(v=0, rng=None):
    rng = random.Random(v * 7 + 1)
    s = ""
    for i2 in range(5):
        a = -40 + i2 * 20 + rng.uniform(-4, 4)
        s += f'<g transform="rotate({f1(a)}) translate(0 -14)"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{PW_SIL}</g>{peach_w()}</g>'
    return s
def peach_half(v=0, rng=None): return peach_fan(v, rng)
PHALF_SIL = '<path d="M0 0L-26 -18Q0 -36 26 -18Z"/>'

# ============================================================ piece library (reuse round-4 fruit)
LIB = {
    "strawberry": [("sbh%d" % i, F.straw_half, i, "STRAW_SIL", 1) for i in range(5)],
    "raspberry": [("rsp%d" % i, F.rasp, i, "RASP_SIL", 1) for i in range(6)],
    "blackberry": [("blk%d" % i, F.black, i, "BLACK_SIL", 1) for i in range(6)],
    "blueberry": [("blu%d" % i, F.blue, i, "BLUE_SIL", 1) for i in range(8)],
    "kiwi": [("kw%d" % i, F.kiwi, i, "KIWI_SIL", 1) for i in range(5)] + [("kwh6", F.kiwi, 6, "KIWI_H_SIL", .2)],
    "peach": [("pw0", peach_w, 0, "PW_SIL", 1)],
    "mango": [("mgc0", mcres, 0, "MC_SIL", 1)],
}
SILS = {"STRAW_SIL": F.STRAW_SIL, "RASP_SIL": F.RASP_SIL, "BLACK_SIL": F.BLACK_SIL, "BLUE_SIL": F.BLUE_SIL,
        "KIWI_SIL": F.KIWI_SIL, "KIWI_H_SIL": F.KIWI_H_SIL, "PHALF_SIL": PHALF_SIL, "PW_SIL": PW_SIL, "ROSE_SIL": ROSE_SIL, "MC_SIL": MC_SIL}
def defs():
    F.SW = .72
    s = "<defs>"
    for k, v in SILS.items(): s += f'<g id="s_{k}">{v}</g>'
    for kind, lst in LIB.items():
        for pid, fn, v, sil, w in lst: s += f'<g id="{pid}">{fn(v)}</g>'
    s += TOP_DEFS()
    F.SW = 1.0
    return s + "</defs>"
def use(pid, sil, x, y, a, k, sdx=1.3, sdy=1.9, sop=.3):
    return (f'<use href="#s_{sil}" transform="translate({f1(x+sdx*k)} {f1(y+sdy*k)}) rotate({f1(a)}) scale({k:.3f})" fill="#3a1208" opacity="{sop}"/>'
            f'<use href="#{pid}" transform="translate({f1(x)} {f1(y)}) rotate({f1(a)}) scale({k:.3f})"/>')

# each fruit's own jam glaze: base, a deeper pool tone, and soft round gloss blobs
GLAZE = {"strawberry": ("#b3203a", "#8e1428", "#f07a8a"), "raspberry": ("#a3123a", "#7a0a2a", "#f0709a"),
         "blackberry": ("#4a1848", "#32103a", "#a070b0"), "blueberry": ("#343c86", "#242a66", "#8e9ad8"),
         "kiwi": ("#8cb030", "#6e9420", "#d8ec8a"), "peach": ("#f6b86a", "#eaa050", "#ffe6b4"),
         "mango": ("#f08e14", "#d4700a", "#ffd070")}
def glaze(kind, W, H, rng):
    b, d, hi = GLAZE[kind]
    s = f'<rect x="-40" y="-40" width="{W+80}" height="{H+80}" fill="{b}"/>'
    for _ in range(max(2, int(W * H / 2200))):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        s += f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(rng.uniform(8, 18))}" ry="{f1(rng.uniform(5, 10))}" fill="{d}" opacity=".55" transform="rotate({rng.randrange(180)} {f1(x)} {f1(y)})"/>'
    for _ in range(max(2, int(W * H / 1500))):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        s += blob(x, y, rng.uniform(1.6, 3.4), rng.uniform(1, 1.8), -30, .5, hi)
    return s

def field(kind, W, H, k=1.0, seed=0):
    k *= FK
    rng = random.Random(f"{kind}{W}{H}{seed}")
    lst = LIB[kind]
    def pick(l):
        t = rng.uniform(0, sum(e[4] for e in l))
        for e in l:
            t -= e[4]
            if t <= 0: return e
        return l[-1]
    def pack(sp, jit, rots, scales, l=lst):
        margin = sp * 1.2
        out = []
        y, row = -margin, 0
        while y < H + margin:
            x = -margin + (sp / 2 if row % 2 else 0) + rng.uniform(-sp * .25, sp * .25)
            while x < W + margin:
                out.append((y + rng.uniform(-jit, jit), x + rng.uniform(-jit, jit), rng.uniform(*rots), rng.uniform(*scales), pick(l)))
                x += sp * rng.uniform(.9, 1.12)
            y += sp * .88 * rng.uniform(.93, 1.07)
            row += 1
        out.sort(key=lambda t: t[0] + rng.uniform(-sp * .4, sp * .4))
        return "".join(use(e[0], e[3], x, y, a, s * k) for y, x, a, s, e in out)
    g = glaze(kind, W, H, rng)
    if kind == "strawberry": g += pack(25 * k, 3.5 * k, (-40, 40), (.86, 1.12))
    elif kind == "raspberry": g += pack(24 * k, 3 * k, (0, 360), (.86, 1.1))
    elif kind == "blackberry": g += pack(22 * k, 3 * k, (-180, 180), (.86, 1.1))
    elif kind == "blueberry": g += pack(17 * k, 2.4 * k, (0, 360), (.8, 1.12))
    elif kind == "kiwi": g += pack(28 * k, 3.4 * k, (-180, 180), (.86, 1.12))
    elif kind == "peach":
        # fanned crescent rows that follow a gentle wave, blush edge up, each slice overlapping the last
        out = []
        sp, sy = 22 * k, 11 * k
        ph, y, row = rng.uniform(0, 6.3), -sy * 2, 0
        while y < H + sy * 2:
            x = -sp + (sp / 2 if row % 2 else 0) + rng.uniform(-4, 4)
            while x < W + sp:
                wave = math.sin(x / (W * .5 + 40) * 3.2 + ph + row * .35)
                out.append((y + wave * 5 * k + rng.uniform(-1.5, 1.5) * k, x, wave * 14 + rng.uniform(-7, 7), rng.uniform(.9, 1.06)))
                x += sp * rng.uniform(.92, 1.04)
            y += sy * rng.uniform(.94, 1.06)
            row += 1
        out.sort(key=lambda t: t[0])
        g += "".join(use("pw0", "PW_SIL", x, y, a, s2 * k * .62, 1, 1.5, .26) for y, x, a, s2 in out)
    elif kind == "mango":
        cx0, cy0 = (W / 2, H / 2) if W > 300 else (W * rng.uniform(.35, .65), H * rng.uniform(.35, .65))
        rmax = math.hypot(max(cx0, W - cx0), max(cy0, H - cy0)) + 22 * k
        g += rose_rings(cx0, cy0, rmax, k * .62, rng)
    return g

KINDS = ["strawberry", "blueberry", "raspberry", "kiwi", "blackberry", "mango", "peach"]

# ============================================================ TOPPINGS (flat, one brown line, Pudding & Co. style)
def rosette(v=0):
    n, ro, ri = 8, 10.5, 7.6
    pts = []
    for i in range(n * 2):
        a = math.radians(i * 180 / n - 90)
        r = ro if i % 2 == 0 else ri
        pts.append((r * math.cos(a), r * math.sin(a)))
    d = "M" + " ".join(f"Q{f1(pts[i][0])} {f1(pts[i][1])} {f1((pts[i][0]+pts[(i+1)%len(pts)][0])/2)} {f1((pts[i][1]+pts[(i+1)%len(pts)][1])/2)}" for i in range(len(pts)))[1:]
    d = f"M{f1((pts[-1][0]+pts[0][0])/2)} {f1((pts[-1][1]+pts[0][1])/2)}" + d.replace("Q", " Q", 0) + "Z"
    d = f"M{f1((pts[-1][0]+pts[0][0])/2)} {f1((pts[-1][1]+pts[0][1])/2)}" + "".join(f"Q{f1(pts[i][0])} {f1(pts[i][1])} {f1((pts[i][0]+pts[(i+1)%len(pts)][0])/2)} {f1((pts[i][1]+pts[(i+1)%len(pts)][1])/2)}" for i in range(len(pts))) + "Z"
    s = f'<path d="{d}" fill="#f6ecd6" {ol(1.3)}/>'
    s += f'<circle r="7.4" fill="#fbf4e4"/>'
    # the piped ridges, swirling into the peak
    for i in range(n):
        a = math.radians(i * 360 / n - 90)
        x1, y1 = ro * .92 * math.cos(a), ro * .92 * math.sin(a)
        a2 = a + .9
        s += f'<path d="M{f1(x1)} {f1(y1)}Q{f1(5.6*math.cos(a+.5))} {f1(5.6*math.sin(a+.5))} {f1(1.6*math.cos(a2))} {f1(1.6*math.sin(a2))}" fill="none" stroke="#e2cfa8" stroke-width="1.1" stroke-linecap="round"/>'
    s += f'<circle r="2.4" fill="#fffaf0" stroke="#e2cfa8" stroke-width=".8"/>'
    for x, y, a in ((-4.6, -4, 30), (5, 2.4, -20), (-1.6, 5.6, 70)):
        s += f'<ellipse cx="{x}" cy="{y}" rx=".9" ry=".4" fill="#b88a58" opacity=".6" transform="rotate({a} {x} {y})"/>'
    s += blob(-4, -5.6, 2.6, 1.1, -35, .7)
    return s
def gold_leaf(v=0):
    rng = random.Random(v)
    pts = []
    for i in range(16):
        a = i * 2 * math.pi / 16
        r = rng.uniform(2.6, 4.2) if i % 2 else rng.uniform(4.6, 6.6)
        pts.append((math.cos(a) * r, math.sin(a) * r * .85))
    d = "M" + "L".join(f"{f1(x)} {f1(y)}" for x, y in pts) + "Z"
    s = f'<path d="{d}" fill="#e6bf52" stroke="#a87a24" stroke-width=".7" stroke-linejoin="round"/>'
    s += f'<path d="M{f1(pts[1][0]*.5)} {f1(pts[1][1]*.5)}L{f1(pts[7][0]*.6)} {f1(pts[7][1]*.6)}M{f1(pts[4][0]*.5)} {f1(pts[4][1]*.5)}L{f1(pts[11][0]*.5)} {f1(pts[11][1]*.5)}" stroke="#c0902e" stroke-width=".6"/>'
    for x, y in ((-2, -1.4), (1.8, 1.2), (.4, -2.6)):
        s += f'<circle cx="{x}" cy="{y}" r=".9" fill="#fff4c0"/>'
    return s
def choc_curl(v=0):
    return (f'<g transform="rotate(-18)"><rect x="-10" y="-3.2" width="19" height="6.4" rx="3" fill="#5a3222" {ol(1.2)}/>'
            f'<path d="M-7 -3L-4 3M-2 -3L1 3M3 -3L6 3" stroke="#3e2016" stroke-width="1" stroke-linecap="round"/>'
            f'<path d="M-8.4 -1.6H6" stroke="#8a5a40" stroke-width="1.1" stroke-linecap="round"/>'
            f'<ellipse cx="9.2" cy="0" rx="2.2" ry="3.2" fill="#6e4030" {ol(1)}/><path d="M9.2 -1.6A1.4 1.6 0 1 1 8.4 .6" fill="none" stroke="#3e2016" stroke-width=".8"/></g>')
def almond(v=0):
    return (f'<path d="M0 -7.6C4.6 -5 5 3 0 7.6C-5 3 -4.6 -5 0 -7.6Z" fill="#f2dcb2" {ol(1.1)}/>'
            f'<path d="M0 -7.6C3 -5 3.2 3 0 7.6C2 3 2.2 -3 0 -7.6Z" fill="#d9a868"/>'
            f'<path d="M-1.6 -3.6Q-2 0 -1.2 3" fill="none" stroke="#fff2d6" stroke-width="1" stroke-linecap="round"/>')
def pistachio(v=0):
    rng = random.Random(v + 40)
    pts = [(math.cos(a) * r, math.sin(a) * r) for a, r in ((i * 2 * math.pi / 5 + rng.uniform(-.3, .3), rng.uniform(2, 3.4)) for i in range(5))]
    d = "M" + "L".join(f"{f1(x)} {f1(y)}" for x, y in pts) + "Z"
    return f'<path d="{d}" fill="#9cc25a" stroke="#5e7e30" stroke-width=".8" stroke-linejoin="round"/><circle cx="-.6" cy="-.6" r="1" fill="#c8e08e"/>'
def sugar_dust(W, H, seed=0, dens=1.0):
    rng = random.Random(seed)
    s = ""
    for _ in range(int(W * H / 26 * dens)):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        s += f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rng.uniform(.5, 1.3):.2f}" fill="#fffdf6" opacity="{rng.uniform(.7, .95):.2f}"/>'
    return s
def TOP_DEFS():
    s = f'<g id="t_ros">{rosette()}</g>'
    for i in range(3): s += f'<g id="t_gold{i}">{gold_leaf(i)}</g>'
    s += f'<g id="t_choc">{choc_curl()}</g><g id="t_alm">{almond()}</g>'
    for i in range(3): s += f'<g id="t_pis{i}">{pistachio(i)}</g>'
    s += '<g id="ts_ros"><circle r="9.4"/></g>'
    return s
def tuse(tid, x, y, a=0, k=1.0, sh=True):
    s = f'<use href="#ts_ros" transform="translate({f1(x+1.2)} {f1(y+1.8)}) scale({k})" fill="#3a1208" opacity=".25"/>' if sh and tid == "t_ros" else ""
    return s + f'<use href="#{tid}" transform="translate({f1(x)} {f1(y)}) rotate({f1(a)}) scale({k:.2f})"/>'

# ============================================================ THE SHELL: one continuous fluted, baked edge
CR, CRD, CRDD, CRL, CRLL = "#e4ad5e", "#c98c3e", "#a86c2a", "#f2c984", "#f8dca4"
def _rr_points(x, y, w, h, r, n):
    """n points evenly spaced by arc length round a rounded rectangle, with outward normals"""
    segs = []
    def line(ax, ay, bx, by): segs.append(("l", ax, ay, bx, by, math.hypot(bx - ax, by - ay)))
    def arc(cx, cy, a0): segs.append(("a", cx, cy, a0, 0, r * math.pi / 2))
    line(x + r, y, x + w - r, y); arc(x + w - r, y + r, -90)
    line(x + w, y + r, x + w, y + h - r); arc(x + w - r, y + h - r, 0)
    line(x + w - r, y + h, x + r, y + h); arc(x + r, y + h - r, 90)
    line(x, y + h - r, x, y + r); arc(x + r, y + r, 180)
    L = sum(sg[5] for sg in segs)
    out = []
    for i in range(n):
        t = i * L / n
        for sg in segs:
            if t <= sg[5]:
                if sg[0] == "l":
                    _, ax, ay, bx, by, ln = sg; u = t / ln
                    px, py = ax + (bx - ax) * u, ay + (by - ay) * u
                    nx, ny = (by - ay) / ln, -(bx - ax) / ln
                else:
                    _, cx, cy, a0, _, ln = sg; a = math.radians(a0 + 90 * t / ln)
                    px, py, nx, ny = cx + r * math.cos(a), cy + r * math.sin(a), math.cos(a), math.sin(a)
                out.append((px, py, nx, ny, i * L / n))
                break
            t -= sg[5]
    return out, L
def _circ_points(cx, cy, R, n):
    L = 2 * math.pi * R
    return [(cx + R * math.cos(a), cy + R * math.sin(a), math.cos(a), math.sin(a), R * a) for a in (i * 2 * math.pi / n for i in range(n))], L
def shell(pts, L, period=15.0, amp=6.0, band=13.0, inner_r=None):
    """pts: the custard edge (x, y, nx, ny, s). The shell runs outward from it: a crimped rim band, then the flutes."""
    nfl = max(8, round(L / period)); per = L / nfl
    def prof(sv): return math.sqrt(abs(math.cos(math.pi * sv / per)))            # 1 at crests, 0 in the valleys
    def ring(off, a_k=1.0, a_amp=amp):
        return "M" + "L".join(f"{f1(x + nx * (off + a_amp * a_k * prof(sv)))} {f1(y + ny * (off + a_amp * a_k * prof(sv)))}" for x, y, nx, ny, sv in pts) + "Z"
    s = f'<path d="{ring(band + 2.5, 1)}" fill="#5a3420" opacity=".22" transform="translate(2 3)"/>'
    s += f'<path d="{ring(band, 1)}" fill="{CRD}" stroke="{O}" stroke-width="2.4" stroke-linejoin="round"/>'  # baked crests
    s += f'<path d="{ring(band - 3.2, .82)}" fill="{CR}"/>'
    # pale valleys and browned ridge lines between the flutes
    for i in range(nfl):
        sv = i * per + per / 2                                           # a valley
        j = min(range(len(pts)), key=lambda q: abs(pts[q][4] - sv)) if len(pts) < 50 else int(sv / L * len(pts)) % len(pts)
        x, y, nx, ny, _ = pts[j]
        tx, ty = -ny, nx
        a0, a1 = band * .3, band + 1.2
        s += f'<path d="M{f1(x+nx*a0)} {f1(y+ny*a0)}L{f1(x+nx*a1)} {f1(y+ny*a1)}" stroke="{CRDD}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>'
        sc = i * per                                                     # a crest: a soft light stripe
        j2 = int(sc / L * len(pts)) % len(pts)
        x, y, nx, ny, _ = pts[j2]
        s += f'<path d="M{f1(x+nx*(band*.35))} {f1(y+ny*(band*.35))}L{f1(x+nx*(band+amp*.55))} {f1(y+ny*(band+amp*.55))}" stroke="{CRL}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>'
    # the crimped rim: a flat baked band with little pinched marks
    rs = random.Random(int(L))
    for _ in range(int(L * band / 40)):
        x, y, nx, ny, _ = pts[rs.randrange(len(pts))]
        o = rs.uniform(band * .45, band + amp * .4)
        s += f'<circle cx="{f1(x+nx*o)}" cy="{f1(y+ny*o)}" r="{rs.uniform(.5, 1.1):.1f}" fill="{CRLL}" opacity=".7"/>'
    s += f'<path d="{ring(band * .42, 0)}" fill="{CRL}" stroke="{CRD}" stroke-width="1.2"/>'
    ncr = int(L / 6.2)
    for i in range(ncr):
        x, y, nx, ny, _ = pts[int(i * len(pts) / ncr)]
        tx, ty = -ny, nx
        m = band * .21
        s += f'<path d="M{f1(x+nx*(m-2)-tx*1.2)} {f1(y+ny*(m-2)-ty*1.2)}L{f1(x+nx*(m+2)+tx*1.2)} {f1(y+ny*(m+2)+ty*1.2)}" stroke="{CRD}" stroke-width="1.1" stroke-linecap="round"/>'
    s += f'<path d="{ring(band * .42 - .6, 0)}" fill="none" stroke="{CRLL}" stroke-width="1" opacity=".8"/>'
    return s
def custard_in(pts, clipid, lip=True):
    d = "M" + "L".join(f"{f1(x)} {f1(y)}" for x, y, *_ in pts) + "Z"
    s = f'<clipPath id="{clipid}"><path d="{d}"/></clipPath><path d="{d}" fill="#fbe6a4"/>'
    if lip:   # the pastry lip's soft shadow falling onto the custard
        s += f'<g clip-path="url(#{clipid})"><path d="{d}" fill="none" stroke="#d9a85a" stroke-width="11" opacity=".38"/><path d="{d}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".35"/></g>'
    return s, d

def square_shell(W=352, H=356, gx=17, gy=17, n=5, p=64):
    x0, y0, w, h = gx - 3, gy - 3, n * p + 6, n * p + 6
    pts, L = _rr_points(x0, y0, w, h, 10, 1400)
    s = shell(pts, L, period=15.5, amp=4.2, band=9.5)
    c, d = custard_in(pts, "cq%d" % n)
    return s + c, d
def round_shell(cx, cy, R):
    pts, L = _circ_points(cx, cy, R, 1800)
    s = shell(pts, L, period=18, amp=8, band=25)
    c, d = custard_in(pts, "cr%d" % int(R))
    return s + c, d
