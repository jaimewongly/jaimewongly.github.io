# Snowfall Stars

A cozy Star Battle logic puzzle. Place puffy ice stars in the frosted panes of a cabin window:
one star in every row, every column and every colour patch (two on the big 10×10 windows),
and stars never touch, not even corner to corner. Fill it and the whole window glows warm while snow falls,
and Pudding the polar bear cheers.

- Endless only (house rule, 2026-12-27: games that make their own puzzles have no levels or daily): pick a size,
  5×5, 6×6 and 8×8 with one star or 10×10 with two, and a difficulty, easy, medium or hard, and a fresh window is
  made every time in a Web Worker and checked to have exactly one answer; the next one is always made ahead.
- 💡 Hint first points out anything that can't be right (touching stars, a full line, a wrong star or dot),
  then places one star. The line under the board explains clashes and, after your first win, gives tips.
- The win takes about 2 seconds; tap anywhere to skip to the card.
- The page is a snowy village (`img/scene.svg`, with two slow puffs of chimney smoke) with little 6-armed snowflakes (`img/flakes.svg`) drifting slowly past, kept clear of the window on wide screens.
- Every puzzle has exactly one answer, found by logic alone (no guessing).
- Tap for a star, long-press or right-click for a "no star" dot, drag to dot lots at once. A drag goes straight along one row or column.
- A string of Christmas bulbs on the frame's top and left rails counts each row and column (lit = the line has its star, red blinking = too many); mistakes and a gentle "no room left" hint can be turned off.
- Plain HTML, CSS and JavaScript; no build step. Sounds are made with the Web Audio API and follow the
  shared loudness standard (main sound about -32, measured with sound-lab's volume-check).

## Tools
- `tools/theme-options.html`: the three looks that were considered (winter frost was picked).
- `tools/style-sheet.html` and `tools/sticker-art.js`: the earlier "Sticker Stars" look, kept for reference.
- `tools/polish-options.html`: the polish round (Puffy stars and corner-drift frost were picked; the mascot, Pudding the polar bear, is `js/pom.js`; he took over from Pom the penguin).
