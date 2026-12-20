# Hashi Bridges (working name)

A bridges logic puzzle (Hashiwokakero). Join the numbered islands with straight
bridges: up to two between a pair, no crossings, each island's number is how many
bridges touch it, and every island ends up in one connected group.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any web server.

## Playing
- Sizes 7×7, 9×9, 11×11, 13×13; Easy, Medium and Hard. Every puzzle is new.
- Drag from an island towards a neighbour to add a bridge (0 → 1 → 2 → 0). Tap a bridge to do the same.
- Filled island = all its bridges; red = too many. Undo, Restart (undoable), Show group.
- Timer, best time per size and difficulty, and progress saved in the browser for each size and difficulty.

## How the puzzles are made (`js/hashi.js`)
- The generator grows a random tree of islands and bridges, adds a few extra bridges for loops,
  then writes the numbers.
- A logic solver then has to solve it from the numbers alone. It only rules out options that
  can't work, so if it finishes, that answer is the only one. Otherwise the layout is thrown away.
- Difficulty is the hardest logic the solver needed:
  - **Easy**: counting only (an island's number against what its neighbours can still take; no crossings).
  - **Medium**: also needs connection logic (no group can be closed off; a link that is the only way
    between two parts must have a bridge).
  - **Hard**: also needs "what if" reasoning (try a bridge, follow it to a contradiction).
- Puzzles are built in a Web Worker (`js/worker.js`), usually in well under 100ms.
- `tools/check.html` re-checks generated puzzles by brute force: each must have exactly one answer.

## Theming
The look isn't chosen yet. Everything visual is in `css/theme.css` (colours, fonts, island size,
bridge thickness and spacing, in cell units). `js/theme.js` reads those and has a `drawIsland`
hook so a theme can change the island shape, plus `Theme.apply({...})` to set variables from code.
