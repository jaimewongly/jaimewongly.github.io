# Teeny Golf art, world 20: Fossil Hall (the museum's dinosaur hall). Writes teeny-golf/img/fossil/* and
# img/ui/sign-fossil.svg into the worktree and merges its entries into img/manifest.json (repeatable: it only replaces
# its own entries). Camel the caddie wears an explorer's hat in every frame and cheers with a dinosaur bone.
# Course pieces are drawn in js/worlds/fossil.js; the setting in js/glow/fossil.js.
import json, math, os, random, re, sys
import golf
import batch4 as b4
from batch4 import *
import west_art

WT = west_art.WT
N0 = len(b4.MINE)
add = b4.add
W20 = dict(name='Fossil Hall', caddie='camel', caddiePrefix='camel-fossil', flagCloth='#5fb3a6', floor='fossil-floor', wall='fossil-wall',
           prop='dinosaur bone', outfit="explorer's hat")
b4.WORLDS['fossil'] = W20

STONE, STONE2, STONE3 = '#efe2c8', '#e4d3b3', '#f6ecd8'
PLUM, PLUM2 = '#8f7aa8', '#9d89b5'
BONE, BONE2 = '#f6ead2', '#e0cfb2'
KHAKI, KHAKI2, KHAKI3 = '#e3cf9a', '#d1b97c', '#f0e2b8'
WOOD, WOOD2, WOOD3 = '#b77a4a', '#d29a66', '#93603a'
TEAL, CREAM, GOLD = '#5fb3a6', '#fff8e8', '#f5c84c'


def bone(x0, y0, x1, y1, w=7, col=BONE, sw=2.4):
    """A cartoon bone from (x0, y0) to (x1, y1): a shaft with two knobs at each end."""
    a = math.atan2(y1 - y0, x1 - x0); L = math.hypot(x1 - x0, y1 - y0)
    k = w * 0.95
    o = (C(0, -k * 0.7, k, col, sw) + C(0, k * 0.7, k, col, sw) + C(L, -k * 0.7, k, col, sw) + C(L, k * 0.7, k, col, sw)
         + R(0, -w / 2, L, w, 0, col, sw) + R(0, -w / 2 + sw / 2, L, w - sw, 0, col, 0)
         + C(0, -k * 0.7, k - sw / 2, col, 0) + C(0, k * 0.7, k - sw / 2, col, 0) + C(L, -k * 0.7, k - sw / 2, col, 0) + C(L, k * 0.7, k - sw / 2, col, 0)
         + Ln(f'M{n(L * 0.2)} {n(-w * 0.15)}H{n(L * 0.7)}', 1.4, CREAM))
    return G(o, f'translate({n(x0)} {n(y0)}) rotate({n(math.degrees(a))})')


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def ammonite(cx, cy, r, col=KHAKI3, line='#c9a86a', sw=2.2, ribs=14):
    o = C(cx, cy, r, col, sw)
    for i in range(ribs):
        a = i / ribs * math.tau; r0 = r * 0.5; r1 = r * 0.93
        o += Ln(f'M{n(cx + math.cos(a) * r0)} {n(cy + math.sin(a) * r0)}L{n(cx + math.cos(a + 0.15) * r1)} {n(cy + math.sin(a + 0.15) * r1)}', 1.3, line)
    pts = []
    for k in range(60):
        t = k / 59; a = t * math.tau * 1.6; rr = r * (0.12 + 0.4 * t)
        pts.append(f'{n(cx + math.cos(a) * rr)} {n(cy + math.sin(a) * rr)}')
    o += f'<path d="M{"L".join(pts)}" fill="none" stroke="#a47546" stroke-width="1.8" stroke-linecap="round"/>'
    return o


def f_header(i):
    return ammonite(22, 21, 16) + Ln('M8 40.5H36', 2.2, WOOD3)


