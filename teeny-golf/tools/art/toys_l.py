# Teeny Golf art, world 12: Plushie Toy Shop (brief: ../world12-brief.md). Run: python toys.py
# Writes only its own files (toys/*, ui/sign-toys.svg, the mock hole, its sheet page) and merges into manifest.json.
# Reused town drawings (copied as they are, resized, outline kept):
#   - the Stuffy Sort plushies, stuffy-sort/js/plushies.js (Jingles, Gator and Mochi as bumpers and on the shelves;
#     Snowball's head for the jack-in-the-box);
#   - the wooden block look (rounded block, wavy grain) follows Tiki Getaway's block(), toy-box/js/art.js;
#   - the rocking horse is Teeny Golf's own carousel horse (batch4.py) on rockers.
import json, math, os, random, re
import golf
import batch4 as b4
import reuse, worldmap
from batch4 import *

N0 = len(b4.MINE)
add, bumper, BY = b4.add, b4.bumper, b4.BY
GRP = 'toys'
WORLD = dict(name='Plushie Toy Shop', caddie='tumble', caddiePrefix='tumble-toys', flagCloth='#6fb1e6', floor='toys-floor', wall='toys-wall',
             prop='toy block', reused='stuffy-sort/js/plushies.js (Jingles, Gator, Mochi, Snowball); block look from toy-box/js/art.js')
b4.WORLDS[GRP] = WORLD

TOM, TOM2, TOM3 = '#ee6a5a', '#f79a8c', '#cf5446'
BUT, BUT2, BUT3 = '#ffd95a', '#ffeb9e', '#eab93a'
SKY, SKY2, SKY3 = '#7fb6e8', '#b5d6f4', '#5f98cf'
MINT, MINT2, MINT3 = '#8fd6b0', '#c4ecd6', '#68b990'
WOODT, WOODT2, WOODT3, CREAMT = '#e3b877', '#f2d39f', '#c79752', '#fff6e0'
FELT, FELT2 = '#d3ecd9', '#b9dcc3'
STEEL, STEEL2, STEEL3 = '#c9ced6', '#eef1f5', '#9aa3b0'

_js = open(os.path.join(reuse.CODE, 'stuffy-sort', 'js', 'plushies.js'), encoding='utf-8').read()
PLUSH = json.loads(_js[_js.index('window.PLUSH = {') + 15:_js.rindex('}') + 1])
BOWS = {'jingles': TOM, 'gator': BUT, 'lenteja': SKY, 'snowball': TOM}
WHO = {'a': 'jingles', 'b': 'gator', 'c': 'lenteja'}


def plush(who, pid, x, y, w, outline):
    """A whole Stuffy Sort plushie, w wide (its box is 268 x 306). outline: the width its 10-unit under-outline ends up."""
    body, vb = reuse.inner(PLUSH[who].replace('@BOW@', BOWS[who]))
    return reuse.place(body, vb, pid, x, y, w, outline, 10)


def plush_head(who, pid, x, y, w, outline):
    body, vb = reuse.inner(PLUSH[who].replace('@BOW@', BOWS[who]))
    return reuse.crop(body, (14, 16, 172, 148), pid, x, y, w, outline, 10)


def floor(i):
    o = R(-1, -1, 122, 98, 0, FELT, 0)
    for x, y in ((20, 18), (80, 14), (50, 46), (106, 54), (18, 72), (74, 80)):
        o += Ln(f'M{x - 3} {y}h6M{x} {y - 3}v6', 1.5, FELT2)
    return o + ''.join(C(x, y, 1.5, FELT2, 0) for x, y in ((48, 14), (104, 22), (22, 44), (78, 48), (46, 78), (106, 86)))


COLS = [(TOM, TOM2), (BUT, BUT2), (SKY, SKY2), (MINT, MINT2)]


def rail_straight(i):
    return ''.join(R(24 * k + 1, 2, 22, 14, 4.5, c, S) + Ln(f'M{24 * k + 6} 5.5H{24 * k + 18}', T, h) for k, (c, h) in enumerate(COLS))


def rail_corner(i):
    o = rope('M9 43V37A28 28 0 0 1 37 9H43', 10, WOODT) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, WOODT2)
    return o + G(Ln('M0 -5.2V5.2', 1.6, WOODT3, BUTT), 'translate(17.2 17.2) rotate(45)')


def rail_end(i):
    return C(11, 11, 8.5, TOM, S) + C(11, 11, 3.4, BUT, T) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, TOM2)


