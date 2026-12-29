import json, collections, sys
fn = sys.argv[1] if len(sys.argv) > 1 else 'out/fix1.jsonl'
G = collections.defaultdict(list)
for l in open(fn):
    r = json.loads(l); G[(r['wid'], r['hi'])].append(r)
for k, L in G.items():
    base = next((r for r in L if r.get('label') == 'BASE'), None)
    L = sorted([r for r in L if r.get('label') != 'BASE'], key=lambda r: -r.get('rate', 0))
    print(f"== {k[0]} {k[1]+1} base={base['rate'] if base else None} area={base['area'] if base else None}")
    for r in L[:7]: print(f"   {r['rate']:.2f} area={r['area']:6.1f} {r['label']}  kinds={r['rec']['kinds'] if r.get('rec') else None} best={r.get('best')}")