def f_floor(i):
    """The hall's floor, tiles both ways: polished terrazzo, pale stone with flat chips of cream, tan and sage set in
    it, and one little bone chip (nothing touches the edges, so it repeats cleanly)."""
    rnd = random.Random(2020)
    o = R(-1, -1, 122, 98, 0, STONE, 0)
    for _ in range(26):
        x, y, r = rnd.uniform(8, 112), rnd.uniform(8, 88), rnd.uniform(1.6, 3.2)
        k = rnd.randint(3, 5); a0 = rnd.uniform(0, math.tau)
        pts = ' '.join(f'{n(x + math.cos(a0 + j * math.tau / k) * r * rnd.uniform(0.7, 1.1))},{n(y + math.sin(a0 + j * math.tau / k) * r * rnd.uniform(0.7, 1.1))}' for j in range(k))
        o += f'<polygon points="{pts}" fill="{rnd.choice(("#dcc59b", "#fbf3e2", "#d2b98d", "#c8d1a8", "#e3cbb9"))}"/>'
    o += bone(78, 30, 90, 26, 2.2, '#ead9b8', 0)
    return o


def f_wall(i):
    """The gallery wall: a soft plum with sparse flat motifs (a fern frond, an ammonite, a bone, a footprint), flat
    colour along the top and bottom edges so it repeats up the screen."""
    o = R(0, 0, 360, 780, 0, PLUM, 0)
    for r in range(12):
        for c in range(6):
            x, y, k = c * 64 + (32 if r % 2 else 0) + 12, r * 64 + 36, (r * 3 + c) % 4
            if k == 0:   # a fern frond
                o += Ln(f'M{x} {y + 8}Q{x + 1} {y} {x - 1} {y - 8}', 2, PLUM2)
                for j in range(4):
                    yy = y + 5 - j * 4
                    o += Ln(f'M{x} {yy}l-5 -2M{x} {yy}l5 -2', 1.8, PLUM2)
            elif k == 1:
                o += C(x, y, 6, PLUM2, 0) + f'<path d="M{x + 1} {y}a1.6 1.6 0 1 1 -1 -2a3.4 3.4 0 1 1 -2 5" fill="none" stroke="{PLUM}" stroke-width="1.4" stroke-linecap="round"/>'
            elif k == 2:   # a bone
                o += Ln(f'M{x - 5} {y + 3}L{x + 5} {y - 3}', 3, PLUM2) + C(x - 6.5, y + 2, 2.4, PLUM2, 0) + C(x - 4.5, y + 5, 2.4, PLUM2, 0) + C(x + 6.5, y - 2, 2.4, PLUM2, 0) + C(x + 4.5, y - 5, 2.4, PLUM2, 0)
            else:          # a three-toed footprint
                o += E(x, y + 2, 3, 3.4, PLUM2, 0) + ''.join(E(x + dx, y - 3.5 + abs(dx) * 0.2, 1.4, 3, PLUM2, 0, dx * 5) for dx in (-3.4, 0, 3.4))
    return o


EMB = G(ammonite(0, 0, 15), 'translate(36 34)')
add('ui', 'sign-fossil', 'World sign: Fossil Hall', 72, 88, golf.sign(EMB, '#cdb9e0'), [36, 84], 'no locks, no stars; every world is open. The emblem is an ammonite', bg='none')
add('fossil', 'fossil-floor', 'Sandstone hall floor (tile)', 120, 96, f_floor, [0, 0], 'tiles both ways; terrazzo chips and one bone chip, all clear of the edges')
b4.rails('fossil', '#c9a879', '#e4c99c', '#f5c84c', Ln('M22 12.5H74', 1.3, '#a8865a'), 'Polished sandstone museum rail')
add('fossil', 'fossil-header', 'Header ornament: an ammonite', 44, 44, f_header, [22, 40], bg='none')
add('fossil', 'fossil-wall', 'Plum gallery wall (background)', 360, 780, f_wall, [0, 0], 'fills the screen behind the course and repeats up it; flat motifs, nothing glows')

