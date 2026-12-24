"""Build the puzzle bank for Circus Tents (Tents and Trees).

    python tools/build_puzzles.py [count_per_level]

Makes random tree/tent layouts, then keeps a layout only if
  1. a human-style logic solver can finish it with no guessing, using only the
     techniques allowed for its difficulty (and it needs that difficulty's hardest one), and
  2. a separate exhaustive search finds exactly one solution.
Writes js/puzzles.js.

Logic techniques (no guessing, no trial and error, every step is a sure deduction):
  Easy   - squares with no tree next to them are grass
         - everything around a tent is grass (tents never touch)
         - a full row/column gets grass; a row/column with exactly enough room gets tents
         - a tree with only one free square next to it gets its tent there
  Medium - pairing: a tent next to only one free tree belongs to it; a square next to
           only trees that already have their tent is grass
         - a tree's choices: a square touching every square the tree could use is grass
  Hard   - line logic: of all ways to finish a row/column, squares that agree in all
           of them (including grass forced in the neighbouring rows)
         - two-line logic: the same, for two neighbouring rows/columns together
         - two trees sharing the same two free squares get both of them as tents
"""
import random, sys, os, json, itertools
from multiprocessing import Pool

U, T, G, TREE = 0, 1, 2, 3


class Contradiction(Exception):
    pass


def neighbours(n):
    orth, king = [], []
    for i in range(n * n):
        r, c = divmod(i, n)
        orth.append([a * n + b for a, b in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)) if 0 <= a < n and 0 <= b < n])
        king.append([a * n + b for a in (r - 1, r, r + 1) for b in (c - 1, c, c + 1)
                     if (a, b) != (r, c) and 0 <= a < n and 0 <= b < n])
    return orth, king


def make_layout(n, want, rnd):
    tent = [0] * (n * n)
    tree = [0] * (n * n)
    orth, king = neighbours(n)
    placed, tries = 0, 0
    while placed < want and tries < 20000:
        tries += 1
        i = rnd.randrange(n * n)
        if tent[i] or tree[i] or any(tent[j] for j in king[i]):
            continue
        free = [j for j in orth[i] if not tent[j] and not tree[j]]
        if not free:
            continue
        tent[i] = 1
        tree[rnd.choice(free)] = 1
        placed += 1
    if placed < want:
        return None
    return tent, tree


def clues(n, tent):
    rows = [sum(tent[r * n:(r + 1) * n]) for r in range(n)]
    cols = [sum(tent[r * n + c] for r in range(n)) for c in range(n)]
    return rows, cols


def has_matching(n, trees, tents, orth):
    """Perfect matching between trees and tents (each tent next to its own tree)."""
    if len(trees) != len(tents):
        return False
    tentset = set(tents)
    match = {}  # tent -> tree

    def aug(t, seen):
        for x in orth[t]:
            if x in tentset and x not in seen:
                seen.add(x)
                if x not in match or aug(match[x], seen):
                    match[x] = t
                    return True
        return False

    return all(aug(t, set()) for t in trees)


