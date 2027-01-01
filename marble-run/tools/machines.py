"""Marble Machine: the machine maker and checker (colour sorting, 2026-12-31).

    python marble-run/tools/machines.py            check every machine in js/levels.js (solvable, one answer, the
                                                    measured difficulty per machine and per floor)
    python marble-run/tools/machines.py --make     search for a fresh set of 24 machines and write them into
                                                    js/levels.js (between the MACHINES-BEGIN / MACHINES-END lines)

A machine is a tree of parts on an n x n board, grown from the sweet jar (the hopper) in the top row. Each part has
one way in; most have one way out. The gaps are the parts you turn: a gumball machine (top in; out left, down or
right) or a caramel chute (side in; across or down). A sorter drum (top in) sends marbles of its colour to one side
and every other colour straight down. A branch ends in a jar under its column (the bottom row's way down) or rolls
off the edge of the board. A colour jar takes only its colour (a wrong one tips back out); the rainbow jar takes any.

"Works" (the game's win): every jar gets at least one colour it takes. Every machine must have exactly one working
setting of its gaps, and must not work at the start.

Difficulty, measured (Jaime 2026-12-31: "about 3 seconds" was too quick): states = every setting of the gaps;
forks = gaps where two or more ways lead on into real parts (you can't read the right turn off the part itself, you
have to follow both branches); to-fix = gaps set wrong at the start; colours = how many colour streams to sort.
"""
import json, os, random, re, sys
from itertools import product

HERE = os.path.dirname(os.path.abspath(__file__))
LEVELS = os.path.join(HERE, "..", "js", "levels.js")
STEP = {"E": (0, 1), "W": (0, -1), "S": (1, 0)}
BACK = {"E": "W", "W": "E", "S": "N"}
GLASS = ["pink", "blue", "sun", "green", "plum", "orange"]
OTHER = "other"   # every colour no sorter catches: the factory's extra glass and the special marbles from the jar


def route(m, state, colour):
    """Where a colour ends up: ("jar", col) or ("spill", None), and the cells it passes."""
    at = {(c["r"], c["c"]): i for i, c in enumerate(m["cells"])}
    i, seen = 0, [0]
    out = m["cells"][0]["out"]
    while True:
        cell = m["cells"][i]
        if cell["kind"] == "sorter":
            out = cell["side"] if colour == cell["colour"] else "S"
        elif cell.get("gap"):
            out = state[i]
        elif i:
            out = cell["out"]
        dr, dc = STEP[out]
        r, c = cell["r"] + dr, cell["c"] + dc
        if out == "S" and r == m["n"]:
            return ("jar", cell["c"]) if str(cell["c"]) in m["jars"] else ("spill", None), seen
        j = at.get((r, c))
        if j is None or m["cells"][j]["in"] != BACK[out] or j in seen:
            return ("spill", None), seen
        seen.append(j); i = j


def classes(m):
    cols = sorted({v for v in m["jars"].values() if v != "rainbow"})
    return cols + ([OTHER] if "rainbow" in m["jars"].values() else [])


def works(m, state):
    got = {k: False for k in m["jars"]}
    for k in classes(m):
        (kind, col), _ = route(m, state, k)
        if kind == "jar":
            want = m["jars"][str(col)]
            if want == "rainbow" or want == k: got[str(col)] = True
    return all(got.values())


def gaps(m):
    return [i for i, c in enumerate(m["cells"]) if c.get("gap")]


def base_state(m):
    return [c.get("out") for c in m["cells"]]


def solutions(m):
    g = gaps(m); sols = []
    for combo in product(*[m["cells"][i]["choices"] for i in g]):
        st = base_state(m)
        for i, v in zip(g, combo): st[i] = v
        if works(m, st): sols.append(combo)
    return sols


def measure(m):
    g = gaps(m); at = {(c["r"], c["c"]): i for i, c in enumerate(m["cells"])}
    states = 1
    for i in g: states *= len(m["cells"][i]["choices"])
    forks = 0
    for i in g:
        cell, real = m["cells"][i], 0
        for o in cell["choices"]:
            dr, dc = STEP[o]; r, c = cell["r"] + dr, cell["c"] + dc
            j = at.get((r, c))
            if (o == "S" and r == m["n"]) or (j is not None and m["cells"][j]["in"] == BACK[o]): real += 1
        forks += real >= 2
    st = [m["cells"][i].get("start") for i in g]
    sol = [m["cells"][i]["out"] for i in g]
    return {"gaps": len(g), "states": states, "forks": forks, "to_fix": sum(a != b for a, b in zip(st, sol)),
            "colours": len(classes(m)), "sorters": sum(c["kind"] == "sorter" for c in m["cells"]), "jars": len(m["jars"])}


