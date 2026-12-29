"""Write js/kit-pieces.js from img/manifest.json: every world's art piece with its anchor, keyed without the world prefix.
The caddie's poses become cad-flag / cad-cheer / cad-roll (and cad-stand: standing off the lane, the flag left in the cup). Run again whenever the artists add pieces."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = json.load(open(os.path.join(ROOT, "img", "manifest.json"), encoding="utf-8"))
G = {"train": "train", "chocolate": "choc", "treetop": "tree", "carousel": "fair", "space": "space", "harbour": "harbour", "castle": "castle", "tea": "tea", "bakery": "bakery", "dimsum": "dimsum", "toys": "toys", "sky": "sky", "ski": "ski", "sea": "sea", "garden": "garden", "market": "market", "music": "music", "west": "west", "fossil": "fossil", "library": "library", "attic": "attic"}
out = {}
for p in m["items"]:
    g = p.get("group")
    if g not in G or p["id"].startswith("mock"): continue
    if not os.path.exists(os.path.join(ROOT, "img", p["svg"])): continue   # a world not built yet: its art waits in the hub
    k = p["id"]
    if k.startswith(g + "-"): k = k[len(g) + 1:]
    else:
        for pose in ("flag", "cheer", "roll", "face", "stand"):
            if k.endswith("-" + pose): k = "cad-" + pose
    vb = p.get("viewBox") or [0, 0]
    ax, ay = p["anchor"]
    out.setdefault(G[g], {})[k] = [p["svg"], round(ax - vb[0], 2), round(ay - vb[1], 2)]
js = "// made by tools/pieces.py from img/manifest.json: each world's art pieces [file, anchor x, anchor y]\nwindow.KIT_PIECES = " + json.dumps(out, separators=(",", ":")) + ";\n"
open(os.path.join(ROOT, "js", "kit-pieces.js"), "w", encoding="utf-8", newline="\n").write(js)
print({k: len(v) for k, v in out.items()})
