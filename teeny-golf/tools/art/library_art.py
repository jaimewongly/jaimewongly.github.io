# Teeny Golf art, world 21: Storybook Library (the town library after hours). Writes teeny-golf/img/library/* and
# img/ui/sign-library.svg into the worktree and merges its entries into img/manifest.json (repeatable: it only replaces
# its own entries). Pickle the caddie wears a red bow tie in every frame and cheers with a red book.
# Course pieces (bookcases, the red book, ladders, drawers...) are drawn in js/worlds/library.js; the setting in
# js/glow/library.js. The books, teacup, teapot and fern come from house/js/props.js and the chess pawns from Chess Pals,
# copied in whole (librarysrc/, dumped by dump_src.py).
import json, math, os, random, re, sys
import golf
import batch4 as b4
from batch4 import *
import west_art

WT = r"C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/golf21-wt/teeny-golf/img"
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'librarysrc')
N0 = len(b4.MINE)
add, K = b4.add, b4.K
W21 = dict(name='Storybook Library', caddie='gator', caddiePrefix='gator-library', flagCloth='#c8504a', floor='library-floor', wall='library-wall',
           prop='red book', outfit='bow tie')
b4.WORLDS['library'] = W21

SAGE, SAGE2, SAGE3 = '#cfe0c0', '#b8cfa6', '#e0edd4'
WALL, WALL2 = '#4f7a6a', '#5f8a79'
WOOD, WOOD2, WOOD3 = '#a8683f', '#c48452', '#84502f'
RED, RED2, CREAM, GOLD = '#c8504a', '#e07468', '#fff8e8', '#e8b84a'


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


# ---- a closed book (front cover toward you), in a 30 x 40 box, the bottom at y 38: a red cloth cover, a rounded
# spine on the left with gilt bands, a gilt frame and title plate (no letters)
def book_front(col=RED, col2='#a83f3a', gilt=GOLD, sw=2.4):
    o = P('M7 4H26Q28 4 28 6V36Q28 38 26 38H7Z', col, sw)
    o += P('M7 4Q2 4 2 9V33Q2 38 7 38Z', col2, sw)
    o += Ln('M3 10H7M3 32H7', 1.6, gilt)
    o += R(11, 9, 13, 24, 1.5, 'none', 1.4, col=gilt)
    o += R(13, 13, 9, 6, 1, CREAM, 1.2)
    o += P('M17.5 24l2.4 2.6l-2.4 2.6l-2.4-2.6Z', gilt, 0)
    o += Ln('M26 5V37', 1.2, '#e8877c')
    return o


# ---- an open book seen from above, in a 40 x 28 box: two cream pages curving down to the spine, page lines, a
# ribbon bookmark (the header ornament and the sign's emblem)
def open_book(sw=2.2):
    o = P('M20 7Q11 2 3 4V24Q11 22 20 26Q29 22 37 24V4Q29 2 20 7Z', RED, sw)
    o += P('M20 8Q12 4 5 6V22Q12 20.5 20 24Z', CREAM, sw * 0.8)
    o += P('M20 8Q28 4 35 6V22Q28 20.5 20 24Z', '#f8efdc', sw * 0.8)
    for k in range(4):
        y = 10 + k * 3.2
        o += Ln(f'M8 {n(y)}Q13 {n(y - 1.2)} 17 {n(y + 0.6)}', 1, '#d9c9a8') + Ln(f'M23 {n(y + 0.6)}Q27 {n(y - 1.2)} 32 {n(y)}', 1, '#d9c9a8')
    o += P('M26 21.6V28L28 26.4L30 28V21.4Z', GOLD, 1.2)
    return o


def l_header(i):
    return G(open_book(), 'translate(2 6)') + Ln('M8 40.5H36', 2.2, WOOD3)


