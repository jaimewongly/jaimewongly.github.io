# Big Top Meadow

A cozy Tents (Tents and Trees) logic puzzle with little striped big-top tents, ticket-stub clues,
Pip the seal and a circus train (with a clown bear) for the win.

Play: https://jaimewongly.github.io/big-top-meadow/

## Rules

- Every tree gets its own tent, right next to it: up, down, left or right. One tree, one tent.
- Tents never touch each other: not side by side, and not even corner to corner.
- The tickets outside the board say how many tents are in each row and column.

Four sizes (6×6, 8×8, 10×10, 12×12), each in Easy, Medium and Hard: 40 puzzles each, 480 in all. Every puzzle
has exactly one answer and can be solved by logic alone, with no guessing.

## Playing

- **Tap** a square to pitch or take down a tent.
- **Long-press** or **right-click** for grass (a "no tent here" note). Right-click acts once, on press.
- **Drag** to paint grass across many squares. A drag goes straight along one row or column, and one that starts on grass erases grass instead.
- Keyboard: arrow keys move, `Space`/`Enter`/`T` tent, `G` grass, `Backspace` clear, `Ctrl+Z` undo.
- Settings: **Auto-grass** (off to start; fills the rest of a finished row or column with grass),
  **Show mistakes** (tickets go green when right and red when over, touching tents go pink), **Sound**.
- Undo, restart, a timer, best times per size and level, and saved progress, all in the browser (`localStorage`
  key `circus-tents.v1`).
- Sounds are made in code with the Web Audio API (`js/sound.js`): a pop for a tent, a rustle for grass, a chime when
  a ticket turns green, a low boop when tents touch, popcorn pops, a calliope waltz and train chuffs for the win.
- Respects reduced motion: no burst or train, just a gentle card.

## Endless mode

Tap **∞ Endless** for a brand-new show every time, at any size and difficulty. `js/gen.js` is a
line-for-line port of `tools/build_puzzles.py` (same layouts, same graded logic solver, same
exhaustive one-answer check), so Endless puzzles follow the same rules as the curated 480.
It makes a puzzle in a few milliseconds, even 12×12 Hard. Endless keeps its own saved game,
best times and count. `tools/check_gen.html` re-grades the curated bank with the JavaScript solver
(all 480 must match) and times fresh puzzles:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/check_gen.html?per=40&gen=20"
```

## How the puzzles are made

`tools/build_puzzles.py` makes random tree and tent layouts and keeps one only if a human-style logic solver
can finish it using its level's techniques, and the next-easier solver can't:

- **Easy:** squares with no tree next to them are grass; everything around a tent is grass; full rows and
  columns; a tree with only one free square.
- **Medium:** pairing tents with trees (a tent next to only one free tree belongs to it, and a square next to
  only trees that already have tents is grass); a square touching every choice a tree has is grass.
- **Hard:** line logic over every way to finish a row or column, the same for two neighbouring lines together,
  and two trees that share the same two free squares.

The solver only makes sure moves: no guessing, no trying things out. A separate exhaustive search then checks
there is exactly one answer. `tools/check_puzzles.py` re-checks the whole bank (6×6 also by plain brute force):

```
python tools/build_puzzles.py 40
python tools/check_puzzles.py
```

## Art

All art is drawn in code as small SVGs in `js/art.js`, in Jaime's flat retro chibi style: flat colours, one
warm-brown outline, dot eyes and pink cheeks. `tools/style-sheet.html` shows every piece.

Plain HTML, CSS and JavaScript, no build step. To play locally, serve the folder
(`python -m http.server 8233 --bind 127.0.0.1`) and open http://127.0.0.1:8233/.
