"""Grid filler used while writing puzzles (not needed to play).

    python tools/fill.py <template-name> <seed> [banned,words] [keep=WORD@slot,...]

Prints a filled grid and its entries. The puzzles themselves are written by hand in puzzles/*.json;
this only suggests a fill whose words are all friendly (tools/words.txt).
"""
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent

# '#' = black square, '.' = white. Every template has 180-degree symmetry and alternate checking.
TEMPLATES = {
    "nine-a": [
        ".....#...",
        ".#.#.#.#.",
        "...#.....",
        "##.#.#.#.",
        "....#....",
        ".#.#.#.##",
        ".....#...",
        ".#.#.#.#.",
        "...#.....",
    ],
    "nine-b": [
        "...#.....",
        ".#.###.#.",
        ".....#...",
        ".###.#.#.",
        ".........",
        ".#.#.###.",
        "...#.....",
        ".#.###.#.",
        ".....#...",
    ],
    "eleven-a": [
        ".......#...",
        ".#.#.#.#.#.",
        ".....#.....",
        ".###.#.#.##",
        "...#.......",
        ".#.#####.#.",
        ".......#...",
        "##.#.#.###.",
        ".....#.....",
        ".#.#.#.#.#.",
        "...#.......",
    ],
    "eleven-b": [
        ".....#.....",
        ".#.#.#.#.#.",
        ".......#...",
        ".###.###.#.",
        "...#...#...",
        "##.#.#.#.##",
        "...#...#...",
        ".#.###.###.",
        "...#.......",
        ".#.#.#.#.#.",
        ".....#.....",
    ],
}

BAN = set("""honor humor color rumor tumor flavor harbor fiber meter vapor neighbor favorite colorful endeavor
aluminum theater dialog center cosy liar nude vodka whisky cigar alcohol casino lager ale rum gin
gun war rob riot theft heist victim prison prisoner hostage weapon violence assault disease cancer ulcer tumor
dunce nasty ugly hate hatred dope evil death toxic virus sewer udder pregnant sinister vampire horror
dagger sword rifle cannon bandit outlaw thief cheat feign""".split())


def slots(grid):
    h, w = len(grid), len(grid[0])
    out = []
    for r in range(h):
        c = 0
        while c < w:
            if grid[r][c] != "#" and (c == 0 or grid[r][c - 1] == "#"):
                e = c
                while e < w and grid[r][e] != "#":
                    e += 1
                if e - c >= 2:
                    out.append(("A", r, c, [(r, k) for k in range(c, e)]))
                c = e
            else:
                c += 1
    for c in range(w):
        r = 0
        while r < h:
            if grid[r][c] != "#" and (r == 0 or grid[r - 1][c] == "#"):
                e = r
                while e < h and grid[e][c] != "#":
                    e += 1
                if e - r >= 2:
                    out.append(("D", r, c, [(k, c) for k in range(r, e)]))
                r = e
            else:
                r += 1
    return out


def load_words(extra_ban):
    words = set()
    for line in (HERE / "words.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("#"):
            continue
        for w in line.split():
            w = w.strip().upper()
            if re.fullmatch(r"[A-Z]+", w) and w.lower() not in BAN and w.lower() not in extra_ban:
                words.add(w)
    by_len = {}
    for w in words:
        by_len.setdefault(len(w), []).append(w)
    return by_len


def fill(grid, seed, extra_ban=(), keep=None):
    rng = random.Random(seed)
    by_len = load_words(set(extra_ban))
    for k in sorted(by_len):
        by_len[k].sort()
        rng.shuffle(by_len[k])
    sl = slots(grid)
    for s in sl:
        if len(s[3]) < 3:
            raise SystemExit(f"slot too short: {s}")
    cells = {}
    used = set()
    keep = keep or {}
    order = []
    sys.setrecursionlimit(10000)
    steps = [0]

    def pattern(s):
        return [cells.get(p) for p in s[3]]

    def cands(s):
        pat = pattern(s)
        k = f"{s[0]}{s[1]},{s[2]}"
        pool = [keep[k]] if k in keep else by_len.get(len(pat), [])
        return [w for w in pool if w not in used and all(ch is None or ch == w[i] for i, ch in enumerate(pat))]

    def solve(remaining):
        steps[0] += 1
        if steps[0] > 200000:
            return False
        if not remaining:
            return True
        best, bc = None, None
        for s in remaining:
            c = cands(s)
            if best is None or len(c) < len(bc):
                best, bc = s, c
                if not c:
                    return False
        rest = [s for s in remaining if s is not best]
        for w in bc[:60]:
            placed = []
            for i, p in enumerate(best[3]):
                if p not in cells:
                    cells[p] = w[i]
                    placed.append(p)
            used.add(w)
            order.append((best, w))
            if solve(rest):
                return True
            order.pop()
            used.discard(w)
            for p in placed:
                del cells[p]
        return False

    ok = solve(sl)
    return ok, cells, order


def main():
    name, seed = sys.argv[1], int(sys.argv[2])
    ban = sys.argv[3].lower().split(",") if len(sys.argv) > 3 and sys.argv[3] != "-" else []
    keep = {}
    if len(sys.argv) > 4:
        for kv in sys.argv[4].split(","):
            w, k = kv.split("@")
            keep[k] = w.upper()
    grid = TEMPLATES[name]
    ok, cells, order = fill(grid, seed, ban, keep)
    if not ok:
        print("no fill")
        return
    for r, row in enumerate(grid):
        print(" ".join("#" if ch == "#" else cells[(r, c)] for c, ch in enumerate(row)))
    for s, w in sorted(order, key=lambda x: (x[0][0], x[0][1], x[0][2])):
        print(f"{s[0]}{s[1]},{s[2]} {w}")


if __name__ == "__main__":
    main()
