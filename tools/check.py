"""Checks every puzzle and builds js/puzzles.js for the game.

    python tools/check.py            # check all puzzles, write js/puzzles.js
    python tools/check.py --answers  # also write tools/answers.md (a spoiler list for reviewing)

Checks:
  - the grid: rectangular, symmetric under a half turn, every white square in a word, no 2-letter words
  - the crossings: every Across and Down word is read from the grid, so each crossing letter is shared;
    each clue's answer must match the letters the grid gives it
  - the clues: one per word, nothing extra; kind is definition, blank or playful; blanks have ___,
    playful clues end with ?, definitions don't; every clue has a nudge and a why (the explanation)
  - the no-trivia promise: answers come from the everyday word list (tools/words.txt + extra-words.txt)
    and are not on the banned list; no capitalised words inside a clue (names and places); no digits
    or all-caps abbreviations; the answer is never in its own clue, nudge or blank
  - no answer is used twice anywhere in the collection
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import fill as F

KINDS = {"definition", "blank", "playful"}
LEVELS = ["Mini", "Easy", "Cosy", "Chewy"]
# words a clue may start a sentence with or contain capitalised (only "I")
OK_CAPS = {"I"}


def grid_entries(grid):
    """Numbered entries, numbered the usual way: left to right, top to bottom."""
    sl = F.slots(grid)
    starts = sorted({(s[1], s[2]) for s in sl})
    num = {p: i + 1 for i, p in enumerate(starts)}
    return [(num[(s[1], s[2])], s[0], s[3]) for s in sl], num


def fail(pid, msg):
    errs.append(f"{pid}: {msg}")


errs = []
words = F.load_words()
used = {}
out = []
files = sorted((ROOT / "puzzles").glob("*.json"), key=lambda p: (len(p.stem), p.stem))
for f in files:
    P = json.loads(f.read_text(encoding="utf-8"))
    pid, g = P["id"], P["grid"]
    if pid != f.stem: fail(pid, "id must match the file name")
    R, C = len(g), len(g[0])
    if any(len(row) != C for row in g): fail(pid, "grid rows differ in length")
    for r in range(R):
        for c in range(C):
            if (g[r][c] == "#") != (g[R - 1 - r][C - 1 - c] == "#"): fail(pid, f"grid not symmetric at {r},{c}")
            if g[r][c] != "#" and not re.fullmatch(r"[A-Z]", g[r][c]): fail(pid, f"bad letter at {r},{c}")
    ents, num = grid_entries(g)
    covered = {p for _, _, cells in ents for p in cells}
    for r in range(R):
        for c in range(C):
            if g[r][c] != "#" and (r, c) not in covered: fail(pid, f"square {r},{c} is in no word")
    if P.get("level") not in LEVELS: fail(pid, f"level must be one of {LEVELS}")
    for k in ("title", "blurb"):
        if not P.get(k): fail(pid, f"missing {k}")
    keys = {f"{n}{d}" for n, d, _ in ents}
    clues = P["clues"]
    for k in clues:
        if k not in keys: fail(pid, f"clue {k} has no word in the grid")
    clist = []
    for n, d, cells in sorted(ents, key=lambda e: (e[1], e[0])):
        k = f"{n}{d}"
        ans = "".join(g[r][c] for r, c in cells)
        if len(ans) < 3: fail(pid, f"{k} is shorter than 3 letters")
        if k not in clues: fail(pid, f"{k} ({ans}) has no clue"); continue
        cl = clues[k]
        if cl.get("answer") != ans: fail(pid, f"{k}: answer {cl.get('answer')} but the grid spells {ans}")
        if ans.lower() in F.BAN: fail(pid, f"{k}: {ans} is on the banned list")
        if ans not in words: fail(pid, f"{k}: {ans} is not in the everyday word lists")
        if ans in used: fail(pid, f"{k}: {ans} is also used in {used[ans]}")
        used[ans] = f"{pid} {k}"
        text, kind = cl.get("clue", ""), cl.get("kind")
        if kind not in KINDS: fail(pid, f"{k}: kind must be one of {sorted(KINDS)}")
        if not text: fail(pid, f"{k}: empty clue")
        if kind == "blank" and "___" not in text: fail(pid, f"{k}: a blank clue needs ___")
        if kind != "blank" and "___" in text: fail(pid, f"{k}: ___ only in blank clues")
        if kind == "playful" and not text.endswith("?"): fail(pid, f"{k}: a playful clue ends with ?")
        if kind != "playful" and text.endswith("?"): fail(pid, f"{k}: only playful clues end with ?")
        for part in ("nudge", "why"):
            if not cl.get(part): fail(pid, f"{k}: missing {part}")
        # the answer never sits in its own clue or nudge
        for part in ("clue", "nudge"):
            if re.search(rf"\b{ans.lower()}", cl.get(part, "").lower()): fail(pid, f"{k}: {ans} appears in its own {part}")
        # names and places: no capitalised words except at the start of a sentence
        for part in ("clue", "nudge", "why"):
            t = cl.get(part, "")
            for m in re.finditer(r"\b[A-Z][a-z']*\b", t):
                before = t[:m.start()].rstrip(" *")
                if m.group(0) in OK_CAPS or before == "" or before.endswith((".", "!", "?", ":", "“", '"', "(", "—", "'", "‘")): continue
                fail(pid, f"{k}: capitalised word “{m.group(0)}” in the {part} (a name or place?)")
            if re.search(r"\d", t): fail(pid, f"{k}: digits in the {part}")
        if re.search(r"\b[A-Z]{2,}\b", text): fail(pid, f"{k}: all-caps word in the clue (an abbreviation?)")
        enum = cl.get("enum") or str(len(ans))
        if sum(int(x) for x in re.split(r"[,-]", enum)) != len(ans): fail(pid, f"{k}: enum {enum} doesn't add up to {len(ans)}")
        clist.append({"n": n, "d": d, "text": text, "enum": enum, "cells": [list(p) for p in cells],
                      "kind": kind, "nudge": cl.get("nudge", ""), "why": cl.get("why", "")})
    rot = lambda s: s.translate(str.maketrans("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "NOPQRSTUVWXYZABCDEFGHIJKLM"))
    out.append({"id": pid, "title": P["title"], "level": P["level"], "blurb": P["blurb"], "rows": R, "cols": C,
                "grid": [rot(row) for row in g], "clues": clist})

if errs:
    print("\n".join(errs)); print(f"\n{len(errs)} problem(s). js/puzzles.js not written."); sys.exit(1)
js = "/* Built by tools/check.py from puzzles/*.json. Don't edit by hand. */\nwindow.PUZZLES = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
(ROOT / "js" / "puzzles.js").write_text(js, encoding="utf-8")
total = sum(len(p["clues"]) for p in out)
print(f"OK: {len(out)} puzzles, {total} clues, all checked. Wrote js/puzzles.js")
if "--answers" in sys.argv:
    lines = ["# Answers (spoilers)\n"]
    for f in files:
        P = json.loads(f.read_text(encoding="utf-8"))
        lines.append(f"## {P['id']} {P['title']} ({P['level']})\n")
        lines += ["    " + " ".join(row) for row in P["grid"]] + [""]
        for k, cl in P["clues"].items():
            lines.append(f"- **{k} {cl['answer']}** [{cl['kind']}] {cl['clue']}  \n  nudge: {cl['nudge']}  \n  why: {cl['why']}")
        lines.append("")
    (ROOT / "tools" / "answers.md").write_text("\n".join(lines), encoding="utf-8")
    print("Wrote tools/answers.md")
