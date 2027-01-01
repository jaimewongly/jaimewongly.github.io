"""Marble Machine: TEST machines for the hidden test page (marble-run/test.html), 2026-12-31.

Jaime found machines 3-5 too shallow ("close the gap here, close the gap there"). This tries three ideas:
  A  colour routing: every setting of every turnable part leads into a real part (no dead ends, every marble lands in
     SOME jar), so you trace where each colour goes instead of spotting the broken bit.
  B  shared pieces: a turnable part sits on the way of two or more colours, so the turn that gets pink home decides
     where blue goes too, and blue then needs a part further down (round-2 deductions).
  C  no obvious broken bit: B's rules, but every part sits in the same socket (fixed ones too), more turnable parts,
     and most of them already right at the start.

The board is a grid of parts; marbles move E, W or S only. Parts may take marbles from more than one side (the
candy funnel "join": left, right and/or top in, down out), so ways can merge. Every edge between two cells is agreed on
both sides, so nothing is decoration: every way in is fed, and every way out (and every turn of a gap) goes somewhere.

    python marble-run/tools/test_machines.py B3       search one machine (set B, number 3) into tools/test_cache/
    python marble-run/tools/test_machines.py write    write js/test-levels.js from the cache
The audit ("human-style"): a reasoning solver keeps, for each gap, the turns still possible. A turn is ruled out when,
with it, some colour can no longer reach its jar whatever the other undecided parts do (tracing the routes: no
guessing). Round 1 = what you can see from one colour alone. Later rounds need what earlier turns decided (the shared
pieces). A machine must be solved by this alone, with exactly one answer. "Read off the neighbours" = a turn that
leads straight into a dead end or off the board: by construction there are none.
"""
import json, os, random, sys
from itertools import product

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "js", "test-levels.js")
STEP = {"E": (0, 1), "W": (0, -1), "S": (1, 0)}
OPP = {"E": "W", "W": "E", "N": "S", "S": "N"}
PALETTE = ["pink", "blue", "plum", "green"]   # no sun: a sun drum reads as plain brass

# catalogue: (kind, ins, outs, gap)
CAT = [("stick", "N", "S", 0), ("lolly", "W", "S", 0), ("lolly", "E", "S", 0), ("elbow", "N", "E", 0), ("elbow", "N", "W", 0),
       ("cane", "W", "E", 0), ("cane", "E", "W", 0),
       ("join", "WE", "S", 0), ("join", "WN", "S", 0), ("join", "EN", "S", 0), ("join", "WEN", "S", 0),
       ("gum", "N", "WS", 1), ("gum", "N", "SE", 1), ("gum", "N", "WE", 1), ("gum", "N", "WSE", 1),
       ("trough", "W", "ES", 1), ("trough", "E", "WS", 1),
       ("sorter", "N", "SE", 0), ("sorter", "N", "SW", 0)]
W8 = {"stick": 3, "lolly": 3, "elbow": 3, "cane": 3, "join": 4, "gum": 4, "trough": 4, "sorter": 4}


def sides(t):
    """edge signature of a catalogue entry: side -> 'in' / 'out' / None"""
    kind, ins, outs, _ = t
    s = {d: None for d in "NSEW"}
    for d in ins: s[d] = "in"
    for d in outs: s[d] = "out"
    return s


