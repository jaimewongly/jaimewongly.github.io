"""Makes puzzles/<id>.json skeletons (grid + empty clues) with no answer repeated across puzzles."""
import sys, json
sys.path.insert(0, 'tools')
import fill, check
EXTRA = "favourite,favorite,colourful,flavour,flavor,neighbour,annex,yoghurt,dungeon,center,theatre,centre,catalogue,jewelry,mold,mould,gray,grey,tire,kerb,lorry,petrol,jail,tumor,humor,honor,emergency,nocturnal,ion,pumpernickel,sweetpea,teddybear,gumdrops,brownies,isolate,isolated,hostage,lament".split(",")
specs = [s.split(":") for s in sys.argv[1:]]  # id:template:seed
used = set()
import glob, os
for f in glob.glob('puzzles/*.json'):
    d = json.load(open(f, encoding='utf-8'))
    if d['id'] not in [x[0] for x in specs]:
        used |= {v['answer'] for v in d['clues'].values()}
for pid, t, sd in specs:
    g = fill.TEMPLATES[t]
    ok, cells, order = fill.fill(g, int(sd), [w.lower() for w in used] + EXTRA)
    assert ok, pid
    grid = ["".join("#" if ch == "#" else cells[(r, c)] for c, ch in enumerate(row)) for r, row in enumerate(g)]
    ents, num = check.grid_entries(grid)
    clues = {f"{n}{d}": {"answer": "".join(grid[r][c] for r, c in cs), "clue": "", "def": "", "type": "", "wp": ""} for n, d, cs in ents}
    used |= {v["answer"] for v in clues.values()}
    json.dump({"id": pid, "title": "", "level": "", "grid": grid, "clues": clues}, open(f"puzzles/{pid}.json", "w"), indent=1)
    print(pid, t, sd); print("\n".join(" ".join(r) for r in grid)); print(" ".join(f"{k}:{v['answer']}" for k, v in clues.items()))
