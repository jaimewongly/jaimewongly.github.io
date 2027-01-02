# Tartlet finale mock GIF, timed on Pudding & Co.'s win show (icing-on-top/js/app.js, const T).
import math, random, os, sys
import sheet9 as S9
from sheet9 import G, S6, B, S8, use, tuse, O, f1, GX, GY, WB, CX, CY, field9, finale9, all_defs, FONT
from common import RECTS
import tart2
D = S9.D + "gif/"
KIND = sys.argv[1] if len(sys.argv) > 1 else "strawberry"
# Pudding & Co.'s beats (seconds): card away 0-.45, the cake steps forward .35-2.85, glow rises 1.95-2.85, toppings land 2.9-4.2,
# rise 4.25-4.7, three sparkles 4.8/5.1/5.4, sugar falls 5.65-6.35, glow swells 6.5-7.9, last sparkles 8.0/8.3, end 9.2.
T = dict(sweep0=.35, sweep1=2.0, fwd0=.35, fwd1=2.85, glow0=1.95, glow1=2.85, tops0=2.9, tops1=4.2, rise0=4.25, rise1=4.7,
         light=(4.8, 5.1, 5.4), card0=5.65, card1=6.35, swell0=6.5, swell1=7.9, last=(8.0, 8.3), end=9.2)
