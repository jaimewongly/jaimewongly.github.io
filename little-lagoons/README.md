# Little Lagoons

A cozy islands-and-pools logic puzzle (also known as Nurikabe) for the browser, made with
plain HTML, CSS and JavaScript. Work out which squares are sea, and when you solve a puzzle
the islands come alive with palm trees, flowers, shells and little turtles, hosted by
Capy the capybara, with Coco the crab on the title.

**Play it here: https://jaimewongly.github.io/little-lagoons/**

## How to play

- Every number is an island, and the number says how many squares that island has.
- Each island has exactly one number, and islands never touch side by side (corners are fine).
- All the sea joins up into one connected sea.
- No pools: the sea can never have a solid 2 x 2 block.

Tap a square to cycle it: **sea** → **island dot** → blank. Drag to paint several squares at once.
Right-click (or long-press on a phone) drops a dot straight away. You don't have to dot every
island square: as soon as the sea is exactly right, you win.

- **Checks** (on by default) makes broken rules glow red: 2 x 2 pools, islands that are too big,
  joined numbers, trapped sea. It only checks the rules, it never peeks at the answer.
- **Hint** points out a square you got wrong, or fills in one blank square for you.
- **Undo / Redo** (also `Ctrl+Z` / `Ctrl+Y`) and **Restart**.

Progress, solved puzzles and best times are saved in your browser.

## The puzzles

There are 46 puzzles: Easy (5 x 5 and 6 x 6), Medium (7 x 7 and 8 x 8) and Hard (9 x 9 and 10 x 10).
They are all original, made by a generator written for this game:

- [`tools/generate.py`](tools/generate.py) makes a random finished board, puts one number in each
  island, and then keeps nudging the board until the logic solver can solve it from the numbers alone.
- [`tools/nurikabe.py`](tools/nurikabe.py) is the logic solver. It only makes deductions that are
  always true, so when it fills in the whole board, that answer is the **only** answer and the
  puzzle never needs guessing. A separate brute-force search double-checks every puzzle has exactly
  one solution.
- Difficulty is graded by how much reasoning the solver needed: Easy puzzles fall to simple steps,
  Medium ones need you to think about keeping the sea connected, and Hard ones need you to think about
  how two neighbouring islands can (and can't) fit together.

To make a fresh set (the 10 x 10s take a few minutes):

```
python tools/generate.py --seed 7
```

## Endless mode

The **∞ Endless** button on each difficulty makes a brand-new lagoon every time. `js/gen.js` is a
line-for-line port of `tools/nurikabe.py` and `tools/generate.py` (same solver levels, same
one-answer brute-force check), run in Web Workers (`js/worker.js`). Easy and Medium take a moment;
Hard can take up to a minute, so the game keeps one Easy, one Medium and two Hard puzzles made
ahead and saved, and only the very first Hard has to wait (three workers race for it).
Endless keeps its own saved game, best time and count. `tools/check_gen.html` checks the port
agrees with the Python on all 46 curated puzzles and times fresh ones:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/check_gen.html?gen=3"
```

## Running it locally

Any static web server works, for example:

```
python -m http.server 8147
```

then open http://localhost:8147.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- All pictures (Coco the crab, palm trees, flowers, shells, turtles) are drawn as SVG in code;
  sounds are made on the fly with the browser's Web Audio synthesizer.
