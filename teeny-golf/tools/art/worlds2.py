# Teeny Golf art, batch 2: Train station, Chocolate box and Treetop. Run: python worlds2.py
# It imports golf.py (batch 1), adds the new pieces to the same list, and rebuilds everything: every SVG, manifest.json and the sheets.
import json, math, os, random, re, time
import golf
from golf import *

HERE, ART = golf.HERE, golf.ART
ITEMS, ITEMS_BY = golf.ITEMS, golf.ITEMS_BY
WORLDS = {
    'clock': dict(name='Cuckoo Workshop', caddie='mabel', flagCloth='#ee5a4c', floor='floor-planks', wall='wall'),
    'train': dict(name='Train station', caddie='baba', flagCloth='#4f8fd9', floor='train-floor', wall='train-wall', prop='signal lamp'),
    'chocolate': dict(name='Chocolate box', caddie='skunky', flagCloth='#e0607e', floor='chocolate-floor', wall='chocolate-wall', prop='caramel spoon'),
    'treetop': dict(name='Treetop', caddie='hazel', flagCloth='#f7c948', floor='treetop-floor', wall='treetop-wall', prop='acorn'),
}


def add(group, iid, name, w, h, fn, anchor=None, note=''):
    ITEMS.append(dict(group=group, id=iid, name=name, w=w, h=h, anchor=anchor or [w / 2, h / 2], note=note, fn=fn))


def bumper(group, iid, name, w, h, fn, note=''):
    """A bumper and its one-frame squash (1.14 x 0.88 about the middle)."""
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


BUTT = 'stroke-linecap="butt"'

# ================================================================== TRAIN STATION
BRICK, BRICK2, STEEL, IRON, GRASS, GRASS2 = '#d97a5e', '#eb9c82', '#b8c0cc', '#5a4a52', '#a8cf86', '#8dbb6b'
BLUE, BLUE2, TRED, TRED2 = '#4f8fd9', '#86b4ec', '#e8554a', '#f27f70'


def train_floor(i):
    o = R(-1, -1, 122, 98, 0, '#f1e5d0', 0) + ''.join(Ln(f'M0 {y}H120', 1.5, '#dfcfb4', BUTT) for y in (0, 48, 96))
    return o + Ln('M30 0V48M90 0V48M0 48V96M60 48V96M120 48V96', 1.5, '#dfcfb4', BUTT) + Ln('M12 14h10M70 30h12M24 70h10M82 62h12', 1.2, '#e6d8be')


def train_wall(i):
    rnd = random.Random(4)
    o = R(0, 0, 360, 780, 0, GRASS, 0)
    for k in range(46):
        x, y = rnd.uniform(10, 350), rnd.uniform(10, 770)
        o += Ln(f'M{f(x)} {f(y)}l-3 -6M{f(x)} {f(y)}v-7.5M{f(x)} {f(y)}l3 -6', 1.8, GRASS2)
    for k in range(9):
        x, y = rnd.uniform(16, 344), rnd.uniform(160, 760)
        o += C(x, y, 3.2, '#fff8e8', 0) + C(x, y, 1.3, '#f5c84c', 0)
    return o


def track(i):
    o = R(6, 3, 9, 38, 2, '#b9814f', S) + R(30, 3, 9, 38, 2, '#b9814f', S)
    for y in (13, 31):
        o += Ln(f'M0 {y}H48', 7, OL, BUTT) + Ln(f'M0 {y}H48', 3, STEEL, BUTT)
    return o


def engine(i):
    o = R(1, 17, 7, 6, 2, IRON, T) + R(71, 7, 5, 7, 1.5, IRON, T) + R(71, 26, 5, 7, 1.5, IRON, T)
    o += R(6, 6, 66, 28, 8, TRED, S) + R(32, 11, 36, 18, 9, TRED2, 0)
    o += C(59, 20, 6.5, IRON, S) + C(59, 20, 2.8, '#3f2a1e', 0) + C(43, 20, 4.5, BRASS, T)
    return o + R(8, 8, 22, 24, 5, BLUE, S) + Ln('M12 12.5H26', T, BLUE2)


def carriage(col, hi, cargo=False):
    def fn(i):
        o = R(0, 17, 6, 6, 2, IRON, T) + R(58, 17, 6, 6, 2, IRON, T) + R(5, 6, 54, 28, 7, col, S)
        if cargo:
            o += R(11, 11, 42, 18, 4, '#fff1d6', T) + ''.join(C(x, 20, 6, '#b9814f', T) + C(x, 20, 2.4, 'none', 1.2, '#8a5a3c') for x in (20, 32, 44))
        else:
            o += R(11, 11, 42, 18, 6, hi, 0) + ''.join(C(x, 20, 2.2, col, 0) for x in (20, 32, 44))
        return o
    return fn


def signal(red, green):
    return lambda i: (rope('M15 50V32', 3, STEEL) + R(8, 49, 14, 8, 3, IRON, S) + R(5, 3, 20, 31, 8, IRON, S)
                      + C(15, 12.5, 5.5, red, T) + C(15, 25, 5.5, green, T))


