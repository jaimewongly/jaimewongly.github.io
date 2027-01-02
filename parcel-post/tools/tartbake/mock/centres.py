# Tartlet centrepieces, round 3: ALL TOP-DOWN, pure single fruit.
# tartCentre(kind, option) -> SVG in finale9 board units (viewBox 0 0 352 356, centre CX, CY = 177); option 0 = A, 1 = B.
# finale_pure(kind)       -> the round-9 finale, own fruit only, no plain cream dots, build-style vanilla specks; no centre.
# peach_rose(rng, ...)    -> peach slices laid as a rose like the mango tart (replaces the peach scales/fans).
# field_peach()           -> the dense peach gameplay field, as a rose.
# Every cream piece has real piped shape (star-tip ridges, a swirl line, a soft peak or shell ridges), never a plain circle.
# Needs sheet9.all_defs() in the page (gold_b, fruit pieces, pw7/pw8, silhouettes). Earlier rounds: centres_r1.py, centres_r2.py.
import math, random
import sheet9 as S9
import sheet9base as B
import sheet8 as S8
import sheet7 as S7
from sheet7 import G, use, tuse, O, f1, CX, CY, GX, GY, WB, CREAM, CREAM_D, CREAM_L

SHC = "#3a1208"
CR_M = "#ead4a6"        # mid cream (ridge valleys)
def ow(w=1.5): return f'stroke="{O}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
GOLD = []
def gold(x, y, k=2.6, rot=0):
    """REAL gold leaf (sheet9 gold_b), big; recorded, and drawn once on top by tartCentre (the win lifts it as its own beat)"""
    GOLD.append((x, y, k))
    return ""
_u = [0]
def uid(p): _u[0] += 1; return f"{p}{_u[0]}"
def polar(r, a): return r * math.cos(a), r * math.sin(a)
def poly(pts): return "M" + "L".join(f"{f1(x)} {f1(y)}" for x, y in pts) + "Z"

# ---------------------------------------------------------------- vanilla custard: the build's dark specks and fine flecks (parcel-post/tools/tartbake/bake.py)
SPK, SPK2 = "#1f1008", "#2e180c"
def specks(rng, n, W, ox, oy):
    s = ""
    for _ in range(n):
        x, y = ox + rng.uniform(0, W), oy + rng.uniform(0, W)
        if rng.random() < .4:
            s += f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{rng.uniform(1.1, 1.6):.2f}" ry=".5" transform="rotate({rng.randrange(180)} {f1(x)} {f1(y)})" fill="{SPK2}" opacity=".82"/>'
        else:
            s += f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rng.uniform(.5, .8):.2f}" fill="{SPK}" opacity=".9"/>'
    return s
def custard_vanilla():
    return S7.custard() + specks(random.Random(3), 150, WB + 12, GX - 6, GY - 6)

# ============================================================ piped cream, from above (light from upper-left)
def rosette(x, y, r, n=8, twist=1.25, rot=0.0, peak=True):
    """a star-tip rosette from above: a scalloped rim, ridges swirling in to a soft off-centre peak"""
    m = n * 6                                                        # six points a lobe: smooth at phone size, light to bake
    rim = [polar(r * (1 + .085 * math.cos(n * t)), t) for t in [rot + i * 2 * math.pi / m for i in range(m)]]
    d = "M" + "L".join(f"{x + px:.1f} {y + py:.1f}".replace(".0 ", " ") for px, py in rim) + "Z"
    cid = uid("rz")
    s = f'<circle cx="{f1(x + r*.14)}" cy="{f1(y + r*.22)}" r="{f1(r*1.04)}" fill="{SHC}" opacity=".22"/>'
    s += f'<path d="{d}" fill="{CREAM}"/><clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})">'
    s += f'<circle cx="{f1(x + r*.55)}" cy="{f1(y + r*.62)}" r="{f1(r*.95)}" fill="{CREAM_D}" opacity=".38"/>'
    sw = max(.8, r * .055)
    for i in range(n):
        t0 = rot + (i + .5) * 2 * math.pi / n                          # from the notch between two lobes
        p0 = polar(r * 1.02, t0); p1 = polar(r * .66, t0 + twist * .42); p2 = polar(r * .16, t0 + twist)
        s += f'<path d="M{f1(x+p0[0])} {f1(y+p0[1])}Q{f1(x+p1[0])} {f1(y+p1[1])} {f1(x+p2[0])} {f1(y+p2[1])}" fill="none" stroke="{CREAM_D}" stroke-width="{f1(sw)}" stroke-linecap="round"/>'
        c0 = polar(r * .88, t0 + math.pi / n); c1 = polar(r * .58, t0 + math.pi / n + twist * .42); c2 = polar(r * .24, t0 + math.pi / n + twist * .9)
        s += f'<path d="M{f1(x+c0[0])} {f1(y+c0[1])}Q{f1(x+c1[0])} {f1(y+c1[1])} {f1(x+c2[0])} {f1(y+c2[1])}" fill="none" stroke="{CREAM_L}" stroke-width="{f1(sw*1.5)}" stroke-linecap="round" opacity=".85"/>'
    s += "</g>" + f'<path d="{d}" fill="none" {ow(max(1.0, min(1.5, r * .1)))}/>'
    if peak:
        s += f'<path d="M{f1(x - r*.14)} {f1(y + r*.02)}C{f1(x - r*.16)} {f1(y - r*.2)} {f1(x + r*.12)} {f1(y - r*.24)} {f1(x + r*.14)} {f1(y - r*.04)}" fill="none" stroke="{O}" stroke-width="{f1(max(.8, r*.07))}" stroke-linecap="round" opacity=".6"/>'
    return s
