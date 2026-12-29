# Teeny Golf art, batch 3: Harbour, Castle and Tea party. Run: python batch3.py   (then: python render3.py)
# It imports golf.py for the helpers and the shared kit only. It writes ONLY its own files (harbour/, castle/, tea/,
# the three mock-*-hole.svg, sheet-batch3/harbour/castle/tea.html) and MERGES its entries into manifest.json
# (it re-reads the manifest, replaces the harbour/castle/tea groups and leaves every other entry alone).
# If golf.py or worlds2.py is run again (they rewrite the manifest from scratch), run this again to put batch 3 back.
import json, math, os, random, re, time
import golf
from golf import *

HERE, ART = golf.HERE, golf.ART
ITEMS = []                                   # batch 3 only
BY = {it['id']: it for it in golf.ITEMS}     # the shared kit (ball, cup, flag, tee mat...) for the mock holes
GROUPS = ('harbour', 'castle', 'tea')
WORLDS = {
    'harbour': dict(name='Harbour', caddie='pip', flagCloth='#f2903d', floor='harbour-floor', wall='harbour-wall', prop='life ring'),
    'castle': dict(name='Castle', caddie='lion', flagCloth='#3fa66e', floor='castle-floor', wall='castle-wall', prop='banner'),
    'tea': dict(name='Tea party', caddie='jingles', flagCloth='#3fb4b8', floor='tea-floor', wall='tea-wall', prop='teacup'),
}
BUTT = 'stroke-linecap="butt"'


def add(group, iid, name, w, h, fn, anchor=None, note=''):
    ITEMS.append(dict(group=group, id=iid, name=name, w=w, h=h, anchor=anchor or [w / 2, h / 2], note=note, fn=fn))


def bumper(group, iid, name, w, h, fn, note=''):
    """A bumper and its one-frame squash (1.14 x 0.88 about the middle), as in batch 1 and 2."""
    add(group, iid, name, w, h, fn, note=note)
    w2 = round(w * 1.16)
    add(group, iid + '-squash', name + ', squashed', w2, h,
        lambda i: G(fn(i), f'translate({w2 / 2} {h / 2}) scale(1.14 0.88) translate({-w / 2} {-h / 2})'), note='one frame, on a hit')


def rails(group, fill, hi, stud, deco, what):
    add(group, f'{group}-rail-straight', f'{what}, straight', 96, 18,
        lambda i: R(1, 2, 94, 14, 5, fill, S) + Ln('M8 5.5H88', T, hi) + deco + C(8, 9, 2.6, stud, T) + C(88, 9, 2.6, stud, T),
        [0, 9], 'butt pieces end to end')
    add(group, f'{group}-rail-corner', f'{what}, rounded corner', 44, 44,
        lambda i: rope('M9 43V37A28 28 0 0 1 37 9H43', 10, fill) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, hi) + C(17, 17, 2.6, stud, T),
        [0, 0], 'a quarter turn of radius 28 to the centre line')
    add(group, f'{group}-rail-end', f'{what}, end cap', 22, 22,
        lambda i: C(11, 11, 8.5, fill, S) + C(11, 11, 3, stud, T) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, hi))


def op(svg, a):
    return svg.replace('/>', f' opacity="{a}"/>')


def star(cx, cy, r, fill, sw=T, rot=-90):
    pts = []
    for k in range(10):
        a = math.radians(rot + 36 * k)
        rr = r if k % 2 == 0 else r * 0.46
        pts.append(f'{f(cx + rr * math.cos(a))} {f(cy + rr * math.sin(a))}')
    return P('M' + 'L'.join(pts) + 'Z', fill, sw)


def arc_d(cx, cy, r, a0, a1):
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1))
    return f'M{f(x0)} {f(y0)}A{f(r)} {f(r)} 0 {1 if abs(a1 - a0) > 180 else 0} 1 {f(x1)} {f(y1)}'


def shade(cx, cy, r, col):
    """The flat shade crescent along the bottom of a round bumper (as the truffles have)."""
    a, b = r * 0.9, r * 0.29
    return P(f'M{f(cx - a)} {f(cy + b)}A{f(r)} {f(r)} 0 0 0 {f(cx + a)} {f(cy + b)}A{f(r * 1.21)} {f(r * 1.21)} 0 0 1 {f(cx - a)} {f(cy + b)}Z', col, 0)


def wavelets(seed, rows, col, col2, sw=2, x0=20, dy=34, w=360):
    rnd = random.Random(seed)
    o = ''
    for r in range(rows):
        for c in range(4):
            x = x0 + c * 120 + (60 if r % 2 else 0) + rnd.uniform(-14, 14)
            y = 18 + r * dy + rnd.uniform(-7, 7)
            if x > w - 24:
                continue
            o += Ln(f'M{f(x)} {f(y)}q5 -5 10 0t10 0', sw, col2 if (r + c) % 4 == 0 else col)
    return o


# ================================================================== HARBOUR
SEA, SEA2, SEA3 = '#7cc6e2', '#aadcee', '#5fb2d4'
DOCK, DOCK2, DOCK3 = '#ead8b6', '#d3bc94', '#f4e8cf'
RP, RP2, RP3, POST, POST2 = '#e6c283', '#f5dda8', '#c39a58', '#9a6846', '#b98560'
HRED, HRED2, WHITE, IRON, STEEL = '#e8554a', '#f27f70', '#fff8e8', '#5a4a52', '#b8c0cc'


def harbour_floor(i):
    o = R(-1, -1, 122, 98, 0, DOCK, 0) + ''.join(Ln(f'M0 {y}H120', 1.5, DOCK2, BUTT) for y in (0, 32, 64, 96))
    o += Ln('M44 0V32M100 32V64M22 64V96M80 64V96', 1.5, DOCK2, BUTT)
    o += ''.join(C(x, y, 1.3, DOCK2, 0) for x, y in ((38, 8), (38, 24), (50, 8), (50, 24), (94, 40), (94, 56), (106, 40), (106, 56),
                                                     (16, 72), (16, 88), (28, 72), (28, 88), (74, 72), (74, 88), (86, 72), (86, 88)))
    return o + Ln('M8 16h18M64 18h20M20 48h26M56 46h14M40 80h22M96 82h14', 1.2, DOCK3)


def harbour_wall(i):
    return R(0, 0, 360, 780, 0, SEA, 0) + wavelets(5, 23, SEA2, SEA3)


def harbour_lane(i):
    return (R(-1, 0, 50, 64, 0, SEA3, 0) + Ln('M6 16q4 -4 8 0t8 0M26 46q4 -4 8 0t8 0', 2, SEA) + Ln('M30 22q3 -3 6 0M8 40q3 -3 6 0', 1.8, '#4fa3c8')
            + Ln('M0 2.5H48M0 61.5H48', 2, SEA2, BUTT + ' stroke-dasharray="7 5"'))


def harbour_wave(i):
    return ''.join(Ln(f'M{8 + 13 * k} 6q10 9 0 18', 3, '#8fcfe6') + C(11 + 13 * k, 4.5, 1.5, '#8fcfe6', 0) for k in range(3))


def boat(col, hi, trim):
    def fn(i):
        o = P('M4 22C4 11 8 6 18 6H46C62 6 73 13 77 22C73 31 62 38 46 38H18C8 38 4 33 4 22Z', col, S)
        o += P('M11 22C11 15 13 12 20 12H45C57 12 65 17 69 22C65 27 57 32 45 32H20C13 32 11 29 11 22Z', '#f6e2b8', T)
        o += R(17, 11.5, 7, 21, 2, trim, T) + R(51, 13.8, 6, 16.4, 2, trim, T)
        return o + Ln('M12 9.6H44', T, hi) + C(73, 22, 1.6, WHITE, 0)
    return fn


def dock_bridge(i):
    o = ''.join(R(4 + k * 10.2, 7, 9.4, 34, 2, '#d9ad6e' if k % 2 else '#e6c188', T) for k in range(11))
    for y in (9, 39):
        o += rope(f'M7 {y}H113', 3.4, RP) + ''.join(Ln(f'M{x} {y - 1.5}l-2 3', 1.1, RP3) for x in range(14, 112, 7))
    return o + ''.join(C(x, y, 4.6, POST, S) + C(x, y, 1.7, POST2, 0) for x in (6.5, 113.5) for y in (9, 39))


def lighthouse(i):
    lx = lambda y: 21 - (y - 34) * 0.09
    rx = lambda y: 35 + (y - 34) * 0.09
    band = lambda a, b: P(f'M{f(lx(a))} {a}H{f(rx(a))}L{f(rx(b))} {b}H{f(lx(b))}Z', HRED, 0)
    o = P('M3 96Q4 82 16 81H40Q52 82 53 96Z', '#b9b2a8', S) + Ln('M10 90q4 -4 8 -1M36 88q5 -2 9 2', T, '#9c958b')
    o += P(f'M{f(lx(84))} 84L21 34H35L{f(rx(84))} 84Z', WHITE, 0) + band(42, 53) + band(64, 75)
    o += P(f'M{f(lx(84))} 84L21 34H35L{f(rx(84))} 84Z', 'none', S) + P('M25 84V78A3 3 0 0 1 31 78V84Z', POST, T)
    o += R(20, 17, 16, 15, 2, '#ffe57a', S) + Ln('M28 17V32', T) + R(15.5, 30, 25, 5.5, 2.5, IRON, S)
    return o + P('M16.5 18L28 6L39.5 18Z', HRED, S) + C(28, 5.5, 2.2, BRASS, T)


