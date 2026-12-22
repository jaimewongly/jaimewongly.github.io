# Merry Rounds (working name)

A cozy carousel spinning puzzle for Jaime's Cozy Arcade. Two or three round carousels overlap, so some horse
spots are shared. Spinning a carousel carries the horses on its shared spots into its neighbour. Spin them until
every horse stands at the pole wearing its own colour (gold horses belong on the shared spots).

Play: https://jaimewongly.github.io/carousel/

- **Engine** (`js/engine.js`): board shapes (two carousels of 8, three of 6, two of 12, three of 12 in a triangle),
  spinning, and a two-way shortest-path search. Every puzzle is a scramble of the finished board, so it can always
  be solved, and its "fewest spins" is the true shortest answer found by the solver.
- **Modes:** 30 numbered levels (`js/levels.js`, made by `tools/make-levels.html`) and Endless in Easy (two carousels
  of 8, 3–5 spins), Medium (three carousels of 6, 5–7) and Hard (three carousels of 12, 10–13).
- **Controls:** drag a carousel round, or the arrow pair for each carousel under the board; keys 1–3 pick a carousel
  and the arrow keys spin it. Undo, Restart, and Hint (the first spin of a shortest answer; if you've wandered far,
  the quickest way back onto a known route).
- **Stars:** three for the fewest spins, two for a few more, one otherwise.
- **Difficulty check:** `tools/difficulty.html` makes puzzles in each band and reports how often simple strategies
  solve them.
- **Art:** PLACEHOLDER. Name, colours and the horse drawing live in `js/art.js`; page colours at the top of
  `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
