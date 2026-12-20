"""Aquarium puzzle core: tanks, a graded logic solver and a solution counter.

A tank's state is its water level L: every tank cell with row >= L is water.
L ranges from the tank's top row (full) to bottom row + 1 (empty).

Logic tiers (used to grade difficulty):
  1 easy   - line bounds: in each row/column, a tank's water count must fit between
             the clue minus what the other tanks can at most / at least give.
  2 medium - full line arithmetic: exact subset sums over the tanks in a row/column.
  3 hard   - short "what if": try one tank level, follow tier-2 logic; drop it if it breaks.
"""
import random

ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


class Board:
    def __init__(self, regions):
        self.R = len(regions)
        self.C = len(regions[0])
        self.regions = regions
        ids = sorted({v for row in regions for v in row})
        self.idx = {t: i for i, t in enumerate(ids)}
        self.n = len(ids)
        self.cells = [[] for _ in range(self.n)]
        for r in range(self.R):
            for c in range(self.C):
                self.cells[self.idx[regions[r][c]]].append((r, c))
        self.top = [min(r for r, _ in cs) for cs in self.cells]
        self.bot = [max(r for r, _ in cs) for cs in self.cells]
        # lines: list of (kind, index, [(tank, count_fn table)])
        # count table: dict level -> count in that line
        self.lines = []
        for r in range(self.R):
            parts = []
            for t in range(self.n):
                w = sum(1 for rr, _ in self.cells[t] if rr == r)
                if w:
                    parts.append((t, {L: (w if L <= r else 0) for L in self.levels(t)}))
            self.lines.append(("row", r, parts))
        for c in range(self.C):
            parts = []
            for t in range(self.n):
                rows = [rr for rr, cc in self.cells[t] if cc == c]
                if rows:
                    parts.append((t, {L: sum(1 for rr in rows if rr >= L) for L in self.levels(t)}))
            self.lines.append(("col", c, parts))
        self.tank_lines = [[] for _ in range(self.n)]
        for li, (_, _, parts) in enumerate(self.lines):
            for t, _ in parts:
                self.tank_lines[t].append(li)

    def levels(self, t):
        return range(self.top[t], self.bot[t] + 2)

    def water(self, levels):
        g = [[0] * self.C for _ in range(self.R)]
        for t in range(self.n):
            for r, c in self.cells[t]:
                if r >= levels[t]:
                    g[r][c] = 1
        return g

    def clues(self, levels):
        g = self.water(levels)
        return [sum(row) for row in g], [sum(g[r][c] for r in range(self.R)) for c in range(self.C)]

    def targets(self, rows, cols):
        return list(rows) + list(cols)


class Contradiction(Exception):
    pass


def _line_simple(b, li, k, opts):
    """Tier 0: a line that is already full (every other tank takes its least) or that needs
    every possible square (every tank takes its most)."""
    parts = b.lines[li][2]
    mins = [min(tab[L] for L in opts[t]) for t, tab in parts]
    maxs = [max(tab[L] for L in opts[t]) for t, tab in parts]
    smin, smax = sum(mins), sum(maxs)
    if k < smin or k > smax:
        raise Contradiction
    changed = set()
    if k == smin or k == smax:
        for i, (t, tab) in enumerate(parts):
            want = mins[i] if k == smin else maxs[i]
            keep = {L for L in opts[t] if tab[L] == want}
            if keep != opts[t]:
                opts[t] = keep
                changed.add(t)
    return changed


def _line_bounds(b, li, k, opts):
    """Tier 1: interval reasoning. Returns set of tanks changed."""
    parts = b.lines[li][2]
    mins, maxs = [], []
    for t, tab in parts:
        vals = [tab[L] for L in opts[t]]
        mins.append(min(vals))
        maxs.append(max(vals))
    smin, smax = sum(mins), sum(maxs)
    if k < smin or k > smax:
        raise Contradiction
    changed = set()
    for i, (t, tab) in enumerate(parts):
        lo = k - (smax - maxs[i])
        hi = k - (smin - mins[i])
        keep = {L for L in opts[t] if lo <= tab[L] <= hi}
        if not keep:
            raise Contradiction
        if keep != opts[t]:
            opts[t] = keep
            changed.add(t)
    return changed


def _line_dp(b, li, k, opts):
    """Tier 2: exact subset sums."""
    parts = b.lines[li][2]
    cnts = [{tab[L] for L in opts[t]} for t, tab in parts]
    m = len(parts)
    fw = [None] * (m + 1)
    fw[0] = {0}
    for i in range(m):
        fw[i + 1] = {a + x for a in fw[i] for x in cnts[i] if a + x <= k}
    if k not in fw[m]:
        raise Contradiction
    bw = [None] * (m + 1)
    bw[m] = {0}
    for i in range(m - 1, -1, -1):
        bw[i] = {a + x for a in bw[i + 1] for x in cnts[i] if a + x <= k}
    changed = set()
    for i, (t, tab) in enumerate(parts):
        okc = {x for x in cnts[i] if any((k - x - a) in bw[i + 1] for a in fw[i])}
        keep = {L for L in opts[t] if tab[L] in okc}
        if not keep:
            raise Contradiction
        if keep != opts[t]:
            opts[t] = keep
            changed.add(t)
    return changed