# ---- Camel in an explorer's hat, cheering with a dinosaur bone
HAT = (f'<g transform="rotate(-5 100 60)">'
       f'<path d="M44,70 Q100,56 156,70 Q160,79 148,81 Q100,71 52,81 Q40,79 44,70 Z" fill="{KHAKI2}" {K}/>'            # the brim
       f'<path d="M64,70 Q62,30 100,26 Q138,30 136,70 Q100,62 64,70 Z" fill="{KHAKI}" {K}/>'                            # the dome
       f'<path d="M65,61 Q100,53 135,61 L136,68 Q100,60 64,68 Z" fill="{WOOD3}" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/>'   # the band
       f'<path d="M80,36 Q76,46 76,56" fill="none" stroke="{KHAKI3}" stroke-width="3" stroke-linecap="round"/>'
       f'<circle cx="100" cy="27" r="4" fill="{KHAKI2}" stroke="#7a4e32" stroke-width="2.2"/></g>')


def held_bone(x, y, side):
    return G(bone(-30, 10, 30, -10, 10, BONE, 3), f'translate({x} {y - 26}) rotate({-30 * side})')


b4.caddie('fossil', 'camel', 'camel-fossil', -1, held_bone, label='Fossil Hall caddie', over=HAT)


def f_stand(i):
    furc = b4.fur('camel')
    return golf.friend('camel', i, True, True) + HAT + held_bone(190, 158, 1) + golf.paw(185, 161, furc, 10, 9) + golf.cheer_marks(-14, 20, -1)


add('fossil', 'camel-fossil-stand', 'Camel, Fossil Hall caddie: standing off the lane with a bone', b4.CAST_VB[2], b4.CAST_VB[3], f_stand, [100, 236],
    'Both arms up, the bone in one paw, no flag: for holes where Camel stands away from the cup (the flag stays in the cup). The body is house size: feet at the anchor.')
b4.BY['camel-fossil-stand']['vb'] = b4.CAST_VB
b4.face_box('fossil', 'camel', 'camel-fossil', (-17, -17, 234), over=HAT, note='Fossil Hall only: Camel in an explorer hat, for the tip bubble; framed like COZY_VISIT.portrait')
# the skeletons on show: Hoodoo Digs' own drawings (FOSSIL_ART.skeleton with every piece found), copied in whole
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fossilsrc')
SKELS = {}
for d in ('trex', 'stego', 'trike', 'para', 'ankylo', 'brachio'):
    t = open(os.path.join(SRC, f'skel-{d}.svg'), encoding='utf-8').read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', t).group(1).split()]
    inner = t[t.index('>') + 1:t.rindex('</svg>')]
    inner = re.sub(r'\b(id="|url\(#|href="#)(fd[a-z]+\d+)', lambda m: m.group(1) + d + '-' + m.group(2), inner)
    SKELS[d] = (vb, inner)
    add('fossil', f'fossil-skel-{d}', f'Skeleton on show: {d}', vb[2], vb[3], (lambda i, inner=inner: inner), [vb[0] + vb[2] / 2, vb[1] + vb[3]],
        "from Hoodoo Digs' skeleton drawings (every piece found); feet on the anchor line")
    b4.BY[f'fossil-skel-{d}']['vb'] = tuple(vb)
ITEMS = b4.MINE[N0:]

if __name__ == '__main__':
    m, man = west_art.build(ITEMS, {'fossil': W20})
    tag = " World 20 adds the group fossil (Fossil Hall, caddie Camel in an explorer's hat, ids camel-fossil-*) and ui/sign-fossil, made by fossil_art.py; its course pieces are drawn in js/worlds/fossil.js."
    if tag not in m['about']:
        m['about'] += tag
    if 'fossil' not in m['worldOrder']:
        m['worldOrder'].append('fossil')
    json.dump(m, open(os.path.join(WT, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print(len(man), 'pieces:', ', '.join(e['id'] for e in man))
