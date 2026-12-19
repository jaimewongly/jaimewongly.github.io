"""Make the graded puzzle set for Bento Sums.

    python tools/gen_puzzles.py            # writes js/puzzles.js
    python tools/gen_puzzles.py 12 7 --resume   # top up the set, seed 7

Each puzzle: random solved grid -> random cages -> repaired until the logic
solver (no guessing) finishes it -> difficulty from the techniques it needed.
"""
import json, os, random, sys, time
sys.path.insert(0, os.path.dirname(__file__))
from killer import (random_grid, random_cages, LogicSolver, count_solutions_fast,
                    neighbours, popcount, merge_singles)

PROFILES = {
    "small": {1: 1, 2: 6, 3: 4},
    "mid": {2: 4, 3: 5, 4: 2},
    "big": {2: 3, 3: 4, 4: 3, 5: 1},
    "huge": {2: 2, 3: 3, 4: 3, 5: 2, 6: 1},
}
# which cage profiles feed each level
FEEDS = {"easy": ["small"], "medium": ["mid", "small"], "hard": ["mid", "big"], "expert": ["big", "huge"]}


def classify(u, n, singles):
    """Grade by the techniques the logic solver needed:
    tier 1 = singles and cage combinations, tier 2 = 45 rule on one house,
    locked candidates, pairs, tier 3 = 45 rule over several houses, X-wings."""
    if u[2] == 0 and u[3] == 0:
        return "easy" if n >= 33 else None
    if singles:
        return None
    if u[3] == 0 and u[2] <= 16:
        return "medium"
    if u[3] <= 2 and u[2] <= 28:
        return "hard"
    return "expert" if n <= 29 else "hard"


def recage(grid, cages, cells, rng, weights):
    """Re-cut the given cells into new cages; keep all other cages."""
    cellset = set(cells)
    keep = [cg for cg in cages if not set(cg["cells"]) & cellset]
    sizes, wts = list(weights), list(weights.values())
    owner = {c: None for c in cells}
    new = []
    free = list(cells)
    while True:
        free = [c for c in cells if owner[c] is None]
        if not free:
            break
        start = rng.choice(free)
        target = rng.choices(sizes, wts)[0]
        group = [start]; owner[start] = 1; digits = {grid[start]}
        while len(group) < target:
            opts = [n for g in group for n in neighbours(g)
                    if n in owner and owner[n] is None and grid[n] not in digits]
            if not opts:
                break
            p = rng.choice(opts); owner[p] = 1; group.append(p); digits.add(grid[p])
        new.append({"sum": sum(grid[c] for c in group), "cells": sorted(group)})
    if 1 not in weights:
        merged = merge_singles(grid, [cg["cells"] for cg in new], rng, max(weights) + 1)
        new = [{"sum": sum(grid[c] for c in g), "cells": sorted(g)} for g in merged]
    return keep + new


def open_cells(cages):
    s = LogicSolver(cages)
    ok = s.solve()
    return ok, [i for i in range(81) if popcount(s.cand[i]) > 1], s


def make(rng, weights, tries=40):
    grid = random_grid(rng)
    cages = random_cages(grid, rng, weights)
    ok, opn, s = open_cells(cages)
    for _ in range(tries):
        if ok:
            return grid, cages, s
        # pick an unsolved cell; re-cut its cage plus one neighbouring cage
        c = rng.choice(opn)
        cage_of = {x: k for k, cg in enumerate(cages) for x in cg["cells"]}
        k = cage_of[c]
        cells = list(cages[k]["cells"])
        nbr = [cage_of[n] for x in cells for n in neighbours(x) if cage_of[n] != k]
        if nbr:
            cells += cages[rng.choice(nbr)]["cells"]
        cand = recage(grid, cages, cells, rng, weights)
        ok2, opn2, s2 = open_cells(cand)
        if ok2 or len(opn2) <= len(opn):
            cages, ok, opn, s = cand, ok2, opn2, s2
    return (grid, cages, s) if ok else None


def main(per_level=12, seed=2026, resume=False):
    rng = random.Random(seed)
    out = {k: [] for k in FEEDS}
    if resume:  # keep the puzzles already in js/puzzles.js and only fill the gaps
        import re
        path = os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js")
        text = open(path, encoding="utf-8").read()
        out.update(json.loads(re.search(r"window\.PUZZLES = (.*);", text).group(1)))
    t = time.time()
    tried = 0
    while any(len(v) < per_level for v in out.values()):
        need = [k for k in FEEDS if len(out[k]) < per_level]
        prof = rng.choice(FEEDS[rng.choice(need)])
        tried += 1
        r = make(rng, PROFILES[prof])
        if not r:
            continue
        grid, cages, s = r
        singles = sum(len(cg["cells"]) == 1 for cg in cages)
        lvl = classify(s.uses, len(cages), singles)
        if lvl is None or len(out[lvl]) >= per_level:
            continue
        assert count_solutions_fast(cages) == 1
        score = s.uses[1] + 4 * s.uses[2] + 12 * s.uses[3]
        out[lvl].append({"cages": [[cg["sum"]] + cg["cells"] for cg in cages],
                         "solution": "".join(map(str, grid)), "score": score})
        print(f"{lvl}: {len(out[lvl])}/{per_level} (tried {tried}, {time.time()-t:.0f}s) "
              f"profile={prof} cages={len(cages)} uses={s.uses}", flush=True)
        if all(len(v) >= 1 for v in out.values()) or len(out[lvl]) == per_level:
            write({k: sorted(v, key=lambda p: p["score"]) for k, v in out.items()})
    write({k: sorted(v, key=lambda p: p["score"]) for k, v in out.items()})


def write(out):
    path = os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write("// Made by tools/gen_puzzles.py. Each cage is [sum, cell, cell, ...],\n"
                "// cells numbered 0-80 across the rows. Every puzzle has exactly one answer\n"
                "// and can be solved with logic alone.\n")
        f.write("window.PUZZLES = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print("wrote", path)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    main(int(args[0]) if args else 12, seed=int(args[1]) if len(args) > 1 else 2026,
         resume="--resume" in sys.argv)
