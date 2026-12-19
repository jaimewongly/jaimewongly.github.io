"""Nurikabe ("islands and pools") logic solver and helpers.

The board is W x H. Cells are numbered i = row * W + col and a set of cells is
stored as a Python int bitmask (bit i set = cell i is in the set).

The solver only makes deductions that are always true, so if it fills in the
whole board, that answer is the ONLY answer: the puzzle has exactly one solution
and can be solved by reasoning alone, without guessing.

How it reasons: for every numbered clue it keeps the list of every island shape
the clue could still have. Shapes are crossed off when they break a rule given
what is already known (covering a sea cell, touching another island, making a
2x2 pool, cutting the sea in two...). Then:
  * a cell inside every remaining shape of a clue belongs to that island;
  * a cell no clue can reach any more must be sea;
  * a 2x2 block with three sea cells needs its fourth cell to be land.
"""

from collections import deque


class Board:
    def __init__(self, w, h):
        self.w, self.h, self.n = w, h, w * h
        self.full = (1 << self.n) - 1
        col0 = colL = 0
        for r in range(h):
            col0 |= 1 << (r * w)
            colL |= 1 << (r * w + w - 1)
        self.col0, self.colL = col0, colL
        # top-left corners of every 2x2 block
        tl = 0
        for r in range(h - 1):
            for c in range(w - 1):
                tl |= 1 << (r * w + c)
        self.tl = tl
        self.nbrs = []
        for i in range(self.n):
            r, c = divmod(i, w)
            out = []
            if r > 0: out.append(i - w)
            if r < h - 1: out.append(i + w)
            if c > 0: out.append(i - 1)
            if c < w - 1: out.append(i + 1)
            self.nbrs.append(out)

    def grow(self, m):
        """m plus its orthogonal neighbours."""
        w = self.w
        return (m | ((m << 1) & ~self.col0) | ((m >> 1) & ~self.colL)
                | (m << w) | (m >> w)) & self.full

    def border(self, m):
        return self.grow(m) & ~m

    def pools(self, sea):
        """Top-left corners of 2x2 blocks that are fully sea."""
        w = self.w
        return sea & (sea >> 1) & (sea >> w) & (sea >> (w + 1)) & self.tl

    def flood(self, seed, allowed):
        cur = seed & allowed
        while True:
            nxt = self.grow(cur) & allowed
            if nxt == cur:
                return cur
            cur = nxt


def popcount(x):
    return bin(x).count("1")


def bits(x):
    i = 0
    while x:
        if x & 1:
            yield i
        x >>= 1
        i += 1


def enumerate_shapes(board, start, size, forbidden, cap=200000):
    """Every connected set of `size` cells containing `start`, avoiding forbidden."""
    layer = {1 << start}
    for _ in range(size - 1):
        nxt = set()
        for m in layer:
            front = board.border(m) & ~forbidden
            while front:
                low = front & -front
                nxt.add(m | low)
                front ^= low
        layer = nxt
        if len(layer) > cap:
            return None
    return list(layer)


class Contradiction(Exception):
    pass