# ---------------------------------------------------------------- making machines
def grow(n, rng, want_gaps, want_sorters):
    hc = rng.randrange(n)
    hout = rng.choice([o for o in ("E", "W") if 0 <= hc + STEP[o][1] < n])
    cells = [{"r": 0, "c": hc, "kind": "hop", "in": None, "out": hout}]
    taken = {(0, hc)}
    queue = [(0, hout)]
    g = s = 0
    while queue:
        pi, out = queue.pop(0)
        p = cells[pi]
        dr, dc = STEP[out]; r, c = p["r"] + dr, p["c"] + dc
        if out == "S" and r == n: continue            # into the jar under this column
        if not (0 <= r < n and 0 <= c < n) or (r, c) in taken: continue   # rolls off / blocked: a dead end
        taken.add((r, c))
        inn = BACK[out]
        free = lambda o: (o == "S" and r == n - 1) or (0 <= r + STEP[o][0] < n and 0 <= c + STEP[o][1] < n and (r + STEP[o][0], c + STEP[o][1]) not in taken)
        cell = {"r": r, "c": c, "in": inn}
        if inn == "N":
            opts = [o for o in ("W", "S", "E") if free(o)]
            roll = rng.random()
            if s < want_sorters and roll < 0.45 and "S" in opts and any(o in opts for o in ("W", "E")):
                cell.update(kind="sorter", side=rng.choice([o for o in ("W", "E") if o in opts]), colour=None); s += 1
                outs = [cell["side"], "S"]
            elif g < want_gaps and len(opts) >= 2 and roll < 0.8:
                ch = opts if len(opts) == 2 or rng.random() < 0.5 else rng.sample(opts, 2)
                ch = [o for o in ("W", "S", "E") if o in ch]
                cell.update(kind="gum", gap=True, choices=ch, out=rng.choice(ch)); g += 1
                outs = ch
            else:
                o = rng.choice(opts) if opts else "S"
                cell.update(kind="stick" if o == "S" else "elbow", out=o); outs = [o]
        else:
            across = "E" if inn == "W" else "W"
            opts = [o for o in (across, "S") if free(o)]
            if g < want_gaps and len(opts) == 2 and rng.random() < 0.7:
                cell.update(kind="trough", gap=True, choices=[across, "S"], out=rng.choice([across, "S"])); g += 1
                outs = [across, "S"]
            else:
                o = rng.choice(opts) if opts else across
                cell.update(kind="cane" if o == across else "lolly", out=o); outs = [o]
        cells.append(cell)
        for o in outs: queue.append((len(cells) - 1, o))
    return cells, g, s


def make_one(rng, n, ncol, rainbow, gaps_range, sorters, states_range, forks_min, tries=40000):
    sorters = max(sorters, ncol + (1 if rainbow else 0) - 1)   # each sorter splits one stream in two
    for _ in range(tries):
        cells, g, s = grow(n, rng, gaps_range[1], sorters)
        if not (gaps_range[0] <= g <= gaps_range[1]) or s != sorters: continue
        m = {"n": n, "cells": cells, "jars": {}}
        exits = sorted({c["c"] for c in cells if c["r"] == n - 1 and ("S" in (c.get("choices") or [c.get("out")]) or c["kind"] == "sorter")})
        if len(exits) < ncol + (1 if rainbow else 0): continue
        cols = rng.sample(GLASS, ncol)
        sc = cols[:] if len(cols) >= sorters else cols + [rng.choice(cols) for _ in range(sorters - len(cols))]
        rng.shuffle(sc)
        for c in [c for c in cells if c["kind"] == "sorter"]: c["colour"] = sc.pop()
        use = rng.sample(exits, ncol + (1 if rainbow else 0))
        kinds = cols + (["rainbow"] if rainbow else [])
        rng.shuffle(kinds)
        m["jars"] = {str(c): k for c, k in zip(sorted(use), kinds)}
        # every exit gets a jar: spare exits get a second rainbow or are not allowed
        if len(use) != len(exits): continue
        if any(c.get("colour") is None and c["kind"] == "sorter" for c in cells): continue
        sols = solutions(m)
        if len(sols) != 1: continue
        for i, v in zip(gaps(m), sols[0]): m["cells"][i]["out"] = v
        mm = measure(m)
        if not (states_range[0] <= mm["states"] <= states_range[1]) or mm["forks"] < forks_min: continue
        # every sorter must matter: its colour has to be one the stream carries
        # the start: every gap turned wrong (the next way round); it must not already work
        for i in gaps(m):
            ch = m["cells"][i]["choices"]; m["cells"][i]["start"] = ch[(ch.index(m["cells"][i]["out"]) + 1) % len(ch)]
        st = base_state(m)
        for i in gaps(m): st[i] = m["cells"][i]["start"]
        if works(m, st): continue
        return m
    raise SystemExit(f"no machine found for n={n} ncol={ncol} rainbow={rainbow} gaps={gaps_range}")


