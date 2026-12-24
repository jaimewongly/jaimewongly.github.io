"""Themed fill search: python tools/theme.py <template> <tries> <K> WORD,WORD,... [ban=..] [show=4]
Each try plants K random theme words in random slots, then fill.py completes the grid."""
import random, sys, time
import fill as F
name, tries, K, theme = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [w for w in sys.argv[4].upper().split(",") if w]
ban = []; show = 4
for a in sys.argv[5:]:
    if a.startswith("ban="): ban = a[4:].lower().split(",")
    if a.startswith("show="): show = int(a[5:])
g = F.TEMPLATES[name] if name in F.TEMPLATES else name.split("/")
words = F.load_words(set(ban)); P = set(theme)
sl = F.slots(g); rng = random.Random(1); seen = {}; t0 = time.time()
for t in range(tries):
    keep = {}; usedw = set(); cells = {}
    for s in rng.sample(sl, len(sl)):
        if len(keep) >= K: break
        opts = [w for w in theme if len(w) == len(s[3]) and w not in usedw and all(cells.get(p, w[i]) == w[i] for i, p in enumerate(s[3]))]
        if opts:
            w = rng.choice(opts); keep[f"{s[0]}{s[1]},{s[2]}"] = w; usedw.add(w)
            for i, p in enumerate(s[3]): cells[p] = w[i]
    ok, cells, order = F.fill(g, t, words, keep, limit=int(dict(a.split("=") for a in sys.argv[5:] if "=" in a).get("limit", 4000)), prefer=theme)
    if ok:
        grid = tuple("".join("#" if ch == "#" else cells[(r, c)] for c, ch in enumerate(row)) for r, row in enumerate(g))
        seen[grid] = (sum(w in P for _, w in order), order)
best = sorted(seen.items(), key=lambda x: -x[1][0])[:show]
for grid, (sc, order) in best:
    print("theme words", sc); print("\n".join(grid))
    print(" ".join(f"{s[0]}{s[1]},{s[2]}={w}" + ("*" if w in P else "") for s, w in sorted(order, key=lambda x: (x[0][0], x[0][1], x[0][2]))))
print(f"{len(seen)} fills in {time.time()-t0:.0f}s", file=sys.stderr)