def shell(x, y, ang, L, W):
    """a star-tip shell from above: round ridged head tapering to a soft tail along ang"""
    d = f"M0 {-W}C{W*1.1} {-W} {L*.55} {-W*.45} {L} 0C{L*.55} {W*.45} {W*1.1} {W} 0 {W}C{-W*1.35} {W} {-W*1.35} {-W} 0 {-W}Z"
    a = math.degrees(ang)
    cid = uid("sh")
    lx, ly = math.cos(-ang) * -.6 - math.sin(-ang) * -.8, math.sin(-ang) * -.6 + math.cos(-ang) * -.8
    side = 1 if ly < 0 else -1
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(a)})">'
    s += f'<path d="{d}" transform="rotate({-a:.1f}) translate({W*.2:.1f} {W*.35:.1f}) rotate({a:.1f})" fill="{SHC}" opacity=".22"/>'
    s += f'<path d="{d}" fill="{CREAM}"/><clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})">'
    s += f'<rect x="{-W*2}" y="{f1(0 if side > 0 else -W*2)}" width="{L + W*3}" height="{W*2}" fill="{CREAM_D}" opacity=".4"/>'
    for j, f in enumerate((-.62, -.2, .2, .62)):       # star-tip ridges fanning from the head into the tail
        s += f'<path d="M{f1(-W*.9)} {f1(f*W*1.5)}Q{f1(L*.25)} {f1(f*W*1.05)} {f1(L*.9)} {f1(f*W*.1)}" fill="none" stroke="{CREAM_D}" stroke-width=".9" stroke-linecap="round"/>'
    s += f'<path d="M{f1(-W*.7)} {f1(-side*W*.42)}Q{f1(L*.25)} {f1(-side*W*.36)} {f1(L*.75)} {f1(-side*W*.05)}" fill="none" stroke="{CREAM_L}" stroke-width="{f1(W*.3)}" stroke-linecap="round" opacity=".9"/>'
    return s + f'</g><path d="{d}" fill="none" {ow(1.3)}/></g>'
def quenelle(x, y, ang, L, W):
    """a spooned quenelle from above: a smooth football with one curving spoon ridge"""
    d = f"M{-L} 0C{-L*.55} {-W*1.3} {L*.55} {-W*1.3} {L} 0C{L*.55} {W*1.3} {-L*.55} {W*1.3} {-L} 0Z"
    cid = uid("qn")
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(math.degrees(ang))})">'
    s += f'<path d="{d}" transform="translate(2 3)" fill="{SHC}" opacity=".22"/><path d="{d}" fill="{CREAM}"/>'
    s += f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})"><ellipse cx="{L*.2}" cy="{W*.9}" rx="{L*1.1}" ry="{W*.9}" fill="{CREAM_D}" opacity=".45"/></g>'
    s += f'<path d="M{-L*.8} {W*.1}C{-L*.3} {-W*.9} {L*.3} {W*.7} {L*.82} {-W*.1}" fill="none" stroke="{CREAM_D}" stroke-width="1.2" stroke-linecap="round"/>'
    s += f'<path d="M{-L*.7} {-W*.35}C{-L*.3} {-W*1.0} {L*.2} {-W*.5} {L*.6} {-W*.55}" fill="none" stroke="{CREAM_L}" stroke-width="{f1(W*.35)}" stroke-linecap="round" opacity=".9"/>'
    return s + f'<path d="{d}" fill="none" {ow(1.3)}/></g>'
def cream_flower(R=46, n=6):
    """a big piped cream flower: two layers of ridged petals round a small rosette"""
    s = f'<circle cx="4" cy="6" r="{R - 4}" fill="{SHC}" opacity=".18"/>'
    for rr, off in ((R, 0), (R * .64, math.pi / n)):
        for i in range(n):
            a = i * 2 * math.pi / n + off
            w = rr * .5
            d = f"M0 0C{f1(-w*.9)} {f1(-rr*.25)} {f1(-w)} {f1(-rr*.85)} 0 {f1(-rr)}C{f1(w)} {f1(-rr*.85)} {f1(w*.9)} {f1(-rr*.25)} 0 0Z"
            s += f'<g transform="rotate({f1(math.degrees(a))})"><path d="{d}" fill="{CREAM}" {ow(1.4)}/>'
            s += f'<path d="M{f1(w*.2)} {f1(-rr*.2)}C{f1(w*.75)} {f1(-rr*.4)} {f1(w*.7)} {f1(-rr*.8)} 0 {f1(-rr*.95)}C{f1(w*.5)} {f1(-rr*.75)} {f1(w*.55)} {f1(-rr*.4)} {f1(w*.2)} {f1(-rr*.2)}Z" fill="{CREAM_D}" opacity=".45"/>'
            s += f'<path d="M{f1(-w*.35)} {f1(-rr*.3)}Q{f1(-w*.45)} {f1(-rr*.7)} {f1(-w*.1)} {f1(-rr*.88)}M0 {f1(-rr*.25)}L0 {f1(-rr*.8)}M{f1(w*.3)} {f1(-rr*.3)}Q{f1(w*.4)} {f1(-rr*.65)} {f1(w*.12)} {f1(-rr*.85)}" fill="none" stroke="{CR_M}" stroke-width="1.4" stroke-linecap="round"/></g>'
    return s + rosette(0, 0, R * .26, 7, 1.2)
def tier_rosette(R=52):
    """a tiered star-tip crown: a ring of small rosettes, a ring of smaller ones, one at the top"""
    s = f'<circle cx="4" cy="6" r="{R - 4}" fill="{SHC}" opacity=".18"/>'
    for rr, n, r, a0 in ((R - 11, 12, 11.5, 0), (R - 29, 7, 10, .25)):
        s += "".join(rosette(*polar(rr, a0 + i * 2 * math.pi / n), r, 7, 1.2, i * .7) for i in range(n))
    return s + rosette(0, 0, 9, 7, 1.2)
def shell_crown(R=46, n=14, inner=True):
    """a double ring of star-tip shells pointing in, offset like dahlia petals, a rosette in the middle"""
    s = "".join(shell(*polar(R - 6, i * 2 * math.pi / n), i * 2 * math.pi / n + math.pi, 15, 7) for i in range(n))
    if inner: s += "".join(shell(*polar(R - 21, .3 + i * 2 * math.pi / 10), .3 + i * 2 * math.pi / 10 + math.pi, 12, 6.2) for i in range(10))
    return s + rosette(0, 0, 10, 7)

