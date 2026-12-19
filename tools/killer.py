"""Killer Sudoku engine for Bento Sums: random solved grids, random cages,
a brute-force solution counter and a step-by-step logic solver used to grade
puzzles.

A puzzle is a list of cages: each cage is {"sum": int, "cells": [cell, ...]}
where a cell is an index 0..80 (row * 9 + col).
"""

import random
from itertools import combinations

ALL = 0x3FE  # bits 1..9
ROWS = [[r * 9 + c for c in range(9)] for r in range(9)]
COLS = [[r * 9 + c for r in range(9)] for c in range(9)]
BOXES = [[(br * 3 + r) * 9 + bc * 3 + c for r in range(3) for c in range(3)]
         for br in range(3) for bc in range(3)]
HOUSES = ROWS + COLS + BOXES
HOUSES_OF = [[h for h in range(27) if i in HOUSES[h]] for i in range(81)]
PEERS = [set() for _ in range(81)]
for _h in HOUSES:
    for _a in _h:
        PEERS[_a].update(_h)
for _i in range(81):
    PEERS[_i].discard(_i)
PEERS = [sorted(p) for p in PEERS]
PEERSET = [set(p) for p in PEERS]


def bits(mask):
    return [d for d in range(1, 10) if mask >> d & 1]


def popcount(mask):
    return bin(mask).count("1")


def neighbours(i):
    r, c = divmod(i, 9)
    out = []
    if r > 0: out.append(i - 9)
    if r < 8: out.append(i + 9)
    if c > 0: out.append(i - 1)
    if c < 8: out.append(i + 1)
    return out


# ---------------------------------------------------------------- generation

def random_grid(rng):
    grid = [0] * 81

    def fill(pos):
        if pos == 81:
            return True
        used = 0
        for p in PEERS[pos]:
            if grid[p]:
                used |= 1 << grid[p]
        digits = [d for d in range(1, 10) if not used >> d & 1]
        rng.shuffle(digits)
        for d in digits:
            grid[pos] = d
            if fill(pos + 1):
                return True
        grid[pos] = 0
        return False

    fill(0)
    return grid


def random_cages(grid, rng, size_weights):
    """Split the grid into connected cages with no repeated digit inside.
    size_weights: {size: weight} for the target size of each new cage."""
    owner = [-1] * 81
    cages = []
    sizes = list(size_weights)
    weights = [size_weights[s] for s in sizes]
    order = list(range(81))
    rng.shuffle(order)
    # start from cells with the fewest free neighbours so we strand fewer singles
    while True:
        free = [i for i in range(81) if owner[i] < 0]
        if not free:
            break
        free.sort(key=lambda i: (sum(1 for n in neighbours(i) if owner[n] < 0), rng.random()))
        start = free[0]
        target = rng.choices(sizes, weights)[0]
        cells = [start]
        owner[start] = len(cages)
        digits = {grid[start]}
        while len(cells) < target:
            options = [n for c in cells for n in neighbours(c)
                       if owner[n] < 0 and grid[n] not in digits]
            if not options:
                break
            # prefer cells with few free neighbours (keeps shapes tidy)
            options.sort(key=lambda i: (sum(1 for n in neighbours(i) if owner[n] < 0), rng.random()))
            pick = options[0] if rng.random() < 0.7 else rng.choice(options)
            owner[pick] = len(cages)
            cells.append(pick)
            digits.add(grid[pick])
        cages.append(cells)
    if 1 not in size_weights:
        cages = merge_singles(grid, cages, rng, max(sizes) + 1)
    return [{"sum": sum(grid[c] for c in cells), "cells": sorted(cells)} for cells in cages]


def merge_singles(grid, cages, rng, max_size):
    """Join leftover one-cell cages onto a neighbouring cage when the digit
    doesn't repeat there, so harder puzzles don't hand out free numbers."""
    cages = [list(c) for c in cages]
    changed = True
    while changed:
        changed = False
        owner = {c: k for k, cells in enumerate(cages) for c in cells}
        for k, cells in enumerate(cages):
            if len(cells) != 1:
                continue
            c = cells[0]
            opts = {owner[n] for n in neighbours(c) if n in owner}
            opts = [o for o in opts if len(cages[o]) < max_size
                    and grid[c] not in {grid[x] for x in cages[o]}]
            if opts:
                o = min(opts, key=lambda o: (len(cages[o]), rng.random()))
                cages[o].append(c)
                cages[k] = []
                changed = True
                break
        cages = [c for c in cages if c]
    return cages


