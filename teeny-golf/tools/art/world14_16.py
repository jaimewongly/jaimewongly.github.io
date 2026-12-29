# Teeny Golf art, worlds 14 to 16 (Mr. Picky 5): Snowy Ski Lodge (ski), Underwater Aquarium (sea), Greenhouse Garden (garden).
# Briefs: ../world14-brief.md, ../world15-brief.md, ../world16-brief.md.
# Run: python world14_16.py            (all three)      or      python world14_16.py ski   (one or more of ski, sea, garden)
# It uses batch4.py's helpers and writes ONLY its own files: ski/*, sea/*, garden/*, ui/sign-ski.svg, ui/sign-sea.svg,
# ui/sign-garden.svg, the three mock holes and their sheet pages. It MERGES into manifest.json (its items and
# worlds.ski, worlds.sea, worlds.garden). It never touches ui/world-map.svg, mapPositions or worldOrder (Mr. Picky 3's).
# If another generator rewrites the manifest and drops these groups, run this again: the merge is repeatable.
#
# Jaime's wish: the town's own drawings, reused. The copies this script reads are in _src/p5src/ and _src/_<friend>.svg:
#   p5src/<beetle>.svg, cover-*.svg   Beetle Match (beetle-match/img/beetles, img/covers), unchanged files
#   p5src/seafriends.json             Two by Two's Sea Friends, the plush fish that look at you (fins-and-frosting/js/art2.js, TBT_ART.B)
#   the side-view fantail fish        Fish Tanks (aquarium-puzzle/js/art.js: F_BODY, F_TAIL ... and the FISH colours), the paths copied below
#   kelp, pebbles, fish shadows       Fish Tanks' sea background (aquarium-puzzle/js/sea.js), ported below
#   the treasure chest, the bubble    Two by Two's fish win (fins-and-frosting/js/winshow.js) and Fish Tanks' bubble
#   snowball, snowman face and scarf  Snowfall Stars' win (snowfall-stars/js/snowman.js), ported below
#   pine, cabin, snowflakes           Snowfall Stars' page scene (snowfall-stars/img/scene.svg, img/flakes.svg, js/art.js snowflake())
#   Snowball's scarf                  Snowfall Stars (snowfall-stars/js/pom.js: WRAP, END_L, END_R)
#   _snowball.svg, _mochi.svg, _luigi.svg   the closet kit's drawFriend() output (dress-up/js/visit.js), as for the other caddies
import json, math, os, random, re, sys
import golf
import batch4 as b4
from batch4 import *

N0 = len(b4.MINE)                       # everything added after this is mine
add, bumper, BY = b4.add, b4.bumper, b4.BY
K = b4.K
P5 = os.path.join(golf.HERE, 'p5src')
WORLDS = {
    'ski': dict(name='Snowy Ski Lodge', caddie='snowball', caddiePrefix='snowball-ski', flagCloth='#e8576b', floor='ski-floor', wall='ski-wall',
                prop='mug of cocoa', outfit='his own coral scarf'),
    'sea': dict(name='Underwater Aquarium', caddie='mochi', caddiePrefix='mochi-sea', flagCloth='#ff7f6e', floor='sea-floor', wall='sea-wall',
                prop='starfish', hat='round diving helmet'),
    'garden': dict(name='Greenhouse Garden', caddie='luigi', caddiePrefix='luigi-garden', flagCloth='#58b7e8', floor='garden-floor', wall='garden-wall',
                   prop='watering can', hat='straw hat', outfit='gardening apron'),
}
b4.WORLDS.update(WORLDS)


# ------------------------------------------------------------------ adopting a drawing from another game
def adopt(text, uid, s, k=1.0, swap=None):
    """The inside of another game's SVG, scaled by s, every id made unique with uid, every stroke width times k
    (so the house outline stays about 2 units at the new size), and colours swapped if asked."""
    t = text[text.index('>') + 1:text.rindex('</svg>')]
    t = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{uid}-{m.group(1)}"', t)
    t = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{uid}-{m.group(1)})', t)
    t = re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{f(float(m.group(1)) * k)}"', t)
    for a, b in (swap or {}).items():
        t = t.replace(a, b)
    return f'<g transform="scale({s})">{t}</g>'


def src(name):
    return open(os.path.join(P5, name + '.svg'), encoding='utf-8').read()


SEAFRIENDS = json.load(open(os.path.join(P5, 'seafriends.json'), encoding='utf-8'))


def keep(main, s, ow=2.0, damp=0.75):
    """The stroke factor that brings an outline of `main` units, drawn at scale s, most of the way back to ow."""
    return (ow / (main * s)) ** damp


def beetle(name, size, uid, step=False, swap=None):
    """A Beetle Match beetle (a 200 box, head up) at `size` units square. step: the other foot forward."""
    t = src(name)
    if step:
        legs = re.findall(r'<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" fill="none" stroke="#7a4e32" stroke-width="7.5" />', t)
        assert len(legs) == 6, name
        for n, (x0, y0, x1, y1, x2, y2) in enumerate(legs):
            d = -9 if n in (0, 2, 4) else 9                       # a tripod: left front, left back and right middle go forward
            old = f'd="M{x0} {y0}L{x1} {y1}L{x2} {y2}"'
            new = f'd="M{x0} {y0}L{x1} {f(float(y1) + d * 0.45)}L{x2} {f(float(y2) + d)}"'
            t = t.replace(old, new, 1)
    s = size / 200
    return adopt(t, uid, s, keep(6.6 * 0.9, s, damp=0.6), swap)


def cover(name, size, uid, swap=None, damp=0.75):
    s = size / 200
    return adopt(src('cover-' + name), uid, s, keep(6.6, s, damp=damp), swap)


def plush(name, size, uid, swap=None, ow=2.0):
    s = size / 100
    return adopt(SEAFRIENDS[name], uid, s, keep(2.6 * 0.92, s, ow), swap)


# ================================================================== WORLD 14: SNOWY SKI LODGE
SNOW, SNOW2, SNOW3, SNOWF = '#ffffff', '#e3edf8', '#cbdcf1', '#f6f9fe'
ICE, ICE2, ICE3 = '#bfe3f7', '#dcf1fc', '#93c9ea'
PINEG, PINEG2, PINEG3 = '#4f9a6c', '#3d8259', '#6db487'
LOG, LOG2, LOG3, LOG4 = '#b9814f', '#d9a877', '#8a5a3c', '#a8744e'
SCARF, SCARF2, CARROT, COCOA, MUG = '#e8576b', '#f48a98', '#ff9a4d', '#9a5a3a', '#fff4dc'
STEEL, STEEL2, STEEL3 = '#c9ced6', '#eef1f5', '#9aa3b0'
SKY, SKY2, HILL1, HILL2 = '#b9d5ee', '#a3c4e3', '#d6e5f5', '#e4eefa'
WARMW, DARKW = '#ffe2a3', '#6f86ad'


def sball(cx, cy, r, sw=S, rot=0):
    """Snowfall Stars' snowball: white, one flat pale-blue shade and two dents."""
    sh = (f'M{f(-r * .78)} {f(r * .3)}A{f(r * .84)} {f(r * .84)} 0 0 0 {f(r * .5)} {f(r * .67)}A{f(r)} {f(r)} 0 0 1 {f(-r * .78)} {f(r * .3)}Z')
    o = C(0, 0, r, SNOW, 0) + G(P(sh, SNOW3, 0) + E(r * .3, -r * .42, r * .16, r * .1, SNOW3, 0) + E(-r * .45, -r * .2, r * .1, r * .07, SNOW3, 0), f'rotate({rot})')
    return G(o + C(0, 0, r, 'none', sw), f'translate({f(cx)} {f(cy)})')


def sm_face(x, y, s, sw=2.0, nose=True):
    """Snowfall Stars' snowman face (snowman.js face()), with the house cheeks."""
    o = E(x - 12.5 * s, y + 5.5 * s, 4 * s, 2.6 * s, '#ffb0c0', 0) + E(x + 12.5 * s, y + 5.5 * s, 4 * s, 2.6 * s, '#ffb0c0', 0)
    o += E(x - 7.5 * s, y - 2 * s, 2.1 * s, 3 * s, OL, 0) + E(x + 7.5 * s, y - 2 * s, 2.1 * s, 3 * s, OL, 0)
    o += Ln(f'M{f(x - 4.5 * s)} {f(y + 7.5 * s)}q{f(4.5 * s)} {f(4.6 * s)} {f(9 * s)} 0', sw)
    if nose:
        o += P(f'M{f(x - 1 * s)} {f(y + .5 * s)}L{f(x + 16 * s)} {f(y + 4 * s)}L{f(x - 1 * s)} {f(y + 6.2 * s)}Z', CARROT, sw * 0.7)
    return o


def sm_scarf(x, y, sw=2.5, tail=True):
    """Snowfall Stars' snowman scarf (snowman.js scarf()), in its own units."""
    o = P('M-25 -5Q0 4 25 -5L25 5Q0 14 -25 5Z', SCARF, sw)
    if tail:
        o += P('M6 8L12 32L1 33L-2 10Z', SCARF, sw) + Ln('M2.6 18.5l5.4 -.6M4.2 26l5.4 -.6', 2.6, '#fff')
    o += Ln('M-14 1l-.8 5M-6.5 3.2l-.4 5M15 .6l.8 5', 2.6, '#fff')
    return G(o, f'translate({x} {y})')


PINE_D = 'M0,-96 L-22,-58 H-12 L-34,-22 H-20 L-44,16 H44 L20,-22 H34 L12,-58 H22 Z'
PINE_SNOW = ('M0,-96 L-12,-75 Q-4,-70 0,-76 Q5,-70 12,-75 Z M-24,-44 L-30,-35 Q-18,-30 -8,-36 Q4,-29 18,-36 L24,-44 Q10,-40 0,-46 Q-12,-40 -24,-44 Z '
             'M-32,-7 L-40,4 Q-24,10 -10,2 Q4,10 22,2 L36,-7 Q16,-3 2,-9 Q-14,-2 -32,-7 Z')


def scene_pine(x, y, s, green=PINEG, trunk=LOG3, sw=None, snow='#fff', uid=None):
    """The pine from Snowfall Stars' page scene, its foot at (x, y). sw: the outline in final units (None: no outline, as there).
    uid: with an outline, the snow is kept inside the tree's edge by a clip of this id."""
    w = (sw or 0) / s
    o = R(-5, 16, 10, 12, 2, trunk, w) + P(PINE_D, green, w)
    if sw and uid:
        o += f'<clipPath id="{uid}"><path d="{PINE_D}"/></clipPath><g clip-path="url(#{uid})">' + P(PINE_SNOW, snow, 0) + '</g>' + P(PINE_D, 'none', w)
    else:
        o += P(PINE_SNOW, snow, 0)
    return G(o, f'translate({f(x)} {f(y - 28 * s)}) scale({s})')


CABIN_ROOF = 'M-58,-34 L0,-78 L58,-34 Q60,-26 52,-26 L0,-64 L-52,-26 Q-60,-26 -58,-34 Z'
CABIN_SNOW = ('M-62,-32 Q-60,-42 -48,-44 L0,-82 L48,-44 Q60,-42 62,-32 Q50,-36 44,-30 Q36,-40 26,-34 Q16,-44 4,-36 Q-8,-46 -18,-36 Q-30,-42 -38,-34 '
              'Q-50,-40 -62,-32 Z')


def scene_cabin(x, y, s, wall='#ead8cc', roof='#c6a99a', win=WARMW, bar='#d9c0b0'):
    """The cabin from Snowfall Stars' page scene, as it is there (soft, no outline), its foot at (x, y)."""
    o = (R(-46, -38, 92, 58, 4, wall, 0) + P('M-48 -30L0 -66L48 -30Z', wall, 0) + R(-14, -24, 28, 24, 4, win, 0) + Ln('M-14 -12H14M0 -24V0', 3, bar, BUTT)
         + P(CABIN_ROOF, roof, 0) + P(CABIN_SNOW, '#fff', 0) + R(22, -88, 14, 26, 3, roof, 0) + P('M20,-88 Q29,-96 38,-88 Z', '#fff', 0))
    return G(o, f'translate({f(x)} {f(y - 20 * s)}) scale({s})')


def flake6(x, y, s, rot=0, edge='#b7cde6', col='#fff'):
    """A page flake from Snowfall Stars' img/flakes.svg: six arms, a pale edge under a white line."""
    arm = 'M0,0 V-1 M0,-0.55 L-0.28,-0.8 M0,-0.55 L0.28,-0.8'
    d = ''.join(f'<path d="{arm}" transform="rotate({a})"/>' for a in range(0, 360, 60))
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({rot}) scale({s})" fill="none"><g stroke="{edge}" stroke-width="0.34">{d}</g>'
            f'<g stroke="{col}" stroke-width="0.2">{d}</g><circle r="0.16" fill="{col}"/></g>')


