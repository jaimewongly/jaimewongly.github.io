# Teeny Golf art, batch 4: Carousel (fairground) and Space. Run: python batch4.py
# It imports golf.py for the helpers and the shared kit only. It writes ONLY its own files (carousel/, space/, the two
# mock holes and three sheet pages) and MERGES its items into manifest.json; it never rebuilds another artist's pieces.
# If another generator rewrites manifest.json and drops these groups, run this again: the merge is repeatable.
import json, math, os, random, re, time
import golf
from golf import *

HERE, ART = golf.HERE, golf.ART
MINE = []                                   # this batch's items only
BY = {it['id']: it for it in golf.ITEMS}    # the kit pieces, for the mock holes
WORLDS = {
    'carousel': dict(name='Carousel', caddie='daisy', caddiePrefix='daisy', flagCloth='#35b0a6', floor='carousel-floor', wall='carousel-wall',
                     prop='balloon'),
    'space': dict(name='Space and the moon', caddie='capy', caddiePrefix='capy-space', flagCloth='#f2a03d', floor='space-floor', wall='space-wall',
                  prop='telescope', hat='space-planet-hat'),
}
BUTT = 'stroke-linecap="butt"'


def add(group, iid, name, w, h, fn, anchor=None, note='', bg=None):
    it = dict(group=group, id=iid, name=name, w=w, h=h, anchor=anchor or [w / 2, h / 2], note=note, fn=fn, bg=bg)
    MINE.append(it)
    BY[iid] = it


def bumper(group, iid, name, w, h, fn, note='', bg=None, w2=None):
    """A bumper and its one-frame squash (1.14 x 0.88 about the middle), as in batch 2."""
    add(group, iid, name, w, h, fn, note=note, bg=bg)
    w2 = w2 or round(w * 1.16)
    add(group, iid + '-squash', name + ', squashed', w2, h,
        lambda i: G(fn(i), f'translate({w2 / 2} {h / 2}) scale(1.14 0.88) translate({-w / 2} {-h / 2})'), note='one frame, on a hit', bg=bg)


def rails(group, fill, hi, stud, deco, what):
    add(group, f'{group}-rail-straight', f'{what}, straight', 96, 18,
        lambda i: R(1, 2, 94, 14, 5, fill, S) + Ln('M8 5.5H88', T, hi) + deco + C(8, 9, 2.6, stud, T) + C(88, 9, 2.6, stud, T),
        [0, 9], 'butt pieces end to end')
    add(group, f'{group}-rail-corner', f'{what}, rounded corner', 44, 44,
        lambda i: rope('M9 43V37A28 28 0 0 1 37 9H43', 10, fill) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, hi) + C(17, 17, 2.6, stud, T),
        [0, 0], 'a quarter turn of radius 28 to the centre line')
    add(group, f'{group}-rail-end', f'{what}, end cap', 22, 22,
        lambda i: C(11, 11, 8.5, fill, S) + C(11, 11, 3, stud, T) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, hi))


def star(cx, cy, r, n=5, k=0.5, rot=-90):
    pts = []
    for j in range(2 * n):
        a = math.radians(rot) + math.pi * j / n
        rr = r if j % 2 == 0 else r * k
        pts.append(f'{f(cx + rr * math.cos(a))} {f(cy + rr * math.sin(a))}')
    return 'M' + 'L'.join(pts) + 'Z'


def dash(svg, pat):
    return svg.replace('/>', f' stroke-dasharray="{pat}"/>')


# ================================================================== CAROUSEL / FAIRGROUND
CRED, CRED2, CRED3 = '#e8554a', '#f58b7d', '#c9433a'
TEAL, TEAL2, TEAL3 = '#3fb0a4', '#7fd3c8', '#2f9186'
SUN, SUN2, FAIR, FAIR2, FAIR3 = '#ffc94a', '#ffe29a', '#fff3d9', '#f6e3bd', '#e9cf9c'
BULB = '#ffe57a'


def car_floor(i):
    o = R(-1, -1, 122, 98, 0, FAIR, 0)
    for x, y, r in ((22, 20, 5), (82, 30, 4), (50, 66, 5), (104, 76, 4)):
        o += P(star(x, y, r, 4, 0.42), FAIR2, 0)
    return o + ''.join(C(x, y, 1.6, FAIR2, 0) for x, y in ((54, 14), (108, 44), (16, 56), (78, 86), (34, 88), (66, 44)))


def car_wall(i):
    rnd = random.Random(21)
    o = R(0, 0, 360, 780, 0, '#62bcb1', 0)
    cols = ['#7fcdc3', '#fff3d9', '#ffd76a', '#7fcdc3', '#f58b7d']
    for k in range(64):
        x, y = rnd.uniform(10, 350), rnd.uniform(10, 770)
        c = cols[k % 5]
        if k % 3 == 0:
            o += P(star(x, y, rnd.uniform(4.5, 6.5), 4, 0.42, rnd.uniform(0, 90)), c, 0)
        elif k % 3 == 1:
            o += C(x, y, rnd.uniform(1.8, 3), c, 0)
        else:
            o += RC(x, y, 8, 3.2, 1.6, c, 0, rnd.uniform(0, 180))
    return o


def platform(i):
    o = C(100, 100, 94, '#f7dfae', S) + C(100, 100, 82, 'none', T, FAIR3)
    for k in range(8):
        a = math.pi * k / 4 + math.pi / 8
        o += Ln(f'M{f(100 + 37 * math.cos(a))} {f(100 + 37 * math.sin(a))}L{f(100 + 80 * math.cos(a))} {f(100 + 80 * math.sin(a))}', 1.5, FAIR3)
    for k in range(16):
        a = math.pi * k / 8
        o += C(100 + 88 * math.cos(a), 100 + 88 * math.sin(a), 2.5, BULB if k % 2 else CRED2, 1)
    o += P(scallop(100, 100, 34, 34, 12, 0.24), CRED, S) + C(100, 100, 23, 'none', T, CRED3)
    o += ''.join(C(100 + 16 * math.cos(math.pi * k / 3), 100 + 16 * math.sin(math.pi * k / 3), 1.6, FAIR, 0) for k in range(6))
    return o + C(100, 100, 8, SUN, S) + C(98, 98, 2.2, SUN2, 0)


