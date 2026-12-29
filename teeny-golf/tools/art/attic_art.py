# Teeny Golf art, world 22: Rainy Day Attic (up in the attic on a rainy afternoon). Writes teeny-golf/img/attic/* and
# img/ui/sign-attic.svg into the worktree and merges its entries into img/manifest.json (repeatable: it only replaces
# its own entries). Blueberry the caddie wears a knitted mustard scarf in every frame and cheers with a red toy block.
# Course pieces (the toppling blocks, trunks, hat boxes, tops, the quilt, tubes, the toy chest...) are drawn in
# js/worlds/attic.js; the setting in js/glow/attic.js.
import json, os, random, sys
import golf
import batch4 as b4
from batch4 import *
import west_art

WT = r"C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/golf22-wt/teeny-golf/img"
N0 = len(b4.MINE)
add, K = b4.add, b4.K
W22 = dict(name='Rainy Day Attic', caddie='blueberry', caddiePrefix='blueberry-attic', flagCloth='#e0584c', floor='attic-floor', wall='attic-wall',
           prop='red toy block', outfit='knitted scarf')
b4.WORLDS['attic'] = W22

RUG, RUG2, RUG3 = '#a9d3cb', '#8fc2b8', '#c4e2dc'
WALL, WALL2, WALL3 = '#6f86a8', '#7f96b8', '#5e7596'
WOOD, WOOD2, WOOD3 = '#b9824f', '#d6a56c', '#93633a'
RED, RED2, CREAM, GOLD, MUST, MUST2, TEAL = '#e0584c', '#b8443a', '#fff6e4', '#f0c24e', '#e8b443', '#f5d47e', '#4fa79b'


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def star(x, y, r, col, sw=0):
    pts = []
    for i in range(10):
        a = math.pi * 2 * i / 10 - math.pi / 2
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(f'{n(x + math.cos(a) * rr)} {n(y + math.sin(a) * rr)}')
    return P('M' + 'L'.join(pts) + 'Z', col, sw)


def toy_block(x, y, s, col, dark, sw=2.4, mark=True):
    """A toy block seen a little from above: its front face, a lighter top, a gold star painted on the front."""
    o = P(f'M{n(x)} {n(y + s * 0.28)}L{n(x + s * 0.28)} {n(y)}H{n(x + s * 1.28)}V{n(y + s)}L{n(x + s)} {n(y + s * 1.28)}H{n(x)}Z', dark, sw)
    o += P(f'M{n(x)} {n(y + s * 0.28)}L{n(x + s * 0.28)} {n(y)}H{n(x + s * 1.28)}L{n(x + s)} {n(y + s * 0.28)}Z', MUST2 if col == RED else '#fff1d6', sw * 0.8)
    o += R(x, y + s * 0.28, s, s, 2, col, sw)
    if mark:
        o += star(x + s * 0.5, y + s * 0.78, s * 0.3, GOLD, sw * 0.5)
    return o


def raindrop(x, y, s, col):
    return P(f'M{n(x)} {n(y - s)}Q{n(x + s * 0.75)} {n(y)} {n(x + s * 0.6)} {n(y + s * 0.35)}A{n(s * 0.6)} {n(s * 0.6)} 0 0 1 {n(x - s * 0.6)} {n(y + s * 0.35)}Q{n(x - s * 0.75)} {n(y)} {n(x)} {n(y - s)}Z', col, 0)


def a_header(i):
    return toy_block(6, 8, 24, RED, RED2) + raindrop(37, 10, 5, '#78a7dc')


