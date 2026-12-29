# Teeny Golf art, world 13: Blimp Skyport (brief: ../world13-brief.md). Run: python sky.py
# Writes only its own files (sky/*, ui/sign-sky.svg, the mock hole, its sheet page) and merges into manifest.json.
# Reused town drawings (the same shapes, carried over number for number, outline kept at the house weight):
#   - Breezy Blimp's little smiling blimp, masyu/js/art.js blimp(): the header, the big win blimp, the sign;
#   - Balloon Heights' hot-air balloon, balloon-heights/js/art.js envelope()/balloonShape(): the balloon bumper,
#     the three win balloons, the far balloons on the wall and Pepper's cheer balloon.
# Clouds are flat layered bars only, never stacked circles. Pepper comes from the closet kit in a red neckerchief.
import math, os, random, re
import golf
import batch4 as b4
import reuse, worldmap
from batch4 import *

N0 = len(b4.MINE)
add, bumper, BY = b4.add, b4.bumper, b4.BY
GRP = 'sky'
WORLD = dict(name='Blimp Skyport', caddie='pepper', caddiePrefix='pepper-sky', flagCloth='#ff9f87', floor='sky-floor', wall='sky-wall',
             prop='toy balloon', reused='masyu/js/art.js blimp(); balloon-heights/js/art.js envelope()')
b4.WORLDS[GRP] = WORLD

DECK, DECK2, DECK3 = '#e9cfa0', '#dcbd88', '#f3e0bb'
POST, POST2, ROPEC, ROPE2 = '#c9955a', '#e3b87c', '#f0dcae', '#d9bf88'
SKYB, SKYB2, CLOUD, CLOUD2 = '#bfe3f2', '#a9d6ea', '#ffffff', '#e4f1f7'
CORAL, CORAL2, FIN, FIN2, TRIM = '#ff9f87', '#ffc2b0', '#8fd0c8', '#6bb8af', '#fff3e4'
STEEL, STEEL2, STEEL3, IRON = '#c9ced6', '#eef1f5', '#9aa3b0', '#5a4a52'
ENV = ['', '#ffb98a', '#ffe07a', '#b6e3a0', '#8fd6cb', '#9fc8f2', '#ff9f8a', '#f2c992']
ENV2 = ['', '#f39a66', '#f4c94e', '#91cf78', '#66c0b3', '#76aee6', '#ef7f69', '#dca866']
BCREAM, BASKET, RIM = '#fffaf3', '#d9a46a', '#b98a52'
_uid = [0]


def blimp(s, ol, col=CORAL):
    """Breezy Blimp's blimp (masyu/js/art.js), centred on (0, 0), facing right, about 35 x 23 at s = 1. ol: outline width wanted."""
    k = ol / (1.15 * s)
    w = lambda v: f(v * k)
    fin = lambda q: f'<path d="M-7 {-5.5 * q}L-13.5 {-10.2 * q}Q-16.6 {-11.4 * q} -16.6 {-8.4 * q}L-15.5 {-2.5 * q}Z" fill="{FIN}" stroke="{OL}" stroke-width="{w(1.1)}" stroke-linejoin="round"/>'
    o = fin(1) + fin(-1)
    o += f'<rect x="-17.4" y="-1.3" width="6" height="2.6" rx="1.3" fill="{FIN}" stroke="{OL}" stroke-width="{w(1.1)}"/>'
    o += f'<path d="M-17.4 0H-19.6" stroke="{OL}" stroke-width="{w(.7)}"/>'
    o += f'<ellipse cx="-20" cy="-2.6" rx="1" ry="2.6" fill="{TRIM}" stroke="{OL}" stroke-width="{w(.9)}"/><ellipse cx="-20" cy="2.6" rx="1" ry="2.6" fill="{TRIM}" stroke="{OL}" stroke-width="{w(.9)}"/><circle cx="-20" cy="0" r=".9" fill="{OL}"/>'
    o += f'<rect x="-5" y="5" width="11" height="5" rx="2.2" fill="{TRIM}" stroke="{OL}" stroke-width="{w(1)}"/>'
    o += ''.join(f'<circle cx="{x}" cy="7.9" r=".95" fill="{FIN}"/>' for x in (-2.2, 0.5, 3.2))
    o += f'<ellipse cx="0" cy="0" rx="14" ry="7" fill="{col}" stroke="{OL}" stroke-width="{w(1.15)}"/>'
    o += f'<path d="M-4 -6.4Q-6 0 -4 6.4" fill="none" stroke="{TRIM}" stroke-width="1.8"/>'
    o += f'<ellipse cx="6.4" cy="-1" rx=".9" ry="1.35" fill="{OL}"/><ellipse cx="10.2" cy="-1" rx=".9" ry="1.35" fill="{OL}"/>'
    o += f'<ellipse cx="5" cy="2" rx="1.5" ry=".9" fill="#ffb0c0"/><path d="M7.4 1.6q.9 1 1.8 0" fill="none" stroke="{OL}" stroke-width=".6" stroke-linecap="round"/>'
    return f'<g transform="scale({s})">{o}</g>'


