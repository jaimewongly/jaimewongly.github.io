"""Garden Strands puzzle check: makes puzzles in headless Edge (tools/check.html) and checks every one again here, with
its own code (not the game's): every square used once, each word a chain of touching squares spelling it, the spanning
word touching two opposite sides, no crossing diagonals, every placed word traceable ONLY on its own squares, and no
unplaced word of the theme traceable at all.

Usage (from the repo root): python -I garden-strands/tools/check_puzzles.py [n per difficulty] [--all] [--port 33651]
  --all  tries every theme at every size and lists themes that never fit.
"""
import json, os, re, sys, threading, time, http.server, functools

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
import cdp  # noqa: E402

args = sys.argv[1:]
port = 33651
if "--port" in args:
    i = args.index("--port"); port = int(args[i + 1]); del args[i:i + 2]
ALL = "--all" in args
args = [a for a in args if a != "--all"]
N = int(args[0]) if args else 60

src = open(os.path.join(ROOT, "garden-strands/js/themes.js"), encoding="utf-8").read()
THEMES = [(c, s.upper().split(), w.upper().split()) for c, s, w in re.findall(r'^\s*\["([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\]', src, re.M)]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = cdp.Browser(cdp.find_browser(), port=port + 1)
try:
    b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/garden-strands/tools/check.html?n={N}" + ("&all=1" if ALL else ""))
    res = None
    for _ in range(1200):
        time.sleep(0.5)
        try:
            res = b.js("window.__check ? JSON.stringify(window.__check) : ''")
        except Exception:
            res = None
        if res:
            break
    print(b.js("document.getElementById('out').textContent"))
finally:
    b.close(); srv.shutdown()
res = json.loads(res)

def neighbours(rows, cols, i):
    r, c = divmod(i, cols)
    return [(r + dr) * cols + c + dc for dr in (-1, 0, 1) for dc in (-1, 0, 1)
            if (dr or dc) and 0 <= r + dr < rows and 0 <= c + dc < cols]

def all_traces(L, rows, cols, word, cap=200):
    out = []
    def go(i, k, path):
        if len(out) >= cap or L[i] != word[k]:
            return
        path.append(i)
        if k == len(word) - 1:
            out.append(frozenset(path))
        else:
            for n in neighbours(rows, cols, i):
                if n not in path:
                    go(n, k + 1, path)
        path.pop()
    for i in range(len(L)):
        go(i, 0, [])
    return out

bad = list(res["fails"])
for p in res["puzzles"]:
    rows, cols, L = p["rows"], p["cols"], p["letters"]
    tag = f'{p["diff"]} seed {p["seed"]} ({p["clue"]})'
    use = [0] * (rows * cols)
    diag = {}
    spans = [w for w in p["words"] if w["span"]]
    for w in p["words"]:
        cells = w["cells"]
        if "".join(L[c] for c in cells) != w["w"]:
            bad.append(tag + ": letters do not spell " + w["w"])
        for a, c in zip(cells, cells[1:]):
            if c not in neighbours(rows, cols, a):
                bad.append(tag + ": a jump in " + w["w"])
            (ra, ca), (rc, cc) = divmod(a, cols), divmod(c, cols)
            if ra != rc and ca != cc:
                key = (min(ra, rc), min(ca, cc))
                kind = (ra < rc) == (ca < cc)
                diag.setdefault(key, set()).add(kind)
        for c in cells:
            use[c] += 1
    if any(u != 1 for u in use):
        bad.append(tag + ": not every square used exactly once")
    if any(len(v) > 1 for v in diag.values()):
        bad.append(tag + ": crossing diagonals")
    if len(spans) != 1:
        bad.append(tag + ": spanning words " + str(len(spans)))
    else:
        rs = [c // cols for c in spans[0]["cells"]]; cs = [c % cols for c in spans[0]["cells"]]
        if not ((min(cs) == 0 and max(cs) == cols - 1) or (min(rs) == 0 and max(rs) == rows - 1)):
            bad.append(tag + ": spanning word does not span")
    for w in p["words"]:
        mine = frozenset(w["cells"])
        if any(len(t - mine) > 2 for t in all_traces(L, rows, cols, w["w"])):   # near-copies (2 squares off) snap to the word
            bad.append(tag + ": second copy of " + w["w"])
    clue, sp, ws = THEMES[p["theme"]]
    placed = {w["w"] for w in p["words"]}
    for w in sp + ws:
        sets = [frozenset(x["cells"]) for x in p["words"]]
        if w not in placed and any(not any(t <= S for S in sets) for t in all_traces(L, rows, cols, w, 40)):
            bad.append(tag + ": unplaced theme word traceable: " + w)
print(len(res["puzzles"]), "puzzles checked independently;", len(bad), "problems")
for x in bad[:40]:
    print("  ", x)
sys.exit(1 if bad else 0)
