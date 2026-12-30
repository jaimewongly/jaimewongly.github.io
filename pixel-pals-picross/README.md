# Pixel Pals

A cozy nonogram (picture logic) puzzle game for the browser, made with [Phaser 3](https://phaser.io/).
Each solved grid turns into a little pixel-art picture in full colour: fuzzy monster friends,
snacks, cozy things, a Circus Day set, quick Pocket Pictures (5x5 and 8x8), a Garden Picnic,
a Trail Days set of Western things and fossils, a Museum Wing, a Tea House, Town Seasons,
Arcade Friends (the cast's faces), Around Town and a Snug Corner (97 puzzles so far).

## How to play

- The numbers beside each row and above each column tell you how many squares are filled in
  that line, in order. For example, `3 1` means a group of 3, then at least one gap, then 1.
- **Fill**: click or tap a square. Drag to fill a whole stretch in one go.
- **Mark ✕**: right-click, or switch to the ✕ tool, to mark a square you know is empty.
- Fill a wrong square and it turns into a red ✕ and counts as an "oops". There's no game over.
- When a line is finished its clue fades and the rest of that line is marked for you.
- Keyboard: `X` or `Space` switches tools, `Ctrl+Z` undoes.

Progress is saved in your browser, so you can stop halfway through a puzzle and come back.

## How it's made

- All art is drawn in code. Each picture is a small grid of letters in
  [`js/puzzles.js`](js/puzzles.js), and every letter is a colour from that picture's palette.
  The clues are worked out from the picture itself, so making a new puzzle is just drawing a new grid.
- [`tools/check_puzzles.py`](tools/check_puzzles.py) proves every puzzle can be solved with
  logic alone (no guessing), which also means each one has exactly one answer:

  ```
  python tools/check_puzzles.py
  ```

- **10x10 is the biggest grid.** On a phone the squares of a bigger grid are too small to press
  comfortably (Jaime, 2026-12-30: the old 15x15s were redrawn as 10x10s). The checker fails any
  puzzle bigger than 10x10, so keep new pictures to 5x5, 8x8 or 10x10.

- Sounds are made on the fly with the browser's Web Audio synthesizer, so there are no audio files.
- No build step: it's plain JavaScript files served as a static site.

## Running it locally

Any static web server works, for example:

```
python -m http.server 8137
```

then open http://localhost:8137.

## Credits

- [Phaser 3](https://phaser.io/) game framework (MIT licence), loaded from jsDelivr.
- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Pictures and characters by Jaime, drawn as pixel grids in code.
