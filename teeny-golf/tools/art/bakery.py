# Teeny Golf art, world 10: the Bakery (brief: ../world10-brief.md). Run: python bakery.py
# It uses batch4.py's helpers and writes ONLY its own files: bakery/*, ui/sign-bakery.svg, a taller ui/world-map.svg
# (10 spots), the mock hole and its sheet page. It MERGES into manifest.json (items, worlds.bakery, a 10th mapPositions
# entry and bakery in worldOrder). If another generator rewrites the manifest or the map, run this again.
import math, os, random, re
import golf
import batch4 as b4
from batch4 import *

N0 = len(b4.MINE)                       # everything added after this is the bakery's
add, bumper, BY = b4.add, b4.bumper, b4.BY
WORLD = dict(name='Bakery', caddie='cheese', caddiePrefix='cheese', flagCloth='#7fd1a6', floor='bakery-floor', wall='bakery-wall',
             prop='whisk', hat="chef's hat")
b4.WORLDS['bakery'] = WORLD
MAP10 = (240, 706)                      # the 10th spot on the world map

CRUST, CRUST2, CRUST3, CRUST4 = '#e3a452', '#f4c67e', '#c58136', '#a9682a'
BUTTER, BUTTER2, CREAMB, FLOUR, FLOUR2 = '#ffe08a', '#fff0b8', '#fff6e0', '#fffdf6', '#efe2c6'
TERRA, TERRA2, TERRA3 = '#d9795a', '#eb9c82', '#b85e46'
MINT, MINT2, MINT3, LEMON = '#8fd6b0', '#c4ecd6', '#68b990', '#ffd95a'
WOOD, WOOD2, WOOD3 = '#eccb98', '#dfb87e', '#d2a568'
STEEL, STEEL2, STEEL3, IRON = '#c9ced6', '#eef1f5', '#9aa3b0', '#5a4a52'
DOUGH, DOUGH2, WARM, WARM2 = '#fff1d0', '#f2dcae', '#ffb55a', '#ffd98a'
PINE, PINE2 = '#ecc88e', '#d9ad6e'


def floor(i):
    o = R(-1, -1, 122, 98, 0, WOOD, 0)
    o += Ln('M8 14h26M62 10h34M24 40h40M84 46h22M10 70h30M56 76h38M34 90h20', 1.5, WOOD2)
    o += ''.join(C(x, y, r, '#f8e6c4', 0) for x, y, r in ((46, 24, 2), (52, 28, 1.3), (98, 26, 1.6), (16, 52, 1.6), (72, 60, 2), (78, 64, 1.2), (104, 82, 1.6), (22, 84, 1.3)))
    return o + E(92, 66, 5, 3, 'none', 1.3, 0, WOOD2)


def rail_straight(i):
    o = R(1, 2, 94, 14, 7, CRUST, S) + Ln('M9 5.5H87', T, CRUST2)
    o += ''.join(Ln(f'M{x - 4} 13.5Q{x + 1} 10 {x + 4} 5', 1.7, CRUST3) for x in range(12, 96, 12))
    return o


def rail_corner(i):
    o = rope('M9 43V37A28 28 0 0 1 37 9H43', 10, CRUST) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, CRUST2)
    for a in (20, 45, 70):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        x, y = 37 - 28 * ca, 37 - 28 * sa
        o += G(Ln('M-4 4Q1 1 4 -4', 1.7, CRUST3), f'translate({f(x)} {f(y)}) rotate({a - 90})')
    return o


def rail_end(i):
    return C(11, 11, 8.5, CRUST, S) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, CRUST2) + Ln('M8 14Q11 11 14 8', 1.7, CRUST3)


def flour_drift(i):
    rnd = random.Random(5)
    o = P(wob(48, 32, 45, 29, 11, 0.12, 4), FLOUR, T, FLOUR2)
    for k in range(12):
        a = 2 * math.pi * k / 12 + rnd.uniform(-0.2, 0.2)
        o += C(48 + 40 * math.cos(a) * rnd.uniform(0.86, 0.96), 32 + 25 * math.sin(a) * rnd.uniform(0.86, 0.96), rnd.uniform(1, 1.8), FLOUR2, 0)
    return o


BELT, BELT2 = '#8f8078', '#b3a49a'


