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

The size (6 x 6, 8 x 8 or 10 x 10) and the difficulty sit at the top while you play (no menu screen since 2026-12-30;
a tap opens that kind's lagoon where you left it, and New makes a fresh one, asking first if you've started). Every
lagoon is made fresh in your browser, a new one every time (endless only, house rule 2026-12-27: games that make their own puzzles have no ready-made
levels; the size got its own picker 2026-12-29). Each size and difficulty keeps its own board in progress, best
time and count, saved in your browser. Older saves keep their counts and best times under each difficulty's
usual size (Easy 6 x 6, Medium 8 x 8, Hard 10 x 10).

## The puzzles

They are all original, made by `js/gen.js`, run in Web Workers (`js/worker.js`):

- It makes a random finished board, puts one number in each island, and then keeps nudging the board until
  its logic solver can solve it from the numbers alone.
- The solver only makes deductions that are always true, so when it fills in the whole board, that answer is
  the **only** answer and the puzzle never needs guessing. A separate brute-force search double-checks every
  puzzle has exactly one solution.
- Difficulty is graded by how much reasoning the solver needed: Easy puzzles fall to simple steps,
  Medium ones need you to think about keeping the sea connected, and Hard ones need you to think about
  how two neighbouring islands can (and can't) fit together.

Every lagoon takes well under a second on a desktop, a big Hard included (10 x 10 Hard: about 0.3 s typical,
about 1.5 s at worst; it was about 45 s before the 2026-12-29 speed-up). The game still keeps one Easy, one Medium and two Hard puzzles made ahead and saved for each size
you play, and only the very first one has to wait (three workers race for it). `tools/check_gen.html?n=200`
(served over http) makes `n` lagoons per size and difficulty in Web Workers, times them and proves each one.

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
