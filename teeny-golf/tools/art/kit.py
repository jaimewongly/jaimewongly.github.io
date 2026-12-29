# Drawing helpers for the bento packing game's food art (house style: flat fills, one brown outline).
import math, random

OL = '#7a4e32'
SW = 4.5   # 2 px house outline at about 45 px per cell
DW = 3     # small inner details


def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


def _st(sw, col=OL):
    return f'stroke="{col}" stroke-width="{sw}"' if sw else ''


def P(d, fill, sw=SW, col=OL, extra=''):
    return f'<path d="{d}" fill="{fill}" {_st(sw, col)} {extra}/>'


def Ln(d, sw=DW, col=OL, extra=''):
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" {extra}/>'


def C(cx, cy, r, fill, sw=SW, col=OL):
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill}" {_st(sw, col)}/>'


def E(cx, cy, rx, ry, fill, sw=SW, rot=0, col=OL):
    t = f' transform="rotate({f(rot)} {f(cx)} {f(cy)})"' if rot else ''
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}" {_st(sw, col)}{t}/>'


def R(x, y, w, h, r, fill, sw=SW, rot=0, col=OL):
    t = f' transform="rotate({f(rot)} {f(x + w / 2)} {f(y + h / 2)})"' if rot else ''
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="{fill}" {_st(sw, col)}{t}/>'


def RC(cx, cy, w, h, r, fill, sw=SW, rot=0):
    return R(cx - w / 2, cy - h / 2, w, h, r, fill, sw, rot)


def tube(d, w, fill, cap='round'):
    """A thick rope (pretzel, straw): brown stroke underneath, colour stroke on top."""
    return (f'<path d="{d}" fill="none" stroke="{OL}" stroke-width="{f(w + 2 * SW)}" stroke-linecap="{cap}"/>'
            f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{f(w)}" stroke-linecap="{cap}"/>')


def G(body, tr):
    return f'<g transform="{tr}">{body}</g>'


def scallop(cx, cy, rx, ry=None, n=10, b=0.3, rot=0):
    """Closed bumpy outline (cloud, lettuce, popcorn); stays inside rx, ry."""
    ry = rx if ry is None else ry
    k = 1 / (1 + b / 2)
    d = ''
    for i in range(n + 1):
        a = rot + 2 * math.pi * i / n
        x, y = cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)
        if i == 0:
            d += f'M{f(x)} {f(y)}'
        else:
            am = a - math.pi / n
            d += f'Q{f(cx + rx * k * (1 + b) * math.cos(am))} {f(cy + ry * k * (1 + b) * math.sin(am))} {f(x)} {f(y)}'
    return d + 'Z'


def smooth(pts):
    n = len(pts)
    d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f'C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}'
    return d + 'Z'


def wob(cx, cy, rx, ry=None, n=8, amp=0.1, seed=1, rot=0):
    """Soft wobbly blob (egg white, sauce, a nugget); stays inside rx, ry."""
    ry = rx if ry is None else ry
    rnd = random.Random(seed)
    cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = (1 - amp) + amp * rnd.random() * 0.9
        x, y = rx * k * math.cos(a), ry * k * math.sin(a)
        pts.append((cx + x * cr - y * sr, cy + x * sr + y * cr))
    return smooth(pts)


def spiral(cx, cy, r0, r1, turns, start=0, steps=60):
    d = ''
    for i in range(steps + 1):
        t = i / steps
        a = start + turns * 2 * math.pi * t
        r = r0 + (r1 - r0) * t
        d += ('M' if i == 0 else 'L') + f'{f(cx + r * math.cos(a))} {f(cy + r * math.sin(a))}'
    return d


def in_circle(cx, cy, r):
    def s(rnd):
        while True:
            x, y = rnd.uniform(-r, r), rnd.uniform(-r, r)
            if x * x + y * y <= r * r:
                return cx + x, cy + y
    return s


def in_rect(x, y, w, h):
    return lambda rnd: (rnd.uniform(x, x + w), rnd.uniform(y, y + h))


def dots(n, sampler, cols, r=3, seed=1, gap=0):
    rnd = random.Random(seed)
    out, placed = '', []
    tries = 0
    while len(placed) < n and tries < n * 60:
        tries += 1
        x, y = sampler(rnd)
        if gap and any((x - a) ** 2 + (y - b) ** 2 < gap * gap for a, b in placed):
            continue
        placed.append((x, y))
        rr = r * rnd.uniform(0.8, 1.2)
        out += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rr)}" fill="{cols[len(placed) % len(cols)]}"/>'
    return out


def dashes(n, sampler, cols, length=8, sw=3.5, seed=1, gap=0, ang=None):
    """Short round strokes: rice grains, sprinkles, hash-brown shreds."""
    rnd = random.Random(seed)
    out, placed = '', []
    tries = 0
    while len(placed) < n and tries < n * 60:
        tries += 1
        x, y = sampler(rnd)
        if gap and any((x - a) ** 2 + (y - b) ** 2 < gap * gap for a, b in placed):
            continue
        placed.append((x, y))
        a = rnd.uniform(0, math.pi) if ang is None else math.radians(ang + rnd.uniform(-25, 25))
        dx, dy = math.cos(a) * length / 2, math.sin(a) * length / 2
        out += (f'<path d="M{f(x - dx)} {f(y - dy)}L{f(x + dx)} {f(y + dy)}" fill="none" '
                f'stroke="{cols[len(placed) % len(cols)]}" stroke-width="{sw}"/>')
    return out


