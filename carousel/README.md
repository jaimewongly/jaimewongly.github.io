# Merry Rounds

A cozy rainbow carousel puzzle for Jaime's Cozy Arcade. Little carousel horses on striped poles ride the bands of a
rainbow under a striped awning. Swipe along a band to slide its horses round (one leaving an end comes back in at the
other), or swipe a horse outwards to move its whole ray out one band (the outside horse comes back in at the bottom).
Make the rainbow: every band one colour.

Play: https://jaimewongly.github.io/carousel/

- **Engine** (`js/engine.js`): rainbow boards (`rb3x4` = 3 bands of 4 horses, and so on). Every band and every ray is
  a loop. A move is one swipe, so sliding a band two spots counts once. A two-way shortest-path search gives the
  "fewest swipes". Every puzzle is a scramble of the finished rainbow, so it can always be solved.
  (The older overlapping-carousel shapes are still in the engine, unused.)
- **Play:** endless only (house rule, 2026-12-27: games that make their own puzzles have no levels). Pick a difficulty
  at the top and a fresh puzzle is made every time: Easy (3 bands × 4 in red, yellow and blue, 2–3 swipes; the very first puzzle just 1–2, to
  teach), Medium (3 × 6, 4–5) and Hard (4 × 5, adds the blue band, 6–8).
- **Controls:** swipe the rainbow, or tap a horse and use the band (left/right) and ray (in/out) arrows under the
  board; arrow keys too. Undo, Restart, and Hint (an arrow on the board for the first swipe of a shortest answer;
  if you've wandered far, the quickest way back onto a known route).
- **No stars** (since 2026-12-30): the win ribbon shows a check and the swipe count; the fewest is only used by Hint.
- **Art:** name, colours and the horse drawing live in `js/art.js`; page colours at the top of `css/style.css`.
  The fairground sky's clouds, bunting and balloons are placed round the real layout by `js/sky.js`.
  The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
