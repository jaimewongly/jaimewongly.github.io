# Masyu (working name)

A Masyu loop logic puzzle. Play it at https://jaimewongly.github.io/masyu/

Draw one loop through the middles of the squares that passes through every bead:
- **White beads:** go straight through, then turn in the square just before or just after (or both).
- **Black beads:** turn on the bead, then go straight for two squares both ways.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any web server.

## Playing
- **Endless** (6×6, 8×8, 10×10; Easy, Medium, Hard) and **Daily** (one 8×8 Medium puzzle a day, with a streak).
- Drag from square to square to draw. Drag over a line, or back the way you came, to rub it out.
- Tap between two squares to cycle: line, "no line here" mark, empty.
- Undo, Restart (undoable), Hint (points out a wrong line, or adds one correct piece), timer and best times.
- Settings: sound, and "Show rule breaks" (broken beads and three-way splits glow pink; happy beads glow green).
- Progress is saved in the browser, and the game works offline (network-first service worker, `sw.js`).

## How the puzzles are made (`js/engine.js`)
1. Grow a random blob of squares; its outline is a random loop.
2. Put a bead everywhere the loop allows one. If the solver finds a second loop that fits those beads,
   switch to that loop: it fits every bead so far and allows new beads the first loop breaks, so the
   set only grows. Repeat until the answer is unique.
3. Take beads away while the puzzle stays solvable at the chosen level, then put some back on gentler levels:
   - **Easy:** the bead rules alone, plus extra beads.
   - **Medium:** also one-step "what if I drew this line?" reasoning.
   - **Hard:** fewest beads; still exactly one answer (checked by a full search).
4. A final full search confirms exactly one answer.

Puzzles are built in a Web Worker (`js/worker.js`), usually in well under half a second.
`tools/check.html` re-checks generated puzzles with a much bigger search: each must have exactly one answer.

## Theme (to come)
The theme is still being chosen (chunky beads, flower lei or blimp route). All of the look is kept in one place:
- `js/art.js`: the display name (`ART.NAME`, the one constant), tagline, piece names, colours, bead and ornament drawings.
- `css/style.css` `:root`: the page colours.
- `index.html` `<head>`: the link-preview title and description (update these with the name).
