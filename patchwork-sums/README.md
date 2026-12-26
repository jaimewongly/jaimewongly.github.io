# Teatime Sums

A cozy Killer Sudoku game for the browser, set at the counter of Rosie's tea shop (the shop from Spot of
Tea): the blend's tin, a puzzle book, a plant, a cookie and a steaming china cup. (It was first called
Patchwork Sums; the address keeps that name.) The board is a patchwork: every cage is a stitched patch in
one of four light tints, chosen so cages that touch never match (the tints mean nothing in the puzzle),
with its sum on a small cream tab. The numbers are teal ink. Jingles the bear, in her square glasses and
with a cup of her own, lists the sums a cage can make.
There are five blends, from easy to very hard:

| Blend | Difficulty |
| --- | --- |
| Mint | Easy |
| Chamomile | Medium |
| Lemon | Hard |
| Earl Grey | Expert |
| Matcha | Master |

Every blend from Chamomile up has **no givens**: the grid starts empty and there are no
one-square cages, only cage sums. Matcha is the hardest grade the generator makes.

When you finish, the numbers hop in a sweep across the board, a little cuckoo clock drops in and chimes,
and on the hour its bird springs out with a burst of stars.

**Play it here: https://jaimewongly.github.io/patchwork-sums/**

## How to play

- Fill the grid so every row, column and 3×3 box has the numbers 1 to 9 once each.
- The stitched patches are **cages**. The small number in a cage's corner is what its numbers add up to,
  and a number can't repeat inside a cage.
- Every row, column and box adds up to 45, which is the key trick for the harder blends.
- **Notes** mode pencils in small maybe-numbers. Placing a number tidies that number out of the notes
  around it.
- The **cage helper** lists every way the selected cage's sum can be made, and crosses out the ones
  that no longer fit the numbers you've placed.
- Clashing numbers turn red, a cage's sum turns green when it's done right, and **Undo** goes back as
  far as you like.
- Keyboard: `1`–`9` to fill, `Shift`+number or `N` for notes, arrow keys to move, `Backspace` to erase,
  `Ctrl+Z` to undo.

Pick a blend and play: every puzzle is made fresh in your browser, a new one every time (endless only, house
rule 2026-12-27: games that make their own puzzles have no ready-made puzzles). Each blend keeps its own puzzle in
progress, best time and count, saved in your browser.

## How the puzzles are made

All the puzzles are original, made by [`js/gen.js`](js/gen.js) in Web Workers (`js/worker.js`):

1. It fills a random solved sudoku, then cuts it into random cages (no repeated number inside a cage).
2. A logic solver works through the puzzle the way a person would, with no guessing: single
   candidates, cage combinations, locked candidates, pairs and triples, X-wings, and the 45 rule
   over one or several rows, columns and boxes. If it gets stuck, the maker re-cuts the cages
   around the stuck squares and tries again.
3. Each puzzle is graded by the hardest tricks it needed, then checked again by a separate
   backtracking search that confirms it has exactly one answer.

Easy to Hard take a few seconds at most; Expert and Master can take up to half a minute, so the game keeps one or
two made ahead and saved for the blend you pick and any you've played, and three workers race when you're waiting.
`tools/check_gen.html` times fresh ones and re-grades each:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/check_gen.html?gen=2"
```

The names, words, mascot and table scene of the theme are all in [`js/theme.js`](js/theme.js), and the
colours are in `css/style.css` (the variables at the top). The cuckoo clock win is one self-contained
piece, [`js/cuckoo.js`](js/cuckoo.js), coloured by `--cuckoo-*` variables. The game can be re-themed without
touching the game code. Saved progress uses `bento.` storage keys; keep those so nobody loses progress.

## Running it locally

No build step: it's plain HTML, CSS and JavaScript. Any static web server works, for example:

```
python -m http.server 8173
```

then open http://localhost:8173.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Sounds are made on the fly with the browser's Web Audio synthesizer; the scene, the icons and the cuckoo clock are drawn in SVG by hand-written code; Jingles is her own cast drawing from the Dress-Up Closet.
- Made by Jaime.