# ------------------------------------------------------------ brute counting

def count_solutions(cages, limit=2):
    """Plain backtracking with cage sum checks. Independent of the logic
    solver, so it double-checks uniqueness."""
    cage_of = [0] * 81
    for k, cg in enumerate(cages):
        for c in cg["cells"]:
            cage_of[c] = k
    grid = [0] * 81
    cage_sum = [0] * len(cages)
    cage_left = [len(cg["cells"]) for cg in cages]
    cage_used = [0] * len(cages)
    found = [0]

    def candidates(i):
        k = cage_of[i]
        used = cage_used[k]
        for p in PEERS[i]:
            if grid[p]:
                used |= 1 << grid[p]
        left = cage_left[k]
        need = cages[k]["sum"] - cage_sum[k]
        out = []
        for d in range(1, 10):
            if used >> d & 1:
                continue
            rest = need - d
            if left == 1:
                if rest != 0:
                    continue
            else:
                # remaining left-1 cells need distinct unused digits
                avail = [e for e in range(1, 10) if not (cage_used[k] | 1 << d) >> e & 1]
                if len(avail) < left - 1:
                    continue
                lo = sum(avail[:left - 1])
                hi = sum(avail[-(left - 1):])
                if rest < lo or rest > hi:
                    continue
            out.append(d)
        return out

    def rec():
        if found[0] >= limit:
            return
        best, best_c = -1, None
        for i in range(81):
            if grid[i] == 0:
                cs = candidates(i)
                if best_c is None or len(cs) < len(best_c):
                    best, best_c = i, cs
                    if len(cs) <= 1:
                        break
        if best < 0:
            found[0] += 1
            return
        k = cage_of[best]
        for d in best_c:
            grid[best] = d
            cage_sum[k] += d
            cage_left[k] -= 1
            cage_used[k] |= 1 << d
            rec()
            grid[best] = 0
            cage_sum[k] -= d
            cage_left[k] += 1
            cage_used[k] &= ~(1 << d)
            if found[0] >= limit:
                return

    rec()
    return found[0]


def count_solutions_fast(cages, limit=2):
    """Backtracking search that uses only the basic tier-1 propagation between
    guesses. Counts solutions up to `limit`."""
    found = [0]

    def rec(cand):
        if found[0] >= limit:
            return
        s = LogicSolver(cages, build=False)
        s.cand = cand[:]
        try:
            while s.t1_pass():
                pass
        except Contradiction:
            return
        if s.solved():
            g = s.grid()
            if all(len({g[c] for c in h}) == 9 for h in HOUSES) and \
                    all(sum(g[c] for c in cg["cells"]) == cg["sum"] and
                        len({g[c] for c in cg["cells"]}) == len(cg["cells"]) for cg in cages):
                found[0] += 1
            return
        i = min((i for i in range(81) if popcount(s.cand[i]) > 1), key=lambda i: popcount(s.cand[i]))
        for d in bits(s.cand[i]):
            nxt = s.cand[:]
            nxt[i] = 1 << d
            rec(nxt)
            if found[0] >= limit:
                return

    rec([ALL] * 81)
    return found[0]


# ------------------------------------------------------------ logic solving

class Contradiction(Exception):
    pass


def _region_sets():
    regs = []
    for group in (ROWS, COLS):
        for size in (2, 3, 4):
            for start in range(0, 10 - size):
                regs.append((size, sorted(c for h in group[start:start + size] for c in h)))
    # pairs of neighbouring boxes
    for b in range(9):
        br, bc = divmod(b, 3)
        if bc < 2:
            regs.append((2, sorted(BOXES[b] + BOXES[b + 1])))
        if br < 2:
            regs.append((2, sorted(BOXES[b] + BOXES[b + 3])))
    return regs


MULTI_REGIONS = _region_sets()


