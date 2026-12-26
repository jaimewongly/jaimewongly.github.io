# Breezy Blimp

A Masyu loop logic puzzle: steer a little blimp round one loop through the clouds. Play it at https://jaimewongly.github.io/masyu/

Draw one loop through the middles of the squares that passes through every cloud:
- **White clouds:** go straight through, then turn in the square just before or just after (or both).
- **Rain clouds:** turn on the cloud, then go straight for two squares both ways.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any web server.

## Playing
- **Endless only** (2026-12-27, like Little Constellations): a fresh puzzle every time at 6×6, 8×8 or 10×10 and Easy, Medium or Hard; the top holds just those two pickers.
- Drag from square to square to draw. Drag over a line, or back the way you came, to rub it out.
- Tap between two squares to cycle: line, "no line here" mark, empty.
- Undo, Restart (undoable), Hint (points out a wrong line, or adds one correct piece), timer and best times.
- Settings: sound, and "Show rule breaks" (broken clouds and three-way splits glow pink; happy clouds glow green).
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

## Theme: the blimp flight path
A little smiling blimp follows a dotted trail through the sky. When the loop is finished it sails a victory lap
(each cloud hops as it passes), then keeps cruising slowly round while you admire it.
All of the look is kept in one place:
- `js/art.js`: the display name (`ART.NAME`, the one constant), tagline, piece names, colours, and the cloud, trail, blimp and ornament drawings.
- `css/style.css` `:root`: the page colours.
- `index.html` `<head>`: the link-preview title and description, and the tab icon (update these with the name).
