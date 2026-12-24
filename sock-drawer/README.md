# Sock Drawer

A cozy Norinori logic puzzle. Help Tumble the raccoon sort the laundry.

**Play it here: https://jaimewongly.github.io/sock-drawer/**

The rules:

- every drawer gets exactly **2 socks**
- every sock sits right **next to its partner** (a pair)
- two pairs never **touch side by side** (corners are fine)

Tap a square for a sock, tap again for a dot, again to clear. Drag to paint several. Right-click
(or shift-click) places a dot. On a keyboard: arrows move, space cycles, `x` places a dot, `z` undoes,
`h` hints.

## Modes
- **Laundry days**: 30 hand-picked puzzles from 6×6 up to 10×10.
- **Endless basket**: freshly made puzzles in 6×6, 8×8 or 10×10, Gentle, Tricky or Tough.
- **Daily sock**: one 8×8 puzzle a day, the same for everyone.

## How it works
- `js/norinori.js`: the solver, grader and generator. Every puzzle is checked to have exactly one
  answer. The grade counts how many "what if" steps a solver needs on top of the basic rules.
- `js/worker.js` makes endless puzzles off the main thread; one is always made in advance.
- `js/levels.js`: the 30 curated puzzles (made once with the same generator).
- `js/art.js`: all drawings (socks, pegs, drawers, Tumble), made in code as SVG.
- `js/audio.js`: sounds made with Web Audio, tuned to the shared volume standard.
- `tools/style-sheet.html` and `tools/shots.html` render the style sheet and screenshots.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any static server.
