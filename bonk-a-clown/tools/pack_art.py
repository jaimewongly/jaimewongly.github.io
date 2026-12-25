"""Pack the artist's pieces for the game.  usage: python tools/pack_art.py <art folder with manifest.json>
Canvas pieces go into img/art.json (one request, drawn by js/draw.js); pieces the page itself shows are copied into img/."""
import json, os, shutil, sys

src = sys.argv[1]
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
img = os.path.join(repo, "img")
m = json.load(open(os.path.join(src, "manifest.json"), encoding="utf-8"))
AS_FILES = {"ui", "howto"}               # shown by the page (img tags and css), not the canvas
CANVAS_TOO = {"score-pop-butter", "score-pop-coral", "score-pop-teal"}
FILE_TOO = {"end-card-high", "end-card-close"}
SKIP = {"marquee-off", "bulb-arch-off", "bulb-off", "bulb-on", "ball-shadow"}

pieces, files = {}, []
for p in m["items"]:
    pid, group = p["id"], p["group"]
    if group == "jingles": continue                    # the buddy on the cards is Snowball, the white pig (img/snowball), kept by hand
    path = os.path.join(src, p["svg"])
    if (group in AS_FILES and pid not in CANVAS_TOO) or pid in FILE_TOO:
        dst = os.path.join(img, p["svg"]); os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(path, dst); files.append(p["svg"])
    if (group in AS_FILES and pid not in CANVAS_TOO) or pid in SKIP or pid in FILE_TOO:
        continue
    vb = p["viewBox"]
    svg = " ".join(open(path, encoding="utf-8").read().split())
    pieces[pid] = {"w": vb[2], "h": vb[3], "ax": p["anchor"][0] - vb[0], "ay": p["anchor"][1] - vb[1], "svg": svg}
    if group == "clowns" or pid.startswith("bulb-arch"):
        pieces[pid]["k"] = m["layout"]["clown"]["drawScale"]     # drawn at half size, times the shelf's scale
meta = {"clowns": [c["id"] for c in m["clowns"]], "balls": [i[5:] for i in pieces if i.startswith("ball-")], "palette": m.get("palette", {})}
out = os.path.join(img, "art.json")
json.dump({"meta": meta, "pieces": pieces}, open(out, "w", encoding="utf-8", newline="\n"), separators=(",", ":"))
print(len(pieces), "pieces packed,", os.path.getsize(out) // 1024, "KB;", len(files), "files copied")
