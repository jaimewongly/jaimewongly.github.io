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

## Cover pictures

Every game's arcade cover (`img/<id>.jpg`, 480x480) is a recipe in `tools/covers/covers.html`; read
`tools/covers/README.md` first and run its `check_covers.py` before handing off. Share pictures (og-image) come from
the cover with `python tools/og/make_og.py`. The whole routine, portfolio cards included, is in
`docs/playbooks/covers-og-portfolio.md` at the repo root.

The old card kit in `tools/cards/` (`make_cards.py`, the "framed screen" tiles) is **retired**: don't use it or
copy it.