def horse(body, shade, mane, saddle, saddle2, with_pole=True):
    """A little carousel horse on its gold pole, seen from the side like the cuckoo and the signals. Faces right."""
    def fn(i):
        pole = lambda d: (Ln(d, 5.4) + Ln(d, 2, SUN)) if with_pole else ''
        o = pole('M23 3V14') + (C(23, 3.5, 2.6, SUN, T) if with_pole else '')
        o += P('M12 19C5 16 2 21 4 28C5 31 8 31 9 28C10 25 11 23 13 22Z', mane, S)                              # tail
        o += ''.join(R(x, y, 5.6, 12, 2.6, shade if k in (1, 2) else body, T) for k, (x, y) in enumerate(((11.5, 25), (16.5, 26), (27, 26), (32, 25))))
        o += ''.join(R(x, y + 9, 5.6, 3.6, 1.6, mane, T) for x, y in ((11.5, 25), (16.5, 26), (27, 26), (32, 25)))
        o += P('M30 20L33 9L41 13L37 24Z', body, S)                                                             # neck
        o += E(23.5, 22, 13.5, 8.5, body, S) + P('M31.4 20.6L33.6 12L39.4 14.6L36.2 22.4Z', body, 0)
        o += P('M36 5.5L36.5 0.8L41 4.2Z', body, T) + E(41, 9.5, 7.5, 5.8, body, S, 22)
        o += Ln('M34.5 5Q31 9 30.5 16', 4.4, mane) + P('M38 4.4Q41 4 42.4 6.4Q39.6 7 38 4.4Z', mane, 0)
        o += E(41.5, 8.6, 1.2, 1.7, OL, 0) + E(43.4, 12.2, 2, 1.3, '#ffb0c0', 0) + C(46.4, 10.6, 0.6, OL, 0)
        o += P('M17 14H30V22Q23.5 27 17 22Z', saddle, T) + Ln('M19.5 16.5H27.5', 1.3, saddle2)
        return o + pole('M23 15V21') + pole('M23 31V39')
    return fn


def helter(i):
    o = C(60, 60, 55, FAIR, S) + C(60, 60, 55, 'none', 0)
    sp = spiral(60, 60, 15, 47, 2.2, 0.6, 90)
    o += f'<path d="{sp}" fill="none" stroke="{OL}" stroke-width="12"/><path d="{sp}" fill="none" stroke="{CRED}" stroke-width="8"/>'
    o += f'<path d="{spiral(60, 60, 15, 47, 2.2, 0.6, 90)}" fill="none" stroke="{CRED2}" stroke-width="1.6" stroke-dasharray="1 9"/>'
    o += P(scallop(60, 60, 15, 15, 9, 0.26), TEAL, S) + C(60, 60, 5.5, SUN, T)
    a = 0.6 + 2.2 * 2 * math.pi
    ex, ey = 60 + 47 * math.cos(a), 60 + 47 * math.sin(a)
    return o + G(Ln('M-4 -4L0 0L-4 4', 2.2, FAIR), f'translate({f(ex)} {f(ey)}) rotate({f(math.degrees(a) + 90)})')


def ring_post(i):
    return (C(17, 17, 14, FAIR, S) + C(17, 17, 11.2, TEAL, T) + C(17, 17, 7.6, FAIR, T) + C(17, 17, 5, SUN, S) + C(16, 16, 1.5, SUN2, 0))


def drum(i):
    return (C(17, 17, 14, CRED, S) + C(17, 17, 10.4, FAIR, T) + P(star(17, 17.4, 6.4, 5, 0.48), SUN, T)
            + ''.join(C(17 + 12.2 * math.cos(math.pi * k / 3 + 0.5), 17 + 12.2 * math.sin(math.pi * k / 3 + 0.5), 1.1, BULB, 0) for k in range(6)))


def balloon(col, hi):
    return lambda i: (Ln('M15 33q-4 5 0 9t0 8', 1.4) + E(15, 16, 12, 14, col, S) + P('M15 29.5l-3 4.5h6Z', col, T) + Ln('M8.5 12q1.5 -5 5.5 -6.5', T, hi))


def bunting(i):
    o = Ln('M0 4Q48 12 96 4', 2, OL, BUTT)
    for x, col in ((12, CRED), (36, SUN), (60, TEAL), (84, FAIR)):
        t = x / 96
        y = 4 + 16 * t * (1 - t)
        o += P(f'M{x - 8} {f(y)}L{x + 8} {f(y)}L{x} {f(y + 15)}Z', col, T)
    return o


def booth(i):
    o = R(10, 20, 80, 30, 2, '#b9814f', S) + Ln('M12 37H88', 1.3, '#8a5a3c')
    o += C(28, 31.5, 5.5, SUN, T) + P(star(50, 31, 7, 5, 0.48), FAIR, T) + C(72, 31.5, 5.5, TEAL2, T)
    o += R(6, 44, 88, 28, 5, FAIR, S) + R(7.4, 55, 85.2, 8, 0, TEAL, 0) + Ln('M6 55H94M6 63H94', T, OL, BUTT)
    o += ''.join(P(star(x, 59, 2.6, 4, 0.42), FAIR, 0) for x in (20, 35, 50, 65, 80))
    aw = 'M5 12Q5 4 13 4H87Q95 4 95 12V25' + 'q-7.5 9 -15 0' * 6 + 'Z'
    o += P(aw, CRED, S) + Ln('M12 9H88', T, CRED2) + Ln('M5.5 20H94.5', 1.4, CRED3, BUTT)
    return o + ''.join(C(12.5 + 15 * k, 31, 1.5, BULB, 0.9) for k in range(6))


