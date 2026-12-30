"""Builds garden-strands/js/words.js and checks js/themes.js, from word lists already in this repo (no downloads).

  words:  every real word a player may trace for hint progress (4 to 9 letters): Comfy Clues' fill words
          (plain-crossword/tools/words.txt) and Sunny Stacks' common tier (sunny-stacks/words, SCOWL, slurs already
          out), plus every theme word, minus the slur list, Sunny Stacks' not-words and tools/leave-out.txt.
          Written prefix-packed (like Sunny Stacks' lists) to keep the file small; js/game.js unpacks it.
  themes: each theme needs 10+ theme words of 4-9 letters and 1-2 spanning words of 6-12 letters. Every theme word must
          be an everyday word (in the fill words or the common tier, or tools/theme-ok.txt). Problems are printed;
          the script fails (exit 1) on any.

Usage (from the repo root): python -I garden-strands/tools/build_words.py
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HERE = os.path.join(ROOT, "garden-strands")
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def decode(path):
    out, prev = [], ""
    for line in open(path, encoding="utf-8").read().splitlines():
        if line:
            prev = prev[:DIG.index(line[0])] + line[1:]
            out.append(prev)
    return out

def words_in(path):
    out = set()
    p = os.path.join(ROOT, path)
    if not os.path.exists(p):
        return out
    for line in open(p, encoding="utf-8"):
        if not line.startswith("#"):
            out |= set(line.split())
    return out

def blocked(path):
    return {x for w in words_in(path) for x in (w, w + "s", w + "es")}

common = set(decode(os.path.join(ROOT, "sunny-stacks/words/common.txt")))
fill = words_in("plain-crossword/tools/words.txt")
NOPE = (blocked("sunny-stacks/tools/blocklist-slurs.txt") | words_in("sunny-stacks/tools/not-words.txt")
        | words_in("garden-strands/tools/leave-out.txt"))
theme_ok = words_in("garden-strands/tools/theme-ok.txt")

# ---- read the themes (a JS array of [clue, spans, words])
src = open(os.path.join(HERE, "js/themes.js"), encoding="utf-8").read()
rows = re.findall(r'^\s*\["([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\]', src, re.M)
problems = []
themes = []
for clue, spans, words in rows:
    sp, ws = spans.split(), words.split()
    themes.append((clue, sp, ws))
    if not 10 <= len(ws):
        problems.append(f"{clue}: only {len(ws)} theme words")
    if not 1 <= len(sp) <= 2:
        problems.append(f"{clue}: {len(sp)} spanning words")
    for s in sp:
        if not (6 <= len(s) <= 12 and s.isalpha()):
            problems.append(f"{clue}: spanning word '{s}' must be 6-12 letters")
    if len(set(ws)) != len(ws):
        problems.append(f"{clue}: a word twice")
    for w in ws:
        if not (4 <= len(w) <= 9 and w.isalpha() and w.islower()):
            problems.append(f"{clue}: '{w}' must be 4-9 lowercase letters")
        elif w not in common and w not in fill and w not in theme_ok:
            problems.append(f"{clue}: '{w}' is not in the everyday lists (add to tools/theme-ok.txt if it really is)")
        if w in NOPE:
            problems.append(f"{clue}: '{w}' is on a leave-out list")
clues = [t[0] for t in themes]
if len(set(clues)) != len(clues):
    problems.append("two themes share a clue")

tw = {w for _, sp, ws in themes for w in ws}
valid = sorted(w for w in (common | fill | tw) if 4 <= len(w) <= 9 and w.isalpha() and w.islower() and w not in NOPE)

def pack(ws):
    out, prev = [], ""
    for w in ws:
        k = 0
        while k < min(len(prev), len(w), 35) and prev[k] == w[k]:
            k += 1
        out.append(DIG[k] + w[k:])
        prev = w
    return "".join(out)

packed = pack(valid)
path = os.path.join(HERE, "js/words.js")
with open(path, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Garden Strands' real-word list (4-9 letters), made by tools/build_words.py: do not edit by hand.\n")
    f.write(" * Prefix-packed: each word is one digit/letter (how many letters it shares with the word before) and the rest. */\n")
    f.write("window.GS_WORDS = " + json.dumps(packed) + ";\n")
print(len(themes), "themes;", len(valid), "words; wrote", path, os.path.getsize(path), "bytes")
for p in problems:
    print("PROBLEM", p)
sys.exit(1 if problems else 0)
