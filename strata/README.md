# Strata

Crumble a cliff of rock, free the fossils, rebuild prehistoric skeletons for the museum's Dinosaur Hall.

## How it plays (one endless dig, since 2026-12-31)

- Tap a group of 2 or more touching rocks of one kind: it crumbles, the rock above falls, empty columns close up.
  Points grow steeply with group size (10 x (n - 1)^2). Press and hold a group to see its outline, size and points.
- Every few taps a new row of rock rises from below and pushes the cliff up (the chip under the cliff counts down).
  With no move left, a row rises at once. When a column is full to the top, the cliff caves in and the dig ends.
- Every row risen is a metre down. Every 25 m is a new era: Ice Age, Cretaceous, Jurassic, Triassic, Permian.
  At an era change nothing is reset: every block stays put and recolours in place, kind k becoming the new era's kind k
  (a wave of colour down the cliff), the backdrop scrolls down to the new place, and a small card shows over the top of
  the cliff. Taps carry on throughout. The depth gauge under the era sign counts down and fills up to the next era.
- A fossil drops onto the cliff now and then; dig it down to the bottom row to free it. Specials (gold seam, fault
  line, rockfall, thunder stone, crystal, setting stone, ironstone) are explained in the ? help.
- Clean cliff: dig every block below the dashed bedrock line for a 2,000 jackpot.
- New dig (the button under the cliff) starts at the top or at any era reached; a dig in progress asks first. The
  cave-in card lists the same eras, the top first.
- No hint hand or tips over the board (Jaime 2026-12-31), no stars, no streaks.

## Tuning

`ZONE_M`, `RISE`, `FOS_EVERY`, `SP_ROW`, `START_ROWS` and `CLEAN_BONUS` at the top of `js/game.js`. A robot sim (300
digs per difficulty, half biggest-group, half any-group taps) digs a median 56 m on Easy, 46 m on Medium, 50 m on Hard:
from the top, most Medium digs see 2 or 3 eras.

## Saves

- `strata.found`: the fossil pieces found (creatures.js reads it; the museum too).
- `strata.v1` (v 2): diff, bg, sound, shake, best (per difficulty), cur (each difficulty's dig in progress), deep (the
  deepest era reached, for New dig), taps, helped, freed. Older saves are moved over on load: the opt-in test
  version's `j` (cur, best, deep) becomes the main one; an old layer-by-layer dig is dropped (its era still counts as
  reached). Smoke samples: `tools/smoke/saves/strata/` (old-layers, juice, juice-dig).

## Files

`js/board.js` the rules (no drawing), `js/game.js` the page, `js/scene.js` rocks, specials and backdrops,
`js/bones*.js` + `js/creatures.js` the skeletons, `js/win.js` the skeleton show. Test hooks: `window.__strata`
(state, tap, taps, era, rise, depth, newDig, clean, cave, demoWin, fresh).
