"""Grid filler used while writing (not needed to play). Suggests fills; every clue is written by hand.

    python tools/fill.py <template> <tries> [prefer=TOAST,HONEY,...] [keep=WORD@A0,0;WORD@D0,4] [ban=a,b] [show=3]

Words come from tools/words.txt (everyday words) plus tools/extra-words.txt; crosswordese and a few
unwanted words are banned below. Theme words in prefer= are tried first, and the fills with the most
theme words are shown.
"""
import random, re, sys
from pathlib import Path
HERE = Path(__file__).parent

TEMPLATES = {
    "mini-a": [".....", ".#.#.", ".....", ".#.#.", "....."],
    "mini-b": ["#....", ".....", ".....", ".....", "....#"],
    "mini-c": ["...##", ".....", ".....", ".....", "##..."],
    "mini-d": ["....#", ".....", ".....", ".....", "#...."],
    "nine-a": [".....#...", ".#.#.#.#.", "...#.....", "##.#.#.#.", "....#....", ".#.#.#.##", ".....#...", ".#.#.#.#.", "...#....."],
    "nine-b": ["...#.....", ".#.###.#.", ".....#...", ".###.#.#.", ".........", ".#.#.###.", "...#.....", ".#.###.#.", ".....#..."],
    "nine-c": [".......#.", ".#.#.#.#.", ".....#...", ".#.#.#.#.", "#.......#", ".#.#.#.#.", "...#.....", ".#.#.#.#.", ".#......."],
    "nine-d": ["....#....", ".#.#.#.#.", ".........", ".#.#.#.#.", "...#.#...", ".#.#.#.#.", ".........", ".#.#.#.#.", "....#...."],
    "eleven-a": [".......#...", ".#.#.#.#.#.", ".....#.....", ".###.#.#.##", "...#.......", ".#.#####.#.", ".......#...", "##.#.#.###.", ".....#.....", ".#.#.#.#.#.", "...#......."],
    "eleven-b": [".....#.....", ".#.#.#.#.#.", ".......#...", ".###.###.#.", "...#...#...", "##.#.#.#.##", "...#...#...", ".#.###.###.", "...#.......", ".#.#.#.#.#.", ".....#....."],
    "eleven-c": ["......#....", ".#.#.#.#.#.", "....#......", ".#.#.#.#.#.", "...#...#...", ".#.#.#.#.#.", "...#...#...", ".#.#.#.#.#.", "......#....", ".#.#.#.#.#.", "....#......"],
}

# crosswordese, odd old words, and things kept out of a cosy game
BAN = set("""ewe emu gnu ere eke ado lea hew roe rue ire ode orb ply sty yew kin nib hob boa elk elm fen ebb imp pew
oaf nab lad sir nun ion era par ape owl gin rum ale gun war rob pub sow dab coy wee yen gut tor hie
spider spiders butterfly moth moths lavender owls wasp wasps leech slug
honor humor color rumor tumor flavor harbor fiber meter vapor neighbor favorite colorful endeavor
aluminum theater dialog center cosy liar nude vodka whisky cigar alcohol casino lager
riot theft heist victim prison prisoner hostage weapon violence assault disease cancer ulcer
dunce nasty ugly hate hatred dope evil death toxic virus sewer udder pregnant sinister vampire horror
dagger sword rifle cannon bandit outlaw thief cheat feign beer wine drunk tipsy ninja
yon thee thou thy hath doth olden ought aught naught nought anon oft amid amidst whilst unto
emir ibis ibex anil tsar czar aloe oleo erne aery eyrie""".split())


def slots(grid):
    h, w = len(grid), len(grid[0]); out = []
    for r in range(h):
        c = 0
        while c < w:
            if grid[r][c] != "#" and (c == 0 or grid[r][c - 1] == "#"):
                e = c
                while e < w and grid[r][e] != "#": e += 1
                if e - c >= 2: out.append(("A", r, c, [(r, k) for k in range(c, e)]))
                c = e
            else: c += 1
    for c in range(w):
        r = 0
        while r < h:
            if grid[r][c] != "#" and (r == 0 or grid[r - 1][c] == "#"):
                e = r
                while e < h and grid[e][c] != "#": e += 1
                if e - r >= 2: out.append(("D", r, c, [(k, c) for k in range(r, e)]))
                r = e
            else: r += 1
    return out