def turntable(i):
    o = C(50, 50, 46, '#d9ad6e', S) + C(50, 50, 39, 'none', T, '#c79258')
    o += ''.join(R(x, 34, 8, 32, 2, '#b9814f', T) for x in (14, 30, 62, 78))
    for y in (42, 58):
        o += Ln(f'M9 {y}H91', 6.5, OL, BUTT) + Ln(f'M9 {y}H91', 2.8, STEEL, BUTT)
    return o + C(50, 50, 6, BRASS, S) + C(50, 50, 2.2, BRASS2, 0) + P('M84 50L76 45V55Z', CREAM, T)


def tunnel(i):
    o = P('M3 50C3 18 20 3 36 3C52 3 69 18 69 50Z', GRASS2, S) + Ln('M14 24l-2 -5M14 24v-6M56 22l2 -5M56 22v-6M36 10v-5', 1.6, '#74a556')
    o += P('M13 50C13 26 24 15 36 15C48 15 59 26 59 50Z', BRICK, S)
    for a in (25, 58, 90, 122, 155):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        o += Ln(f'M{f(36 + 15.5 * ca)} {f(50 - 26.5 * sa)}L{f(36 + 22 * ca)} {f(50 - 34 * sa)}', T, '#b85e46')
    return o + P('M21 50C21 32 28 24 36 24C44 24 51 32 51 50Z', '#4a3226', S) + Ln('M3 50H69', S)


def platform(i):
    return (R(2, 2, 128, 36, 6, '#f6ecd9', S) + ''.join(C(x, 31, 2, '#f5c84c', 0) for x in range(12, 124, 9))
            + R(48, 8, 36, 11, 3, '#b9814f', T) + Ln('M52 13.5H80', 1.2, '#8a5a3c'))


def suitcase(i):
    return (Ln('M15 6q5 -6 10 0', 2.6) + R(3, 6, 34, 23, 5, '#c98a5a', S) + R(9.5, 7, 4.5, 21, 0, '#8a5a3c', 0) + R(26, 7, 4.5, 21, 0, '#8a5a3c', 0)
            + R(3, 6, 34, 23, 5, 'none', S) + R(15.5, 13, 9, 8, 2, CREAM, T))


def barrel(i):
    return (C(17, 17, 14, '#d9a871', S) + C(17, 17, 9.5, 'none', T, '#b9814f') + Ln('M17 7.5V26.5M8.8 12.2L25.2 21.8M8.8 21.8L25.2 12.2', 1.2, '#c79258')
            + C(17, 17, 2.6, '#b9814f', 0))


