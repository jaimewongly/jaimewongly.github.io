"""One-off helper used while writing: puts clue text into the puzzle skeletons."""
import json, sys
def load(pid):
    return json.load(open(f"puzzles/{pid}.json", encoding="utf-8"))
def save(p):
    json.dump(p, open(f"puzzles/{p['id']}.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
def put(p, k, clue, d, t, wp, d2=None, note=None):
    c = p["clues"][k]
    c.update({"clue": clue, "def": d, "type": t, "wp": wp})
    if d2: c["def2"] = d2
    if note: c["note"] = note
