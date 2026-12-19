"""Build the game's word lists from the downloaded sources.

Usage (from the repo root):
    python -I tools/build_dictionary.py wordlists-raw

Reads:
  wordlists-raw/scowl/scowl-2020.12.07/final/   (SCOWL, run tools/fetch_wordlists.sh)
  wordlists-raw/enable1.txt                      (ENABLE, public domain)
  wordlists-raw/ldnoobw-en.txt                   (profanity list, CC BY 4.0)
  tools/blocklist-extra.txt, tools/blocklist-allow.txt

Writes:
  words/common.txt  - "counted" words: they score and show up as missed words
  words/rare.txt    - accepted with a bonus and a gem badge, never shown as missed
Both files are front-coded (see decode in js/dictionary.js) to keep them small.

Also prints the spot-check table that goes in the README.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "wordlists-raw")
FINAL = os.path.join(RAW, "scowl", "scowl-2020.12.07", "final")

MIN_LEN, MAX_LEN = 3, 25
# The common tier: SCOWL size 40 and below (size 50 adds words like
# "manumit" and "howdah", which would feel unfair as missed words). "english" is shared by all
# spellings, "american" adds US spellings (color, center).
COMMON_LEVELS = (10, 20, 35, 40)
COMMON_CATS = ("english-words", "american-words")
# Everything else that is a real lower-case word goes into the rare tier:
# bigger SCOWL sizes and other spellings (colour, centre).
RARE_LEVELS = (10, 20, 35, 40, 50, 55, 60, 70)
RARE_CATS = ("english-words", "american-words", "british-words",
             "canadian-words", "australian-words", "british_z-words",
             "variant_1-words")

WORD_RE = re.compile(r"^[a-z]+$")


def playable(w):
    """Lower-case letters only, right length, and every q is followed by u
    (the dice only have a 'Qu' tile)."""
    if not WORD_RE.match(w) or not (MIN_LEN <= len(w) <= MAX_LEN):
        return False
    return "q" not in w.replace("qu", "")


def read_scowl(cats, levels):
    out = set()
    for c in cats:
        for lv in levels:
            p = os.path.join(FINAL, f"{c}.{lv}")
            if not os.path.exists(p):
                continue
            with open(p, encoding="latin-1") as f:
                for line in f:
                    w = line.strip()
                    if playable(w):  # skips possessives, capitals, accents
                        out.add(w)
    return out


def read_lines(path):
    with open(path, encoding="utf-8") as f:
        return [l.strip().lower() for l in f
                if l.strip() and not l.startswith("#")]


def blocked_words():
    base = [w for w in read_lines(os.path.join(RAW, "ldnoobw-en.txt"))
            if " " not in w]
    base += read_lines(os.path.join(ROOT, "tools", "blocklist-extra.txt"))
    allow = set(read_lines(os.path.join(ROOT, "tools", "blocklist-allow.txt")))
    out = set()
    for w in base:
        for form in (w, w + "s", w + "es"):
            if form not in allow:
                out.add(form)
    return out


def read_custom():
    """custom-words.txt: '+word' counts it, '-word' rejects it."""
    add, remove = set(), set()
    for line in read_lines(os.path.join(ROOT, "custom-words.txt")):
        w = line[1:].strip()
        if line.startswith("+") and playable(w):
            add.add(w)
        elif line.startswith("-"):
            remove.add(w)
    return add, remove


def front_code(words):
    """Each line: one char for how many letters it shares with the line
    before (0-9 then A-Z), then the rest of the word."""
    digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    prev, lines = "", []
    for w in words:
        n = 0
        while n < min(len(w), len(prev), 35) and w[n] == prev[n]:
            n += 1
        lines.append(digits[n] + w[n:])
        prev = w
    return "\n".join(lines) + "\n"


SPOT_COMMON = """
cat dog eat ate eats eaten tea tee tees toe toes rid ride rides rode
stone stones taping taped tapes running ran runs slept sleeps fix fixes
fixed wives geese mice quit quits quiet queen queens texts texted email
emails online website app apps went goes does tried tries hugged
""".split()

SPOT_RARE = """
zax cwm xyst aalii jeu eft ort ens tae ers ais ani obe oca ope pya rya
sei tav udo vug wyn yod zek kue kab haj ulu zoa ait
""".split()


def main():
    blocked = blocked_words()
    common = read_scowl(COMMON_CATS, COMMON_LEVELS)
    rare = read_scowl(RARE_CATS, RARE_LEVELS)
    with open(os.path.join(RAW, "enable1.txt"), encoding="ascii") as f:
        rare |= {w.strip() for w in f if playable(w.strip())}
    custom_add, custom_remove = read_custom()
    demote = set(read_lines(os.path.join(ROOT, "tools", "demote.txt")))
    common = (common | custom_add) - blocked - custom_remove - demote
    rare = (rare | demote) - common - blocked - custom_remove

    os.makedirs(os.path.join(ROOT, "words"), exist_ok=True)
    for name, ws in (("common", common), ("rare", rare)):
        with open(os.path.join(ROOT, "words", name + ".txt"), "w",
                  encoding="ascii", newline="\n") as f:
            f.write(front_code(sorted(ws)))
    print(f"common: {len(common)} words, rare: {len(rare)} words, "
          f"blocked list: {len(blocked)} forms")

    def tier(w):
        return "common" if w in common else "rare" if w in rare else "not a word"

    print("\nSpot-check: common words that must count")
    miss = [w for w in SPOT_COMMON if w not in common]
    print(f"  {len(SPOT_COMMON) - len(miss)}/{len(SPOT_COMMON)} counted; "
          f"not counted: {[(w, tier(w)) for w in miss]}")
    print("\nSpot-check: obscure Scrabble words that must NOT count")
    bad = [w for w in SPOT_RARE if w in common]
    print(f"  {len(SPOT_RARE) - len(bad)}/{len(SPOT_RARE)} kept out of common;"
          f" wrongly common: {bad}")
    print("  tiers:", " ".join(f"{w}={tier(w)}" for w in SPOT_RARE))


if __name__ == "__main__":
    main()