def gen(n, rng, want):
    """row-major random fill with agreeing edges. want: dict of soft targets"""
    hc = rng.randrange(n)
    grid = {}

    def ok(r, c, sg):
        if c == 0 and sg["W"]: return False
        if c == n - 1 and sg["E"]: return False
        if r == 0 and sg["N"]: return False
        if c > 0:
            w = grid[(r, c - 1)]
            we = w[1]["E"] if w else None
            need = {"out": "in", "in": "out", None: None}[we]
            if sg["W"] != need: return False
        elif sg["W"]: return False
        if r > 0:
            u = grid[(r - 1, c)]
            ue = u[1]["S"] if u else None
            if (ue == "out") != (sg["N"] == "in"): return False
        return True

    order = [(r, c) for r in range(n) for c in range(n)]

    def rec(k):
        if k == len(order): return True
        r, c = order[k]
        opts = []
        if (r, c) == (0, hc):
            for o in ("E", "W"):
                sg = {d: None for d in "NSEW"}; sg[o] = "out"
                opts.append(((("hop", "", o, 0)), sg))
        else:
            for t in CAT:
                sg = sides(t)
                opts.append((t, sg))
            opts += [(None, {d: None for d in "NSEW"})] * want.get("empty", 2)
        w = [W8.get(o[0][0], 1) if o[0] else 1 for o in opts]
        picks = []
        pool = list(zip(opts, w))
        while pool:
            tot = sum(x[1] for x in pool); x = rng.random() * tot
            for j, (o, ww) in enumerate(pool):
                x -= ww
                if x <= 0: picks.append(o); pool.pop(j); break
            else: picks.append(pool.pop()[0])
        for t, sg in picks:
            if not ok(r, c, sg): continue
            # if this closes the row, the E edge of the last cell must be none (checked in ok via c==n-1)
            grid[(r, c)] = (t, sg) if t else None
            if rec(k + 1): return True
            del grid[(r, c)]
        return False

    if not rec(0): return None
    return hc, grid


def build(n, hc, grid, rng, ncols):
    cells = []
    hop = grid[(0, hc)]
    cells.append({"r": 0, "c": hc, "kind": "hop", "ins": "", "out": hop[0][2]})
    for (r, c), v in sorted(grid.items()):
        if v is None or (r, c) == (0, hc): continue
        kind, ins, outs, gap = v[0]
        cell = {"r": r, "c": c, "kind": kind, "ins": ins}
        if kind == "sorter":
            cell["side"] = outs.replace("S", ""); cell["out"] = "S"
        elif gap:
            cell["gap"] = True; cell["choices"] = list(outs)
        else:
            cell["out"] = outs
        cells.append(cell)
    jarcols = sorted({c["c"] for c in cells if c["r"] == n - 1 and ("S" in c.get("choices", []) or c.get("out") == "S" or c["kind"] == "sorter")})
    if len(jarcols) != ncols: return None
    return {"n": n, "jars": {str(c): None for c in jarcols}, "cells": cells}


def colourings(m, rng):
    """every way to colour the jars and sorters (jar colours a fixed random pick, in every order)"""
    from itertools import permutations
    k = len(m["jars"]); cols = rng.sample(PALETTE, k)
    srt = [i for i, c in enumerate(m["cells"]) if c["kind"] == "sorter"]
    outs = []
    for perm in permutations(cols):
        for sc in product(cols, repeat=len(srt)):
            outs.append((perm, sc))
    rng.shuffle(outs)
    for perm, sc in outs:
        mm = {"n": m["n"], "jars": {j: p for j, p in zip(m["jars"], perm)}, "cells": [dict(c) for c in m["cells"]]}
        for i, col in zip(srt, sc): mm["cells"][i]["colour"] = col
        yield mm


def route(m, st, colour):
    """deterministic path for a colour: (jar col or None, [cell indices])"""
    at = {(c["r"], c["c"]): i for i, c in enumerate(m["cells"])}
    i, seen = 0, []
    while True:
        seen.append(i)
        cell = m["cells"][i]
        if cell["kind"] == "sorter": out = cell["side"] if colour == cell["colour"] else "S"
        elif cell.get("gap"): out = st[i]
        else: out = cell["out"]
        dr, dc = STEP[out]; r, c = cell["r"] + dr, cell["c"] + dc
        if out == "S" and r == m["n"]: return (c if str(c) in m["jars"] else None), seen
        j = at.get((r, c))
        if j is None or OPP[out] not in m["cells"][j]["ins"] or j in seen: return None, seen
        i = j


def colours(m): return sorted(set(m["jars"].values()))
def gaps(m): return [i for i, c in enumerate(m["cells"]) if c.get("gap")]


def works(m, st):
    for k in colours(m):
        j, _ = route(m, st, k)
        if j is None or m["jars"][str(j)] != k: return False
    return True


def solutions(m, stop=99):
    g = gaps(m); sols = []
    for combo in product(*[m["cells"][i]["choices"] for i in g]):
        st = [None] * len(m["cells"])
        for i, v in zip(g, combo): st[i] = v
        if works(m, st):
            sols.append(st)
            if len(sols) >= stop: break
    return sols