def face(cx, cy, s=0.8, ring=False, dark=False):
    """The small house face every food wears: tall oval eyes, pink cheeks, a little smile.
    Kept in its own group (data-face holds its centre). dark=True draws it in cream for dark foods."""
    ink = '#fffaf2' if dark else OL
    o = f'<g class="food-face" data-face="{f(cx)},{f(cy)}">'
    for sx in (-1, 1):
        ex = cx + sx * 9.5 * s
        if ring:
            o += f'<ellipse cx="{f(ex)}" cy="{f(cy)}" rx="{f(5.8 * s)}" ry="{f(8 * s)}" fill="#fffaf2"/>'
        o += f'<ellipse cx="{f(ex)}" cy="{f(cy)}" rx="{f(3.6 * s)}" ry="{f(5.7 * s)}" fill="{ink}"/>'
        if not dark:
            o += f'<circle cx="{f(ex + 1.2 * s)}" cy="{f(cy - 2.4 * s)}" r="{f(1.25 * s)}" fill="#fffaf2"/>'
        o += f'<ellipse cx="{f(cx + sx * 19 * s)}" cy="{f(cy + 6.5 * s)}" rx="{f(5.2 * s)}" ry="{f(3.5 * s)}" fill="#ffb0c0"/>'
    o += (f'<path d="M{f(cx - 4 * s)} {f(cy + 6 * s)}Q{f(cx)} {f(cy + 10.5 * s)} {f(cx + 4 * s)} {f(cy + 6 * s)}" '
          f'fill="none" stroke="{ink}" stroke-width="{f(max(2.4, 3 * s))}"/>')
    return o + '</g>'


def cres(cx, cy, r, col, k=1.5):
    """A flat shade crescent along the bottom of a ball of radius r (draw it before the outline redraw)."""
    a, b = r * 0.92, r * 0.39
    return (f'<path d="M{f(cx - a)} {f(cy + b)}A{f(r)} {f(r)} 0 0 0 {f(cx + a)} {f(cy + b)}'
            f'A{f(r * k)} {f(r * k)} 0 0 1 {f(cx - a)} {f(cy + b)}Z" fill="{col}"/>')


def blob(cells, inset=6, r=26):
    """Rounded outline of a footprint (a set of [x, y] cells), pulled in by `inset`."""
    cs = set(map(tuple, cells))
    edges = {}
    for (x, y) in cs:
        if (x, y - 1) not in cs: edges[(x, y)] = (x + 1, y)
        if (x + 1, y) not in cs: edges[(x + 1, y)] = (x + 1, y + 1)
        if (x, y + 1) not in cs: edges[(x + 1, y + 1)] = (x, y + 1)
        if (x - 1, y) not in cs: edges[(x, y + 1)] = (x, y)
    start = min(edges)
    loop, cur = [start], edges[start]
    while cur != start:
        loop.append(cur)
        cur = edges[cur]
    # drop collinear points
    n = len(loop)
    v = []
    for i in range(n):
        a, b, c = loop[i - 1], loop[i], loop[(i + 1) % n]
        if (b[0] - a[0], b[1] - a[1]) != (c[0] - b[0], c[1] - b[1]):
            v.append(b)
    n = len(v)
    pts = []
    for i in range(n):
        a, b, c = v[i - 1], v[i], v[(i + 1) % n]
        d1 = (sg(b[0] - a[0]), sg(b[1] - a[1]))
        d2 = (sg(c[0] - b[0]), sg(c[1] - b[1]))
        # clockwise on screen: the inside is to the right of travel = (-dy, dx)
        nx, ny = -d1[1] - d2[1], d1[0] + d2[0]
        pts.append((b[0] * 100 + nx * inset, b[1] * 100 + ny * inset, d1, d2))
    d = ''
    for i in range(n):
        x, y, d1, d2 = pts[i]
        px, py = pts[i - 1][0], pts[i - 1][1]
        qx, qy = pts[(i + 1) % n][0], pts[(i + 1) % n][1]
        l1 = abs(x - px) + abs(y - py)
        l2 = abs(qx - x) + abs(qy - y)
        rr = min(r, l1 / 2, l2 / 2)
        if d1[0] * d2[1] - d1[1] * d2[0] < 0:   # an inside corner: keep the fillet out of the empty cell
            rr = min(rr, inset * 1.5)
        ax, ay = x - d1[0] * rr, y - d1[1] * rr
        bx, by = x + d2[0] * rr, y + d2[1] * rr
        d += ('M' if i == 0 else 'L') + f'{f(ax)} {f(ay)}Q{f(x)} {f(y)} {f(bx)} {f(by)}'
    return d + 'Z'


def sg(v):
    return (v > 0) - (v < 0)