def envelope(pid, cx, ty, R, h, sw, slim=False):
    """Balloon Heights' envelope (balloon-heights/js/art.js). Returns (svg, cy, my, mx). The seams use a flat darker tint in place of a see-through line."""
    cy, my, mx = ty + R, ty + 2 * R + R * 0.18, R * 0.25
    d = (f'M{f(cx - mx)} {f(my)} C{f(cx - R * 0.58)} {f(my - R * 0.3)} {f(cx - R)} {f(cy + R * 0.42)} {f(cx - R)} {f(cy)} A{R} {R} 0 1 1 {f(cx + R)} {f(cy)} '
         f'C{f(cx + R)} {f(cy + R * 0.42)} {f(cx + R * 0.58)} {f(my - R * 0.3)} {f(cx + mx)} {f(my)} Z')
    bt, bb = cy - R * (0.16 if slim else 0.38), cy + R * (0.18 if slim else 0.42)
    _uid[0] += 1
    cid = f'{pid}-lf{_uid[0]}'
    seams = (f'M{cx} {f(ty - 1)} C{f(cx - R * 0.38)} {f(ty + R * 0.42)} {f(cx - R * 0.38)} {f(bt)} {f(cx - R * 0.33)} {f(bt)} '
             f'M{cx} {f(ty - 1)} C{f(cx + R * 0.38)} {f(ty + R * 0.42)} {f(cx + R * 0.38)} {f(bt)} {f(cx + R * 0.33)} {f(bt)}')
    svg = (f'<clipPath id="{cid}"><path d="{d}"/></clipPath><path d="{d}" fill="{ENV[h]}"/>'
           f'<g clip-path="url(#{cid})"><rect x="{f(cx - R - 2)}" y="{f(bb)}" width="{f(2 * R + 4)}" height="{f(R * 2)}" fill="{ENV2[h]}"/>'
           f'<rect x="{f(cx - R - 2)}" y="{f(bt)}" width="{f(2 * R + 4)}" height="{f(bb - bt)}" fill="{BCREAM}"/>'
           f'<path d="{seams}" fill="none" stroke="{ENV2[h]}" stroke-width="{f(sw * 0.5)}"/></g>'
           f'<path d="{d}" fill="none" stroke="{OL}" stroke-width="{f(sw)}" stroke-linejoin="round"/>')
    return svg, cy, my, mx


def balloon_shape(pid, ty, h, sw=1.6, slim=False):
    """Balloon Heights' small balloon in a 40-unit box (x 8 to 32), top at ty, about 34 tall."""
    cx = 20
    svg, cy, my, mx = envelope(pid, cx, ty, 12, h, sw, slim)
    return (svg + f'<path d="M{f(cx - mx)} {f(my)} L{cx - 2.8} {f(my + 3.2)} M{f(cx + mx)} {f(my)} L{cx + 2.8} {f(my + 3.2)}" stroke="{OL}" stroke-width="{f(sw * 0.8)}" stroke-linecap="round"/>'
            f'<rect x="{cx - 3.2}" y="{f(my + 3)}" width="6.4" height="4.6" rx="1.3" fill="{BASKET}" stroke="{OL}" stroke-width="{f(sw)}" stroke-linejoin="round"/>')


