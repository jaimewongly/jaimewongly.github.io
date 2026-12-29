# Teeny Golf art, world 19: Tumbleweed Town (the Western main street). Writes teeny-golf/img/west/* and
# img/ui/sign-west.svg into the worktree and merges its entries into img/manifest.json (repeatable: it only replaces
# its own entries). Pepper the caddie wears a cowboy hat in every frame and cheers with a cowboy boot.
# Course pieces (bales, doors, tumbleweeds, the wheel...) are drawn in js/worlds/west.js; the setting in js/glow/west.js.
import json, math, os, random, re, sys
import golf
import batch4 as b4
from batch4 import *

WT = r"C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/golf-new-wt/teeny-golf/img"
G19 = 'west'
N0 = len(b4.MINE)
add, K = b4.add, b4.K
W19 = dict(name='Tumbleweed Town', caddie='pepper', caddiePrefix='pepper-west', flagCloth='#e8694f', floor='west-floor', wall='west-wall',
           prop='cowboy boot', outfit='cowboy hat')
b4.WORLDS['west'] = W19

SAND, SAND2, SAND3 = '#f4d9a8', '#ecca92', '#f8e3bd'
WOOD, WOOD2, WOOD3 = '#b77a4a', '#d29a66', '#93603a'
SKY, SKY2 = '#7fc4b8', '#93d0c5'
TEAL, TEAL2 = '#5fb3a6', '#86cdbf'
RED, CREAM, GOLD = '#e8694f', '#fff8e8', '#f5c84c'


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


# ---- a cowboy boot (side view, toe to the right), in a 40 x 56 box, foot of the heel at (8, 54)
def boot(col=TEAL, col2=TEAL2, foot='#c98a5a', heel=WOOD3, sw=2.2, stitch='#fff1d6'):
    shaft = 'M6 6H26Q28 6 28 9L29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51V9Q2 6 6 6Z'
    o = P(shaft, col, sw)
    o += P('M2 33Q16 31 29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51Z', foot, sw)   # the foot (tan leather)
    o += P('M2 47H12V54H4Q2 54 2 51Z', heel, sw)                                                         # the heel
    o += P('M3 6H27Q28 6 28 9V11H2V9Q2 6 3 6Z', col2, 0) + Ln('M2 11H28', sw * 0.6)                     # the top band
    # a tooled flourish down the shaft (a cream stitched curl and a little heart)
    o += Ln('M15 15Q9 19 15 23Q21 27 15 30', 1.3, stitch) + Ln('M10 16Q7 19 9 21M20 16Q23 19 21 21', 1.1, stitch)
    o += P('M15 27.5C13.5 26 12 26.8 12.6 28.4L15 30.6L17.4 28.4C18 26.8 16.5 26 15 27.5Z', RED, 0)
    o += Ln('M8 1V8M22 1V8', 2.6, WOOD3) + Ln('M8 1V8M22 1V8', 1.2, CREAM)                             # pull straps
    return o


# ---- world pieces
def w_header(i):
    return G(boot(), 'translate(6 -6) scale(0.86)') + Ln('M8 40.5H38', 2.2, WOOD3)


def w_floor(i):
    """Dusty main-street sand, tiles both ways: soft darker patches, pebbles, a boot print (nothing touches the edges)."""
    rnd = random.Random(1919)
    o = R(-1, -1, 122, 98, 0, SAND, 0)
    for x, y, rx, ry in ((32, 28, 20, 7), (86, 70, 22, 8)):
        o += E(x, y, rx, ry, SAND2, 0)
    for _ in range(10):
        x, y = rnd.uniform(6, 114), rnd.uniform(6, 90)
        o += E(x, y, rnd.uniform(1.2, 2.4), rnd.uniform(1, 1.8), rnd.choice(('#d9b077', '#e8c891', '#cfa36b')), 0, rnd.uniform(-40, 40))
    # one little boot print, toe up (a sole and a heel)
    o += G(E(0, -6, 4.2, 6.6, '#ddb57c', 0) + E(0, 6.5, 3.2, 3.4, '#ddb57c', 0), 'translate(62 44) rotate(18)')
    # two hoof prints (little horseshoe-shaped dents) and a short wagon rut that fades out
    for x, y, a in ((22, 62, -20), (34, 50, -14)):
        o += G(Ln('M-3.6 3V0A3.6 3.6 0 0 1 3.6 0V3', 2, '#dcb47c'), f'translate({x} {y}) rotate({a})')
    o += Ln('M86 14Q94 30 92 46', 1.8, '#e2bd85') + Ln('M100 12Q108 28 106 44', 1.8, '#e2bd85')
    return o


