# Teacup Cryptics

Cosy cryptic crosswords with one consistent house style, so the tricks become familiar. Solve (or reveal) a clue and
Rosie the teapot explains how it works.

Play: https://jaimewongly.github.io/cryptic-crosswords/

- `STYLE.md`: the house rules. Every clue follows them, and the checker reads its lists.
- `puzzles/*.json`: the puzzles. Each clue has its wordplay written as a small formula (see `tools/check.py`).
- `tools/check.py`: checks every grid, crossing and clue (anagram letters, hidden words, containers, indicators,
  abbreviations, definition at the start or end, every word accounted for) and builds `js/puzzles.js`.
  Run `python tools/check.py` after editing a puzzle. `--answers` also writes `tools/answers.md`.
- `tools/fill.py`, `tools/skeleton.py`: grid-filling helpers used while writing.

Original grids, clues, name and art.