def load_words(extra_ban=()):
    words = set()
    src = (HERE / "words.txt").read_text(encoding="utf-8").splitlines()
    if (HERE / "extra-words.txt").exists():
        src += (HERE / "extra-words.txt").read_text(encoding="utf-8").splitlines()
    for line in src:
        if line.startswith("#"): continue
        for w in line.split():
            w = w.strip().lower()
            if re.fullmatch(r"[a-z]+", w) and w not in BAN and w not in extra_ban: words.add(w.upper())
    return words


def fill(grid, seed, words, keep=None, limit=40000, prefer=(), cap=60):
    rng = random.Random(seed)
    pref = set(prefer)
    by_len = {}
    for w in sorted(words | pref): by_len.setdefault(len(w), []).append(w)
    for k in by_len:
        rng.shuffle(by_len[k]); by_len[k].sort(key=lambda w: w not in pref)
    rank = {w: i for k in by_len for i, w in enumerate(by_len[k])}
    index = {}  # (len, pos, letter) -> set
    for k, ws in by_len.items():
        for w in ws:
            for i, ch in enumerate(w): index.setdefault((k, i, ch), set()).add(w)
    sl = slots(grid); cells = {}; keep = keep or {}; used = set(keep.values()); order = []; steps = [0]

    def cands(s):
        k = f"{s[0]}{s[1]},{s[2]}"; n = len(s[3])
        if k in keep: pool = {keep[k]}
        else: pool = None
        for i, p in enumerate(s[3]):
            ch = cells.get(p)
            if ch:
                st = index.get((n, i, ch), set())
                pool = st if pool is None else pool & st
                if not pool: return []
        if pool is None: pool = by_len.get(n, [])
        if k in keep: return [w for w in pool]
        return sorted((w for w in pool if w not in used), key=rank.get)

    def solve(rem):
        steps[0] += 1
        if steps[0] > limit: return False
        if not rem: return True
        best = bc = None
        for s in rem:
            c = cands(s)
            if best is None or len(c) < len(bc):
                best, bc = s, c
                if not c: return False
        rest = [s for s in rem if s is not best]
        for w in bc[:cap]:
            placed = [p for p in best[3] if p not in cells]
            for i, p in enumerate(best[3]): cells.setdefault(p, w[i])
            fresh = w not in used; used.add(w); order.append((best, w))
            if solve(rest): return True
            order.pop()
            if fresh: used.discard(w)
            for p in placed: del cells[p]
        return False

    sys.setrecursionlimit(10000)
    return solve(sl), cells, order


if __name__ == "__main__":
    name, tries = sys.argv[1], int(sys.argv[2])
    keep, ban, prefer, show = {}, [], [], 2
    for a in sys.argv[3:]:
        if a.startswith("keep="):
            for kv in a[5:].split(";"):
                w, k = kv.split("@"); keep[k] = w.upper()
        if a.startswith("ban="): ban = a[4:].lower().split(",")
        if a.startswith("prefer="): prefer = [w for w in a[7:].upper().split(",") if w]
        if a.startswith("show="): show = int(a[5:])
    g = TEMPLATES[name] if name in TEMPLATES else name.split("/")
    words = load_words(set(ban))
    P = set(prefer); best = []
    for sd in range(tries):
        ok, cells, order = fill(g, sd, words, keep, prefer=prefer)
        if ok: best.append((sum(w in P for _, w in order), sd, dict(cells), list(order)))
    best.sort(key=lambda x: -x[0])
    for sc, sd, cells, order in best[:show]:
        print("seed", sd, "theme words", sc)
        for r, row in enumerate(g): print("".join("#" if ch == "#" else cells[(r, c)] for c, ch in enumerate(row)))
        print(" ".join(f"{s[0]}{s[1]},{s[2]}={w}" + ("*" if w in P else "") for s, w in sorted(order, key=lambda x: (x[0][0], x[0][1], x[0][2]))))
    if not best: print("no fill")