def ferris_wheel(i):
    o = C(75, 75, 60, 'none', 7) + C(75, 75, 60, 'none', 3, BULB) + C(75, 75, 36, 'none', 4.6) + C(75, 75, 36, 'none', 1.6, FAIR)
    for k in range(8):
        a = math.pi * k / 4
        d = f'M75 75L{f(75 + 59 * math.cos(a))} {f(75 + 59 * math.sin(a))}'
        o += Ln(d, 4.6) + Ln(d, 1.6, FAIR)
    cols = [CRED, SUN, TEAL, FAIR]
    for k in range(8):
        a = math.pi * k / 4
        x, y = 75 + 60 * math.cos(a), 75 + 60 * math.sin(a)
        o += C(x, y, 9.5, cols[k % 4], S) + C(x, y, 4, '#d9f2fb', 1.2)
    return o + C(75, 75, 9, SUN, S) + C(75, 75, 3, CRED, 0)


def ferris_stand(i):
    return rope('M55 10L16 110M55 10L94 110', 6, TEAL) + Ln('M35 64H75', 4.6) + Ln('M35 64H75', 1.6, TEAL2) + R(6, 107, 98, 10, 4, TEAL3, S)


def canopy(i):
    o = P(scallop(75, 75, 72, 72, 16, 0.2), FAIR, S)
    for k in range(8):
        a = math.pi * k / 4 + math.pi / 16
        o += Ln(f'M{f(75 + 18 * math.cos(a))} {f(75 + 18 * math.sin(a))}L{f(75 + 61 * math.cos(a))} {f(75 + 61 * math.sin(a))}', 1.5, FAIR3)
    o += ''.join(C(75 + 59.5 * math.cos(math.pi * (k + 0.5) / 8), 75 + 59.5 * math.sin(math.pi * (k + 0.5) / 8), 2.6, BULB if k % 2 else CRED2, 1) for k in range(16))
    o += C(75, 75, 46, 'none', 5.6) + C(75, 75, 46, 'none', 2.6, TEAL)
    return o + P(scallop(75, 75, 19, 19, 10, 0.26), CRED, S) + C(75, 75, 7, SUN, S) + C(73.4, 73.4, 2, SUN2, 0)


def music_note(i):
    return Ln('M9 20V5L21 3V17', 2.4) + E(6, 20.5, 4.2, 3.2, CRED, T, -18) + E(18, 17.5, 4.2, 3.2, CRED, T, -18)


def car_header(i):
    o = Ln('M22 10V4', 2) + P('M22 3.5L30 6L22 8.5Z', TEAL, T)
    o += R(11, 26, 3.5, 13, 1, FAIR, T) + R(29.5, 26, 3.5, 13, 1, FAIR, T) + R(20, 26, 4, 13, 1, SUN, T)
    o += P('M5 26L22 10L39 26' + 'q-4.25 6 -8.5 0' * 4 + 'Z', CRED, S) + Ln('M13.5 21L21 14', T, CRED2)
    return o + R(6, 37, 32, 6, 2.5, SUN, S)


add('carousel', 'carousel-floor', 'Fairground floor (tile)', 120, 96, car_floor, [0, 0], 'tiles both ways')
rails('carousel', CRED, CRED2, BULB, ''.join(C(x, 10.5, 1.6, FAIR, 0) for x in (28, 38, 48, 58, 68)), 'Painted fairground rail')
add('carousel', 'carousel-platform', 'Carousel platform', 200, 200, platform,
    note='turns about its centre and carries the ball; deck radius 94, the red hub in the middle is a round bumper of radius 30; horse poles sit at radius 62')
bumper('carousel', 'carousel-horse-cream', 'Carousel horse, cream', 50, 42, horse('#fff8ee', '#f0dcc2', '#e3a05a', TEAL, TEAL2),
       'faces right; a moving bumper of radius 13 about the anchor (where its gold pole meets the deck). It rides the platform and stays upright as it goes round; flip it on the left half if you like')
MINE[-2]['anchor'] = [23, 22]
bumper('carousel', 'carousel-horse-caramel', 'Carousel horse, caramel', 50, 42, horse('#e6ad6c', '#cf9150', '#8a5a3c', CRED, CRED2),
       'same shape as the cream horse')
MINE[-2]['anchor'] = [23, 22]
add('carousel', 'carousel-helter-skelter', 'Helter-skelter spiral slope', 120, 120, helter,
    note='seen from above, radius 55; the slide winds out from the middle, so the slope pushes the ball round and outward; the arrow marks the way out')