def conveyor(i):
    o = R(-1, 8, 98, 32, 0, BELT, 0) + ''.join(Ln(f'M{x - 5} 16L{x + 3} 24L{x - 5} 32', 2.6, BELT2) for x in (12, 36, 60, 84))
    o += R(-1, 2, 98, 7, 0, STEEL, 0) + R(-1, 39, 98, 7, 0, STEEL, 0)
    o += Ln('M0 2H96M0 9H96M0 39H96M0 46H96', S, OL, BUTT)
    return o + ''.join(C(x, y, 1.7, STEEL3, 0) for x in (12, 36, 60, 84) for y in (5.5, 42.5))


def conveyor_end(i):
    return R(1, 2, 20, 44, 9, STEEL, S) + Ln('M7 9V39', T, STEEL2) + C(13, 10, 1.7, STEEL3, 0) + C(13, 38, 1.7, STEEL3, 0) + Ln('M14 18V30', 1.6, STEEL3)


def oven(opened):
    def fn(i):
        o = P('M4 60C4 24 20 4 40 4C60 4 76 24 76 60Z', TERRA, S)
        for a in (22, 52, 90, 128, 158):
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            o += Ln(f'M{f(40 + 27 * ca)} {f(60 - 40 * sa)}L{f(40 + 33 * ca)} {f(60 - 50 * sa)}', T, TERRA3)
        o += Ln('M11 34Q14 22 22 14', T, TERRA2)
        arch = 'M17 60C17 36 27 24 40 24C53 24 63 36 63 60Z'
        if opened:
            o += P(arch, '#7a3f2c', S) + P('M24 60C24 42 31 33 40 33C49 33 56 42 56 60Z', WARM, 0) + P('M31 60C31 48 35 42 40 42C45 42 49 48 49 60Z', WARM2, 0)
            o += P(arch, 'none', S) + P('M15 56H65L69 63H11Z', IRON, S) + Ln('M30 59.5H50', 1.8, STEEL)
        else:
            o += P(arch, IRON, S) + R(30, 36, 20, 11, 5, WARM, T) + Ln('M33.5 40Q36 38 39 38', 1.2, WARM2) + Ln('M30 53H50', 3.6) + Ln('M30 53H50', 1.5, STEEL)
        return o + Ln('M3 60H77', S)
    return fn


def mixer(i):
    o = C(60, 60, 55, STEEL, S) + C(60, 60, 48, '#ffedc0', T)
    sp = spiral(60, 60, 5, 40, 2.3, 0.4, 80)
    o += f'<path d="{sp}" fill="none" stroke="#f3cf88" stroke-width="5"/>'
    o += f'<path d="{spiral(60, 60, 9, 43, 2.1, 1.4, 80)}" fill="none" stroke="#fff8e0" stroke-width="2" stroke-dasharray="14 12"/>'
    return o + Ln('M19 34A49 49 0 0 1 44 13.5', 2.4, STEEL2) + Ln('M101 86A49 49 0 0 1 80 105', 2, STEEL3)


def whisk(i):
    o = ''
    for a in (0, 45, 90, 135):
        o += (f'<ellipse cx="32" cy="32" rx="27" ry="6.5" fill="none" stroke="{OL}" stroke-width="4.6" transform="rotate({a} 32 32)"/>')
    for a in (0, 45, 90, 135):
        o += (f'<ellipse cx="32" cy="32" rx="27" ry="6.5" fill="none" stroke="{STEEL2}" stroke-width="1.8" transform="rotate({a} 32 32)"/>')
    return o + C(32, 32, 7.5, STEEL, S) + C(32, 32, 3, IRON, 0) + C(30, 30, 1.2, STEEL2, 0)


def rolling_pin(shift):
    def fn(i):
        o = R(2, 10, 26, 10, 5, CRUST3, S) + R(104, 10, 26, 10, 5, CRUST3, S) + Ln('M6 13H14M118 13H126', 1.3, CRUST2)
        o += R(22, 3, 88, 24, 10, PINE, S) + R(20, 7, 5, 16, 2, PINE2, T) + R(107, 7, 5, 16, 2, PINE2, T)
        if shift:
            o += Ln('M34 12H98', T, '#f8deb0') + Ln('M40 19h20M72 22h22M54 7h16', 1.4, PINE2)
        else:
            o += Ln('M34 7.5H98', T, '#f8deb0') + Ln('M40 14h20M72 17h22M50 22h18', 1.4, PINE2)
        return o
    return fn