# ============================================================ edible flowers from above, at the fruit's detail level
def mix(a, b, t):
    pa, pb = [int(a[i:i+2], 16) for i in (1, 3, 5)], [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(pa[i] + (pb[i] - pa[i]) * t):02x}" for i in range(3))
def rose(x, y, k, base, rot=0, soft=False, line=None):
    """a garden rose from above: three rings of cupped two-tone petals with rolled lighter rims, a furled bud.
    soft: the rims are a gentle tonal lighten of the petal (the wine rose: a strong pale rim read as a mistake)"""
    dk, lt, rim = mix(base, "#300010", .35), mix(base, "#ffffff", .3), mix(base, "#ffffff", .55)
    if soft: lt, rim = mix(base, "#ffffff", .12), mix(base, "#ff6a9a", .3)
    # line: (outer ring, inner rings) outline colours instead of the house brown (the wine rose, 2027-01-02)
    lo, li = line if line else (O, O)
    sw = lambda c, w: f'stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="15.5" fill="{SHC}" opacity=".24"/>'
    for ri, (R, n, a0, w, col) in enumerate(((9.6, 6, 0, 7.4, base), (6.0, 5, 30, 5.8, mix(base, "#ffffff", .1)), (3.0, 4, 10, 4.2, mix(base, "#ffffff", .2)))):
        for i in range(n):
            a = math.radians(a0 + i * 360 / n)
            px, py = polar(R, a)
            s += (f'<g transform="translate({f1(px)} {f1(py)}) rotate({f1(math.degrees(a) + 90)})">'
                  f'<path d="M{-w} {w*.35}C{-w*1.05} {-w*.85} {w*1.05} {-w*.85} {w} {w*.35}C{w*.5} {w*.8} {-w*.5} {w*.8} {-w} {w*.35}Z" fill="{col}" {sw(lo if ri == 0 else li, 1.05)}/>'
                  f'<path d="M{-w*.7} {w*.5}C{-w*.4} {w*.05} {w*.4} {w*.05} {w*.7} {w*.5}C{w*.35} {w*.72} {-w*.35} {w*.72} {-w*.7} {w*.5}Z" fill="{dk}" opacity=".55"/>'
                  f'<path d="M{-w*.82} {-w*.05}C{-w*.6} {-w*.62} {w*.6} {-w*.62} {w*.82} {-w*.05}" fill="none" stroke="{rim}" stroke-width="{f1(w*.26)}" stroke-linecap="round"/>'
                  f'<path d="M{-w*.5} {-w*.2}Q0 {-w*.45} {w*.5} {-w*.2}" fill="none" stroke="{lt}" stroke-width="{f1(w*.16)}" stroke-linecap="round" opacity=".8"/></g>')
    s += f'<circle r="2.6" fill="{dk}" {sw(li, 1)}/><path d="M-1.4 1C-2.2 -.8 -.6 -2 .9 -1.4C2 -.8 1.6 .9 .4 1" fill="none" stroke="{rim}" stroke-width=".9" stroke-linecap="round"/>'
    return s + "</g>"
def rose_petal(x, y, k, base, rot=0):
    """a loose rose petal: cupped, a deeper heart at the base, a rolled lighter rim, fine veins"""
    dk, lt, rim = mix(base, "#300010", .35), mix(base, "#ffffff", .25), mix(base, "#ffffff", .5)
    d = "M0 8C-5.5 8 -9 3 -8.6 -2C-8.2 -6.5 -4.5 -9 -1.6 -8.2C-.8 -9.4 .8 -9.4 1.6 -8.2C4.5 -9 8.2 -6.5 8.6 -2C9 3 5.5 8 0 8Z"
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><path d="{d}" transform="translate(1.4 2)" fill="{SHC}" opacity=".22"/>'
    s += f'<path d="{d}" fill="{base}" {ow(1.1)}/>'
    s += f'<path d="M0 8C-3.6 8 -5.4 5 -4.6 2.6C-2.6 4 2.6 4 4.6 2.6C5.4 5 3.6 8 0 8Z" fill="{dk}" opacity=".6"/>'
    s += f'<path d="M-6.8 -3.2C-5.8 -7 -3 -7.6 -1.4 -6.6M1.4 -6.6C3 -7.6 5.8 -7 6.8 -3.2" fill="none" stroke="{rim}" stroke-width="1.6" stroke-linecap="round"/>'
    s += f'<path d="M0 5.5L0 -4.5M-1.2 4.6Q-3.6 0 -4.4 -3.6M1.2 4.6Q3.6 0 4.4 -3.6" fill="none" stroke="{lt}" stroke-width=".7" stroke-linecap="round" opacity=".8"/>'
    return s + "</g>"