def ease(x):
    x = max(0, min(1, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def popc(x):
    x = max(0, min(1, x)); return 0 if x <= 0 else (x / .6) * 1.18 if x < .6 else 1.18 - .18 * ((x - .6) / .4)
lerp = lambda a, b, t: a + (b - a) * t

# ---- the pieces, drawn once into defs
def build_defs():
    kinds = sorted(set(G.KINDS[:len(RECTS)]))
    d = "".join(f'<g id="fld_{k}">{field9(k)}</g>' for k in kinds)
    # the finale without its toppings: swap the corner toppings out while drawing the base
    c2 = B.corners2
    B.corners2 = lambda kind, rng, k=2.0: ""
    base = B.finale(KIND, False).replace('href="#blu', 'href="#bb').replace('href="#kw', 'href="#kk')
    B.corners2 = c2
    d += f'<g id="fin_base">{base}</g>'
    rng = random.Random("tops")
    tops = []
    for qx, qy in ((0, 0), (1, 1), (1, 0), (0, 1)):
        x, y = GX + 38 + qx * (WB - 76), GY + 38 + qy * (WB - 76)
        art = tuse("t_rosb", x, y, qx * 40, 2.0) if (qx == qy or KIND in ("kiwi", "mango", "peach")) else B.cluster(KIND, x, y, 1.15, rng).replace('href="#blu', 'href="#bb')
        tops.append((x, y, art))
    show = B.showpiece(KIND, random.Random("sp")).replace('href="#blu', 'href="#bb').replace('href="#kw', 'href="#kk')
    d += f'<g id="fin_show">{show}</g>'
    return d, tops
def patch_board():
    s = ""
    for i, (r0, c0, h, w, num, (nr, nc), mid) in enumerate(RECTS):
        S6._c[0] += 1; cid = f"pc{S6._c[0]}"
        x, y, W, H = GX + c0 * 64 + 3.5, GY + r0 * 64 + 3.5, w * 64 - 7, h * 64 - 7
        s += (f'<rect x="{x+1.5}" y="{y+2.5}" width="{W}" height="{H}" rx="7" fill="#5a3420" opacity=".24"/>'
              f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{W}" height="{H}" rx="7"/></clipPath><use href="#fld_{G.KINDS[i]}" clip-path="url(#{cid})"/>'
              f'<rect x="{x}" y="{y}" width="{W}" height="{H}" rx="7" fill="none" stroke="{O}" stroke-width="2.4"/>')
    return s
def numbers():
    return "".join(tart2.plaque(GX + nc * 64 + 32, GY + nr * 64 + 32, num, .8) for (r0, c0, h, w, num, (nr, nc), mid) in RECTS)
def glint(x, y, r, p, c="#fffbe8"):
    if p <= 0: return ""
    return (f'<g transform="translate({x} {y}) scale({f1(p)})"><circle r="{r*2.2}" fill="#fff3c4" opacity=".35"/><circle r="{r}" fill="{c}" stroke="#e2c27a" stroke-width="1.2"/>'
            f'<circle cx="{-r*.3}" cy="{-r*.3}" r="{r*.35}" fill="#ffffff"/></g>')
SPARKS = [(34, 150, 7), (358, 190, 6), (30, 400, 5.5), (362, 440, 7.5), (270, 110, 5)]

def frame(t, tops, sh, cd):
    # the board steps forward and lifts, as the cake does
    g = ease((t - T["fwd0"]) / (T["fwd1"] - T["fwd0"]))
    sc = lerp(1.0, 1.07, g); cy = lerp(318, 300, g)
    gl = ease((t - T["glow0"]) / (T["glow1"] - T["glow0"])); sw = 1 + .05 * ease((t - T["swell0"]) / (T["swell1"] - T["swell0"]))
    s = '<rect width="390" height="640" fill="#f1e4d2"/><rect y="520" width="390" height="120" fill="#e3cdb2"/><rect y="520" width="390" height="4" fill="#cdb193"/>'
    s += '<text x="195" y="58" text-anchor="middle" font-family="Fredoka, Arial" font-weight="600" font-size="26" fill="#7a4e32">Tartlet</text>'
    if gl > 0:
        s += f'<ellipse cx="195" cy="{cy}" rx="{f1(200*gl*sw)}" ry="{f1(190*gl*sw)}" fill="#fff6dc" opacity=".8"/><ellipse cx="195" cy="{cy}" rx="{f1(150*gl*sw)}" ry="{f1(140*gl*sw)}" fill="#fffaf0" opacity=".6"/>'
    # a soft shadow below that widens as it lifts
    s += f'<ellipse cx="195" cy="{cy + 180*sc}" rx="{f1(150 + 14*g)}" ry="{f1(12 + 3*g)}" fill="#5a3420" opacity="{f1(.16 + .06*g)}"/>'
    inner = ""
    R = 470 * ease((t - T["sweep0"]) / (T["sweep1"] - T["sweep0"]))
    if R < 470:
        inner += patch_board()
    if R > 0:
        S6._c[0] += 1; rid = f"rv{S6._c[0]}"
        b = G.GLAZE[KIND][0]
        inner += (f'<clipPath id="{rid}"><circle cx="{GX}" cy="{GY}" r="{f1(R)}"/></clipPath><g clip-path="url(#{rid})"><use href="#fin_base"/></g>'
                  + (f'<circle cx="{GX}" cy="{GY}" r="{f1(R+3)}" fill="none" stroke="{b}" stroke-width="8" opacity=".35"/>' if R < 470 else ""))
    nop = 1 - ease((t - .35) / 1.05)
    if nop > 0: inner += f'<g opacity="{f1(nop)}">{numbers()}</g>'
    S6._c[0] += 1; cid = f"bc{S6._c[0]}"
    board = sh + f'<clipPath id="{cid}"><path d="{cd}"/></clipPath><g clip-path="url(#{cid})">{inner}'
    # the corner toppings land one at a time, dropping in with a little pop
    for i, (x, y, art) in enumerate(tops):
        t0 = T["tops0"] + i / len(tops) * (T["tops1"] - T["tops0"] - .2)
        p, drop = popc((t - t0) / .26), 1 - ease((t - t0) / .2)
        if p > 0: board += f'<g transform="translate({x} {f1(y - 34*drop)}) scale({f1(p)}) translate({-x} {-y})">{art}</g>'
    # the cream dome and its showpiece rise in the centre
    p = popc((t - T["rise0"]) / (T["rise1"] - T["rise0"]))
    if p > 0: board += f'<g transform="translate({CX} {CY}) scale({f1(p)}) translate({-CX} {-CY})"><use href="#fin_show"/></g>'
    board += f'</g><path d="{cd}" fill="none" stroke="#c88e44" stroke-width="4" opacity=".3"/>'
    # the P & Co. card drops in and settles with a small swing
    q = (t - T["card0"]) / (T["card1"] - T["card0"])
    if q > 0:
        e = ease(q); swing = 10 * math.sin(min(1, q) * math.pi * 2.2) * (1 - min(1, q))
        board += f'<g transform="translate(0 {f1(-40*(1-e))})" opacity="{f1(min(1, q*3))}">{S8.plaque(CX + 40, CY - 32, -8 + swing, 1.05)}</g>'
    s += f'<g transform="translate(195 {f1(cy)}) scale({f1(sc*.93)}) translate(-176 -178)">{board}</g>'
    # soft round glints: three, then the last two
    at = list(T["light"]) + list(T["last"])
    for (x, y, r), a in zip(SPARKS, at):
        s += glint(x, y + (cy - 300), r, popc((t - a) / .3))
    return s

if __name__ == "__main__":
    os.makedirs(D, exist_ok=True)
    defs, tops = build_defs()
    sh, cd = G.square_shell(352, 356, GX, GY, 5, 64)
    times = [i * .3 for i in range(32)]      # 0 .. 9.3 s
    jobs = []
    full = all_defs()[:-7] + defs + "</defs>"
    for i, t in enumerate(times):
        html = (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONT}<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&display=swap" rel="stylesheet"><style>html,body{{margin:0}}</style></head><body>'
                f'<svg width="390" height="640" viewBox="0 0 390 640" xmlns="http://www.w3.org/2000/svg" style="display:block">{full}{frame(t, tops, sh, cd)}</svg></body></html>')
        p = D + f"f{i:02d}.html"
        open(p, "w", encoding="utf-8").write(html)
        jobs.append(("file:///" + p, D + f"f{i:02d}.png"))
    for job in jobs:
        for attempt in range(3):
            try:
                S9.shoot([job], 390, 640); break
            except Exception as e:
                print("retry", job[1], e)
    from PIL import Image
    ims = [Image.open(D + f"f{i:02d}.png").convert("RGB").resize((390, 640), Image.LANCZOS) for i in range(len(times))]
    pal = [im.quantize(colors=255, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG) for im in ims]
    dur = [300] * len(ims); dur[0] = 700; dur[-1] = 2600
    out = S9.D + "tartlet-finale-9.gif"
    pal[0].save(out, save_all=True, append_images=pal[1:], duration=dur, loop=0, optimize=False, disposal=1)
    print("ok", out, os.path.getsize(out) // 1000, "KB")
