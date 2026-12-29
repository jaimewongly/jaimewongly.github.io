# Hamster Tubes

A calm tube-turning puzzle for the Cozy Arcade. Tap the play-tube tiles to turn them until every
hamster house joins the snack bowl in one big run: every tube used, no loops, no open ends.
Tubes joined to the bowl fill with a honey tint and the hamsters wake up. When it's solved, the
hamsters scurry through the tubes to the bowl and munch.

Play it: https://jaimewongly.github.io/hamster-tubes/

- **Endless only** (2026-12-27, like Little Constellations): a fresh puzzle every time at Easy (5×5), Medium (7×7) or Hard (9×9; 7 wide by 8 tall on a phone, where 9×9 was hard to press, 2026-12-29); the top holds just the difficulty. No timer.
- **Every puzzle has exactly one answer.** `js/engine.js` grows a random tree from the bowl (no tile
  joined on all four sides), then a solver checks it. If a second answer turns up, the generator
  swaps one tube from that answer into the tree and checks again. A second, looser check
  (`solveHomes`, 2026-12-27) makes sure no other turning joins every house to the bowl either, even
  one that leaves tubes over, so "all homes joined" always means solved. Stubborn boards are grown
  afresh. The win also accepts any board where every tile is joined and no tube is left open.
- Press and hold (or right-click) to pin a tile. Undo, Restart and Hint (turns one tile for you).
- Works offline (network-first service worker) and saves your progress.

Files: `js/art.js` holds all the drawings and the display name, `js/engine.js` the puzzle maker and
solver, `js/game.js` the play, `css/style.css` the colours. `tools/` has screenshot helpers
(`mock.html` sets up a half-joined board, `phone.html` frames the game at 375 × 812, `art.html` shows
the pieces large, `bench.html` times the generator).
