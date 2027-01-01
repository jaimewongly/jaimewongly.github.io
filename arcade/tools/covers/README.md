# Arcade covers: one tool for every game

The house rule (Jaime, 2026-12-29): every game's arcade cover is made the same way, by `covers.html`, and none is ever
forgotten. `check_covers.py` proves it.

## The look (cover system B, "bolder")

- The real board, fitted to one height (300; tall boards up to 330 high, wide ones up to 360 across), centred near
  x 270, tilted **+2deg**, with the dark `#7a4e32` outline.
- The buddy lower left, feet on the shelf line, at the covers' true scale (0.825 px a closet unit).
- One flat wooden shelf, `#e4c39a` (`shelf()`), never a tablecloth or stripes.
- The wall: one flat colour taken from **the game's own board and cover as it reads at a glance**, with a full,
  even wallpaper repeat of a one-tone motif from the game's world (a half-drop repeat, edge to edge; the board, buddy and
  shelf sit on top). No gradients, stripes or gingham. Light walls 78 to 88% lightness; at most about 6 dark walls,
  never side by side on the shelf.
- The card colour (`color:` in `arcade/js/games.js`) is a muted version of the wall's hue.
- No friend photos (the Carley/Han/Baba thanks portraits) on covers or share pictures: they live in the games only
  (Jaime 2026-12-31).
- House rules for motifs and buddies: no bugs except beetles, fireflies, caterpillars, snails and worms; no barns; no
  big wild animals; no emojis.

## Making a cover for a new game

1. **The board picture.** Capture the real board mid-game, tight (no game wallpaper at its edges), into
   `boards/<id>.png`. If the board is drawn live by the game's code, give the game a board-only page
   (`<game>/tools/cover-board.html`, like Trail Ride's and Ducks Ahoy!'s), add it to `LIVE_BOARDS` in
   `render_covers.py`, and run `render_covers.py --boards`.
2. **The recipe.** Add the game to `covers.html`: usually a few lines like the others (`wall(...)`, `shelf()`,
   `board(...)`, the buddy) or an entry in one of its tables (`B5`, `B6`, `FR2`, `NEWER`). The blueprint section then
   fits the board and stands the buddy on the shelf.
3. **The theme.** Add a row to `T` in `themes.py` (hue, motif, wall, card), pick the motif from the shape kit `SH`
   in `covers.html` (or add a shape there), then run `python arcade/tools/covers/themes.py`. It writes the `CTHEME`
   table into `covers.html` and the card colour into `games.js`, and prints neighbour clashes on the shelf.
4. **Render.** `python arcade/tools/covers/render_covers.py <id>` (or `all`) writes `arcade/img/<id>.jpg`.
   Look at it: `covers.html?c=<id>&code=http://127.0.0.1:<port>/` with the repo served.
5. **The share picture.** `python arcade/tools/og/make_og.py --install <id>` writes the 1200x630 picture to the file
   the game's `index.html` names in `og:image`.
6. **Check.** `python arcade/tools/covers/check_covers.py` must pass (it also runs inside
   `tools/smoke/smoke.py` whenever the arcade is tested, and alone with `smoke.py --covers`).
   `python arcade/tools/covers/check_covers.py --sheet sheet.png` makes the labelled contact sheet of every
   cover on the shelf, straight from `games.js`, so no game can be left off a review.
7. **Stamp.** `board-stamps.json` records a hash of each game's look files (`<game>/css/*.css` and the art/draw/theme/skin
   js) from when its board picture was made. `render_covers.py --boards <id>` stamps automatically; otherwise run
   `check_covers.py --stamp <id>` (or `all`). If a game's look files later change (a glow-up), `check_covers.py` prints
   `WARN stale cover? <id>` (a warning, not a failure). **Refreshing a cover = recapture the board + render + `--stamp <id>`**
   (and `make_og.py --install <id>`). Logic-only edits (game.js, app.js) never trip it.
8. Bump the `?v=` of `js/games.js` in the arcade pages (index, move, town, museum) so players get the new colours.

## Files

- `covers.html`: every recipe, the shape kit, the `CTHEME` table (written by `themes.py`), the blueprint.
- `boards/`: board pictures (`<id>.png`) and the buddies' poster pictures (`fr-`, `fr2-`, `fr3-`).
- `friends/`, `friends2.html`, `newfriends.html`, `lenteja-kit.js`: where the buddy pictures come from.
- `themes.py`: the wall and card colour table. `render_covers.py`: renders covers. `check_covers.py`: the house-rule check.