def art_flake(cx, cy, r, sw=None, col='#fff', edge=OL):
    """Snowfall Stars' outlined snowflake (js/art.js snowflake()): the one that falls in its win."""
    d = ''
    for k in range(6):
        a = k * math.pi / 3
        ca, sa = math.cos(a), math.sin(a)
        d += (f'M0 0L{f(ca * r)} {f(sa * r)}M{f(ca * r * .58)} {f(sa * r * .58)}l{f(math.cos(a + .75) * r * .32)} {f(math.sin(a + .75) * r * .32)}'
              f'M{f(ca * r * .58)} {f(sa * r * .58)}l{f(math.cos(a - .75) * r * .32)} {f(math.sin(a - .75) * r * .32)}')
    w = sw or r * 0.3
    return G(Ln(d, w, edge) + Ln(d, w * 0.5, col), f'translate({cx} {cy})')


def ski_floor(i):
    o = R(-1, -1, 122, 98, 0, SNOWF, 0)
    o += E(30, 26, 17, 6.5, '#ecf2fa', 0, -8) + E(88, 62, 20, 7, '#ecf2fa', 0, 6) + E(46, 80, 11, 4, '#ecf2fa', 0, -4)
    o += Ln('M64 22q7 -4 14 0M12 58q6 -3.5 12 0M92 88q6 -3 12 0', 1.4, '#dbe6f4')
    o += ''.join(P(star(x, y, r, 4, 0.36), '#fff', 0) + C(x, y, 0.9, '#d3e1f2', 0) for x, y, r in ((18, 12, 3.6), (104, 30, 3), (64, 52, 3.4), (22, 86, 3), (108, 76, 2.6)))
    return o + ''.join(C(x, y, r, '#d3e1f2', 0) for x, y, r in ((50, 12, 1.2), (84, 14, 1), (8, 38, 1.1), (112, 50, 1.2), (40, 44, 1), (74, 74, 1.2), (60, 90, 1)))


def ski_rail_straight(i):
    o = R(1, 2, 94, 14, 6, LOG, S) + Ln('M10 13.4H30M42 13.4H58M68 13.4H88', 1.2, LOG3)
    cap = 'M6 7Q6 3.6 10 3.6H86Q90 3.6 90 7Q90 9.6 86 9.4' + ''.join(f'Q{x + 4} {12.4 if n % 2 == 0 else 11.4} {x} 9.4' for n, x in enumerate(range(78, 5, -8))) + 'Q6 9.4 6 7Z'
    return o + P(cap, SNOW, T, SNOW3) + Ln('M12 6H40M52 6H70', 1.2, SNOW2)


def ski_rail_corner(i):
    return rope('M9 43V37A28 28 0 0 1 37 9H43', 10, LOG) + Ln('M6.6 40V37A30.4 30.4 0 0 1 37 6.6H40', 5.6, SNOW3) + Ln('M6.6 40V37A30.4 30.4 0 0 1 37 6.6H40', 3.6, SNOW)


def ski_rail_end(i):
    return C(11, 11, 8.5, LOG, S) + P(wob(11, 10.2, 6, 5.4, 7, 0.1, 2), SNOW, T, SNOW3) + Ln('M8 8.6Q9.6 7 12 7', 1.1, SNOW2)


def ski_cup(i):
    o = P(wob(30, 30, 28.5, 28.5, 12, 0.07, 4), SNOW, 0) + cres(30, 30, 26, SNOW2) + P(wob(30, 30, 28.5, 28.5, 12, 0.07, 4), 'none', S)
    o += Ln('M10 22A21.5 21.5 0 0 1 22 10', 1.8, SNOW2) + ''.join(E(x, y, 2.4, 1.5, SNOW3, 0, r) for x, y, r in ((48, 20, 30), (14, 40, -40), (42, 49, 10)))
    return o + C(30, 30, 13, '#e3edf8', S)


def ski_ice(i):
    o = P(wob(48, 32, 45.5, 29.5, 12, 0.1, 6), ICE, T, ICE3) + P(wob(48, 32, 39, 23.5, 12, 0.1, 6), ICE2, 0)
    return o + Ln('M15 24L24 15M20 28L25 23', 2.2, '#fff') + Ln('M72 49L80 41M79 50L83 46', 2.2, '#fff')


def ski_snowbank(i):
    d = 'M5 25Q2 11 14 10Q20 3 32 7Q42 2 52 7Q62 2 72 7.5Q84 4.5 90 14Q95 24 90 31Q82 37.5 48 36.5Q14 37.5 6 31Q4 28.5 5 25Z'
    o = P(d, SNOW, 0) + f'<clipPath id="{i}-c"><path d="{d}"/></clipPath><g clip-path="url(#{i}-c)">' + E(48, 43, 52, 13, SNOW2, 0) + '</g>'
    return o + P(d, 'none', S) + Ln('M13 18Q16 13.5 22 12.5M36 12Q40 9.5 45 10.5M62 11.5Q66 9.5 71 11', 1.7, SNOW2)


def ski_chair(i):
    o = R(3, 9, 8, 28, 4, SCARF, S) + R(49, 9, 8, 28, 4, SCARF, S)
    o += R(9, 9, 42, 28, 5, LOG2, S) + Ln('M13 18.5H47M13 27.5H47', 1.3, LOG) + Ln('M14 13H30', 1.3, '#edc79b')
    o += R(5, 3, 50, 9, 4.5, SCARF, S) + Ln('M11 6H36', T, SCARF2)
    return o + C(30, 7.5, 3.4, STEEL, T) + C(30, 7.5, 1.1, STEEL3, 0)


def ski_cable(i):
    return (Ln('M0 6H96', 5, OL, BUTT) + Ln('M0 6H96', 2.2, STEEL, BUTT)
            + f'<path d="M3 6H96" fill="none" stroke="{STEEL2}" stroke-width="2.2" stroke-dasharray="6 6" stroke-linecap="butt"/>')


def ski_pylon(i):
    o = R(2, 10.4, 26, 9.2, 4, STEEL3, S) + Ln('M6 13H24', T, STEEL)
    return o + C(15, 15, 9.4, STEEL, S) + Ln('M9 12A6.8 6.8 0 0 1 13.6 8.4', T, STEEL2) + C(15, 15, 4.6, SCARF, T) + C(15, 15, 1.5, SCARF2, 0)


def pine_top(cx, cy, k=1.0):
    """A pine from above: three tiers, each with snow on its tips."""
    o = ''
    for r, n, rot, col, sw in ((20, 8, -90, PINEG2, S), (14.4, 8, -67.5, PINEG, T), (8.8, 6, -90, PINEG3, T)):
        o += P(star(cx, cy, r * k, n, 0.72, rot), SNOW, sw) + P(star(cx, cy, r * k * 0.8, n, 0.84, rot), col, 0)
    return o + P(star(cx, cy, 4 * k, 6, 0.62, -90), SNOW, 0)


def ski_pine(i):
    return pine_top(22, 22)


def ski_pine_squash(i):
    o = G(pine_top(22, 22), 'translate(25 22) scale(1.14 0.88) translate(-22 -22)')
    return o + ''.join(C(x, y, r, SNOW, 1, SNOW3) for x, y, r in ((3.4, 9, 2.4), (46.4, 8, 2.8), (2.6, 33, 2), (47.4, 34, 2.2), (9, 3.4, 1.6), (41, 40.6, 1.6)))


def ski_sled(i):
    o = rope('M5 5.5H58Q66 5.5 66 11', 3, SCARF) + rope('M5 30.5H58Q66 30.5 66 25', 3, SCARF)
    o += Ln('M16 6V30M50 6V30', 4.4) + Ln('M16 6V30M50 6V30', 1.6, STEEL)
    o += R(8, 8, 50, 20, 6, LOG2, S) + Ln('M12 14.6H54M12 21.4H54', 1.3, LOG) + Ln('M13 11.2H34', 1.3, '#edc79b')
    return o + Ln('M60 13Q68 18 60 23', 1.8, '#f3e3c4')


def ski_header(i):
    return scene_pine(22, 38, 0.3, sw=S, uid=i + '-p') + P('M5 41Q7 35 15 36Q22 33 29 36Q37 35 39 41Z', SNOW, S)


def ski_wall(i):
    rnd = random.Random(14)
    o = R(0, 0, 360, 780, 0, SKY, 0)
    # far peaks with snow caps, then the hills (the bands of Snowfall Stars' scene), running down the page
    o += P('M-10 200L52 84Q62 68 74 84L118 150L176 52Q188 34 202 52L262 156L306 96Q316 82 328 96L372 170V220H-10Z', SKY2, 0)
    o += P('M52 84Q62 68 74 84L88 105Q78 100 72 108Q64 98 54 106Q46 100 38 108Z', '#fff', 0)
    o += P('M176 52Q188 34 202 52L222 86Q210 80 202 90Q190 78 180 88Q168 80 156 88Z', '#fff', 0)
    o += P('M306 96Q316 82 328 96L340 113Q330 108 324 116Q316 106 306 114Q300 108 294 114Z', '#fff', 0)
    o += P('M0 176Q60 150 130 168T250 160T360 166V780H0Z', HILL1, 0)
    for n, y in enumerate(range(250, 790, 130)):
        o += P(f'M0 {y}Q70 {y - 26} 150 {y - 8}T290 {y - 14}T360 {y - 6}V{y + 140}H0Z', HILL2 if n % 2 == 0 else HILL1, 0)
        o += Ln(f'M0 {y}Q70 {y - 26} 150 {y - 8}T290 {y - 14}T360 {y - 6}', 2.4, '#cfe0f2', BUTT)
    # the lodge up on the hill with its warm windows, and a little cabin lower down
    o += scene_pine(246, 186, 0.42, '#8fb5cf') + scene_cabin(292, 190, 0.6) + scene_pine(338, 196, 0.5, '#7faac6')
    o += scene_pine(30, 196, 0.5, '#7faac6') + scene_pine(60, 188, 0.36, '#8fb5cf') + scene_pine(118, 182, 0.3, '#8fb5cf')
    for x, y, s in ((26, 318, .5), (338, 332, .44), (22, 470, .42), (336, 500, .52), (30, 640, .5), (334, 660, .4), (120, 762, .46), (250, 770, .5)):
        o += scene_pine(x, y, s, '#7faac6' if s > .45 else '#8fb5cf')
    o += scene_cabin(52, 768, 0.5)
    # soft falling snow: the page flakes and plain dots
    for n in range(34):
        x, y = rnd.uniform(8, 352), rnd.uniform(8, 772)
        o += flake6(x, y, rnd.choice((5, 6, 7, 9)), rnd.choice((0, 10, 20, 30, 40)), '#9dbbdb') if n % 3 == 0 else C(x, y, rnd.uniform(1.4, 2.6), '#fff', 0)
    return o


def ski_skis(i):
    o = P(wob(15, 72, 13.5, 6.4, 8, 0.12, 4), SNOW, S)
    for x, col, hi, rot in ((10, SCARF, SCARF2, -5), (20, PINEG, PINEG3, 5)):
        ski = P('M-3.6 66V-58Q-3.6 -68 1.6 -70Q4.2 -68 3.6 -58V66Z', col, S) + Ln('M-1 -52V-20', 1.2, hi) + R(-3.6, -8, 7.2, 9, 1.5, STEEL, T)
        o += G(ski, f'translate({x} 74) rotate({rot})')
    return o + P('M2 74Q15 66 28 74Q26 79 15 79Q4 79 2 74Z', SNOW, S) + Ln('M8 73.6Q12 71.6 17 72', 1.2, SNOW2)


def snowman(x, y, s, sw=S, arms=True, hat=False):
    """Snowfall Stars' snowman (its three balls, face and scarf), feet at (x, y)."""
    w = sw / s
    o = ''
    if arms:
        o += Ln('M-24 -95L-46 -112M-38 -106l-8 3M-39 -106.6l-1 -8.6M24 -95L46 -114M38 -107l9 1M39.4 -108l-.6 -9', w * 1.1, LOG3)
    for cy, r in ((-37, 37), (-91, 28), (-131, 21)):
        o += sball(0, cy, r, w)
    o += sm_face(0, -131, 1, w * 0.62) + sm_scarf(0, -111, w)
    return G(o, f'translate({x} {y}) scale({s})')


def ski_cocoa(i):
    o = C(14, 14, 12, LOG, S) + C(14, 14, 8.6, 'none', 1.2, LOG3)
    o += Ln('M20 14h4.4', 5.4) + Ln('M20 14h4.4', 2.2, MUG) + C(13, 14, 8, MUG, S) + C(13, 14, 5.6, COCOA, T)
    return o + RC(11.4, 12.8, 3.6, 3, 1, '#fff', 0.9, 20) + RC(15, 15.6, 3.2, 2.8, 1, '#fff', 0.9, -15)


