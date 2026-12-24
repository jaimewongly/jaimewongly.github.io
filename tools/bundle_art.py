"""Packs every drawing listed in art/foods.json and art/boxes.json into one file, art/all.json, so the game
loads its art in one request instead of about 140 (a phone shows the real foods at once).
Run it after copying new art into art/:  python tools/bundle_art.py"""
import json, os
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art")
files = {}
for f in json.load(open(os.path.join(ART, "foods.json"), encoding="utf-8")):
    files[f["svg"]] = None
for pack in json.load(open(os.path.join(ART, "boxes.json"), encoding="utf-8")).values():
    if not isinstance(pack, dict): continue
    for s in (pack.get("sizes") or {}).values():
        files[s["svg"]] = None
for k in list(files):
    with open(os.path.join(ART, k), encoding="utf-8") as fh:
        files[k] = fh.read()
with open(os.path.join(ART, "all.json"), "w", encoding="utf-8", newline="\n") as out:
    json.dump({"files": files}, out, ensure_ascii=False, separators=(",", ":"))
print(len(files), "drawings ->", os.path.getsize(os.path.join(ART, "all.json")) // 1024, "KB")
