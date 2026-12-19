"""Design and test the letter dice.

Usage (from the repo root):  python -I tools/design_dice.py

Builds an original dice set from a target letter mix, then rolls thousands of
random boards and counts the common words on each (using words/common.txt).
Prints the dice as JSON, ready to paste into js/dice.js, plus board stats.
"""
import json
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Faces per letter for the 16-dice set (96 faces). Tuned by running this
# script: about 38% vowels, one each of the hard letters (Q is a plain tile).
MIX_16 = {
    "E": 11, "A": 8, "I": 7, "O": 6, "U": 4,
    "T": 7, "N": 5, "S": 7, "R": 6, "L": 5, "H": 3, "D": 3,
    "C": 3, "M": 3, "P": 3, "G": 2, "B": 2, "Y": 2, "F": 1, "W": 2,
    "K": 1, "V": 1, "X": 1, "Z": 1, "J": 1, "Q": 1,
}
# 25 dice (150 faces) for 5x5.
MIX_25 = {
    "E": 18, "A": 12, "I": 11, "O": 11, "U": 6,
    "T": 11, "N": 10, "S": 10, "R": 10, "L": 7, "H": 5, "D": 6,
    "C": 4, "M": 4, "P": 4, "G": 3, "B": 3, "Y": 3, "F": 3, "W": 3,
    "K": 1, "V": 1, "X": 1, "Z": 1, "J": 1, "Q": 1,
}
VOWELS = set("AEIOU")
RARE = {"K", "V", "X", "Z", "J", "Q"}


def make_dice(mix, n, seed):
    """Deal faces onto n six-sided dice so each die gets a mix of vowels and
    consonants, no die has the same letter twice, and no die has two of
    the hardest letters."""
    rng = random.Random(seed)
    faces = [l for l, c in mix.items() for _ in range(c)]
    assert len(faces) == n * 6, (len(faces), n * 6)
    for _ in range(10000):
        rng.shuffle(faces)
        vow = [f for f in faces if f in VOWELS]
        con = [f for f in faces if f not in VOWELS]
        dice = [[] for _ in range(n)]
        ok = True
        # vowels first, spread evenly (2 or 3 per die), then hard letters
        for c in vow + sorted(con, key=lambda x: x not in RARE):
            cands = [d for d in dice if len(d) < 6 and c not in d
                     and not (c in RARE and any(x in RARE for x in d))
                     # Q and U never share a die, so a Q can always meet a U
                     and not (c == "Q" and "U" in d) and not (c == "U" and "Q" in d)]
            if not cands:
                ok = False
                break
            rng.shuffle(cands)
            min(cands, key=len).append(c)
        if ok and all(len(d) == 6 and len(set(d)) == 6 for d in dice):
            return [sorted(d) for d in dice]
    raise RuntimeError("could not deal dice")


def load_common():
    digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    prev, words = "", []
    with open(os.path.join(ROOT, "words", "common.txt")) as f:
        for line in f:
            line = line.rstrip("\n")
            prev = prev[:digits.index(line[0])] + line[1:]
            words.append(prev)
    return words


def build_trie(words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w
    return root


def solve(board, size, trie):
    found = set()
    tiles = [t.lower() for t in board]

    def walk(i, node, used):
        for ch in tiles[i]:
            node = node.get(ch)
            if node is None:
                return
        if "$" in node:
            found.add(node["$"])
        r, c = divmod(i, size)
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                rr, cc = r + dr, c + dc
                j = rr * size + cc
                if (dr or dc) and 0 <= rr < size and 0 <= cc < size \
                        and not used >> j & 1:
                    walk(j, node, used | 1 << j)

    for i in range(size * size):
        walk(i, trie, 1 << i)
    return found


def stats(dice, size, trie, rolls, seed=1):
    rng = random.Random(seed)
    counts, vowel_counts = [], []
    for _ in range(rolls):
        order = dice[:]
        rng.shuffle(order)
        board = [rng.choice(d) for d in order]
        counts.append(len(solve(board, size, trie)))
        vowel_counts.append(sum(t in VOWELS for t in board))
    counts.sort()
    pct = lambda p: counts[int(p * (len(counts) - 1))]
    return {"mean": round(sum(counts) / len(counts), 1), "p5": pct(0.05),
            "p50": pct(0.5), "p95": pct(0.95), "min": counts[0],
            "mean_vowels": round(sum(vowel_counts) / len(vowel_counts), 1)}


def main():
    trie = build_trie(load_common())
    for name, mix, n, size in (("16", MIX_16, 16, 4), ("25", MIX_25, 25, 5)):
        best = None
        for seed in range(12):
            dice = make_dice(mix, n, seed)
            s = stats(dice, size, trie, 400 if size == 4 else 150)
            if best is None or s["p5"] > best[1]["p5"]:
                best = (dice, s, seed)
        dice, _, seed = best
        final = stats(dice, size, trie, 3000 if size == 4 else 600, seed=7)
        print(f"== {size}x{size} dice (seed {seed}): {final}")
        print(json.dumps(["".join(f"{f}," for f in d).rstrip(",")
                          for d in dice]))


if __name__ == "__main__":
    main()
