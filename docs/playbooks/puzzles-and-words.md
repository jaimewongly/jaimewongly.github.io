# Puzzles and word lists

## Two kinds of puzzle game

| Kind | Examples | Layout |
|---|---|---|
| **Generated** (the game makes its own boards) | Little Constellations (the pattern), Stained Glass, Yarn Paws, Little Lagoons | **Endless only.** Only difficulty and size pickers at the top, plus the usual round header buttons. No level list, no daily, no streaks |
| **Hand-made sets** | the crosswords, Pixel Pals Picross, Four's Company, Marble Machine, Wobble Rock | A numbered list; "Next puzzle" goes to the next unfinished one |

Why endless-only: levels and dailies in a generated game feel like a made-up to-do list and crowd the top bar.
Changing an old game to endless keeps its save keys, so nobody loses progress.

## Generated puzzles: exactly one answer, proved by code

- Build each puzzle **backward from its answer**, then keep it only if the game's own solver finds exactly one
  solution, and the start position isn't already solved.
- Ship a checker page in `tools/` that proves it independently by brute force over many puzzles per difficulty
  and size. Copy the newest: `stained-glass/tools/check.html` (`?n=200` per difficulty). Others:
  `*/tools/check_gen.html` in Big Top Meadow, Fish Tanks, Little Lagoons, Patchwork Sums.
- Generation runs in a Web Worker if it can take more than a frame (`stained-glass/js/worker.js`).
- Sizes stay playable at 320 wide; difficulty changes the logic needed, not only the size.

## Hand-made sets

- Check scripts: `fours-company/tools/check_puzzles.py`, `pixel-pals-picross/tools/check_puzzles.py`,
  `plain-crossword/tools/check.py`, `cryptic-crosswords/tools/check.py`. Run them after adding puzzles.
- Pixel Pals grids are 10x10 at most (5x5, 8x8 or 10x10): bigger squares are too small to tap on a phone. Its
  checker fails anything bigger.
- New puzzles for a live game: bump the game's `fresh:` date in `arcade/js/games.js` (it shows the "New levels!"
  tag), add a What's new line, and for a big batch a notice paper.

## Hints

A hint first checks the board against the answer: if something the player placed is wrong, it shows that
kindly and offers to put it right. A hint never builds on a mistake. Big Top Meadow is the reference.

## Word lists (no downloads, ever)

All word lists are built from dictionaries already in the repo, by scripts run from the repo root:

| Game | Script | Inputs it uses |
|---|---|---|
| Trail Ride | `python -I trail-ride/tools/build_words.py` | Comfy Clues' fill words (`plain-crossword/tools/words.txt`), Sunny Stacks' common and rare tiers (`sunny-stacks/words`), the other word games' lists, and `trail-ride/tools/extra-valid.txt` |
| Hive Five | `python -I hive-five/tools/build_words.py` | the same sources, plus `answers-add.txt`, `answers-leave-out.txt`, `guesses-block.txt` |
| Comfy Clues | `plain-crossword/tools/fill.py`, `clues.py`, `minis.py`, `extra-words.txt` | |
| Teacup Cryptics | `cryptic-crosswords/tools/fill.py`, `write_clues.py`, `words.txt` | |

Rules:

- Two lists per game: **answers** (friendly everyday words only) and **accepted guesses or steps** (much wider).
  A real word the player types should be accepted, even when it's never an answer.
- To accept more everyday words, add them to the game's extra list (`extra-valid.txt`), then rebuild. Never
  hand-edit the generated `js/words.js` or `js/answers.js`.
- Answers leave out: slurs (always, also from guesses), drink, harm, religion, grown-up or sad words,
  British-only spellings, and house-rule words (barns, bees, spiders, other creepy-crawlies).
- Swear words stay valid as **guesses or steps** (Jaime's call), never as answers.
- Hive Five is the one game where bees are fine.