def lighthouse_top(i):
    o = P(wob(36, 36, 34, 34, 9, 0.12, 3), '#b9b2a8', S) + Ln('M10 30q2 -8 9 -13M60 46q-3 8 -10 12', T, '#9c958b')
    o += C(36, 36, 23, WHITE, S) + ''.join(C(36 + 19.5 * math.cos(math.radians(30 * k)), 36 + 19.5 * math.sin(math.radians(30 * k)), 1.3, IRON, 0) for k in range(12))
    o += C(36, 36, 15.5, HRED, S) + ''.join(Ln(f'M{f(36 + 6 * math.cos(math.radians(45 * k + 22)))} {f(36 + 6 * math.sin(math.radians(45 * k + 22)))}'
                                              f'L{f(36 + 14 * math.cos(math.radians(45 * k + 22)))} {f(36 + 14 * math.sin(math.radians(45 * k + 22)))}', 1.2, '#c9423a') for k in range(8))
    return o + Ln(arc_d(36, 36, 12, 200, 250), T, HRED2) + C(36, 36, 4.2, BRASS, T)


def beam(i):
    return op(P('M2 36L142 8Q150 36 142 64Z', '#fffbe6', 0), 0.55) + Ln('M30 33.5L132 22M30 38.5L132 50', 1.6, '#fffdf2', 'stroke-dasharray="10 12"')


def buoy(col, sh):
    return lambda i: (C(17, 17, 14, col, 0) + shade(17, 17, 14, sh) + P('M3.7 12.6A14 14 0 0 0 3.7 21.4H30.3A14 14 0 0 0 30.3 12.6Z', WHITE, 0)
                      + Ln('M3.7 12.6H30.3M3.7 21.4H30.3', T) + C(17, 17, 14, 'none', S) + C(17, 17, 4.6, col, T) + C(17, 17, 1.6, IRON, 0)
                      + Ln(arc_d(17, 17, 11.2, 215, 250), T, '#ffffff'))