def pansy(x, y, k, c, rot=0):
    """a viola/pansy face-on from above: two-tone petals with ruffled lighter edges, soft rays, a white throat, gold eye"""
    bk, lo = c
    ed, ed2, ray = mix(bk, "#ffffff", .3), mix(lo, "#ffffff", .3), mix(lo, "#100020", .45)
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="4" r="12" fill="{SHC}" opacity=".22"/>'
    def pet(a, L, W, col, edge):
        d = f"M0 0C{-W} {-L*.2} {-W*1.15} {-L*.95} {-W*.3} {-L}Q0 {-L*1.06} {W*.3} {-L}C{W*1.15} {-L*.95} {W} {-L*.2} 0 0Z"
        return (f'<g transform="rotate({a})"><path d="{d}" fill="{col}" {ow(1.15)}/>'
                f'<path d="M{-W*.8} {-L*.72}Q{-W*.5} {-L*1.0} 0 {-L*.98}Q{W*.5} {-L*1.0} {W*.8} {-L*.72}" fill="none" stroke="{edge}" stroke-width="1.6" stroke-linecap="round"/></g>')
    s += pet(-26, 12.5, 7.2, bk, ed) + pet(26, 12.5, 7.2, bk, ed)
    s += pet(-108, 10.5, 6.6, lo, ed2) + pet(108, 10.5, 6.6, lo, ed2) + pet(180, 12, 8.8, lo, ed2)
    for a in (-150, -128, 180, 152, 130, -100, 100):     # soft rays toward the eye, in the petal's own deeper tone
        L = 6.5 if abs(a) > 120 else 4.6
        ex, ey = L * math.sin(math.radians(a)), -L * math.cos(math.radians(a))
        s += f'<path d="M0 0L{f1(ex)} {f1(ey)}" stroke="{ray}" stroke-width=".9" stroke-linecap="round" opacity=".8"/>'
    s += f'<path d="M-3 1.2C-2.4 3.6 2.4 3.6 3 1.2C2 -.6 -2 -.6 -3 1.2Z" fill="#fff8e6"/>'
    s += f'<circle r="1.9" fill="#ffc21a" {ow(.8)}/>'
    return s + "</g>"
def calendula(x, y, k, outer, inner, eye, rot=0):
    """a calendula from above: three rows of notched, two-tone petals and a domed eye"""
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="15" fill="{SHC}" opacity=".22"/>'
    def pet(a, r0, L, W, col):
        tip = mix(col, "#ffffff", .25); base = mix(col, "#802000", .25)
        d = f"M{-W*.6} {-r0}C{-W} {-r0 - L*.5} {-W} {-r0 - L*.95} {-W*.45} {-r0 - L}L0 {-r0 - L*.88}L{W*.45} {-r0 - L}C{W} {-r0 - L*.95} {W} {-r0 - L*.5} {W*.6} {-r0}Z"
        return (f'<g transform="rotate({f1(a)})"><path d="{d}" fill="{col}" {ow(.9)}/>'
                f'<path d="M0 {-r0 - L*.15}L0 {-r0 - L*.75}" stroke="{base}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>'
                f'<path d="M{-W*.4} {-r0 - L*.88}L{W*.4} {-r0 - L*.88}" stroke="{tip}" stroke-width="1.1" stroke-linecap="round"/></g>')
    s += "".join(pet(i * 360 / 18, 4, 11, 2.6, outer) for i in range(18))
    s += "".join(pet(i * 360 / 15 + 9, 4, 8.2, 2.5, mix(outer, inner, .5)) for i in range(15))
    s += "".join(pet(i * 360 / 11 + 4, 3.5, 5.4, 2.3, inner) for i in range(11))
    s += f'<circle r="4.4" fill="{eye}" {ow(1)}/><circle cx="-.9" cy="-.9" r="2.4" fill="{mix(eye, "#ffffff", .25)}"/>'
    s += "".join(f'<circle cx="{f1(3.2*math.cos(i*1.047))}" cy="{f1(3.2*math.sin(i*1.047))}" r=".55" fill="{mix(eye, "#ffe080", .5)}"/>' for i in range(6))
    return s + "</g>"
def chamomile(x, y, k, rot=0):
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="12" fill="{SHC}" opacity=".22"/>'
    for i in range(16):
        a = i * 360 / 16
        s += (f'<g transform="rotate({a})"><path d="M-1.5 -3.5C-2.8 -7 -2.6 -11 -1.2 -12Q0 -12.6 1.2 -12C2.6 -11 2.8 -7 1.5 -3.5Z" fill="#ffffff" {ow(.9)}/>'
              f'<path d="M0 -4.5L0 -10.5" stroke="#e6dcc4" stroke-width=".8" stroke-linecap="round"/></g>')
    s += f'<circle r="4.8" fill="#f2b010" {ow(1)}/><circle cx="-1.1" cy="-1.1" r="2.7" fill="#ffd440"/>'
    s += "".join(f'<circle cx="{f1(3.4*math.cos(i*.9))}" cy="{f1(3.4*math.sin(i*.9))}" r=".5" fill="#ffe680"/>' for i in range(7))
    return s + "</g>"

# ---------------------------------------------------------------- colours (each tart's own family); strips let Jaime point to one
VIOLA_BLUES = {  # back petals, lower petals
    "periwinkle": ("#5a5ed8", "#7a82ec"), "cornflower": ("#2c6ad8", "#4a8cf0"),
    "ultramarine": ("#3a2ac0", "#5a4ad8"), "sky": ("#4a90e0", "#78b4f4")}
VIOLA = VIOLA_BLUES["cornflower"]
RASP_REDS = {"crimson": "#a8102c", "wine": "#7e0c30", "magenta": "#a8105a", "garnet": "#8c1020"}
RASP_ROSE = RASP_REDS["wine"]
ROSE_LINES = {"current": None, "A": ("#4a0620", "#4a0620"), "B": ("#3a0418", "#5e0c2c")}   # A: deep wine all over; B: darkest silhouette, softer garnet inside
RASP_LINE = "B"
PURPLES = {  # blackberry pansies
    "cooler": ("#3a2a8a", "#5a4cb0"), "warmer": ("#6a1a6e", "#8e3a90"), "lighter": ("#8458c8", "#a47ee0"),
    "redder": ("#6e1048", "#922a68"), "bluer": ("#2a2a9a", "#4848c0")}
BK_PANSY = PURPLES["redder"]   # Jaime 2027-01-02: the redder purple
STRAW_ROSE = "#c81a34"
PEACH_ROSE = "#d8505a"   # deep coral
PEACH_ROSE_DK = "#b82a5e"   # the darker pink rose beside it       # blush coral-peach
MANGO_CAL = ("#d8480a", "#f27a12", "#a8300a")   # deep red-orange so it stands off the mango
MARIGOLD = ("#e89a06", "#ffd23a", "#b86a06")