def lodge(lit):
    win = WARMW if lit else DARKW
    bar = '#f6c56a' if lit else '#56698c'

    def fn(i):
        w = 2.0                                                    # 3 units at the lodge's scale of 1.5
        o = scene_pine(24, 178, 0.52, sw=3, uid=i + '-p1') + scene_pine(216, 178, 0.46, sw=3, uid=i + '-p2')
        c = R(22, -88, 14, 28, 3, '#c97a62', w) + P('M19,-87 Q29,-97 39,-87 Q38,-82 29,-83 Q20,-82 19,-87 Z', '#fff', w)
        c += P('M-46 -30L0 -66L46 -30V16Q46 20 42 20H-42Q-46 20 -46 16Z', LOG2, w)
        c += Ln('M-45 -16H-40M-20 -16H-10M10 -16H20M40 -16H45M-45 -2H-40M-20 -2H-10M10 -2H20M40 -2H45M-45 12H-14M14 12H45', 1.3, LOG)
        for x in (-38, 16):
            c += R(x, -26, 22, 22, 3, win, w) + Ln(f'M{x} -15H{x + 22}M{x + 11} -26V-4', 1.5, bar, BUTT) + R(x - 2, -5, 26, 4, 1.5, '#fff', w * 0.8)
        c += P('M-10 20V-8Q-10 -16 0 -16Q10 -16 10 -8V20Z', LOG4, w) + C(5.4, 4, 1.5, '#f5c84c', 0) + Ln('M-5 -8V14', 1.2, LOG3)
        c += P('M-54,-33 L0,-74 L54,-33 L50,-27 L0,-63 L-50,-27 Z', LOG4, w) + P(CABIN_SNOW, '#fff', w)
        o += G(c, 'translate(120 150) scale(1.5)')
        return o + P('M1.5 180Q6 167 30 169Q60 163 92 170Q120 165 150 170Q182 163 212 169Q234 167 238.5 180Z', SNOW, 3)
    return fn


def ski_face(i):
    o = Ln('M9 31L2 21M4.6 24.6l-3.6 1.6M51 31L58 21M55.4 24.6l3.6 1.6', 2.2, LOG3)
    o += sm_face(30, 15, 0.86, 2)
    return o + P('M8 28.6Q30 35 52 28.6L52.6 34.6Q30 41.6 7.4 34.6Z', SCARF, 2.2) + Ln('M17 33.4l-.5 3.8M24 35l-.3 3.8M40 34.2l.5 3.8', 2, '#fff')


def mug_front(x, y, s=1.0, sw=2.4, steam='#fff'):
    """A cocoa mug, front view (Pom's mug from Snowfall Stars' art.js, drawn bigger), its foot at (x, y)."""
    o = Ln('M11 -17q9 0 9 6.5t-9 6.5', sw + 3.4) + Ln('M11 -17q9 0 9 6.5t-9 6.5', 2.6, MUG)
    o += R(-12, -23, 24, 23, 5, MUG, sw) + P('M-10.6 -21.6H10.6V-17.4Q0 -15.4 -10.6 -17.4Z', COCOA, 0) + RC(-3, -19.6, 5, 3.4, 1.2, '#fff', 0.9, -8)
    if steam:
        o += Ln('M-5 -27q-3.4 -4 0 -7.6M4 -27q3.4 -4.4 0 -8.4', 2.2, steam)
    return G(o, f'translate({x} {y}) scale({s})')


G1 = 'ski'
BLUE = '#a9c8e6'
add(G1, 'ski-floor', 'Packed snow floor (tile)', 120, 96, ski_floor, [0, 0], 'tiles both ways')
add(G1, 'ski-rail-straight', 'Split-log fence with a snow cap, straight', 96, 18, ski_rail_straight, [0, 9], 'butt pieces end to end; the snow is on the outer side')
add(G1, 'ski-rail-corner', 'Split-log fence, rounded corner', 44, 44, ski_rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(G1, 'ski-rail-end', 'Snowy log knob, end cap', 22, 22, ski_rail_end)
add(G1, 'ski-cup', 'Ring of snow (under the hole)', 60, 60, ski_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G1, 'ski-ice', 'Ice patch (the ball slides far)', 96, 64, ski_ice, note='stretch to fit; soft edge, plain middle, two flat shine marks, no glow')
add(G1, 'ski-snowbank', 'Snowbank (soft wall)', 96, 40, ski_snowbank, note='a wall that soaks up the bounce; stretch it along its length')
add(G1, 'ski-chair', 'Ski lift chair', 60, 44, ski_chair, note='from above; the ball rides on the plain seat (the middle 40 x 24); the clamp at the top edge meets the cable')
add(G1, 'ski-cable', 'Lift cable (tile)', 96, 12, ski_cable, [0, 6], 'tiles along its length (the twist repeats every 12)')
add(G1, 'ski-pylon', 'Lift pylon (decor)', 30, 30, ski_pylon, note='one at each end of the cable')
add(G1, 'ski-pine', 'Snowy pine, from above', 44, 44, ski_pine, note='bumper radius 17')
add(G1, 'ski-pine-squash', 'Snowy pine, squashed, snow puffing off', 50, 44, ski_pine_squash, note='one frame, on a hit')
bumper(G1, 'ski-snowball', 'Snowball bumper', 34, 34, lambda i: sball(17, 17, 13.6),
       "bumper radius 13; Snowfall Stars' snowball (snowman.js), the same drawing at this size", w2=40)
add(G1, 'ski-sled', 'Wooden sled', 70, 36, ski_sled, note='a moving bumper: radius 12, length 50; it slides to and fro across a lane')
add(G1, 'ski-header', 'Header ornament: snowy pine', 44, 44, ski_header, [22, 40], "the pine from Snowfall Stars' page scene (img/scene.svg), with the house outline", bg='none')
add(G1, 'ski-wall', 'Mountain view (background)', 360, 780, ski_wall, [0, 0],
    "fills the screen behind the course; the pines, cabin and flakes are Snowfall Stars' page scene and flakes (img/scene.svg, img/flakes.svg); nothing glows")
add(G1, 'ski-skis', 'Skis stuck in the snow (decor)', 30, 80, ski_skis)
add(G1, 'ski-snowman', 'Little snowman (decor)', 44, 60, lambda i: snowman(22, 58, 0.36), [22, 58], "Snowfall Stars' win snowman (snowman.js): its three snowballs, face and scarf, with twig arms added")
add(G1, 'ski-cocoa', 'Mug of cocoa on a post (decor)', 28, 28, ski_cocoa, note='from above')
add(G1, 'ski-lodge', 'The lodge, windows dark (the win)', 240, 180, lodge(False), [120, 180],
    "front view, 3-unit outline; the cabin and pines of Snowfall Stars' page scene (img/scene.svg), outlined and coloured in", bg=BLUE)
add(G1, 'ski-lodge-lit', 'The lodge, windows warm (the win)', 240, 180, lodge(True), [120, 180], 'the same drawing; only the window colours change (a flat swap)', bg=BLUE)
add(G1, 'ski-snowball-big', 'Rolled snowball (the win)', 60, 56, lambda i: sball(30, 28, 26, 2.5), [30, 54],
    "Snowfall Stars' snowball, front view, for stacking; its snowmen use sizes 1, 0.76 and 0.57 from the bottom up, each sunk a little into the one below", bg=BLUE)
add(G1, 'ski-snowman-face', 'Snowman face, scarf and twig arms (the win)', 60, 40, ski_face, [30, 20],
    "Snowfall Stars' snowman face and scarf; put the anchor on the middle of the head ball (made for a head about 34 across)", bg='#ffffff')
add(G1, 'ski-flake', 'Snowflake (the win)', 16, 16, lambda i: art_flake(8, 8, 6.4, 2.6), note="Snowfall Stars' outlined snowflake (art.js snowflake())", bg=BLUE)
add(G1, 'ski-mug', 'Cocoa mug (the finale)', 40, 36, lambda i: mug_front(18, 34, 1.0), [20, 34], "Pom's cocoa mug from Snowfall Stars, drawn bigger; flat steam", bg=BLUE)

EMB_SKI = scene_pine(36, 52, 0.33, sw=2.5, uid='sign-ski-p') + P('M15 55Q17 48 26 49Q36 45 46 49Q55 48 57 55Q36 59 15 55Z', SNOW, 2.5)
add('ui', 'sign-ski', 'World sign: Snowy Ski Lodge', 72, 88, golf.sign(EMB_SKI, '#a9cdec'), [36, 84], 'no locks, no stars; every world is open', bg='none')

# ---- Snowball, the caddie, in his own scarf (snowfall-stars/js/pom.js: the wrap and two hanging ends, coral with cream stripes)
SB_WRAP = 'M58,156 Q100,174 142,156 L144,174 Q100,194 56,174 Z'
SB_ENDL, SB_ENDR = 'M72,176 L64,214 L80,217 L88,182 Z', 'M114,182 L122,219 L138,215 L128,176 Z'


def sb_piece(n, d, stripes):
    return (f'<clipPath id="@@-sc{n}"><path d="{d}"/></clipPath><path d="{d}" fill="#ff7a6b"/><g clip-path="url(#@@-sc{n})" fill="#fff4e8">{stripes}</g>'
            f'<path d="{d}" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>')


SB_SCARF = ('<path d="M67,217 L66,225 M73,218 L73,226 M79,219 L80,226 M121,221 L120,228 M127,220 L127,228 M133,218 L134,226" fill="none" stroke="#7a4e32" '
            'stroke-width="3" stroke-linecap="round"/>'
            + sb_piece(1, SB_ENDL, ''.join(f'<rect x="56" y="{y}" width="40" height="5.5"/>' for y in (188, 200)))
            + sb_piece(2, SB_ENDR, ''.join(f'<rect x="110" y="{y}" width="40" height="5.5"/>' for y in (188, 200)))
            + sb_piece(3, SB_WRAP, ''.join(f'<rect x="{x}" y="150" width="5.5" height="50"/>' for x in range(66, 140, 15))))


def held_mug(x, y, side):
    o = (f'<path d="M{13 * side} -28q{13 * side} 0 {13 * side} 9t{-13 * side} 9" fill="none" stroke="#7a4e32" stroke-width="10.4" stroke-linecap="round"/>'
         f'<path d="M{13 * side} -28q{13 * side} 0 {13 * side} 9t{-13 * side} 9" fill="none" stroke="{MUG}" stroke-width="3.6" stroke-linecap="round"/>')
    o += f'<rect x="-17" y="-38" width="34" height="34" rx="7" fill="{MUG}" {K}/><path d="M-15 -36H15V-30Q0 -27 -15 -30Z" fill="{COCOA}"/>'
    o += f'<rect x="-8" y="-36" width="8" height="5.4" rx="2" fill="#fff" stroke="#7a4e32" stroke-width="1.6"/>'
    o += '<path d="M-7 -45q-5 -6 0 -12M6 -45q5 -7 0 -14" fill="none" stroke="#d9c7b0" stroke-width="3.6" stroke-linecap="round"/>'
    return G(o, f'translate({x} {y}) rotate({8 * side})')


def cast_set(world, who, prefix, side, prop, over, box, fur=None, note=None):
    """The caddie's three frames and face circle. over: the outfit, in cast units; '@@' in it becomes each drawing's own id."""
    n = len(b4.MINE)
    old = b4.fur
    if fur:
        b4.fur = lambda w: fur
    try:
        b4.caddie(world, who, prefix, side, prop, over=over)
    finally:
        b4.fur = old
    b4.face_box(world, who, prefix, box, over=over, **({'note': note} if note else {}))
    for it in b4.MINE[n:]:
        it['fn'] = (lambda fn: lambda i: fn(i).replace('@@', i))(it['fn'])


cast_set('ski', 'snowball', 'snowball-ski', -1, held_mug, SB_SCARF, (-17, -37, 234))


# ================================================================== WORLD 15: UNDERWATER AQUARIUM
SAND, SAND2, SAND3, SAND4 = '#f6e4b9', '#ead2a0', '#fbf0d2', '#dcc08a'
AQUA, AQUA2, AQUA3, TEALW, DEEP = '#8fdde6', '#b9ecf1', '#6fcbd8', '#3fa9ba', '#5cc3d2'
ROCKC, ROCK2, ROCK3, ROCK4 = '#c3ced9', '#a7b6c4', '#8898a8', '#e0e7ee'
CORAL, CORAL2, CORAL3, CORALP = '#ff9f8a', '#ff7f6e', '#e8604f', '#ffd6c8'
WEED, WEED2, WEED3 = '#6cc79d', '#4daa7f', '#9fe0c0'
SHELL, SHELL2, SHELL3, PEARL = '#fff1d6', '#f3d9a8', '#e3bf85', '#fffaf2'
TFISH = {                                   # Fish Tanks' own fish colours (aquarium-puzzle/js/art.js)
    'a': dict(body='#ff9f8a', belly='#ffd6c8', fin='#ff7f6e', ray='#e8604f', name='coral'),
    'b': dict(body='#ffd36b', belly='#fff0bf', fin='#f7b43d', ray='#dd9424', name='sunny'),
    'c': dict(body='#9fe0c0', belly='#ddf6e8', fin='#6cc79d', ray='#4daa7f', name='mint'),
}
F_BODY = 'M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z'
F_TAIL = 'M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z'
F_BACK = 'M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z'
F_LOW = 'M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z'
F_SIDE = 'M60 63 C58 71 51 74 49 70 C52 66 56 64 60 63 Z'
F_BELLY = 'M33.5 63 Q56 74 79.5 61.5 C77 70 68.5 75.5 58 75.5 C46.5 75.5 37 70.5 33.5 63 Z'
F_SHADOW = F_TAIL + ' ' + F_BACK + ' ' + F_LOW + ' ' + F_BODY


def tank_fish(c, cx, cy, s, sw=None):
    """Fish Tanks' round fantail fish, facing right, drawn from its own paths; its middle at (cx, cy)."""
    w = sw or 5
    o = P(F_TAIL, c['fin'], w) + Ln('M31 52 L12 38 M30 54 L13 54 M31 56 L12 72', 2.3, c['ray'])
    o += P(F_BACK, c['fin'], w * 0.8) + Ln('M59 33 L52 21 M53 34 L47 20 M46 35 L44.5 23', 2.3, c['ray']) + P(F_LOW, c['fin'], w * 0.72)
    o += P(F_BODY, c['body'], 0) + P(F_BELLY, c['belly'], 0) + P(F_BODY, 'none', w) + P(F_SIDE, c['fin'], w * 0.68)
    o += E(59.6, 57.4, 5, 3.1, '#ffb0c0', 0) + C(66, 48, 4.7, OL, 0) + Ln('M67.6 57.2 Q70.6 60.6 73.6 57.2', 3.4)
    return G(o, f'translate({f(cx - 44 * s)} {f(cy - 50.5 * s)}) scale({s})')


def tank_bubble(cx, cy, r, sw=1.8):
    """Fish Tanks' bubble (art.js bubble()), at radius r."""
    k = r / 7.5
    return C(cx, cy, r, '#eafcfd', sw) + Ln(f'M{f(cx - 3.6 * k)} {f(cy - 1.4 * k)}C{f(cx - 3.2 * k)} {f(cy - 3.2 * k)} {f(cx - 2 * k)} {f(cy - 4.2 * k)} {f(cx - .4 * k)} {f(cy - 4.4 * k)}',
                                                max(1.1, 1.8 * k), '#fff')


def sea_floor(i):
    o = R(-1, -1, 122, 98, 0, SAND, 0)
    o += Ln('M10 18q7 -4 14 0t14 0M70 40q7 -4 14 0t14 0M22 70q7 -4 14 0t14 0M84 86q6 -3.4 12 0', 1.5, SAND2)
    o += ''.join(E(x, y, rx, ry, c, 0, r) for x, y, rx, ry, c, r in ((60, 14, 3.4, 2.4, SAND2, 10), (104, 20, 2.4, 1.8, SAND4, -20), (16, 44, 2.6, 2, SAND4, 30),
                                                                    (46, 52, 3.6, 2.6, SAND2, -10), (100, 64, 3, 2.2, SAND2, 20), (68, 82, 2.4, 1.8, SAND4, 0), (8, 86, 3, 2.2, SAND2, -30)))
    return o + ''.join(C(x, y, r, SAND3, 0) for x, y, r in ((30, 32, 1.6), (86, 10, 1.3), (114, 44, 1.4), (58, 66, 1.5), (34, 90, 1.3), (6, 62, 1.2), (80, 54, 1.2)))


def sea_rail_straight(i):
    o = R(1, 2, 94, 14, 7, ROCKC, S) + Ln('M9 5.5H87', T, ROCK4)
    o += ''.join(Ln(f'M{x} 3.4Q{x - 2.4} 9 {x} 14.6', 1.4, ROCK2) for x in (18, 34, 50, 66, 82))
    return o + C(26, 10.4, 2.6, CORAL, T) + C(58, 10.6, 2.6, CORAL, T) + C(74, 10, 1.8, WEED, 1.1) + C(42, 10.2, 1.8, WEED, 1.1)


def sea_rail_corner(i):
    o = rope('M9 43V37A28 28 0 0 1 37 9H43', 10, ROCKC) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, ROCK4)
    for a in (22, 68):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        o += Ln(f'M{f(37 - 23.6 * ca)} {f(37 - 23.6 * sa)}L{f(37 - 32.4 * ca)} {f(37 - 32.4 * sa)}', 1.4, ROCK2)
    return o + C(18.6, 18.6, 2.6, CORAL, T)


