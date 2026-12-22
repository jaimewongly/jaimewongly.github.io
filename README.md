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
- **Modes:** 30 numbered levels (`js/levels.js`, made by `tools/make-levels.html`): 3 bands × 4 at 1–3 swipes, then
  3 × 5, 3 × 6, and 4 × 5 (adds the blue band) up to 8. Endless in Easy (3 × 5, 2–3 swipes), Medium (3 × 6, 4–5) and
  Hard (4 × 5, 6–8).
- **Controls:** swipe the rainbow, or tap a horse and use the band (left/right) and ray (in/out) arrows under the
  board; arrow keys too. Undo, Restart, and Hint (an arrow on the board for the first swipe of a shortest answer;
  if you've wandered far, the quickest way back onto a known route).
- **Stars:** three for the fewest swipes, two for a few more, one otherwise.
- **Art:** name, colours and the horse drawing live in `js/art.js`; page colours at the top of `css/style.css`.
  The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