# ============================================================ the fourteen centres
def straw_A():   # the liked tiered crown of rosettes, a red garden rose on top, loose red petals, gold
    s = tier_rosette(52)
    s += rose(0, 0, 1.75, STRAW_ROSE)
    s += "".join(rose_petal(*polar(58, a), 1.35, STRAW_ROSE, math.degrees(a) + 90) for a in (-.9, 1.7, 3.4))
    return s + gold(-17, -15, 2.2)
def straw_B():   # shell crown with a red rose, petals between the shells, gold
    s = shell_crown(50)
    s += rose(0, 0, 1.6, STRAW_ROSE)
    return s + "".join(rose_petal(*polar(56, a), 1.2, STRAW_ROSE, math.degrees(a) + 90) for a in (-2.2, .2, 2.4)) + gold(18, -15, 2.0)
def blue_A():    # a ring of star-tip rosettes round a big rosette, periwinkle violas on alternate rosettes and in the middle
    s = f'<circle cx="4" cy="6" r="46" fill="{SHC}" opacity=".16"/>'
    s += "".join(rosette(*polar(36, i * 2 * math.pi / 6 - .4), 18, 9, 1.3, i * .8) for i in range(6))
    s += rosette(0, 0, 21, 10, 1.3)
    s += "".join(pansy(*polar(36, i * 2 * math.pi / 6 - .4), 1.2, VIOLA, i * 60) for i in range(0, 6, 2))
    return s + pansy(0, 0, 1.8, VIOLA) + gold(15, -13, 1.9)
def blue_B():    # a spiral of shells (a big piped swirl) with a viola posy
    s = shell_crown(48, 16)
    s += pansy(-10, -6, 1.4, VIOLA, -15) + pansy(12, -8, 1.25, VIOLA, 20) + pansy(0, 13, 1.3, VIOLA, 180)
    return s
def rasp_A():    # six spooned quenelles laid round a wine rose like a pinwheel (tangential, so they read as cream, not petals), gold
    s = "".join(quenelle(*polar(31, i * 2 * math.pi / 6), i * 2 * math.pi / 6 + math.pi / 2 + .42, 19, 9) for i in range(6))
    s += rose(0, 0, 1.6, RASP_ROSE, soft=True, line=ROSE_LINES[RASP_LINE])
    return s + gold(16, -15, 2.1)
def rasp_B():    # a big single star-tip rosette crowned with a wine rose and two loose petals
    s = rosette(0, 0, 46, 11, 1.35, peak=False)
    s += rose(0, -2, 1.6, RASP_ROSE)
    return s + rose_petal(30, 26, 1.2, RASP_ROSE, 40) + rose_petal(-32, 22, 1.1, RASP_ROSE, -50)
def kiwi_A():    # a big star-tip rosette (no more teardrop sun) with a chamomile posy
    s = rosette(0, 0, 46, 12, 1.4, peak=False)
    s += chamomile(0, -2, 1.6)
    return s + gold(16, -16, 2.1)
def kiwi_B():    # a ring of quenelles like a pinwheel, chamomile in the middle, gold
    s = "".join(quenelle(*polar(30, i * 2 * math.pi / 7), i * 2 * math.pi / 7 + .5, 17, 7.6) for i in range(7))
    return s + chamomile(0, 0, 1.5) + gold(16, -14, 2.0)
def bk_A():      # shell crown, pansies in the chosen purple, gold
    s = shell_crown(48)
    s += pansy(-3, -2, 1.6, BK_PANSY, -10) + pansy(30, 26, 1.05, BK_PANSY, 30) + pansy(-32, 24, 1.0, BK_PANSY, -30)
    return s + gold(18, -16, 2.0)
def bk_B():      # tiered rosette crown with a single big pansy
    s = tier_rosette(50)
    return s + pansy(0, 0, 1.9, BK_PANSY) + gold(-17, -15, 2.0)
def mango_A():   # the liked piped cream flower, ONE big calendula in the middle, gold
    return cream_flower(48) + calendula(0, 0, 1.55, *MANGO_CAL) + gold(17, -15, 2.1)
def mango_B():   # same cream flower with one marigold-yellow calendula and gold
    return cream_flower(48, 5) + calendula(0, 0, 1.55, *MARIGOLD) + gold(17, -15, 2.1)
def peach_A():   # a little cream: one small rosette under a cluster of blush-peach roses, gold
    s = rosette(0, 4, 38, 11, 1.3, peak=False)
    s += rose(-12, -5, 1.75, PEACH_ROSE) + rose(17, 10, 1.45, PEACH_ROSE_DK, 40)
    return s + rose_petal(22, -22, 1.35, PEACH_ROSE, 30) + gold(-2, 16, 1.9)
def peach_B():   # five small shells in a crescent cupping one big blush rose
    s = "".join(shell(*polar(33, a), a + math.pi, 14, 7.4) for a in [1.2 + i * .52 for i in range(6)])
    return s + rose(0, -2, 2.2, PEACH_ROSE) + gold(20, -18, 2.0)

# ============================================================ tarts 8 and 9 (2027-01-02): lemon and cherry
def primrose(x, y, k, col, eye, rot=0):
    """a primrose from above: five broad heart-notched petals, a deeper throat, a small green-gold eye"""
    dk, lt = mix(col, "#a04000", .3), mix(col, "#ffffff", .35)
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="12.5" fill="{SHC}" opacity=".22"/>'
    d = "M0 0C-5.6 -2.4 -8.4 -8.6 -5.6 -11.8C-3.8 -13.6 -1.4 -12.6 0 -10.4C1.4 -12.6 3.8 -13.6 5.6 -11.8C8.4 -8.6 5.6 -2.4 0 0Z"
    for i in range(5):
        s += (f'<g transform="rotate({i * 72})"><path d="{d}" fill="{col}" {ow(1.1)}/>'
              f'<path d="M-4.6 -10.4C-3.6 -11.8 -2 -11.6 -1 -10.2M1 -10.2C2 -11.6 3.6 -11.8 4.6 -10.4" fill="none" stroke="{lt}" stroke-width="1.3" stroke-linecap="round"/>'
              f'<path d="M0 -2L0 -7.6" stroke="{dk}" stroke-width=".8" stroke-linecap="round" opacity=".7"/></g>')
    s += f'<circle r="4" fill="{dk}" opacity=".75"/><circle r="2" fill="{eye}" {ow(.8)}/>'
    return s + "</g>"