bumper('carousel', 'carousel-ring-post', 'Ring-toss post bumper', 34, 34, ring_post, 'bumper radius 14')
bumper('carousel', 'carousel-drum', 'Star drum bumper', 34, 34, drum, 'bumper radius 14')
add('carousel', 'carousel-bunting', 'Bunting (tile)', 96, 26, bunting, [0, 4], 'tiles along its length; decor, or a soft wall for the balloon-stall flags')
add('carousel', 'carousel-balloon-red', 'Balloon, red', 30, 52, balloon(CRED, CRED2), [15, 50], 'decor and the win: let a few float up')
add('carousel', 'carousel-balloon-yellow', 'Balloon, yellow', 30, 52, balloon(SUN, SUN2), [15, 50])
add('carousel', 'carousel-balloon-teal', 'Balloon, teal', 30, 52, balloon(TEAL, TEAL2), [15, 50])
add('carousel', 'carousel-music-note', 'Music note (for the win)', 24, 26, music_note, note='a few drift up with the carousel tune')
add('carousel', 'carousel-booth', 'Prize booth (decor)', 100, 76, booth, [50, 72])
add('carousel', 'carousel-ferris-wheel', 'Ferris wheel (decor)', 150, 150, ferris_wheel, note='turns slowly about its centre; the cars are round, so no counter-turn is needed')
add('carousel', 'carousel-ferris-stand', 'Ferris wheel stand (decor)', 110, 120, ferris_stand, [55, 10], 'draw it first, with its anchor on the wheel centre')
add('carousel', 'carousel-canopy', 'Carousel canopy, scalloped', 150, 150, canopy,
    note='seen from above, plain panels and a scalloped edge; for the world win, or over a platform the ball does not ride')
add('carousel', 'carousel-header', 'Header ornament: tiny carousel', 44, 44, car_header, [22, 40])
add('carousel', 'carousel-wall', 'Fairground confetti (background)', 360, 780, car_wall, [0, 0], 'fills the screen behind the course')

# ================================================================== SPACE AND THE MOON
NAVY, NAVY2, NAVY3 = '#2a3566', '#34427a', '#222b55'
MOON, MOON2, MOON3, MOON4 = '#ece5d6', '#dbd1bd', '#c9bda5', '#f8f3e8'
SKYB, SKYB2, SKYB3 = '#8fb0e0', '#c3d6f5', '#6f8fc4'
ORANGE, ORANGE2, ORANGE3, RING = '#f2a03d', '#ffc878', '#de8528', '#ffe9a3'
STARC = '#fff8e8'


def sp_floor(i):
    o = R(-1, -1, 122, 98, 0, MOON, 0)
    o += E(28, 24, 9, 6.5, 'none', 1.4, 0, MOON2) + E(88, 62, 7, 5, 'none', 1.4, 0, MOON2) + E(52, 78, 4.5, 3.2, MOON2, 0) + E(100, 18, 3.5, 2.6, MOON2, 0)
    return o + ''.join(C(x, y, 1.4, MOON2, 0) for x, y in ((60, 30), (14, 62), (74, 12), (110, 86), (40, 50)))


def sp_wall(i):
    rnd = random.Random(33)
    o = R(0, 0, 360, 780, 0, NAVY, 0)
    for k in range(7):
        x, y = rnd.uniform(0, 360), rnd.uniform(0, 780)
        o += E(x, y, rnd.uniform(50, 80), rnd.uniform(22, 34), NAVY2 if k % 2 else NAVY3, 0, rnd.uniform(-20, 20))
    for k in range(70):
        x, y = rnd.uniform(8, 352), rnd.uniform(8, 772)
        if k % 5 == 0:
            o += P(star(x, y, rnd.uniform(5, 7.5), 4, 0.36), RING if k % 2 else STARC, 0)
        else:
            o += C(x, y, rnd.uniform(1, 2.2), STARC if k % 3 else '#9fb4e6', 0)
    o += C(52, 716, 11, '#5fc4b0', 0) + P('M42.4 721.4A11 11 0 0 0 61.6 721.4A14 14 0 0 1 42.4 721.4Z', '#46a895', 0)
    o += C(318, 36, 8, '#ee7a5e', 0)
    return o


def ringed(cx, cy, r, rx, ry, rot=-16, sw=S, rw=3.4):
    """The ringed planet: back of the ring, the planet, then the front of the ring. Flat colours only."""
    ring_all = f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="none" stroke="{OL}" stroke-width="{f(rw + 2 * sw)}"/>' \
               f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="none" stroke="{RING}" stroke-width="{f(rw)}"/>'
    front = f'<path d="M{-rx} 0A{rx} {ry} 0 0 0 {rx} 0" fill="none" stroke="{OL}" stroke-width="{f(rw + 2 * sw)}" stroke-linecap="butt"/>' \
            f'<path d="M{-rx} 0A{rx} {ry} 0 0 0 {rx} 0" fill="none" stroke="{RING}" stroke-width="{f(rw)}" stroke-linecap="butt"/>'
    body = (f'<circle r="{r}" fill="{ORANGE}"/>'
            f'<path d="M{f(-r * .92)} {f(r * .39)}A{r} {r} 0 0 0 {f(r * .92)} {f(r * .39)}A{f(r * 1.5)} {f(r * 1.5)} 0 0 1 {f(-r * .92)} {f(r * .39)}Z" fill="{ORANGE3}"/>'
            f'<path d="M{f(-r * .62)} {f(-r * .42)}Q{f(-r * .1)} {f(-r * .78)} {f(r * .5)} {f(-r * .56)}" fill="none" stroke="{ORANGE2}" stroke-width="{f(sw * 1.25)}"/>'
            f'<circle r="{r}" fill="none" stroke="{OL}" stroke-width="{sw}"/>')
    return G(G(ring_all, f'rotate({rot})') + body + G(front, f'rotate({rot})'), f'translate({cx} {cy})')


def planet_teal(i):
    return (C(26, 26, 22, '#5fc4b0', 0) + cres(26, 26, 22, '#46a895') + Ln('M8.5 19Q26 27 43.5 17', 3.2, '#8fdccb') + Ln('M12 37Q27 42 41 35', 2.4, '#3d9c89')
            + E(33, 27.5, 5, 2.8, STARC, 0) + C(26, 26, 22, 'none', S))


def planet_red(i):
    return (C(22, 22, 17, '#ee7a5e', 0) + cres(22, 22, 17, '#d5604a') + C(16, 16, 4, '#f79c84', 0) + C(27, 20, 2.6, '#d5604a', 0) + C(19, 28, 2, '#f79c84', 0)
            + C(22, 22, 17, 'none', S))


