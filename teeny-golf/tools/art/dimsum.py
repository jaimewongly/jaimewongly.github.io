# Teeny Golf art, world 11: Dim Sum Kitchen (brief: ../world11-brief.md). Run: python dimsum.py
# Writes only its own files (dimsum/*, ui/sign-dimsum.svg, the mock hole, its sheet page) and merges into manifest.json.
# Reused town drawings (copied as they are, resized, outline kept): Bento Box's dim sum set, bento-box/art/dimsum/*.svg.
# Leelee comes from the closet kit with her mustard ribbon bow (see _dump4.html).
import math, os, random, re
import golf
import batch4 as b4
import reuse, worldmap
from batch4 import *

N0 = len(b4.MINE)
add, bumper, BY = b4.add, b4.bumper, b4.BY
GRP = 'dimsum'
WORLD = dict(name='Dim Sum Kitchen', caddie='leelee', caddiePrefix='leelee-dimsum', flagCloth='#e8694f', floor='dimsum-floor', wall='dimsum-wall',
             prop='teacup', reused='bento-box/art/dimsum (har gow, custard bun, siu mai, egg tart, sesame ball)')
b4.WORLDS[GRP] = WORLD

STRAW, STRAW2, STRAW3 = '#ecdaa2', '#dcc684', '#cdb46c'
BAM, BAM2, BAM3 = '#b4cc74', '#d5e5a2', '#8aa94e'
TAN, TAN2, TAN3, TAN4 = '#d9a86c', '#e9c891', '#b98a52', '#f3deb0'
JADE, JADE2, JADE3 = '#6fbfa5', '#a5dcc8', '#4f9f86'
LRED, LRED2, LRED3, GOLD = '#e0574a', '#f08a7c', '#c2453a', '#f5c84c'
STEEL, STEEL2, STEEL3, IRON, CREAMD = '#c9ced6', '#eef1f5', '#9aa3b0', '#5a4a52', '#fff6e0'

FOOD = {n: reuse.load('bento-box', 'art', 'dimsum', n + '.svg') for n in ('har-gow', 'custard-buns', 'siu-mai', 'egg-tart', 'sesame-ball')}


def food(n, pid, x, y, w, outline=2):
    body, vb = FOOD[n]
    return reuse.place(body, vb, pid, x, y, w, outline, 4.5)


def bun(pid, x, y, w, outline=2):
    return reuse.crop(FOOD['custard-buns'][0], (7, 5, 90, 90), pid, x, y, w, outline, 4.5)


def floor(i):
    o = R(-1, -1, 122, 98, 0, STRAW, 0)
    for c in range(6):
        for r in range(4):
            x, y = 10 + 20 * c, 12 + 24 * r
            if (c + r) % 2:
                o += Ln(f'M{x - 6} {y - 4}h12M{x - 6} {y + 4}h12', 1.4, '#e3d093')
            else:
                o += Ln(f'M{x - 4} {y - 7}v14M{x + 4} {y - 7}v14', 1.4, '#e3d093')
    return o


def rail_straight(i):
    o = R(1, 2, 94, 14, 6, BAM, S) + Ln('M12 5.5H84', T, BAM2) + Ln('M32 2.6V15.4M64 2.6V15.4', 1.8, BAM3, BUTT)
    return o + R(4, 1.6, 6, 14.8, 2, TAN, T) + R(86, 1.6, 6, 14.8, 2, TAN, T) + Ln('M7 4.5V13.5M89 4.5V13.5', 1.1, TAN3)


def rail_corner(i):
    o = rope('M9 43V37A28 28 0 0 1 37 9H43', 10, BAM) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, BAM2)
    return o + G(Ln('M0 -5.2V5.2', 1.8, BAM3, BUTT), 'translate(17.2 17.2) rotate(45)')


def rail_end(i):
    return C(11, 11, 8.5, BAM, S) + C(11, 11, 4.6, 'none', 1.6, BAM3) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, BAM2)


def basket_top(cx, cy, r):
    """A steamer basket's rim from above."""
    return C(cx, cy, r, TAN, S) + C(cx, cy, r - 3, 'none', 1.2, TAN3) + C(cx, cy, r - 5.5, TAN2, T)


def cup(i):
    o = basket_top(30, 30, 28) + C(30, 30, 21, TAN4, 0) + C(30, 30, 17.5, 'none', 1.2, TAN2)
    for k, a in enumerate((-90, 30, 150)):
        x, y = 30 + 18 * math.cos(math.radians(a)), 30 + 18 * math.sin(math.radians(a))
        o += food('har-gow', f'{i}-hg{k}', round(x - 5.5, 2), round(y - 5.5, 2), 11, 1.3)
    return o + C(30, 30, 13, STRAW, S)