class Solver:
    def __init__(self, n, tree, rows, cols):
        self.n = n
        self.orth, self.king = neighbours(n)
        self.rows, self.cols = rows, cols
        self.v = [TREE if tree[i] else U for i in range(n * n)]
        self.trees = [i for i in range(n * n) if tree[i]]
        self.lines = []  # (cells, clue, kind, index)
        for r in range(n):
            self.lines.append(([r * n + c for c in range(n)], rows[r], "r", r))
        for c in range(n):
            self.lines.append(([r * n + c for r in range(n)], cols[c], "c", c))

    def put(self, i, val, out):
        out.append((i, val))

    def apply(self, ded):
        changed = False
        for i, val in ded:
            if self.v[i] == U:
                self.v[i] = val
                changed = True
            elif self.v[i] != val:
                raise Contradiction()
        return changed

    # ---------- easy ----------
    def t_no_tree(self):
        return [(i, G) for i in range(self.n * self.n)
                if self.v[i] == U and not any(self.v[j] == TREE for j in self.orth[i])]

    def t_around_tents(self):
        return [(j, G) for i, x in enumerate(self.v) if x == T for j in self.king[i] if self.v[j] == U]

    def t_line_counts(self):
        out = []
        for cells, clue, _, _ in self.lines:
            t = sum(1 for i in cells if self.v[i] == T)
            u = [i for i in cells if self.v[i] == U]
            if not u:
                continue
            if t > clue or t + len(u) < clue:
                raise Contradiction()
            if t == clue:
                out += [(i, G) for i in u]
            elif t + len(u) == clue:
                out += [(i, T) for i in u]
        return out

    def t_lonely_tree(self):
        out = []
        for t in self.trees:
            if any(self.v[j] == T for j in self.orth[t]):
                continue
            u = [j for j in self.orth[t] if self.v[j] == U]
            if not u:
                raise Contradiction()
            if len(u) == 1:
                out.append((u[0], T))
        return out

    # ---------- medium ----------
    def locks(self):
        """Pairs we can be sure of: tent -> tree and tree -> tent."""
        tent_of, tree_of = {}, {}
        changed = True
        while changed:
            changed = False
            for x in range(self.n * self.n):
                if self.v[x] != T or x in tree_of:
                    continue
                free = [t for t in self.orth[x] if self.v[t] == TREE and t not in tent_of]
                if not free:
                    raise Contradiction()
                if len(free) == 1:
                    tree_of[x] = free[0]; tent_of[free[0]] = x; changed = True
            for t in self.trees:
                if t in tent_of:
                    continue
                cand = [x for x in self.orth[t] if self.v[x] == U or (self.v[x] == T and x not in tree_of)]
                if not cand:
                    raise Contradiction()
                if len(cand) == 1 and self.v[cand[0]] == T:
                    tree_of[cand[0]] = t; tent_of[t] = cand[0]; changed = True
        return tent_of, tree_of

    def t_pairing(self):
        tent_of, tree_of = self.locks()
        out = []
        for t in self.trees:
            if t in tent_of:
                continue
            cand = [x for x in self.orth[t] if self.v[x] == U or (self.v[x] == T and x not in tree_of)]
            if len(cand) == 1 and self.v[cand[0]] == U:
                out.append((cand[0], T))
        for x in range(self.n * self.n):
            if self.v[x] == U and all(t in tent_of for t in self.orth[x] if self.v[t] == TREE):
                out.append((x, G))
        return out

    def placements(self, cells, clue):
        """All ways to finish one line: lists of new tent positions (indices into cells)."""
        t = sum(1 for i in cells if self.v[i] == T)
        k = clue - t
        u = [p for p, i in enumerate(cells) if self.v[i] == U]
        res = []
        if k < 0 or k > len(u):
            return res
        for combo in itertools.combinations(u, k):
            if any(combo[a + 1] - combo[a] == 1 for a in range(len(combo) - 1)):
                continue
            res.append(combo)
        return res

    def side_cells(self, kind, idx, p):
        """Cells in the two neighbouring lines that a tent at position p of this line would make grass."""
        n, out = self.n, []
        for d in (-1, 1):
            j = idx + d
            if 0 <= j < n:
                for q in (p - 1, p, p + 1):
                    if 0 <= q < n:
                        out.append(j * n + q if kind == "r" else q * n + j)
        return out

    def t_line_logic(self):
        out = []
        for cells, clue, kind, idx in self.lines:
            if not any(self.v[i] == U for i in cells):
                continue
            pl = self.placements(cells, clue)
            if not pl:
                raise Contradiction()
            always = set(pl[0])
            ever = set()
            forced = None
            for combo in pl:
                always &= set(combo)
                ever |= set(combo)
                f = set()
                for p in combo:
                    f.update(x for x in self.side_cells(kind, idx, p) if self.v[x] == U)
                forced = f if forced is None else forced & f
            for p, i in enumerate(cells):
                if self.v[i] == U:
                    if p in always:
                        out.append((i, T))
                    elif p not in ever:
                        out.append((i, G))
            out += [(x, G) for x in (forced or ())]
            if out:
                return out
        return out

    def t_tree_choices(self):
        out = []
        for t in self.trees:
            if any(self.v[j] == T for j in self.orth[t]):
                continue
            cand = [j for j in self.orth[t] if self.v[j] == U]
            if len(cand) < 2:
                continue
            common = set(self.king[cand[0]])
            for c in cand[1:]:
                common &= set(self.king[c])
            out += [(x, G) for x in common if self.v[x] == U and x not in cand]
        return out

    # ---------- hard ----------
    def t_two_lines(self):
        n, out = self.n, []
        for kind in ("r", "c"):
            L = [l for l in self.lines if l[2] == kind]
            for a in range(n - 1):
                c1, k1, _, i1 = L[a]
                c2, k2, _, i2 = L[a + 1]
                if not any(self.v[i] == U for i in c1 + c2):
                    continue
                p1, p2 = self.placements(c1, k1), self.placements(c2, k2)
                if not p1 or not p2:
                    raise Contradiction()
                if len(p1) * len(p2) > 40000:
                    continue
                al1 = al2 = None
                ev1, ev2 = set(), set()
                forced = None
                seen = False
                for x in p1:
                    xs = set(x)
                    near = set()
                    for p in x:
                        near.update((p - 1, p, p + 1))
                    for y in p2:
                        if near.intersection(y):
                            continue
                        seen = True
                        ys = set(y)
                        al1 = xs if al1 is None else al1 & xs
                        al2 = ys if al2 is None else al2 & ys
                        ev1 |= xs; ev2 |= ys
                        f = set()
                        if a - 1 >= 0:
                            for p in x:
                                for q in (p - 1, p, p + 1):
                                    if 0 <= q < n:
                                        cell = (i1 - 1) * n + q if kind == "r" else q * n + (i1 - 1)
                                        if self.v[cell] == U:
                                            f.add(cell)
                        if a + 2 < n:
                            for p in y:
                                for q in (p - 1, p, p + 1):
                                    if 0 <= q < n:
                                        cell = (i2 + 1) * n + q if kind == "r" else q * n + (i2 + 1)
                                        if self.v[cell] == U:
                                            f.add(cell)
                        forced = f if forced is None else forced & f
                if not seen:
                    raise Contradiction()
                for cells, al, ev in ((c1, al1, ev1), (c2, al2, ev2)):
                    for p, i in enumerate(cells):
                        if self.v[i] == U:
                            if p in al:
                                out.append((i, T))
                            elif p not in ev:
                                out.append((i, G))
                out += [(x, G) for x in (forced or ())]
                if out:
                    return out
        return out

    def t_tree_pairs(self):
        tent_of, tree_of = self.locks()
        free = {}
        for t in self.trees:
            if t in tent_of:
                continue
            free[t] = frozenset(x for x in self.orth[t] if self.v[x] == U or (self.v[x] == T and x not in tree_of))
        out = []
        ts = list(free)
        for a in range(len(ts)):
            for b in range(a + 1, len(ts)):
                un = free[ts[a]] | free[ts[b]]
                if len(un) == 2:
                    out += [(x, T) for x in un if self.v[x] == U]
                    # nobody else may use these two squares
                    for t in ts:
                        if t not in (ts[a], ts[b]):
                            rest = free[t] - un
                            if len(rest) == 1 and self.v[next(iter(rest))] == U:
                                out.append((next(iter(rest)), T))
        return out

    LEVELS = [
        (1, "t_around_tents"), (1, "t_line_counts"), (1, "t_lonely_tree"),
        (2, "t_pairing"), (2, "t_tree_choices"),
        (3, "t_tree_pairs"), (3, "t_line_logic"), (3, "t_two_lines"),
    ]

    def solve(self, level):
        steps = {1: 0, 2: 0, 3: 0}
        self.apply(self.t_no_tree())
        try:
            while U in self.v:
                for lv, name in self.LEVELS:
                    if lv > level:
                        continue
                    ded = getattr(self, name)()
                    if ded and self.apply(ded):
                        steps[lv] += 1
                        break
                else:
                    return False, steps
        except Contradiction:
            return False, steps
        return True, steps