def gravity_ring(i):
    o = dash(C(80, 80, 74, 'none', 2.2, '#8fa6e0'), '1 9') + dash(C(80, 80, 52, 'none', 2, '#6a80c2'), '1 8')
    for k in range(4):
        a = math.pi * k / 2 + 0.5
        o += G(Ln('M-4 -4L0 0L4 -4', 2, '#8fa6e0'), f'translate({f(80 + 63 * math.cos(a))} {f(80 + 63 * math.sin(a))}) rotate({f(math.degrees(a) - 90)})')
    return o


def crater(r, seed, sw=S):
    def fn(i):
        c = r + 4
        o = P(wob(c, c, r, r, 10, 0.07, seed), MOON4, sw) + C(c, c, r * 0.74, MOON3, 0)
        o += f'<path d="M{f(c - r * .68)} {f(c - r * .29)}A{f(r * .74)} {f(r * .74)} 0 0 1 {f(c + r * .68)} {f(c - r * .29)}A{f(r * 1.1)} {f(r * 1.1)} 0 0 0 {f(c - r * .68)} {f(c - r * .29)}Z" fill="#b5a88e"/>'
        o += C(c, c, r * 0.74, 'none', T, '#a8997e')
        return o + C(c + r * .22, c + r * .3, r * .07, '#b5a88e', 0) + C(c - r * .3, c + r * .14, r * .05, '#b5a88e', 0)
    return fn


def moonlet(i):
    return C(14, 14, 11, MOON4, 0) + cres(14, 14, 11, MOON2) + C(10.5, 11, 2.4, MOON2, 0) + C(17.5, 14.5, 1.6, MOON2, 0) + C(14, 14, 11, 'none', S)


def rocket_pad(i):
    o = C(38, 38, 34, '#b8c0cc', S) + C(38, 38, 26, '#d9dee6', T)
    o += ''.join(C(38 + 30 * math.cos(math.pi * k / 4), 38 + 30 * math.sin(math.pi * k / 4), 2.4, BULB if k % 2 else '#ee7a5e', 1) for k in range(8))
    return o + ''.join(G(Ln('M-3.5 3L0 0L3.5 3', 1.8, '#8f99a8'), f'translate({f(38 + 22 * math.cos(a))} {f(38 + 22 * math.sin(a))}) rotate({f(math.degrees(a) - 90)})')
                       for a in (math.pi / 4, 3 * math.pi / 4, 5 * math.pi / 4, 7 * math.pi / 4))


def rocket(i):
    o = P('M12 44L2 61V71L13 62Z', CRED, S) + P('M32 44L42 61V71L31 62Z', CRED, S) + R(15, 62, 14, 8, 2.5, '#5a4a52', S)
    o += P('M22 4C34 15 36 40 33 63H11C8 40 10 15 22 4Z', STARC, S)
    o += P('M22 4C27.5 9 31 15.5 32.8 22H11.2C13 15.5 16.5 9 22 4Z', CRED, S) + Ln('M17.5 13Q19 10.5 21 9', T, CRED2)
    o += C(22, 36, 7, '#9fd0e8', S) + Ln('M18.6 34.4A4 4 0 0 1 22 32.2', 1.3, STARC) + Ln('M10.8 53H33.2', T, '#e6dcc8', BUTT)
    return o + R(19.5, 50, 5, 12, 2, CRED, T)


def flame(i):
    return P('M4 2H24C27 13 21 24 14 32C7 24 1 13 4 2Z', SUN, S) + P('M9.5 4H18.5C20 10 17.5 16 14 21C10.5 16 8 10 9.5 4Z', STARC, 0)


def shooting_star(i):
    return Ln('M8 8H32M3 15H34M12 22H32', 3, RING) + P(star(48, 15, 11.5, 5, 0.5), SUN, S)


def twinkle(i):
    return P(star(11, 11, 9, 4, 0.36), STARC, T)




def planet_hat():
    """Capy's Space head-piece: a little ringed planet where the golf ball sits (cast units)."""
    return ringed(104, 44, 17.5, 30, 8, -16, 3.6, 4)


add('space', 'space-floor', 'Moon ground floor (tile)', 120, 96, sp_floor, [0, 0], 'tiles both ways')
rails('space', SKYB, SKYB2, BULB, ''.join(C(x, 10.5, 1.5, SKYB3, 0) for x in (36, 48, 60)), 'Moon-base rail')
bumper('space', 'space-planet-ringed', 'Ringed planet', 88, 60, lambda i: ringed(44, 30, 20, 37, 9), 'the big one; bumper radius 20 (the ring is only for show). A gravity well: put the gravity ring under it',
       bg=NAVY)
bumper('space', 'space-planet-teal', 'Planet, teal', 52, 52, planet_teal, 'bumper radius 22; a gravity well', bg=NAVY)
bumper('space', 'space-planet-red', 'Planet, small red', 44, 44, planet_red, 'bumper radius 17; a gravity well', bg=NAVY)
add('space', 'space-gravity-ring', 'Gravity ring (under a planet)', 160, 160, gravity_ring,
    note='shows how far the pull reaches (radius 74); scale it to the well and turn it slowly; the little arrows point inward', bg=NAVY)
