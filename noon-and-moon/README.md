# Noon & Moon

A cozy sun-and-moon logic grid with a smiling chibi sun and a sleepy chibi moon.

Fill every square with a sun or a moon:

- no more than two of the same next to each other in a row or column
- every row and column has as many suns as moons
- no two rows are the same, and no two columns are the same

Endless only (house rule, 2026-12-27: games that make their own puzzles have no ready-made sets): pick a size,
6×6, 8×8, 10×10 or 12×12, and a difficulty, Easy to Hard, and a brand-new puzzle is made in your browser every
time. Every puzzle has exactly one answer and can be solved by logic alone, with no guessing needed.

## Playing

- Tap a square to cycle sun → moon → empty. Long-press or right-click to go the other way.
- Keyboard: arrow keys move, `S` sun, `M` moon, `Space` cycles, `Backspace` clears, `Ctrl+Z` undoes.
- Rule breaks are gently highlighted (this can be turned off in Settings).
- Your progress, timer, and best times and a count per size and difficulty are saved in the browser.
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
3. Keep the puzzle only if it actually needs its difficulty's hardest technique, and an exhaustive search
   finds exactly one answer.

The game runs this in the page (`Binairo.generate`); even 12×12 Hard takes well under a second.

## Art

All art is drawn in code as small SVGs in `js/art.js`, in a flat retro chibi style: flat colours, one warm-brown
outline, dot eyes and pink cheeks. `tools/style-sheet.html` shows the pieces, tiles and the win sweep.

Plain HTML, CSS and JavaScript, no build step.