def sea_rail_end(i):
    o = C(11, 11, 8.5, ROCKC, S) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, ROCK4)
    return o + ''.join(C(11 + 3.6 * math.cos(math.radians(a)), 11.6 + 3.6 * math.sin(math.radians(a)), 1.9, CORAL, 0.9) for a in range(0, 360, 72)) + C(11, 11.6, 1.6, CORALP, 0)


def sea_cup(i):
    o = R(22, 50, 16, 8, 3, SHELL2, S) + P(scallop(30, 29, 28, 27, 9, 0.2, math.pi / 9), SHELL, S)
    for n in range(9):
        a = math.pi / 9 + 2 * math.pi * (n + 0.5) / 9
        o += Ln(f'M{f(30 + 15.4 * math.cos(a))} {f(29 + 15.4 * math.sin(a))}L{f(30 + 23.4 * math.cos(a))} {f(29 + 22.6 * math.sin(a))}', 1.5, SHELL2)
    return o + Ln('M10 19A22 21 0 0 1 21 10', 1.8, '#fffaf0') + C(30, 30, 13, SAND, S)


def sea_bubbles(i):
    o = R(7, -1, 34, 98, 0, '#c2eef2', 0) + Ln('M7 0V96M41 0V96', 1.6, '#a2e0e8', BUTT)
    for x, y, r in ((17, 84, 3), (31, 76, 4.4), (22, 62, 3.4), (33, 52, 2.6), (15, 44, 4.6), (28, 34, 3.2), (34, 20, 4.2), (18, 22, 2.6), (24, 9, 3.4)):
        o += tank_bubble(x, y, r, 1.5)
    return o


def sea_bubbler(i):
    d = wob(24, 15, 21.5, 12, 9, 0.1, 5)
    o = P(d, ROCKC, 0) + f'<clipPath id="{i}-c"><path d="{d}"/></clipPath><g clip-path="url(#{i}-c)">' + E(24, 30, 30, 9, ROCK2, 0) + '</g>' + P(d, 'none', S)
    return o + ''.join(E(x, y, 2.6, 1.7, ROCK3, 0) for x, y in ((15, 12), (24, 10), (33, 12.4), (19.4, 17.6), (29, 17.6))) + Ln('M8 11Q11 6.6 17 5.6', T, ROCK4)


def sea_current(i):
    o = R(-1, 5, 98, 38, 0, '#c2eef2', 0)
    for y, c, w in ((13, '#8fdde6', 2.6), (24, '#6fcbd8', 3), (35, '#8fdde6', 2.6)):
        o += Ln(f'M0 {y}q12 -6 24 0t24 0t24 0t24 0', w, c, BUTT)
    return o + ''.join(Ln(f'M{x - 5} 18.4L{x + 2} 24L{x - 5} 29.6', 2.8, '#fff') for x in (24, 72))


def clam_half(flip=False):
    d = 'M30 47C17 47 6 41 5 30Q4.4 23 10 23.6Q15 18 20 23Q25 17.6 30 22.6Q35 17.6 40 23Q45 18 50 23.6Q55.6 23 55 30C54 41 43 47 30 47Z'
    o = P(d, SHELL, S) + ''.join(Ln(f'M30 44L{x} {y}', 1.4, SHELL2) for x, y in ((11, 28), (20, 27), (30, 27), (40, 27), (49, 28))) + Ln('M9 36Q11 42 18 44', 1.6, '#fffaf0')
    return G(o, 'translate(0 50) scale(1 -1)') if flip else o


def sea_clam(i):
    d = 'M30 47C16 47 5 38 5 25C5 12 16 4 30 4C44 4 55 12 55 25C55 38 44 47 30 47Z'
    o = R(22, 43, 16, 6, 3, SHELL2, S) + P(d, SHELL, S)
    o += ''.join(Ln(f'M30 43L{x} {y}', 1.5, SHELL2) for x, y in ((9, 21), (15, 12.6), (23, 8), (30, 7), (37, 8), (45, 12.6), (51, 21)))
    o += Ln('M8 26q5.5 5.4 11 0t11 0t11 0t11 0', 4.6) + Ln('M8 26q5.5 5.4 11 0t11 0t11 0t11 0', 1.6, SHELL3)
    return o + Ln('M9 17Q13 9.6 21 7', 1.8, '#fffaf0')


def sea_clam_open(i):
    o = E(30, 25, 22, 10, '#7fd3c8', S) + E(30, 25, 16, 6, '#a8e6dc', 0)
    o += C(30, 25, 6.4, PEARL, S) + Ln('M26.6 23.4A3.8 3.8 0 0 1 29.6 20.8', 1.3, '#fff') + P('M24.6 28.2A6.4 6.4 0 0 0 35.4 28.2A8 8 0 0 1 24.6 28.2Z', '#eadfce', 0)
    top = 'M5 14C6 6 17 2 30 2C43 2 54 6 55 14Q55.6 19.6 50 18.6Q45 23 40 18.8Q35 23.4 30 19Q25 23.4 20 18.8Q15 23 10 18.6Q4.4 19.6 5 14Z'
    rib = ''.join(Ln(f'M30 5L{x} {y}', 1.4, SHELL2) for x, y in ((11, 15), (20, 16), (30, 16), (40, 16), (49, 15)))
    o += P(top, SHELL, S) + rib + Ln('M9 10Q13 5.6 21 4.4', 1.6, '#fffaf0')
    return o + G(P(top, SHELL, S) + rib, 'translate(0 50) scale(1 -1)')


def coral(cx, cy):
    o = ''
    arms = [(a, 12.6 if n % 2 == 0 else 10.6) for n, a in enumerate(range(-90, 270, 45))]
    d = ''.join(f'M{cx} {cy}L{f(cx + r * math.cos(math.radians(a)))} {f(cy + r * math.sin(math.radians(a)))}' for a, r in arms)
    o += Ln(d, 12.6) + Ln(d, 8.6, CORAL) + C(cx, cy, 7.4, CORAL, 0)
    for a, r in arms:
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        o += C(cx + r * ca, cy + r * sa, 2, CORALP, 0) + C(cx + (r - 6) * ca, cy + (r - 6) * sa, 1.2, CORAL3, 0)
    return o + C(cx, cy, 3, CORALP, T, CORAL3) + Ln(f'M{cx - 12} {cy - 9}Q{cx - 9} {cy - 13} {cx - 4.6} {cy - 14.6}', 1.5, '#ffc2b2')


def sea_rock(i):
    sw = {'#cdc8d4': ROCKC, '#b3adbd': ROCK2, '#9a94a6': ROCK3, '#e3dfe8': ROCK4, '#9bd583': WEED3}
    return G(cover('rock', 42, i, sw), 'translate(-1 -5.2)')


def sea_weed_bed(i):
    o = P(wob(48, 30, 45.5, 27.5, 12, 0.11, 8), WEED3, T, WEED2)
    rnd = random.Random(3)
    for n in range(13):
        a = 2 * math.pi * n / 13 + 0.2
        x, y = 48 + 35 * math.cos(a), 30 + 19.5 * math.sin(a)
        o += G(P('M0 5Q-4.4 0 0 -6Q4.4 0 0 5Z', WEED, 0) + Ln('M0 4V-3', 0.9, WEED2), f'translate({f(x)} {f(y)}) rotate({f(math.degrees(a) + 90 + rnd.uniform(-25, 25))})')
    return o


