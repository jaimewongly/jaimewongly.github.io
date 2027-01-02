# Flea Market

Mahjong solitaire at an evening flea market (it was called Tile Garden until January 2027; the folder, the address and the saves keep the old name). Tap two **free** boxes with the same find to take them (a box is free when nothing sits on top of it and its left or right side is open), and clear the table to light the market up, string by string.

**Play it:** https://jaimewongly.github.io/tile-garden/

- Four layouts from easy to hard (Table, Stall, Wagon, Big Tent), each dealt fresh and at random every time: endless, no daily (house rule, 2026-12-27: games that make their own puzzles are endless only)
- Every deal can be cleared: deals are built by playing the board forward, so there's always a way through
- Hints, unlimited undo, and shuffles when you're stuck
- 54 finds, each in its own colour of box, all drawn in code (no image files)

Plain HTML, CSS and JavaScript. The finds are in `js/finds.js`, the boxes and the market in `js/market.js`, deals and the solver in `js/deal.js`, sounds made with the Web Audio API in `js/sound.js`. The title is written only in `index.html`.

`js/art.js` is the old Tile Garden art. This game no longer loads it, but the racer and the dress-up build do, so keep it. `picker.html`, `js/art-*.js` and `tools/` are from the old look too.
