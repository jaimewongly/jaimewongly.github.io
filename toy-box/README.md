# Tiki Getaway

A sliding-block escape puzzle in a bamboo tiki box. Play it at https://jaimewongly.github.io/toy-box/

Slide the coconut and carved-wood blocks along their length (long-ways blocks go left and right, tall ones go up
and down) to clear a path, so the fierce little tiki mask gets away through the gap in the right-hand side of the box.

- Endless only (house rule, 2026-12-27: games that make their own puzzles have no levels): pick Easy, Medium or Hard
  at the top and a fresh puzzle is carved every time by a Web Worker (`js/maker.js`). Easy is 6 to 9 moves, Medium
  10 to 17, Hard 18 and up, and every one is checked solvable.
- The next puzzle is carved while you play this one. Carving can take a few seconds (Hard, on a phone), so if none is
  ready yet a board from `js/levels.js`, a bank of 300 ready-carved puzzles (Easy 4 to 9 moves), opens at once instead.
- Each puzzle shows the fewest moves possible; get out in that many for a "Perfect!".
- Drag to slide, Undo, Restart (can be undone), and Hint (shows the best next move).
- Progress saves on the device, including a half-finished board.

## How the puzzles are made
`js/maker.js` and `tools/make-levels.html` (which made the ready-carved bank) both use `js/engine.js`:
1. Scatter some blocks at random (never long-ways across the exit row, where they could never get out of the way).
2. Explore every position those blocks can reach, then search backwards from every "tiki mask is out" position.
   This gives the fewest moves for each position, and the hardest one within the difficulty's range is chosen.
3. Take away any block the puzzle doesn't need, then solve it again from scratch to check the move count.

Open `tools/make-levels.html?check` to re-solve every puzzle in the bank, `js/levels.js`.

## Art
All of the look is kept in one place:
- `js/art.js`: the display name (`ART.NAME`, the one constant), tagline, colours, and the box, coconut and wood blocks, the six tiki masks (one per puzzle, in turn) and ornament drawings.
- `css/style.css` `:root`: the page colours.
- `index.html` `<head>`: the link-preview title and description, and the tab icon (update these with the name).