def kelp_d(h, w, amp, seed):
    """Fish Tanks' kelp ribbon (sea.js kelp()), growing up from (0, 0)."""
    st = [seed & 0xffffffff]

    def r():
        st[0] = (st[0] * 1664525 + 1013904223) & 0xffffffff
        return st[0] / 4294967296
    n, L, Rr = 14, [], []
    for k in range(n + 1):
        t = k / n
        y, cx, half = -h * t, math.sin(t * 5 + seed) * amp * t, (w / 2) * (1 - t * 0.75)
        L.append((cx - half, y))
        Rr.append((cx + half, y))
    d = f'M{f(L[0][0])} 0' + ''.join(f'L{f(x)} {f(y)}' for x, y in L)
    d += f'Q{f((L[n][0] + Rr[n][0]) / 2)} {f(L[n][1] - w * .9)} {f(Rr[n][0])} {f(Rr[n][1])}' + ''.join(f'L{f(x)} {f(y)}' for x, y in reversed(Rr)) + 'Z'
    for k in range(3, n - 1, 3):
        side = 1 if k % 2 else -1
        x, y = (Rr if side > 0 else L)[k]
        lx, ly = x + side * (w * 1.7 + r() * w), y - w * (1.2 + r())
        d += f'M{f(x)} {f(y)}Q{f((x + lx) / 2 + side * 2)} {f(y + w * .6)} {f(lx)} {f(ly)}Q{f((x + lx) / 2 - side * 2)} {f(ly - w * .2)} {f(x)} {f(y - w * .9)}Z'
    return d


def pebble_d(x, y, w, h):
    return f'M{x - w / 2} {y}C{x - w / 2} {f(y - h * .9)} {x + w / 2} {f(y - h * 1.1)} {x + w / 2} {y}C{f(x + w * .4)} {f(y + h * .35)} {f(x - w * .4)} {f(y + h * .35)} {x - w / 2} {y}Z'


def wave_band(W, H, y, amp, ln):
    d, x, n = f'M0 {H}L0 {y}', 0.0, 0
    while x <= W + ln:
        k = -1 if n % 2 else 1
        d += f'Q{f(x + ln / 4)} {f(y + amp * k)} {f(x + ln / 2)} {y}'
        x += ln / 2
        n += 1
    return d + f'L{W + ln} {H}Z'


def sea_wall(i):
    rnd = random.Random(15)
    o = R(0, 0, 360, 780, 0, AQUA, 0)
    for y, c in ((150, '#84d6e0'), (330, '#79cfda'), (520, '#6ec8d4')):
        o += P(wave_band(360, 780, y, 9, 240), c, 0)
    # Fish Tanks' drifting fish shadows (its fish as one flat shape) and bubbles
    for x, y, s, fl in ((28, 128, .62, 1), (268, 150, .46, -1), (14, 392, .5, 1), (304, 446, .66, -1), (22, 596, .44, 1), (296, 300, .4, 1)):
        o += G(P(F_SHADOW, '#63bdca', 0), f'translate({x + (76 * s if fl < 0 else 0)} {y}) scale({s * fl} {s})')
    for n in range(26):
        x = rnd.choice((rnd.uniform(6, 56), rnd.uniform(304, 354), rnd.uniform(6, 354)))
        y = rnd.uniform(20, 690)
        o += C(x, y, rnd.uniform(1.8, 4.4), 'none', 1.5, '#c9f1f5')
    # the sandy floor, kelp in the bottom corners and pebbles (sea.js), plus kelp up both sides
    for x, y, h, w, seed in ((22, 742, 250, 16, 1), (52, 746, 170, 13, 2), (86, 748, 110, 11, 3), (338, 742, 260, 16, 4), (306, 746, 180, 13, 5),
                             (270, 748, 110, 11, 6), (16, 300, 150, 12, 7), (344, 250, 130, 12, 8)):
        if y < 700:
            o += P(pebble_d(x, y, 44, 16), '#56b6c4', 0)
        o += G(P(kelp_d(h, w, 9, seed), '#4fb8a6', 0), f'translate({x} {y})')
    o += P(wave_band(360, 780, 730, 7, 200), '#f3e8d3', 0) + P(wave_band(360, 780, 752, 5, 130), '#efe1c8', 0)
    o += ''.join(P(pebble_d(x, y, w, h), '#e2d2b6', 0) for x, y, w, h in ((120, 752, 36, 14), (150, 760, 20, 9), (228, 756, 30, 12), (196, 766, 18, 8)))
    # the tank's glass: two flat shine marks at the top
    return o + Ln('M22 40L58 16M30 58L50 44', 5, '#a9e7ee') + Ln('M300 22L332 44', 5, '#a9e7ee')


def chest(cx, cy, s, sw=2.0):
    """Two by Two's treasure chest, shut (winshow.js): the lid and the box, its middle at (cx, cy)."""
    w = sw / s
    o = P('M10 50 C10 20 30 10 68 10 C106 10 126 20 126 50 Z', '#d99a5b', w) + P('M33 13.5 L33 48.5 L41 48.5 L41 12 Z M95 12 L95 48.5 L103 48.5 L103 13.5 Z', '#ffd45e', 0)
    o += Ln('M30 14 L30 50 M106 14 L106 50M42 12.4V50M94 12.4V50', w * 0.8, OL, BUTT)
    o += P('M10 52 L126 52 L122 96 L14 96 Z', '#c98548', w) + P('M31.5 53.5 L40.5 53.5 L41.5 94.5 L33 94.5 Z M95.5 53.5 L104.5 53.5 L103 94.5 L94.5 94.5 Z', '#ffd45e', 0)
    o += Ln('M30 52 L31.5 96 M106 52 L104.5 96 M42 52 L43 96 M94 52 L93 96', w * 0.8, OL, BUTT)
    o += R(58, 48, 20, 22, 5, '#ffd45e', w) + C(68, 58, 3, OL, 0)
    return G(o, f'translate({f(cx - 68 * s)} {f(cy - 53 * s)}) scale({s})')


def sea_seaweed(i):
    o = ''
    for x, h, w, seed, c in ((16, 40, 5.4, 4, WEED2), (27, 52, 6, 1, WEED)):
        o += G(P(kelp_d(h, w, 3.4, seed), c, S), f'translate({x} 57)')
    return o + P('M5 58Q20 49 35 58Q28 60.6 20 60.6Q12 60.6 5 58Z', SAND2, S)


def sea_header(i):
    o = R(13, 35, 18, 6, 3, STEEL, S) + C(22, 22, 17, '#e4f8fa', S)
    o += f'<clipPath id="{i}-b"><circle cx="22" cy="22" r="16"/></clipPath><g clip-path="url(#{i}-b)">' + R(0, 15, 44, 30, 0, AQUA, 0) + Ln('M5 15q4.25 -3 8.5 0t8.5 0t8.5 0t8.5 0', 1.5, TEALW) + '</g>'
    o += tank_fish(TFISH['a'], 22, 25.6, 0.25, 6.4) + C(22, 22, 17, 'none', S) + R(14, 3, 16, 5, 2.5, '#e4f8fa', S)
    return o + Ln('M9.4 15A14 14 0 0 1 13 10.4', 1.6, '#fff')


def clam_big(opened):
    def fn(i):
        h = 130 if opened else 110
        base = f'M16 {h - 44}Q14 {h - 50} 22 {h - 50}Q32 {h - 58} 42 {h - 50}Q54 {h - 59} 66 {h - 50}Q80 {h - 60} 94 {h - 50}Q106 {h - 59} 118 {h - 50}Q128 {h - 58} 138 {h - 50}Q146 {h - 50} 144 {h - 44}C142 {h - 20} 118 {h - 3} 80 {h - 3}C42 {h - 3} 18 {h - 20} 16 {h - 44}Z'
        ribs = ''.join(Ln(f'M80 {h - 8}L{x} {h - y}', 2.2, SHELL2) for x, y in ((30, 42), (47, 44), (64, 45), (80, 45), (96, 45), (113, 44), (130, 42)))
        o = R(60, h - 12, 40, 10, 5, SHELL2, 3)
        if opened:
            lid = 'M14 62Q10 70 20 68Q32 76 44 67Q56 77 68 67Q80 78 92 67Q104 77 116 67Q128 76 140 68Q150 70 146 62C140 26 116 5 80 5C44 5 20 26 14 62Z'
            o += P(lid, SHELL, 3) + P('M28 60C34 34 52 18 80 18C108 18 126 34 132 60Q106 70 80 70Q54 70 28 60Z', '#ffe2cf', 0)
            o += Ln('M40 56Q46 34 66 25', 3, '#fff3e6') + P(lid, 'none', 3)
            o += E(80, 78, 56, 13, '#7fd3c8', 3) + E(80, 77, 44, 7.6, '#a8e6dc', 0)
            o += C(80, 64, 17, PEARL, 3) + P('M65.4 71A17 17 0 0 0 94.6 71A21 21 0 0 1 65.4 71Z', '#eadfce', 0) + Ln('M70 60A11 11 0 0 1 78 52', 3, '#fff') + C(80, 64, 17, 'none', 3)
        else:
            lid = 'M16 62C18 26 44 5 80 5C116 5 142 26 144 62Q146 68 138 67Q128 76 118 67Q106 77 94 67Q80 78 66 67Q54 77 42 67Q32 76 22 67Q14 68 16 62Z'
            o += P(lid, SHELL, 3) + ''.join(Ln(f'M80 10L{x} {y}', 2.2, SHELL2) for x, y in ((26, 58), (44, 60), (62, 61), (80, 62), (98, 61), (116, 60), (134, 58)))
            o += Ln('M28 42Q38 22 58 13', 3, '#fffaf0')
        o += P(base, SHELL, 3) + ribs + Ln(f'M24 {h - 34}Q30 {h - 18} 48 {h - 10}', 3, '#fffaf0')
        return o
    return fn


