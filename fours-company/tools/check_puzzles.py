"""Checks puzzles.json for mistakes before you publish.

Run from the game's folder:  python tools/check_puzzles.py
"""
import json
import pathlib
import sys

path = pathlib.Path(__file__).resolve().parent.parent / "puzzles.json"
try:
    data = json.loads(path.read_text(encoding="utf-8"))
except json.JSONDecodeError as e:
    sys.exit(f"puzzles.json isn't valid JSON (line {e.lineno}, column {e.colno}): {e.msg}\n"
             "Tip: check for a missing comma or quote mark near there.")

problems = []
titles = set()
for i, p in enumerate(data.get("puzzles", []), start=1):
    name = f'Puzzle #{i} "{p.get("title", "?")}"'
    if not p.get("title"):
        problems.append(f"{name}: needs a title")
    if (p.get("title"), p.get("date")) in titles:
        problems.append(f"{name}: another puzzle has the same title and date (progress would get mixed up)")
    titles.add((p.get("title"), p.get("date")))
    groups = p.get("groups", [])
    if len(groups) != 4:
        problems.append(f"{name}: has {len(groups)} groups, needs exactly 4")
    words = []
    for k, g in enumerate(groups, start=1):
        if not g.get("name"):
            problems.append(f"{name}, group {k}: needs a name")
        if len(g.get("words", [])) != 4:
            problems.append(f"{name}, group {k}: has {len(g.get('words', []))} words, needs exactly 4")
        words += [w.strip().upper() for w in g.get("words", [])]
    dupes = sorted({w for w in words if words.count(w) > 1})
    if dupes:
        problems.append(f"{name}: these words appear twice: {', '.join(dupes)}")

count = len(data.get("puzzles", []))
if problems:
    print("Found some things to fix:")
    for p in problems:
        print(" -", p)
    sys.exit(1)
print(f"All {count} puzzle{'s' if count != 1 else ''} look good!")
