# Patchwork Sums

A cozy Killer Sudoku game for the browser. Each cage is a patch in a soft
pastel colour, the cage sums are tiny fabric tags, and finishing a puzzle reveals the whole quilt
(gingham, florals, little hearts, stripes and plaid). There are five fabrics, from easy to heirloom-hard:

| Fabric | Difficulty |
| --- | --- |
| 🧵 Gingham | Easy |
| 🌼 Calico | Medium |
| 🧶 Patchwork | Hard |
| 🧺 Heirloom | Expert |
| 🎀 Grand Quilt | Master |

Every fabric from Calico up has **no givens**: the grid starts empty and there are no
one-square cages, only cage sums. Grand Quilt is the hardest grade the generator makes.

When you finish, the quilt stitches itself together: a stitch runs along every cage, the fabric
appears and puffs up in a wave, and the spool mascot does a little dance.

While you play, the board is plain pastel so the numbers are easy to read; the full quilt is
revealed when you finish. The menu's **Board** button switches to faded or bright fabric instead.

**Play it here: https://jaimewongly.github.io/patchwork-sums/**

## How to play

- Fill the grid so every row, column and 3×3 box has the numbers 1 to 9 once each.
- The dotted patches are **cages**. The small number in a cage's corner is what its numbers add up to,
  and a number can't repeat inside a cage.
- Every row, column and box adds up to 45, which is the key trick for the harder fabrics.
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

The names, emoji and words of the theme are all in [`js/theme.js`](js/theme.js), the fabrics are
drawn in [`js/art.js`](js/art.js), and the colours and stitching are in `css/style.css` (the variables
at the top, plus the "Patchwork Sums theme" block at the end). The game can be re-themed without
touching the game code. Saved progress uses `bento.` storage keys; keep those so nobody loses progress.

## Endless mode

Each fabric has an **∞ Endless** button that makes a brand-new puzzle every time. `js/gen.js` is a
line-for-line port of `tools/killer.py` and `tools/gen_puzzles.py`: the same cage repair, the same
tiered logic solver and grading, and the same independent answer count (it grades all 56 curated
puzzles the same). Web Workers (`js/worker.js`) make them: Easy to Hard take a few seconds at most;
Expert and Master can take up to half a minute, so the game keeps one or two made ahead and saved
for the fabric you pick and any you've played in Endless, and three workers race when you're
waiting. Endless keeps its own saved game, best time and count. Check the port with
`tools/check_gen.html`:

```
msedge --headless=new --allow-file-access-from-files --dump-dom "file:///.../tools/check_gen.html?gen=2"
```

## Running it locally

No build step: it's plain HTML, CSS and JavaScript. Any static web server works, for example:

```
python -m http.server 8173
```

then open http://localhost:8173.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Sounds are made on the fly with the browser's Web Audio synthesizer; the thread-spool mascot and all the fabric prints are drawn in SVG by hand-written code.
- Made by Jaime.
