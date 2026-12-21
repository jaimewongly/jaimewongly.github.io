# Sunny Stacks (working title)

A word game set in a bright, sunny library reading room. You swipe through touching letter tiles (sideways, up, down
or diagonally) to make words. The default is a 4×4 board, Timed at 1:30 (bite-sized rounds and fresh boards); 3:00, Relaxed
(no clock: press "I'm done" when you've had enough) and a 5×5 board are options, and your picks are remembered. It wears the house
frame (title plate, ? and settings buttons, sound in Settings), and Sunny the reading sun is the mascot (js/sunny.js).
When you finish, a gentle win card shows your words and score; "See all the words" opens the library card. Plain HTML, CSS and JavaScript, with no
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
- Words need 3+ letters, and each tile can be used once per word. **Q** is
  its own tile, so look for a **U** next to it.
- Scoring (classic): 3–4 letters = 1 point, 5 = 2, 6 = 3, 7 = 5, 8+ = 11.
  Rare words get +1.
- You can play a 4×4 (default) or a 5×5 board, Timed with a 1:30 (default)
  or 3:00 clock, or Relaxed with no clock. Your personal best for each mode is saved in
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
| `img/` | The blurred background photo, desktop and phone crops (see *Photo*) |
| `og-image.jpg` | Link preview picture |
| `js/dictionary.js` | Loads and decodes the word lists and `custom-words.txt` |
| `js/board.js` | The dice, rolling boards, and the solver |
| `js/game.js` | Game flow, swipe/tap/keyboard input, scoring, results |
| `js/sound.js` | The sound effects (Web Audio, no files) |
| `words/common.txt` | 43,721 counted words (185 KB, about 70 KB gzipped) |
| `words/rare.txt` | 72,241 rare-tier words (365 KB, loaded alongside) |
| `custom-words.txt` | **Jaime's tweak list**: see below |
| `tools/build_dictionary.py` | Rebuilds `words/` from the source lists and prints the spot-check |
| `tools/design_dice.py` | Designs the dice and simulates boards |
| `tools/fetch_wordlists.sh` | Downloads the source lists into `wordlists-raw/` (not committed) |
| `tools/blocklist-slurs.txt`, `tools/not-words.txt`, `tools/demote.txt` | Hand-made filter lists |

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

**Tiers**

- **Common (counted):** SCOWL `english-words` + `american-words`, sizes 10–40.
  SCOWL already includes plurals and verb forms (*tees, rides, taping,
  geese, slept*). Size 50 was tried, but it adds words like *manumit,
  howdah, mullion*, which would feel unfair in the missed list, so it went
  into the rare tier.
- **Rare (💎):** SCOWL sizes 50–70, plus British, Canadian and Australian
  spellings (*colour*, *centre*). It keeps everyday extras like *cheesy,
  sushi, latte, podcast*.
  - The ENABLE Scrabble list was used here at first, but it added about
    67,000 very obscure words (*abamp, furcraeas, hyoscyamines*), so it was
    dropped. Words in
  `tools/demote.txt` (letter plurals like *mys* and *pis*, and old words like
  *thy* and *wot*) are moved here as well.

**What is left out**

- Proper nouns, because SCOWL keeps capitalised words in separate files.
- Abbreviations, contractions, possessives and accented words.
- Abbreviation-like entries that slip into SCOWL's lower-case lists (*csc,
  ssh, pwn...*), listed in `tools/not-words.txt`. I checked every
  3-letter rare word and every rare word without a vowel by hand.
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
  - **30/30 stay out of the common tier.** Since ENABLE was dropped, most
    are not accepted at all. A few (*cwm, eft, ort, udo, yod, haj...*) are
    still accepted as rare 💎 words.

## The dice

The dice are an original set made by `tools/design_dice.py`. It deals a
target letter mix onto six-sided dice:

- The 4×4 set has 96 faces and the 5×5 set has 150.
- About 38% of faces are vowels: E 11, A 8, I 7, O 6, U 4 (4×4 set).
- There is one Q face, a plain letter, so it shows up on roughly 1 board in
  40. Q and U are never on the same die, and the game re-rolls any board
  where the Q has no U next to it.
- Each die has 2–3 vowels, no repeated letters, and at most one hard
  letter (J, K, Q, V, X, Z).