def can_reach(m, dom, colour):
    """can this colour reach its jar with some turn of each undecided gap? (tracing, sets of turns)"""
    at = {(c["r"], c["c"]): i for i, c in enumerate(m["cells"])}
    want = [int(c) for c, k in m["jars"].items() if k == colour][0]
    stack, seen = [0], set()
    while stack:
        i = stack.pop()
        if i in seen: continue
        seen.add(i)
        cell = m["cells"][i]
        if cell["kind"] == "sorter": outs = [cell["side"] if colour == cell["colour"] else "S"]
        elif cell.get("gap"): outs = dom[i]
        else: outs = [cell["out"]]
        for out in outs:
            dr, dc = STEP[out]; r, c = cell["r"] + dr, cell["c"] + dc
            if out == "S" and r == m["n"]:
                if c == want: return True
                continue
            j = at.get((r, c))
            if j is not None and OPP[out] in m["cells"][j]["ins"]: stack.append(j)
    return False


def reason(m):
    """the human-style solver: rounds of 'this turn can't get colour X home'. Returns (solved, rounds, fixed_at)"""
    g = gaps(m)
    dom = {i: list(m["cells"][i]["choices"]) for i in g}
    fixed_at, rnd = {}, 0
    while True:
        rnd += 1
        snap = {i: list(v) for i, v in dom.items()}   # a round uses what was known at its start
        changed = False
        for i in g:
            if len(snap[i]) == 1: continue
            keep = []
            for v in snap[i]:
                d2 = dict(snap); d2[i] = [v]
                if all(can_reach(m, d2, k) for k in colours(m)): keep.append(v)
            if len(keep) < len(dom[i]):
                dom[i] = keep; changed = True
                if len(keep) == 1: fixed_at[i] = rnd
        if not changed: break
    solved = all(len(v) == 1 for v in dom.values())
    return solved, (max(fixed_at.values()) if fixed_at else 0), fixed_at, dom


def audit(m):
    solved, rounds, fixed_at, _ = reason(m)
    if not solved: return None
    sols = solutions(m, 2)
    if len(sols) != 1: return None
    sol = sols[0]
    solved, rounds, fixed_at, _ = reason(m)
    if not solved: return None
    g = gaps(m)
    # which colours pass each gap in the answer
    use = {i: [] for i in range(len(m["cells"]))}
    for k in colours(m):
        _, path = route(m, sol, k)
        for i in path: use[i].append(k)
    shared = [i for i in g if len(use[i]) >= 2]
    unused = [i for i, c in enumerate(m["cells"]) if not use[i]]
    sorters_idle = [i for i, c in enumerate(m["cells"]) if c["kind"] == "sorter" and c["colour"] not in use[i]]
    late = [i for i in g if fixed_at.get(i, 0) >= 2]
    return {"sol": sol, "gaps": len(g), "rounds": rounds, "shared": len(shared), "late": len(late),
            "unused": len(unused), "idle_sorters": len(sorters_idle), "cells": len(m["cells"]), "use": use,
            "fixed_at": fixed_at, "empty": m["n"] ** 2 - len(m["cells"])}


def pick_start(m, a, rng, right_frac):
    g = gaps(m); sol = a["sol"]
    for _ in range(200):
        st = [c.get("out") for c in m["cells"]]
        nright = round(len(g) * right_frac)
        keep = set(rng.sample(g, nright))
        for i in g:
            ch = m["cells"][i]["choices"]
            st[i] = sol[i] if i in keep else rng.choice([o for o in ch if o != sol[i]])
        if not works(m, st): return st
    return None


def fits(m, a, spec):
    if a["idle_sorters"] or a["rounds"] < spec["rmin"] or a["rounds"] > spec["rmax"]: return False
    if a["shared"] < spec["shared"] or a["late"] < spec.get("late", 0): return False
    if a["unused"] > spec.get("maxunused", 99): return False
    return True


