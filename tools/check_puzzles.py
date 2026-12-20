"""Independent check of js/puzzles.js (does not use the game's JavaScript at all).
For every puzzle: an exhaustive search with simple propagation must find exactly one answer.
Usage: python tools/check_puzzles.py"""
import re, json, sys, time
sys.setrecursionlimit(10000)
src = open("js/puzzles.js", encoding="utf-8").read()
bank = json.loads(re.search(r"window.PUZZLES = (\{.*?\});", src, re.S).group(1))

def count(s, limit=2):
    n = int(round(len(s) ** 0.5))
    W = lambda r, c: s[r * n + c] != "."
    whites = [i for i in range(n * n) if s[i] == "."]
    vis = {}
    for i in whites:
        r, c, v = i // n, i % n, []
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            y, x = r + dr, c + dc
            while 0 <= y < n and 0 <= x < n and not W(y, x):
                v.append(y * n + x); y += dr; x += dc
        vis[i] = v
    nums = []
    for i in range(n * n):
        if s[i] in "01234":
            r, c = i // n, i % n
            nb = [y * n + x for y, x in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)) if 0 <= y < n and 0 <= x < n and not W(y, x)]
            nums.append((int(s[i]), nb))
    found = [0]
    def rec(st):
        if found[0] >= limit: return
        for k, nb in nums:
            l = sum(1 for j in nb if st[j] == 1); u = sum(1 for j in nb if st[j] == 0)
            if l > k or l + u < k: return
        best = None
        for y in whites:
            if st[y] == 1 or any(st[j] == 1 for j in vis[y]): continue
            c = ([y] if st[y] == 0 else []) + [j for j in vis[y] if st[j] == 0]
            if not c: return
            if best is None or len(c) < len(best):
                best = c
                if len(c) == 1: break
        if best is None:
            if all(sum(1 for j in nb if st[j] == 1) == k for k, nb in nums): found[0] += 1
            return
        x = best[0]
        a = dict(st); a[x] = 1
        for j in vis[x]:
            if a[j] == 0: a[j] = 2
        rec(a)
        b = dict(st); b[x] = 2
        rec(b)
    rec({i: 0 for i in whites})
    return found[0]

bad, t0 = 0, time.time()
for key, lst in bank.items():
    res = [count(p) for p in lst]
    wrong = [i for i, r in enumerate(res) if r != 1]
    bad += len(wrong)
    print(f"{key}: {len(lst)} puzzles, {len(lst) - len(wrong)} with exactly one answer" + (f"  PROBLEM: {wrong}" if wrong else ""))
print("all good" if not bad else f"{bad} problems", f"({time.time() - t0:.1f} s)")
