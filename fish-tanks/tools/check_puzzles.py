"""Re-check every puzzle in ../js/puzzles.js:
exactly one answer (brute-force counter), solvable by logic, and graded as its label."""
import json, re, sys
from aquarium import Board, solve, count_solutions

TIER = {"easy": (0, 0), "medium": (1, 1), "hard": (2, 3)}

src = open("../js/puzzles.js", encoding="utf-8").read()
data = json.loads(re.search(r"window\.PUZZLES = (.*);", src).group(1))
bad = total = 0
for N, by in data.items():
    N = int(N)
    for diff, ps in by.items():
        for i, p in enumerate(ps):
            total += 1
            reg = [list(p["r"][r * N:(r + 1) * N]) for r in range(N)]
            b = Board(reg)
            tg = b.targets(p["rows"], p["cols"])
            n = count_solutions(b, tg, cap=2)
            ok, tier, _ = solve(b, tg)
            lo, hi = TIER[diff]
            if n != 1 or not ok or not lo <= tier <= hi:
                bad += 1
                print("BAD", N, diff, i, "answers", n, "logic", ok, "tier", tier)
        print(f"{N}x{N} {diff}: {len(ps)} checked")
print(f"{total - bad}/{total} pass")
sys.exit(1 if bad else 0)