def blossom(x, y, k, col, rot=0, line=None):
    """a cherry blossom from above: five notched petals, deeper at the heart, a ring of stamens"""
    lo = line or O
    dk, lt = mix(col, "#300010", .35), mix(col, "#ffffff", .3)
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="12.5" fill="{SHC}" opacity=".22"/>'
    d = "M0 0C-4.8 -2 -7.4 -7.4 -5.2 -11.2C-4 -12.8 -2 -12.8 -1 -11.6L0 -9.8L1 -11.6C2 -12.8 4 -12.8 5.2 -11.2C7.4 -7.4 4.8 -2 0 0Z"
    for i in range(5):
        s += (f'<g transform="rotate({i * 72})"><path d="{d}" fill="{col}" stroke="{lo}" stroke-width="1.05" stroke-linejoin="round"/>'
              f'<path d="M0 0C-2.6 -1.4 -3.6 -4.4 -2.4 -6C-1 -5.4 1 -5.4 2.4 -6C3.6 -4.4 2.6 -1.4 0 0Z" fill="{dk}" opacity=".6"/>'
              f'<path d="M-4.6 -9.6C-3.6 -11.4 -2.2 -11.6 -1.4 -10.6M1.4 -10.6C2.2 -11.6 3.6 -11.4 4.6 -9.6" fill="none" stroke="{lt}" stroke-width="1.2" stroke-linecap="round"/></g>')
    for i in range(10):
        a = math.radians(i * 36 + 18)
        s += f'<path d="M0 0L{f1(4.6*math.cos(a))} {f1(4.6*math.sin(a))}" stroke="{mix(col, "#fff0f4", .5)}" stroke-width=".7"/><circle cx="{f1(4.8*math.cos(a))}" cy="{f1(4.8*math.sin(a))}" r=".9" fill="#ffd23a"/>'
    return s + f'<circle r="1.6" fill="#ffe27a" stroke="{lo}" stroke-width=".7"/></g>'
def dahlia(x, y, k, col, rot=0, line=None):
    """a pompom dahlia from above: rings of cupped pointed petals closing to a tight centre"""
    lo = line or O
    s = f'<g transform="translate({f1(x)} {f1(y)}) rotate({rot}) scale({k})"><circle cx="2" cy="3" r="15" fill="{SHC}" opacity=".24"/>'
    for R, n, L, W, t in ((7.5, 14, 7.2, 3.0, 0), (4.6, 11, 5.6, 2.6, .22), (2.0, 7, 4.2, 2.1, .45)):
        c = mix(col, "#ffffff", t * .5)
        for i in range(n):
            a = i * 360 / n + R * 7
            s += (f'<g transform="rotate({f1(a)}) translate(0 {-R})"><path d="M{-W} 0C{-W} {-L*.7} {-W*.3} {-L} 0 {-L}C{W*.3} {-L} {W} {-L*.7} {W} 0C{W*.5} {L*.18} {-W*.5} {L*.18} {-W} 0Z" fill="{c}" stroke="{lo}" stroke-width=".9" stroke-linejoin="round"/>'
                  f'<path d="M0 -.6L0 {f1(-L*.75)}" stroke="{mix(col, "#200008", .4)}" stroke-width="{f1(W*.55)}" stroke-linecap="round" opacity=".45"/></g>')
    return s + f'<circle r="2.2" fill="{mix(col, "#200008", .3)}" stroke="{lo}" stroke-width=".8"/></g>'
def kiss(x, y, r, rot=0.0, toast=True):
    """a piped meringue kiss from above: star-tip ridges twisting to a peak, the ridge tips torched golden"""
    s = rosette(x, y, r, 7, 1.5, rot).replace(CREAM_D, "#e6c68e")   # warm, light ridges: a meringue, never grey
    if toast:
        m = 7
        for i in range(m):
            t0 = rot + (i + .5) * 2 * math.pi / m + 1.5 * .42
            px, py = polar(r * .62, t0)
            s += f'<ellipse cx="{f1(x+px)}" cy="{f1(y+py)}" rx="{f1(r*.18)}" ry="{f1(r*.1)}" transform="rotate({f1(math.degrees(t0)+90)} {f1(x+px)} {f1(y+py)})" fill="#f0b45a" opacity=".55"/>'
        s += f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r*.14)}" fill="#eaa04a" opacity=".5"/>'
    return s
LEMON_VIOLA = ("#d85e00", "#f59200")     # deep golden-orange viola: lemon's family, warmer and bolder than the fruit
LEMON_PRIM = ("#f29a00", "#7a9a20")      # a deep golden primrose (mango keeps the orange calendula)
CHERRY_BLOSSOM = "#d4246a"               # deep-pink cherry blossom (not the raspberry wine rose)
CHERRY_DAHLIA = "#d01c52"                # burgundy-magenta pompom dahlia
CH_LINE = "#4a0620"                      # wine outline for the dark-red flowers (the raspberry-rose lesson)
def lemon_A():   # a ring of torched meringue kisses round a big golden viola, gold
    s = f'<circle cx="4" cy="6" r="44" fill="{SHC}" opacity=".16"/>'
    s += "".join(kiss(*polar(33, i * 2 * math.pi / 8 + .2), 13.5, i * .9) for i in range(8))
    s += rosette(0, 0, 20, 9, 1.3, peak=False)
    return s + pansy(0, 0, 2.0, LEMON_VIOLA, 8) + gold(16, -14, 2.0)
