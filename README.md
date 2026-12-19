# Bento Sums

A cozy Killer Sudoku game for the browser. Every puzzle is a little bento box of
dotted cages, packed in five flavours from easy to spicy:

| Flavour | Difficulty |
| --- | --- |
| 🍙 Onigiri | Easy |
| 🍳 Tamagoyaki | Medium |
| 🍤 Tempura | Hard |
| 🍜 Spicy Ramen | Expert |
| 🍱 Chef's Special | Master |

Every flavour from Tamagoyaki up has **no givens**: the grid starts empty and there are no
one-square cages, only cage sums. Chef's Special is the hardest grade the generator makes.

**Play it here: https://jaimewongly.github.io/bento-sums/**

## How to play

- Fill the grid so every row, column and 3×3 box has the numbers 1 to 9 once each.
- The dotted shapes are **cages**. The small number in a cage's corner is what its numbers add up to,
  and a number can't repeat inside a cage.
- Every row, column and box adds up to 45, which is the key trick for the harder flavours.
- **Notes** mode pencils in small maybe-numbers. Placing a number tidies that number out of the notes
  around it.
- The **cage helper** lists every way the selected cage's sum can be made, and crosses out the ones
  that no longer fit the numbers you've placed.
- Clashing numbers turn red, a cage's sum turns green when it's done right, and **Undo** goes back as
  far as you like.
- Keyboard: `1`–`9` to fill, `Shift`+number or `N` for notes, arrow keys to move, `Backspace` to erase,
  `Ctrl+Z` to undo.

Progress and best times are saved in your browser. A link like `#hard-3` opens that puzzle directly.

## How the puzzles are made

All the puzzles are original and were made by the tools in [`tools/`](tools):

1. [`killer.py`](tools/killer.py) fills a random solved sudoku, then cuts it into random cages
   (no repeated number inside a cage).
2. A logic solver works through the puzzle the way a person would, with no guessing: single
   candidates, cage combinations, locked candidates, pairs and triples, X-wings, and the 45 rule
   over one or several rows, columns and boxes. If it gets stuck, the generator re-cuts the cages
   around the stuck squares and tries again.
3. Each puzzle is graded by the hardest tricks it needed, then checked again by a separate
   backtracking search that confirms it has exactly one answer.

```
python tools/gen_puzzles.py      # make a fresh set (writes js/puzzles.js)
python tools/check_puzzles.py    # re-check every puzzle
```

The names, emoji and words of the theme are all in [`js/theme.js`](js/theme.js) (colours are the
variables at the top of `css/style.css`), so the game can be re-themed without touching the game code.

## Running it locally

No build step: it's plain HTML, CSS and JavaScript. Any static web server works, for example:

```
python -m http.server 8173
```

then open http://localhost:8173.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Sounds are made on the fly with the browser's Web Audio synthesizer; the onigiri mascot is drawn in SVG.
- Made by Jaime.