def flat_cloud(x, y, w, h, fill=CLOUD, sw=T, edge='#9cc4d8', layers=3):
    """A flat cloud: stacked rounded bars as ONE outline (flat top steps, flat bottom). No circles."""
    lh = h / layers
    r = lh / 2
    # bar extents per layer, bottom is the widest
    spans = [(0.30, 0.74), (0.12, 0.90), (0.0, 1.0)][-layers:] if layers <= 3 else None
    xs = [(x + a * w, x + b * w) for a, b in spans]
    d = f'M{f(xs[0][0] + r)} {f(y)}H{f(xs[0][1] - r)}'
    for k in range(layers):            # down the right side
        yt = y + k * lh
        d += f'A{f(r)} {f(r)} 0 0 1 {f(xs[k][1] - r)} {f(yt + lh)}'
        if k < layers - 1:
            d += f'H{f(xs[k + 1][1] - r)}'
    d += f'H{f(xs[-1][0] + r)}'
    for k in range(layers - 1, -1, -1):   # up the left side
        yt = y + k * lh
        d += f'A{f(r)} {f(r)} 0 0 1 {f(xs[k][0] + r)} {f(yt)}'
        if k > 0:
            d += f'H{f(xs[k - 1][0] + r)}'
    return P(d + 'Z', fill, sw, edge)


def floor(i):
    o = R(-1, -1, 122, 98, 0, DECK, 0)
    for r in range(4):
        y = 24 * r
        o += Ln(f'M-1 {y}H121', 1.4, DECK2, BUTT)
        for x in ((30, 90) if r % 2 else (0, 60, 120)):
            o += Ln(f'M{x} {y}V{y + 24}', 1.4, DECK2, BUTT)
            o += C(x - 4, y + 5, 0.9, DECK2, 0) + C(x + 4, y + 5, 0.9, DECK2, 0)
    return o


def post(x, y):
    return C(x, y, 7, POST, S) + C(x, y, 3, POST2, 1.2)


def rail_straight(i):
    return rope('M6 9H90', 5, ROPEC, S) + ''.join(Ln(f'M{x} 6.4l3 5.2', 1.1, ROPE2) for x in range(16, 84, 7)) + post(8, 9) + post(88, 9)


def rail_corner(i):
    d = 'M9 43V37A28 28 0 0 1 37 9H43'
    return rope(d, 5, ROPEC, S) + G(post(0, 0), 'translate(17.2 17.2)')


def rail_end(i):
    return C(11, 11, 8.5, POST, S) + C(11, 11, 4, POST2, 1.3) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, POST2)


def cup(i):
    o = C(30, 30, 28, TRIM, S) + C(30, 30, 23.5, CORAL, T) + C(30, 30, 18.5, TRIM, T)
    o += ''.join(G(R(-2.2, -27, 4.4, 7, 1.6, FIN, 1.2), f'translate(30 30) rotate({a})') for a in (45, 135, 225, 315))
    return o + C(30, 30, 13, DECK, S)


def gap(i):
    o = R(-1, 4, 98, 56, 0, SKYB, 0)
    o += flat_cloud(8, 40, 34, 12, CLOUD, 1.1, '#9cc4d8', 2) + flat_cloud(56, 14, 30, 11, CLOUD, 1.1, '#9cc4d8', 2)
    o += Ln('M40 22h10M26 30h6', 1.4, SKYB2)
    return o + Ln('M0 4H96M0 60H96', S, OL, BUTT) + Ln('M0 1.6H96M0 62.4H96', 3.2, DECK2, BUTT)


def blimp_top(i):
    o = P('M14 24L3 12Q1 10 4 10H16L24 20Z', FIN, S) + P('M14 24L3 36Q1 38 4 38H16L24 28Z', FIN, S)
    o += E(4.5, 18, 2, 5, TRIM, T) + E(4.5, 30, 2, 5, TRIM, T) + C(4.5, 24, 1.6, OL, 0)
    o += E(54, 24, 43, 21, CORAL, S) + Ln('M22 14Q36 6 54 5.6', 1.8, CORAL2)
    o += Ln('M30 6.8Q26 24 30 41.2', 3.2, TRIM) + Ln('M84 9.5Q88 24 84 38.5', 2.2, CORAL2)
    o += R(39, 14, 30, 20, 6, TRIM, S) + R(42.5, 17.5, 23, 13, 3.5, 'none', 1.2, 0, '#ecdcc4')
    return o + ''.join(C(x, 24, 1.3, FIN, 0) for x in (33.5, 74.5))