def steamer(i):
    o = basket_top(28, 28, 26) + C(28, 28, 20.5, '#e3bb7e', T)
    o += C(28, 28, 14, 'none', 1.3, TAN3) + C(28, 28, 8, 'none', 1.3, TAN3)
    for k in range(8):
        a = math.pi * k / 4 + (math.pi / 8)
        o += Ln(f'M{f(28 + 8 * math.cos(a))} {f(28 + 8 * math.sin(a))}L{f(28 + 14 * math.cos(a))} {f(28 + 14 * math.sin(a))}', 1.3, TAN3)
    for k in range(8):
        a = math.pi * k / 4
        o += Ln(f'M{f(28 + 14 * math.cos(a))} {f(28 + 14 * math.sin(a))}L{f(28 + 19.4 * math.cos(a))} {f(28 + 19.4 * math.sin(a))}', 1.3, TAN3)
    return o + C(28, 28, 4.2, TAN, S) + Ln('M13 20A17 17 0 0 1 21 12.5', 1.6, TAN4)


def vent(i):
    o = C(24, 24, 20, STEEL, S) + C(24, 24, 15, IRON, T) + Ln('M9.5 17A16 16 0 0 1 17 9.5', 1.6, STEEL2)
    o += ''.join(C(24 + 9 * math.cos(math.pi * k / 3), 24 + 9 * math.sin(math.pi * k / 3), 2.6, '#3f3238', 0) for k in range(6)) + C(24, 24, 2.6, '#3f3238', 0)
    return o + ''.join(C(24 + 17.6 * math.cos(a), 24 + 17.6 * math.sin(a), 1.1, STEEL3, 0) for a in (0.785, 2.356, 3.927, 5.498))


def vent_puff(i):
    o = P(wob(36, 36, 31, 29, 10, 0.2, 7), CREAMD, T, '#e3d2b0')
    o += Ln('M22 30Q26 20 37 20Q47 20 49 29', 2, '#f1e6cc') + Ln('M28 42Q32 48 40 46', 2, '#f1e6cc')
    return o + C(8, 12, 2.4, CREAMD, 1, '#e3d2b0') + C(64, 16, 1.8, CREAMD, 1, '#e3d2b0') + C(62, 60, 2.6, CREAMD, 1, '#e3d2b0')


def cart(i):
    o = ''.join(R(x, y, 14, 8, 3.5, IRON, S) for x in (14, 56) for y in (1, 43))
    o += rope('M8 14H3V38H8', 3, GOLD, 1.6)
    o += R(8, 6, 68, 40, 9, LRED, S) + Ln('M15 10.5H69', T, LRED2) + R(20, 13, 44, 26, 6, CREAMD, S) + Ln('M24 35.5H60', 1.4, '#ecdcb8')
    return o + C(14, 26, 2, GOLD, 1) + C(70, 26, 2, GOLD, 1)


def track(i):
    o = ''.join(R(x - 2.5, 2, 5, 16, 1.5, '#c9a06a', 0) for x in (12, 36, 60, 84))
    for y in (5.5, 14.5):
        o += Ln(f'M0 {y}H96', 4.6, OL, BUTT) + Ln(f'M0 {y}H96', 1.6, STEEL, BUTT)
    return o


def chopsticks(i):
    o = ''
    for sy in (1, -1):
        y = 10 + sy * 3.4
        d = f'M4 {y - 2.4}H106Q114 {y - 1.2} 114 {y}Q114 {y + 1.2} 106 {y + 1.2}L4 {y + 2.4}Q1.6 {y} 4 {y - 2.4}Z'
        o += P(d, TAN2, S) + P(f'M4 {y - 2.4}H30V{y + 2.2}L4 {y + 2.4}Q1.6 {y} 4 {y - 2.4}Z', LRED, S) + Ln(f'M34 {y - 0.8}H98', 1, TAN4)
    return o + C(10, 10, 4.2, GOLD, S) + C(9, 9, 1.2, '#ffe9a3', 0)


def header(i):
    o = Ln('M15 9q-3 -3 0 -6M29 9q3 -3 0 -6', 1.8, '#e3d2b0')
    o += R(6, 24, 32, 15, 4, TAN, S) + Ln('M6.5 31.5H37.5', 1.4, TAN3, BUTT) + Ln('M10 27.5H34', 1.2, TAN4)
    return o + P('M5 24Q22 6 39 24Z', TAN2, S) + Ln('M12 19Q17 14 22 13', 1.4, TAN4) + C(22, 13, 3.2, TAN, S)