def cup(i):
    return (C(30, 30, 28, TOM, S) + Ln('M9 22A23 23 0 0 1 21 10', 1.8, TOM2) + C(30, 30, 23, BUT, T) + C(30, 30, 18, SKY, T) + Ln('M17.5 25A13.5 13.5 0 0 1 25 17.5', 1.4, SKY2)
            + C(30, 30, 13, FELT, S))


def jack(i):
    o = rope('M44 24H47', 3, STEEL, 1.6) + C(46, 30, 3, TOM, T) + Ln('M46 24V28', 2.2)
    o += R(4, 4, 38, 40, 7, SKY, S) + R(8.5, 8.5, 29, 31, 4, 'none', 1.3, 0, SKY2) + P(star(23, 24.6, 9, 5, 0.5), BUT, T)
    return o + ''.join(C(x, y, 1.4, SKY3, 0) for x in (11, 35) for y in (11, 37))


def jack_up(i):
    o = R(8, 10, 40, 40, 7, SKY, S) + R(13, 15, 30, 30, 4, SKY3, T) + P('M6 12H50L46 4H10Z', SKY2, S)
    return o + plush_head('snowball', i, 6, 9.5, 44, 3.6)


def windup(step):
    def fn(i):
        fa, fb = ((30, 5.5), (24, 35.5)) if not step else ((24, 5.5), (30, 35.5))
        o = E(fa[0], fa[1], 5, 3.4, '#f59a3c', T, -20) + E(fb[0], fb[1], 5, 3.4, '#f59a3c', T, 20)
        o += P('M38 16.5L44 20.5L38 24.5Z', '#f59a3c', T)
        o += E(19, 20.5, 15, 13, BUT, S) + P('M5.4 26A15 13 0 0 0 28 31A17 15 0 0 1 5.4 26Z', BUT3, 0) + E(19, 20.5, 15, 13, 'none', S)
        o += E(16, 11.5, 6.5, 3.4, BUT2, T, -12) + E(16, 29.5, 6.5, 3.4, BUT2, T, 12)
        o += C(31, 20.5, 9, BUT, S) + C(33.5, 17, 1.2, OL, 0) + C(33.5, 24, 1.2, OL, 0) + E(31, 14.6, 1.6, 1, '#ffb0c0', 0) + E(31, 26.4, 1.6, 1, '#ffb0c0', 0)
        o += Ln('M14 20.5H7', 3.6) + Ln('M14 20.5H7', 1.4, STEEL)
        return o + C(5.5, 17, 3.2, STEEL, T) + C(5.5, 24, 3.2, STEEL, T) + C(5.5, 17, 1, FELT, 0) + C(5.5, 24, 1, FELT, 0) + C(14.5, 20.5, 2, STEEL3, 1)
    return fn


def grain(x0, x1, ys, col):
    return ''.join(Ln(f'M{x0} {y}q{(x1 - x0) / 8} -2 {(x1 - x0) / 4} 0t{(x1 - x0) / 4} 0t{(x1 - x0) / 4} 0t{(x1 - x0) / 4} 0', 1.3, col) for y in ys)


def block(i):
    return (R(2, 2, 36, 36, 8, BUT, S) + R(7, 7, 26, 26, 5, CREAMT, T) + Ln('M14 27.5L20 12.5L26 27.5M16.6 22H23.4', 3.2, TOM)
            + Ln('M8 5H20', 1.3, BUT2))


def plank(i):
    return (R(2, 2, 116, 36, 9, WOODT, S) + grain(14, 106, (12, 20, 28), WOODT3) + Ln('M12 6.5H108', T, WOODT2) + C(10, 20, 2, WOODT3, 0) + C(110, 20, 2, WOODT3, 0))


def ball_pit(i):
    rnd = random.Random(12)
    o = P(wob(60, 45, 57, 42, 12, 0.08, 6), '#fdf3d6', T, '#ead9b0')
    cols = [TOM2, BUT, SKY, MINT, BUT2, SKY2]
    for k in range(26):
        a = 2 * math.pi * k / 26 + rnd.uniform(-0.08, 0.08)
        rr = rnd.uniform(0.76, 0.88)
        o += C(60 + 54 * rr * math.cos(a), 45 + 39 * rr * math.sin(a), rnd.uniform(4, 5.4), cols[k % 6], 1.1)
    return o


def header(i):
    return (G(R(-13, -13, 26, 26, 6, SKY, S) + R(-9, -9, 18, 18, 3.5, CREAMT, T) + P(star(0, 0.5, 6.5, 5, 0.5), BUT, T), 'translate(22 24) rotate(-10)')
            + C(36, 9, 4, TOM, T))