def ring_buoy(cx, cy, r, w, sw, red=HRED):
    """A red and white life ring as strokes (so the middle stays open)."""
    o = (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{OL}" stroke-width="{w + 2 * sw}"/>'
         f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{WHITE}" stroke-width="{w}"/>')
    for a in (0, 90, 180, 270):
        o += f'<path d="{arc_d(cx, cy, r, a + 24, a + 66)}" fill="none" stroke="{red}" stroke-width="{w}" {BUTT}/>'
    return o


def lifering(i):
    return ring_buoy(22, 22, 12.5, 9, 2) + Ln(arc_d(22, 22, 14, 200, 238), T, '#ffffff')


def bollard(i):
    o = C(15, 15, 12, RP, S)
    for k in range(10):
        a = math.radians(36 * k)
        o += Ln(f'M{f(15 + 9 * math.cos(a))} {f(15 + 9 * math.sin(a))}L{f(15 + 11.2 * math.cos(a + 0.22))} {f(15 + 11.2 * math.sin(a + 0.22))}', 1.1, RP3)
    return o + C(15, 15, 8, POST, T) + C(15, 15, 4.4, POST2, 0) + Ln(arc_d(15, 15, 6.2, 200, 250), 1.2, '#d0a07a')


def crate(i):
    return (R(3, 3, 30, 30, 4, '#dcab72', S) + R(8.5, 8.5, 19, 19, 2, '#e9c592', T, 0, '#b9814f') + Ln('M9 9L27 27M27 9L9 27', 1.4, '#b9814f')
            + ''.join(C(x, y, 1.1, '#8a5a3c', 0) for x in (6, 30) for y in (6, 30)))


def rope_coil(i):
    d = spiral(20, 20, 2.5, 15.5, 3, 0.4, 80)
    return Ln(d, 7, OL) + Ln(d, 3.6, RP) + Ln(spiral(20, 20, 2.5, 15.5, 3, 0.4, 80), 0.9, RP3, 'stroke-dasharray="1.5 4"')


def anchor(i):
    c = '#9aa7b6'
    o = rope('M22 12V45', 3.4, c) + rope('M13 20H31', 3.4, c) + rope('M7 31Q9 45 22 46Q35 45 37 31', 3.4, c)
    o += P('M3 34L7 26L12 33Z', c, T) + P('M41 34L37 26L32 33Z', c, T)
    return o + C(22, 8, 4.2, 'none', 6.6) + C(22, 8, 4.2, 'none', 2.6, c)


def gull(i):
    o = Ln('M15 28v5M21 28v5M13 33h4M19 33h4', 1.8, '#f2903d') + P('M8 17L2 13L4 22Z', '#c9d3dc', T)
    o += P('M6 20C6 12 14 12 20 13C21 6 27 3 31 6C35 9 34 15 31 18C31 26 25 30 17 30C10 30 6 26 6 20Z', WHITE, S)
    o += P('M10 19Q17 13 25 20Q18 26 10 19Z', '#c9d3dc', T) + P('M33.5 9.5L40 12L33.5 14.5Z', '#f2903d', T)
    return o + E(29, 10.5, 1.3, 2, OL, 0) + E(26.5, 14.5, 2.2, 1.4, '#ffb0c0', 0)


def gull_fly(i):
    o = P('M2 9Q11 1 20 11Q22 8 24 11Q33 1 42 9Q33 9 27 18Q22 23 17 18Q11 9 2 9Z', WHITE, S)
    return o + Ln('M5 8.5Q11 5 16 10M39 8.5Q33 5 28 10', T, '#c9d3dc') + P('M20.5 17.5L22 21.5L23.5 17.5Z', '#f2903d', 1) + C(19.6, 14.6, 0.9, OL, 0) + C(24.4, 14.6, 0.9, OL, 0)


def splash(i):
    o = E(22, 28, 17, 8, 'none', 2.4, 0, WHITE) + E(22, 28, 9, 4, 'none', 2, 0, WHITE)
    return o + ''.join(P(f'M{x} {y}q-3.5 5 0 7q3.5 -2 0 -7Z', WHITE, 0) for x, y in ((12, 8), (22, 3), (32, 8)))


add('harbour', 'harbour-floor', 'Dock plank floor (tile)', 120, 96, harbour_floor, [0, 0], 'tiles both ways; an open dock side is just a 2-unit outline')
rails('harbour', RP, RP2, POST, ''.join(Ln(f'M{x} 6.5l-3 6', 1.2, RP3) for x in range(20, 82, 7)), 'Rope rail')
add('harbour', 'harbour-lane', 'Boat lane water (tile)', 48, 64, harbour_lane, [0, 32], 'tiles along its length; marks where the boats cross. The sea itself is the background')
add('harbour', 'harbour-wave', 'Wave push marks', 48, 30, harbour_wave, note='the Harbour slope chevrons: tile over a slope and let it drift the way it pushes (here: right)')
add('harbour', 'harbour-boat-red', 'Rowing boat, red', 80, 44, boat(HRED, HRED2, '#c98a5a'), note='top-down, bow to the right; the ball rides in the open middle (26 x 20)')
add('harbour', 'harbour-boat-blue', 'Rowing boat, blue', 80, 44, boat('#4f8fd9', '#86b4ec', '#c98a5a'), note='bob it: a slow 2-unit drift up and down and a turn of 3 degrees')
add('harbour', 'harbour-dock-bridge', 'Rope-bridge dock', 120, 48, dock_bridge, note='lies across a gap, 120 long; the ball rolls along it')
add('harbour', 'harbour-lighthouse-top', 'Lighthouse, seen from above', 72, 72, lighthouse_top, note='the beam turns about its centre')
add('harbour', 'harbour-beam', 'Lighthouse beam', 150, 72, beam, [2, 36], 'flat and soft (60% see-through, no glow); turn it about the anchor. When it points along the lane: go now')
add('harbour', 'harbour-lighthouse', 'Lighthouse (decor)', 56, 100, lighthouse, [28, 95], 'side view, for the edge of the course and the win')
bumper('harbour', 'harbour-buoy-red', 'Buoy bumper, red', 34, 34, buoy(HRED, '#cf4238'), 'bumper radius 14')
bumper('harbour', 'harbour-buoy-yellow', 'Buoy bumper, yellow', 34, 34, buoy('#f5c84c', '#dba330'), 'bumper radius 14')
bumper('harbour', 'harbour-lifering', 'Life-ring bumper', 44, 44, lifering, 'bumper radius 18; the middle is open, so the floor shows through')
bumper('harbour', 'harbour-bollard', 'Mooring post bumper', 30, 30, bollard, 'bumper radius 12')
bumper('harbour', 'harbour-crate', 'Crate bumper', 36, 36, crate, 'bumper: a box 30 x 30')
add('harbour', 'harbour-rope-coil', 'Coil of rope (decor)', 40, 40, rope_coil)
add('harbour', 'harbour-anchor', 'Anchor (decor)', 44, 52, anchor)
add('harbour', 'harbour-gull', 'Gull, standing (decor)', 42, 36, gull, [18, 33], 'sits on a post or the rail')
add('harbour', 'harbour-gull-fly', 'Gull, flying (for the win)', 44, 26, gull_fly, note='a few cross the screen with the horn')
add('harbour', 'harbour-splash', 'Splash', 44, 40, splash, [22, 28], 'when the ball drops in the water, before it floats back')
add('harbour', 'harbour-header', 'Header ornament: lighthouse', 44, 44, lambda i: G(golf.EMB['harbour'][2][:golf.EMB['harbour'][2].rindex('<path')], 'translate(22 22) scale(0.86) translate(-36 -34)'), [22, 40])
add('harbour', 'harbour-wall', 'Sea (background)', 360, 780, harbour_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== CASTLE
STONE, STONE2, STONE3, STONE4, STONE5 = '#e6e7ea', '#cdd0d8', '#aeb5c2', '#8f97a6', '#c6ccd8'
ARM, ARM2, ARM3 = '#c6ced8', '#9ba6b4', '#e3e8ee'
CRED, CBLUE, CBLUE2 = '#d9483f', '#4a7fd0', '#7fa8e6'


def castle_floor(i):
    o = R(-1, -1, 122, 98, 0, STONE, 0) + ''.join(Ln(f'M0 {y}H120', 1.5, STONE2, BUTT) for y in (0, 32, 64, 96))
    o += Ln('M36 0V32M84 0V32M12 32V64M60 32V64M104 32V64M40 64V96M92 64V96', 1.5, STONE2, BUTT)
    o += Ln('M10 12h8M54 20h10M98 10h8M28 46h10M76 50h8M14 80h10M60 78h10M104 84h6', 1.2, '#f3f4f6')
    return o + ''.join(C(x, y, 1.1, STONE2, 0) for x, y in ((24, 22), (70, 8), (110, 24), (40, 56), (88, 42), (20, 88), (76, 90), (108, 70)))


def castle_wall(i):
    rnd = random.Random(21)
    o = R(0, 0, 360, 780, 0, '#8d98a2', 0) + R(0, 150, 360, 5, 0, '#7c8791', 0) + R(0, 700, 360, 5, 0, '#7c8791', 0)
    for r in range(20):
        for c in range(3):
            if rnd.random() < 0.45:
                continue
            x, y = 14 + c * 122 + (56 if r % 2 else 0) + rnd.uniform(-8, 8), 14 + r * 39
            if x < 322:
                o += R(x, y, rnd.choice((30, 36, 42)), 17, 4, 'none', 2, 0, '#7c8791')
    for k in range(9):
        x, y = rnd.uniform(16, 344), rnd.uniform(170, 760)
        o += Ln(f'M{f(x)} {f(y)}l-3 -5M{f(x)} {f(y)}v-6.5M{f(x)} {f(y)}l3 -5', 1.8, '#a3b58e')
    return o


def moat(i):
    return (R(-1, 0, 50, 64, 0, '#6fb7d6', 0) + Ln('M6 18q4 -4 8 0t8 0M24 44q4 -4 8 0t8 0', 2, '#a2d6e8') + Ln('M32 24q3 -3 6 0M8 40q3 -3 6 0', 1.8, '#58a2c6')
            + Ln('M0 1H48M0 63H48', S, OL, BUTT))


def drawbridge(H, wood, line, chains):
    def fn(i):
        o = ''
        if chains:
            for x in (11, 53):
                o += Ln(f'M{x} 3V{9 + chains}', 2.2, IRON, 'stroke-dasharray="0.1 4.2"')
        top = 4 + chains
        o += R(5, top, 54, H - 4, 4, wood, S)
        n = max(2, round((H - 4) / 10))
        o += ''.join(Ln(f'M6 {f(top + (H - 4) * k / n)}H58', 1.4, line, BUTT) for k in range(1, n))
        for y in (top + (H - 4) * 0.2, top + (H - 4) * 0.8):
            o += Ln(f'M5 {f(y)}H59', 5.4, OL, BUTT) + Ln(f'M6 {f(y)}H58', 2.6, ARM2, BUTT) + C(11, y, 1.2, BRASS, 0) + C(53, y, 1.2, BRASS, 0)
        return o + R(5, top, 54, H - 4, 4, 'none', S)
    return fn


def banner(col, hi, emblem, sway=0):
    def fn(i):
        cloth = P('M5 9H27V66L16 56L5 66Z', col, S) + Ln('M8.5 47H23.5', T, BRASS) + Ln('M8.5 13V40', T, hi) + emblem
        if sway:
            cloth = G(cloth, f'translate(16 9) skewX({sway}) translate(-16 -9)')
        return cloth + rope('M3 7H29', 3, BRASS) + C(3, 7, 2.6, BRASS, T) + C(29, 7, 2.6, BRASS, T)
    return fn


GLASS = {'ruby': ('#e0685f', '#f29a8e', '#ffd2c6'), 'amber': ('#f0b23e', '#ffd470', '#fff0b8'),
         'emerald': ('#55b478', '#8ad6a0', '#c9f0cf'), 'sapphire': ('#5494dc', '#8cbcf0', '#cbe2fa')}


def glass(kind, lit):
    def fn(i):
        a, b, c = GLASS[kind]
        if lit:
            a, b, c = b, c, '#fffaf2'
        o = R(2, 2, 36, 36, 5, a, S) + P('M20 5.5L34.5 20L20 34.5L5.5 20Z', b, T) + Ln('M20 5.5V34.5M5.5 20H34.5', T) + C(20, 20, 5.2, c, T)
        if lit:
            o += Ln('M6.5 11V6.5H11M33.5 29V33.5H29', 1.5, '#fffaf2')
        return o
    return fn


def shield(col, emblem):
    return lambda i: (P('M4 5Q18 1 32 5V20C32 31 24 37 18 40C12 37 4 31 4 20Z', col, S)
                      + P('M8 8.5Q18 6 28 8.5V20C28 27.5 22 32.5 18 35C14 32.5 8 27.5 8 20Z', 'none', T, BRASS) + emblem)


def turret(i):
    o = C(24, 24, 18.5, STONE3, S)
    o += ''.join(G(R(-4.6, -22.2, 9.2, 7.4, 2.2, STONE5, T), f'translate(24 24) rotate({45 * k})') for k in range(8))
    o += C(24, 24, 11, STONE, T) + Ln(arc_d(24, 24, 8, 30, 80), 1.2, STONE2)
    return o + P('M24.5 23.5L35.5 19L24.5 14.5Z', CRED, T) + rope('M24 24V13.5', 1.4, WHITE, 1.3) + C(24, 24, 2.2, BRASS, T)


def helmet(i):
    o = P('M17 9C13 0 25 -1 28 5C24 4 21 6 20 10Z', CRED, S) if False else P('M16 9C13 1 24 0 28 6C24 5 21 7 20 10Z', CRED, S)
    o += C(17, 21, 13, ARM, 0) + shade(17, 21, 13, ARM2) + C(17, 21, 13, 'none', S)
    return o + R(8, 18, 18, 6.5, 2.5, IRON, T) + Ln('M17 8.5V18', T, ARM2) + Ln(arc_d(17, 21, 10.2, 200, 245), T, '#ffffff') + C(17, 29, 1.1, ARM2, 0)


def armour(i):
    o = R(7, 81, 38, 9, 3.5, '#9a6846', S) + Ln('M11 84.5H41', 1.2, POST2)
    o += R(15, 64, 9, 18, 3, ARM, S) + R(28, 64, 9, 18, 3, ARM, S) + R(12.5, 76, 13, 6.5, 3, ARM2, S) + R(26.5, 76, 13, 6.5, 3, ARM2, S)
    o += R(5, 42, 9, 22, 4.5, ARM, S) + R(38, 42, 9, 22, 4.5, ARM, S)
    o += P('M12 41Q26 35 40 41V59Q26 69 12 59Z', ARM, S) + Ln('M26 39V64', T, ARM2) + Ln('M12.5 54Q26 61 39.5 54', T, ARM2) + Ln('M16 43V52', T, ARM3)
    o += C(10, 42, 6.2, ARM2, S) + C(42, 42, 6.2, ARM2, S)
    o += P('M25 12C22 3 33 1 37 7C33 6 30 8 29 12Z', CRED, S)
    o += C(26, 25, 14, ARM, 0) + shade(26, 25, 14, ARM2) + C(26, 25, 14, 'none', S) + R(16, 21.5, 20, 7, 2.5, IRON, T) + Ln('M26 11.5V21.5', T, ARM2)
    o += Ln(arc_d(26, 25, 11, 200, 245), T, '#ffffff')
    return o + G(shield(CBLUE, star(18, 19, 6.5, BRASS, 1.2))('x'), 'translate(-1 54) scale(0.56)')


def bell(i):
    return (C(20, 37.5, 3.6, BRASS2, T) + P('M20 7C11 7 10 18 9 27Q8 32 4 35H36Q32 32 31 27C30 18 29 7 20 7Z', BRASS, S) + Ln('M9.5 28H30.5', T, BRASS2)
            + Ln('M13 22Q13 13 17 11', T, BRASS3) + C(20, 5, 3, 'none', 5.2) + C(20, 5, 3, 'none', 2, BRASS))


def battlement(i):
    d = 'M-4 80V28'
    for x in range(0, 360, 40):
        d += f'H{x + 8}V10H{x + 32}V28'
    d += 'H364V80Z'
    rnd = random.Random(3)
    o = P(d, STONE3, S)
    for r, y in enumerate((38, 52, 66)):
        for c in range(7):
            x = 10 + c * 52 + (26 if r % 2 else 0) + rnd.uniform(-5, 5)
            if not 146 < x + 13 < 214:
                o += R(x, y, 26, 9, 3, 'none', 1.4, 0, STONE4)
    o += P('M158 74V52A22 22 0 0 1 202 52V74Z', '#6b5a52', S) + Ln('M169 74V40M180 74V31M191 74V40M158 50H202M158 62H202', 1.6, STONE4)
    o += P('M152 74V52A28 28 0 0 1 208 52V74', 'none', 0) + Ln('M152 74V52A28 28 0 0 1 208 52V74', 1.6, STONE4)
    for x, col in ((100, CRED), (260, CBLUE)):
        o += rope(f'M{x} 12V-10', 1.6, WHITE) + P(f'M{x + 1.5} -9L{x + 19} -3.5L{x + 1.5} 2Z', col, S)
    return G(o, 'translate(0 12)')


add('castle', 'castle-floor', 'Flagstone floor (tile)', 120, 96, castle_floor, [0, 0], 'tiles both ways')
rails('castle', STONE3, STONE5, BRASS, Ln('M26 3v12M48 3v12M70 3v12', 1.2, STONE4, BUTT), 'Stone rail')
add('castle', 'castle-moat', 'Moat (tile)', 48, 64, moat, [0, 32], 'tiles along its length; a ball that drops in floats back, no extra stroke')
add('castle', 'castle-drawbridge-down', 'Drawbridge, down', 64, 100, drawbridge(96, '#c98a5a', '#a86f47', 0), [32, 98], 'the hinge is the anchor (bottom middle); it spans a moat up to 88 wide')
add('castle', 'castle-drawbridge-half', 'Drawbridge, half way', 64, 76, drawbridge(64, '#b97c4f', '#96623f', 8), [32, 74], 'middle frame; closed to the ball')
add('castle', 'castle-drawbridge-up', 'Drawbridge, up', 64, 50, drawbridge(32, '#a86f47', '#86563a', 14), [32, 48], 'raised: the moat is open, so wait for it')
add('castle', 'castle-banner-red', 'Banner, red', 32, 70, banner(CRED, '#ee7a70', star(16, 28, 7, BRASS, 1.2)), [16, 7], 'a soft wall: it hangs from the rod (the anchor) and takes the speed out of the ball')
add('castle', 'castle-banner-red-sway', 'Banner, red, drifting', 44, 70, lambda i: G(banner(CRED, '#ee7a70', star(16, 28, 7, BRASS, 1.2), -7)(i), 'translate(6 0)'), [22, 7], 'second frame; swap slowly, or use it when the ball brushes past')
add('castle', 'castle-banner-blue', 'Banner, blue', 32, 70, banner(CBLUE, CBLUE2, Ln('M10 23L16 30L22 23M10 31L16 38L22 31', 2.6, BRASS)), [16, 7])
add('castle', 'castle-banner-blue-sway', 'Banner, blue, drifting', 44, 70,
    lambda i: G(banner(CBLUE, CBLUE2, Ln('M10 23L16 30L22 23M10 31L16 38L22 31', 2.6, BRASS), 7)(i), 'translate(6 0)'), [22, 7])
for kind in GLASS:
    add('castle', f'castle-glass-{kind}', f'Stained-glass tile, {kind}', 40, 40, glass(kind, False), note='lies flat in the floor; rings a note when the ball crosses')
    add('castle', f'castle-glass-{kind}-lit', f'Stained-glass tile, {kind}, lit', 40, 40, glass(kind, True), note='show for a moment while it rings (a flat colour change, no glow)')
# ---- leaded stained glass: diamond panes in a diagonal lattice (Jaime, 2026-12-23)
PANES = dict(GLASS, cream=('#fff1d0', '#fff8e6', '#fffdf6'))
PAL5, PAL4 = ('ruby', 'amber', 'emerald', 'sapphire', 'cream'), ('ruby', 'amber', 'emerald', 'sapphire')


def lattice(x0, y0, w, h, pw, ph, pal, lit=False, k1=1, k2=2, lead=1.6):
    """Diamond panes (pw x ph) filling the box, in diagonal colour runs, with outline-colour lead lines."""
    o = ''
    for r in range(-1, int(2 * h / ph) + 2):
        for c in range(-1, int(w / pw) + 2):
            a, b = 2 * c + (r % 2), r
            col = PANES[pal[(k1 * ((a + b) // 2) + k2 * ((a - b) // 2)) % len(pal)]][1 if lit else 0]
            cx, cy = x0 + pw * a / 2, y0 + ph * b / 2
            o += P(f'M{f(cx)} {f(cy - ph / 2)}L{f(cx + pw / 2)} {f(cy)}L{f(cx)} {f(cy + ph / 2)}L{f(cx - pw / 2)} {f(cy)}Z', col, lead)
    return o


def clipped(i, shape_d, body):
    return f'<clipPath id="{i}-clip"><path d="{shape_d}"/></clipPath><g clip-path="url(#{i}-clip)">{body}</g>'


def window(lit):
    def fn(i):
        arch = 'M12 146V54A36 36 0 0 1 84 54V146Z'
        o = R(3, 144, 90, 9, 3, STONE3, S) + Ln('M8 148.5H88', 1.2, STONE5)
        o += clipped(i, arch, R(0, 0, 96, 152, 0, PANES['cream'][0], 0) + lattice(48, 26, 60, 130, 18, 26, PAL5, lit))
        o += Ln(arch, 11, OL) + Ln(arch, 7, STONE3) + Ln('M9.6 140V54A38.4 38.4 0 0 1 30 20.5', 1.3, STONE5)
        return o + ''.join(Ln(d, 1.2, STONE4, BUTT) for d in ('M8.5 110h7M8.5 78h7M80.5 110h7M80.5 78h7M45 14.6l1 6.8M17 30l5 4.6M75 34.6l5 -4.6'))
    return fn


def lattice_tile(lit):
    return lambda i: lattice(0, 0, 80, 120, 20, 30, PAL4, lit, 1, 2)


def lattice_panel(lit):
    def fn(i):
        o = R(2, 2, 168, 68, 8, BRASS, S)
        o += clipped(i, 'M10 6H162Q166 6 166 10V62Q166 66 162 66H10Q6 66 6 62V10Q6 6 10 6Z', lattice(6, 6, 160, 60, 20, 30, PAL5, lit))
        return o + R(6, 6, 160, 60, 4, 'none', S)
    return fn


def pane(kind, lit):
    def fn(i):
        a, b, c = PANES[kind]
        if lit:
            a, b = b, c
        o = P('M22 3L41 30L22 57L3 30Z', a, S) + P('M22 13.5L33.5 30L22 46.5L10.5 30Z', b, T)
        return o + (Ln('M22 22V38M16.4 30H27.6', 1.5, '#fffaf2') if lit else Ln('M9.5 24L18 12', 1.3, b))
    return fn


add('castle', 'castle-window', 'Stained-glass window, leaded diamond panes (decor)', 96, 156, window(False), [48, 153],
    'a tall arched window for the castle wall beside or behind the course; ruby, amber, emerald, sapphire and cream panes with lead lines')
add('castle', 'castle-window-lit', 'Stained-glass window, lit', 96, 156, window(True), [48, 153], 'a flat colour change (no glow): show it for the bells on a sink')
add('castle', 'castle-lattice', 'Diamond-lattice glass floor (tile)', 80, 120, lattice_tile(False), [0, 0],
    'tiles both ways without a seam (panes 20 x 30); clip it to any shape for a glass floor the ball rolls over, and give that shape a 2-unit outline')
add('castle', 'castle-lattice-lit', 'Diamond-lattice glass floor (tile), lit', 80, 120, lattice_tile(True), [0, 0], 'the same tile in its lit colours')
add('castle', 'castle-lattice-panel', 'Diamond-lattice floor inlay', 172, 72, lattice_panel(False), note='lies flat in the floor in a gold frame; the ball rolls over it and it rings')
add('castle', 'castle-lattice-panel-lit', 'Diamond-lattice floor inlay, lit', 172, 72, lattice_panel(True), note='show for a moment while the ball is on it')
for kind in PAL5:
    add('castle', f'castle-pane-{kind}', f'Diamond glass pane, {kind}', 44, 60, pane(kind, False), note='one leaded pane (38 x 54) flat in the floor; rings a note when crossed. Panes fit point to point into a lattice (step 19 across, 27 down)')
    add('castle', f'castle-pane-{kind}-lit', f'Diamond glass pane, {kind}, lit', 44, 60, pane(kind, True), note='flat colour change while it rings')
bumper('castle', 'castle-shield-blue', 'Shield bumper, blue with a star', 36, 44, shield(CBLUE, star(18, 19, 7, BRASS, 1.2)), 'bumper: an oval about 28 x 36')
bumper('castle', 'castle-shield-red', 'Shield bumper, red with a chevron', 36, 44, shield(CRED, Ln('M10.5 15L18 23L25.5 15', 3.6, WHITE)), 'bumper: an oval about 28 x 36')
bumper('castle', 'castle-turret', 'Turret bumper', 48, 48, turret, 'bumper radius 20; seen from above')
bumper('castle', 'castle-helmet', 'Helmet bumper', 34, 38, helmet, 'bumper radius 13, centred at (17, 21)')
add('castle', 'castle-armour', 'Suit of armour on a stand (decor)', 52, 92, armour, [26, 90], 'decor only, outside the rails; it holds a little shield and nothing else')
add('castle', 'castle-battlement', 'Battlement with a gate (decor)', 360, 92, battlement, [180, 92], 'the wall line that sits behind the top of the course')
add('castle', 'castle-bell', 'Bell (for the win)', 40, 44, bell, [20, 5], 'swings about the anchor; the castle bells ring on a sink')
add('castle', 'castle-header', 'Header ornament: castle', 44, 44, lambda i: G(golf.EMB['castle'][2], 'translate(22 22) scale(0.86) translate(-36 -34)'), [22, 40])
add('castle', 'castle-wall', 'Castle stone (background)', 360, 780, castle_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== TEA PARTY
CLOTH, TEAL, TEAL2, TEAL3, CHINA, CHINA2, CHINA3 = '#fff8ea', '#8fd0d6', '#c6ebec', '#5fb2bc', '#fff8e8', '#f1e2c4', '#e3d0aa'
APR, APR2, TEA_ = '#f4c6a2', '#e6ad84', '#d98f4a'


def posy(x, y, s=1.0, col='#c5e6e4'):
    return ''.join(C(x + 3.5 * s * math.cos(1.2566 * k - 1.57), y + 3.5 * s * math.sin(1.2566 * k - 1.57), 2.1 * s, col, 0) for k in range(5)) + C(x, y, 1.6 * s, '#f6d68a', 0)


def tea_floor(i):
    o = R(-1, -1, 122, 98, 0, CLOTH, 0) + posy(22, 20) + posy(84, 40) + posy(40, 72) + posy(104, 86)
    return o + ''.join(C(x, y, 1.2, '#f3e3c4', 0) for x, y in ((56, 14), (106, 16), (10, 50), (52, 52), (114, 60), (74, 76), (14, 88), (66, 94)))


def polyline_len(poly):
    acc = [0]
    for (ax, ay), (bx, by) in zip(poly, poly[1:]):
        acc.append(acc[-1] + math.hypot(bx - ax, by - ay))
    return acc


def at(poly, acc, s):
    for k in range(1, len(poly)):
        if acc[k] >= s:
            t = (s - acc[k - 1]) / ((acc[k] - acc[k - 1]) or 1)
            return poly[k - 1][0] + (poly[k][0] - poly[k - 1][0]) * t, poly[k - 1][1] + (poly[k][1] - poly[k - 1][1]) * t
    return poly[-1]


def arc_pts(cx, cy, r, a0, a1, n=16):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]


def rrect_poly(x0, y0, x1, y1, r):
    p = [((x0 + x1) / 2, y0)] + arc_pts(x1 - r, y0 + r, r, -90, 0) + arc_pts(x1 - r, y1 - r, r, 0, 90) + arc_pts(x0 + r, y1 - r, r, 90, 180)
    return p + arc_pts(x0 + r, y0 + r, r, 180, 270) + [((x0 + x1) / 2, y0)]


def scallop_rail(poly, pitch=12, closed=False, first=6, col=TEAL):
    """The Tea party rail: a soft piped ribbon with a scalloped edge on both sides and a cream running stitch."""
    acc = polyline_len(poly)
    L = acc[-1]
    if closed:
        n = round(L / pitch)
        pts = [at(poly, acc, L * k / n) for k in range(n)]
    else:
        n = round((L - 2 * first) / pitch)
        pts = [at(poly, acc, first + (L - 2 * first) * k / n) for k in range(n + 1)]
    d = 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in poly) + ('Z' if closed else '')
    o = Ln(d, 7, OL, BUTT) + ''.join(C(x, y, 7.6, OL, 0) for x, y in pts)
    o += ''.join(C(x, y, 5.6, col, 0) for x, y in pts) + Ln(d, 5, col, BUTT)
    return o + Ln(d, 1.4, CHINA, BUTT + ' stroke-dasharray="3 5"')


def tea_wall(i):
    rnd = random.Random(14)
    o = R(0, 0, 360, 780, 0, APR, 0)
    for r in range(17):
        for c in range(3):
            x, y = 34 + c * 122 + (60 if r % 2 else 0) + rnd.uniform(-10, 10), 176 + r * 34 + rnd.uniform(-6, 6)
            if x < 350 and y < 690:
                o += leafpair(x, y, rnd.uniform(-35, 35), 1.15, APR2, 2)
    for y0, sg in ((150, 1), (706, -1)):
        d = f'M-12 {y0 - sg * 200}V{y0}' + ''.join(f'A12 12 0 0 {0 if sg > 0 else 1} {x + 24} {y0}' for x in range(-12, 372, 24)) + f'V{y0 - sg * 200}Z'
        o += P(d, CLOTH, 0) + ''.join(C(x, y0 - sg * 3, 1.8, APR, 0) for x in range(0, 372, 24))
        o += ''.join(posy(x, y0 - sg * 40, 1.2, '#bfe3e2') for x in (60, 180, 300)) + ''.join(posy(x, y0 - sg * 96, 1.2, '#bfe3e2') for x in (0, 120, 240, 360))
    return o


def saucer(i):
    return (C(50, 50, 46, CHINA, S) + C(50, 50, 38.5, 'none', 5, TEAL) + C(50, 50, 41.8, 'none', 1.2, TEAL3) + C(50, 50, 35.2, 'none', 1.2, TEAL3)
            + C(50, 50, 22, '#f8ecd4', T, CHINA3) + Ln(arc_d(50, 50, 27.5, 195, 250), T, '#ffffff') + Ln(arc_d(50, 50, 17, 20, 80), T, CHINA3))


def lazy_susan(i):
    o = C(60, 60, 56, '#e2ba7c', S) + C(60, 60, 49.5, 'none', T, '#c79258') + Ln(arc_d(60, 60, 53, 200, 240), T, '#f3d6a0')
    o += P(scallop(60, 60, 45, 45, 16, 0.2), CHINA, S)
    for k in range(8):
        col = TEAL if k % 2 == 0 else APR
        o += G(P('M0 -12C7 -20 7 -32 0 -38C-7 -32 -7 -20 0 -12Z', col, T), f'translate(60 60) rotate({45 * k})')
    return o + C(60, 60, 8, BRASS, S) + C(60, 60, 3, BRASS2, 0) + G(star(0, -30, 3.6, CHINA, 0), 'translate(60 60)')


def sugar_cube(x, y, rot=0, s=24):
    o = R(0, 0, s, s, 4.5, '#fffdf6', 0) + P(f'M{s - 3.5} 2.5V{s - 6}Q{s - 3.5} {s - 3.5} {s - 6} {s - 3.5}H2.5Q4 {s} 6 {s}H{s - 5}Q{s} {s} {s} {s - 5}V6Q{s} 3.5 {s - 3.5} 2.5Z', '#ebe1cd', 0)
    o += R(0, 0, s, s, 4.5, 'none', S) + ''.join(C(a, b, 1, '#d9cdb6', 0) for a, b in ((6, 7), (13, 5.5), (9, 13), (16, 11.5), (6.5, 18), (15, 17)))
    return G(o, f'translate({x} {y}) rotate({rot} {s / 2} {s / 2})')


def teapot(i):
    o = rope('M84 37C103 33 103 60 83 59', 5, CHINA) + P('M34 45C24 45 21 33 9 28L5 33C15 38 15 55 35 60Z', CHINA, S)
    o += R(44, 65, 30, 6, 3, CHINA2, S) + E(59, 47, 28.5, 22, CHINA, S) + Ln('M33 42Q59 53 85 42', 3.2, TEAL) + Ln('M31.5 47.5Q59 59 86.5 47.5', 1.2, TEAL3)
    o += posy(59, 37, 1.15, TEAL) + Ln('M38 36Q41 29 47 28', T, '#ffffff')
    return o + P('M41 28Q59 15 77 28Q59 32 41 28Z', TEAL, S) + C(59, 17, 4.6, BRASS, T)


def steam(i):
    return rope('M13 50C4 41 21 36 13 26C7 18 16 13 14 6', 3.6, '#fffaf2') + rope('M29 46C22 39 35 35 29 27C25 21 31 18 30 13', 3.2, '#fffaf2')


def cup_saucer(i):
    o = C(32, 32, 29, CHINA, S) + C(32, 32, 24.5, 'none', 3, TEAL) + C(57, 32, 6.5, 'none', 7.4) + C(57, 32, 6.5, 'none', 3.4, CHINA)
    return o + C(32, 32, 19.5, CHINA, S) + Ln(arc_d(32, 32, 17, 200, 250), T, '#ffffff')


def teacup(i):
    o = C(36, 19, 6, 'none', 7.2) + C(36, 19, 6, 'none', 3.2, CHINA) + C(19, 19, 15, CHINA, S) + C(19, 19, 11, TEA_, T) + Ln(arc_d(19, 19, 8, 200, 250), T, '#efb47a')
    return o + Ln(arc_d(19, 19, 13, 30, 70), 1.2, CHINA3)


def macaron(col, hi, cream='#fff3d6'):
    return lambda i: P(scallop(17, 17, 15, 15, 14, 0.2), cream, S) + C(17, 17, 11.6, col, S) + Ln(arc_d(17, 17, 8.4, 200, 255), T, hi)


def cake_stand(i):
    o = P(scallop(32, 32, 30, 30, 14, 0.2), CHINA, S) + C(32, 32, 23, 'none', 2.4, TEAL)
    o += C(32, 32, 18, '#f6dfae', S) + P(scallop(32, 32, 15, 15, 8, 0.32), '#fffaf2', T)
    o += P('M32 39C25 34 25 27 29 26.5Q31 26.5 32 28.5Q33 26.5 35 26.5C39 27 39 34 32 39Z', CRED, T) + P('M29 26.5L32 29.5L35 26.5Q32 24.5 29 26.5Z', '#6fbf6a', 1.1)
    return o + ''.join(C(x, y, 0.8, '#ffe9a3', 0) for x, y in ((30, 31.5), (34, 31.5), (32, 34.5)))


def spoon(i):
    return rope('M20 9H58', 3.4, '#d6dce4') + E(12, 9, 9.5, 6.5, '#d6dce4', S) + E(11.5, 9, 5.5, 3.4, 'none', 1.2, 0, '#b5bdc8') + C(58, 9, 3.4, '#d6dce4', T)


def doily(i):
    o = P(scallop(32, 32, 30, 30, 16, 0.25), CHINA, S) + C(32, 32, 20.5, 'none', T, CHINA3) + C(32, 32, 9, 'none', T, CHINA3)
    for k in range(16):
        a = 2 * math.pi * (k + 0.5) / 16
        o += C(32 + 25 * math.cos(a), 32 + 25 * math.sin(a), 1.7, CHINA3, 0)
        if k % 2 == 0:
            o += C(32 + 14.7 * math.cos(a), 32 + 14.7 * math.sin(a), 2.2, 'none', 1.2, CHINA3)
    return o


add('tea', 'tea-floor', 'Tablecloth floor (tile)', 120, 96, tea_floor, [0, 0], 'tiles both ways; plain cream cloth with tiny posies')
add('tea', 'tea-rail-straight', 'Scalloped trim rail, straight', 96, 18, lambda i: scallop_rail([(0, 9), (96, 9)]), [0, 9],
    'butt pieces end to end: the scallops carry on across the join (one every 12 units)')
add('tea', 'tea-rail-corner', 'Scalloped trim rail, rounded corner', 44, 44,
    lambda i: scallop_rail([(9, 44), (9, 37)] + arc_pts(37, 37, 28, 180, 270)[1:] + [(44, 9)], 11.5), [0, 0], 'a quarter turn of radius 28 to the centre line')
add('tea', 'tea-rail-end', 'Scalloped trim rail, end cap', 22, 22, lambda i: P(scallop(11, 11, 10, 10, 8, 0.28), TEAL, S) + C(11, 11, 3.2, CHINA, T))
add('tea', 'tea-saucer', 'Saucer bowl', 100, 100, saucer, note='a soft bowl of radius 46 that pulls the ball gently to its middle')
add('tea', 'tea-lazy-susan', 'Lazy Susan', 120, 120, lazy_susan, note='turns about its centre (radius 56) and carries the ball round; the petals and the star show the turning')
bumper('tea', 'tea-sugar-cube', 'Sugar cube block', 30, 30, lambda i: sugar_cube(3, 3), 'block: a box 24 x 24')
bumper('tea', 'tea-sugar-stack', 'Sugar cubes, stacked', 56, 46, lambda i: sugar_cube(3, 17, -6) + sugar_cube(29, 18, 5) + sugar_cube(16, 4, 3), 'block: a box about 50 x 38')
add('tea', 'tea-cup-saucer', 'Teacup and saucer (under the hole)', 68, 64, cup_saucer, [32, 32], 'the kit cup sits in the middle of it, so the ball drops into the teacup')
add('tea', 'tea-teapot', 'Teapot (beside the hole)', 104, 74, teapot, [7, 30], 'the spout tip is the anchor; point it at the cup. Flip it for the other side')
add('tea', 'tea-steam', 'Steam puff (for the win)', 42, 56, steam, [20, 52], 'rises from the spout on a sink: drift it up 20 units and fade')
bumper('tea', 'tea-teacup', 'Teacup bumper, full of tea', 46, 38, teacup, 'bumper radius 15, centred at (19, 19)')
bumper('tea', 'tea-macaron-mint', 'Macaron bumper, mint', 34, 34, macaron('#a5dcc0', '#d2f0de'), 'bumper radius 14')
bumper('tea', 'tea-macaron-lemon', 'Macaron bumper, lemon', 34, 34, macaron('#f7d56a', '#fff0b0'), 'bumper radius 14')
bumper('tea', 'tea-macaron-berry', 'Macaron bumper, raspberry', 34, 34, macaron('#e8798c', '#f6aab6'), 'bumper radius 14')
bumper('tea', 'tea-cake-stand', 'Cake stand bumper', 64, 64, cake_stand, 'bumper radius 28; seen from above')
add('tea', 'tea-spoon', 'Teaspoon (decor)', 64, 18, spoon)
add('tea', 'tea-doily', 'Doily (decor)', 64, 64, doily, note='lies flat under a bumper or a saucer')
add('tea', 'tea-header', 'Header ornament: teacup', 44, 44, lambda i: G(golf.EMB['tea'][2], 'translate(22 21) scale(0.86) translate(-37 -38)'), [22, 40])
add('tea', 'tea-wall', 'Table runner with a scalloped edge (background)', 360, 780, tea_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== the caddies (closet kit drawings, posed as in batch 2)
K = 'stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round"'


def pal(who, pid, *a, **k):
    return re.sub(r'\bvnk\d+', pid + '_nk', friend(who, pid, *a, **k))


def fur(who):
    return re.search(r'<g fill="(#[0-9a-f]{6})">', open(os.path.join(HERE, f'_{who}.svg'), encoding='utf-8').read()).group(1)


def p_ring(x, y, side):
    cy = y - 30
    o = (f'<circle cx="{x}" cy="{cy}" r="21" fill="none" stroke="#7a4e32" stroke-width="21.2"/><circle cx="{x}" cy="{cy}" r="21" fill="none" stroke="#fff8e8" stroke-width="14"/>')
    for a in (0, 90, 180, 270):
        o += f'<path d="{arc_d(x, cy, 21, a + 24, a + 66)}" fill="none" stroke="#e8554a" stroke-width="14" stroke-linecap="butt"/>'
    return o + f'<path d="{arc_d(x, cy, 25, 200, 240)}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>'


def p_banner(x, y, side):
    s = side
    o = f'<path d="M{x} {y + 8}V{y - 78}" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linecap="round"/>'
    o += f'<path d="M{x} {y + 8}V{y - 78}" fill="none" stroke="#b9814f" stroke-width="4.6" stroke-linecap="round"/>'
    o += f'<path d="M{x + 3 * s} {y - 74}H{x + 45 * s}V{y - 22}L{x + 24 * s} {y - 34}L{x + 3 * s} {y - 22}Z" fill="#d9483f" {K}/>'
    o += f'<path d="M{x + 9 * s} {y - 67}H{x + 39 * s}" fill="none" stroke="#f5c84c" stroke-width="3" stroke-linecap="round"/>'
    pts = []
    for k in range(10):
        a = math.radians(-90 + 36 * k)
        rr = 9.5 if k % 2 == 0 else 4.4
        pts.append(f'{f(x + 24 * s + rr * math.cos(a))} {f(y - 50 + rr * math.sin(a))}')
    o += f'<path d="M{"L".join(pts)}Z" fill="#f5c84c" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/>'
    return o + f'<circle cx="{x}" cy="{y - 80}" r="5.5" fill="#f5c84c" stroke="#7a4e32" stroke-width="3"/>'


def p_teacup(x, y, side):
    s = side
    o = f'<path d="M{x + 14 * s} {y - 38}c{16 * s} -3 {16 * s} 17 {-2 * s} 17" fill="none" stroke="#7a4e32" stroke-width="10.5" stroke-linecap="round"/>'
    o += f'<path d="M{x + 14 * s} {y - 38}c{16 * s} -3 {16 * s} 17 {-2 * s} 17" fill="none" stroke="#fff8e8" stroke-width="4" stroke-linecap="round"/>'
    o += f'<ellipse cx="{x}" cy="{y - 8}" rx="27" ry="6.5" fill="#fff8e8" {K}/>'
    o += f'<path d="M{x - 19} {y - 46}H{x + 19}C{x + 19} {y - 24} {x + 11} {y - 13} {x} {y - 13}C{x - 11} {y - 13} {x - 19} {y - 24} {x - 19} {y - 46}Z" fill="#fff8e8" {K}/>'
    o += f'<path d="M{x - 17} {y - 32}Q{x} {y - 25} {x + 17} {y - 32}" fill="none" stroke="#8fd0d6" stroke-width="4.5" stroke-linecap="round"/>'
    o += f'<ellipse cx="{x}" cy="{y - 46}" rx="19" ry="4.6" fill="#d98f4a" {K}/>'
    for dx, top in ((-6, 86), (7, 80)):
        d = f'M{x + dx} {y - 56}c-7 -7 7 -12 0 -{top - 56 - 6}'
        o += f'<path d="{d}" fill="none" stroke="#7a4e32" stroke-width="7.6" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fffaf2" stroke-width="3.2" stroke-linecap="round"/>'
    return o


def flag_col(svg, col):
    return svg.replace('fill="#ee5a4c"', f'fill="{col}"')


def caddie(world, who, side, prop):
    """side -1: flag in the paw on the left of the picture, prop on the right; +1 the other way."""
    col, furc, nm = WORLDS[world]['flagCloth'], fur(who), who.capitalize()
    fx, px = (34, 185) if side < 0 else (166, 15)
    cast_note = ' The body is house size: feet at the anchor.'

    def a(iid, name, fn, note):
        ITEMS.append(dict(group=world, id=iid, name=name, w=CAST_VB[2], h=CAST_VB[3], vb=CAST_VB, anchor=[100, 236], note=note + cast_note, fn=fn))

    a(f'{who}-flag', f'{nm}, caddie: holding the flag', lambda i: flag_col(golf.hand_flag(fx, -34, 234, side), col) + pal(who, i)
      + golf.paw(fx + (2 if side < 0 else -2), 202, furc, 11, 9), 'Stands by the cup with the flag out of the way.')

    def cheer(i):
        hx = 14 if side < 0 else 186
        fl = G(flag_col(golf.hand_flag(0, -98, 6, side), col), f'translate({hx} 162) rotate({6 * side})')
        pr = prop(px + (5 if px > 100 else -5), 158, -side) + golf.paw(px, 161, furc, 10, 9)
        return fl + pal(who, i, True, True) + pr + golf.cheer_marks(214, 20) + golf.cheer_marks(-14, 20, -1)
    a(f'{who}-cheer', f'{nm}, caddie: cheer with the {WORLDS[world]["prop"]}', cheer, 'Both arms up: the flag in one paw, the cheer prop in the other.')

    def roll(i):
        return (G(pal(who, i, reach=True), 'rotate(-6 100 236)') + '<path d="M-6 218h10M-4 229h9M-8 240h10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>'
                + golf.big_ball(-26, 228, 12))
    a(f'{who}-roll', f'{nm}, caddie: rolling the ball back', roll, 'Leaning forward, the ball rolling away to the player.')

    box = (-10.4, -10.4, 220.8)

    def face(i):
        c, r = box[2] / 2, box[2] / 2 - 6.4
        return (f'<clipPath id="{i}-clip"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath><circle cx="{c}" cy="{c}" r="{r}" fill="#fff1d6"/>'
                f'<g clip-path="url(#{i}-clip)">{G(pal(who, i), f"translate({-box[0]} {-box[1]})")}</g>'
                f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#7a4e32" stroke-width="8"/>')
    ITEMS.append(dict(group=world, id=f'{who}-face', name=f'{nm}: face circle', w=box[2], h=box[2], anchor=[box[2] / 2, box[2] / 2],
                      note='for the tip bubble; framed like COZY_VISIT.portrait', fn=face))


caddie('harbour', 'pip', -1, p_ring)
caddie('castle', 'lion', -1, p_banner)
caddie('tea', 'jingles', -1, p_teacup)

for it in ITEMS:
    assert it['id'] not in BY, ('id already used', it['id'])
    BY[it['id']] = it


# ================================================================== one phone-size hole per world
def g(iid, x, y, rot=0, s=1, col=None, flip=False):
    it = BY[iid]
    body = it['fn'](iid + '-m' + str(abs(hash((x, y))) % 9973))
    if col:
        body = flag_col(body, col)
    return G(body, f'translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s}) translate({-it["anchor"][0]} {-it["anchor"][1]})')


def tiles(iid, cid, d):
    fl = ''.join(G(BY[iid]['fn']('t'), f'translate({x} {y})') for x in (0, 120, 240) for y in range(96, 768, 96))
    return f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})">{fl}</g>'


def scene_harbour():
    lo = 'M70 506V690Q70 710 90 710H270Q290 710 290 690V506Z'
    up = 'M70 372V200Q70 180 90 180H270Q290 180 290 200V372Z'
    o = BY['harbour-wall']['fn']('w') + ''.join(g('harbour-lane', x, 439) for x in range(0, 360, 48))
    o += g('harbour-lighthouse-top', 326, 300) + g('harbour-beam', 326, 300, 118, 0.86) + g('harbour-lighthouse-top', 326, 300)
    o += tiles('harbour-floor', 'sc-harb-a', lo) + tiles('harbour-floor', 'sc-harb-b', up) + Ln('M70 506H290M70 372H290', S)
    o += rope('M70 506V690Q70 710 90 710H270Q290 710 290 690V506', 10, RP) + rope('M70 372V200Q70 180 90 180H270Q290 180 290 200V372', 10, RP)
    o += ''.join(C(x, y, 5, POST, S) + C(x, y, 1.8, POST2, 0) for x in (70, 290) for y in (372, 506, 250, 600, 690, 200))
    o += g('harbour-dock-bridge', 112, 439, 90, 1.12) + g('harbour-boat-red', 222, 441, -4) + g('harbour-boat-blue', 20, 436, 3)
    o += g('harbour-buoy-yellow', 318, 452) + g('harbour-buoy-red', 36, 560, 0, 0.9)
    o += g('cup', 226, 228) + g('flag', 226, 228, col=WORLDS['harbour']['flagCloth'])
    o += g('harbour-lifering', 122, 262) + g('harbour-buoy-red', 232, 316) + g('harbour-crate', 250, 566, 8) + g('harbour-bollard', 108, 560)
    o += g('harbour-rope-coil', 264, 208, 0, 0.7) + g('harbour-wave', 180, 610, -90, 1.1) + g('harbour-gull', 70, 372) + g('harbour-anchor', 322, 610, 14, 0.8)
    return o + g('tee-mat', 196, 672) + g('aim-dots', 196, 656, 9) + g('ball', 196, 672)


def scene_castle():
    d = 'M80 200Q80 180 100 180H260Q280 180 280 200V690Q280 710 260 710H100Q80 710 80 690Z'
    o = BY['castle-wall']['fn']('w') + g('castle-battlement', 180, 196) + tiles('castle-floor', 'sc-castle', d)
    o += '<g clip-path="url(#sc-castle)">' + ''.join(g('castle-moat', x, 442) for x in range(64, 300, 48)) + '</g>'
    o += g('castle-lattice-panel', 180, 350) + g('castle-pane-amber-lit', 158, 550, 0, 0.8) + g('castle-pane-sapphire', 197, 566, 0, 0.8)
    o += rope(d, 10, STONE3) + ''.join(C(x, y, 2.6, BRASS, T) for x in (80, 280) for y in (250, 330, 410, 474, 560, 640))
    o += g('castle-drawbridge-down', 180, 488, 0, 0.94) + g('castle-armour', 40, 372, 0, 0.92) + g('castle-armour', 320, 372, 0, 0.92, flip=True) + g('castle-window', 40, 640, 0, 0.62) + g('castle-window', 320, 640, 0, 0.62)
    o += g('cup', 132, 236) + g('flag', 132, 236, col=WORLDS['castle']['flagCloth'])
    o += g('castle-shield-blue', 232, 262, 10) + g('castle-turret', 124, 618) + g('castle-shield-red', 238, 606, -12) + g('castle-helmet', 116, 292)
    o += g('castle-banner-red', 238, 510, 0, 0.9) + g('castle-banner-blue-sway', 118, 500, 0, 0.9)
    return o + g('tee-mat', 180, 672) + g('aim-dots', 180, 656, -4) + g('ball', 180, 672)


def scene_tea():
    d = 'M60 204Q60 180 84 180H276Q300 180 300 204V686Q300 710 276 710H84Q60 710 60 686Z'
    o = BY['tea-wall']['fn']('w') + tiles('tea-floor', 'sc-tea', d) + g('tea-doily', 112, 606, 0, 1.25)
    o += g('tea-saucer', 124, 372) + g('tea-lazy-susan', 220, 498, 20, 0.92)
    o += scallop_rail(rrect_poly(60, 180, 300, 710, 24), 12, True)
    o += g('tea-cup-saucer', 236, 236) + g('cup', 236, 236) + g('flag', 236, 236, col=WORLDS['tea']['flagCloth'])
    o += g('tea-teapot', 212, 232, 6, 1, flip=True) + g('tea-steam', 200, 232, 0, 0.6)
    o += g('tea-sugar-stack', 248, 338, 8) + g('tea-sugar-cube', 96, 478, -10) + g('tea-macaron-mint', 112, 606) + g('tea-macaron-berry', 262, 590)
    o += g('tea-macaron-lemon', 208, 398) + g('tea-teacup', 104, 536, -20) + g('tea-spoon', 180, 318, -24, 0.9) + g('tea-cake-stand', 258, 648, 0, 0.8)
    return o + g('tee-mat', 180, 672) + g('aim-dots', 180, 656, 6) + g('ball', 180, 672)


SCENES = {'harbour': scene_harbour, 'castle': scene_castle, 'tea': scene_tea}
CSS = '''@font-face{font-family:Fredoka;src:url(fredoka-latin-1.woff2) format("woff2");font-weight:300 700}
*{box-sizing:border-box}html,body{margin:0}
body{width:390px;font-family:Fredoka,"Segoe UI",sans-serif;color:#5a4636;padding:14px 12px 18px;background:#f3e6d0}
.plate{background:#fffaf3;border:3px solid #7a4e32;border-radius:18px;box-shadow:0 4px 0 rgba(122,78,50,.25);text-align:center;padding:7px 10px 8px;margin:0 auto 12px;width:300px}
.plate h1{font-size:24px;font-weight:600;margin:0;color:#7a4e32;line-height:1.15}.plate p{margin:1px 0 0;font-size:12.5px;color:#8a6a55}
h2{font-size:15px;font-weight:600;color:#7a4e32;margin:14px 2px 6px}.note{font-size:11.5px;color:#8a6a55;margin:-3px 2px 7px}
.grid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end}
.card{background:#fffaf3;border:2px solid #7a4e32;border-radius:12px;padding:8px 8px 6px;display:flex;flex-direction:column;align-items:center;max-width:366px}
.card b{font-weight:500;font-size:11px;line-height:1.15;margin-top:5px;text-align:center;max-width:150px}
.card img{display:block}'''


def write(path, text):
    open(path, 'w', encoding='utf-8', newline='\n').write(text)


def main():
    man, ids = [], set()
    for it in ITEMS:
        os.makedirs(os.path.join(ART, it['group']), exist_ok=True)
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        inner = it['fn'](it['id'])
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]}" height="{vb[3]}">'
               f'<g stroke-linejoin="round" stroke-linecap="round">{inner}</g></svg>')
        assert 'Gradient' not in svg and '<text' not in svg and 'filter' not in svg and 'NaN' not in svg, it['id']
        for m in re.findall(r'\bid="([^"]+)"', svg):
            assert m not in ids and m.startswith(it['id']), ('bad or duplicate id', m, it['id'])
            ids.add(m)
        write(os.path.join(ART, it['group'], it['id'] + '.svg'), svg)
        man.append(dict(id=it['id'], group=it['group'], name=it['name'], svg=f'{it["group"]}/{it["id"]}.svg', viewBox=list(vb), anchor=it['anchor'], note=it['note']))
    for w, fn in SCENES.items():
        write(os.path.join(ART, f'mock-{w}-hole.svg'),
              f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 110 360 640" width="360" height="640"><g stroke-linejoin="round" stroke-linecap="round">{fn()}</g></svg>')

    # ---- manifest: read it again right now, swap in our three groups, leave the rest alone
    mp = os.path.join(ART, 'manifest.json')
    m = json.load(open(mp, encoding='utf-8'))
    mine = {e['id'] for e in man}
    clash = [e['id'] for e in m['items'] if e['group'] not in GROUPS and e['id'] in mine]
    assert not clash, ('ids used by another artist', clash)
    m['items'] = [e for e in m['items'] if e['group'] not in GROUPS] + man
    m.setdefault('worlds', {}).update(WORLDS)
    if 'Batch 3' not in m['about']:
        m['about'] += ' Batch 3 adds the groups harbour, castle and tea (each with its caddie), made by _src/batch3.py.'
    tmp = mp + '.b3tmp'
    json.dump(m, open(tmp, 'w', encoding='utf-8', newline='\n'), indent=1)
    os.replace(tmp, mp)

    v = int(time.time())

    def pg(title, body):
        return f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>{CSS}</style>' + body.replace('.svg"', f'.svg?v={v}"')

    def show(iid, k, bg=''):
        it = BY[iid]
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        return (f'<div class="card" style="{bg}"><img src="../{it["group"]}/{iid}.svg" style="width:{f(vb[2] * k)}px;height:{f(vb[3] * k)}px">'
                f'<b>{it["name"]}</b></div>')

    pic = '<img src="../mock-{}-hole.svg" style="width:330px;display:block;margin:0 auto;border:3px solid #7a4e32;border-radius:22px">'
    body = '<div class="plate"><h1>Teeny Golf: three more worlds</h1><p>a first look at one hole in each</p></div>'
    for w in SCENES:
        body += f'<h2>{WORLDS[w]["name"]}</h2>' + pic.format(w)
    write(os.path.join(HERE, 'sheet-batch3.html'), pg('Batch 3', body))

    bgs = {'harbour': DOCK, 'castle': STONE, 'tea': CLOTH}
    for w in SCENES:
        who = WORLDS[w]['caddie']
        body = f'<div class="plate"><h1>Teeny Golf: {WORLDS[w]["name"]}</h1><p>the world set and {who.capitalize()} the caddie</p></div>'
        body += '<h2>All together</h2><div class="note">The pieces below as one hole (to check the look, not a real hole).</div>' + pic.format(w)
        body += '<h2>Pieces</h2><div class="note">Twice game size, on the world\'s floor.</div><div class="grid">'
        for it in ITEMS:
            if it['group'] != w or 'vb' in it or it['id'].endswith('-face'):
                continue
            k = 0.4 if it['id'].endswith('-wall') else 1 if it['w'] > 180 else 1.5 if it['w'] > 110 else 2
            plain = it['id'].endswith(('-wall', '-header', '-battlement', '-armour', '-window', '-window-lit'))
            sea = it['id'] in ('harbour-lane', 'harbour-boat-red', 'harbour-boat-blue', 'harbour-splash', 'harbour-beam', 'harbour-lighthouse-top', 'harbour-gull-fly',
                               'harbour-lighthouse', 'harbour-buoy-red', 'harbour-buoy-red-squash', 'harbour-buoy-yellow', 'harbour-buoy-yellow-squash', 'harbour-dock-bridge')
            body += show(it['id'], k, '' if plain else f'background:{SEA if sea else bgs[w]}')
        body += f'</div><h2>{who.capitalize()}, the caddie</h2><div class="grid">'
        body += ''.join(show(f'{who}-{p}', 0.58) for p in ('flag', 'cheer', 'roll')) + show(f'{who}-face', 0.5) + '</div>'
        body += f'<h2>Sign</h2><div class="grid"><div class="card"><img src="../ui/sign-{w}.svg" style="width:108px"><b>World sign (batch 1, in ui/)</b></div></div>'
        write(os.path.join(HERE, f'sheet-{w}.html'), pg(w, body))
    print(len(ITEMS), 'batch 3 items;', len(m['items']), 'in the manifest')


if __name__ == '__main__':
    main()
