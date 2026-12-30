"""Builds js/words.js for Hanagrams from word lists already in this repo (no downloads).

Hanagrams has no typing, so it needs only one list per length: the friendly ANSWER words its flowers are built from.
They are Comfy Clues' everyday fill words (plain-crossword/tools/words.txt) that are also in Sunny Stacks' common
tier, minus Hive Five's leave-out list (hive-five/tools/answers-leave-out.txt), Trail Ride's UNFRIENDLY words
(trail-ride/tools/build_words.py) and tools/leave-out.txt here (plurals, odd, dry, sad, British-only and house-rule
words: no barns, bees, spiders or other creepy-crawlies).

Usage (from the repo root): python -I hanagrams/tools/build_words.py
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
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
    for line in open(path, encoding="utf-8"):
        if not line.startswith("#"):
            out |= set(line.split())
    return out


common = set(decode(os.path.join(ROOT, "sunny-stacks/words/common.txt")))
fill = words_in(os.path.join(ROOT, "plain-crossword/tools/words.txt"))
bad = words_in(os.path.join(ROOT, "hive-five/tools/answers-leave-out.txt")) | words_in(os.path.join(HERE, "leave-out.txt"))
tr = open(os.path.join(ROOT, "trail-ride/tools/build_words.py"), encoding="utf-8").read()
bad |= set(re.search(r'UNFRIENDLY = """(.*?)"""', tr, re.S).group(1).split())


def ok(w):
    if not w.isalpha() or w in bad:
        return False
    if w.endswith("s") and not w.endswith(("ss", "us", "is")):   # plurals
        return False
    if w.endswith("ed") and len(w) == 7:   # -ed forms read flat as answers
        return False
    return True


lists = {n: sorted(w for w in fill & common if len(w) == n and ok(w)) for n in (5, 7)}
out = ["/* Hanagrams answer words: made by tools/build_words.py (do not edit by hand). */",
       "window.HANA_WORDS = {"]
for n, ws in lists.items():
    out.append(f'  {n}: "{" ".join(ws)}".split(" "),')
out.append("};")
open(os.path.join(HERE, "..", "js", "words.js"), "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
print({n: len(ws) for n, ws in lists.items()})
