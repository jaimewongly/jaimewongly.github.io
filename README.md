# Sticker Stars

A cozy Star Battle logic puzzle. Press puffy gold star stickers into a pastel planner page:
one star in every row, every column and every colour patch (two on the big 10×10 pages),
and stars never touch, not even corner to corner.

- 360 puzzles: 5×5, 6×6 and 8×8 with one star, 10×10 with two; easy, medium and hard.
- Every puzzle has exactly one answer, found by logic alone (no guessing).
- Tap for a star, long-press or right-click for a "no star" dot, drag to dot lots at once.
- Star pips count each row and column; mistakes and a gentle "no room left" hint can be turned off.
- Plain HTML, CSS and JavaScript; no build step. Sounds are made with the Web Audio API.

## Tools
- `tools/build.html?count=30`: makes the puzzle bank (open in headless Chrome with `--dump-dom`).
- `tools/verify.html`: re-grades every puzzle (solved at its level, not at the easier one).
- `python tools/check_puzzles.py`: an independent brute-force check that each puzzle has one answer.
- `tools/style-sheet.html`: the art and colour sheet.