def fan(on):
    def fn(i):
        o = C(24, 24, 21, STEEL, S) + C(24, 24, 16.5, IRON, T) + Ln('M8 17A17.5 17.5 0 0 1 17 8', 1.6, STEEL2)
        if on:
            o += C(24, 24, 14, '#7c6a72', 0) + ''.join(Ln(f'M{f(24 + r * math.cos(a))} {f(24 + r * math.sin(a))}A{r} {r} 0 0 1 {f(24 + r * math.cos(a + 1.3))} {f(24 + r * math.sin(a + 1.3))}', 1.5, '#b3a6ac')
                                                       for r, a in ((12, 0.2), (9, 2.3), (12, 3.4), (6, 4.6), (9, 5.4)))
        else:
            for a in (-90, 30, 150):
                o += G(P('M0 0C-6 -4 -6 -13 0 -14.5C5 -13 4 -5 0 0Z', FIN, T), f'translate(24 24) rotate({a})')
        return o + C(24, 24, 4, TRIM, T) + ''.join(C(24 + 18.8 * math.cos(a), 24 + 18.8 * math.sin(a), 1, STEEL3, 0) for a in (0.785, 2.356, 3.927, 5.498))
    return fn


def gust(i):
    o = ''
    for y, x0, n in ((12, 6, 30), (24, 44, 34), (36, 14, 28)):
        o += Ln(f'M{x0} {y}h{n}', 2.2, '#ffffff')
    return o + Ln('M52 12q7 0 7 -4.5q0 -3.5 -3.5 -3.5', 2.2, '#ffffff') + Ln('M58 36q7 0 7 4.5q0 3.5 -3.5 3.5', 2.2, '#ffffff')


def windsock(i):
    o = P('M11 11L31 14.5V25.5L11 29Z', CORAL, S) + P('M24 13.3L31 14.5V25.5L24 26.7Z', TRIM, S) + Ln('M13 15.5L22 16.6', 1.4, CORAL2)
    return o + C(10, 20, 8, STEEL, S) + C(10, 20, 3.4, POST2, 1.3)


def bal(h):
    return lambda i: G(balloon_shape(i, 1, h, 2 / 0.92), 'translate(-0.4 0.6) scale(0.92)')


def bridge(i):
    o = R(1, 3, 58, 24, 3, DECK3, S)
    o += ''.join(Ln(f'M{x} 4V26', 1.3, DECK2, BUTT) for x in (12.6, 24.2, 35.8, 47.4))
    return o + Ln('M1 3H59M1 27H59', 3.6, OL) + Ln('M1 3H59M1 27H59', 1.4, ROPEC)


def header(i):
    return G(blimp(1.05, 1.5), 'translate(24 24) rotate(-10)')


def wall(i):
    o = R(0, 0, 360, 780, 0, SKYB, 0)
    for x, y, w, h, L in ((18, 40, 110, 34, 3), (230, 96, 104, 30, 3), (120, 150, 70, 16, 2), (-20, 300, 70, 26, 3), (318, 380, 70, 26, 3), (-24, 560, 76, 28, 3),
                          (312, 640, 80, 28, 3), (60, 730, 110, 30, 3), (236, 742, 90, 22, 2)):
        o += flat_cloud(x, y, w, h, CLOUD, 1.6, '#a3cbde', L)
    for k, (x, y, h, s) in enumerate(((182, 20, 2, 1.25), (318, 190, 4, 0.9), (4, 430, 6, 0.9), (322, 500, 3, 0.8))):
        o += G(balloon_shape(f'{i}-b{k}', 1, h, 2 / s, True), f'translate({x} {y}) scale({s})')
    return o + G(blimp(2.2, 2), 'translate(64 128)')


def crate(i):
    o = R(2, 2, 32, 32, 5, POST2, S) + R(6.5, 6.5, 23, 23, 2, 'none', 1.3, 0, POST)
    return o + Ln('M7 7L29 29M29 7L7 29', 1.3, POST) + ''.join(C(x, y, 1.1, POST, 0) for x in (5, 31) for y in (5, 31))


def signal(i):
    o = R(13, 22, 4, 34, 2, STEEL, T) + R(8, 54, 14, 5, 2.5, STEEL3, T)
    return o + R(5, 2, 20, 28, 7, IRON, S) + C(15, 10.5, 5, '#8fd6a8', T) + C(15, 21.5, 5, '#ffd95a', T) + Ln('M12 8.6A3.6 3.6 0 0 1 15 7', 1.1, '#d6f3e0')