def a_floor(i):
    """The attic's old teal rug, tiles both ways: soft teal with a loose scatter of tiny darker diamonds, cream dots and
    little four-point sparkles (nothing touches the edges, so it repeats cleanly)."""
    o = R(-1, -1, 122, 98, 0, RUG, 0)
    for r in range(4):
        for c in range(4):
            x, y = 15 + c * 30 + (15 if r % 2 else 0), 12 + r * 24
            if x > 112 or y > 88:
                continue
            k = (r * 3 + c) % 3
            if k == 0:
                o += P(f'M{x} {y - 3.4}L{x + 2.6} {y}L{x} {y + 3.4}L{x - 2.6} {y}Z', RUG2, 0)
            elif k == 1:
                o += C(x, y, 1.5, RUG3, 0)
            else:   # a tiny four-point sparkle
                o += P(f'M{x} {y - 4}L{x + 1} {y - 1}L{x + 4} {y}L{x + 1} {y + 1}L{x} {y + 4}L{x - 1} {y + 1}L{x - 4} {y}L{x - 1} {y - 1}Z', RUG3, 0)
    o += C(64, 52, 1.3, RUG3, 0) + C(68.5, 52, 1.3, RUG3, 0) + C(66.2, 48.4, 1.3, RUG3, 0)
    return o


def a_wall(i):
    """The rainy-day wallpaper behind the course: a soft slate blue with sparse flat motifs (a raindrop, a little cloud,
    a paper boat, a toy block), flat colour along the top and bottom edges so it repeats up the screen."""
    o = R(0, 0, 360, 780, 0, WALL, 0)
    for r in range(12):
        for c in range(6):
            x, y, k = c * 64 + (32 if r % 2 else 0) + 12, r * 64 + 36, (r * 3 + c) % 4
            if k == 0:
                o += raindrop(x, y, 6, WALL2)
            elif k == 1:   # a little cloud
                o += C(x - 4, y + 1, 4.5, WALL2, 0) + C(x + 2, y - 2, 5.5, WALL2, 0) + C(x + 7, y + 1.5, 4, WALL2, 0) + R(x - 8, y + 1, 18, 4.5, 2, WALL2, 0)
            elif k == 2:   # a paper boat
                o += P(f'M{x - 8} {y + 1}H{x + 8}L{x + 5} {y + 6}H{x - 5}Z', WALL2, 0) + P(f'M{x - 3} {y + 1}L{x} {y - 7}L{x + 4} {y + 1}Z', WALL2, 0)
            else:          # a toy block
                o += R(x - 5, y - 5, 10, 10, 2, WALL2, 0) + C(x, y, 1.8, WALL, 0)
    return o


EMB = toy_block(22, 26, 24, RED, RED2) + raindrop(56, 28, 5.5, '#78a7dc')
add('ui', 'sign-attic', 'World sign: Rainy Day Attic', 72, 88, golf.sign(EMB, '#c4e2dc'), [36, 84], 'no locks, no stars; every world is open. The emblem is a red toy block and a raindrop', bg='none')
add('attic', 'attic-floor', 'Old teal rug (tile)', 120, 96, a_floor, [0, 0], 'tiles both ways; teal rug with tiny diamonds, dots and sparkles, all clear of the edges')
b4.rails('attic', WOOD, WOOD2, GOLD, Ln('M22 12.5H74', 1.3, WOOD3), 'Pine rafter rail')
add('attic', 'attic-header', 'Header ornament: a red toy block and a raindrop', 44, 44, a_header, [22, 40], bg='none')
add('attic', 'attic-wall', 'Rainy-day blue (background)', 360, 780, a_wall, [0, 0], 'fills the screen behind the course and repeats up it; flat motifs, nothing glows')


# ---- Blueberry in a knitted mustard scarf, cheering with a red toy block
SCARF = (f'<g>'
         f'<path d="M106 172L124 204Q126 209 120 210L108 211Q103 211 102 206L96 176Z" fill="{MUST}" {K}/>'
         f'<path d="M104 200L121 198" fill="none" stroke="{CREAM}" stroke-width="3.2" stroke-linecap="round"/>'
         f'<path d="M106 211L107 218M112 211L113 219M118 210L120 217" fill="none" stroke="#7a4e32" stroke-width="6" stroke-linecap="round"/>'
         f'<path d="M106 211L107 218M112 211L113 219M118 210L120 217" fill="none" stroke="{MUST2}" stroke-width="2.8" stroke-linecap="round"/>'
         f'<path d="M66 162Q100 178 134 162L136 177Q100 195 64 177Z" fill="{MUST}" {K}/>'
         f'<path d="M72 170Q100 183 128 170" fill="none" stroke="{MUST2}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 5"/>'
         f'<path d="M93 176Q100 180 107 176L109 186Q100 190 91 186Z" fill="#d9a23a" {K}/>'
         f'</g>')