def shelf_board(y):
    return R(-4, y, 368, 9, 3, WOODT3, S) + Ln(f'M4 {y + 3}H356', 1.2, WOODT2)


def toy_box(x, y, w, h, col, hi):
    return R(x, y - h, w, h, 4, col, S) + R(x + 4, y - h + 4, w - 8, h - 8, 2.5, CREAMT, T) + C(x + w / 2, y - h / 2, min(w, h) / 5, hi, T)


def wall(i):
    o = R(0, 0, 360, 780, 0, '#f6e4c0', 0)
    for k in range(40):
        x, y = 30 + 60 * (k % 6) + (30 if (k // 6) % 2 else 0), 40 + 50 * (k // 6) + 190
        if y < 770:
            o += P(star(x, y, 5, 5, 0.5), '#efd6a6', 0)
    row = (('jingles', 34), ('gator', 104), ('lenteja', 180), ('snowball', 254), ('jingles', 326))
    for sy, sc in ((172, 54), (768, 54)):
        for k, (who, x) in enumerate(row):
            if k % 2 == 0 or sy == 172:
                o += plush(who, f'{i}-p{sy}-{k}', x - sc / 2, sy - sc * 306 / 268 + 4.6, sc, 3.4)
        o += shelf_board(sy)
    for sy in (320, 470, 620):
        o += toy_box(4, sy, 40, 34, TOM, BUT) + toy_box(318, sy, 38, 30, SKY, MINT)
        o += shelf_board(sy)
    return o


def boxed_train(i):
    o = R(2, 2, 52, 36, 6, SKY, S) + R(7, 7, 42, 26, 3.5, CREAMT, T)
    o += R(14, 16, 22, 11, 3, TOM, T) + R(30, 11, 9, 16, 2.5, TOM, T) + R(16.5, 11.5, 5, 5, 1.2, '#5a4a52', T) + R(32, 14, 4.6, 4.6, 1, SKY2, 1)
    return o + C(19, 28, 3.4, BUT, T) + C(27, 28, 3.4, BUT, T) + C(35.5, 28, 3.4, BUT, T)


def rocking_horse(i):
    o = Ln('M6 38Q30 54 54 38', 7.4) + Ln('M6 38Q30 54 54 38', 3.4, TOM)
    return o + G(b4.horse('#e6ad6c', '#cf9150', '#8a5a3c', SKY, SKY2, with_pole=False)(i), 'translate(4 0) scale(1.02)')


def fblock(x, y, col, hi, mark):
    return R(x, y, 20, 20, 4.5, col, S) + R(x + 3.6, y + 3.6, 12.8, 12.8, 2.5, CREAMT, 1.2) + mark(x + 10, y + 10)


def block_stack(i):
    o = fblock(2, 30, SKY, SKY2, lambda x, y: P(star(x, y + 0.4, 4.6, 5, 0.5), BUT, 1.1))
    o += fblock(22, 30, TOM, TOM2, lambda x, y: C(x, y, 3.6, MINT, 1.1))
    return o + G(fblock(-10, -10, BUT, BUT2, lambda x, y: P(f'M{x} {y - 4}L{x + 4.2} {y + 3.4}H{x - 4.2}Z', SKY, 1.1)), 'translate(21 20) rotate(-6)')


# ------------------------------------------------------------------ the win (front-on)
def shelf(i):
    o = P('M34 34V20H48Q46 32 34 34Z', WOODT3, S) + P('M266 34V20H252Q254 32 266 34Z', WOODT3, S)
    return o + R(4, 14, 292, 12, 5, WOODT, S) + Ln('M12 18H288', T, WOODT2) + grain(40, 260, (22.5,), WOODT3)


def bow(i):
    o = P('M17 15L11 26L16.5 23.5L20 27L22 17Z', TOM, S) + P('M23 15L29 26L23.5 23.5L20 27L18 17Z', TOM, S)
    o += P('M20 14C14 3 4 3 3 9C2 15 5 22 10 21C14 20 18 17 20 14Z', TOM, S) + P('M20 14C26 3 36 3 37 9C38 15 35 22 30 21C26 20 22 17 20 14Z', TOM, S)
    return o + Ln('M7 9q4 -2 7 2M33 9q-4 -2 -7 2', T, TOM2) + R(16, 9.5, 8, 9, 3.2, TOM3, S)


def jack_big(i):
    o = P('M14 96L2 62L30 56L40 92Z', SKY2, 2.6) + Ln('M12 70L28 66', 1.6, SKY)
    zig = 'M50 98L38 90L62 84L38 76L62 70L44 64'
    o += f'<path d="{zig}" fill="none" stroke="{OL}" stroke-width="8"/><path d="{zig}" fill="none" stroke="{STEEL}" stroke-width="3.6"/>'
    o += plush_head('snowball', i, 12, 2, 76, 5)
    o += rope('M88 118H95', 4, STEEL, 2) + C(95, 128, 4.6, TOM, 2.2) + Ln('M95 118V124', 3)
    o += R(14, 92, 72, 56, 9, SKY, 2.6) + R(21, 99, 58, 42, 5, 'none', 1.6, 0, SKY2) + P(star(50, 120.6, 13, 5, 0.5), BUT, 2.2)
    return o + ''.join(C(x, y, 1.8, SKY3, 0) for x in (25, 75) for y in (103, 137))


def felt_star(i):
    return P(star(10, 10.6, 9, 5, 0.52), BUT, T) + dash(P(star(10, 10.6, 5.4, 5, 0.52), 'none', 0.9, BUT3), '1.6 1.8')


SRC = 'copied from Stuffy Sort (stuffy-sort/js/plushies.js, {}), resized, outline kept'
add(GRP, 'toys-floor', 'Felt play-mat floor (tile)', 120, 96, floor, [0, 0], 'tiles both ways; a few stitched crosses and dots')
add(GRP, 'toys-rail-straight', 'Toy block rail, straight', 96, 18, rail_straight, [0, 9], 'four chunky blocks; butt pieces end to end')
add(GRP, 'toys-rail-corner', 'Wooden rail, rounded corner', 44, 44, rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(GRP, 'toys-rail-end', 'Round knob, end cap', 22, 22, rail_end)
add(GRP, 'toys-cup', 'Stacking-ring toy (under the hole)', 60, 60, cup, note='the kit cup sits in the middle; the hole is 26 across')
add(GRP, 'toys-jack', 'Jack-in-the-box, lid shut', 48, 48, jack, note='flat: the ball rolls over it; the crank is on the right')
add(GRP, 'toys-jack-up', 'Jack-in-the-box, popped up', 56, 56, jack_up, note='a bouncy bumper of radius 20 while up; the plush bear head is ' + SRC.format('Snowball'))
add(GRP, 'toys-windup', 'Wind-up duckling', 44, 40, windup(False), note='from above, beak to the right, key on its back; a moving bumper of radius 14')
add(GRP, 'toys-windup-step', 'Wind-up duckling, step', 44, 40, windup(True), note='the feet swapped: flip between the two frames as it toddles')
add(GRP, 'toys-block', 'Toy block with a letter', 40, 40, block, note="a solid 40 x 40 block; the rounded block look follows Tiki Getaway's (toy-box/js/art.js)")
add(GRP, 'toys-plank', 'Toy plank (wall)', 120, 40, plank, note='a solid wall; safe to stretch along its length')
add(GRP, 'toys-ball-pit', 'Ball pit (slow patch)', 120, 90, ball_pit, note='stretch to fit: the balls sit round the soft edge and the middle is plain')
for k, who in WHO.items():
    bumper(GRP, f'toys-plush-{k}', f'Plushie bumper: {who.capitalize()}', 40, 40, (lambda who: lambda i: plush(who, i, 2.5, 0.4, 35, 3.4))(who),
           'very bouncy, radius 16; ' + SRC.format(who.capitalize()), w2=46)
add(GRP, 'toys-header', 'Header ornament: toy block', 44, 44, header, [22, 40], bg='none')
add(GRP, 'toys-wall', 'Toy-shop shelves (background)', 360, 780, wall, [0, 0], 'fills the screen behind the course; the shelf plushies are ' + SRC.format('Jingles, Gator, Mochi, Snowball'))
add(GRP, 'toys-boxed-train', 'Boxed toy train (decor)', 56, 40, boxed_train)
add(GRP, 'toys-rocking-horse', 'Rocking horse (decor)', 60, 50, rocking_horse, [30, 48], "Teeny Golf's own carousel horse on rockers")
add(GRP, 'toys-block-stack', 'Stack of blocks (decor)', 44, 52, block_stack, [22, 50])
WINBG = '#fbefd6'
add(GRP, 'toys-shelf', 'Shop shelf (the win)', 300, 40, shelf, [150, 36], 'front view; plushies sit with their anchors on y 14 of its box (the board top)', bg=WINBG)
for k, who in WHO.items():
    add(GRP, f'toys-plush-big-{k}', f'Plushie, sitting: {who.capitalize()} (the win)', 64, 72, (lambda who: lambda i: plush(who, i, 1, 0.5, 62, 5))(who), [32, 70],
        SRC.format(who.capitalize()), bg=WINBG)
add(GRP, 'toys-bow', 'Gift bow (the win)', 40, 28, bow, bg=WINBG)
add(GRP, 'toys-jack-big', 'Big jack-in-the-box, popped up (the win)', 100, 150, jack_big, [50, 150], 'the plush bear head is ' + SRC.format('Snowball'), bg=WINBG)
add(GRP, 'toys-star', 'Felt star (the win)', 20, 20, felt_star, bg=WINBG)

add('ui', 'sign-toys', 'World sign: Plushie Toy Shop', 72, 88, golf.sign(plush_head('jingles', 'sign-toys-p', 15.5, 17, 41, 4.2), '#b5d6f4'), [36, 84],
    'no locks, no stars; the plushie is ' + SRC.format('Jingles'), bg='none')

K = b4.K


def held_block(x, y, side):
    o = f'<rect x="-22" y="-52" width="44" height="44" rx="10" fill="{BUT}" {K}/><rect x="-14" y="-44" width="28" height="28" rx="5" fill="{CREAMT}" stroke="#7a4e32" stroke-width="2.6"/>'
    o += f'<path d="{star(0, -29.4, 10, 5, 0.5)}" fill="{TOM}" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/>'
    return G(o, f'translate({x} {y}) rotate({8 * side})')


b4.caddie(GRP, 'tumble', 'tumble-toys', -1, held_block, paw='#7e7896')
b4.face_box(GRP, 'tumble', 'tumble-toys', (-17, -13, 234))
ITEMS = b4.MINE[N0:]


def scene():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['toys-wall']['fn']('w')
    o += g('toys-rocking-horse', 30, 420, 0, 0.9) + g('toys-block-stack', 332, 420) + g('toys-boxed-train', 30, 560, 0, 0.9)
    o += tiles('toys-floor', 'sc-toys', d)
    o += '<clipPath id="sc-toys-r"><rect x="50" y="182" width="260" height="538" rx="26"/></clipPath>'
    o += rope(d, 10, WOODT)
    for y in (236, 332, 428, 524, 620):
        o += g('toys-rail-straight', 60, y, 90, 0.92) + g('toys-rail-straight', 300, y, 90, 0.92)
    o += g('toys-cup', 244, 250) + g('cup', 244, 250) + g('flag', 244, 250, col=WORLD['flagCloth'])
    o += g('toys-ball-pit', 124, 262, 0, 0.82) + g('toys-jack-up', 110, 370) + g('toys-jack', 250, 372) + g('toys-plank', 196, 450, 0, 0.8)
    o += g('toys-windup', 110, 500) + g('toys-plush-a', 250, 520) + g('toys-plush-b', 104, 590) + g('toys-plush-c', 250, 620) + g('toys-block', 180, 590, 8, 0.9)
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, -4) + g('ball', 180, 676)


def extra(show):
    o = '<h2>The win: the shelves fill up</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:330px;height:300px;margin:0 auto;background:{WINBG};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    for row, top in ((0, 84), (1, 204)):
        o += f'<img src="../toys/toys-shelf.svg" style="position:absolute;left:15px;top:{top}px;width:300px">'
        for k in range(4 if row == 0 else 2):
            o += f'<img src="../toys/toys-plush-big-{"abc"[k % 3]}.svg" style="position:absolute;left:{30 + k * 70}px;top:{top + 14 - 70}px;width:64px">'
    o += '<img src="../toys/toys-bow.svg" style="position:absolute;left:42px;top:10px;width:40px">'
    o += '<img src="../toys/toys-jack-big.svg" style="position:absolute;left:200px;top:140px;width:100px">'
    o += '<img src="../toys/toys-star.svg" style="position:absolute;left:150px;top:20px;width:20px"><img src="../toys/toys-star.svg" style="position:absolute;left:286px;top:60px;width:20px"></div>'
    return o + '<h2>The map sign</h2><div class="grid">' + show('sign-toys', 1.6) + '</div>'


def main():
    b4.build(ITEMS, {GRP: WORLD}, {GRP: scene}, {GRP: FELT},
             ' World 12 adds the group toys (caddie Tumble, ids tumble-toys-*) and ui/sign-toys, made by _src/toys.py; '
             'its plushies are copied from Stuffy Sort.', extra={GRP: extra})
    worldmap.main()


if __name__ == '__main__':
    main()