def luggage(i):
    o = rope('M15 7V4.5Q15 2.5 17 2.5H23Q25 2.5 25 4.5V7', 2.6, POST, 1.6)
    o += R(2, 7, 36, 21, 5, FIN, S) + Ln('M6 11H30', 1.4, '#bfe6e0') + Ln('M11 7V28M29 7V28', 2.6, FIN2, BUTT)
    return o + R(17, 15, 6, 5, 1.5, TRIM, 1.2) + R(2, 7, 36, 21, 5, 'none', S)


def blimp_big(i):
    return G(blimp(4.7, 2.6), 'translate(126.5 55)')


def banner(i):
    o = Ln('M0 20H14', 1.8)
    return o + P('M14 6H196L186 20L196 34H14Z', TRIM, S) + Ln('M20 10.5H180', 1.4, '#ecdcc4') + Ln('M14 6V34', 3.2, CORAL, BUTT) + P('M14 6H196L186 20L196 34H14Z', 'none', S)


def win_balloon(h):
    return lambda i: G(balloon_shape(i, 1, h, 2 / 1.07), 'translate(-6.4 6) scale(1.07)')


def cloud_flat(i):
    return flat_cloud(3, 4, 154, 42, CLOUD, S, '#9cc4d8', 3) + Ln('M40 34.5H112', 1.6, CLOUD2)


def cloud_bank(i):
    return flat_cloud(3, 6, 94, 48, CLOUD, S, '#9cc4d8', 3) + Ln('M26 44H70', 1.6, CLOUD2)


BL = 'the same drawing as Breezy Blimp\'s blimp (masyu/js/art.js blimp()), outline kept'
BA = 'the same drawing as Balloon Heights\' balloon (balloon-heights/js/art.js envelope()), outline kept'
add(GRP, 'sky-floor', 'Deck plank floor (tile)', 120, 96, floor, [0, 0], 'tiles both ways; pale planks with soft joints')
add(GRP, 'sky-rail-straight', 'Rope-and-post rail, straight', 96, 18, rail_straight, [0, 9], 'a post at each end; butt pieces end to end')
add(GRP, 'sky-rail-corner', 'Rope rail, rounded corner', 44, 44, rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line, with a post on the bend')
add(GRP, 'sky-rail-end', 'Post, end cap', 22, 22, rail_end)
add(GRP, 'sky-cup', 'Landing pad (under the hole)', 60, 60, cup, note='the kit cup sits in the middle; the hole is 26 across')
add(GRP, 'sky-gap', 'Open-sky gap in the deck (tile)', 96, 64, gap, [0, 32], 'tiles along its length; the ball falls through the sky-blue middle (y 4 to 60)')
add(GRP, 'sky-blimp', 'Shuttle blimp', 100, 48, blimp_top, note='from above, nose to the right; the ball rides on the cream gondola deck (30 x 20, at the middle); in Breezy Blimp\'s colours')
add(GRP, 'sky-fan', 'Fan, off', 48, 48, fan(False), note='a housing of radius 21 with three blades')
add(GRP, 'sky-fan-on', 'Fan, on', 48, 48, fan(True), note='the blades shown as flat swept arcs, no blur; swap with the off frame')
add(GRP, 'sky-gust', 'Gust (tile)', 96, 48, gust, [0, 24], 'white wind lines blowing to the right; tile along the push, slide it slowly; turn it for other ways', bg='#a9d6ea')
add(GRP, 'sky-cloud', 'Cloud bank (soft bumper)', 100, 60, cloud_bank, note='ONE flat layered shape, no circles; soft, slow bounce', bg='#a9d6ea')
bumper(GRP, 'sky-windsock', 'Windsock bumper', 36, 40, windsock, 'from above: the pole top with the sock blowing right; bumper radius 14', w2=42)
bumper(GRP, 'sky-balloon', 'Hot-air balloon bumper', 36, 36, bal(6), 'bumper radius 14; ' + BA, w2=42)
add(GRP, 'sky-bridge', 'Rope bridge', 60, 30, bridge, note='lies over a gap; safe to stretch along its length')
add(GRP, 'sky-header', 'Header ornament: tiny smiling blimp', 44, 44, header, [22, 40], BL, bg='none')
add(GRP, 'sky-wall', 'Open sky (background)', 360, 780, wall, [0, 0], 'fills the screen behind the course; flat clouds, far balloons and a far blimp (' + BL + ')')
add(GRP, 'sky-crate', 'Cargo crate (decor)', 36, 36, crate)
add(GRP, 'sky-signal', 'Signal lamp (decor)', 30, 60, signal, [15, 58], 'flat colours; if it changes, swap the fill, no glow')
add(GRP, 'sky-luggage', 'Suitcase (decor)', 40, 30, luggage)
WINBG = SKYB
add(GRP, 'sky-blimp-big', 'Big blimp (the win)', 220, 110, blimp_big, [110, 55], 'side view, nose to the right; the banner hooks on at its tail (x 28, y 55); ' + BL, bg=WINBG)
add(GRP, 'sky-banner', 'Trailing banner (the win)', 200, 40, banner, [0, 20], 'blank: the game writes on it (x 24 to 180); the tow line starts at the anchor', bg=WINBG)
for k, h in (('a', 1), ('b', 4), ('c', 2)):
    add(GRP, f'sky-balloon-{k}', f'Balloon {k.upper()} (the win)', 30, 52, win_balloon(h), [15, 50], BA, bg=WINBG)
add(GRP, 'sky-cloud-flat', 'Flat cloud (the win)', 160, 50, cloud_flat, note='ONE flat layered shape, no circles', bg=WINBG)

add('ui', 'sign-sky', 'World sign: Blimp Skyport', 72, 88, golf.sign(G(blimp(1.12, 1.8), 'translate(38.4 35.5) rotate(-8)'), '#cfeaf5'), [36, 84],
    'no locks, no stars; ' + BL, bg='none')


def held_balloon(x, y, side):
    return G(balloon_shape('pepper-sky-held', 1, 2, 2.5 / 1.9), f'translate({x - 38} {y - 78}) scale(1.9)')


b4.caddie(GRP, 'pepper', 'pepper-sky', -1, held_balloon, paw='#a8573a')
b4.face_box(GRP, 'pepper', 'pepper-sky', (-17, -13, 234))
ITEMS = b4.MINE[N0:]


def scene():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['sky-wall']['fn']('w')
    o += tiles('sky-floor', 'sc-sky', d)
    o += '<g clip-path="url(#sc-sky)">' + ''.join(g('sky-gap', x, 400) for x in (60, 156, 252)) + g('sky-gust', 190, 540, 0) + '</g>'
    o += rope(d, 5, ROPEC, S) + ''.join(post(x, y) for x in (60, 300) for y in (250, 340, 460, 560, 650)) + ''.join(post(x, y) for y in (192, 710) for x in (120, 180, 240))
    o += g('sky-bridge', 110, 400, 90, 1.1) + g('sky-blimp', 226, 400, 0, 0.9)
    o += g('sky-cup', 244, 250) + g('cup', 244, 250) + g('flag', 244, 250, col=WORLD['flagCloth'])
    o += g('sky-cloud', 120, 270, 0, 0.8) + g('sky-fan-on', 96, 540) + g('sky-windsock', 250, 490) + g('sky-balloon', 250, 610) + g('sky-balloon', 180, 320)
    o += g('sky-crate', 100, 640) + g('sky-luggage', 262, 330, 10, 0.9) + g('sky-signal', 30, 640)
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, 3) + g('ball', 180, 676)


