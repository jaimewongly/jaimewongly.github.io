# Stuffy Sort

A cozy sorting puzzle from Jaime's arcade. The arcade friends are plushies, and each shelf in the bookcase has its own house rules carved into the wood: "bears only", "no bow ties", "exactly 1 hat". Seat every plushie so each shelf is happy. There is exactly one way to do it.

It's a little like packing, and a little like sorting. No timer, no move limit, free undo, and hints that point to the plushie with only one possible home.

Status: in progress. The puzzle engine is done (`js/engine.js`: traits, shelf rules, exact solver, step-by-step grader, seeded generator). The game screen is next.

- Design: [docs/design.md](docs/design.md)
- Plain HTML, CSS and vanilla JS, mobile first, and it works offline.

## Play

https://jaimewongly.github.io/stuffy-sort/

Tap a plushie, then a seat (or drag it). Drop one plushie onto another to swap them; tap a seated plushie to send it
back to the toy bin. 60 Easy, 60 Medium and 40 Hard puzzles, made ahead with `tools/pack.html`, each with exactly
one answer. Plushie drawings are baked into `js/plushies.js` from `tools/plush-src` (bow-tie colour is swapped in).