def l_floor(i):
    """The reading-room carpet, tiles both ways: soft sage with a loose scatter of tiny darker sage lozenges, little
    books and pale dots, and one little cluster of three dots (nothing touches the edges, so it repeats cleanly)."""
    rnd = random.Random(2121)
    o = R(-1, -1, 122, 98, 0, SAGE, 0)
    for r in range(4):
        for c in range(4):
            x, y = 15 + c * 30 + (15 if r % 2 else 0), 12 + r * 24
            if x > 112 or y > 88:
                continue
            k = (r * 3 + c) % 3
            if k == 0:
                o += P(f'M{x} {y - 3.4}L{x + 2.6} {y}L{x} {y + 3.4}L{x - 2.6} {y}Z', SAGE2, 0)
            elif k == 1:
                o += C(x, y, 1.5, SAGE3, 0)
            else:   # a tiny closed book
                o += R(x - 3.5, y - 4.5, 7, 9, 1, SAGE2, 0) + Ln(f'M{x - 1.8} {y - 4.5}V{y + 4.5}', 1, SAGE3)
    o += C(64, 52, 1.3, SAGE3, 0) + C(68.5, 52, 1.3, SAGE3, 0) + C(66.2, 48.4, 1.3, SAGE3, 0)
    return o


def l_wall(i):
    """The wallpaper behind the course: a deep library green with sparse flat motifs (a little book, a crescent moon,
    a four-point star, a quill), flat colour along the top and bottom edges so it repeats up the screen."""
    o = R(0, 0, 360, 780, 0, WALL, 0)
    for r in range(12):
        for c in range(6):
            x, y, k = c * 64 + (32 if r % 2 else 0) + 12, r * 64 + 36, (r * 3 + c) % 4
            if k == 0:   # a little book
                o += R(x - 4.5, y - 6, 9, 12, 1, WALL2, 0) + Ln(f'M{x - 2.5} {y - 6}V{y + 6}', 1.2, WALL)
            elif k == 1:  # a crescent moon
                o += f'<path d="M{x + 3} {y - 6}A6.5 6.5 0 1 0 {x + 3} {y + 6}A5 5 0 1 1 {x + 3} {y - 6}Z" fill="{WALL2}"/>'
            elif k == 2:  # a four-point star
                o += P(f'M{x} {y - 6}L{x + 1.6} {y - 1.6}L{x + 6} {y}L{x + 1.6} {y + 1.6}L{x} {y + 6}L{x - 1.6} {y + 1.6}L{x - 6} {y}L{x - 1.6} {y - 1.6}Z', WALL2, 0)
            else:         # a quill
                o += P(f'M{x - 5} {y + 6}Q{x - 2} {y - 4} {x + 5} {y - 7}Q{x + 2} {y + 1} {x - 5} {y + 6}Z', WALL2, 0) + Ln(f'M{x - 6} {y + 7.5}L{x - 3} {y + 3.5}', 1.4, WALL2)
    return o


EMB = G(open_book(), 'translate(16 20)')
add('ui', 'sign-library', 'World sign: Storybook Library', 72, 88, golf.sign(EMB, '#cfe0c0'), [36, 84], 'no locks, no stars; every world is open. The emblem is an open book', bg='none')
add('library', 'library-floor', 'Reading-room carpet (tile)', 120, 96, l_floor, [0, 0], 'tiles both ways; sage carpet with tiny lozenges and dots, all clear of the edges')
b4.rails('library', WOOD, WOOD2, GOLD, Ln('M22 12.5H74', 1.3, WOOD3), 'Walnut bookshelf rail')
add('library', 'library-header', 'Header ornament: an open book', 44, 44, l_header, [22, 40], bg='none')
add('library', 'library-wall', 'Library green (background)', 360, 780, l_wall, [0, 0], 'fills the screen behind the course and repeats up it; flat motifs, nothing glows')


# ---- Pickle in a red bow tie, cheering with a red book
TIE = (f'<g transform="translate(100 168)">'
       f'<path d="M-3 -4L-19 -12Q-24 -12 -24 -6V6Q-24 12 -19 12L-3 4Z" fill="{RED}" {K}/>'
       f'<path d="M3 -4L19 -12Q24 -12 24 -6V6Q24 12 19 12L3 4Z" fill="{RED}" {K}/>'
       f'<path d="M-18 -6Q-14 -2 -18 4M18 -6Q14 -2 18 4" fill="none" stroke="{RED2}" stroke-width="2.6" stroke-linecap="round"/>'
       f'<rect x="-6.5" y="-7" width="13" height="14" rx="4" fill="#a83f3a" {K}/></g>')


