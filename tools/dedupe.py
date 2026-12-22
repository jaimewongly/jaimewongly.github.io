"""Re-fill one slot of a chosen grid (and the slots crossing it) so no answer repeats across puzzles.
    python tools/dedupe.py <pid> <slot e.g. A2,4> [prefer=...]   (updates tools/grids.json)"""
import json, sys, fill as F
G = json.load(open('grids.json')); pid, slot = sys.argv[1], sys.argv[2]
prefer = [w for a in sys.argv[3:] if a.startswith("prefer=") for w in a[7:].split(",") if w]
g = G[pid]; sl = F.slots(g)
word = lambda s: "".join(g[r][c] for r, c in s[3])
key = lambda s: f"{s[0]}{s[1]},{s[2]}"
tgt = next(s for s in sl if key(s) == slot)
open_ = {key(tgt)} | {key(s) for s in sl if set(s[3]) & set(tgt[3])}
others = {word(s) for p, gg in G.items() if p != pid for s in F.slots(gg) for gg in [gg]} if False else set()
for p, gg in G.items():
    if p != pid:
        others |= {"".join(gg[r][c] for r, c in s[3]) for s in F.slots(gg)}
prefer = [w for w in prefer if w not in others]
keep = {key(s): word(s) for s in sl if key(s) not in open_}
words = F.load_words({w.lower() for w in others})
best = None
for seed in range(40):
    ok, cells, order = F.fill(g, seed, words, keep, limit=60000, prefer=prefer)
    if ok:
        new = ["".join("#" if ch == "#" else cells[(r, c)] for c, ch in enumerate(row)) for r, row in enumerate(g)]
        changed = [w for s, w in order if key(s) in open_]
        sc = sum(w in prefer for w in changed)
        if best is None or sc > best[0]: best = (sc, new, changed)
if not best: print("no fill"); sys.exit(1)
G[pid] = best[1]
json.dump(G, open('grids.json', 'w'), indent=0)
print(pid, slot, "->", best[2]); print("\n".join(best[1]))