def held_block(x, y, side):
    o = toy_block(-20, -46, 30, RED, RED2, sw=3)
    return G(o, f'translate({x} {y}) rotate({8 * side})')


HOOF = '#5d4a3a'   # his hooves (dress-up/tools/blueberry-spec.js, Trail Ride): every hand, foot and held paw is this colour
HEAD = ('<path d="M100,52 C142,52 164,72 166,102 C167,114 172,124 172,138 C172,160 142,172 100,172 C58,172 28,160 28,138 '
        'C28,124 33,114 34,102 C36,72 58,52 100,52 Z" fill="#93b6ea" transform="translate(0,-6)"/>')
HEAD_LINE = HEAD.replace('fill="#93b6ea"', 'fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"')
REACH_HOOF = '<ellipse cx="40" cy="203" rx="13" ry="11"/>'


def bb_friend(who, pid, up_l=False, up_r=False, hat='', reach=False):
    """Blueberry with the scarf tucked UNDER his head (head and face on top), and the hoof at the end of a reaching arm."""
    t = golf.friend(who, pid, up_l, up_r, hat, reach)
    if reach:   # golf.friend now moves the hoof to the reaching arm's end itself
        assert t.count(REACH_HOOF) == 0 and t.count('<ellipse cx="20" cy="209" rx="12" ry="10.5"/>') == 1
    assert t.count(HEAD) == 1
    return t.replace(HEAD, SCARF + HEAD_LINE + HEAD)


b4.friend = bb_friend   # this script only builds the attic pieces, so the swap touches nothing else
b4.caddie('attic', 'blueberry', 'blueberry-attic', -1, held_block, label='Rainy Day Attic caddie', paw=HOOF)


def a_stand(i):
    pr = held_block(190, 158, 1) + golf.paw(185, 161, HOOF, 10, 9)
    return bb_friend('blueberry', i, True, True) + pr + golf.cheer_marks(-14, 20, -1)


b4.add('attic', 'blueberry-attic-stand', 'Blueberry, Rainy Day Attic caddie: standing off the lane with his toy block', b4.CAST_VB[2], b4.CAST_VB[3], a_stand, [100, 236],
       'Both arms up, the block in one hoof, no flag: for holes where he stands away from the cup (the flag stays in the cup). The body is house size: feet at the anchor.')
b4.BY['blueberry-attic-stand']['vb'] = b4.CAST_VB
b4.face_box('attic', 'blueberry', 'blueberry-attic', (-17, -17, 234), note='Rainy Day Attic only: Blueberry in his knitted scarf, for the tip bubble; framed like COZY_VISIT.portrait')
ITEMS = b4.MINE[N0:]

if __name__ == '__main__':
    m, man = west_art.build(ITEMS, {'attic': W22}, art=WT)
    tag = " World 22 adds the group attic (Rainy Day Attic, caddie Blueberry in a knitted scarf, ids blueberry-attic-*) and ui/sign-attic, made by attic_art.py; its course pieces are drawn in js/worlds/attic.js."
    if tag not in m['about']:
        m['about'] += tag
    if 'attic' not in m['worldOrder']:
        m['worldOrder'].append('attic')
    if len(m['mapPositions']) < 22:
        m['mapPositions'].append([236, 1564])   # the 22-spot map art
    json.dump(m, open(os.path.join(WT, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print(len(man), 'pieces:', ', '.join(e['id'] for e in man))
