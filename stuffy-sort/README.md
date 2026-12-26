# Stuffy Sort

A cozy sorting puzzle from Jaime's arcade. The arcade friends are plushies, and each shelf in the bookcase has its own house rules carved into the wood: "bears only", "no bow ties", "exactly 1 hat". Seat every plushie so each shelf is happy. There is exactly one way to do it.

It's a little like packing, and a little like sorting. No timer, no move limit, free undo, and hints that point to the plushie with only one possible home.

The puzzle engine is `js/engine.js`: traits, shelf rules, exact solver, step-by-step grader, seeded generator.

- Design: [docs/design.md](docs/design.md)
- Plain HTML, CSS and vanilla JS, mobile first, and it works offline.

## Play

https://jaimewongly.github.io/stuffy-sort/

Tap a plushie, then a seat (or drag it). Drop one plushie onto another to swap them; tap a seated plushie to send it
back to the toy bin. Endless only (house rule, 2026-12-27: games that make their own puzzles have no numbered packs):
pick Easy, Medium or Hard and each puzzle is made fresh in the browser by the generator (a few milliseconds; Hard
about a tenth of a second at most), each with exactly one answer. Plushie drawings are baked into `js/plushies.js` from `tools/plush-src` (bow-tie colour is swapped in).