G2 = 'sea'
WATER = '#8fdde6'
add(G2, 'sea-floor', 'Sandy aquarium floor (tile)', 120, 96, sea_floor, [0, 0], 'tiles both ways')
add(G2, 'sea-rail-straight', 'Rock and coral edge, straight', 96, 18, sea_rail_straight, [0, 9], 'butt pieces end to end')
add(G2, 'sea-rail-corner', 'Rock and coral edge, rounded corner', 44, 44, sea_rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(G2, 'sea-rail-end', 'Rock knob with a coral flower, end cap', 22, 22, sea_rail_end)
add(G2, 'sea-cup', 'Open scallop shell (under the hole)', 60, 60, sea_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G2, 'sea-bubbles', 'Bubble column (tile)', 48, 96, sea_bubbles, [24, 96],
    "tiles upward and scrolls up (it repeats every 96; no bubble crosses the join); the bubbles are Fish Tanks' bubble. The stone is its own piece, sea-bubbler")
add(G2, 'sea-bubbler', 'Bubbler stone (foot of a bubble column)', 48, 30, sea_bubbler, note='an extra piece: put it over the bottom end of sea-bubbles so the tile can repeat cleanly')
add(G2, 'sea-current', 'Current (tile)', 96, 48, sea_current, [0, 24], 'tiles along its length (the waves repeat every 48); the arrows point right; no end outlines')
add(G2, 'sea-clam', 'Giant clam, shut', 60, 50, sea_clam, note='from above; a solid bumper')
add(G2, 'sea-clam-open', 'Giant clam, open, with its pearl', 60, 50, sea_clam_open, note='the two shells part to the top and bottom; the ball can roll through the middle (the pearl is only for show)')
for kk in 'abc':
    add(G2, f'sea-fish-{kk}', f"Fish Tanks fish, {TFISH[kk]['name']}, side view", 48, 36, (lambda c: lambda i: tank_fish(c, 24, 18, 0.46, 4.4))(TFISH[kk]), [24, 18],
        "Fish Tanks' own fish (aquarium-puzzle/js/art.js) in its own colours, at this size; faces right; a moving bumper of radius 14")
bumper(G2, 'sea-coral', 'Coral bumper', 44, 44, lambda i: coral(22, 22), 'bumper radius 17', w2=50)
add(G2, 'sea-rock', 'Smooth rock bumper', 40, 34, sea_rock, note="bumper radius 15; Beetle Match's hiding-spot rock (img/covers/rock.svg) in sea greys, its moss as seaweed")
add(G2, 'sea-seaweed-bed', 'Seaweed bed (slow patch)', 96, 60, sea_weed_bed, note='stretch to fit; soft edge, plain middle')
add(G2, 'sea-header', 'Header ornament: fish bowl', 44, 44, sea_header, [22, 40], "Capy's fishbowl idea, with the Fish Tanks fish inside", bg='none')
add(G2, 'sea-wall', 'Aquarium water (background)', 360, 780, sea_wall, [0, 0],
    "fills the screen behind the course; the kelp, pebbles, sand and far-off fish shapes are Fish Tanks' sea background (js/sea.js)")
add(G2, 'sea-starfish', 'Starfish (decor)', 34, 34, lambda i: G(plush('Starfish', 37, i), 'translate(-1.5 -2.4)'),
    note="Two by Two's Sea Friends starfish (fins-and-frosting/js/art2.js), looking at you")
add(G2, 'sea-treasure', 'Treasure chest (decor)', 50, 40, lambda i: chest(25, 20, 0.4), note="Two by Two's treasure chest from its fish win (js/winshow.js), shut")
add(G2, 'sea-seaweed', 'Tall seaweed frond (decor)', 40, 60, sea_seaweed, [20, 58], "Fish Tanks' kelp (js/sea.js kelp()), with the house outline")
for kk in 'abc':
    c = TFISH[kk]
    sw_ = {'#ffa02e': c['body'], '#ffd08a': c['belly'], '#ffd27a': c['fin']}
    add(G2, f'sea-fish-front-{kk}', f"Front-facing fish, {c['name']} (the win)", 60, 60, (lambda s_: lambda i: G(plush('Goldfish', 62, i, s_, 2.4), 'translate(-1 -3)'))(sw_),
        note="Two by Two's Sea Friends goldfish, the plush fish that looks at you (art2.js), in the Fish Tanks colour of sea-fish-" + kk + ', so a side fish can turn to face you',
        bg=WATER)
add(G2, 'sea-bubble', 'Bubble', 20, 20, lambda i: tank_bubble(10, 10, 7.5, 1.8), note="Fish Tanks' bubble (art.js bubble())", bg=WATER)
add(G2, 'sea-clam-big', 'Big clam, shut (the win)', 160, 110, clam_big(False), [80, 110], 'front view, 3-unit outline at the win size', bg=WATER)
add(G2, 'sea-clam-big-open', 'Big clam, open, with a big pearl (the win)', 160, 130, clam_big(True), [80, 130], 'the same bottom shell, 20 taller; the lid tips back', bg=WATER)

EMB_SEA = E(36, 37, 23, 20, '#bdeef2', 0) + tank_fish(TFISH['a'], 36, 37, 0.5, 5) + C(54, 22, 3, '#eafcfd', 1.6) + C(20, 54, 2.2, '#eafcfd', 1.4)
add('ui', 'sign-sea', 'World sign: Underwater Aquarium', 72, 88, golf.sign(EMB_SEA, '#7fd3de'), [36, 84], 'no locks, no stars; every world is open', bg='none')

# ---- Mochi, the caddie, in a round diving helmet (a flat see-through bubble and a brass collar)
HELMET = ('<circle cx="100" cy="94" r="85" fill="#d9f6f8" fill-opacity=".12"/><circle cx="100" cy="94" r="85" fill="none" stroke="#7a4e32" stroke-width="4.4"/>'
          '<path d="M32 70A72 72 0 0 1 66 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
          '<path d="M27 90A74 74 0 0 1 28.6 80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
          f'<path d="M56 163Q100 179 144 163L146 177Q100 194 54 177Z" fill="#f5c84c" {K}/>'
          '<path d="M64 170.6Q100 183 136 170.6" fill="none" stroke="#ffe9a3" stroke-width="2.6" stroke-linecap="round"/>'
          + ''.join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#dba330"/>' for x, y in ((66, 177.4), (88, 182.6), (112, 182.6), (134, 177.4))))


def held_starfish(x, y, side):
    s = 0.62
    star_ = adopt(SEAFRIENDS['Starfish'], '@@-sf', s, keep(2.6 * 0.9, s, 3.6, 1.0))
    return G(star_, f'translate({x} {y - 34}) rotate({10 * side}) translate(-31 -33.5)')


cast_set('sea', 'mochi', 'mochi-sea', -1, held_starfish, HELMET, (-17, -23, 234))


# ================================================================== WORLD 16: GREENHOUSE GARDEN
TERRA, TERRA2, TERRA3 = '#d9795a', '#eb9c82', '#b85e46'
SOIL, SOIL2, SOIL3 = '#9a6846', '#b98560', '#7a5036'
LEAF, LEAF2, LEAF3, MOSS = '#8ccf74', '#5aa148', '#b7e3a0', '#a9d08a'
PAVE, PAVE2, GROUT = '#f1e6cc', '#eadcbb', '#cdbb92'
WOODP, WOODP2, WOODP3 = '#d9ad6e', '#ecc88e', '#b9814f'
WATERC, WATER2, WATER3 = '#bfe6f7', '#7fc4e8', '#58b7e8'
SUNY, SUNY2, PETAL = '#ffd24a', '#ffe894', '#fffaf2'
BEETLES = {'a': ('ladybird', 'Ladybird'), 'b': ('golden', 'Golden beetle'), 'c': ('scarab', 'Scarab beetle')}


def leaf(x, y, rot, s=1.0, fill=LEAF, sw=T, vein=LEAF2):
    return G(P('M0 0Q-6 -7 0 -15Q6 -7 0 0Z', fill, sw / s) + Ln('M0 -2V-11', 0.9 / s, vein), f'translate({f(x)} {f(y)}) rotate({f(rot)}) scale({s})')


def sprout(x, y, s=1.0, sw=T):
    return leaf(x, y, -38, s, LEAF, sw) + leaf(x, y, 38, s, LEAF, sw)


def garden_floor(i):
    o = R(-1, -1, 122, 98, 0, GROUT, 0)
    for n, (x, y) in enumerate(((2, 2), (62, 2), (2, 50), (62, 50))):
        o += R(x, y, 56, 44, 5, PAVE if n in (0, 3) else PAVE2, 0)
    o += Ln('M10 10h16M74 60h18M70 12h10M12 84h14', 1.3, '#e2d3ae') + Ln('M92 38h14M30 40h10', 1.3, '#f8efd9')
    o += ''.join(C(x, y, r, MOSS, 0) for x, y, r in ((60, 14, 2.2), (60, 20, 1.4), (30, 48, 2), (36, 48.6, 1.3), (60, 74, 2), (96, 48, 2.2), (102, 47.6, 1.3), (0, 30, 2), (120, 30, 2), (14, 0, 1.8), (14, 96, 1.8)))
    return o + ''.join(C(x, y, 1, SOIL2, 0) for x, y in ((60, 34), (50, 48), (60, 60), (84, 48), (60, 88), (12, 48)))


def garden_rail_straight(i):
    o = R(1, 2, 94, 14, 4, TERRA, S) + Ln('M7 5.5H89', T, TERRA2)
    return o + ''.join(Ln(f'M{x} 3V15', 1.5, TERRA3, BUTT) for x in (17, 33, 49, 65, 81)) + Ln('M3 9.6H94', 1, TERRA3, BUTT)


def garden_rail_corner(i):
    o = rope('M9 43V37A28 28 0 0 1 37 9H43', 10, TERRA) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, TERRA2)
    for a in (22, 45, 68):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        o += Ln(f'M{f(37 - 23.4 * ca)} {f(37 - 23.4 * sa)}L{f(37 - 32.6 * ca)} {f(37 - 32.6 * sa)}', 1.5, TERRA3, BUTT)
    return o


def garden_rail_end(i):
    return C(11, 11, 8.5, TERRA, S) + C(11, 11, 4.6, SOIL, T) + sprout(11, 13.4, 0.42, 1) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, TERRA2)


def garden_cup(i):
    o = C(30, 30, 27.5, TERRA, S) + Ln('M9 21A23.4 23.4 0 0 1 21 9', 2, TERRA2) + C(30, 30, 21, SOIL, T)
    o += ''.join(C(30 + 17 * math.cos(a), 30 + 17 * math.sin(a), 1.1, SOIL2, 0) for a in (0.4, 1.3, 2.9, 3.8, 5.6))
    o += sprout(14.4, 31, 0.5, 1) + sprout(45.6, 28, 0.5, 1) + sprout(30, 49, 0.5, 1)
    return o + C(30, 30, 13, SOIL2, S)


def garden_sprinkler(i):
    o = C(20, 20, 16.5, '#e4eaee', S) + C(20, 20, 12.6, 'none', 1.2, STEEL3)
    for a in (-90, 30, 150):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        d = f'M20 20L{f(20 + 13 * ca)} {f(20 + 13 * sa)}'
        o += Ln(d, 7.6) + Ln(d, 3.6, '#f5c84c') + C(20 + 14 * ca, 20 + 14 * sa, 3, WATER3, T)
    return o + C(20, 20, 6, '#f5c84c', S) + C(18.6, 18.6, 1.8, '#ffe9a3', 0)


def drop_d(x, y, r, rot=0):
    return G(P(f'M0 {f(-r * 1.5)}C{f(r * .7)} {f(-r * .5)} {f(r)} {f(r * .1)} {f(r)} {f(r * .5)}A{f(r)} {f(r)} 0 0 1 {f(-r)} {f(r * .5)}C{f(-r)} {f(r * .1)} {f(-r * .7)} {f(-r * .5)} 0 {f(-r * 1.5)}Z',
               WATERC, 1.2, WATER2), f'translate({f(x)} {f(y)}) rotate({rot})')


def garden_spray(i):
    rnd = random.Random(16)
    o = ''
    for n in range(26):
        x = 10 + n * 4.2 + rnd.uniform(-1.5, 1.5)
        spread = 2.5 + 10.5 * x / 120
        y = 15 + rnd.uniform(-spread, spread)
        o += drop_d(x, y, 1.5 + 1.5 * x / 120, -90)
    return o


def garden_pot(i):
    o = C(20, 20, 17, TERRA, S) + Ln('M7.6 15A13.6 13.6 0 0 1 14 8', 1.6, TERRA2) + C(20, 20, 12.6, SOIL, T)
    o += leaf(20, 20, 120, 0.9) + leaf(20, 20, -60, 0.9) + leaf(20, 20, 30, 0.8)
    for n in range(7):
        a = 2 * math.pi * n / 7 - math.pi / 2
        o += E(20 + 6.2 * math.cos(a), 19.4 + 6.2 * math.sin(a), 4, 2.9, PETAL, 1.2, math.degrees(a))
    return o + C(20, 19.4, 3.6, SUNY, T) + C(19, 18.4, 1, SUNY2, 0)


def garden_bed(i):
    o = P(wob(48, 24, 45.5, 21.5, 11, 0.1, 9), SOIL2, T, SOIL)
    rnd = random.Random(8)
    for n in range(12):
        a = 2 * math.pi * n / 12 + 0.3
        o += E(48 + 37 * math.cos(a) * rnd.uniform(.86, .96), 24 + 15.4 * math.sin(a) * rnd.uniform(.84, .96), rnd.uniform(1.4, 2.4), rnd.uniform(1, 1.6), SOIL, 0, rnd.uniform(0, 180))
    return o + sprout(12, 27, 0.4, 0.9) + sprout(84, 23.4, 0.4, 0.9) + sprout(50, 43, 0.4, 0.9) + sprout(46, 8.6, 0.4, 0.9)


def garden_hose(i):
    o = Ln('M0 10H96', 12, OL, BUTT) + Ln('M0 10H96', 8, '#6cc79d', BUTT) + Ln('M0 7.4H96', 1.5, '#a8e2c4', BUTT)
    return o + ''.join(Ln(f'M{x - 3} 7.6L{x + 1.4} 10.6L{x - 3} 13.6', 1.7, '#3f9a78') for x in (12, 36, 60, 84))


def garden_planter(i):
    o = R(2, 2, 116, 26, 5, WOODP, S) + Ln('M8 5.4H112', T, WOODP2) + R(8, 8, 104, 14, 3, SOIL, T) + Ln('M8 25H112', 1.2, WOODP3)
    return o + ''.join(sprout(x, 18.6, 0.5, 1) for x in range(20, 110, 20))


def pot_front(x, y, w, h, sw=S):
    """A terracotta pot, front view: rim across the top, its foot at (x, y)."""
    o = P(f'M{f(x - w * .4)} {f(y - h * .78)}H{f(x + w * .4)}L{f(x + w * .3)} {f(y)}H{f(x - w * .3)}Z', TERRA, sw)
    o += Ln(f'M{f(x - w * .28)} {f(y - h * .62)}L{f(x - w * .23)} {f(y - h * .2)}', sw * 0.8, TERRA2)
    return o + R(x - w / 2, y - h, w, h * .26, h * .08, TERRA, sw) + Ln(f'M{f(x - w * .38)} {f(y - h * .9)}H{f(x + w * .1)}', sw * 0.7, TERRA2)


def garden_header(i):
    return Ln('M22 26V14', 2.2, LEAF2) + leaf(22, 17, -52, 0.95, LEAF, S) + leaf(22, 17, 52, 0.95, LEAF, S) + pot_front(22, 41, 24, 18)