def solve(w, h, clues, level=3, cap=200000):
    """clues: dict cell -> number.

    level 1: basic shape elimination only
    level 2: + sea-connectivity checks
    level 3: + pairwise checks between neighbouring islands
    Returns (status, sea_mask, stats). status is 'solved', 'stuck', 'broken'
    or 'toobig'.
    """
    b = Board(w, h)
    keys = sorted(clues)
    clue_mask = 0
    for k in keys:
        clue_mask |= 1 << k
    total_land = sum(clues.values())
    sea_needed = b.n - total_land
    opts = {}
    for k in keys:
        forbidden = b.grow(clue_mask & ~(1 << k))
        shapes = enumerate_shapes(b, k, clues[k], forbidden, cap)
        if shapes is None:
            return "toobig", 0, {}
        opts[k] = shapes
    owned = {k: 1 << k for k in keys}
    sea = 0
    land = clue_mask
    stats = {"rounds": 0, "used": 1}

    def all_owned_except(k):
        o = 0
        for j in keys:
            if j != k:
                o |= owned[j]
        return o

    def filt(k, use_conn):
        nonlocal sea
        others = all_owned_except(k)
        keep = []
        for m in opts[k]:
            if m & sea or m & others:
                continue
            if m & owned[k] != owned[k]:
                continue
            bd = b.border(m)
            if bd & land:
                continue
            ns = sea | bd
            if b.pools(ns & ~m):
                # a pool among cells that are already sure to be sea
                continue
            if use_conn and ns:
                allowed = b.full & ~land & ~m
                low = ns & -ns
                reach = b.flood(low, allowed)
                if reach & ns != ns or popcount(reach) < sea_needed:
                    continue
            keep.append(m)
        if not keep:
            raise Contradiction
        changed = len(keep) != len(opts[k])
        opts[k] = keep
        return changed

    def pairwise():
        changed = False
        for a in keys:
            ua = 0
            for m in opts[a]:
                ua |= m
            ua_g = b.grow(ua)
            for c in keys:
                if c == a:
                    continue
                uc = 0
                for m in opts[c]:
                    uc |= m
                if not (uc & ua_g):
                    continue
                keep = []
                for m in opts[a]:
                    g = b.grow(m)
                    if any(not (mc & g) for mc in opts[c]):
                        keep.append(m)
                if not keep:
                    raise Contradiction
                if len(keep) != len(opts[a]):
                    opts[a] = keep
                    changed = True
                    ua = 0
                    for m in keep:
                        ua |= m
                    ua_g = b.grow(ua)
        return changed

    try:
        cur_level = 1
        while True:
            stats["rounds"] += 1
            changed = False
            use_conn = cur_level >= 2
            for k in keys:
                if filt(k, use_conn):
                    changed = True
            union = 0
            for k in keys:
                inter = b.full
                for m in opts[k]:
                    inter &= m
                    union |= m
                if inter & ~owned[k]:
                    owned[k] |= inter
                    land |= inter
                    changed = True
            new_sea = b.full & ~union & ~sea
            if new_sea:
                if new_sea & land:
                    raise Contradiction
                sea |= new_sea
                changed = True
            # unowned land must be reached by someone
            all_owned = 0
            for k in keys:
                all_owned |= owned[k]
            for i in bits(land & ~all_owned):
                who = [k for k in keys if any(m >> i & 1 for m in opts[k])]
                if not who:
                    raise Contradiction
                if len(who) == 1:
                    owned[who[0]] |= 1 << i
                    changed = True
            # 2x2 rule: three sea cells force the fourth to be land
            for t in bits(b.tl):
                blk = (1 << t) | (1 << (t + 1)) | (1 << (t + w)) | (1 << (t + w + 1))
                s = blk & sea
                if popcount(s) == 3:
                    rest = blk & ~sea
                    if not rest & land:
                        land |= rest
                        changed = True
                elif s == blk:
                    raise Contradiction
            if sea | land == b.full:
                break
            if changed:
                continue
            if cur_level < level:
                cur_level += 1
                stats["used"] = max(stats["used"], cur_level)
                if cur_level == 3:
                    if pairwise():
                        continue
                    else:
                        break
                continue
            if cur_level == 3 and pairwise():
                continue
            break
    except Contradiction:
        stats["known"] = -1
        return "broken", sea, stats

    stats["known"] = popcount(sea | land)
    if sea | land != b.full:
        return "stuck", sea, stats
    if not valid_solution(b, clues, sea):
        return "broken", sea, stats
    return "solved", sea, stats


def valid_solution(b, clues, sea):
    if b.pools(sea):
        return False
    if sea:
        low = sea & -sea
        if b.flood(low, sea) != sea:
            return False
    land = b.full & ~sea
    seen = 0
    for i in bits(land):
        if seen >> i & 1:
            continue
        comp = b.flood(1 << i, land)
        seen |= comp
        nums = [k for k in clues if comp >> k & 1]
        if len(nums) != 1 or clues[nums[0]] != popcount(comp):
            return False
    return True


def count_solutions(w, h, clues, limit=2):
    """Plain backtracking count (independent check). Branches on the clue with
    the fewest possible shapes; stops at `limit` solutions."""
    b = Board(w, h)
    keys = sorted(clues)
    clue_mask = 0
    for k in keys:
        clue_mask |= 1 << k
    opts = {}
    for k in keys:
        forbidden = b.grow(clue_mask & ~(1 << k))
        opts[k] = enumerate_shapes(b, k, clues[k], forbidden, 10 ** 7)
    found = []

    def rec(remaining, taken, taken_g):
        if len(found) >= limit:
            return
        if not remaining:
            sea = b.full & ~taken
            if valid_solution(b, clues, sea):
                found.append(sea)
            return
        sea_sure = b.full
        best = None
        cand = {}
        for k in remaining:
            ok = [m for m in opts[k] if not (m & taken_g)]
            if not ok:
                return
            cand[k] = ok
            if best is None or len(ok) < len(cand[best]):
                best = k
        # cells nobody can cover are sea; if they already form a pool, stop
        cover = taken
        for k in remaining:
            for m in cand[k]:
                cover |= m
        if b.pools(b.full & ~cover):
            return
        rest = [k for k in remaining if k != best]
        for m in cand[best]:
            rec(rest, taken | m, taken_g | b.grow(m))

    rec(keys, 0, 0)
    return len(found)