def count_solutions(n, tree, rows, cols, limit=2):
    """Plain exhaustive search, independent of the logic solver."""
    orth, king = neighbours(n)
    cand = [not tree[i] and any(tree[j] for j in orth[i]) for i in range(n * n)]
    trees = [i for i in range(n * n) if tree[i]]
    tent = [0] * (n * n)
    rc = [0] * n
    cc = [0] * n
    # how many candidate cells remain in each column from row r down
    found = [0]

    def tree_ok_upto(r):
        # every tree in rows <= r-1 must already have a tent neighbour (rows <= r are decided)
        for t in trees:
            tr = t // n
            if tr <= r - 1 and not any(tent[j] for j in orth[t]):
                return False
        return True

    def go(i):
        if found[0] >= limit:
            return
        if i == n * n:
            if rc == rows and cc == cols and tree_ok_upto(n) and \
                    has_matching(n, trees, [k for k in range(n * n) if tent[k]], orth):
                found[0] += 1
            return
        r, c = divmod(i, n)
        if c == 0 and r > 0:
            if rc[r - 1] != rows[r - 1] or not tree_ok_upto(r - 1):
                return
            for cc_i in range(n):
                if cc[cc_i] > cols[cc_i]:
                    return
        # try tent
        if cand[i] and rc[r] < rows[r] and cc[c] < cols[c] and not any(tent[j] for j in king[i]):
            tent[i] = 1; rc[r] += 1; cc[c] += 1
            go(i + 1)
            tent[i] = 0; rc[r] -= 1; cc[c] -= 1
        # try no tent: row must still be able to reach its count
        left = sum(1 for k in range(c + 1, n) if cand[r * n + k])
        if rc[r] + left >= rows[r] and cols[c] - cc[c] <= sum(1 for k in range(r + 1, n) if cand[k * n + c]):
            go(i + 1)

    go(0)
    return found[0]