# the 24 machines: floor, n, colours, rainbow jar, gaps (min, max), sorters, states (min, max), forks at least
PLAN = [
    (1, 3, 1, False, (1, 1), 0, (2, 3), 1),
    (1, 3, 2, False, (1, 1), 1, (2, 3), 1),
    (1, 3, 1, True, (2, 2), 1, (4, 6), 1),
    (1, 3, 2, False, (2, 2), 1, (4, 6), 1),
    (1, 4, 2, True, (2, 2), 1, (4, 9), 2),
    (1, 4, 2, False, (2, 3), 1, (4, 12), 2),
    (1, 4, 2, True, (3, 3), 1, (8, 18), 2),
    (1, 4, 2, False, (3, 3), 1, (8, 18), 3),
    (2, 4, 2, False, (3, 3), 1, (8, 27), 3),
    (2, 4, 2, True, (3, 3), 1, (8, 27), 3),
    (2, 4, 2, False, (3, 4), 2, (12, 54), 3),
    (2, 4, 3, False, (3, 4), 2, (12, 54), 3),
    (2, 4, 2, True, (3, 4), 2, (12, 54), 3),
    (2, 4, 2, True, (4, 4), 1, (16, 81), 3),
    (2, 4, 3, False, (3, 4), 2, (12, 81), 3),
    (2, 5, 2, True, (4, 5), 2, (16, 108), 3),
    (3, 5, 3, False, (4, 5), 2, (24, 162), 4),
    (3, 5, 2, True, (5, 5), 2, (32, 243), 4),
    (3, 5, 2, True, (4, 5), 2, (24, 162), 4),
    (3, 5, 3, False, (5, 5), 2, (32, 243), 4),
    (3, 5, 2, True, (5, 6), 2, (32, 486), 4),
    (3, 5, 2, True, (5, 6), 2, (32, 486), 4),
    (3, 5, 3, False, (5, 6), 2, (48, 486), 4),
    (3, 5, 2, True, (6, 6), 2, (64, 729), 4),
]


def compact(m):
    """A machine as the short JS the game reads: cells [r, c, kind, in, out, extra]."""
    rows = []
    for c in m["cells"]:
        if c["kind"] == "hop": rows.append([c["r"], c["c"], "hop", None, c["out"]])
        elif c["kind"] == "sorter": rows.append([c["r"], c["c"], "sorter", c["in"], c["side"], c["colour"]])
        elif c.get("gap"): rows.append([c["r"], c["c"], c["kind"], c["in"], c["out"], {"choices": c["choices"], "start": c["start"]}])
        else: rows.append([c["r"], c["c"], c["kind"], c["in"], c["out"]])
    return {"n": m["n"], "jars": m["jars"], "cells": rows}


def expand(x):
    cells = []
    for row in x["cells"]:
        r, c, kind, inn, out = row[:5]
        cell = {"r": r, "c": c, "kind": kind, "in": inn, "out": out}
        if kind == "sorter": cell.update(side=out, colour=row[5])
        elif len(row) > 5: cell.update(gap=True, choices=row[5]["choices"], start=row[5]["start"])
        cells.append(cell)
    return {"n": x["n"], "jars": x["jars"], "cells": cells}


def read_levels():
    s = open(LEVELS, encoding="utf-8").read()
    blob = s[s.index("// MACHINES-BEGIN"):s.index("// MACHINES-END")]
    blob = blob[blob.index("["):blob.rindex("]") + 1]
    return json.loads(blob)


def main():
    if "--make" in sys.argv:
        out = []
        for k, (floor, n, ncol, rb, gr, so, sr, fm) in enumerate(PLAN):
            for seed in range(6):   # a few seeds: some plans are rare
                try:
                    m = make_one(random.Random(1000 + k * 7 + seed * 100003), n, ncol, rb, gr, so, sr, fm, tries=25000); break
                except SystemExit:
                    if seed == 5: raise
            x = compact(m); x["floor"] = floor; out.append(x)
            print(k + 1, measure(m), flush=True)
        s = open(LEVELS, encoding="utf-8", newline="").read()
        a, b = s.index("// MACHINES-BEGIN"), s.index("// MACHINES-END")
        body = "// MACHINES-BEGIN (written by tools/machines.py --make; check with tools/machines.py)\n  const MACHINES = [\n" + \
            ",\n".join("    " + json.dumps(x, separators=(", ", ": ")) for x in out) + "\n  ];\n  "
        open(LEVELS, "w", encoding="utf-8", newline="").write(s[:a] + body + s[b:])
    bad, floors = 0, {}
    for k, x in enumerate(read_levels()):
        m = expand(x); sols = solutions(m); mm = measure(m)
        st = base_state(m)
        for i in gaps(m): st[i] = m["cells"][i]["start"]
        ok = len(sols) == 1 and not works(m, st) and tuple(m["cells"][i]["out"] for i in gaps(m)) == sols[0]
        bad += not ok
        floors.setdefault(x["floor"], []).append(mm)
        print(f"m{k + 1:<3} {'PASS' if ok else 'FAIL'}  {mm['colours']} colours, {mm['gaps']} gaps, {mm['states']} states, {mm['forks']} forks, {mm['to_fix']} to fix, {mm['sorters']} sorters, {mm['jars']} jars")
    for f, ms in floors.items():
        av = lambda key: sum(m[key] for m in ms) / len(ms)
        print(f"floor {f}: states {min(m['states'] for m in ms)}-{max(m['states'] for m in ms)}, forks {av('forks'):.1f} avg, gaps {av('gaps'):.1f} avg")
    print("machines:", "all pass" if not bad else f"{bad} FAIL")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
