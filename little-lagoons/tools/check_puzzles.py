"""Checks every puzzle in js/puzzles.js:

  * the stored answer follows all the rules,
  * the logic solver solves it from the numbers alone (no guessing), and
  * a brute-force search finds exactly one answer.

    python tools/check_puzzles.py
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from nurikabe import Board, solve, valid_solution, count_solutions  # noqa: E402


def load():
    path = os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js")
    text = open(path, encoding="utf-8").read()
    return json.loads(text[text.index("["): text.rindex("]") + 1])


def main():
    bad = 0
    puzzles = load()
    for n, p in enumerate(puzzles, 1):
        w, h = p["w"], p["h"]
        clues, sea = {}, 0
        for r in range(h):
            for c in range(w):
                ch = p["clues"][r][c]
                if ch != ".":
                    clues[r * w + c] = int(ch, 36)
                if p["solution"][r][c] == "~":
                    sea |= 1 << (r * w + c)
        ok_rules = valid_solution(Board(w, h), clues, sea)
        status, got, stats = solve(w, h, clues)
        n_sol = count_solutions(w, h, clues, limit=2)
        ok = ok_rules and status == "solved" and got == sea and n_sol == 1
        bad += not ok
        print(f"{'ok ' if ok else 'BAD'} #{n:2} {p['difficulty']:6} {w}x{h}  "
              f"logic: {status}, answers found by brute force: {n_sol}")
    print(f"\n{len(puzzles) - bad} of {len(puzzles)} puzzles are good.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