add('space', 'space-crater', 'Moon crater', 100, 100, crater(46, 3), note='a soft bowl of radius 34 that pulls the ball to its middle')
add('space', 'space-crater-small', 'Moon crater, small', 64, 64, crater(28, 7), note='bowl radius 21')
bumper('space', 'space-moonlet', 'Moonlet', 28, 28, moonlet, 'a moving bumper of radius 11 that orbits a planet')
add('space', 'space-rocket-pad', 'Rocket launch pad (under the hole)', 76, 76, rocket_pad, note='the kit cup sits in the middle of it')
add('space', 'space-rocket', 'Rocket (for the win)', 44, 76, rocket, [22, 70], 'lifts off from the pad on a sink; also decor', bg=NAVY)
add('space', 'space-rocket-flame', 'Rocket flame', 28, 34, flame, [14, 2], 'a flat flame: put its anchor on the rocket anchor; swap its scale between 1 and 0.8 slowly, no flashing', bg=NAVY)
add('space', 'space-shooting-star', 'Shooting star (for the win)', 64, 30, shooting_star, [48, 15], 'flat, no glow; flies to the right, so turn it to its path', bg=NAVY)
add('space', 'space-twinkle', 'Twinkle star (decor)', 22, 22, twinkle, bg=NAVY)
add('space', 'space-planet-hat', "Capy's ringed-planet head-piece", 72, 48, lambda i: G(planet_hat(), 'translate(-68 -20)'), [36, 24],
    'Space world only; goes where the golf ball sits: the planet centre at (104 44) in cast units', bg=NAVY)
add('space', 'space-telescope', "Capy's telescope (cheer prop)", 60, 110, lambda i: G(telescope(0, 0, 1), 'translate(14 100)'), [14, 100], 'cast units; the paw holds it at the anchor', bg=NAVY)
add('space', 'space-header', 'Header ornament: ringed planet', 44, 44, lambda i: ringed(22, 25, 11.5, 19.5, 5, -16, 2, 2.4) + P(star(36, 8, 5, 4, 0.36), SUN, T), [22, 40])
add('space', 'space-wall', 'Starry sky (background)', 360, 780, sp_wall, [0, 0], 'fills the screen behind the course; flat stars, nothing glows')


# ================================================================== the caddies (closet kit drawings, posed)
REACH_R = 'M116,159 C134,157 156,170 172,190 C178,198 190,200 190,209 C190,219 178,222 170,218 C158,212 148,202 138,190 Z'
K = 'stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round"'


def hand_col(who):
    """The colour of the friend's hand patches, if the kit drawing has them (held paws must match it)."""
    m = re.search(r'<g fill="(#[0-9a-f]{6})"><g ?[^>]*><ellipse cx="40" cy="203"', open(os.path.join(HERE, f'_{who}.svg'), encoding='utf-8').read())
    return m and m.group(1)


def fur(who):
    t = open(os.path.join(HERE, f'_{who}.svg'), encoding='utf-8').read()
    return re.search(r'<g fill="(#[0-9a-f]{6})">', t).group(1)


def telescope(x, y, side):
    """Held at (x, y), pointing up and outward."""
    o = f'<rect x="-6.5" y="-34" width="13" height="44" rx="3" fill="#f5c84c" {K}/>'
    o += f'<rect x="-9.5" y="-62" width="19" height="34" rx="3" fill="#4f7fd0" {K}/>'
    o += f'<rect x="-12.5" y="-88" width="25" height="32" rx="3.5" fill="#6f9be0" {K}/>'
    o += f'<rect x="-14.5" y="-94" width="29" height="11" rx="4" fill="#f5c84c" {K}/>'
    o += '<path d="M-6 -52V-36M-8.5 -78V-64" fill="none" stroke="#a9c6f2" stroke-width="2.6" stroke-linecap="round"/>'
    return G(o, f'translate({x} {y}) rotate({20 * side})')


def held_balloon(x, y, side):
    bx, by = x + side * 14, y - 84
    o = f'<path d="M{x} {y + 4}Q{x - side * 6} {y - 26} {bx} {by + 34}" fill="none" stroke="#7a4e32" stroke-width="2.8" stroke-linecap="round"/>'
    o += f'<path d="M{bx} {by + 27}l-6 9h12Z" fill="#ffc94a" {K}/>'
    o += f'<ellipse cx="{bx}" cy="{by}" rx="25" ry="29" fill="#ffc94a" {K}/>'
    return o + f'<path d="M{bx - 14} {by - 8}q3 -10 12 -13" fill="none" stroke="#ffe29a" stroke-width="3.2" stroke-linecap="round"/>'


def flag_col(svg, col):
    return svg.replace('fill="#ee5a4c"', f'fill="{col}"')


def caddie(world, who, prefix, side, prop, hat='', label='caddie', over='', paw=None):
    """side -1: flag in the paw on the left of the picture, prop on the right; +1 the other way."""
    col, furc, nm = WORLDS[world]['flagCloth'], paw or hand_col(who) or fur(who), who.capitalize()
    fx, px = (34, 185) if side < 0 else (166, 15)
    cast_note = ' The body is house size: feet at the anchor.'

    def a(iid, name, fn, note):
        it = dict(group=world, id=iid, name=name, w=CAST_VB[2], h=CAST_VB[3], vb=CAST_VB, anchor=[100, 236], note=note + cast_note, fn=fn, bg=None)
        MINE.append(it)
        BY[iid] = it

    a(f'{prefix}-flag', f'{nm}, {label}: holding the flag', lambda i: flag_col(golf.hand_flag(fx, -34, 234, side), col) + friend(who, i, hat=hat) + over
      + golf.paw(fx + (2 if side < 0 else -2), 202, furc, 11, 9), 'Stands by the cup with the flag out of the way.')

    def cheer(i):
        hx = 14 if side < 0 else 186
        fl = G(flag_col(golf.hand_flag(0, -98, 6, side), col), f'translate({hx} 162) rotate({6 * side})')
        pr = prop(px + (5 if px > 100 else -5), 158, -side) + golf.paw(px, 161, furc, 10, 9)
        return fl + friend(who, i, True, True, hat) + over + pr + golf.cheer_marks(220, 150) + golf.cheer_marks(-14, 20, -1)
    a(f'{prefix}-cheer', f'{nm}, {label}: cheer with the {WORLDS[world]["prop"]}', cheer, 'Both arms up: the flag in one paw, the cheer prop in the other.')

    def roll(i):
        if side < 0:
            return (G(friend(who, i, hat=hat, reach=True) + over, 'rotate(-6 100 236)')
                    + '<path d="M-6 218h10M-4 229h9M-8 240h10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>' + golf.big_ball(-26, 228, 12))
        t = friend(who, i, hat=hat).replace(golf.ARM_R, REACH_R).replace(golf.HAND_R, golf.REACH_HAND_R)
        return (G(t + over, 'rotate(6 100 236)') + '<path d="M206 218h-10M204 229h-9M208 240h-10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>'
                + golf.big_ball(226, 228, 12))
    a(f'{prefix}-roll', f'{nm}, {label}: rolling the ball back', roll, 'Leaning forward, the ball rolling away to the player.')
    return furc


