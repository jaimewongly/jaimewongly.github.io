"""Makes the puzzle set for Little Lagoons.

    python tools/generate.py            # writes js/puzzles.js
    python tools/generate.py --seed 7   # a different set

Each puzzle starts as a random finished board (a connected sea with no 2x2
pools, and islands no bigger than a size limit). One number is placed in each
island, then the logic solver in nurikabe.py has to solve it from the numbers
alone. Only puzzles it solves completely are kept, which proves each one has
exactly one answer and needs no guessing. A separate brute-force search
double-checks that there is only one answer.
"""

import argparse
import json
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(__file__))
from nurikabe import Board, bits, popcount, solve, count_solutions  # noqa: E402

# (difficulty, width, height, how many, max island size, land share, solver level needed)
PLAN = [
    ("Easy", 5, 5, 8, 5, (0.36, 0.44), 1),
    ("Easy", 6, 6, 8, 6, (0.36, 0.44), 1),
    ("Medium", 7, 7, 8, 7, (0.38, 0.46), 2),
    ("Medium", 8, 8, 8, 7, (0.38, 0.46), 2),
    ("Hard", 9, 9, 6, 8, (0.40, 0.47), 3),
    ("Hard", 10, 10, 8, 8, (0.40, 0.47), 3),
]


def random_layout(rng, w, h, max_island, land_share):
    """Turn sea cells into land one at a time, keeping the sea in one piece,
    until there are no 2x2 pools and enough land. Returns the sea mask."""
    b = Board(w, h)
    sea = b.full
    target = int(b.n * rng.uniform(*land_share))
    land = 0
    tries = 0
    while tries < b.n * 30:
        tries += 1
        pools = b.pools(sea)
        nland = popcount(land)
        if not pools and nland >= target:
            return sea
        if pools and rng.random() < 0.7:
            tl = rng.choice(list(bits(pools)))
            cands = [tl, tl + 1, tl + w, tl + w + 1]
        else:
            cands = list(bits(sea))
        i = rng.choice(cands)
        if not (sea >> i & 1):
            continue
        new_land = land | (1 << i)
        comp = b.flood(1 << i, new_land)
        if popcount(comp) > max_island:
            continue
        new_sea = sea & ~(1 << i)
        if new_sea:
            low = new_sea & -new_sea
            if b.flood(low, new_sea) != new_sea:
                continue
        # keep single-cell islands from taking over
        if popcount(comp) == 1 and rng.random() < 0.35:
            continue
        sea, land = new_sea, new_land
    return None


def islands_of(b, sea):
    land = b.full & ~sea
    seen = 0
    out = []
    for i in bits(land):
        if seen >> i & 1:
            continue
        comp = b.flood(1 << i, land)
        seen |= comp
        out.append(comp)
    return out