def w_wall(i):
    """The wallpaper behind the course: a dusty turquoise with sparse flat motifs (cactus, horseshoe, star, boot);
    flat colour along the top and bottom edges so it repeats up the screen."""
    o = R(0, 0, 360, 780, 0, SKY, 0)
    motifs = []
    for r in range(12):
        for c in range(6):
            x, y = c * 64 + (32 if r % 2 else 0) + 12, r * 64 + 36
            motifs.append((x, y, (r * 3 + c) % 4))
    for x, y, k in motifs:
        if k == 0:   # a little cactus
            o += P(f'M{x - 2.4} {y + 8}V{y - 6}Q{x} {y - 10} {x + 2.4} {y - 6}V{y + 8}Z', SKY2, 0)
            o += P(f'M{x - 2.4} {y + 1}H{x - 6}Q{x - 7.6} {y + 1} {x - 7.6} {y - 1}V{y - 4}', 'none', 0) + Ln(f'M{x - 2} {y + 1}H{x - 5.5}V{y - 3.5}', 2.4, SKY2)
            o += Ln(f'M{x + 2} {y - 1}H{x + 5.5}V{y - 5}', 2.4, SKY2)
        elif k == 1:   # a horseshoe
            o += Ln(f'M{x - 5} {y + 5}V{y}A5 5 0 0 1 {x + 5} {y}V{y + 5}', 2.6, SKY2)
        elif k == 2:   # a four-point star
            o += P(f'M{x} {y - 6}L{x + 1.6} {y - 1.6}L{x + 6} {y}L{x + 1.6} {y + 1.6}L{x} {y + 6}L{x - 1.6} {y + 1.6}L{x - 6} {y}L{x - 1.6} {y - 1.6}Z', SKY2, 0)
        else:          # a boot
            o += G(P('M6 6H26L29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51V9Q2 6 6 6Z', SKY2, 0), f'translate({x - 5} {y - 7}) scale(0.26)')
    return o


def w_cup(i):
    """A horseshoe laid round the hole, open end up (the kit cup sits in the middle; the hole is 26 across)."""
    o = P('M14 14A18 18 0 1 0 46 14L41 18A12.5 12.5 0 1 1 19 18Z', '#b9c0c9', S)
    o += ''.join(C(30 + 15.3 * math.cos(math.radians(a)), 30 + 15.3 * math.sin(math.radians(a)), 1.5, '#7f8893', 0) for a in (150, 110, 70, 30, -10 + 180 + 30, 210, 0))
    return o


EMB = G(boot(), 'translate(18.5 13) scale(0.8)')
add('ui', 'sign-west', 'World sign: Tumbleweed Town', 72, 88, golf.sign(EMB, '#f2c27c'), [36, 84], 'no locks, no stars; every world is open. The emblem is a cowboy boot', bg='none')
add(G19, 'west-floor', 'Main-street sand (tile)', 120, 96, w_floor, [0, 0], 'tiles both ways; soft patches, pebbles and one boot print, all clear of the edges')
b4.rails(G19, WOOD, WOOD2, '#efe2c4', Ln('M22 12.5H74', 1.3, WOOD3), 'Weathered hitching-rail fence')
add(G19, 'west-header', 'Header ornament: a cowboy boot', 44, 44, w_header, [22, 40], bg='none')
add(G19, 'west-wall', 'Turquoise sky (background)', 360, 780, w_wall, [0, 0], 'fills the screen behind the course and repeats up it; flat motifs, nothing glows')