def face_box(world, who, prefix, box, hat='', note='for the tip bubble; framed like COZY_VISIT.portrait', over=''):
    def face(i):
        c, r = box[2] / 2, box[2] / 2 - 6.4
        return (f'<clipPath id="{i}-clip"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath><circle cx="{c}" cy="{c}" r="{r}" fill="#fff1d6"/>'
                f'<g clip-path="url(#{i}-clip)">{G(friend(who, i, hat=hat) + over, f"translate({-box[0]} {-box[1]})")}</g>'
                f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#7a4e32" stroke-width="8"/>')
    it = dict(group=world, id=f'{prefix}-face', name=f'{who.capitalize()}: face circle', w=box[2], h=box[2], anchor=[box[2] / 2, box[2] / 2], note=note, fn=face, bg=None)
    MINE.append(it)
    BY[it['id']] = it


caddie('carousel', 'daisy', 'daisy', -1, held_balloon)
face_box('carousel', 'daisy', 'daisy', (-24, -42, 248))
caddie('space', 'capy', 'capy-space', -1, telescope, planet_hat(), 'Space caddie')
face_box('space', 'capy', 'capy-space', (-10.4, -30.4, 220.8), planet_hat(), 'Space world only: Capy with the ringed planet, for the corner and the tip bubble')


# ================================================================== one phone-size hole per world
def g(iid, x, y, rot=0, s=1, col=None):
    it = BY[iid]
    body = it['fn'](iid + '-m' + str(abs(hash((x, y))) % 9973))
    if col:
        body = flag_col(body, col)
    return G(body, f'translate({x} {y}) rotate({rot}) scale({s}) translate({-it["anchor"][0]} {-it["anchor"][1]})')


def tiles(iid, cid, d):
    fl = ''.join(G(BY[iid]['fn']('t'), f'translate({x} {y})') for x in (0, 120, 240) for y in range(96, 768, 96))
    return f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})">{fl}</g>'


def scene_carousel():
    d = 'M70 212Q70 192 90 192H270Q290 192 290 212V690Q290 710 270 710H90Q70 710 70 690Z'
    o = BY['carousel-wall']['fn']('w')
    o += g('carousel-ferris-stand', 58, 150, 0, 0.46) + g('carousel-ferris-wheel', 58, 150, 12, 0.46)
    o += g('carousel-bunting', 112, 132, 0, 1.3) + g('carousel-booth', 292, 180, 0, 0.62)
    o += g('carousel-balloon-red', 36, 440, -8) + g('carousel-balloon-yellow', 326, 330, 8) + g('carousel-balloon-teal', 30, 650, 6) + g('carousel-balloon-red', 330, 610, -6)
    o += tiles('carousel-floor', 'sc-car', d) + rope(d, 10, CRED)
    o += ''.join(C(x, y, 2.6, BULB, T) for x in (70, 290) for y in (260, 330, 400, 470, 540, 610, 680))
    o += g('carousel-platform', 180, 446, 10, 0.9)
    for k, (a, hid) in enumerate(((35, 'carousel-horse-cream'), (155, 'carousel-horse-caramel'), (275, 'carousel-horse-cream'))):
        x, y = 180 + 56 * math.cos(math.radians(a)), 446 + 56 * math.sin(math.radians(a))
        o += g(hid, round(x, 1), round(y, 1), 0, 0.92)
    o += g('carousel-helter-skelter', 122, 262, 0, 0.78) + g('cup', 246, 246) + g('flag', 246, 246, col=WORLDS['carousel']['flagCloth'])
    o += g('carousel-ring-post', 104, 596) + g('carousel-drum', 256, 590) + g('carousel-ring-post', 212, 318)
    return o + g('tee-mat', 180, 672) + g('aim-dots', 180, 656, -5) + g('ball', 180, 672)


def scene_space():
    d = 'M70 252Q70 192 130 192H230Q290 192 290 252V650Q290 710 230 710H130Q70 710 70 650Z'
    o = BY['space-wall']['fn']('w')
    o += g('space-rocket-flame', 36, 330, 24, 0.9) + g('space-rocket', 36, 330, 24, 0.9) + g('space-shooting-star', 308, 160, 24)
    o += g('space-planet-red', 330, 560) + g('space-twinkle', 40, 170) + g('space-twinkle', 326, 420, 0, 0.8) + g('space-twinkle', 28, 560, 0, 0.9)
    o += tiles('space-floor', 'sc-space', d) + rope(d, 10, SKYB)
    o += ''.join(C(x, y, 2.6, BULB, T) for x in (70, 290) for y in (290, 370, 450, 530, 610))
    o += g('space-crater', 122, 586, 0, 0.92) + g('space-crater-small', 244, 598) + g('space-crater-small', 118, 262, 40, 0.8)
    o += g('space-gravity-ring', 180, 440, 0, 0.98) + g('space-planet-ringed', 180, 440) + g('space-moonlet', 236, 398)
    o += g('space-planet-teal', 114, 344, 0, 0.8)
    o += g('space-rocket-pad', 238, 256) + g('cup', 238, 256) + g('flag', 238, 256, col=WORLDS['space']['flagCloth'])
    return o + g('tee-mat', 180, 672) + g('aim-dots', 180, 656, 6) + g('ball', 180, 672)