class LogicSolver:
    """Human-style solver. Techniques are grouped into tiers:
    1: singles + cage combinations
    2: locked candidates, naked pairs, cage-forced digits, single-house 45 rule
    3: multi-house 45 rule, naked triples, X-wings
    """

    def __init__(self, cages, build=True):
        self.cages = cages
        self.cand = [ALL] * 81
        self.cage_of = [0] * 81
        for k, cg in enumerate(cages):
            for c in cg["cells"]:
                self.cage_of[c] = k
        self.uses = {1: 0, 2: 0, 3: 0}
        self.sum_constraints = []  # extra (cells, total, distinct_flag) from 45 rule
        if build:
            self._build_house_constraints(1)

    # -- helpers
    def eliminate(self, i, mask):
        old = self.cand[i]
        new = old & ~mask
        if new == old:
            return False
        if new == 0:
            raise Contradiction()
        self.cand[i] = new
        return True

    def restrict(self, i, mask):
        return self.eliminate(i, ALL & ~mask)

    def solved(self):
        return all(popcount(m) == 1 for m in self.cand)

    def grid(self):
        return [bits(m)[0] for m in self.cand]

    # -- enumerate digit assignments for a set of cells with a sum
    def _enumerate(self, cells, total, cap=40000):
        """Return per-cell masks of digits that appear in some assignment where
        cells in the same house differ and the sum matches, or None if too big."""
        n = len(cells)
        order = sorted(range(n), key=lambda j: popcount(self.cand[cells[j]]))
        cells_o = [cells[j] for j in order]
        cand_o = [bits(self.cand[c]) for c in cells_o]
        prod = 1
        for cs in cand_o:
            prod *= len(cs)
        if prod > cap * 20:
            return None
        conflicts = [[k for k in range(j) if cells_o[k] in PEERSET[cells_o[j]]] for j in range(n)]
        mins = [min(cs) for cs in cand_o]
        maxs = [max(cs) for cs in cand_o]
        suf_min = [0] * (n + 1)
        suf_max = [0] * (n + 1)
        for j in range(n - 1, -1, -1):
            suf_min[j] = suf_min[j + 1] + mins[j]
            suf_max[j] = suf_max[j + 1] + maxs[j]
        seen = [0] * n
        chosen = [0] * n
        steps = [0]

        def rec(j, s):
            steps[0] += 1
            if steps[0] > cap:
                raise OverflowError
            if j == n:
                if s == total:
                    for k in range(n):
                        seen[k] |= 1 << chosen[k]
                return
            for d in cand_o[j]:
                rest = total - s - d
                if rest < suf_min[j + 1] or rest > suf_max[j + 1]:
                    continue
                if any(chosen[k] == d for k in conflicts[j]):
                    continue
                chosen[j] = d
                rec(j + 1, s + d)

        try:
            rec(0, 0)
        except OverflowError:
            return None
        out = [0] * n
        for j in range(n):
            out[order[j]] = seen[j]
        return out

    def _apply_sum(self, cells, total):
        res = self._enumerate(cells, total)
        if res is None:
            return False
        changed = False
        for c, m in zip(cells, res):
            if m == 0:
                raise Contradiction()
            if self.restrict(c, m):
                changed = True
        return changed

    # -- 45 rule constraints
    def _region_constraints(self, region, houses):
        region_set = set(region)
        inside_sum = 0
        innies = []
        outies = []
        touching_sum = 0
        for k, cg in enumerate(self.cages):
            cells = cg["cells"]
            inn = [c for c in cells if c in region_set]
            if not inn:
                continue
            touching_sum += cg["sum"]
            if len(inn) == len(cells):
                inside_sum += cg["sum"]
            else:
                innies.extend(inn)
                outies.extend(c for c in cells if c not in region_set)
        out = []
        if innies and len(innies) <= 6:
            out.append((tuple(sorted(innies)), 45 * houses - inside_sum))
        if outies and len(outies) <= 6:
            out.append((tuple(sorted(outies)), touching_sum - 45 * houses))
        return out

    def _build_house_constraints(self, tier):
        self.house_constraints = []
        for h in HOUSES:
            self.house_constraints.extend(self._region_constraints(h, 1))
        self.multi_constraints = []
        for houses, reg in MULTI_REGIONS:
            self.multi_constraints.extend(self._region_constraints(reg, houses))

    # -- tier 1
    def t1_pass(self):
        changed = False
        # naked singles -> peers
        for i in range(81):
            m = self.cand[i]
            if popcount(m) == 1:
                for p in PEERS[i]:
                    if self.cand[p] & m:
                        self.eliminate(p, m)
                        changed = True
        # hidden singles
        for h in HOUSES:
            for d in range(1, 10):
                b = 1 << d
                where = [c for c in h if self.cand[c] & b]
                if not where:
                    raise Contradiction()
                if len(where) == 1 and self.cand[where[0]] != b:
                    self.cand[where[0]] = b
                    changed = True
        # cage combinations
        for cg in self.cages:
            if self._apply_sum(cg["cells"], cg["sum"]):
                changed = True
        return changed

    # -- tier 2
    def t2_step(self):
        # locked candidates (pointing / claiming)
        for d in range(1, 10):
            b = 1 << d
            for hi, h in enumerate(HOUSES):
                where = [c for c in h if self.cand[c] & b]
                if len(where) < 2:
                    continue
                for hj in set.intersection(*(set(HOUSES_OF[c]) for c in where)):
                    if hj == hi:
                        continue
                    changed = False
                    for c in HOUSES[hj]:
                        if c not in where and self.cand[c] & b:
                            self.eliminate(c, b)
                            changed = True
                    if changed:
                        return True
        # cage-forced digits: a digit every combination needs, confined to one house
        for cg in self.cages:
            cells = cg["cells"]
            union = 0
            for c in cells:
                union |= self.cand[c]
            n, s = len(cells), cg["sum"]
            combos = [set(cb) for cb in combinations(bits(union), n) if sum(cb) == s]
            combos = [cb for cb in combos if self._combo_fits(cells, cb)]
            if not combos:
                raise Contradiction()
            for d in set.intersection(*combos):
                b = 1 << d
                where = [c for c in cells if self.cand[c] & b]
                common = set.intersection(*(set(HOUSES_OF[c]) for c in where))
                changed = False
                for hj in common:
                    for c in HOUSES[hj]:
                        if c not in cells and self.cand[c] & b:
                            self.eliminate(c, b)
                            changed = True
                if changed:
                    return True
        # naked pairs
        if self._naked_subsets(2):
            return True
        # single-house 45 rule
        for cells, total in self.house_constraints:
            if self._apply_sum(list(cells), total):
                return True
        return False

    def _combo_fits(self, cells, combo):
        # each cell must be able to take some digit of the combo and the combo
        # digits must each fit somewhere (cheap Hall check)
        cm = 0
        for d in combo:
            cm |= 1 << d
        for c in cells:
            if not self.cand[c] & cm:
                return False
        for d in combo:
            if not any(self.cand[c] >> d & 1 for c in cells):
                return False
        return True

    def _naked_subsets(self, size):
        for h in HOUSES:
            open_cells = [c for c in h if popcount(self.cand[c]) > 1]
            small = [c for c in open_cells if popcount(self.cand[c]) <= size]
            for group in combinations(small, size):
                m = 0
                for c in group:
                    m |= self.cand[c]
                if popcount(m) == size:
                    changed = False
                    for c in open_cells:
                        if c not in group and self.cand[c] & m:
                            self.eliminate(c, m)
                            changed = True
                    if changed:
                        return True
        return False

    # -- tier 3
    def t3_step(self):
        for cells, total in self.multi_constraints:
            if self._apply_sum(list(cells), total):
                return True
        if self._naked_subsets(3):
            return True
        # X-wing on rows and columns
        for lines, cross in ((ROWS, COLS), (COLS, ROWS)):
            for d in range(1, 10):
                b = 1 << d
                pos = []
                for li, line in enumerate(lines):
                    where = tuple(j for j, c in enumerate(line) if self.cand[c] & b)
                    pos.append(where)
                for a, bb in combinations(range(9), 2):
                    if len(pos[a]) == 2 and pos[a] == pos[bb]:
                        changed = False
                        for j in pos[a]:
                            for li, line in enumerate(lines):
                                if li in (a, bb):
                                    continue
                                c = line[j]
                                if self.cand[c] & b:
                                    self.eliminate(c, b)
                                    changed = True
                        if changed:
                            return True
        return False

    def solve(self, max_tier=3):
        try:
            while not self.solved():
                if self.t1_pass():
                    self.uses[1] += 1
                    continue
                if max_tier >= 2 and self.t2_step():
                    self.uses[2] += 1
                    continue
                if max_tier >= 3 and self.t3_step():
                    self.uses[3] += 1
                    continue
                return False
            # final consistency check
            g = self.grid()
            for h in HOUSES:
                if len({g[c] for c in h}) != 9:
                    return False
            for cg in self.cages:
                if sum(g[c] for c in cg["cells"]) != cg["sum"]:
                    return False
            return True
        except Contradiction:
            return False