def garden_wall(i):
    rnd = random.Random(16)
    GLASS, GLASS2, FRAME, SUNP = '#cdebdd', '#bfe3d2', '#f6fbf5', '#e7f4cf'
    o = R(0, 0, 360, 780, 0, GLASS, 0)
    for r in range(6):
        for c in range(4):
            if (r * 3 + c * 5) % 4 == 0:
                o += R(c * 90, r * 130, 90, 130, 0, GLASS2, 0)
    # sunlight through the roof: flat pale slants, each inside one pane
    for c, r in ((0, 0), (2, 0), (3, 1), (0, 2), (3, 3), (0, 4), (2, 5), (1, 5)):
        x, y = c * 90, r * 130
        o += P(f'M{x + 22} {y + 8}H{x + 56}L{x + 36} {y + 122}H{x + 8}Z', SUNP, 0)
    # leafy plants growing up the glass at the edges, behind the frames
    for x, y, s, c in ((12, 300, 1.0, '#9bd3a4'), (350, 240, 1.1, '#8ecb9a'), (8, 560, 1.1, '#8ecb9a'), (352, 520, 1.0, '#9bd3a4'), (20, 700, 0.9, '#9bd3a4'), (344, 690, 1.0, '#8ecb9a')):
        o += P(scallop(x, y, 34 * s, 40 * s, 9, 0.3, rnd.uniform(0, 1)), c, 0) + P(scallop(x + 6 * s, y + 20 * s, 22 * s, 24 * s, 7, 0.3, rnd.uniform(0, 1)), '#a9dcb0', 0)
    o += ''.join(Ln(f'M{x} 0V780', 6, FRAME, BUTT) for x in (0, 90, 180, 270, 360)) + ''.join(Ln(f'M0 {y}H360', 6, FRAME, BUTT) for y in range(0, 781, 130))
    # shelves of plants at the top and the bottom, and two hanging baskets
    for y in (176, 770):
        o += R(-4, y, 368, 9, 0, '#e3c493', 0) + Ln(f'M0 {y}H360', 2, '#d0ac76', BUTT)
        xs = (22, 62, 104, 150, 212, 258, 300, 340) if y == 176 else (30, 76, 130, 190, 240, 290, 336)
        for n, x in enumerate(xs):
            k = n % 3
            if k == 0:
                o += P(scallop(x, y - 30, 15, 13, 7, 0.34, n), '#7cc46a', 0) + C(x - 4, y - 33, 2.2, '#ffd24a', 0) + C(x + 5, y - 28, 2.2, '#ffd24a', 0)
            elif k == 1:
                o += ''.join(G(P('M0 0Q-7 -12 0 -26Q7 -12 0 0Z', '#6fbf7e', 0), f'translate({x} {y - 16}) rotate({r_})') for r_ in (-28, 0, 28))
            else:
                o += Ln(f'M{x} {y - 18}V{y - 34}', 2.4, '#5aa148') + C(x, y - 38, 6, '#f58a6c', 0) + C(x, y - 38, 2.4, '#ffd24a', 0)
            o += P(f'M{x - 10} {y - 19}H{x + 10}L{x + 7.6} {y}H{x - 7.6}Z', '#e39a7a', 0) + R(x - 11.6, y - 21, 23.2, 5.4, 2, '#d98a6a', 0)
    for x in (45, 315):
        o += Ln(f'M{x - 13} 62L{x} 34L{x + 13} 62', 1.8, '#d0ac76') + P(scallop(x, 60, 22, 14, 8, 0.36, 0.3), '#7cc46a', 0)
        o += P(f'M{x - 15} 62H{x + 15}Q{x + 13} 78 {x} 78Q{x - 13} 78 {x - 15} 62Z', '#e39a7a', 0)
        o += ''.join(Ln(f'M{x + dx} 70q{sx * 5} 10 0 20', 2.6, '#7cc46a') for dx, sx in ((-17, -1), (17, 1)))
    return o


def garden_can(i):
    o = Ln('M34 22L45 9', 8.4) + Ln('M34 22L45 9', 4.4, WATER3) + P('M40.6 7.4L48.6 5L46.6 13Z', WATER2, S)
    o += Ln('M12 14Q2 15 3 24Q4 31 12 30', 6.6) + Ln('M12 14Q2 15 3 24Q4 31 12 30', 2.6, WATER3)
    o += R(10, 10, 26, 27, 6, WATER3, S) + R(10, 10, 26, 7, 3.5, WATER2, S) + Ln('M15 21V32', 1.6, '#8fd0f2')
    return o + P(star(25.4, 25.4, 5, 5, 0.5), SUNY, 1.2)


def garden_trowel(i):
    o = P('M3 10Q3 3.6 12 4H22Q25 10 22 16H12Q3 16.4 3 10Z', STEEL, S) + Ln('M7.4 8Q9 6.4 13 6.4', 1.3, STEEL2) + Ln('M6 10H20', 1.1, STEEL3)
    return o + Ln('M23 10H28', 5.4) + Ln('M23 10H28', 2, STEEL3) + R(27, 6.6, 11.6, 6.8, 3.4, TERRA, S) + Ln('M30 8.8H35', 1.1, TERRA2)


def garden_seedlings(i):
    o = R(2, 3, 44, 34, 5, WOODP, S) + Ln('M6 6.4H42', T, WOODP2)
    for r in range(2):
        for c in range(3):
            x, y = 11 + c * 13, 13 + r * 14.4
            o += R(x - 5, y - 5, 10, 10, 2.6, SOIL, 1.1) + sprout(x, y + 3.4, 0.36, 0.9)
    return o


def bed_big(i):
    o = P('M10 30Q24 16 44 20Q70 10 98 18Q126 8 152 16Q180 8 208 18Q236 10 258 20Q280 16 290 30Z', SOIL, 3)
    o += ''.join(E(x, y, 4, 2.2, SOIL3, 0) for x, y in ((40, 25), (88, 22), (132, 20), (176, 21), (220, 22), (262, 25))) + ''.join(C(x, y, 1.6, SOIL2, 0) for x, y in ((62, 22), (112, 18.6), (198, 19), (244, 22)))
    o += R(3, 26, 294, 32, 7, WOODP, 3) + Ln('M12 31H288', 2, WOODP2) + Ln('M5 42H295', 1.6, WOODP3, BUTT) + Ln('M78 28V42M150 42V57M226 28V42', 1.6, WOODP3, BUTT)
    return o + ''.join(C(x, y, 1.8, WOODP3, 0) for x in (14, 286) for y in (35, 50))


def flower(kind):
    def fn(i):
        o = Ln('M20 67V26', 5.6) + Ln('M20 67V26', 2.4, LEAF2)
        o += G(P('M0 0Q-13 -1 -15 -13Q-3 -12 0 0Z', LEAF, S) + Ln('M-2.4 -2.6L-10.6 -9.6', 1, LEAF2), 'translate(20 54)')
        o += G(P('M0 0Q13 -1 15 -13Q3 -12 0 0Z', LEAF, S) + Ln('M2.4 -2.6L10.6 -9.6', 1, LEAF2), 'translate(20 44)')
        if kind == 'sunflower':
            for n in range(12):
                a = 2 * math.pi * n / 12
                o += E(20 + 11.4 * math.cos(a), 18 + 11.4 * math.sin(a), 5.6, 3.3, SUNY, 1.4, math.degrees(a))
            o += C(20, 18, 8.6, SOIL, S) + ''.join(C(20 + dx, 18 + dy, 0.9, SOIL2, 0) for dx, dy in ((-3, -2), (2.4, -3), (3, 2), (-2, 3), (0, 0)))
        elif kind == 'daisy':
            for n in range(9):
                a = 2 * math.pi * n / 9 - math.pi / 2
                o += E(20 + 10 * math.cos(a), 18 + 10 * math.sin(a), 6.4, 3.8, PETAL, 1.4, math.degrees(a))
            o += C(20, 18, 6, SUNY, S) + C(18.4, 16.4, 1.6, SUNY2, 0)
        else:
            o += P('M8 10Q6 32 20 32Q34 32 32 10L26 18L20 5L14 18Z', '#f2604a', S) + Ln('M12.4 17Q12 25 16 28.6', 1.6, '#f98f7c') + Ln('M20 12V24', 1.3, '#d2443a')
        return o
    return fn


G3 = 'garden'
SKYG = '#d6efe3'
add(G3, 'garden-floor', 'Greenhouse floor tiles (tile)', 120, 96, garden_floor, [0, 0], 'tiles both ways; four pavers with soil and moss between')
add(G3, 'garden-rail-straight', 'Brick border, straight', 96, 18, garden_rail_straight, [0, 9], 'butt pieces end to end')
add(G3, 'garden-rail-corner', 'Brick border, rounded corner', 44, 44, garden_rail_corner, [0, 0], 'a quarter turn of radius 28 to the centre line')
add(G3, 'garden-rail-end', 'Little pot with a sprout, end cap', 22, 22, garden_rail_end)
add(G3, 'garden-cup', 'Terracotta pot rim (under the hole)', 60, 60, garden_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G3, 'garden-sprinkler', 'Sprinkler (turns)', 40, 40, garden_sprinkler, note='three arms, so it looks right at any angle; turn it slowly about its centre')
add(G3, 'garden-spray', 'Sprinkler spray', 120, 30, garden_spray, [0, 15], 'soft blue drops fanning out to the right from the anchor; turn it with the sprinkler (one for each arm if you like)')
for kk, (bid, bname) in BEETLES.items():
    add(G3, f'garden-beetle-{kk}', f'{bname}, from above', 40, 40, (lambda b_: lambda i: G(beetle(b_, 44, i), 'translate(-2 -2.4)'))(bid),
        note=f"Beetle Match's {bname.lower()} (img/beetles/{bid}.svg), the same drawing at this size; head up; a walking bumper of radius 15")
    add(G3, f'garden-beetle-{kk}-step', f'{bname}, the other feet forward', 40, 40, (lambda b_: lambda i: G(beetle(b_, 44, i, True), 'translate(-2 -2.4)'))(bid),
        note='swap the two frames as it walks')
bumper(G3, 'garden-pot', 'Flower pot with a daisy, from above', 40, 40, garden_pot, 'bumper radius 16', w2=46)
add(G3, 'garden-bed', 'Soil bed (slow patch)', 96, 48, garden_bed, note='stretch to fit; soft edge, plain middle')
add(G3, 'garden-hose', 'Garden hose (tile)', 96, 20, garden_hose, [0, 10], 'tiles along its length (the arrows repeat every 24 and point right, the way it nudges); no end outlines')
add(G3, 'garden-planter', 'Long wooden planter (wall)', 120, 30, garden_planter, note='a solid wall; stretch it along its length')
add(G3, 'garden-header', 'Header ornament: pot with a sprout', 44, 44, garden_header, [22, 40], bg='none')
add(G3, 'garden-wall', 'Greenhouse glass and plant shelves (background)', 360, 780, garden_wall, [0, 0], 'fills the screen behind the course; big panes, flat pale sun patches, nothing glows')
add(G3, 'garden-watering-can', 'Watering can (decor)', 50, 40, garden_can)
add(G3, 'garden-trowel', 'Trowel (decor)', 40, 20, garden_trowel)
add(G3, 'garden-seedlings', 'Tray of seedlings (decor)', 48, 40, garden_seedlings)
add(G3, 'garden-leaf', 'Big leaf (decor, or for a score)', 40, 40, lambda i: cover('leaf', 40, i), note="an extra piece: Beetle Match's hiding-spot leaf (img/covers/leaf.svg); a score can sit on it in the win")
add(G3, 'garden-mushroom', 'Toadstool, from above (decor)', 34, 34, lambda i: cover('mushroom', 34, i), note="an extra piece: Beetle Match's hiding-spot mushroom (img/covers/mushroom.svg)")
add(G3, 'garden-bed-big', 'Long garden bed (the win)', 300, 60, bed_big, [150, 58], 'front view, 3-unit outline; the flowers grow from the soil line at about y 22', bg=SKYG)
for kk, kind in (('a', 'sunflower'), ('b', 'daisy'), ('c', 'tulip')):
    add(G3, f'garden-flower-{kk}', f'Flower: {kind} (the win)', 40, 70, flower(kind), [20, 68], 'grow it up from the anchor', bg=SKYG)
for kk, (bid, bname) in BEETLES.items():
    add(G3, f'garden-beetle-front-{kk}', f'{bname}, looking at you (the win)', 50, 40, (lambda b_: lambda i: G(beetle(b_, 46, i), 'translate(2 -4.6)'))(bid), [25, 38],
        f"Beetle Match's {bname.lower()}, the same drawing: its beetles are drawn from above with their faces up, looking at you, so it climbs the flower head up", bg=SKYG)
add(G3, 'garden-drop', 'Water drop', 14, 18, lambda i: G(P('M7 2C10.6 7 12 9.6 12 11.6A5 5 0 0 1 2 11.6C2 9.6 3.4 7 7 2Z', WATERC, 1.8, WATER3) + Ln('M4.6 11A2.6 2.6 0 0 0 6.4 13.6', 1.1, '#fff'), ''), bg=SKYG)

