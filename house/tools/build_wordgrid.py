"""Builds the shared word list for the word-grid games (Sliding Vines, Word Square Garden): house/js/wordgrid-words.js.
No downloads: it reads dictionaries already in the repo.

  python -I house/tools/build_wordgrid.py        (from the repo root)

Answers: the friendly everyday words of Comfy Clues' fill list (plain-crossword/tools/words.txt) plus
wordgrid-add.txt, kept only if they are in Sunny Stacks' common dictionary, minus wordgrid-leave-out.txt (grown-up,
sad, scary, bug, British-only, rare or dry words) and the slur and swear blocklists.

Words (what counts as a word on the board): every 3, 4 and 5 letter word in Sunny Stacks' common dictionary,
minus the blocklists, plus every answer. Puzzles are proved unique against this wider list, so a player never
finds a second real-word answer the game didn't expect.
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
SS = os.path.join(REPO, "sunny-stacks")
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
LENS = (3, 4, 5)


def front_coded(path):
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
    if not os.path.exists(path):
        return s
    for line in open(path, encoding="utf-8"):
        if not line.startswith("#"):
            s |= set(line.split())
    return s


common = set(front_coded(os.path.join(SS, "words", "common.txt")))
block = {w.strip().lower() for w in open(os.path.join(SS, "tools", "blocklist-slurs.txt"), encoding="utf-8")
         if w.strip() and not w.startswith("#")}
block |= words_in(os.path.join(REPO, "hive-five", "tools", "guesses-block.txt"))
pool = words_in(os.path.join(REPO, "plain-crossword", "tools", "words.txt")) | words_in(os.path.join(HERE, "wordgrid-add.txt"))
leave = words_in(os.path.join(HERE, "wordgrid-leave-out.txt"))
ok = lambda w: re.fullmatch("[a-z]+", w) is not None

answers, valid = {}, {}
for n in LENS:
    answers[n] = sorted(w for w in pool if len(w) == n and ok(w) and w in common and w not in leave and w not in block)
    valid[n] = sorted({w for w in common if len(w) == n and ok(w) and w not in block} | set(answers[n]))
    print(n, "letters:", len(answers[n]), "answers,", len(valid[n]), "words")

if __name__ == "__main__":
    out = os.path.join(REPO, "house", "js", "wordgrid-words.js")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* The word-grid games' words (Sliding Vines, Word Square Garden), made by house/tools/build_wordgrid.py\n")
        f.write(" * (don't edit by hand). answers: friendly everyday words the puzzles are built from. words: everything that\n")
        f.write(" * counts as a word on the board (answers included). Upper case, space separated, by length. */\n")
        f.write("window.WORDGRID_WORDS = {\n  answers: {\n")
        for n in LENS:
            f.write(f'    {n}: "{" ".join(answers[n]).upper()}",\n')
        f.write("  },\n  words: {\n")
        for n in LENS:
            f.write(f'    {n}: "{" ".join(valid[n]).upper()}",\n')
        f.write("  },\n};\n")
    print("wrote", out, os.path.getsize(out), "bytes")
