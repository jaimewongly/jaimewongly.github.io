# Tile Garden

A cozy tile-matching solitaire. Tap two matching **free** tiles to pick them (a tile is free when nothing sits on top of it and its left or right side is open), and clear the whole garden to make it bloom.

**Play it:** https://jaimewongly.github.io/tile-garden/

- Four gardens from easy to hard (Seedling, Butterfly, Flowerbed, Pagoda), each dealt fresh and at random every time: endless, no daily (house rule, 2026-12-27: games that make their own puzzles are endless only)
- Every deal can be cleared: deals are built by playing the board forward, so there's always a way through
- Hints from Hazel, unlimited undo, and shuffles when you're stuck
- Two tile sets and four tile colours, all drawn in code (no image files)

Plain HTML, CSS and JavaScript. Art in `js/art.js`, deals and the solver in `js/deal.js`, sounds made with the Web Audio API in `js/sound.js`.
