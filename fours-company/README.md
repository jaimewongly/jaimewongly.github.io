# Four's Company

A cozy word-grouping puzzle game for the browser. Sixteen words hide four secret groups of
four: find them all before you run out of hearts. Over sixty puzzles to play, with new ones added now and then.

**Play it:** https://jaimewongly.github.io/fours-company/

## How to play

- Tap four words you think belong together, then press **Submit**.
- Get it right and the group turns into a coloured bar with its name.
- Watch out for words that seem to fit more than one group!
- You have **6 mistakes** (candle-lamps; it was 4 until 2026-12-30). If three of your four words belong together, you'll see "So close!"
- Group colours show how tricky they are: **Amber** (easiest), **Sage**, **Blue**, **Rose** (trickiest).
- At the end, **Copy my result** copies a little colour grid of your guesses to paste to friends.
- **Shuffle** mixes the words up, **Deselect all** clears your picks. On a keyboard, Enter submits.

Progress is saved in your browser, so you can stop halfway through a puzzle and come back.

## Adding a new puzzle

All the puzzles live in [`puzzles.json`](puzzles.json). To add one, copy a whole puzzle block
(from `{` to `}`), paste it after the last one with a comma in between, and change the words:

```json
{
  "title": "My new puzzle",
  "by": "Jaime",
  "date": "2026-12-25",
  "groups": [
    { "name": "Easiest group (Peach)", "words": ["ONE", "TWO", "THREE", "FOUR"] },
    { "name": "Mint group",            "words": ["...", "...", "...", "..."] },
    { "name": "Sky group",             "words": ["...", "...", "...", "..."] },
    { "name": "Trickiest group (Berry)", "words": ["...", "...", "...", "..."] }
  ]
}
```

- List the groups **easiest first**; the order sets their colours.
- The title stays hidden while someone plays (they just see "Puzzle #2"), and is revealed when
  they finish, so it can be a fun hint-y name.
- Each puzzle needs exactly 4 groups of 4 words, and no word can be used twice.
- Words show in capitals whatever way you type them.
- `"by"` is optional: with it, the puzzle shows a byline ("by Jaime"); without it, no byline.
- Then check it for typos:

  ```
  python tools/check_puzzles.py
  ```

The game shows the puzzles in the picker in the same order as the file, and you can link straight
to one with `#` and its number, e.g. `.../fours-company/#2`.

## How it's made

- Plain HTML, CSS and JavaScript, no build step and no framework.
- Sounds are made on the fly with the browser's Web Audio synthesizer, so there are no audio files.
- Long words shrink (or split over two lines) to fit their tiles on small phones.

## Running it locally

The game loads `puzzles.json`, so it needs a little web server rather than opening the file directly:

```
python -m http.server 8141
```

then open http://localhost:8141.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Game design and look by Jaime. Puzzles #1 and #2 were written by Jaime.
