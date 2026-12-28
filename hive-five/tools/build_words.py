"""Builds Hive Five's word lists from the arcade's own dictionaries (no downloads).

  python -I hive-five/tools/build_words.py        (from the repo root)

Answers (js/answers.js): the friendly everyday words of Comfy Clues' fill list (plain-crossword/tools/words.txt)
plus answers-add.txt, kept only if they are in Sunny Stacks' common dictionary, minus answers-leave-out.txt
(plurals, -ed and -ing forms, grown-up or sad words, words spelled differently in British and American English,
rare or dry words) and the slur blocklist.

Guesses (words/valid-4.txt, -5, -6): every word of that length in Sunny Stacks' common and rare dictionaries
(SCOWL-based), minus the slur blocklist, plus every answer. One word a line, lower case.
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
REPO = os.path.dirname(GAME)
SS = os.path.join(REPO, "sunny-stacks")
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def front_coded(path):
    """Sunny Stacks' lists are front-coded: a digit for the letters shared with the word before, then the rest."""
    out, prev = [], ""
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line:
            continue
        w = prev[:DIG.index(line[0])] + line[1:]
        out.append(w)
        prev = w
    return out


def words_in(path):
    s = set()
    for line in open(path, encoding="utf-8"):
        if not line.startswith("#"):
            s |= set(line.split())
    return s


common = set(front_coded(os.path.join(SS, "words", "common.txt")))
rare = set(front_coded(os.path.join(SS, "words", "rare.txt")))
block = {w.strip().lower() for w in open(os.path.join(SS, "tools", "blocklist-slurs.txt"), encoding="utf-8")
         if w.strip() and not w.startswith("#")}
pool = words_in(os.path.join(REPO, "plain-crossword", "tools", "words.txt")) | words_in(os.path.join(HERE, "answers-add.txt"))
leave = words_in(os.path.join(HERE, "answers-leave-out.txt"))
block |= words_in(os.path.join(HERE, "guesses-block.txt"))   # swears: not answers, and not accepted as guesses either
ok = lambda w: re.fullmatch("[a-z]+", w) is not None

answers, valid = {}, {}
for n in (4, 5, 6):
    answers[n] = sorted(w for w in pool if len(w) == n and ok(w) and w in common and w not in leave and w not in block)
    valid[n] = sorted({w for w in common | rare if len(w) == n and ok(w) and w not in block} | set(answers[n]))
    with open(os.path.join(GAME, "words", f"valid-{n}.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(valid[n]) + "\n")
    print(n, "letters:", len(answers[n]), "answers,", len(valid[n]), "guesses")

with open(os.path.join(GAME, "js", "answers.js"), "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Hive Five's answers: common, friendly everyday words, made by tools/build_words.py (don't edit by hand). */\n")
    f.write("window.HIVE_ANSWERS = {\n")
    for n in (4, 5, 6):
        f.write(f'  {n}: "{" ".join(answers[n])}".split(" "),\n')
    f.write("};\n")