add('train', 'train-floor', 'Platform paving floor (tile)', 120, 96, train_floor, [0, 0], 'tiles both ways')
rails('train', BRICK, BRICK2, '#fff1d6', Ln('M30 9v7M48 2v7M66 9v7M2 9H94', 1.2, '#b85e46', BUTT), 'Brick rail')
add('train', 'train-track', 'Track (tile)', 48, 44, track, [0, 22], 'tiles along its length; the train runs on it')
add('train', 'train-engine', 'Toy engine', 80, 40, engine, note='top-down, faces right; a rolling ball that it meets gets a ride')
add('train', 'train-carriage-blue', 'Carriage, blue', 64, 40, carriage(BLUE, BLUE2), note='couple 2 units behind the engine')
add('train', 'train-carriage-yellow', 'Carriage, yellow with logs', 64, 40, carriage('#f5c84c', '#ffe08a', True))
add('train', 'train-signal-stop', 'Signal, stop', 30, 60, signal('#ee5a4c', '#4f5a4c'), [15, 56], 'the train is waiting')
add('train', 'train-signal-go', 'Signal, go', 30, 60, signal('#7a4f4c', '#7cc46a'), [15, 56], 'the train is about to cross')
add('train', 'train-turntable', 'Turntable', 100, 100, turntable, note='turns about its centre; the arrow shows the way out')
add('train', 'train-tunnel', 'Tunnel mouth', 72, 52, tunnel, [36, 50], 'the opening faces down; turn it for the other end')
add('train', 'train-platform', 'Platform with a bench (decor)', 132, 40, platform)
bumper('train', 'train-suitcase', 'Suitcase bumper', 40, 32, suitcase, 'bumper: a box about 34 x 23')
bumper('train', 'train-barrel', 'Barrel bumper', 34, 34, barrel, 'bumper radius 14')
add('train', 'train-header', 'Header ornament: tiny engine', 44, 44, lambda i: G(golf.EMB['train'][2], 'translate(-14 -11)'), [22, 40])
add('train', 'train-wall', 'Meadow (background)', 360, 780, train_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== CHOCOLATE BOX
GOLD, GOLD2, GOLD3, COCOA, BERRY, BERRY2, RIB, RIB2, RIB3 = '#f2c25a', '#ffe29a', '#dba330', '#8e5a3c', '#a04a55', '#8a3d48', '#d9485a', '#ee7b84', '#b93a4b'


def choc_floor(i):
    o = R(-1, -1, 122, 98, 0, '#fbeed6', 0)
    for r in range(4):
        for k in range(4):
            x, y = 15 + 30 * k + (15 if r % 2 else 0), 12 + 24 * r
            o += P(f'M{x % 120} {y - 3.5}l3.5 3.5l-3.5 3.5l-3.5 -3.5Z', '#f3e0bc', 0)
    return o


def choc_wall(i):
    rnd = random.Random(8)
    o = R(0, 0, 360, 780, 0, BERRY, 0) + R(0, 150, 360, 5, 0, BERRY2, 0) + R(0, 700, 360, 5, 0, BERRY2, 0)
    for k in range(34):
        x, y = rnd.uniform(14, 346), rnd.uniform(14, 766)
        o += (Ln(f'M{f(x - 5)} {f(y)}q5 -7 10 0q-5 7 -10 0', 1.8, BERRY2) if k % 2 else C(x, y, 2.4, '#b4606a', 0))
    return o


def paper_cup(i):
    o = P(scallop(30, 30, 28, 28, 16, 0.25), '#fff6e6', S)
    for k in range(16):
        a = 2 * math.pi * (k + 0.5) / 16
        o += Ln(f'M{f(30 + 17 * math.cos(a))} {f(30 + 17 * math.sin(a))}L{f(30 + 24 * math.cos(a))} {f(30 + 24 * math.sin(a))}', 1.3, '#e8d3ad')
    return o + C(30, 30, 16.5, '#f6e6c8', T, '#e8d3ad')


def truffle(kind):
    def fn(i):
        col = {'dark': '#6b4230', 'milk': '#b9744c', 'white': '#f8e8cc'}[kind]
        sh = {'dark': '#55331f', 'milk': '#9c5c3a', 'white': '#ead3ad'}[kind]
        o = C(17, 17, 14, col, 0) + P('M4.4 21A14 14 0 0 0 29.6 21A17 17 0 0 1 4.4 21Z', sh, 0) + C(17, 17, 14, 'none', S)
        if kind == 'dark':
            o += Ln('M8 11l8 3l-7 3l10 2.5l-8 3l9 2', 2, '#fff1d6')
        elif kind == 'milk':
            o += C(17, 15, 5.5, '#ecc88e', T) + Ln('M14.5 14A3 3 0 0 1 17 12.5', 1.2, '#fff1d6') + C(9, 20, 1.2, '#ecc88e', 0) + C(25, 21, 1.2, '#ecc88e', 0)
        else:
            o += Ln(spiral(17, 16.5, 1.5, 8.5, 1.7), 2.2, '#d9567a')
        return o
    return fn


def caramel(w, h, seed):
    def fn(i):
        o = P(wob(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 9, 0.2, seed), '#e6a441', S)
        o += Ln(f'M{f(w * .28)} {f(h * .5)}q{f(w * .1)} {f(-h * .2)} {f(w * .22)} 0t{f(w * .22)} 0', 2, '#c98228')
        return o + Ln(f'M{f(w * .22)} {f(h * .32)}q{f(w * .06)} {f(-h * .1)} {f(w * .14)} {f(-h * .1)}', 2, '#f6cd7c')
    return fn


def ribbon(i):
    o = R(-2, 3, 100, 22, 0, RIB, 0) + Ln('M0 7.5H96M0 20.5H96', 1.5, RIB2, BUTT) + Ln('M0 3H96M0 25H96', S, OL, BUTT)
    return o + ''.join(Ln(f'M{x} 10l5 4l-5 4', 2.2, RIB3) for x in (14, 46, 78))


def bow(i, col=RIB, dk=RIB3, hi=RIB2):
    o = P('M28 24L16 42L25 38L30 43L34 27Z', col, S) + P('M36 24L48 42L39 38L34 43L30 27Z', col, S)
    o += P('M32 22C22 6 8 5 6 14C4 23 8 35 15 34C21 33 28 28 32 22Z', col, S) + P('M32 22C42 6 56 5 58 14C60 23 56 35 49 34C43 33 36 28 32 22Z', col, S)
    o += Ln('M12 14q6 -3 11 3M52 14q-6 -3 -11 3', T, hi)
    return o + R(26, 15, 12, 13, 4.5, dk, S)


def lid(i):
    o = R(3, 3, 214, 154, 14, '#b5483f', S) + R(13, 13, 194, 134, 9, 'none', 2.5, 0, GOLD)
    o += ''.join(C(x, y, 2.6, GOLD, 0) for x, y in ((24, 24), (196, 24), (24, 136), (196, 136)))
    o += P(scallop(110, 80, 34, 34, 12, 0.2), GOLD, S) + C(110, 80, 22, 'none', T, GOLD3)
    return o + G(bow(i, '#b5483f', '#93423e', '#d0655c'), 'translate(110 80) scale(0.52) translate(-32 -24)')


def sprinkles(i):
    rnd = random.Random(2)
    cols = ['#e0607e', '#f5c84c', '#8e5a3c', '#fff1d6', '#7cc46a']
    return ''.join(RC(rnd.uniform(8, 56), rnd.uniform(8, 56), 9, 3.4, 1.7, cols[k % 5], 1.1, rnd.uniform(0, 180)) for k in range(14))


add('chocolate', 'chocolate-floor', 'Paper liner floor (tile)', 120, 96, choc_floor, [0, 0], 'tiles both ways')
rails('chocolate', GOLD, GOLD2, COCOA, ''.join(C(x, 10, 1.5, GOLD3, 0) for x in (36, 48, 60)), 'Gold divider')
add('chocolate', 'chocolate-paper-cup', 'Paper cup (under the hole)', 60, 60, paper_cup, note='the kit cup sits in the middle of it')
bumper('chocolate', 'chocolate-truffle-dark', 'Truffle, dark with drizzle', 34, 34, truffle('dark'), 'bumper radius 14')
bumper('chocolate', 'chocolate-truffle-milk', 'Truffle, milk with a hazelnut', 34, 34, truffle('milk'), 'bumper radius 14')
bumper('chocolate', 'chocolate-truffle-white', 'Truffle, white with a swirl', 34, 34, truffle('white'), 'bumper radius 14')
add('chocolate', 'chocolate-caramel', 'Caramel puddle', 96, 64, caramel(96, 64, 3), note='slow patch; the ball loses speed on it')
add('chocolate', 'chocolate-caramel-small', 'Caramel puddle, small', 56, 44, caramel(56, 44, 6))
add('chocolate', 'chocolate-ribbon', 'Ribbon slope (tile)', 96, 28, ribbon, [0, 14], 'tiles along its length; the arrows show which way it pushes the ball')
add('chocolate', 'chocolate-bow', 'Ribbon bow (decor)', 64, 48, bow)
add('chocolate', 'chocolate-lid', 'Box lid', 220, 160, lid, note='for the half-open hole: slide or turn it over part of the box')
add('chocolate', 'chocolate-sprinkles', 'Sprinkles (for the win)', 64, 64, sprinkles, note='scatter and let them fall')
add('chocolate', 'chocolate-header', 'Header ornament: bow', 44, 44, lambda i: G(bow(i), 'translate(2 7) scale(0.62)'), [22, 40])
add('chocolate', 'chocolate-wall', 'Box outside (background)', 360, 780, choc_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== TREETOP
BARK, BARK2, BARK3, LEAF, LEAF2, LEAF3, MOSS = '#dcae78', '#c9955c', '#9a6846', '#7cc46a', '#4f9c48', '#a6d977', '#8fcb62'


def tree_floor(i):
    o = R(-1, -1, 122, 98, 0, BARK, 0)
    o += ''.join(Ln(f'M0 {y}q15 -4 30 0t30 0t30 0t30 0', 1.5, BARK2, BUTT) for y in (12, 36, 60, 84))
    return o + E(88, 24, 5.5, 3, 'none', 1.3, 0, BARK2) + E(30, 72, 5.5, 3, 'none', 1.3, 0, BARK2)


def tree_wall(i):
    rnd = random.Random(11)
    o = R(0, 0, 360, 780, 0, '#63b257', 0)
    cols = ['#56a54d', '#74c063', '#4f9c48', '#84cc6e']
    for k in range(40):
        x, y, r = rnd.uniform(-10, 370), rnd.uniform(-10, 790), rnd.uniform(30, 62)
        o += P(scallop(x, y, r, r * rnd.uniform(0.7, 0.95), rnd.choice((7, 8, 9)), 0.32, rnd.uniform(0, 3)), cols[k % 4], 0)
    for k in range(22):
        x, y = rnd.uniform(16, 344), rnd.uniform(16, 764)
        o += leafpair(x, y, rnd.uniform(-40, 40), 1.25, '#3f8a3f', 2)
    for k in range(8):
        x, y = rnd.uniform(20, 340), rnd.uniform(160, 760)
        o += G(blossom(i), f'translate({f(x - 8)} {f(y - 8)}) scale(0.72)')
    return o


def leaf_bridge(dip):
    def fn(i):
        o = P('M4 32C26 3 86 1 116 32C86 63 26 61 4 32Z', LEAF, S)
        if dip:
            o += E(62, 32, 28, 15, '#62b356', 0)
        o += Ln('M4 32H110', 2, LEAF2)
        o += ''.join(Ln(f'M{x} 32l9 -{h}M{x} 32l9 {h}', 1.5, LEAF2) for x, h in ((28, 12), (48, 15), (68, 14), (88, 9)))
        return o + Ln('M22 20Q40 9 60 9', 1.6, LEAF3)
    return fn


def knothole(i):
    return (P(wob(30, 30, 28, 28, 10, 0.1, 4), '#b9814f', S) + C(30, 30, 22, 'none', T, BARK3) + C(30, 30, 17, '#8a5a3c', 0)
            + Ln('M8 22q2 -6 7 -10M52 40q-2 6 -7 9', 1.4, BARK3))


def acorn(i):
    o = P('M6 18C6 33 13 41 18 41C23 41 30 33 30 18Z', '#e6aa5e', S) + P('M9 30C12 38 24 38 27 30C25 37 21 41 18 41C15 41 11 37 9 30Z', '#cf8f45', 0)
    o += Ln('M11 24Q11 30 14 34', T, '#f6cd8c') + Ln('M18 6V2', 3.4)
    o += P('M4 19C4 9 11 5 18 5C25 5 32 9 32 19Q18 24 4 19Z', BARK3, S)
    return o + ''.join(C(x, y, 1.1, '#7a5036', 0) for x, y in ((11, 12), (18, 10), (25, 12), (14, 16.5), (22, 16.5)))


def caterpillar(bunch):
    def fn(i):
        segs = ((11, 23), (20, 13), (31, 13), (40, 23)) if bunch else ((11, 19), (23, 19), (35, 19), (47, 19))
        hx, hy = (50, 21) if bunch else (59, 17)
        o = ''.join(C(x, y, 8, LEAF3 if k % 2 == 0 else MOSS, S) for k, (x, y) in enumerate(segs))
        o += Ln(f'M{hx - 4} {hy - 9}l-2 -5M{hx + 4} {hy - 9}l2 -5', 1.6) + C(hx - 6, hy - 14.5, 1.3, OL, 0) + C(hx + 6, hy - 14.5, 1.3, OL, 0)
        o += C(hx, hy, 10.5, '#b9e38c', S) + E(hx - 3.5, hy - 1, 1.5, 2.4, OL, 0) + E(hx + 3.5, hy - 1, 1.5, 2.4, OL, 0)
        return o + E(hx - 6.5, hy + 3, 2, 1.3, '#ffb0c0', 0) + E(hx + 6.5, hy + 3, 2, 1.3, '#ffb0c0', 0) + Ln(f'M{hx - 2} {hy + 3.5}q2 2 4 0', 1.3)
    return fn


def one_leaf(x, y, rot, s=1.0, col=LEAF, vein=LEAF2):
    return G(P('M0 0C6 -12 22 -14 32 0C22 14 6 12 0 0Z', col, S) + Ln('M0 0H26', 1.5, vein), f'translate({x} {y}) rotate({rot}) scale({s})')


def leaf_cluster(i):
    return one_leaf(34, 48, -150, 0.9, MOSS) + one_leaf(36, 48, -30, 0.9, LEAF3) + one_leaf(35, 50, -90, 1.1) + C(35, 49, 3, BARK3, T)


def blossom(i):
    return ''.join(C(11 + 5.6 * math.cos(-1.57 + 1.2566 * k), 11 + 5.6 * math.sin(-1.57 + 1.2566 * k), 4.3, '#fff6e6', 1.5) for k in range(5)) + C(11, 11, 3.2, '#f5c84c', 1.3)


add('treetop', 'treetop-floor', 'Branch bark floor (tile)', 120, 96, tree_floor, [0, 0], 'tiles both ways; an open branch side is just a 2-unit outline')
rails('treetop', BARK3, '#b98560', MOSS, P(scallop(48, 9.5, 13, 5.5, 7, 0.35), LEAF, T), 'Mossy bark rail')
add('treetop', 'treetop-leaf-bridge', 'Leaf bridge', 120, 64, leaf_bridge(False), note='lies across a gap; the ball slows a little on it')
add('treetop', 'treetop-leaf-bridge-dip', 'Leaf bridge, dipping under the ball', 120, 64, leaf_bridge(True), note='show while the ball is on it')
add('treetop', 'treetop-knothole', 'Knothole (under the hole)', 60, 60, knothole, note='the kit cup sits in the middle of it')
bumper('treetop', 'treetop-acorn', 'Acorn bumper', 36, 44, acorn, 'bumper: an oval about 26 x 36')
bumper('treetop', 'treetop-acorn-big', 'Acorn bumper, big', 48, 58, lambda i: G(acorn(i), 'scale(1.32)'), 'bumper: an oval about 34 x 48')
add('treetop', 'treetop-caterpillar', 'Caterpillar, stretched', 72, 34, lambda i: G(caterpillar(False)(i), 'translate(0 4)'), note='a slow soft bumper; swap the two frames as it inches along')
add('treetop', 'treetop-caterpillar-bunch', 'Caterpillar, bunched up', 62, 34, caterpillar(True), note='second frame; also the frame for a hit')
add('treetop', 'treetop-leaf-cluster', 'Leaf cluster (decor)', 70, 56, leaf_cluster, [35, 50])
add('treetop', 'treetop-blossom', 'Blossom (decor)', 22, 22, blossom)
add('treetop', 'treetop-leaf-fall-a', 'Falling leaf (for the win)', 36, 30, lambda i: one_leaf(3, 15, 0))
add('treetop', 'treetop-leaf-fall-b', 'Falling leaf, pale (for the win)', 36, 30, lambda i: one_leaf(3, 15, 0, 1, LEAF3))
add('treetop', 'treetop-header', 'Header ornament: acorn and leaf', 44, 44,
    lambda i: one_leaf(20, 30, -28, 0.7) + G(acorn(i), 'translate(6 5) scale(0.8)'), [22, 40])
add('treetop', 'treetop-wall', 'Leafy canopy (background)', 360, 780, tree_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== the caddies (closet kit drawings, posed)
REACH_R = 'M116,159 C134,157 156,170 172,190 C178,198 190,200 190,209 C190,219 178,222 170,218 C158,212 148,202 138,190 Z'
K = 'stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round"'


def fur(who):
    t = open(os.path.join(HERE, f'_{who}.svg'), encoding='utf-8').read()
    return re.search(r'<g fill="(#[0-9a-f]{6})">', t).group(1)


def lamp(x, y):
    o = f'<path d="M{x} {y + 8}V{y - 16}" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linecap="round"/>'
    o += f'<path d="M{x} {y + 8}V{y - 16}" fill="none" stroke="#b9814f" stroke-width="4.6" stroke-linecap="round"/>'
    o += f'<circle cx="{x}" cy="{y - 66}" r="6.5" fill="none" {K}/><rect x="{x - 17}" y="{y - 56}" width="34" height="42" rx="8" fill="#e8554a" {K}/>'
    o += f'<rect x="{x - 11}" y="{y - 63}" width="22" height="10" rx="3.5" fill="#5a4a52" {K}/><circle cx="{x}" cy="{y - 34}" r="11" fill="#ffe57a" {K}/>'
    return o + f'<path d="M{x - 5} {y - 37}a6 6 0 0 1 5 -4" fill="none" stroke="#fff8e8" stroke-width="2.6" stroke-linecap="round"/>'


def spoon(x, y, side):
    bx, by = x + side * 16, y - 62
    o = f'<path d="M{x} {y + 8}L{x + side * 12} {y - 44}" fill="none" stroke="#7a4e32" stroke-width="12" stroke-linecap="round"/>'
    o += f'<path d="M{x} {y + 8}L{x + side * 12} {y - 44}" fill="none" stroke="#dcae78" stroke-width="5.6" stroke-linecap="round"/>'
    o += f'<ellipse cx="{bx}" cy="{by}" rx="16" ry="20" fill="#dcae78" {K} transform="rotate({side * 12} {bx} {by})"/>'
    o += f'<ellipse cx="{bx}" cy="{by}" rx="10.5" ry="14" fill="#e6a441" transform="rotate({side * 12} {bx} {by})"/>'
    o += f'<path d="M{bx + side * 6} {by + 10}q{side * 7} 9 {side * 3} 17q-7 2 -{7 if side > 0 else -7} -5Z" fill="#e6a441" {K}/>'
    return o + f'<path d="M{bx - 5} {by - 6}q3 -5 8 -5" fill="none" stroke="#f6cd7c" stroke-width="2.6" stroke-linecap="round"/>'


def big_acorn(x, y):
    return G(f'<g stroke-linejoin="round" stroke-linecap="round">{acorn("x")}</g>', f'translate({x - 36} {y - 86}) scale(2)')


def flag_col(svg, col):
    return svg.replace('fill="#ee5a4c"', f'fill="{col}"')


def caddie(world, who, side, prop):
    """side -1: flag in the paw on the left of the picture, prop on the right; +1 the other way (for tails on the left)."""
    col, furc, nm = WORLDS[world]['flagCloth'], fur(who), who.capitalize()
    fx, px = (34, 185) if side < 0 else (166, 15)
    cast_note = ' The body is house size: feet at the anchor.'

    def a(iid, name, fn, note):
        ITEMS.append(dict(group=world, id=iid, name=name, w=CAST_VB[2], h=CAST_VB[3], vb=CAST_VB, anchor=[100, 236], note=note + cast_note, fn=fn))

    a(f'{who}-flag', f'{nm}, caddie: holding the flag', lambda i: flag_col(golf.hand_flag(fx, -34, 234, side), col) + friend(who, i)
      + golf.paw(fx + (2 if side < 0 else -2), 202, furc, 11, 9), 'Stands by the cup with the flag out of the way.')

    def cheer(i):
        hx = 14 if side < 0 else 186
        fl = G(flag_col(golf.hand_flag(0, -98, 6, side), col), f'translate({hx} 162) rotate({6 * side})')
        pr = prop(px + (5 if px > 100 else -5), 158, -side) + golf.paw(px, 161, furc, 10, 9)
        return fl + friend(who, i, True, True) + pr + golf.cheer_marks(214, 20) + golf.cheer_marks(-14, 20, -1)
    a(f'{who}-cheer', f'{nm}, caddie: cheer with the {WORLDS[world]["prop"]}', cheer, 'Both arms up: the flag in one paw, the cheer prop in the other.')

    def roll(i):
        if side < 0:
            return (G(friend(who, i, reach=True), 'rotate(-6 100 236)') + '<path d="M-6 218h10M-4 229h9M-8 240h10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>'
                    + golf.big_ball(-26, 228, 12))
        t = friend(who, i).replace(golf.ARM_R, REACH_R).replace(golf.HAND_R, golf.REACH_HAND_R)
        return (G(t, 'rotate(6 100 236)') + '<path d="M206 218h-10M204 229h-9M208 240h-10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>'
                + golf.big_ball(226, 228, 12))
    a(f'{who}-roll', f'{nm}, caddie: rolling the ball back', roll, 'Leaning forward, the ball rolling away to the player.')

    box = (-10.4, -30.4, 220.8) if who == 'baba' else (-15.2, -14.2, 230.5)

    def face(i):
        c, r = box[2] / 2, box[2] / 2 - 6.4
        return (f'<clipPath id="{i}-clip"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath><circle cx="{c}" cy="{c}" r="{r}" fill="#fff1d6"/>'
                f'<g clip-path="url(#{i}-clip)">{G(friend(who, i), f"translate({-box[0]} {-box[1]})")}</g>'
                f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#7a4e32" stroke-width="8"/>')
    ITEMS.append(dict(group=world, id=f'{who}-face', name=f'{nm}: face circle', w=box[2], h=box[2], anchor=[box[2] / 2, box[2] / 2],
                      note='for the tip bubble; framed like COZY_VISIT.portrait', fn=face))


caddie('train', 'baba', -1, lambda x, y, s: lamp(x, y))
caddie('chocolate', 'skunky', 1, spoon)
caddie('treetop', 'hazel', 1, lambda x, y, s: big_acorn(x, y))


# ================================================================== one phone-size hole per world
def g(iid, x, y, rot=0, s=1, col=None):
    it = ITEMS_BY[iid]
    body = it['fn'](iid + '-m' + str(abs(hash((x, y))) % 9973))
    if col:
        body = flag_col(body, col)
    return G(body, f'translate({x} {y}) rotate({rot}) scale({s}) translate({-it["anchor"][0]} {-it["anchor"][1]})')


def tiles(iid, cid, d):
    fl = ''.join(G(ITEMS_BY[iid]['fn']('t'), f'translate({x} {y})') for x in (0, 120, 240) for y in range(96, 768, 96))
    return f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})">{fl}</g>'


def scene_train():
    d = 'M115 200Q115 180 135 180H225Q245 180 245 200V690Q245 710 225 710H135Q115 710 115 690Z'
    o = ITEMS_BY['train-wall']['fn']('w') + g('train-platform', 62, 300, 90) + tiles('train-floor', 'sc-train', d) + rope(d, 10, BRICK)
    o += ''.join(C(x, y, 2.6, '#fff1d6', T) for x in (115, 245) for y in (260, 340, 520, 600, 680))
    o += ''.join(g('train-track', x, 430) for x in range(0, 360, 48))
    o += g('train-carriage-yellow', 40, 430) + g('train-carriage-blue', 106, 430) + g('train-engine', 180, 430) + g('train-signal-go', 276, 400)
    o += g('train-tunnel', 150, 262) + g('cup', 208, 226) + g('flag', 208, 226, col=WORLDS['train']['flagCloth'])
    o += g('train-suitcase', 214, 330, 12) + g('train-barrel', 142, 352) + g('train-turntable', 180, 556, -90)
    return o + g('tee-mat', 180, 672) + g('aim-dots', 180, 656, 4) + g('ball', 180, 672)


def scene_chocolate():
    d = 'M50 210Q50 190 70 190H290Q310 190 310 210V690Q310 710 290 710H70Q50 710 50 690Z'
    o = ITEMS_BY['chocolate-wall']['fn']('w') + tiles('chocolate-floor', 'sc-choc', d)
    o += '<g clip-path="url(#sc-choc)">' + ''.join(g('chocolate-ribbon', x, 590) for x in range(40, 330, 96)) + '</g>'
    o += rope(d, 10, GOLD) + rope('M50 460H200', 10, GOLD) + rope('M310 340H250', 10, GOLD) + C(200, 460, 8.5, GOLD, S) + C(250, 340, 8.5, GOLD, S)
    o += g('chocolate-caramel', 232, 420, -10) + g('chocolate-truffle-dark', 110, 398) + g('chocolate-truffle-white', 250, 520) + g('chocolate-truffle-milk', 120, 520)
    o += g('chocolate-paper-cup', 256, 250) + g('cup', 256, 250) + g('flag', 256, 250, col=WORLDS['chocolate']['flagCloth'])
    o += g('chocolate-lid', 122, 268, -7, 0.66) + g('chocolate-bow', 66, 590, 0, 0.8)
    return o + g('tee-mat', 180, 668) + g('aim-dots', 180, 652, -8) + g('ball', 180, 668)


def scene_treetop():
    o = ITEMS_BY['treetop-wall']['fn']('w')
    o += rope('M222 560q38 -8 62 -44', 16, BARK) + g('treetop-leaf-cluster', 288, 512, 30) + rope('M140 330q-36 -6 -58 -36', 14, BARK) + g('treetop-leaf-cluster', 80, 292, -40)
    lo, up = 'M180 760V512', 'M180 398V300Q180 238 216 236'
    o += rope(lo, 92, BARK) + rope(up, 92, BARK)
    o += ''.join(Ln(f'M{x} {y}v{h}', 1.6, BARK2) for x, y, h in ((152, 540, 60), (206, 600, 70), (166, 640, 50), (198, 520, 40), (154, 310, 60), (204, 330, 40), (176, 300, 30)))
    o += g('treetop-leaf-bridge', 180, 455, 90) + g('treetop-knothole', 214, 238) + g('cup', 214, 238) + g('flag', 214, 238, col=WORLDS['treetop']['flagCloth'])
    o += g('treetop-acorn', 154, 352, -15) + g('treetop-acorn-big', 208, 606, 12, 0.8) + g('treetop-caterpillar', 172, 548) + g('treetop-blossom', 150, 250)
    return o + g('tee-mat', 180, 690) + g('aim-dots', 180, 674, 3) + g('ball', 180, 690)


SCENES = {'train': scene_train, 'chocolate': scene_chocolate, 'treetop': scene_treetop}


def main():
    golf.main()
    for w, fn in SCENES.items():
        open(os.path.join(ART, f'mock-{w}-hole.svg'), 'w', encoding='utf-8', newline='\n').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 110 360 640" width="360" height="640"><g stroke-linejoin="round" stroke-linecap="round">{fn()}</g></svg>')
    mp = os.path.join(ART, 'manifest.json')
    m = json.load(open(mp, encoding='utf-8'))
    m['worlds'] = WORLDS
    m['about'] += ' Batch 2 adds the groups train, chocolate and treetop (each with its caddie); worlds lists each world\'s caddie, flag-cloth colour, floor and background.'
    json.dump(m, open(mp, 'w', encoding='utf-8', newline='\n'), indent=1)

    css = re.search(r'<style>(.*?)</style>', open(os.path.join(HERE, 'sheet-course.html'), encoding='utf-8').read(), re.S).group(1)
    v = int(time.time())

    def pg(title, body):
        return f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>{css}</style>' + body.replace('.svg"', f'.svg?v={v}"')

    def show(iid, k, bg=''):
        it = ITEMS_BY[iid]
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        return (f'<div class="card" style="{bg}"><img src="../{it["group"]}/{iid}.svg" style="width:{f(vb[2] * k)}px;height:{f(vb[3] * k)}px">'
                f'<b>{it["name"]}</b></div>')

    pic = '<img src="../mock-{}-hole.svg" style="width:330px;display:block;margin:0 auto;border:3px solid #7a4e32;border-radius:22px">'
    body = '<div class="plate"><h1>Teeny Golf: three new worlds</h1><p>a first look at one hole in each</p></div>'
    for w in SCENES:
        body += f'<h2>{WORLDS[w]["name"]}</h2>' + pic.format(w)
    open(os.path.join(HERE, 'sheet-batch2.html'), 'w', encoding='utf-8').write(pg('Batch 2', body))

    bgs = {'train': '#f1e5d0', 'chocolate': '#fbeed6', 'treetop': BARK}
    for w in SCENES:
        who = WORLDS[w]['caddie']
        body = f'<div class="plate"><h1>Teeny Golf: {WORLDS[w]["name"]}</h1><p>the world set and {who.capitalize()} the caddie</p></div>'
        body += '<h2>All together</h2><div class="note">The pieces below as one hole (to check the look, not a real hole).</div>' + pic.format(w)
        body += '<h2>Pieces</h2><div class="note">Twice game size, on the world\'s floor.</div><div class="grid">'
        for it in ITEMS:
            if it['group'] != w or 'vb' in it or it['id'].endswith('-face'):
                continue
            k = 0.4 if it['id'].endswith('-wall') else 1 if it['w'] > 180 else 1.5 if it['w'] > 110 else 2
            body += show(it['id'], k, '' if it['id'].endswith(('-wall', '-header')) else f'background:{bgs[w]}')
        body += f'</div><h2>{who.capitalize()}, the caddie</h2><div class="grid">'
        body += ''.join(show(f'{who}-{p}', 0.58) for p in ('flag', 'cheer', 'roll')) + show(f'{who}-face', 0.5) + '</div>'
        open(os.path.join(HERE, f'sheet-{w}.html'), 'w', encoding='utf-8').write(pg(w, body))
    print(len(ITEMS), 'items in all')


if __name__ == '__main__':
    main()