def dough(i):
    return (P(wob(24, 24, 21, 21, 9, 0.06, 5), DOUGH, 0) + cres(24, 24.5, 20, DOUGH2) + P(wob(24, 24, 21, 21, 9, 0.06, 5), 'none', S)
            + Ln('M11 17Q14 10 21 8.5', 2, FLOUR) + C(31, 15, 1.2, FLOUR, 0) + C(34, 20, 0.9, FLOUR, 0))


def cupcake(kind):
    case, frost, sw, top = {'lemon': (FLOUR, LEMON, '#f2bd3a', 'lemon'), 'mint': (CREAMB, MINT, MINT3, 'chips'),
                            'choc': (TERRA2, '#9a6846', '#7a4f33', 'star')}[kind]

    def fn(i):
        o = P(scallop(18, 18, 16.5, 16.5, 12, 0.2), case, S)
        for k in range(12):
            a = 2 * math.pi * (k + 0.5) / 12
            o += Ln(f'M{f(18 + 12.2 * math.cos(a))} {f(18 + 12.2 * math.sin(a))}L{f(18 + 14.6 * math.cos(a))} {f(18 + 14.6 * math.sin(a))}', 1.1, '#e3cfa8' if kind != 'choc' else TERRA3)
        o += C(18, 18, 11.2, frost, T) + Ln(spiral(18, 18, 2, 8.2, 1.6, 0.8, 40), 1.8, sw)
        if top == 'lemon':
            o += C(18, 18, 3.4, '#fff3b0', 1.2) + Ln('M18 15.4V20.6M15.6 18H20.4', 0.9, '#f2bd3a')
        elif top == 'chips':
            o += ''.join(RC(x, y, 3.2, 2.2, 1, '#7a4f33', 0, r) for x, y, r in ((14, 14.5, 20), (22, 15.5, -30), (16.5, 22, 70), (22, 21.5, 10)))
        else:
            o += P(star(18, 18, 4, 5, 0.5), CREAMB, 1.1) + ''.join(C(x, y, 0.9, c, 0) for x, y, c in ((12.5, 15, LEMON), (23.5, 14.5, MINT), (13.5, 22.5, MINT), (23, 22.5, LEMON)))
        return o
    return fn


def croissant(i):
    d = 'M4 20C3 9 13 3 22 3C31 3 41 9 40 20C40 27 34 31 31 27C29 22 26 19.5 22 19.5C18 19.5 15 22 13 27C10 31 4 27 4 20Z'
    o = P(d, CRUST, S) + Ln('M10 12Q16 7 22 7', T, CRUST2)
    return o + Ln('M12.5 8.5Q15 15 12 23M22 4.5V19M31.5 8.5Q29 15 32 23M6.5 15Q9 19 7 24.5M37.5 15Q35 19 37 24.5', 1.5, CRUST3)


def baguette(i):
    o = R(2, 3, 124, 16, 8, CRUST, S) + Ln('M12 7H116', T, CRUST2)
    return o + ''.join(Ln(f'M{x - 5} 14.5Q{x} 11 {x + 5} 7.5', 2.2, CREAMB) for x in range(24, 112, 16))


def butter(i):
    return (R(2, 4, 36, 24, 3, FLOUR, S) + R(7, 7.5, 26, 16, 3, BUTTER, S) + P('M8.2 19.5H31.8V20.5Q31.8 22.3 30 22.3H10Q8.2 22.3 8.2 20.5Z', '#f2c95e', 0)
            + Ln('M11 11H23', T, BUTTER2))


def donut_cup(i):
    rnd = random.Random(9)
    o = C(30, 30, 27, CRUST, S) + P(wob(30, 30, 24, 24, 11, 0.1, 4), '#ffe58a', T) + Ln('M12 22A20 20 0 0 1 24 11', 1.8, '#fff6c8')
    cols = [MINT, FLOUR, TERRA, MINT3, FLOUR, '#f79ab0', MINT, TERRA]
    for k in range(8):
        a = 2 * math.pi * k / 8 + 0.3
        o += RC(30 + 18.5 * math.cos(a), 30 + 18.5 * math.sin(a), 5.6, 2.4, 1.2, cols[k], 0.9, rnd.uniform(0, 180))
    return o + C(30, 30, 13, WOOD, S)


def header(i):
    o = P('M9 26C1 25 0 13 9 11C8 3 18 0 22 5C26 0 36 3 35 11C44 13 43 25 35 26Z', FLOUR, S) + Ln('M15 25Q13 19 15 13M22 25V11M29 25Q31 19 29 13', 1.3, '#e6dccb')
    return o + P('M9 25H35V36Q22 33.5 9 36Z', FLOUR, S)


