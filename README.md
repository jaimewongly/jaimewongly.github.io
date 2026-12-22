# Comfy Clues

Cozy crosswords with everyday words only, a sister to Teacup Cryptics (same layout and engine).
The promise: no names of people or places, no brands, sports, news or pop culture, no abbreviations or crosswordese.
Clues are straight definitions with a smile, fill-in-the-blanks, and playful "?" clues. Each puzzle has a light theme,
and every answer has a short explanation.

- `tools/clues.py`: every clue, nudge and explanation, written by hand. Builds `puzzles/*.json` from `tools/grids.json`.
- `tools/check.py`: checks every grid, crossing and clue (and the no-trivia promise), then builds `js/puzzles.js`.
  Run `python tools/clues.py && python tools/check.py` after editing. `--answers` also writes `tools/answers.md`.
- `tools/fill.py`, `tools/theme.py`, `tools/dedupe.py`: grid-filling helpers used while writing.
- `js/art.js`: all the art (Luigi, the open-book ornament, the bookshelf) and the display name, in one place.
- `tools/tile.html` + `tools/make_share.py`: the square arcade tile (`img/tile.jpg`) and the share picture (`og-image.jpg`).

Original grids, clues, name and art.
