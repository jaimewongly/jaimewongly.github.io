# Jaime's Arcade

My own little game shelf: every game I've made, one tap away, with no ads and nothing else around it.
Live at https://jaimewongly.github.io/arcade/

- **Saved progress on each tile.** All my games live on `jaimewongly.github.io`, so the arcade can peek at
  their saved data (read only, it never changes it) and show personal bests plus a **Continue** sticker when a
  puzzle is half done.
- **Filters** for Puzzles, Action and Cozy (it remembers the last one).
- **Installable as an app**: "Add to Home Screen" on a phone, or Install / Add to Dock on a computer.
  A small service worker keeps the arcade page itself working offline.

Plain HTML, CSS and JavaScript, no build step.

## Adding or switching on a game

Everything is in [`js/games.js`](js/games.js). Each game is one entry: name, link, picture, blurb, colour, tags
and a small `read()` that turns the game's saved data into stat chips.

To switch on a coming-soon game: delete its `soon: true` line, check its `url`, and add a 600×360 picture in
`img/` as `img: "img/<name>.jpg"` (otherwise its drawn placeholder art is used).
After changing files, bump `CACHE` in `sw.js` (e.g. `arcade-v2`) so installed copies pick up the change quickly.

## Files

- `index.html`, `css/arcade.css`: the page
- `js/games.js`: the game list
- `js/art.js`: the arcade-cabinet mascot and coming-soon pictures, drawn in code (house style: flat fills, warm-brown outline)
- `js/arcade.js`: builds the shelf, filters and progress badges
- `manifest.webmanifest`, `sw.js`, `icons/`: install-as-an-app bits

## Card pictures

Every game's picture (arcade tile 600x360 and portfolio card 800x480) comes from one kit in `tools/cards/`,
in the "framed screen" style: the game's own screen with a rounded brown outline and flat shadow,
on its tile colour with soft polka dots.

To add a game:

1. Take a 1200x720 screenshot of the live game mid-play (no menu, no finished picture) and save it as `tools/cards/raw/<id>.jpg`.
2. In `tools/cards/make_cards.py`, add the game to `SUBJECT` (the board's box in the screenshot), `COLOR` (its tile colour) and `NAMES` (arcade and portfolio file names).
3. Run `python make_cards.py build`, then `python make_cards.py install <arcade folder> <portfolio folder>`.
4. Bump `CACHE` in `sw.js`.

A game whose star character sits outside the board can add a transparent PNG in `tools/cards/art/` and list it in `MASCOT` (Carrot Patch's bunny does this).
