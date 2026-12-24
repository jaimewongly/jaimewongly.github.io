import json, sys, fill as F
G = json.load(open('grids.json'))
print(",".join(sorted({"".join(g[r][c] for r, c in s[3]) for p, g in G.items() if p not in sys.argv[1:] for s in F.slots(g)})).lower())