def teapot(i):
    o = rope('M10 20Q2 20 3 12', 3, JADE3, 1.6) + P('M34 14L45 16.5V23.5L34 26Z', JADE, S)
    o += C(22, 20, 15, JADE, S) + Ln('M11 15A12 12 0 0 1 17.5 9.5', 1.8, JADE2) + C(22, 20, 8.5, JADE2, T) + C(22, 20, 3.2, GOLD, T)
    return o


def sauce(i):
    return C(14, 14, 12, CREAMD, S) + C(14, 14, 8, '#6b3a22', T) + Ln('M9.5 12A5 5 0 0 1 13 9.2', 1.3, '#9a5c3a') + C(17.5, 16.5, 1.2, '#fff6e0', 0)


def lantern(i):
    o = Ln('M18 2V9', 1.8) + R(12, 8, 12, 5, 2, GOLD, T) + E(18, 27, 14, 15.5, LRED, S)
    o += Ln('M12 15.5Q7.5 27 12 38.5M24 15.5Q28.5 27 24 38.5M18 13V41', 1.3, LRED3) + Ln('M8.5 21Q10 16 13.5 14', 1.6, LRED2)
    return o + R(12, 41, 12, 4.6, 2, GOLD, T) + Ln('M18 46V51M15 46V49.5M21 46V49.5', 1.6, GOLD)


