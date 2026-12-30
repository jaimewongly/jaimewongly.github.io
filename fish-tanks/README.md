# Fish Tanks

*an Aquarium logic puzzle*. **Play it: https://jaimewongly.github.io/fish-tanks/** with chibi fish. Plain HTML, CSS and JavaScript, no build step.

**How to play:** the grid is split into tanks. Fill squares with water so each row and column
has as many water squares as its number. Water is flat: inside a tank it fills from the bottom up,
and every square of a tank's row fills together. Tap a square to fill its tank up to that row.
Tap the top water row to lower it. Use Air (or right-click / long-press) to mark squares that stay dry.

- Endless only (house rule, 2026-12-27: games that make their own puzzles have no ready-made levels): the size,
  6×6, 8×8, 10×10 or 12×12, and the difficulty, Easy to Hard, sit at the top while you play (no menu screen); a tap
  opens that kind's puzzle where you left it, or a fresh one made in your browser. New makes a fresh one (asking first
  if you've started).
- Every puzzle has exactly one answer and can be solved by logic alone, without guessing.
- Undo, restart, a timer, best times and counts per size and difficulty, and saved progress (in the browser).
- Counts turn green when right and soft red when there's too much water (can be turned off).
- Soft sound effects made with the Web Audio API (no sound files): pour, drain, air plip, clue chime, a gentle "too much" boop, undo tick and a bubbly win. Sound button in the toolbar (saved).
- Works with mouse and touch, and respects reduced motion.

## The puzzles

`js/gen.js` makes them: random tanks and water levels, a graded logic solver and a brute-force solution counter.
- Easy: only "this row/column is full" or "it needs every square left".
- Medium: also line bounds (what the other tanks can give at most / at least).
- Hard: exact line arithmetic, or a short what-if that breaks a row or column.

A Web Worker (`js/worker.js`) makes them; Hard searches for most of a second and keeps the trickiest it finds, and
the next puzzle is made while you play. Check the maker with `tools/check_gen.html?n=200` (served over
http, for example `python -m http.server 8000 --bind 127.0.0.1` from the repo root): it makes `n` puzzles per size and
difficulty in Web Workers and proves each one.

`tools/style-sheet.html` is the art style sheet. `tools/og.html` is retired: share pictures come from `arcade/tools/og/make_og.py`.

All art is drawn in code (js/art.js) in a flat retro chibi style.
