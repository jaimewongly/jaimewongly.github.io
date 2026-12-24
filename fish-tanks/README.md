# Fish Tanks

*an Aquarium logic puzzle*. **Play it: https://jaimewongly.github.io/fish-tanks/** with chibi fish. Plain HTML, CSS and JavaScript, no build step.

**How to play:** the grid is split into tanks. Fill squares with water so each row and column
has as many water squares as its number. Water is flat: inside a tank it fills from the bottom up,
and every square of a tank's row fills together. Tap a square to fill its tank up to that row.
Tap the top water row to lower it. Use Air (or right-click / long-press) to mark squares that stay dry.

- 240 original puzzles: 6×6, 8×8, 10×10 and 12×12, each in Easy, Medium and Hard (20 each).
- Every puzzle has exactly one answer and can be solved by logic alone, without guessing.
- Undo, restart, a timer, best times and saved progress (in the browser).
- Counts turn green when right and soft red when there's too much water (can be turned off).
- Soft sound effects made with the Web Audio API (no sound files): pour, drain, air plip, clue chime, a gentle "too much" boop, undo tick and a bubbly win. Sound button in the toolbar (saved).
- Works with mouse and touch, and respects reduced motion.

## Puzzle tools (Python 3)
- `tools/aquarium.py`: tanks, a graded logic solver and a brute-force solution counter.
  - Easy: only "this row/column is full" or "it needs every square left".
  - Medium: also line bounds (what the other tanks can give at most / at least).
  - Hard: exact line arithmetic, or a short what-if that breaks a row or column.
- `tools/generate.py`: writes `js/puzzles.js` (about 1.5 minutes on 12 cores).
- `tools/check_puzzles.py`: re-checks every puzzle (one answer, logic-solvable, right grade).
- `tools/style-sheet.html`: the art style sheet. `tools/og.html`: the share picture.

All art is drawn in code (js/art.js) in a flat retro chibi style.

## Endless mode

The **∞ Endless** button above each puzzle list makes a brand-new puzzle every time. `js/gen.js`
is a line-for-line port of `tools/aquarium.py` and the search in `tools/generate.py` (same graded
solver, same brute-force one-answer check; it grades all 240 curated puzzles the same). A Web
Worker (`js/worker.js`) makes them; Hard searches for most of a second and keeps the trickiest it
finds, and the next puzzle is made while you play. Endless keeps its own saved game, best time and
count. Check the port with `tools/check_gen.html`:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/check_gen.html?gen=3"
```
