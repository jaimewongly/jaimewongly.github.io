# Lantern Festival

A cozy Light Up (Akari) logic puzzle. Hang sleepy paper lanterns until every square glows.

- Place lanterns in the squares so that every square is lit.
- A lantern lights its whole row and column until a wall blocks it.
- No two lanterns may shine on each other.
- A numbered wall has exactly that many lanterns right next to it (up, down, left, right).
  Lanterns anywhere else are free, and walls without a number have no rule.

Endless only (house rule, 2026-12-27: games that make their own puzzles have no ready-made sets): pick a size,
7×7, 10×10, 12×12 or 14×14, and a difficulty, Easy to Hard, and a brand-new puzzle is made in your browser every
time. Every puzzle has exactly one answer and can be solved by logic alone, with no guessing.

## Playing

- Tap a square to hang or take down a lantern. Long-press (or right-click) for a "no lantern" dot;
  keep holding and drag to dot several squares. A drag goes straight along one row or column.
- Keyboard: arrow keys move, `Space`/`Enter` lantern, `D` dot, `Ctrl+Z` undo.
- Lit squares glow as you go. Two lanterns that see each other turn pink; numbers turn green when they
  have exactly enough lanterns and red when they have too many (Settings can turn this off).
- Undo, Restart (undoable), a timer, best times and a count per size and difficulty, and saved progress for each.
- Soft Web Audio sounds (`js/sound.js`, no sound files): a paper "pomf" and warm chime for a lantern,
  a tick for dots and undo, a low boop for a new mistake, and a twinkly firework win. Saved Sound toggle.
- At the win a wave of light ripples out from the last lantern, sky lanterns float up and fireworks pop.
  With reduced motion it simply shows the result card.
- A six-step animated how-to opens the first time, and from the ? button.

## How the puzzles are made

`js/engine.js` holds the rules, a step-by-step logic solver and the generator.

1. Scatter walls (with 180° symmetry), then hang lanterns at random until everything is lit.
2. Number every wall from that answer, then take numbers away one at a time, keeping each removal only if
   the logic solver can still finish the puzzle with the techniques its difficulty allows:
   - **Easy:** a lantern rules out every square it shines on; full numbers rule out their other neighbours;
     a number that needs all its free neighbours gets them; a dark square with only one possible light gets it.
   - **Medium:** also "would darken" (a square that sees every possible light of some dark square can't hold a
     lantern) and "corner squeeze" (a square that sees too many of a number's free neighbours can't hold one).
   - **Hard:** also "number meets dark square" and "shared neighbours" (two numbers counted together).

   The solver only makes certain moves. It never guesses, tries things out or backtracks.
3. Keep the puzzle only if it really needs its level (Medium and Hard can't be finished by the easier solver),
   and an exhaustive search (independent of the logic solver) finds exactly one answer.

`js/worker.js` runs this in a Web Worker, so the page never freezes; it makes the next puzzle while you play,
so "New puzzle" is instant. 14×14 Hard takes about a second the first time.

## Art

Everything is drawn in code as flat SVG in `js/art.js`, in a flat retro chibi style: flat colours, one warm-brown
outline, dot eyes and pink cheeks. `tools/style-sheet.html` shows the pieces and the win;
`tools/colour-options.html` shows the square colours that were compared ("Warm cream" was chosen).

## Lantern Manor (the spooky look, 2026-12-31)

A switch at the right end of the New + difficulty row (house rule "Theme toggles") turns the festival into
Lantern Manor: a candlelit teal parlour where walls are old furniture with paper number tags, lamps are brass
chambersticks, lit squares are a rug with a diamond, and faint ghosts hide in the dark squares (shutting their eyes
next to the light). The room below has a grandfather clock, a moon window and a ghost asleep in the fireplace.
`js/manor.js` draws it all; art.js's `wall()` and `lantern()` hand over to it while `Art.theme` is `'manor'`.
The first visit opens the festival; after that the last pick (`settings.theme` in the save). The puzzle, saves and
the festival's win are unchanged. The manor's win: the last candle catches, a wave of light rolls across the board,
the windows glow gold, then the ghosts float out the moon window one by one, the last one waving from the sill.

Plain HTML, CSS and JavaScript, no build step. Play locally with `python -m http.server` in this folder.
