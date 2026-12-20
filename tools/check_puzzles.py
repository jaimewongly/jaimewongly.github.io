"""Second, independent check of the Sticker Stars puzzle bank (js/puzzles.js).

For every puzzle: the patches are n connected areas, and a plain brute-force search
(written separately from the game's solver) finds exactly one answer.
Run:  python tools/check_puzzles.py
"""
import json, re, sys, time
from itertools import combinations
from pathlib import Path

src = Path(__file__).resolve().parent.parent / "js" / "puzzles.js"
bank = json.loads(re.search(r"=\s*(\{.*\})\s*;", src.read_text(encoding="utf-8"), re.S).group(1))


def check_shape(s):
    n = round(len(s) ** 0.5)
    assert n * n == len(s), "not square"
    letters = sorted(set(s))
    assert letters == [chr(97 + i) for i in range(n)], f"want {n} patches, got {letters}"
    for ch in letters:
        cells = {i for i, x in enumerate(s) if x == ch}
        start = next(iter(cells))
        seen, todo = {start}, [start]
        while todo:
            i = todo.pop()
            r, c = divmod(i, n)
            for rr, cc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                j = rr * n + cc
                if 0 <= rr < n and 0 <= cc < n and j in cells and j not in seen:
                    seen.add(j)
                    todo.append(j)
        assert seen == cells, f"patch {ch} is in pieces"
    return n


def count_answers(s, n, k, limit=2):
    """Place stars row by row; count full answers (stops at limit)."""
    region = [ord(x) - 97 for x in s]
    rows = [c for c in combinations(range(n), k) if all(b - a > 1 for a, b in zip(c, c[1:]))]
    col = [0] * n
    reg = [0] * n
    found = 0

    def go(r, prev):
        nonlocal found
        if found >= limit:
            return
        if r == n:
            if all(x == k for x in reg) and all(x == k for x in col):
                found += 1
            return
        left = n - r - 1
        for cs in rows:
            if any(col[c] >= k for c in cs):
                continue
            if any(abs(c - p) <= 1 for c in cs for p in prev):
                continue
            regs = [region[r * n + c] for c in cs]
            if any(reg[g] + regs.count(g) > k for g in regs):
                continue
            for c in cs:
                col[c] += 1
            for g in regs:
                reg[g] += 1
            # safe prune: stars in one column can't sit in neighbouring rows, so the rows
            # still to come can add at most ceil(left / 2) stars to any column
            if all(k - col[c] <= (left + 1) // 2 for c in range(n)):
                go(r + 1, cs)
            for c in cs:
                col[c] -= 1
            for g in regs:
                reg[g] -= 1

    go(0, ())
    return found


t0 = time.time()
bad = 0
for key, lst in bank.items():
    size = int(key.split("-")[0])
    k = 2 if size >= 10 else 1
    ok = 0
    assert len(set(lst)) == len(lst), f"{key}: repeats"
    for idx, s in enumerate(lst):
        try:
            n = check_shape(s)
            assert n == size, "wrong size"
            a = count_answers(s, n, k)
            assert a == 1, f"{a} answers"
            ok += 1
        except AssertionError as e:
            bad += 1
            print(f"  {key} #{idx}: {e}")
    print(f"{key}: {ok}/{len(lst)} have exactly one answer")
print("all good" if not bad else f"{bad} problems", f"({time.time() - t0:.1f}s)")
sys.exit(1 if bad else 0)