def extra(show):
    o = '<h2>The win: the fly-past</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:330px;height:270px;margin:0 auto;background:{WINBG};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    o += '<img src="../sky/sky-cloud-flat.svg" style="position:absolute;left:-30px;top:200px;width:160px"><img src="../sky/sky-cloud-flat.svg" style="position:absolute;left:200px;top:150px;width:160px">'
    o += '<img src="../sky/sky-banner.svg" style="position:absolute;left:-60px;top:55px;width:200px;transform:scaleX(-1)">'
    o += '<img src="../sky/sky-blimp-big.svg" style="position:absolute;left:112px;top:20px;width:220px">'
    for k, (x, y) in zip('abc', ((40, 130), (150, 180), (250, 90))):
        o += f'<img src="../sky/sky-balloon-{k}.svg" style="position:absolute;left:{x}px;top:{y}px;width:30px">'
    return o + '</div><h2>The map sign</h2><div class="grid">' + show('sign-sky', 1.6) + '</div>'


def main():
    b4.build(ITEMS, {GRP: WORLD}, {GRP: scene}, {GRP: DECK},
             ' World 13 adds the group sky (caddie Pepper, ids pepper-sky-*) and ui/sign-sky, made by _src/sky.py; '
             "its blimp is Breezy Blimp's and its balloons are Balloon Heights'.", extra={GRP: extra})
    worldmap.main()


if __name__ == '__main__':
    main()
