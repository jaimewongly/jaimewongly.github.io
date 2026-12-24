# Little Constellations

A Hashi bridges logic puzzle. Play it at https://jaimewongly.github.io/little-constellations/

A bridges logic puzzle (Hashiwokakero). Join the numbered islands with straight
bridges: up to two between a pair, no crossings, each island's number is how many
bridges touch it, and every island ends up in one connected group.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any web server.

## Playing
- Sizes 7×7, 9×9, 11×11, 13×13; Easy, Medium and Hard. Every puzzle is new.
- Drag from an island towards a neighbour to add a bridge (0 → 1 → 2 → 0). Tap a bridge to do the same.
- Gold star = all its lines; pink = too many. Undo, Restart (undoable), Show group.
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

## Look: Constellations (Dusk palette)
Stars are the islands and glowing lines are the bridges, on a navy night sky with twinkling
background stars and a chibi moon mascot (flat retro chibi house style, warm brown outline).
To-do stars are lavender, finished stars turn gold with a soft glow, and stars with too many lines turn pink.

When a puzzle is solved, the lines light up one by one across the network, a shooting star
streaks past (skipped for reduced motion), and the constellation gets an optional cute name
("The Sleepy Teacup"), with a reroll button, a text box to rename it, or no name at all.
Every solved puzzle is kept in the **Star Chart**: thumbnails with names, size, difficulty, time and date.
Name suggestions can be turned off there.

Gentle sounds come from `js/sound.js` (Web Audio, no files): a glassy ting for a line (higher for a
double), a soft fade when one is removed, a tiny bell when a star turns gold, a low boop for a blocked
crossing or too many lines, a rising twinkle and a shooting-star whoosh on the win, and a chime when
naming. The speaker button turns sound on or off (saved; on by default).

Everything visual is in `css/theme.css` (colours, fonts, star size, line thickness and spacing, in
cell units) and `js/theme.js` (star, line, sky and moon drawing). Names come from `js/names.js`.

## Saved data
Everything is saved in the browser under one localStorage key, `hashi-bridges.v1` (kept from the
game's working name so earlier progress carries over). It holds settings, games in progress, best times
(`best`, keyed like `9-medium`) and the Star Chart (`chart`, newest first).
