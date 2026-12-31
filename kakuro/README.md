# Dim Sums

A cozy number crossword (kakuro). Fill the white squares with 1 to 9 so every run of white
squares adds up to its clue, with no number used twice in a run. The clue above a square's
diagonal line is for the run going across; the one below is for the run going down.

This is the placeholder build: plain cream-and-tan art while the theme, host friend and name are chosen.

## Playing

- **Tap a square**, then a number. Tap it again to switch between its across and down runs.
- **Tap a clue** to jump to its run and see every set of numbers that makes its total. Sets the
  numbers already in the run rule out are crossed out, and the helper says which numbers every set left shares.
- **Notes** pencil in maybe-numbers; placing a number clears it from the notes in both its runs.
- **Undo**, **Erase**, **Restart**.
- **Hint** fills in one square that logic forces, and says why (for example, "4 across can only use
  1 or 3, 7 down can only use 1, 2 or 4, so it's 1"). If a number on the board is wrong, it points at that first.
- **Check** circles any wrong numbers for a moment. No penalty.
- A clue turns green when its run is complete and right, and red if its run adds up to too much.
- Keys: 1–9, Shift + number or N for notes, arrows, Tab to switch direction, Backspace, Ctrl+Z.

## Puzzles

Endless only: a fresh puzzle each time, 6 × 6 to 12 × 12, Easy, Medium or Hard. There is no menu screen
(2026-12-30): the game opens straight into the last kind played, and the size and difficulty pills stay at the top
while you play. A tap opens that kind's puzzle where you left it, or a fresh one; New makes a fresh one (asking
first if you've started).

Board sizes count the clue row and column (a 6 × 6 board has 5 × 5 squares to fill).

## How the puzzles are made (`js/engine.js`)

1. A random shape with 180° symmetry, where every white square is in an across run and a down run of 2 or more.
2. A random fill with no repeats in any run; the clues come from the fill.
3. A logic solver tries to solve it with the techniques the difficulty allows:
   - **Easy:** combinations only (a run may only use digits from the sets that make its total).
   - **Medium:** also every way to fill a run (hidden singles and pairs inside a run).
   - **Hard:** also block sums (take a rectangle: its whole across sums minus its whole down sums is the total of the
     few squares left over), and it must need plenty of the Medium steps or a block sum.
   Reaching a full board this way proves there is exactly one answer, and that there is always a certain next move.
   Since 2026-12-31 there is no "what if" (guessing) level: Jaime found Hard too hard exactly when no move was certain.
   Kept Hard puzzles from before that logic can't finish are let go unless started (`logicOK` in `game.js`).
4. If it gets stuck, a search looks for a second answer and changes one square where the two differ,
   choosing the digit that leaves the fewest number sets; if it's unique but still stuck (it would need a guess), it
   changes a square logic couldn't reach. Repeat until it's unique and needs exactly the wanted techniques.
   Each try gets 6 s in the worker; after 12 s Hard takes any logic-only puzzle past Easy (never a guessy one).

This runs in a Web Worker (`js/worker.js`), and one puzzle is kept ready for each size and difficulty you use.
`tools/check.html?n=200` (served over http) makes `n` puzzles per size and difficulty and proves each one has exactly
one answer.

## Files

- `index.html`, `css/style.css`: the page. Theme colours are the first block of `style.css`.
- `img/wallpaper.svg`, `js/scene.js`: the teahouse behind the game (glow-up 10): the coin-lattice wallpaper, and a tea shelf, moon window and lanterns placed only in open wall (props from `house/js/props.js`).
- `js/art.js`: the display name, tagline and placeholder drawings (one place to re-theme).
- `js/engine.js`: board, solver, generator, hints.
- `js/game.js`: the size and difficulty pills, saving, input, helper, hint, check, win.
- `js/sound.js`: sounds made with Web Audio. `js/house-kit.js`, `js/house-icons.js`, `css/house-frame.css`: shared house pieces.

No build step: serve the folder from any web server.
