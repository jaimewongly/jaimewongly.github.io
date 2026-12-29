# Teeny Golf: the world map for 18 worlds (Mr. Picky 3 owns ui/world-map.svg, mapPositions and worldOrder).
# Run: python worldmap.py   It writes ui/world-map.svg and merges its manifest entry, the 18 mapPositions and worldOrder.
# The first nine spots are golf.py's, the 10th is the Bakery's; spots 11 to 18 carry on the same zigzag.
# worldOrder lists a world only once its entry exists under "worlds" in the manifest, in the order of LATER below.
import json, os
import golf
from golf import *

POS = [list(p) for p in golf.MAP_POS] + [[240, 706], [112, 776], [246, 846], [104, 918], [236, 990], [110, 1062], [244, 1132], [108, 1204], [226, 1276]]
H = 1360
FIRST = ['clock', 'train', 'chocolate', 'castle', 'treetop', 'space', 'tea', 'harbour', 'carousel', 'bakery']
LATER = ['dimsum', 'toys', 'sky', 'ski', 'sea', 'garden', 'market', 'music']     # worlds 11 to 18, from their briefs
NOTE = ('eighteen spots (it was 360 x 720 with nine): place the signs with their anchors on the mapPositions points in the manifest; '
        'the page scrolls, or scale it to fit')


def world_map(i):
    o = R(0, 0, 360, H, 0, '#fbf0dc', 0)
    spots = [(40, 60), (320, 190), (36, 300), (326, 420), (40, 560), (316, 680), (180, 20), (190, 700)]
    spots += [(60 if k % 2 else 310, 770 + 118 * k) for k in range(5)] + [(190, 1338)]
    for k, (x, y) in enumerate(spots):
        o += E(x, y, 46 + 6 * (k % 3), 20, '#f5e6c8', 0)
    o += f'<path d="M{POS[0][0]} {POS[0][1]}' + ''.join(f'Q{(a[0] + b[0]) / 2 + (30 if k % 2 else -30)} {(a[1] + b[1]) / 2 - 26} {b[0]} {b[1]}'
                                                     for k, (a, b) in enumerate(zip(POS, POS[1:]))) + \
         '" fill="none" stroke="#d9ad6e" stroke-width="5" stroke-dasharray="1 12"/>'
    for x, y in POS:
        o += E(x, y + 2, 24, 7, '#ead3a8', 0)
    return o


def main():
    ART = golf.ART
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 {H}" width="360" height="{H}">'
           f'<g stroke-linejoin="round" stroke-linecap="round">{world_map("world-map")}</g></svg>')
    open(os.path.join(ART, 'ui', 'world-map.svg'), 'w', encoding='utf-8', newline='\n').write(svg)
    mp = os.path.join(ART, 'manifest.json')
    m = json.load(open(mp, encoding='utf-8'))
    e = dict(id='world-map', group='ui', name='World map (the path only)', svg='ui/world-map.svg', viewBox=[0, 0, 360, H], anchor=[0, 0], note=NOTE)
    m['items'] = [x for x in m['items'] if x['id'] != 'world-map'] + [e]
    m['mapPositions'] = POS
    m['worldOrder'] = FIRST + [w for w in LATER if w in m.get('worlds', {})]
    tmp = mp + '.map.tmp'
    json.dump(m, open(tmp, 'w', encoding='utf-8', newline='\n'), indent=1)
    os.replace(tmp, mp)
    print('map', len(POS), 'spots;', m['worldOrder'])


if __name__ == '__main__':
    main()
