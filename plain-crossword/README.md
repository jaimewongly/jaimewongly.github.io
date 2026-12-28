# Comfy Clues

Cozy crosswords with everyday words only, a sister to Teacup Cryptics (same layout and engine).
The promise: no names of people or places, no brands, sports, news or pop culture, no abbreviations or crosswordese.
Clues are straight definitions with a smile, fill-in-the-blanks, and playful "?" clues. Each puzzle has a light theme,
and every answer has a short explanation.

- `tools/clues.py`: every clue, nudge and explanation, written by hand. Builds `puzzles/*.json` from `tools/grids.json`.
- `tools/check.py`: checks every grid, crossing and clue (and the no-trivia promise), then builds `js/puzzles.js`.
  Run `python tools/clues.py && python tools/check.py` after editing. `--answers` also writes `tools/answers.md`.
- `tools/fill.py`, `tools/theme.py`, `tools/dedupe.py`: grid-filling helpers used while writing.
- `js/art.js`: the art (Leelee, the open-book ornament, the wall, the ribbon, the bookshelf) and the display name, in one place.
- `js/plates.js`: the bookplates, one small picture for each puzzle's theme (a pale outline on the menu until the
  puzzle is solved, then in colour; also at the top of the book page in play). Every new puzzle ships with its own picture.
- `tools/tile.html` + `tools/make_share.py`: the game's old square tile (`img/tile.jpg`). Not the arcade cover or the share picture any more: those come from `arcade/tools/covers/covers.html` and `arcade/tools/og/make_og.py` like every game's (see `arcade/tools/covers/README.md`).

Original grids, clues, name and art.
