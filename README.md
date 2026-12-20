# Noon & Moon

A cozy Binairo (Takuzu) logic puzzle with a smiling chibi sun and a sleepy chibi moon.

Fill every square with a sun or a moon:

- no more than two of the same next to each other in a row or column
- every row and column has as many suns as moons
- no two rows are the same, and no two columns are the same

Four sizes (6×6, 8×8, 10×10, 12×12), each in Easy, Medium and Hard. Every puzzle has exactly one answer
and can be solved by logic alone, with no guessing needed.

## Playing

- Tap a square to cycle sun → moon → empty. Long-press or right-click to go the other way.
- Keyboard: arrow keys move, `S` sun, `M` moon, `Space` cycles, `Backspace` clears, `Ctrl+Z` undoes.
- Rule breaks are gently highlighted (this can be turned off in Settings).
- Your progress, timer and best times are saved in the browser.
- Soft sounds made with the Web Audio API (`js/sound.js`, no sound files): a warm ting for a sun, a low bloop for a
  moon, a tick to clear or undo, a gentle boop when a rule break appears, a chime when a row or column is finished
  correctly, and a twinkly dusk-to-dawn sweep when you win. Sound can be turned off in Settings.

## How the puzzles are made

`js/engine.js` holds the rules, a human-style logic solver and a generator:

1. Build a random full grid that follows all three rules.
2. Remove clues one by one, keeping each removal only if the logic solver can still finish the puzzle
   using the techniques allowed for that difficulty:
   - **Easy:** pairs, sandwiches, and filling a line that already has all of one symbol.
   - **Medium:** also "line logic": of all legal ways to finish a row or column, cells that are the same in every one.
   - **Hard:** also the rule that no two rows (or columns) may be identical.

   The solver only ever makes certain moves: it never guesses, tries things out or backtracks. So every
   puzzle can be solved by logic alone, one sure move at a time.
3. Keep the puzzle only if it actually needs its difficulty's hardest technique.

`tools/build.html` generates the bank in `js/puzzles.js` (50 puzzles per size and difficulty) and double-checks
every puzzle with an exhaustive search that must find exactly one solution (6x6 and 8x8 also with plain brute force). Run it headless:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/build.html?count=50"
```

## Endless mode

Tap **∞ Endless** for a brand-new puzzle every time. The game runs `Binairo.generate` from
`js/engine.js` with the same checks as `tools/build.html` (solves at its level, not at the easier
one, exactly one answer by exhaustive search). Even 12×12 Hard takes well under a second. Endless
keeps its own saved game, best times and count.

## Art

All art is drawn in code as small SVGs in `js/art.js`, in a flat retro chibi style: flat colours, one warm-brown
outline, dot eyes and pink cheeks. `tools/style-sheet.html` shows the pieces, tiles and the win sweep.

Plain HTML, CSS and JavaScript, no build step.