def wall(i):
    rnd = random.Random(17)
    o = R(0, 0, 360, 780, 0, '#a8d4bb', 0)
    for k in range(60):
        x, y = 20 + 40 * (k % 9) + (20 if (k // 9) % 2 else 0), 30 + 56 * (k // 9) + 185
        if y < 760 and x < 350:
            o += C(x, y, 7, 'none', 1.8, '#98c8ad') + RC(x, y, 5, 5, 1, '#98c8ad', 0)
    for sy, items in ((172, ((40, 3), (96, 0), (150, 2), (212, 0), (266, 4), (322, 0))), (768, ((60, 2), (130, 0), (200, 3), (270, 0), (330, 2)))):
        for x, n in items:
            if n == 0:
                o += G(teapot(i), f'translate({x - 20} {sy - 34}) scale(0.9)')
            else:
                for k in range(n):
                    y = sy - 12 - 11 * k
                    o += R(x - 18, y, 36, 11, 3.5, TAN, S) + Ln(f'M{x - 17} {y + 5.5}H{x + 17}', 1.1, TAN3, BUTT)
                y = sy - 12 - 11 * (n - 1)
                o += P(f'M{x - 19} {y}Q{x} {y - 13} {x + 19} {y}Z', TAN2, S) + C(x, y - 7.4, 2.6, TAN, T)
        o += R(-4, sy, 368, 9, 3, '#b9814f', S) + Ln(f'M4 {sy + 3}H356', 1.2, '#d9ad6e')
    return o


# ------------------------------------------------------------------ the win (front-on)
def fbasket(x, y, w, h):
    return (R(x, y, w, h, 7, TAN, 2.6) + Ln(f'M{x + 0.5} {y + h * .34}H{x + w - 0.5}M{x + 0.5} {y + h * .68}H{x + w - 0.5}', 1.6, TAN3, BUTT)
            + Ln(f'M{x + 8} {y + h * .17}H{x + w - 8}', 1.6, TAN4) + ''.join(R(x + w * k - 2.5, y + 1.3, 5, h - 2.6, 1, TAN3, 0) for k in (0.25, 0.75)))


def flid(cx, y, w):
    """A lid with its rim bottom at y."""
    return (P(f'M{cx - w / 2 + 4} {y - 5}Q{cx} {y - 34} {cx + w / 2 - 4} {y - 5}Z', TAN2, 2.6) + Ln(f'M{cx - w * .28} {y - 14}Q{cx - w * .12} {y - 21} {cx} {y - 22}', 1.8, TAN4)
            + R(cx - w / 2, y - 8, w, 8, 4, TAN, 2.6) + R(cx - 7, y - 25, 14, 7, 3.5, TAN, 2.6))


def tower(i):
    o = ''
    for k in range(4):
        o += fbasket(22, 178 - 42 * k, 116, 40)
    return o + flid(80, 52, 124) + R(10, 212, 140, 8, 4, '#b9814f', 2.6)


def basket_open(i):
    o = food('siu-mai', i + '-a', 10, 2, 38, 2.4) + bun(i + '-b', 43, 0, 36, 2.4) + food('har-gow', i + '-c', 74, 2, 38, 2.4)
    return o + fbasket(4, 26, 112, 32)


def tea_cup(i):
    o = P('M4 6H32L28 24Q18 29 8 24Z', CREAMD, S) + E(18, 6.5, 14, 4.2, '#d9b25a', S) + Ln('M9 6.2Q14 4.6 19 4.6', 1.1, '#ecd08a')
    return o + Ln('M6.2 13Q18 17 29.8 13', 2.4, JADE) + R(11, 24.5, 14, 4, 2, CREAMD, T)


def steam(i):
    d = 'M18 55C8 46 28 38 18 29C9 21 26 15 18 6'
    return f'<path d="{d}" fill="none" stroke="#e3d2b0" stroke-width="9.4"/><path d="{d}" fill="none" stroke="#fffdf6" stroke-width="6.6"/>'


SRC = 'copied from Bento Box (bento-box/art/dimsum/{}), resized, outline kept'
add(GRP, 'dimsum-floor', 'Bamboo mat floor (tile)', 120, 96, floor, [0, 0], 'tiles both ways; a calm weave')
add(GRP, 'dimsum-rail-straight', 'Bamboo pole rail, straight', 96, 18, rail_straight, [0, 9], 'butt pieces end to end; a binding sits at each end')
add(GRP, 'dimsum-rail-corner', 'Bamboo pole rail, rounded corner', 44, 44, rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(GRP, 'dimsum-rail-end', 'Bamboo knob, end cap', 22, 22, rail_end)
add(GRP, 'dimsum-cup', 'Open steamer basket (under the hole)', 60, 60, cup, note='the kit cup sits in the middle; the hole is 26 across. The three little har gow are ' + SRC.format('har-gow.svg'))
bumper(GRP, 'dimsum-steamer', 'Steamer basket, lid on', 56, 56, steamer, 'seen from above; bumper radius 22', w2=64)
add(GRP, 'dimsum-vent', 'Steam vent', 48, 48, vent, note='a grate of radius 20 in the worktop; flat, the ball rolls over it')
add(GRP, 'dimsum-vent-puff', 'Steam puff over the vent', 72, 72, vent_puff, note='one soft cream puff, no glow; show for about half a second, growing a little', bg=TAN)
add(GRP, 'dimsum-cart', 'Tea cart', 84, 52, cart, note='from above; the ball rides in the cream tray (the middle 40 x 24); the handle is on the left')
add(GRP, 'dimsum-track', 'Cart track (tile)', 96, 20, track, [0, 10], 'tiles along its length (the ties repeat every 24)')
add(GRP, 'dimsum-chopsticks', 'Chopsticks (sweeping arm)', 120, 20, chopsticks, [10, 10], 'turns about the gold pivot at the thick end')
bumper(GRP, 'dimsum-dumpling', 'Har gow bumper', 36, 32, lambda i: food('har-gow', i, 2, 0, 32), 'bumper radius 14; ' + SRC.format('har-gow.svg'), w2=42)
bumper(GRP, 'dimsum-bun', 'Custard bun bumper', 36, 36, lambda i: bun(i, 3.5, 3.5, 29), 'bumper radius 14; ' + SRC.format('custard-buns.svg'), w2=42)
add(GRP, 'dimsum-header', 'Header ornament: tiny steamer', 44, 44, header, [22, 40], bg='none')
add(GRP, 'dimsum-wall', 'Kitchen wall with shelves (background)', 360, 780, wall, [0, 0], 'fills the screen behind the course')
add(GRP, 'dimsum-teapot', 'Teapot (decor)', 48, 40, teapot, note='from above')
add(GRP, 'dimsum-sauce', 'Dish of soy sauce (decor)', 28, 28, sauce)
add(GRP, 'dimsum-lantern', 'Red paper lantern (decor)', 36, 52, lantern, [18, 4], 'hangs from the anchor; a gentle sway is nice')
WINBG = '#f6ead0'
add(GRP, 'dimsum-tower', 'Steamer tower (the win)', 160, 220, tower, [80, 220], 'front view, lids shut: four baskets and a lid', bg=WINBG)
add(GRP, 'dimsum-basket-open', 'Steamer basket, open (the win)', 120, 60, basket_open, [60, 58],
    'front view; the siu mai, custard bun and har gow peeking out are ' + SRC.format('siu-mai.svg, custard-buns.svg, har-gow.svg'), bg=WINBG)
add(GRP, 'dimsum-lid', 'Basket lid (the win)', 124, 30, lambda i: G(flid(62, 28, 124), 'translate(0 0)'), [62, 28], 'flies up and off', bg=WINBG)
add(GRP, 'dimsum-steam', 'Steam (the win)', 36, 60, steam, [18, 58], 'let it rise and fade', bg=TAN)
add(GRP, 'dimsum-tea-cup', 'Teacup for the toast', 36, 30, tea_cup, [18, 28], bg=WINBG)

EMB = food('har-gow', 'sign-dimsum-hg', 18, 17, 36, 2.5)
add('ui', 'sign-dimsum', 'World sign: Dim Sum Kitchen', 72, 88, golf.sign(EMB, '#a9dcc6'), [36, 84],
    'no locks, no stars; the har gow is ' + SRC.format('har-gow.svg'), bg='none')

K = b4.K


def held_cup(x, y, side):
    o = f'<path d="M-17 -34H17L13 -8Q0 -2 -13 -8Z" fill="#fff6e0" {K}/><ellipse cx="0" cy="-34" rx="17" ry="5.5" fill="#d9b25a" {K}/>'
    o += '<path d="M-14.6 -22Q0 -17 14.6 -22" fill="none" stroke="#6fbfa5" stroke-width="4"/>'
    o += '<path d="M-6 -44q-4 -6 0 -11M6 -44q4 -6 0 -11" fill="none" stroke="#e3d2b0" stroke-width="3.2" stroke-linecap="round"/>'
    return G(o, f'translate({x} {y - 6})')


b4.caddie(GRP, 'leelee', 'leelee-dimsum', -1, held_cup, paw='#5e5359')
b4.face_box(GRP, 'leelee', 'leelee-dimsum', (-17, -13, 234))
ITEMS = b4.MINE[N0:]


def scene():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['dimsum-wall']['fn']('w')
    o += g('dimsum-lantern', 30, 196) + g('dimsum-lantern', 330, 196) + g('dimsum-teapot', 30, 420, 0, 0.9) + g('dimsum-sauce', 332, 360) + g('dimsum-sauce', 30, 600)
    o += tiles('dimsum-floor', 'sc-dim', d)
    o += '<g clip-path="url(#sc-dim)">' + ''.join(g('dimsum-track', x, 336) for x in (60, 156, 252)) + '</g>'
    o += rope(d, 10, BAM) + ''.join(R(x - 7.4, y - 3, 14.8, 6, 2, TAN, T) for x in (60, 300) for y in (290, 450, 610))
    o += g('dimsum-cart', 132, 336)
    o += g('dimsum-cup', 244, 250) + g('cup', 244, 250) + g('flag', 244, 250, col=WORLD['flagCloth'])
    o += g('dimsum-steamer', 108, 258) + g('dimsum-vent', 250, 420) + g('dimsum-vent-puff', 250, 420, 0, 0.8)
    o += g('dimsum-chopsticks', 150, 478, -28) + g('dimsum-dumpling', 100, 420) + g('dimsum-bun', 108, 560) + g('dimsum-dumpling', 262, 540, 12)
    o += g('dimsum-steamer', 236, 620, 0, 0.9) + g('dimsum-bun', 180, 590)
    return o + g('tee-mat', 150, 676) + g('aim-dots', 150, 660, 5) + g('ball', 150, 676)


def extra(show):
    o = '<h2>The win: the steamer tower</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:330px;height:270px;margin:0 auto;background:{WINBG};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    o += '<img src="../dimsum/dimsum-tower.svg" style="position:absolute;left:14px;top:36px;width:160px">'
    o += '<img src="../dimsum/dimsum-basket-open.svg" style="position:absolute;left:190px;top:196px;width:120px">'
    o += '<img src="../dimsum/dimsum-lid.svg" style="position:absolute;left:192px;top:120px;width:124px;transform:rotate(-12deg)">'
    o += '<img src="../dimsum/dimsum-steam.svg" style="position:absolute;left:232px;top:146px;width:30px">'
    o += '<img src="../dimsum/dimsum-tea-cup.svg" style="position:absolute;left:236px;top:40px;width:36px"></div>'
    return o + '<h2>The map sign</h2><div class="grid">' + show('sign-dimsum', 1.6) + '</div>'


def main():
    b4.build(ITEMS, {GRP: WORLD}, {GRP: scene}, {GRP: STRAW},
             ' World 11 adds the group dimsum (caddie Leelee, ids leelee-dimsum-*) and ui/sign-dimsum, made by _src/dimsum.py; '
             'its dim sum are copied from Bento Box.', extra={GRP: extra})
    worldmap.main()


if __name__ == '__main__':
    main()