def held_book(x, y, side):
    o = G(book_front(sw=3), 'translate(-15 -40) scale(1.25)')
    return G(o, f'translate({x} {y}) rotate({8 * side})')


b4.caddie('library', 'gator', 'gator-library', -1, held_book, label='Storybook Library caddie', over=TIE)


def l_stand(i):
    furc = b4.fur('gator')
    pr = held_book(190, 158, 1) + golf.paw(185, 161, furc, 10, 9)
    return golf.friend('gator', i, True, True) + TIE + pr + golf.cheer_marks(-14, 20, -1)


b4.add('library', 'gator-library-stand', 'Pickle, Storybook Library caddie: standing off the lane with his book', b4.CAST_VB[2], b4.CAST_VB[3], l_stand, [100, 236],
       'Both arms up, the book in one paw, no flag: for holes where he stands away from the cup (the flag stays in the cup). The body is house size: feet at the anchor.')
b4.BY['gator-library-stand']['vb'] = b4.CAST_VB
b4.face_box('library', 'gator', 'gator-library', (-17, -17, 234), over=TIE, note='Storybook Library only: Pickle in his red bow tie, for the tip bubble; framed like COZY_VISIT.portrait')

# ---- borrowed drawings, copied in whole: house/js/props.js (books, teacup, teapot, fern) and Chess Pals (pawns)
BORROW = [('book-0', 'A standing book (props.js book, variant 0)'), ('book-1', 'A book lying on its side (props.js book, variant 1)'),
          ('book-2', 'A stack of three books (props.js book, variant 2)'), ('teacup-0', 'A teacup (props.js teacup)'), ('teapot-0', 'A teapot (props.js teapot)'),
          ('fern-pot-0', 'A potted fern (props.js fern-pot)'), ('pawn-w', 'A cream chess pawn (Chess Pals)'), ('pawn-b', 'A cocoa chess pawn (Chess Pals)'),
          ('knight-w', 'A cream chess knight (Chess Pals)'), ('king-b', 'A cocoa chess king (Chess Pals)')]
for k, nm in BORROW:
    p = os.path.join(SRC, k + '.svg')
    if not os.path.exists(p):
        continue
    t = open(p, encoding='utf-8').read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', t).group(1).split()]
    inner = t[t.index('>') + 1:t.rindex('</svg>')]
    inner = re.sub(r'\bid="([^"]+)"', lambda m: f'id="lib-{k}-{m.group(1)}"', inner)
    inner = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#lib-{k}-{m.group(1)})', inner)
    inner = re.sub(r'href="#([^"]+)"', lambda m: f'href="#lib-{k}-{m.group(1)}"', inner)
    add('library', f'library-{k}', nm, vb[2], vb[3], (lambda i, inner=inner: inner), [vb[0] + vb[2] / 2, vb[1] + vb[3]],
        'copied whole from ' + ('Chess Pals js/art.js piece()' if 'pawn' in k or 'knight' in k or 'king' in k else 'house/js/props.js') + '; base on the anchor line')
    b4.BY[f'library-{k}']['vb'] = tuple(vb)
ITEMS = b4.MINE[N0:]

if __name__ == '__main__':
    m, man = west_art.build(ITEMS, {'library': W21}, art=WT)
    tag = " World 21 adds the group library (Storybook Library, caddie Pickle in a red bow tie, ids gator-library-*) and ui/sign-library, made by library_art.py; its course pieces are drawn in js/worlds/library.js."
    if tag not in m['about']:
        m['about'] += tag
    if 'library' not in m['worldOrder']:
        m['worldOrder'].append('library')
    if len(m['mapPositions']) < 21:
        m['mapPositions'].append([112, 1492])   # the 21-spot map art
    json.dump(m, open(os.path.join(WT, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print(len(man), 'pieces:', ', '.join(e['id'] for e in man))