def lemon_B():   # a cream shell crown with a posy of three deep golden primroses, gold
    s = shell_crown(46)
    s += primrose(-9, -7, 1.35, *LEMON_PRIM, 10) + primrose(12, -4, 1.2, *LEMON_PRIM, 40) + primrose(1, 13, 1.25, *LEMON_PRIM, -20)
    return s + gold(18, -17, 1.9)
def cherry_A():  # a quenelle pinwheel round a posy of deep-pink cherry blossoms, gold
    s = f'<circle cx="4" cy="6" r="44" fill="{SHC}" opacity=".16"/>'
    s += "".join(quenelle(*polar(30, i * 2 * math.pi / 7), i * 2 * math.pi / 7 + math.pi / 2 + .42, 17, 8) for i in range(7))
    s += blossom(-7, -5, 1.45, CHERRY_BLOSSOM, 10, CH_LINE) + blossom(9, 7, 1.25, CHERRY_BLOSSOM, 40, CH_LINE)
    return s + gold(16, -14, 2.0)
def cherry_B():  # a tiered rosette crown with one big burgundy dahlia, gold
    s = tier_rosette(50)
    return s + dahlia(0, 0, 1.65, CHERRY_DAHLIA, 0, CH_LINE) + gold(-17, -15, 2.0)

OPTIONS = {"lemon": (lemon_A, lemon_B), "cherry": (cherry_A, cherry_B),
           "strawberry": (straw_A, straw_B), "blueberry": (blue_A, blue_B), "raspberry": (rasp_A, rasp_B),
           "kiwi": (kiwi_A, kiwi_B), "blackberry": (bk_A, bk_B), "mango": (mango_A, mango_B), "peach": (peach_A, peach_B)}
NAMES = {
    "strawberry": ("rosette crown, red rose, petals, gold", "shell crown, red rose, petals, gold"),
    "blueberry": ("ring of rosettes, cornflower violas", "shell crown, viola posy"),
    "raspberry": ("quenelle pinwheel round a wine rose, gold", "one big rosette, wine rose"),
    "kiwi": ("big rosette, one chamomile, gold", "quenelle pinwheel, chamomile, gold"),
    "blackberry": ("shell crown, purple pansies, gold", "rosette crown, one big pansy, gold"),
    "mango": ("cream flower, one orange calendula", "cream flower, one marigold, gold"),
    "peach": ("small rosette, coral + dark pink roses, gold", "shell crescent, one blush rose, gold"),
    "lemon": ("half-wheel rose, torched meringue kisses, golden viola, gold", "wheel rings, shell crown, golden primroses, gold"),
    "cherry": ("rings of halves + whole, quenelles, deep-pink blossoms, gold", "heaped halves, rosette crown, burgundy dahlia, gold"),
}
K = 1.12   # whole-centre scale at phone size
NEST = 1.3   # gold sits against the flower's rim, nestled, not on top or floating off
PICK = {"strawberry": 0, "blueberry": 0, "raspberry": 0, "kiwi": 0, "blackberry": 1, "mango": 0, "peach": 0,   # Jaime's final picks (round 3)
        "lemon": 0, "cherry": 1}   # picked by the independent Picky review (2027-01-02)
import lemoncherry as LC
def tartCentre(kind, option=None):
    """the top-down centrepiece for finale_pure(kind), in board units; option 0 = A, 1 = B, default Jaime's pick.
    Its gold leaf comes last as <g transform="translate(x y) scale(k)"><use href="#gold_b"/></g> relative to the centre,
    which is the form the game's win lifts off as the gold beat."""
    GOLD.clear()
    body = OPTIONS[kind][PICK[kind] if option is None else option]()
    g = "".join(f'<g transform="translate({f1(x * K * NEST)} {f1(y * K * NEST)}) scale({k * K:.2f})"><use href="#gold_b"/></g>' for x, y, k in [(x, abs(y) if x > 0 else y, k) for x, y, k in GOLD[:1]])   # upper right is the P & Co. card's spot: tuck the gold below instead
    return f'<g transform="translate({CX} {CY})"><g transform="scale({K})">{body}</g>{g}</g>'

# ============================================================ pure single-fruit finale
SB = ["sbh%d" % i for i in range(5)]; RS = ["rsp%d" % i for i in range(6)]; BK = ["blk%d" % i for i in range(6)]; BL = ["blu%d" % i for i in range(8)]
def peach_rose(rng, cx=CX, cy=CY, rmax=132, k=1.32, r0=4, dr=9.0, gap=15.5):
    """peach slices laid as a rose like the mango tart (slightly smaller slices), alternating the two peach tones"""
    out, r = [], r0 * k
    while r < rmax:
        n = max(3, int(2 * math.pi * r / (gap * k)))
        off = rng.uniform(0, 2 * math.pi)
        for i2 in range(n):
            a = off + i2 * 2 * math.pi / n + rng.uniform(-.04, .04)
            out.append((r, cx + r * math.cos(a), cy + r * math.sin(a), math.degrees(a) + 90 + rng.uniform(-8, 8), rng.uniform(.92, 1.06), "pw8" if i2 % 3 else "pw7"))
        r += dr * k * rng.uniform(.95, 1.05)
    out.sort(key=lambda t: -t[0])
    return "".join(use(pid, "PW_SIL", x, y, a, s2 * k, 1, 1.5, .28) for _, x, y, a, s2, pid in out)
def field_peach():
    """the dense peach gameplay field, a rose over the whole board"""
    rng = random.Random("fdpeach")
    return S8.glazebed("peach") + peach_rose(rng, rmax=240, k=1.32)