# ---- Pepper in her cowboy hat, cheering with a cowboy boot
HAT = (f'<g transform="rotate(-6 100 64)">'
       f'<path d="M48,70 Q100,52 152,70 Q156,78 146,80 Q100,70 54,80 Q44,78 48,70 Z" fill="#c98a4b" {K}/>'          # the brim
       f'<path d="M68,70 Q66,40 78,30 Q90,36 100,30 Q110,36 122,30 Q134,40 132,70 Q100,62 68,70 Z" fill="#d89a58" {K}/>'   # the crown with its dent
       f'<path d="M69,62 Q100,54 131,62 L132,69 Q100,61 68,69 Z" fill="#e8694f" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/>'   # the band
       f'<circle cx="114" cy="62.5" r="3.6" fill="#f5c84c" stroke="#7a4e32" stroke-width="2"/>'
       f'<path d="M80,38 Q84,48 82,58" fill="none" stroke="#e8b276" stroke-width="3" stroke-linecap="round"/></g>')


def held_boot(x, y, side):
    o = G(boot(sw=3.2), 'translate(-21 -60) scale(1.05)')
    return G(o, f'translate({x} {y}) rotate({10 * side})')


b4.caddie('west', 'pepper', 'pepper-west', -1, held_boot, label='Tumbleweed Town caddie', over=HAT)
# standing off a narrow lane (the hole's cadAt), the flag left in the cup: one paw waving, the boot held up in the other
def w_stand(i):
    furc = b4.fur('pepper')
    pr = held_boot(190, 158, 1) + golf.paw(185, 161, furc, 10, 9)
    return golf.friend('pepper', i, True, True) + HAT + pr + golf.cheer_marks(-14, 20, -1)
b4.add('west', 'pepper-west-stand', 'Pepper, Tumbleweed Town caddie: standing off the lane with her boot', b4.CAST_VB[2], b4.CAST_VB[3], w_stand, [100, 236],
       'Both arms up, the boot in one paw, no flag: for holes where she stands away from the cup (the flag stays in the cup). The body is house size: feet at the anchor.')
b4.BY['pepper-west-stand']['vb'] = b4.CAST_VB
b4.face_box('west', 'pepper', 'pepper-west', (-17, -17, 234), over=HAT, note='Tumbleweed Town only: Pepper in her cowboy hat, for the tip bubble; framed like COZY_VISIT.portrait')
ITEMS = b4.MINE[N0:]


def build(items, worlds, art=WT):
    man, ids = [], set()
    for it in items:
        os.makedirs(os.path.join(art, it['group']), exist_ok=True)
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        svg = b4.wrap(vb, it['fn'](it['id']))
        assert 'Gradient' not in svg and '<text' not in svg and 'filter' not in svg and 'blur' not in svg, it['id']
        for m in re.findall(r'\bid="([^"]+)"', svg):
            assert m not in ids, ('duplicate id', m, it['id'])
            ids.add(m)
        open(os.path.join(art, it['group'], it['id'] + '.svg'), 'w', encoding='utf-8', newline='\n').write(svg)
        man.append(dict(id=it['id'], group=it['group'], name=it['name'], svg=f'{it["group"]}/{it["id"]}.svg', viewBox=list(vb), anchor=it['anchor'], note=it['note']))
    mp = os.path.join(art, 'manifest.json')
    raw = open(mp, encoding='utf-8', newline='').read()
    m = json.loads(raw)
    mine = {e['id'] for e in man}
    m['items'] = [e for e in m['items'] if e['group'] not in worlds and e['id'] not in mine] + man
    m.setdefault('worlds', {}).update(worlds)
    return m, man


if __name__ == '__main__':
    m, man = build(ITEMS, {'west': W19})
    tag = ' World 19 adds the group west (Tumbleweed Town, caddie Pepper in a cowboy hat, ids pepper-west-*) and ui/sign-west, made by west_art.py; its course pieces are drawn in js/worlds/west.js.'
    if tag not in m['about']:
        m['about'] += tag
    if 'west' not in m['worldOrder']:
        m['worldOrder'].append('west')
    json.dump(m, open(os.path.join(WT, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print(len(man), 'pieces:', ', '.join(e['id'] for e in man))