def wall(i):
    rnd = random.Random(14)
    o = R(0, 0, 360, 780, 0, '#e9a888', 0)
    for r in range(14):
        y = r * 60
        o += Ln(f'M0 {y}H360', 2, '#db9070', BUTT)
        off = 30 if r % 2 else 0
        o += ''.join(Ln(f'M{x + off} {y}V{y + 60}', 2, '#db9070', BUTT) for x in range(0, 361, 60))
    for k in range(13):
        r, cidx = rnd.randrange(13), rnd.randrange(6)
        x = cidx * 60 + (30 if r % 2 else 0) + 30
        y = r * 60 + 30
        if k % 3 == 0:
            o += P(star(x, y, 9, 4, 0.42), '#f3bea2', 0)
        elif k % 3 == 1:
            o += Ln(f'M{x} {y + 12}V{y - 8}', 2, '#f3bea2') + ''.join(E(x + sx * 5, y - 4 + dy, 4, 2.2, '#f3bea2', 0, sx * 35) for sx in (-1, 1) for dy in (-6, 1, 8))
        else:
            o += C(x, y, 9, 'none', 2, '#f3bea2') + C(x, y, 3, '#f3bea2', 0)
    return o


# ------------------------------------------------------------------ decor
def flour_sack(i):
    o = P(wob(26, 50, 20, 5, 8, 0.2, 3), FLOUR, T, FLOUR2)
    o += P('M13 13Q10 6 16 4L24 8L32 4Q38 6 35 13Z', '#f3e3c4', S) + P('M9 14Q5 34 8 49Q24 53 40 49Q43 34 39 14Q24 10 9 14Z', '#f3e3c4', S)
    o += Ln('M11.5 14.5Q24 11.5 36.5 14.5', 3, TERRA) + Ln('M24 40V26', 1.8, CRUST3)
    o += ''.join(E(24 + sx * 4.2, y, 3.6, 2, CRUST, 1, sx * 40) for sx in (-1, 1) for y in (27, 32, 37)) + E(24, 23, 2.2, 3.4, CRUST, 1)
    return o + Ln('M12 22Q11 32 12 42', T, FLOUR)


def egg_bowl(i):
    return (E(22, 18, 20, 16, MINT, S) + E(22, 18, 15.5, 11.5, MINT2, T) + E(15.5, 17, 5.4, 6.6, '#fff3dc', T, -15) + E(28, 15.5, 5.4, 6.6, '#f3cfa0', T, 20)
            + E(23, 22.5, 5.4, 6.4, '#fff3dc', T, 80) + Ln('M5.5 13Q8 6.5 15 4.5', T, MINT2))


def spoon(i):
    return rope('M22 9H65', 5, '#dcae78') + E(13, 9, 11, 7.5, '#dcae78', S) + E(13.5, 9.3, 7, 4.3, '#c9955c', 0) + Ln('M30 7.6H58', 1.2, '#eccb98')


def mitt(i):
    o = P('M9 32V15C9 3 28 3 28 15V18C30 13.5 37.5 15 36.5 21.5C36 26 31.5 29 28 31V32Z', TERRA, S)
    o += C(15, 15, 1.6, TERRA2, 0) + C(22, 13, 1.6, TERRA2, 0) + C(17, 23, 1.6, TERRA2, 0) + C(24, 21, 1.6, TERRA2, 0)
    return o + R(6.5, 31, 24, 10, 3.5, CREAMB, S) + Ln('M11 36H26', 1.3, '#e6d6b4')


def bread_basket(i):
    o = G(R(-5.5, -30, 11, 34, 5.5, CRUST, S) + Ln('M-2.5 -23l5 -3M-2.5 -16l5 -3', 1.6, CREAMB), 'translate(22 26) rotate(-22)')
    o += G(R(-5.5, -30, 11, 34, 5.5, CRUST, S) + Ln('M-2.5 -23l5 -3M-2.5 -16l5 -3', 1.6, CREAMB), 'translate(44 26) rotate(24)')
    o += C(32, 15, 10.5, CRUST2, S) + Ln('M27 12.5Q32 9 37 12.5', 1.6, CRUST3)
    o += P('M7 22H57L51 43Q32 47 13 43Z', '#d9a05c', S)
    o += ''.join(Ln(f'M{x} {y}q4 -3.5 8 0', 1.4, '#b97f3e') for y in (31, 37, 42) for x in range(14 + (4 if y == 37 else 0), 46, 9))
    return o + R(3, 18, 58, 8, 4, '#e8bb7a', S) + Ln('M8 21H56', 1.2, '#f6d9a4')