CORNERS = ((0, 0), (1, 1), (1, 0), (0, 1))
def corner_tops(kind):
    """the four corner toppings as [(x, y, svg)] in board units (the win lands them one by one)"""
    out = []
    for j, (qx, qy) in enumerate(CORNERS):
        if kind == "mango":
            x, y = GX + 36 + qx * (WB - 72), GY + 36 + qy * (WB - 72)
            art = f'<g transform="translate({x} {y}) scale(.9)"><circle r="24" fill="#3a1208" opacity=".2" transform="translate(1.5 2.5)"/>{G.mango_rose(qx + 2 * qy)}</g>'
        elif kind == "peach":
            x, y = GX + 36 + qx * (WB - 72), GY + 36 + qy * (WB - 72)
            art = f'<circle cx="{x + 1.5}" cy="{y + 2.5}" r="23" fill="#3a1208" opacity=".2"/><circle cx="{x}" cy="{y}" r="23" fill="#f5a35c"/>' + peach_rose(random.Random(j), x, y, 24, .6, 5, 9, 15)
        elif kind == "lemon":   # a little rose of candied half-wheels, like the mango's corners
            x, y = GX + 36 + qx * (WB - 72), GY + 36 + qy * (WB - 72)
            art = f'<circle cx="{x + 1.5}" cy="{y + 2.5}" r="22" fill="#3a1208" opacity=".2"/><circle cx="{x}" cy="{y}" r="22" fill="{LC.RIND}" stroke="{O}" stroke-width="1.2"/>' + LC.lemon_rose(x, y, 22, .72, random.Random(j), r0=3, dr=7.2, gap=16)
        elif kind == "cherry":  # a star-tip rosette topped with one whole cherry on its stem
            x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
            art = rosette(x, y, 15, 9, 1.25, qx * .8 + qy * .4) + LC.use(LC.CHS[j % 2], "CH_SIL", x + 1, y - 1, j * 70 + 200, 1.05)
        else:
            x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
            art = rosette(x, y, 15, 9, 1.25, qx * .8 + qy * .4)
        out.append((x, y, art))
    return out
def _corners(kind, rng):
    return "".join(a for _, _, a in corner_tops(kind))
def finale_pure(kind, corners=True):
    """round-9 finale: custard (build vanilla specks) + medallion, every ring the tart's own fruit, no plain cream dots; no centre"""
    rng = random.Random("f7" + kind)
    if kind in LC.KINDS:
        s = custard_vanilla() + LC.finale_body(kind, rng, uid)
        if corners: s += _corners(kind, rng)
        return s
    b, d_, hi = G.GLAZE[kind]
    if kind == "blackberry": b, hi = "#8e3a6c", "#d8a0c4"
    if kind == "raspberry": b, hi = "#ee9aae", "#ffdce4"
    s = custard_vanilla() + B.medallion(b, hi, 138)
    if kind == "strawberry":
        s += B.border(SB, "STRAW_SIL", 1.3, 30)
        s += B.rings(SB, "STRAW_SIL", ((112, 18, 1.5),), rng)
        s += B.rings(SB, "STRAW_SIL", ((84, 16, 1.2),), rng, "out")
        s += B.rings(SB, "STRAW_SIL", ((60, 11, 1.2),), rng)
    elif kind == "blueberry":
        s += B.border(BL, "BLUE_SIL", 1.35, 42, inset=14, rot_in=False, spin=53)
        items = [(124 * math.sqrt(rng.random()), rng.uniform(0, 2 * math.pi)) for _ in range(900)]
        items.sort(key=lambda t: -t[0]); placed = []
        for r, a in items:
            x, y = CX + r * math.cos(a), CY + r * math.sin(a)
            k = 1.35 + .4 * (1 - r / 124)
            if all(math.hypot(x - px, y - py) > 10.4 * (k + pk) * .5 for px, py, pk in placed): placed.append((x, y, k))
        s += "".join(use(BL[i % 8], "BLUE_SIL", x, y, rng.uniform(0, 360), k) for i, (x, y, k) in enumerate(placed))
        s += f'<circle cx="{CX}" cy="{CY}" r="134" fill="none" stroke="#141a44" stroke-width="12" opacity=".18"/>'
    elif kind == "raspberry":
        s += B.border(RS, "RASP_SIL", 1.2, 38, rot_in=False, spin=47)
        s += B.rings(RS, "RASP_SIL", ((114, 21, 1.45), (54, 10, 1.4)), rng, "any")
        s += B.rings(RS, "RASP_SIL", ((84, 17, 1.25),), rng, "any")
    elif kind == "kiwi":
        pts, L = G._rr_points(GX + 10, GY + 10, WB - 20, WB - 20, 26, 38)
        for i, (x, y, nx, ny, _) in enumerate(pts):
            s += use("kwh6", "KIWI_H_SIL", x - nx * 2, y - ny * 2, math.degrees(math.atan2(ny, nx)) - 90, 1.3)
        for r, nn, kk, off in ((112, 20, 1.3, 0), (86, 16, .95, .5), (60, 12, 1.15, 0)):
            for i in range(nn):
                a = (i + off) * 2 * math.pi / nn
                s += use("kw%d" % (i % 5), "KIWI_SIL", CX + r * math.cos(a), CY + r * math.sin(a), rng.uniform(0, 360), kk)
    elif kind == "blackberry":
        s += B.border(BK, "BLACK_SIL", 1.25, 36, inset=15, rot_in=False, spin=47)
        s += B.rings(BK, "BLACK_SIL", ((114, 20, 1.5), (56, 10, 1.45)), rng, "out")
        s += B.rings(BK, "BLACK_SIL", ((85, 16, 1.15),), rng, "any")
    elif kind == "mango":
        s += B.border(["mgc0"], "MC_SIL", .72, 40, inset=13)
        cid = uid("mmp")
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="132"/></clipPath><g clip-path="url(#{cid})">{G.rose_rings(CX, CY, 136, 1.7, rng, r0=4, dr=9.6, gap=17)}</g>'
    elif kind == "peach":
        s += B.border(["pw7"], "PW_SIL", .78, 40, inset=14)
        cid = uid("ppr")
        s += f'<clipPath id="{cid}"><circle cx="{CX}" cy="{CY}" r="132"/></clipPath><g clip-path="url(#{cid})">{peach_rose(rng, rmax=136)}</g>'
    if corners: s += _corners(kind, rng)
    return s.replace('href="#blu', 'href="#bb').replace('href="#kw', 'href="#kk')