def layout_ok(b, sea, max_island):
    if b.pools(sea):
        return None
    if sea:
        low = sea & -sea
        if b.flood(low, sea) != sea:
            return None
    isl = islands_of(b, sea)
    if any(popcount(c) > max_island for c in isl):
        return None
    ones = sum(1 for c in isl if popcount(c) == 1)
    if ones > max(2, len(isl) // 4):
        return None
    return isl


def place_clues(rng, isl, old):
    clues = {}
    for comp in isl:
        keep = [k for k in old if comp >> k & 1]
        k = keep[0] if keep else rng.choice(list(bits(comp)))
        clues[k] = popcount(comp)
    return clues


def make_puzzle(rng, w, h, max_island, land_share, need_level, deadline):
    """Start from a random board, then keep nudging it (move a number, or turn
    one cell from sea to land or back) whenever that lets the solver work out
    at least as much as before, until it solves the whole thing."""
    b = Board(w, h)
    while time.time() < deadline:
        sea = random_layout(rng, w, h, max_island, land_share)
        if sea is None:
            continue
        isl = layout_ok(b, sea, max_island)
        if isl is None:
            continue
        clues = place_clues(rng, isl, {})
        status, got, stats = solve(w, h, clues, level=need_level)
        score = stats["known"]
        for _step in range(w * h * 3):
            if time.time() > deadline:
                break
            if status == "solved":
                if got != sea:
                    raise RuntimeError("solver found a different answer?!")
                if need_level >= 2 and stats["used"] < need_level:
                    break  # too easy for this level; start over
                lo, hi = land_share
                share = 1 - popcount(sea) / b.n
                if not (lo - 0.06 <= share <= hi + 0.04):
                    break
                return clues, sea, stats
            if rng.random() < 0.3:
                # move one number to another cell of its island
                k = rng.choice(list(clues))
                comp = b.flood(1 << k, b.full & ~sea)
                nk = rng.choice(list(bits(comp)))
                new_sea = sea
                new_clues = dict(clues)
                del new_clues[k]
                new_clues[nk] = clues[k]
            else:
                i = rng.randrange(b.n)
                new_sea = sea ^ (1 << i)
                isl2 = layout_ok(b, new_sea, max_island)
                if isl2 is None:
                    continue
                new_clues = place_clues(rng, isl2, clues)
            st2, got2, stats2 = solve(w, h, new_clues, level=need_level)
            if stats2["known"] >= score:
                sea, clues, status, got, stats = new_sea, new_clues, st2, got2, stats2
                score = stats2["known"]
    return None


def to_rows(w, h, clues):
    rows = []
    for r in range(h):
        row = ""
        for c in range(w):
            v = clues.get(r * w + c)
            row += "." if v is None else (str(v) if v < 10 else chr(ord("a") + v - 10))
        rows.append(row)
    return rows


def solution_rows(w, h, sea):
    return ["".join("~" if sea >> (r * w + c) & 1 else "#" for c in range(w)) for r in range(h)]


def worker(job):
    row, seed = job
    diff, w, h, count, max_island, share, lvl = PLAN[row]
    rng = random.Random(seed)
    res = make_puzzle(rng, w, h, max_island, share, lvl, time.time() + 900)
    if res is None:
        return row, seed, None
    clues, sea, stats = res
    # independent brute-force double check: exactly one answer
    if count_solutions(w, h, clues, limit=2) != 1:
        print(f"  brute force disagrees on {w}x{h} seed {seed}; skipping", file=sys.stderr)
        return row, seed, None
    return row, seed, (clues, sea, stats)


def main():
    import multiprocessing as mp
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 2))
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js"))
    args = ap.parse_args()
    puzzles = []
    for row, (diff, w, h, count, max_island, share, lvl) in enumerate(PLAN):
        got = []
        seen = set()
        jobs = ((row, args.seed * 100000 + row * 1000 + k) for k in range(1000))
        with mp.Pool(args.workers) as pool:
            for _row, seed, res in pool.imap_unordered(worker, jobs):
                if res is None:
                    continue
                clues, sea, stats = res
                key = tuple(sorted(clues.items()))
                if key in seen:
                    continue
                seen.add(key)
                got.append((seed, clues, sea, stats))
                print(f"{diff} {w}x{h}: {len(got)}/{count} ({len(clues)} islands, "
                      f"solver rounds {stats['rounds']}, level {stats['used']})", flush=True)
                if len(got) >= count:
                    pool.terminate()
                    break
        # order puzzles in a size from fewest to most solver rounds
        got.sort(key=lambda g: (g[3]["rounds"], g[0]))
        for seed, clues, sea, stats in got:
            puzzles.append({
                "difficulty": diff, "w": w, "h": h,
                "clues": to_rows(w, h, clues),
                "solution": solution_rows(w, h, sea),
            })
    with open(args.out, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Made by tools/generate.py. Every puzzle has exactly one answer.\n")
        f.write("// clues: '.' = blank, digits = island size. solution: '~' = sea, '#' = island.\n")
        f.write("window.PUZZLES = ")
        f.write(json.dumps(puzzles, indent=1))
        f.write(";\n")
    print(f"wrote {len(puzzles)} puzzles")


if __name__ == "__main__":
    main()