DENSITY = {6: 7, 8: 12, 10: 19, 12: 27}


def attempt(args):
    n, seed = args
    rnd = random.Random(seed)
    lay = make_layout(n, DENSITY[n], rnd)
    if not lay:
        return None
    tent, tree = lay
    rows, cols = clues(n, tent)
    grade = None
    for lv in (1, 2, 3):
        ok, steps = Solver(n, tree, rows, cols).solve(lv)
        if ok:
            grade = lv
            break
    if grade is None:
        return None
    need = 1 if n <= 8 else 2
    if grade == 2 and steps[2] < need:
        grade = 1.5  # barely medium: skip
    if grade == 3 and steps[3] < need:
        grade = 2.5  # barely hard: skip
    if grade not in (1, 2, 3):
        return None
    if count_solutions(n, tree, rows, cols) != 1:
        return ("bad", n, seed)
    s = "".join("T" if tree[i] else "A" if tent[i] else "." for i in range(n * n))
    return (n, grade, s, steps)


def main():
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    names = {1: "easy", 2: "medium", 3: "hard"}
    bank = {f"{n}-{names[g]}": [] for n in DENSITY for g in names}
    seed = 1000
    bad = 0
    with Pool() as pool:
        while any(len(v) < count for v in bank.values()):
            jobs = []
            for n in DENSITY:
                if any(len(bank[f"{n}-{names[g]}"]) < count for g in names):
                    jobs += [(n, seed + k) for k in range(200)]
            seed += 200
            for res in pool.imap_unordered(attempt, jobs, chunksize=4):
                if not res:
                    continue
                if res[0] == "bad":
                    bad += 1
                    continue
                n, g, s, steps = res
                key = f"{n}-{names[g]}"
                if len(bank[key]) < count and s not in bank[key]:
                    bank[key].append(s)
            print(seed, {k: len(v) for k, v in bank.items()}, "logic-solved but not unique:", bad, flush=True)
    out = os.path.join(os.path.dirname(__file__), "..", "js", "puzzles.js")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("// Generated by tools/build_puzzles.py. Each puzzle, row by row: 'T' tree, 'A' tent (the answer), '.' grass.\n")
        fh.write("// Every one is solvable by logic alone at its difficulty (not by the easier solver) and has exactly one answer.\n")
        fh.write("window.PUZZLES = " + json.dumps(bank, indent=0) + ";\n")
    print("wrote", out, "| logic-solved but not unique (must be 0):", bad)


if __name__ == "__main__":
    main()