def search(spec, rng, tries=60000):
    for _ in range(tries):
        r = gen(spec["n"], rng, spec)
        if not r: continue
        m0 = build(spec["n"], r[0], r[1], rng, spec["cols"])
        if not m0: continue
        g = gaps(m0)
        if not (spec["gmin"] <= len(g) <= spec["gmax"]): continue
        if m0["n"] ** 2 - len(m0["cells"]) > spec.get("maxempty", 99): continue
        sorters = sum(c["kind"] == "sorter" for c in m0["cells"])
        if not (spec.get("sorters", 1) <= sorters <= spec.get("smax", 3)): continue
        for m in colourings(m0, rng):
            a = audit(m)
            if a and fits(m, a, spec): return m, a
    return None


SETS = [
    ("A", "Idea 1: Trace the colours", [
        dict(n=4, cols=2, gmin=3, gmax=3, rmin=1, rmax=1, shared=1, sorters=1, maxempty=3, empty=2, maxunused=4),
        dict(n=4, cols=2, gmin=4, gmax=4, rmin=1, rmax=2, shared=1, sorters=1, maxempty=2, empty=2, maxunused=4),
        dict(n=4, cols=3, gmin=4, gmax=5, rmin=1, rmax=2, shared=2, sorters=2, maxempty=2, empty=2, maxunused=4),
    ]),
    ("B", "Idea 2: Shared pieces", [
        dict(n=4, cols=2, gmin=4, gmax=4, rmin=2, rmax=2, shared=2, late=1, sorters=1, maxempty=2, empty=2, maxunused=4),
        dict(n=4, cols=3, gmin=4, gmax=5, rmin=2, rmax=3, shared=2, late=1, sorters=2, maxempty=2, empty=2, maxunused=4),
        dict(n=5, cols=3, gmin=5, gmax=6, rmin=2, rmax=3, shared=3, late=2, sorters=2, maxempty=4, empty=3, maxunused=6),
    ]),
    ("C", "Idea 3: No broken bit", [
        dict(n=4, cols=2, gmin=4, gmax=5, rmin=2, rmax=3, shared=2, late=1, sorters=1, maxempty=2, empty=2, maxunused=4, right=0.5),
        dict(n=5, cols=3, gmin=5, gmax=6, rmin=2, rmax=3, shared=3, late=1, sorters=2, maxempty=4, empty=3, maxunused=6, right=0.5),
        dict(n=5, cols=3, gmin=6, gmax=7, rmin=2, rmax=4, shared=3, late=2, sorters=2, maxempty=4, empty=3, maxunused=7, right=0.5),
    ]),
]


CACHE = os.path.join(HERE, "test_cache")


def one(key):
    sid, si = key[0], int(key[1]) - 1
    fi = "ABC".index(sid)
    spec = SETS[fi][2][si]
    rng = random.Random(1000 * fi + 17 * si + int(key[2:] or 0))
    got = search(spec, rng, tries=10 ** 7)
    m, a = got
    st = pick_start(m, a, rng, spec.get("right", 0.34))
    for i in gaps(m):
        m["cells"][i]["start"] = st[i]; m["cells"][i]["out"] = a["sol"][i]
    m["floor"] = fi + 1; m["set"] = sid; m["hidden"] = sid == "C"
    m["audit"] = {k: a[k] for k in ("gaps", "rounds", "shared", "late", "unused", "empty")}
    m["audit"]["to_fix"] = sum(st[i] != a["sol"][i] for i in gaps(m))
    os.makedirs(CACHE, exist_ok=True)
    if os.path.exists(os.path.join(CACHE, key[:2] + ".json")): return
    with open(os.path.join(CACHE, key[:2] + ".json"), "w") as f: json.dump(m, f)
    print(key, json.dumps(m["audit"]))


def write():
    floors, machines = [], []
    for fi, (sid, name, specs) in enumerate(SETS):
        floors.append({"id": fi + 1, "name": name, "need": 0})
        for si in range(len(specs)):
            with open(os.path.join(CACHE, f"{sid}{si + 1}.json")) as f: machines.append(json.load(f))
    js = ("/* Marble Machine TEST machines (hidden test page test.html only; written by tools/test_machines.py). */\n"
          "window.MR_TEST_MACHINES = " + json.dumps({"floors": floors, "machines": machines}) + ";\n")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f: f.write(js)


if __name__ == "__main__":
    if sys.argv[1] == "write": write()
    else: one(sys.argv[1])