def propagate(b, targets, opts, tier, queue=None):
    fn = _line_simple if tier <= 0 else _line_bounds if tier == 1 else _line_dp
    pending = set(range(len(b.lines))) if queue is None else set(queue)
    while pending:
        li = pending.pop()
        for t in fn(b, li, targets[li], opts):
            pending.update(b.tank_lines[t])


def solve(b, targets, max_tier=3, stats=None):
    """Returns (solved, hardest_tier_needed, opts). Logic only, no guessing.
    Always uses the simplest tier that makes progress."""
    opts = [set(b.levels(t)) for t in range(b.n)]
    used = 0
    if stats is None:
        stats = {}
    try:
        while True:
            propagate(b, targets, opts, 0)
            if all(len(o) == 1 for o in opts):
                return True, used, opts
            progressed = False
            for tier in (1, 2):
                if tier > max_tier:
                    break
                before = [set(o) for o in opts]
                propagate(b, targets, opts, tier)
                if opts != before:
                    used = max(used, tier)
                    stats[tier] = stats.get(tier, 0) + 1
                    progressed = True
                    break
            if progressed:
                continue
            if max_tier < 3:
                return False, used, opts
            for t in sorted(range(b.n), key=lambda t: len(opts[t])):
                if len(opts[t]) < 2:
                    continue
                for L in sorted(opts[t]):
                    trial = [set(o) for o in opts]
                    trial[t] = {L}
                    try:
                        propagate(b, targets, trial, 2, b.tank_lines[t])
                    except Contradiction:
                        opts[t].discard(L)
                        progressed = True
                if progressed:
                    break
            if not progressed:
                return False, used, opts
            used = 3
            stats[3] = stats.get(3, 0) + 1
    except Contradiction:
        return False, used, None


def count_solutions(b, targets, cap=2):
    """Plain backtracking over tank levels with tier-1 pruning."""
    found = [0]

    def rec(opts):
        try:
            propagate(b, targets, opts, 1)
        except Contradiction:
            return
        free = [t for t in range(b.n) if len(opts[t]) > 1]
        if not free:
            found[0] += 1
            return
        t = min(free, key=lambda t: len(opts[t]))
        for L in sorted(opts[t]):
            o2 = [set(o) for o in opts]
            o2[t] = {L}
            rec(o2)
            if found[0] >= cap:
                return

    rec([set(b.levels(t)) for t in range(b.n)])
    return found[0]


def random_regions(R, C, rng, avg):
    """Merge single cells into irregular tanks of roughly `avg` cells."""
    parent = list(range(R * C))
    size = [1] * (R * C)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    target = max(2, round(R * C / avg))
    count = R * C
    maxsize = int(avg * 2.2)
    edges = []
    for r in range(R):
        for c in range(C):
            if c + 1 < C:
                edges.append((r * C + c, r * C + c + 1))
            if r + 1 < R:
                edges.append((r * C + c, (r + 1) * C + c))
    stall = 0
    while count > target and stall < 5000:
        a, bb = rng.choice(edges)
        ra, rb = find(a), find(bb)
        if ra == rb or size[ra] + size[rb] > maxsize:
            stall += 1
            continue
        # prefer merging small pieces
        if size[ra] + size[rb] > avg and rng.random() < 0.5:
            stall += 1
            continue
        parent[rb] = ra
        size[ra] += size[rb]
        count -= 1
    # absorb singletons
    for x in range(R * C):
        if size[find(x)] == 1:
            r, c = divmod(x, C)
            nbs = [(r + dr) * C + c + dc for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0))
                   if 0 <= r + dr < R and 0 <= c + dc < C]
            nb = min(nbs, key=lambda y: size[find(y)])
            ra, rb = find(nb), find(x)
            parent[rb] = ra
            size[ra] += size[rb]
    roots = {}
    grid = []
    for r in range(R):
        row = []
        for c in range(C):
            rt = find(r * C + c)
            if rt not in roots:
                roots[rt] = ALPHA[len(roots)]
            row.append(roots[rt])
        grid.append(row)
    return grid


def random_levels(b, rng):
    out = []
    for t in range(b.n):
        h = b.bot[t] - b.top[t] + 1
        x = rng.random()
        if x < 0.14:
            out.append(b.bot[t] + 1)          # empty
        elif x < 0.30:
            out.append(b.top[t])              # full
        else:
            out.append(rng.randint(b.top[t], b.bot[t] + 1))
    return out
