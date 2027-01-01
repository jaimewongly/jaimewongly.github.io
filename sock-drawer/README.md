# Sock Drawer

A cozy Norinori logic puzzle. Help Tumble the raccoon sort the laundry.

**Play it here: https://jaimewongly.github.io/sock-drawer/**

The rules:

- every drawer gets exactly **2 socks**
- every sock sits right **next to its partner** (a pair), in the **same drawer** (house rule since 2026-12-27:
  a pair never stretches across two drawers)
- two pairs never **touch side by side** (corners are fine)

Tap a square for a sock, tap again for a dot, again to clear. Drag to paint several. Right-click
(or shift-click) places a dot. On a keyboard: arrows move, space cycles, `x` places a dot, `z` undoes,
`h` hints.

## Puzzles
Endless only: freshly made puzzles in 6×6, 8×8 or 10×10, Gentle, Tricky or Tough. There is no menu screen
(2026-12-30): the size and difficulty pills stay at the top while you play. A tap opens that kind's own puzzle just as
you left it (each size and difficulty keeps one), or a fresh one; New makes a fresh one, asking first if the board has
socks or dots on it. The red mix-ups switch lives in Settings.

## How it works
- `js/norinori.js`: the solver, grader and generator. Every puzzle is checked to have exactly one
  answer. The grade counts how many drawer-counting steps a rules-only solver needs (no "what if" guessing).
- `js/worker.js` makes endless puzzles off the main thread; one is always made in advance.
- `js/art.js`: all drawings (socks, pegs, drawers, Tumble), made in code as SVG.
- `js/audio.js`: sounds made with Web Audio, tuned to the shared volume standard.
- `tools/style-sheet.html` and `tools/shots.html` render the style sheet and screenshots.

Plain HTML, CSS and JavaScript. No build step: open `index.html` through any static server.