Simulated random rolls (common words only, before re-rolling):

| | mean | median | 5th percentile |
|---|---|---|---|
| 4×4 (3,000 boards) | 52 | 47 | 16 |
| 5×5 (600 boards) | 112 | 106 | 51 |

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
  noise texture, and each tile shows a different patch of it. The tiles have
  a bevelled edge and visible thickness, and press down when selected.
  - The letters are **Nunito Black**, a rounded bold sans. It was picked so
    I, L, J, Q, M and W read instantly, after the slab serif proved fussy.
  - The letters are engraved into the wood, and there are no point numbers.
- **Board:** a green leather desk blotter with a gold tooled line.
- **Swipe trail:** a red ribbon bookmark with a satin shine.
- **Background:** a real photo of a sunny reading nook with bookshelves, a
  window and plants (see *Photo*).
  - It is blurred and faded toward cream ahead of time, so the browser does
    no blur work.
  - It's about 20 KB on desktop and 13 KB on phones (a separate portrait
    crop).
  - A soft glow in the middle keeps the board the focus.
- **Colours:** cream, honey wood, forest green buttons, book-spine red and
  teal. Found words look like little cards with coloured book-spine edges.
- **Small delights:**
  - When you find a word, its tiles hop one after another and a red library
    date-stamp shows the points.
  - 6+ letter words get praise ("Splendid!", "Marvellous!", "Magnificent!"),
    and 7+ letter words also get a sunbeam sweeping across the board.
  - New found words flip in like pages.
- **Results:** a borrower's card standing in a manila pocket, glued inside a
  teal cloth book cover.
  - The card is typed on a typewriter (Special Elite): title, call number
    (board and timer), borrower and score.
  - It has a rubber stamp with the score, and a ruled **Date due / Word
    borrowed / Pts** table. Each found word gets a purple date stamp and is
    handwritten (Caveat).
  - Missed words are typed under "Still on the shelf", in lower case because
    the typewriter's capital I looks like a T.
  - The longest found and missed words get a highlighter mark.
- **Reduced motion:** `prefers-reduced-motion` turns off all of the
  animation.

Everything is driven by CSS variables at the top of `css/style.css`: colours,
fonts, wood tones, tile depth and radius, the grain, the ribbon and the
board. Each tile is a `.tile` containing a `.tile-face` (the wooden block)
and a `.tile-letter`, which sits above the trail.

**Renaming:** the name appears in `index.html` in these places: the
`<title>`, the `og:` tags, the menu `<h1 data-title="...">` (the wooden title
tiles are built from it), the card header and the pocket.

## Sound

Gentle sound effects are made live with the Web Audio API in `js/sound.js`,
so there are no sound files. Sound is on by default; the 🔊 button on the
menu and in the game header turns it off, and the choice is saved.

| When | Sound |
|---|---|
| Tracing a tile (swipe, tap or typing) | a soft wooden "tok", a little higher with each letter (silent when backing up) |
| Word found | a warm two-note chime |
| 6+ letter word | a rising four-note chime |
| Rare 💎 word | the chime plus a quick sparkly run up high |
| Not a word, too short, already found | a soft low thud |
| Last 10 seconds | gentle clock ticks, alternating tick and tock |
| Results card appears | a rubber-stamp thump, timed to the stamp landing |

Everything goes through one quiet master volume and a soft high-cut filter.
In offline renders the loudest sound peaks at about 10% of full scale.

## Photo

"Cozy Reading Nook with Bookshelf and Plants" by **photodailly** on Pexels:
https://www.pexels.com/photo/cozy-reading-nook-with-bookshelf-and-plants-34269408/

It is used under the [Pexels licence](https://www.pexels.com/license/):
free to use and modify, with no attribution required (credited here
anyway). The original download is kept outside the repo, and only the
blurred, tinted crops are shipped.

## Fonts

The fonts are self-hosted (latin subset, woff2) so nothing loads from
another site:

- Nunito, for the tiles and interface (SIL Open Font License 1.1)
- Fraunces, for headings (SIL Open Font License 1.1)
- Caveat, for handwriting on the card (SIL Open Font License 1.1)
- Special Elite, for the typewriter text on the card (Apache License 2.0)
