"""Double-check every puzzle in js/puzzles.js:

- the cages cover all 81 squares once, with no repeated number inside a cage
- the stored answer is a real sudoku that matches every cage sum
- a separate backtracking search finds exactly one answer
- the logic solver (no guessing) finishes it and agrees on its difficulty

    python tools/check_puzzles.py
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from killer import LogicSolver, count_solutions_fast, HOUSES
from gen_puzzles import classify

path = os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js")
text = open(path, encoding="utf-8").read()
data = json.loads(re.search(r"window\.PUZZLES = (.*);", text).group(1))

bad = 0
for level, puzzles in data.items():
    for n, p in enumerate(puzzles, 1):
        cages = [{"sum": c[0], "cells": c[1:]} for c in p["cages"]]
        sol = [int(ch) for ch in p["solution"]]
        cells = sorted(c for cg in cages for c in cg["cells"])
        problems = []
        if cells != list(range(81)):
            problems.append("cages don't cover the grid exactly once")
        for h in HOUSES:
            if len({sol[c] for c in h}) != 9:
                problems.append("answer breaks sudoku rules")
                break
        for cg in cages:
            if sum(sol[c] for c in cg["cells"]) != cg["sum"] or \
                    len({sol[c] for c in cg["cells"]}) != len(cg["cells"]):
                problems.append("answer doesn't fit a cage")
                break
        if count_solutions_fast(cages) != 1:
            problems.append("not exactly one answer")
        s = LogicSolver(cages)
        if not s.solve() or s.grid() != sol:
            problems.append("logic solver can't finish it")
        else:
            singles = sum(len(cg["cells"]) == 1 for cg in cages)
            graded = classify(s.uses, len(cages), singles)
            if graded != level:
                problems.append(f"grades as {graded}")
        status = "ok" if not problems else "PROBLEM: " + "; ".join(problems)
        bad += bool(problems)
        print(f"{level:7} #{n:<2} {len(cages)} cages  {status}")

print("all good!" if not bad else f"{bad} puzzle(s) need attention")
sys.exit(1 if bad else 0)
