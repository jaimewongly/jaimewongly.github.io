"""Check every puzzle in js/puzzles.js.

For each picture this makes sure that:
  * every row is the same width and every letter has a colour in the palette;
  * it is no bigger than 10x10 (Jaime's rule, 2026-12-30: on a phone the squares of a
    bigger grid are too small to press comfortably, so 15x15s were redrawn and never come back);
  * the puzzle can be solved from the clue numbers using logic alone
    (no guessing), which also proves it has exactly one answer.

Run it with:  python tools/check_puzzles.py
"""
import json
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "js" / "puzzles.js"
MAX_SIDE = 10   # Jaime: 10x10 max, tiles too small on a phone


def load_puzzles():
    text = SRC.read_text(encoding="utf-8")
    body = text.split("/*JSON-START*/")[1].split("/*JSON-END*/")[0]
    return json.loads(body)


def clue_of(line):
    runs, n = [], 0
    for v in line:
        if v:
            n += 1
        elif n:
            runs.append(n)
            n = 0
    if n:
        runs.append(n)
    return runs


def arrangements(clue, n):
    """Every way to place the clue's blocks in a line of length n."""
    if not clue:
        yield [False] * n
        return
    first, rest = clue[0], clue[1:]
    room_for_rest = sum(rest) + len(rest)
    for start in range(n - first - room_for_rest + 1):
        head = [False] * start + [True] * first
        if rest:
            for tail in arrangements(rest, n - start - first - 1):
                yield head + [False] + tail
        else:
            yield head + [False] * (n - start - first)


def solve_line(clue, known):
    """Return the line with every square that is certain filled in."""
    can_fill = [False] * len(known)
    can_empty = [False] * len(known)
    found = False
    for arr in arrangements(clue, len(known)):
        if any(k is not None and k != a for k, a in zip(known, arr)):
            continue
        found = True
        for i, a in enumerate(arr):
            if a:
                can_fill[i] = True
            else:
                can_empty[i] = True
    if not found:
        raise ValueError("contradiction")
    return [
        True if f and not e else False if e and not f else None
        for f, e in zip(can_fill, can_empty)
    ]


def logic_solve(row_clues, col_clues):
    R, C = len(row_clues), len(col_clues)
    grid = [[None] * C for _ in range(R)]
    changed = True
    while changed:
        changed = False
        for r in range(R):
            new = solve_line(row_clues[r], grid[r])
            if new != grid[r]:
                grid[r] = new
                changed = True
        for c in range(C):
            col = [grid[r][c] for r in range(R)]
            new = solve_line(col_clues[c], col)
            if new != col:
                for r in range(R):
                    grid[r][c] = new[r]
                changed = True
    return grid


def main():
    puzzles = load_puzzles()
    ok = True
    ids = set()
    for p in puzzles:
        problems = []
        rows = p["rows"]
        if p["id"] in ids:
            problems.append("duplicate id")
        ids.add(p["id"])
        widths = {len(r) for r in rows}
        if len(widths) != 1:
            problems.append(f"rows have different widths {sorted(widths)}")
        if len(rows) > MAX_SIDE or max(widths) > MAX_SIDE:
            problems.append(f"too big ({max(widths)}x{len(rows)}): Jaime: 10x10 max, tiles too small on a phone")
        for ch in set("".join(rows)) - {"."}:
            if ch not in p["palette"]:
                problems.append(f"letter {ch!r} has no colour")
        if not problems:
            sol = [[ch != "." for ch in row] for row in rows]
            rc = [clue_of(row) for row in sol]
            cc = [clue_of([row[c] for row in sol]) for c in range(len(sol[0]))]
            grid = logic_solve(rc, cc)
            unknown = sum(v is None for row in grid for v in row)
            if unknown:
                problems.append(f"logic gets stuck with {unknown} squares unknown")
                for r, row in enumerate(grid):
                    line = "".join("#" if v else "." if v is False else "?" for v in row)
                    problems.append(f"   {line}   (answer {rows[r]})")
            elif grid != sol:
                problems.append("logic found a different picture")
        size = f"{len(rows[0])}x{len(rows)}"
        if problems:
            ok = False
            print(f"PROBLEM  {p['id']} ({size})")
            for msg in problems:
                print("    " + msg)
        else:
            print(f"ok       {p['id']} ({size})")
    print()
    print("All puzzles are good!" if ok else "Some puzzles need fixing.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