# ------------------------------------------------------------------ the win (front-on)
def big_oven(opened):
    def fn(i):
        rnd = random.Random(6)
        o = R(92, 0, 36, 22, 4, TERRA3, 3) + P('M14 198V72C14 30 58 10 110 10C162 10 206 30 206 72V198Z', TERRA, 3)
        for k in range(26):
            x, y = rnd.uniform(26, 186), rnd.uniform(34, 168)
            if 44 < x < 168 and y > 50:
                continue
            o += Ln(f'M{f(x)} {f(y)}h10', 2.2, TERRA3 if k % 2 else TERRA2)
        o += Ln('M26 78Q28 44 60 28', 3, TERRA2)
        o += P('M44 172V100C44 62 74 44 110 44C146 44 176 62 176 100V172Z', '#f6e3c0', 3)
        for a in range(15, 180, 25):
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            o += Ln(f'M{f(110 + 56 * ca)} {f(100 - 46 * sa)}L{f(110 + 65 * ca)} {f(100 - 55 * sa)}', 2, '#e3c79a')
        arch = 'M56 172V102C56 72 80 56 110 56C140 56 164 72 164 102V172Z'
        if opened:
            o += P(arch, '#7a3f2c', 3) + P('M68 172V106C68 84 86 70 110 70C134 70 152 84 152 106V172Z', WARM, 0)
            o += P('M82 172V112C82 96 94 86 110 86C126 86 138 96 138 112V172Z', WARM2, 0) + Ln('M58 138H162', 3, '#7a3f2c', BUTT) + P(arch, 'none', 3)
        else:
            o += P(arch, IRON, 3) + R(84, 80, 52, 30, 13, WARM, 3) + Ln('M92 90Q97 85 106 85', 2.4, WARM2)
            o += Ln('M82 134H138', 9) + Ln('M82 134H138', 4, STEEL) + C(70, 156, 2.6, STEEL3, 0) + C(150, 156, 2.6, STEEL3, 0)
        o += R(6, 170, 208, 28, 7, '#f6e3c0', 3) + Ln('M16 178H204', 2, '#fff6e0')
        if opened:
            o += P('M48 172H172L182 192H38Z', IRON, 3) + P('M82 177H138L141 186H79Z', WARM, 2.4) + Ln('M92 190H128', 3, STEEL)
        return o + R(96, 22, 28, 15, 5, CREAMB, 2.4) + Ln('M110 34V26', 1.6, CRUST3) + ''.join(E(110 + sx * 3.4, y, 2.8, 1.5, CRUST, 0.8, sx * 40) for sx in (-1, 1) for y in (27, 31))
    return fn


def tray(i):
    return (R(4, 20, 232, 11, 5, STEEL, S) + Ln('M12 23.5H228', T, STEEL2) + R(0, 17, 12, 9, 4, STEEL3, S) + R(228, 17, 12, 9, 4, STEEL3, S))


def bun(i):
    return P('M4 30C3 16 11 8 22 8C33 8 41 16 40 30Q22 34 4 30Z', DOUGH, S) + Ln('M10 20Q13 13 20 12', 2, FLOUR) + P('M6.4 27Q22 31 37.6 27Q38 29 38 29.6Q22 32.6 6 29.6Z', DOUGH2, 0)


def bun_baked(i):
    o = P('M3 35C1 17 10 5 24 5C38 5 47 17 45 35Q24 40 3 35Z', CRUST, S) + P('M5.4 31Q24 36 42.6 31Q43.2 33 43 34Q24 38.4 5 34Z', CRUST3, 0)
    return o + Ln('M10 22Q13 12 22 10', 2.2, CRUST2) + Ln('M17 16Q24 20 31 16M24 11V23', 2.4, CREAMB)


def loaf(i):
    o = P('M5 44C-1 24 12 6 45 6C78 6 91 24 85 44Q45 50 5 44Z', CRUST, S) + P('M7.6 40Q45 46 82.4 40Q83 42.4 82.6 43Q45 48.4 7.4 43Z', CRUST3, 0)
    o += Ln('M14 26Q20 13 36 11', 2.4, CRUST2)
    return o + ''.join(Ln(f'M{x - 5} 30Q{x + 1} 22 {x + 7} 14', 3.2, CREAMB) for x in (30, 46, 62))