SCENES = {'carousel': scene_carousel, 'space': scene_space}


def wrap(vb, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]}" height="{vb[3]}">'
            f'<g stroke-linejoin="round" stroke-linecap="round">{inner}</g></svg>')


def build(items, worlds, scenes, bgs, tag, batch=None, extra=None, patch=None):
    """Writes these items' SVGs, the mock holes and sheet pages, and merges them into the shared manifest.
    extra: {world: html} added to that world's sheet. patch: a function that edits the manifest dict (map spots and so on)."""
    man, ids = [], set()
    for it in items:
        os.makedirs(os.path.join(ART, it['group']), exist_ok=True)
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        svg = wrap(vb, it['fn'](it['id']))
        assert 'Gradient' not in svg and '<text' not in svg and 'filter' not in svg and 'blur' not in svg, it['id']
        for m in re.findall(r'\bid="([^"]+)"', svg):
            assert m not in ids, ('duplicate id', m, it['id'])
            ids.add(m)
        open(os.path.join(ART, it['group'], it['id'] + '.svg'), 'w', encoding='utf-8', newline='\n').write(svg)
        man.append(dict(id=it['id'], group=it['group'], name=it['name'], svg=f'{it["group"]}/{it["id"]}.svg', viewBox=list(vb), anchor=it['anchor'], note=it['note']))
    for w, fn in scenes.items():
        open(os.path.join(ART, f'mock-{w}-hole.svg'), 'w', encoding='utf-8', newline='\n').write(wrap((0, 110, 360, 640), fn()))

    # ---- merge into the shared manifest: read it at the last moment, replace only this batch's entries, keep everything else
    mp = os.path.join(ART, 'manifest.json')
    m = json.load(open(mp, encoding='utf-8'))
    mine = {e['id'] for e in man}
    m['items'] = [e for e in m['items'] if e['group'] not in worlds and e['id'] not in mine] + man
    m.setdefault('worlds', {}).update(worlds)
    if tag not in m['about']:
        m['about'] += tag
    if patch:
        patch(m)
    tmp = mp + '.batch4.tmp'
    json.dump(m, open(tmp, 'w', encoding='utf-8', newline='\n'), indent=1)
    os.replace(tmp, mp)

    css = re.search(r'<style>(.*?)</style>', open(os.path.join(HERE, 'sheet-course.html'), encoding='utf-8').read(), re.S).group(1)
    v = int(time.time())

    def pg(title, body):
        return f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>{css}</style>' + body.replace('.svg"', f'.svg?v={v}"')

    def show(iid, k, bg=''):
        it = BY[iid]
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        return (f'<div class="card" style="{bg}"><img src="../{it["group"]}/{iid}.svg" style="width:{f(vb[2] * k)}px;height:{f(vb[3] * k)}px">'
                f'<b>{it["name"]}</b></div>')

    pic = '<img src="../mock-{}-hole.svg" style="width:330px;display:block;margin:0 auto;border:3px solid #7a4e32;border-radius:22px">'
    if batch:
        body = f'<div class="plate"><h1>{batch[1]}</h1><p>a first look at one hole in each</p></div>'
        for w in scenes:
            body += f'<h2>{worlds[w]["name"]}</h2>' + pic.format(w)
        open(os.path.join(HERE, f'sheet-{batch[0]}.html'), 'w', encoding='utf-8').write(pg(batch[0], body))

    for w in scenes:
        who, pre = worlds[w]['caddie'], worlds[w]['caddiePrefix']
        body = f'<div class="plate"><h1>Teeny Golf: {worlds[w]["name"]}</h1><p>the world set and {who.capitalize()} the caddie</p></div>'
        body += '<h2>All together</h2><div class="note">The pieces below as one hole (to check the look, not a real hole).</div>' + pic.format(w)
        body += '<h2>Pieces</h2><div class="note">Twice game size, on the world\'s floor.</div><div class="grid">'
        for it in items:
            if it['group'] != w or 'vb' in it or it['id'].endswith('-face'):
                continue
            k = 0.4 if it['id'].endswith('-wall') else 1 if it['w'] > 180 else 1.5 if it['w'] > 110 else 2
            bg = '' if it['id'].endswith(('-wall', '-header')) or it['bg'] == 'none' else f'background:{it["bg"] or bgs[w]}'
            body += show(it['id'], k, bg + (';color:#fff8e8' if it['bg'] and it['bg'].startswith('#2') else ''))
        body += f'</div><h2>{who.capitalize()}, the caddie</h2><div class="grid">'
        body += ''.join(show(f'{pre}-{p}', 0.58) for p in ('flag', 'cheer', 'roll')) + show(f'{pre}-face', 0.5) + '</div>'
        body += (extra or {}).get(w, lambda show: '')(show) if callable((extra or {}).get(w)) else ''
        open(os.path.join(HERE, f'sheet-{w}.html'), 'w', encoding='utf-8').write(pg(w, body))
    print(len(items), 'items written;', len(m['items']), 'in the manifest')


def main():
    build(MINE, WORLDS, SCENES, {'carousel': FAIR, 'space': MOON},
          ' Batch 4 adds the groups carousel (caddie Daisy) and space (caddie Capy, ids capy-space-*, wearing space-planet-hat).',
          batch=('batch4', 'Teeny Golf: two more worlds'))


if __name__ == '__main__':
    main()
