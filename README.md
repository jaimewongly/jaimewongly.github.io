# Sunny Stacks (working title)

A word game set in a bright, sunny library reading room. You swipe through touching letter tiles (sideways, up, down
or diagonally) to make words before the timer runs out. The default is a
4×4 board with a 1:30 timer; 3:00 and an untimed Relaxed mode are options. Plain HTML, CSS and JavaScript, with no
build step and no runtime API.

The main feature is the **dictionary**. It counts everyday words, including
plurals and verb forms, but not obscure Scrabble words. Rare words are still
accepted: they get a 💎 and a bonus point, but they never show up in the
"you missed" list.

## How to play

- **Swipe** with a mouse or finger. Moving back onto the previous tile undoes it.
- **Tap** tiles one at a time. Tap the last tile again, or press **Enter**, to submit.
- **Type** on a keyboard. The path lights up on the board. Press Enter to
  submit, Backspace to delete, Esc to clear.
- Words need 3+ letters, and each tile can be used once per word. **Qu** is
  one tile and counts as 2 letters.
- Scoring (classic): 3–4 letters = 1 point, 5 = 2, 6 = 3, 7 = 5, 8+ = 11.
  Rare words get +1.
- You can play a 4×4 (default) or a 5×5 board, with a 1:30 (default) or
  3:00 timer, or Relaxed. Your personal best for each mode is saved in
  localStorage.

## Running it

It needs a local web server, because the word lists are loaded with `fetch`:

```
python -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765. GitHub Pages works as it is.

## Files

| Path | What it is |
|---|---|
| `index.html`, `css/style.css` | The page and its reading-room look (see *Look and theming*) |
| `fonts/` | Self-hosted fonts (see *Fonts*) |
| `js/dictionary.js` | Loads and decodes the word lists and `custom-words.txt` |
| `js/board.js` | The dice, rolling boards, and the solver |
| `js/game.js` | Game flow, swipe/tap/keyboard input, scoring, results |
| `words/common.txt` | 43,721 counted words (185 KB, about 70 KB gzipped) |
| `words/rare.txt` | 140,641 rare-tier words (650 KB, loaded alongside) |
| `custom-words.txt` | **Jaime's tweak list**: see below |
| `tools/build_dictionary.py` | Rebuilds `words/` from the source lists and prints the spot-check |
| `tools/design_dice.py` | Designs the dice and simulates boards |
| `tools/fetch_wordlists.sh` | Downloads the source lists into `wordlists-raw/` (not committed) |
| `tools/blocklist-slurs.txt`, `tools/demote.txt` | Hand-made filter lists |

The word files are *front-coded* to keep them small. Each line starts with
one character saying how many letters the word shares with the word before
it (`0`–`9`, then `A`–`Z`), followed by the rest of the word.

## Tweaking words: `custom-words.txt`

```
+selfie     always counts (scores, and can show as missed)
-zax        never accepted
```

The game reads this file each time it loads, so editing it and pushing is
enough. There's no need to rebuild. The build script applies it as well.

## The dictionary

**Sources**

- **SCOWL** (Spell Checker Oriented Word Lists) 2020.12.07, by Kevin Atkinson.
  It is licensed under a permissive MIT-like licence: "Permission to use, copy, modify,
  distribute and sell these word lists ... for any purpose is hereby granted
  without fee, provided that the above copyright notice appears in all copies".
  The copyright notice is Copyright 2000-2018 by Kevin Atkinson; its sub-sources are listed in its
  `Copyright` file, which includes 12dicts by Alan Beale (public domain). http://wordlist.aspell.net/
- **ENABLE** (Enhanced North American Benchmark Lexicon), which is public domain.

**Tiers**

- **Common (counted):** SCOWL `english-words` + `american-words`, sizes 10–40.
  SCOWL already includes plurals and verb forms (*tees, rides, taping,
  geese, slept*). Size 50 was tried, but it adds words like *manumit,
  howdah, mullion*, which would feel unfair in the missed list, so it went
  into the rare tier.
- **Rare (💎):** all of ENABLE, plus SCOWL up to size 70, plus British,
  Canadian and Australian spellings (*colour*, *centre*). Words in
  `tools/demote.txt` (letter plurals like *mys* and *pis*, and old words like
  *thy* and *wot*) are moved here as well.

**What is left out**

- Proper nouns, because SCOWL keeps capitalised words in separate files.
- Abbreviations, contractions, possessives and accented words.
- Words with a Q not followed by U, since the dice only have a **Qu** tile.
- Slurs and hateful terms, listed by hand in `tools/blocklist-slurs.txt`
  (plus their -s/-es forms). They are blocked in both tiers.
- **Ordinary swearing is allowed on purpose** (Jaime's call: most people
  would try them anyway). Common swear words are in the counted tier, so
  they can also show up in the missed list. To drop one, add `-word` to
  `custom-words.txt`.

**Spot-check** (from `python -I tools/build_dictionary.py wordlists-raw`)

- **50 common words that must count:** *cat dog eat ate eats eaten tea tee tees
  toe toes rid ride rides rode stone stones taping taped tapes running ran runs
  slept sleeps fix fixes fixed wives geese mice quit quits quiet queen queens
  texts texted email emails online website app apps went goes does tried tries
  hugged*.
  - **50/50 count.** SCOWL alone gets 47/50. *online, texted* and *apps* were only
    rare, and *app* was missing, so they are added in `custom-words.txt`
    together with *texting, emoji(s), selfie(s)*.
- **30 obscure Scrabble words that must NOT count:** *zax cwm xyst aalii jeu eft
  ort ens tae ers ais ani obe oca ope pya rya sei tav udo vug wyn yod zek kue
  kab haj ulu zoa ait*.
  - **30/30 stay out of the common tier.** All 30 are still accepted as rare 💎 words.

## The dice

The dice are an original set made by `tools/design_dice.py`. It deals a
target letter mix onto six-sided dice:

- The 4×4 set has 96 faces and the 5×5 set has 150.
- About 36% of faces are vowels: E 11, A 8, I 7, O 6, U 3 (4×4 set).
- There is one Qu.
- Each die has 2–3 vowels, no repeated letters, and at most one hard
  letter (J, K, Qu, V, X, Z).

Simulated random rolls (common words only, before re-rolling):

| | mean | median | 5th percentile |
|---|---|---|---|
| 4×4 (3,000 boards) | 51 | 46 | 16 |
| 5×5 (600 boards) | 114 | 107 | 53 |

The game re-rolls a board until it has at least **35** common words on 4×4
(**90** on 5×5) and at least one word of 6+ letters, so nobody gets a dud.
A roll and solve takes about 0.5 ms.

## Input and speed

- A tile only registers when the pointer comes near its centre (43% of a tile
  width). Cutting a corner on a diagonal swipe therefore doesn't grab the
  neighbouring tiles.
- Fast swipes are filled in between pointer events, and coalesced events are
  used, so tiles aren't skipped.
- Tile positions are measured once per swipe.
- Each move only toggles classes and updates one SVG line, so a move takes
  under 0.3 ms.
- **Tests:** every word on a board was swiped automatically, with one
  pointer event per tile and the pointer up to ±15% off-centre:
  - 41/41 words registered on a 4×4 board at desktop size.
  - 93/93 words registered on a 5×5 board at phone size (375×812).
- The board has `touch-action: none`, so swiping never scrolls the page.
- `prefers-reduced-motion` turns off the tile press animation and the flashes.

## Look and theming

The look is a **bright, sunny daytime reading room**.

- **Tiles:** honey-wood blocks with real-looking grain. The grain is an SVG
  noise texture, and each tile shows a different patch of it. The tiles have a
  bevelled edge and visible thickness, and press down when selected. The
  letters are a slab serif (Zilla Slab) that looks stamped into the wood.
  There are no point numbers on the tiles.
- **Board:** a green leather desk blotter with a gold tooled line.
- **Swipe trail:** a red ribbon bookmark with a satin shine.
- **Room:** cream and parchment, with a big arched window full of sunlight, a
  bookshelf and a potted plant. They are soft and blurred, so the board
  stays the focus. On phones, the room is just sunlight and a faint shelf
  at the bottom, with no blur filters.
- **Colours:** cream, honey wood, forest green buttons, book-spine red and
  teal. Found words look like little cards with coloured book-spine edges.
- **Small delights:**
  - When you find a word, its tiles hop one after another and a red library
    date-stamp shows the points.
  - 6+ letter words get praise ("Splendid!", "Marvellous!", "Magnificent!"),
    and 7+ letter words also get a sunbeam sweeping across the board.
  - New found words flip in like pages.
- **Results:** a library *checkout slip*.
  - It has a punched hole, a red margin rule, the date and the board, and a
    rubber stamp with the score.
  - The words you found are "Checked out" and the missed ones are "Still on
    the shelf". They are written on ruled lines, with the longest
    highlighted.
- **Reduced motion:** `prefers-reduced-motion` turns off all of the
  animation.

Everything is driven by CSS variables at the top of `css/style.css`: colours,
fonts, wood tones, tile depth and radius, the grain, the ribbon and the
board. Each tile is a `.tile` containing a `.tile-face` (the wooden block)
and a `.tile-letter`, which sits above the trail.

**Renaming:** the name appears in three places in `index.html`: the
`<title>`, the menu `<h1 data-title="...">` (the wooden title tiles are built
from it), and the checkout slip header.

## Fonts

The fonts are self-hosted (latin subset, woff2) so nothing loads from
another site. All three are licensed under the SIL Open Font License 1.1:

- Fraunces, for headings
- Zilla Slab Bold, for the tiles and the slip
- Nunito, for the interface and lists