def steam(i):
    d = 'M18 55C8 46 28 38 18 29C9 21 26 15 18 6'
    return f'<path d="{d}" fill="none" stroke="#e3d2b0" stroke-width="9.4"/><path d="{d}" fill="none" stroke="{FLOUR}" stroke-width="6.6"/>'


def flour_puff(i):
    return (P(wob(25, 21, 21, 15, 9, 0.16, 2), FLOUR, T, '#e3d2b0') + Ln('M13 17Q17 11 25 10', 1.6, '#f3e9d2')
            + C(5, 9, 1.6, FLOUR, 1, '#e3d2b0') + C(44, 7, 2, FLOUR, 1, '#e3d2b0') + C(46, 32, 1.4, FLOUR, 1, '#e3d2b0'))


G0 = 'bakery'
add(G0, 'bakery-floor', 'Floury worktop floor (tile)', 120, 96, floor, [0, 0], 'tiles both ways')
add(G0, 'bakery-rail-straight', 'Plaited crust rail, straight', 96, 18, rail_straight, [0, 9], 'butt pieces end to end')
add(G0, 'bakery-rail-corner', 'Plaited crust rail, rounded corner', 44, 44, rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(G0, 'bakery-rail-end', 'Crust knob, end cap', 22, 22, rail_end)
add(G0, 'bakery-flour', 'Flour drift (slow patch)', 96, 64, flour_drift, note='stretch to fit; soft pale edge, plain middle')
add(G0, 'bakery-conveyor', 'Oven belt (tile)', 96, 48, conveyor, [0, 24], 'tiles seamlessly along its length (the pattern repeats every 24); chevrons point right; no end outlines')
add(G0, 'bakery-conveyor-end', 'Oven belt roller cap', 24, 48, conveyor_end, [0, 24], 'butts on the right end as drawn; turn it 180 degrees for the left end')
add(G0, 'bakery-oven', 'Oven tunnel mouth', 80, 64, oven(False), [40, 56], 'the opening faces down, like train-tunnel; turn it for the other end')
add(G0, 'bakery-oven-open', 'Oven tunnel mouth, door open', 80, 64, oven(True), [40, 56], 'for a moment as the ball goes through; a flat warm colour, no glow')
add(G0, 'bakery-mixer', 'Mixer bowl', 120, 120, mixer, note='radius 55 (batter radius 48); the whisk sits over its centre')
add(G0, 'bakery-whisk', 'Whisk (turns)', 64, 64, whisk, note='four wire loops, so it looks right at any angle; turn it slowly about its centre')
add(G0, 'bakery-rolling-pin', 'Rolling pin', 132, 30, rolling_pin(False), note='soft moving bumper: half-length 50, radius 11')
add(G0, 'bakery-rolling-pin-roll', 'Rolling pin, turned a little', 132, 30, rolling_pin(True), note='swap the two frames as it rolls')
bumper(G0, 'bakery-dough', 'Proofing dough', 48, 48, dough, 'soft bumper of radius 17 at full size; scale it 0.75 to 1.15 as it rises and falls', w2=56)
for kind, nm in (('lemon', 'lemon'), ('mint', 'mint with chocolate chips'), ('choc', 'chocolate')):
    bumper(G0, f'bakery-cupcake-{kind}', f'Cupcake, {nm}', 36, 36, cupcake(kind), 'seen from above; bumper radius 14', w2=42)
bumper(G0, 'bakery-croissant', 'Croissant bumper', 44, 34, croissant, 'bumper radius 15', w2=50)
add(G0, 'bakery-baguette', 'Baguette (thin wall)', 128, 22, baguette, note='a block; stretch it along its length')
add(G0, 'bakery-butter', 'Pat of butter (block)', 40, 30, butter, note='a block of 40 x 30')
add(G0, 'bakery-donut-cup', 'Ring doughnut (under the hole)', 60, 60, donut_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G0, 'bakery-header', "Header ornament: chef's hat", 44, 44, header, [22, 40], bg='none')
add(G0, 'bakery-wall', 'Terracotta tiles (background)', 360, 780, wall, [0, 0], 'fills the screen behind the course')
add(G0, 'bakery-flour-sack', 'Flour sack (decor)', 48, 56, flour_sack, [24, 52])
add(G0, 'bakery-egg-bowl', 'Bowl of eggs (decor)', 44, 36, egg_bowl)
add(G0, 'bakery-spoon', 'Wooden spoon (decor)', 70, 18, spoon)
add(G0, 'bakery-mitt', 'Oven mitt (decor)', 40, 44, mitt)
add(G0, 'bakery-bread-basket', 'Bread basket (decor)', 64, 48, bread_basket)
WINBG = '#fbe9cf'
add(G0, 'bakery-big-oven', 'Big brick oven, door shut (the win)', 220, 200, big_oven(False), [110, 200], 'front view, 3-unit outline at the win size', bg=WINBG)
add(G0, 'bakery-big-oven-open', 'Big brick oven, door open (the win)', 220, 200, big_oven(True), [110, 200], 'flat warm light inside; the tray slides out at about y 138', bg=WINBG)
add(G0, 'bakery-tray', 'Baking tray (the win)', 240, 34, tray, [120, 30], 'front view; buns stand with their anchors on y 20', bg=WINBG)
add(G0, 'bakery-bun', 'Bun, unbaked (the win)', 44, 34, bun, [22, 32], bg=WINBG)
add(G0, 'bakery-bun-baked', 'Bun, baked (the win)', 48, 40, bun_baked, [24, 38], 'grow the bun into this one', bg=WINBG)
add(G0, 'bakery-loaf', 'Big crusty loaf (the finale)', 90, 50, loaf, [45, 48], bg=WINBG)
add(G0, 'bakery-steam', 'Steam (the win)', 36, 60, steam, [18, 58], 'let it rise and fade', bg=TERRA2)
add(G0, 'bakery-flour-puff', 'Flour puff', 50, 40, flour_puff, note='one soft puff', bg=TERRA2)

# ------------------------------------------------------------------ the map sign and the taller world map
EMB = (P('M17 44C13 30 22 20 36 20C50 20 59 30 55 44Q55 50 49 50H23Q17 50 17 44Z', CRUST, 2.5) + Ln('M24 36Q27 27 35 25.5', 2, CRUST2)
       + Ln('M30 40Q33 34 37 30M39 42Q42 36 46 32', 2.6, CREAMB))
add('ui', 'sign-bakery', 'World sign: Bakery', 72, 88, golf.sign(EMB, '#f6c9a0'), [36, 84], 'no locks, no stars; every world is open', bg='none')
import worldmap
POS10 = worldmap.POS[:10]          # the map itself is drawn by worldmap.py (18 spots)


# ------------------------------------------------------------------ Cheese, the caddie, in the pleated chef's hat (the closet kit's "chef" hat)
CHEF = ('<g transform="translate(0,-6)"><path d="M65,56 C46,55 43,30 64,27 C63,9 86,2 100,13 C114,2 137,9 136,27 C157,30 154,55 135,56 Z" fill="#fffdf8"/>'
        '<path d="M82,55 C79,46 79,37 83,29 M100,55 V24 M118,55 C121,46 121,37 117,29" fill="none" stroke="#ebe4da" stroke-width="2.2" stroke-linecap="round"/>'
        '<path d="M65,56 C46,55 43,30 64,27 C63,9 86,2 100,13 C114,2 137,9 136,27 C157,30 154,55 135,56 Z" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>'
        '<path d="M65,54 H135 V71 C112,67.6 88,67.6 65,71 Z" fill="#fffdf8"/>'
        '<path d="M65,54 H135 V71 C112,67.6 88,67.6 65,71 Z" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/></g>')
K = b4.K


def held_whisk(x, y, side):
    o = ''.join(f'<ellipse cx="0" cy="-58" rx="{rx}" ry="27" fill="none" stroke="#7a4e32" stroke-width="7.4"/>' for rx in (15, 6))
    o += ''.join(f'<ellipse cx="0" cy="-58" rx="{rx}" ry="27" fill="none" stroke="#eef1f5" stroke-width="3"/>' for rx in (15, 6))
    o += f'<rect x="-6" y="-34" width="12" height="44" rx="5" fill="#dcae78" {K}/><rect x="-7.5" y="-37" width="15" height="9" rx="3" fill="#c9ced6" {K}/>'
    return G(o, f'translate({x} {y}) rotate({16 * side})')


b4.caddie('bakery', 'cheese', 'cheese', -1, held_whisk, over=CHEF)
b4.face_box('bakery', 'cheese', 'cheese', (-17, -44, 234), over=CHEF)
ITEMS10 = b4.MINE[N0:]


# ------------------------------------------------------------------ one phone-size hole
def scene():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['bakery-wall']['fn']('w')
    o += g('bakery-bread-basket', 150, 152) + g('bakery-flour-sack', 30, 330) + g('bakery-egg-bowl', 332, 300) + g('bakery-spoon', 30, 520, 80)
    o += g('bakery-mitt', 332, 500, 12) + g('bakery-flour-puff', 240, 150, 0, 0.8)
    o += tiles('bakery-floor', 'sc-bak', d)
    o += '<clipPath id="sc-belt"><rect x="100" y="300" width="160" height="60"/></clipPath><g clip-path="url(#sc-belt)">' + g('bakery-conveyor', 100, 330) + g('bakery-conveyor', 196, 330) + '</g>'
    o += g('bakery-conveyor-end', 100, 330, 180) + g('bakery-conveyor-end', 260, 330)
    o += rope(d, 10, CRUST) + ''.join(C(x, y, 8.5, CRUST, S) + Ln(f'M{x - 3} {y + 3}Q{x} {y} {x + 3} {y - 3}', 1.7, CRUST3) for x, y in ((60, 450), (300, 450)))
    o += g('bakery-oven', 104, 268) + g('bakery-donut-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=WORLD['flagCloth'])
    o += g('bakery-mixer', 180, 452, 0, 0.86) + g('bakery-whisk', 180, 452, 25, 0.9)
    o += g('bakery-dough', 96, 400) + g('bakery-cupcake-lemon', 268, 408) + g('bakery-cupcake-mint', 270, 512) + g('bakery-cupcake-choc', 92, 508)
    o += g('bakery-rolling-pin', 180, 566) + g('bakery-flour', 106, 632, 0, 0.78) + g('bakery-baguette', 240, 622, 0, 0.7) + g('bakery-croissant', 264, 672, 20)
    o += g('bakery-butter', 98, 566, -8, 0.9)
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, -4) + g('ball', 180, 676)


def patch(m):
    pass                           # mapPositions and worldOrder belong to worldmap.py; main() runs it afterwards


def extra(show):
    o = '<h2>The win: the oven bakes nine buns</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:300px;height:300px;margin:0 auto;background:{WINBG};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    o += '<img src="../bakery/bakery-big-oven-open.svg" style="position:absolute;left:40px;top:14px;width:220px">'
    o += '<img src="../bakery/bakery-tray.svg" style="position:absolute;left:30px;top:209px;width:240px">'
    for k in range(9):
        o += f'<img src="../bakery/bakery-bun-baked.svg" style="position:absolute;left:{36 + k * 25.5}px;top:{208}px;width:26px">'
    o += '<img src="../bakery/bakery-steam.svg" style="position:absolute;left:60px;top:150px;width:28px"><img src="../bakery/bakery-steam.svg" style="position:absolute;left:214px;top:146px;width:28px">'
    o += '<img src="../bakery/bakery-loaf.svg" style="position:absolute;left:105px;top:250px;width:90px"></div>'
    o += '<h2>The map</h2><div class="note">The new sign, and the world map (now 18 spots, drawn by worldmap.py); the first ten are shown.</div><div class="grid">' + show('sign-bakery', 1.6)
    o += '<div class="card"><div style="position:relative;width:216px;height:456px;overflow:hidden"><img src="../ui/world-map.svg" style="width:216px;display:block">'
    names = ['clock', 'train', 'chocolate', 'castle', 'treetop', 'space', 'tea', 'harbour', 'carousel', 'bakery']
    for nm, (x, y) in zip(names, POS10):
        o += f'<img src="../ui/sign-{nm}.svg" style="position:absolute;left:{(x - 36) * .6}px;top:{(y - 84) * .6}px;width:{72 * .6}px">'
    return o + '</div><b>World map, ten spots</b></div></div>'


def main():
    b4.build(ITEMS10, {'bakery': WORLD}, {'bakery': scene}, {'bakery': WOOD},
             ' World 10 adds the group bakery (caddie Cheese in the chef\'s hat), ui/sign-bakery and a taller world map with a 10th spot, made by _src/bakery.py.',
             extra={'bakery': extra}, patch=patch)
    worldmap.main()


if __name__ == '__main__':
    main()
