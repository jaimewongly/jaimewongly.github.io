"""Re-check every puzzle in js/puzzles.js.

    python tools/check_puzzles.py

For each puzzle: the answer follows the rules, the logic solver for its level finishes it
(and the next-easier one does not), and the exhaustive search finds exactly one answer.
6x6 puzzles are also counted by plain brute force over every set of squares.
"""
import json, os, re, sys, itertools
sys.path.insert(0, os.path.dirname(__file__))
from build_puzzles import Solver, count_solutions, clues, neighbours, has_matching

LV = {"easy": 1, "medium": 2, "hard": 3}


def naive_count(n, tree, rows, cols):
    orth, king = neighbours(n)
    cand = [i for i in range(n * n) if not tree[i] and any(tree[j] for j in orth[i])]
    trees = [i for i in range(n * n) if tree[i]]
    k, found = len(trees), 0
    for combo in itertools.combinations(cand, k):
        s = set(combo)
        if any(j in s for i in combo for j in king[i]):
            continue
        t = [1 if i in s else 0 for i in range(n * n)]
        if clues(n, t) == (rows, cols) and has_matching(n, trees, list(combo), orth):
            found += 1
    return found


def main():
    src = open(os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js"), encoding="utf-8").read()
    bank = json.loads(re.search(r"window\.PUZZLES = (\{.*\});", src, re.S).group(1))
    bad = 0
    total = 0
    for key, lst in bank.items():
        n, diff = key.split("-")
        n, lv = int(n), LV[diff]
        for s in lst:
            total += 1
            tree = [1 if ch == "T" else 0 for ch in s]
            tent = [1 if ch == "A" else 0 for ch in s]
            rows, cols = clues(n, tent)
            orth, king = neighbours(n)
            ok_rules = not any(tent[i] and tent[j] for i in range(n * n) for j in king[i]) and \
                has_matching(n, [i for i in range(n * n) if tree[i]], [i for i in range(n * n) if tent[i]], orth)
            ok_lv, _ = Solver(n, tree, rows, cols).solve(lv)
            easier, _ = Solver(n, tree, rows, cols).solve(lv - 1) if lv > 1 else (False, None)
            cnt = count_solutions(n, tree, rows, cols)
            naive = naive_count(n, tree, rows, cols) if n == 6 else 1
            if not (ok_rules and ok_lv and not easier and cnt == 1 and naive == 1):
                bad += 1
                print("PROBLEM", key, s, ok_rules, ok_lv, easier, cnt, naive)
        print(key, len(lst), "checked", flush=True)
    print(f"{total - bad}/{total} puzzles OK")


if __name__ == "__main__":
    main()
