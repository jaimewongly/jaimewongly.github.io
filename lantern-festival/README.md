# Lantern Festival

A cozy Light Up (Akari) logic puzzle. Hang sleepy paper lanterns until every square glows.

- Place lanterns in the squares so that every square is lit.
- A lantern lights its whole row and column until a wall blocks it.
- No two lanterns may shine on each other.
- A numbered wall has exactly that many lanterns right next to it (up, down, left, right).
  Lanterns anywhere else are free, and walls without a number have no rule.

Four sizes (7×7, 10×10, 12×12, 14×14), each in Easy, Medium and Hard: 30 puzzles per set, 360 in all.
Every puzzle has exactly one answer and can be solved by logic alone, with no guessing.

## Playing

- Tap a square to hang or take down a lantern. Long-press (or right-click) for a "no lantern" dot;
  keep holding and drag to dot several squares. A drag goes straight along one row or column.
- Keyboard: arrow keys move, `Space`/`Enter` lantern, `D` dot, `Ctrl+Z` undo.
- Lit squares glow as you go. Two lanterns that see each other turn pink; numbers turn green when they
  have exactly enough lanterns and red when they have too many (Settings can turn this off).
- Undo, Restart (undoable), a timer, best times per size and difficulty, and saved progress for each set.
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
3. Keep the puzzle only if it really needs its level (Medium and Hard can't be finished by the easier solver).

`tools/build.html` makes the bank in `js/puzzles.js` and re-checks every puzzle with an exhaustive search.
`tools/check_puzzles.py` checks them all again, independently of the JavaScript (360/360 have one answer):

```
chrome --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/build.html?count=30"
python tools/check_puzzles.py
```

## Endless mode

Tap **∞ Endless** for a brand-new puzzle every time. `js/worker.js` runs the same generator and the
same three checks as `tools/build.html` (solves at its level, not at the easier one, exactly one
answer by exhaustive search) in a Web Worker, so the page never freezes; it makes the next puzzle
while you play, so "New puzzle" is instant. 14×14 Hard takes about a second the first time.
Endless keeps its own saved game, best times and count.

## Art

Everything is drawn in code as flat SVG in `js/art.js`, in a flat retro chibi style: flat colours, one warm-brown
outline, dot eyes and pink cheeks. `tools/style-sheet.html` shows the pieces and the win;
`tools/colour-options.html` shows the square colours that were compared ("Warm cream" was chosen).

Plain HTML, CSS and JavaScript, no build step. Play locally with `python -m http.server` in this folder.
