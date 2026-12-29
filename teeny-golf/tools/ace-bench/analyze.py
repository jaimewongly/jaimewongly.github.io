import json, math, sys
R = json.load(open('out/base.json')); M = json.load(open('out/meta.json'))
ORDER = ['clock','train','choc','castle','tree','space','tea','harbour','fair','bakery','dimsum','toys','sky','ski','sea','garden','market','music']
NAMES = {'clock':'Cuckoo Workshop','train':'Train station','choc':'Chocolate box','castle':'Castle','tree':'Treetop','space':'Space','tea':'Tea party','harbour':'Harbour','fair':'Carousel','bakery':'Bakery','dimsum':'Dim Sum Kitchen','toys':'Plushie Toy Shop','sky':'Blimp Skyport','ski':'Snowy Ski Lodge','sea':'Underwater Aquarium','garden':'Greenhouse Garden','market':'Lantern Night Market','music':'Music Room'}
NONBUMP = {'wall','tunnel','boost','hop','land','swish','tile','board'}
rows = []
for r in R:
    m = M[r['wid'] + str(r['hi'])]; k = (r.get('rec') or {}).get('kinds') or {}
    parts = []
    if k.get('tunnel'): parts.append('tunnel')
    nb = sum(v for kk, v in k.items() if kk == 'boost')
    if nb: parts.append('turn wheel' if 'turn' in m['boosts'] else 'bounce pad')
    if k.get('hop'): parts.append('jump')
    if k.get('swish'): parts.append('ribbon')
    mov = [kk for kk in k if kk in m['mk'] or kk in ('hand','bob','door','shuttle','orbit')]
    bum = [kk for kk in k if kk not in NONBUMP and kk not in mov]
    if bum: parts.append('carom off ' + '/'.join(bum))
    if mov: parts.append('off moving ' + '/'.join(mov))
    if k.get('wall'): parts.append(f"{k['wall']}-bank" if k['wall'] > 1 else 'bank')
    if r['rec'] and r['rec'].get('inWell'): parts.append('gravity curve')
    if r['rec'] and r['rec'].get('onSlope'): parts.append('slope')
    if not parts: parts.append('direct')
    if r['timed']: parts.append(f"timing ({r['phasesWithAce']}/{r['phases']} phases open)")
    tee, cup = m['tee'], m['cup']; direct = math.degrees(math.atan2(cup[1]-tee[1], cup[0]-tee[0]))
    off = abs((r['best']['deg'] - direct + 180) % 360 - 180) if r['best'] else None
    rows.append(dict(w=r['wid'], course=NAMES[r['wid']], ci=ORDER.index(r['wid'])+1, hole=r['hi']+1, name=m['name'], par=m['par'], type=', '.join(parts),
        area=r['area'], wa=r['widthA'], wp=r['widthP'], rate=r['rate'], off=off, best=r['best'], timed=r['timed'], ph=r['phasesWithAce'], nph=r['phases'], path=r['rec']['path'] if r['rec'] else None))
rows.sort(key=lambda x: (x['rate'], x['area']))
json.dump(rows, open('out/rows.json','w'))
for i, x in enumerate(rows[:40]):
    print(f"{i+1:3} {x['course'][:12]:12} {x['hole']} {x['name'][:18]:18} p{x['par']} rate={x['rate']:.3f} area={x['area']:6.1f} wa={x['wa']} wp={x['wp']} off={x['off'] if x['off'] is None else round(x['off'])} best={x['best']} | {x['type']}")
import statistics
print('median rate', statistics.median(x['rate'] for x in rows), 'n', len(rows))