EMB_GARDEN = G(beetle('ladybird', 46, 'sign-garden-lb'), 'translate(13 12.6)')
add('ui', 'sign-garden', 'World sign: Greenhouse Garden', 72, 88, golf.sign(EMB_GARDEN, '#bfe0a0'), [36, 84],
    "no locks, no stars; every world is open; the ladybird is Beetle Match's", bg='none')

# ---- Luigi, the caddie, in a straw hat and a gardening apron
STRAW = ('<g transform="rotate(-5 100 44)">'
         f'<ellipse cx="100" cy="47" rx="50" ry="10.6" fill="#f2d38a" {K}/>'
         f'<path d="M71 47C70 22 84 12 100 12C116 12 130 22 129 47Q100 54 71 47Z" fill="#f7dfa2" {K}/>'
         '<path d="M72.2 37.6Q100 45 127.8 37.6L128.6 46.4Q100 53.4 71.4 46.4Z" fill="#6cc79d" stroke="#7a4e32" stroke-width="3"/>'
         '<path d="M80 26Q84 19 92 17M62 46.6Q70 49.6 80 50.6" fill="none" stroke="#fbeec4" stroke-width="2.6" stroke-linecap="round"/>'
         '<path d="M96 28h9M108 21h8M86 34h7" fill="none" stroke="#e3bf6e" stroke-width="2" stroke-linecap="round"/></g>')
APRON = ('<path d="M84 172L76 160M116 172L124 160" fill="none" stroke="#7a4e32" stroke-width="7"/><path d="M84 172L76 160M116 172L124 160" fill="none" stroke="#8ccf74" stroke-width="3"/>'
         f'<path d="M82 170H118L121 190C131 193 137 202 137 213Q137 227 100 227Q63 227 63 213C63 202 69 193 79 190Z" fill="#8ccf74" {K}/>'
         '<path d="M86 204H114V213Q114 219 108 219H92Q86 219 86 213Z" fill="#fff6dc" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/>'
         '<path d="M100 211V205" fill="none" stroke="#5aa148" stroke-width="2.2" stroke-linecap="round"/>'
         '<path d="M100 207Q95 206 94 201Q99 201 100 207ZM100 207Q105 206 106 201Q101 201 100 207Z" fill="#5aa148"/>'
         '<path d="M88 177H104" fill="none" stroke="#b7e3a0" stroke-width="2.6" stroke-linecap="round"/>')


def held_can(x, y, side):
    s = side
    o = (f'<path d="M{15 * s} -24L{36 * s} -50" fill="none" stroke="#7a4e32" stroke-width="13.6" stroke-linecap="round"/>'
         f'<path d="M{15 * s} -24L{36 * s} -50" fill="none" stroke="{WATER3}" stroke-width="6.4" stroke-linecap="round"/>'
         f'<path d="M{28 * s} -52L{44 * s} -58L{41 * s} -41Z" fill="{WATER2}" {K}/>')
    o += (f'<path d="M{-17 * s} -37q{-15 * s} 1 {-15 * s} 13t{15 * s} 13" fill="none" stroke="#7a4e32" stroke-width="10.4" stroke-linecap="round"/>'
          f'<path d="M{-17 * s} -37q{-15 * s} 1 {-15 * s} 13t{15 * s} 13" fill="none" stroke="{WATER3}" stroke-width="3.6" stroke-linecap="round"/>')
    o += f'<rect x="-19" y="-44" width="38" height="40" rx="8" fill="{WATER3}" {K}/><rect x="-19" y="-44" width="38" height="11" rx="5.5" fill="{WATER2}" {K}/>'
    o += f'<path d="M-9 -25V-10" fill="none" stroke="#8fd0f2" stroke-width="3" stroke-linecap="round"/>'
    return G(o, f'translate({x} {y}) rotate({4 * side})')


cast_set('garden', 'luigi', 'luigi-garden', -1, held_can, APRON + STRAW, (-17, -44, 234), fur='#fffaf2')

ITEMS = b4.MINE[N0:]


# ------------------------------------------------------------------ one phone-size hole per world
def knobs(pts, fn_id):
    return ''.join(g(fn_id, x, y) for x, y in pts)


def scene_ski():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['ski-wall']['fn']('w')
    o += g('ski-snowman', 30, 368) + g('ski-skis', 334, 420) + g('ski-cocoa', 28, 520) + g('ski-pine', 334, 590, 0, 0.9) + g('ski-pine', 26, 640, 20, 0.8)
    o += tiles('ski-floor', 'sc-ski', d)
    o += g('ski-ice', 180, 388, 0, 1.5) + g('ski-snowbank', 118, 300, 0, 0.9)
    o += rope(d, 10, LOG) + Ln(d, 5.4, SNOW3) + Ln(d, 3.4, SNOW)
    o += knobs(((60, 450), (300, 450)), 'ski-rail-end')
    o += ''.join(g('ski-cable', x, 520) for x in (84, 180)) + g('ski-pylon', 84, 520) + g('ski-pylon', 276, 520) + g('ski-chair', 196, 520)
    o += g('ski-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=WORLDS['ski']['flagCloth'])
    o += g('ski-pine', 104, 430) + g('ski-pine', 262, 336) + g('ski-snowball', 252, 446) + g('ski-snowball', 100, 590) + g('ski-snowball', 132, 240)
    o += g('ski-sled', 200, 600)
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, -4) + g('ball', 180, 676)


def scene_sea():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['sea-wall']['fn']('w')
    o += g('sea-treasure', 30, 356) + g('sea-starfish', 332, 300) + g('sea-seaweed', 332, 520) + g('sea-starfish', 30, 560, 20, 0.8)
    o += tiles('sea-floor', 'sc-sea', d)
    o += g('sea-seaweed-bed', 116, 630, 0, 0.9)
    o += '<clipPath id="sc-cur"><rect x="76" y="300" width="150" height="60"/></clipPath><g clip-path="url(#sc-cur)">' + g('sea-current', 76, 330) + g('sea-current', 172, 330) + '</g>'
    o += g('sea-bubbles', 268, 560) + g('sea-bubbles', 268, 464) + g('sea-bubbler', 268, 558)
    o += rope(d, 10, ROCKC) + knobs(((60, 450), (300, 450)), 'sea-rail-end')
    o += g('sea-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=WORLDS['sea']['flagCloth'])
    o += g('sea-clam', 110, 250) + g('sea-clam-open', 180, 452) + g('sea-coral', 100, 420) + g('sea-coral', 214, 620, 20) + g('sea-rock', 110, 520)
    o += g('sea-fish-a', 180, 392) + g('sea-fish-b', 132, 566) + G(g('sea-fish-c', 0, 0), 'translate(212 520) scale(-1 1)')
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, 4) + g('ball', 180, 676)


def scene_garden():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['garden-wall']['fn']('w')
    o += g('garden-watering-can', 30, 340) + g('garden-seedlings', 332, 300) + g('garden-trowel', 332, 520, 70) + g('garden-mushroom', 30, 560) + g('garden-leaf', 332, 640, 0, 0.9)
    o += tiles('garden-floor', 'sc-gar', d)
    o += g('garden-bed', 116, 622, 0, 0.9)
    o += ''.join(g('garden-hose', x, 330) for x in (76, 172)) + C(76, 330, 6.4, '#f5c84c', S) + C(268, 330, 6.4, '#f5c84c', S)
    for a in (-60, 60, 180):
        o += g('garden-spray', 180, 452, a, 0.62)
    o += rope(d, 10, TERRA) + knobs(((60, 450), (300, 450)), 'garden-rail-end')
    o += g('garden-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=WORLDS['garden']['flagCloth'])
    o += g('garden-sprinkler', 180, 452, 30) + g('garden-pot', 104, 250) + g('garden-pot', 262, 400) + g('garden-pot', 98, 520)
    o += g('garden-beetle-a', 120, 392, 90) + g('garden-beetle-b-step', 240, 540, -90) + g('garden-beetle-c', 212, 610, 0) + g('garden-planter', 220, 668, 0, 0.6)
    return o + g('tee-mat', 150, 676) + g('aim-dots', 150, 660, -4) + g('ball', 150, 676)


SCENES = {'ski': scene_ski, 'sea': scene_sea, 'garden': scene_garden}
FLOORS = {'ski': '#dfeaf6', 'sea': SAND, 'garden': PAVE}


def img(path, x, y, w, extra=''):
    return f'<img src="../{path}.svg" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;{extra}">'


def win_box(title, note, bg, inner, h=300):
    return (f'<h2>{title}</h2><div class="note">{note}</div>'
            f'<div style="position:relative;width:300px;height:{h}px;margin:0 auto;background:{bg};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">{inner}</div>')


def sign_card(show, w):
    return '<h2>The map sign</h2><div class="note">Mr. Picky 3 places it on the 18-spot world map.</div><div class="grid">' + show(f'sign-{w}', 1.6) + '</div>'


def extra_ski(show):
    o = img('ski/ski-lodge-lit', 30, 6, 240)
    for x in (52, 150, 248):
        cy, k = 262.0, 0.8
        for n, sc in enumerate((1, .76, .57)):
            r = 26 * sc * k
            if n:
                cy -= prev + r - 5
            o += img('ski/ski-snowball-big', x - 30 * sc * k, cy - 28 * sc * k, 60 * sc * k)
            prev = r
        fk = 2 * r / 34
        o += img('ski/ski-snowman-face', x - 30 * fk, cy - 20 * fk, 60 * fk)
    for x, y in ((20, 30), (270, 50), (140, 6), (236, 150), (96, 184), (10, 140)):
        o += img('ski/ski-flake', x, y, 16)
    o += img('ski/ski-mug', 86, 252, 34)
    return win_box('The win: nine snowballs, three snowmen', 'Front-on pieces, put together to check the sizes.', '#a9c8e6', o) + sign_card(show, 'ski')


def extra_sea(show):
    o = img('sea/sea-clam-big-open', 70, 158, 160)
    for n in range(9):
        x, y = 12 + (n % 5) * 58 + (29 if n >= 5 else 0), 8 + (n // 5) * 62
        o += img(f'sea/sea-fish-front-{"abc"[n % 3]}', x, y, 52)
        o += img('sea/sea-bubble', x + 40, y - 2, 18)
    o += img('sea/sea-fish-a', 8, 180, 48) + img('sea/sea-fish-c', 244, 150, 48, 'transform:scaleX(-1)') + img('sea/sea-clam-big', 10, 236, 70)
    return win_box('The win: the clam opens, nine fish turn to face you', 'Front-on pieces, put together to check the sizes.', WATER, o) + sign_card(show, 'sea')


def extra_garden(show):
    o = img('garden/garden-bed-big', 0, 236, 300)
    for n in range(9):
        x = 14 + n * 30.4
        o += img(f'garden/garden-flower-{"abc"[n % 3]}', x, 188 - (n % 2) * 14, 40 * .8)
        o += img(f'garden/garden-beetle-front-{"abc"[(n + 1) % 3]}', x - 2, 160 - (n % 2) * 14, 36)
    o += img('garden/garden-sprinkler', 130, 60, 40) + ''.join(img('garden/garden-drop', x, y, 12) for x, y in ((90, 40), (120, 22), (160, 18), (196, 36), (214, 70), (76, 76)))
    o += img('garden/garden-leaf', 20, 20, 44)
    return win_box('The win: nine flowers, a beetle on each', 'Front-on pieces, put together to check the sizes.', SKYG, o) + sign_card(show, 'garden')


EXTRA = {'ski': extra_ski, 'sea': extra_sea, 'garden': extra_garden}
TAG = (' Worlds 14 to 16 add the groups ski (caddie Snowball, ids snowball-ski-*), sea (caddie Mochi, ids mochi-sea-*) and garden (caddie Luigi, ids '
       'luigi-garden-*) and their ui/sign-* pieces, made by _src/world14_16.py; they reuse drawings from Snowfall Stars, Fish Tanks, Two by Two and '
       'Beetle Match (each note says which).')


def main():
    want = [w for w in sys.argv[1:] if w in WORLDS] or list(WORLDS)
    items = [it for it in ITEMS if it['group'] in want or (it['group'] == 'ui' and it['id'][5:] in want)]
    b4.build(items, {w: WORLDS[w] for w in want}, {w: SCENES[w] for w in want}, FLOORS, TAG, extra=EXTRA)
    m = json.load(open(os.path.join(golf.ART, 'manifest.json'), encoding='utf-8'))
    have = {e['id'] for e in m['items']}
    lost = [it['id'] for it in items if it['id'] not in have]
    print('missing from the manifest:', lost or 'none')


if __name__ == '__main__':
    main()
