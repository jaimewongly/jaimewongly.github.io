# Covers, share pictures, portfolio cards and notice papers

Every game gets all of these (the square card picture too) at launch, and they are all redone when its look changes (reskin, rename, new buddy,
big art pass). Baked pictures go stale; Jaime has called keeping them fresh important.

## 1. Arcade cover (480 x 480): always `arcade/tools/covers/covers.html`

**The rule: every cover is a recipe in `arcade/tools/covers/covers.html`. Never a game's own `tools/tile.html`,
never a hand-made picture.** Four games once made their own and they were left off the contact sheet and drifted
from the style. The cover tool, its recipe format, the contact sheet and the checker are documented in
**`arcade/tools/covers/README.md`**; read it first. Run `check_covers.py` (in the same folder) before handing off.

What every cover has (the cover system, Jaime's pick 2026-12-29; the README has the exact numbers):

- **The real board**, mid-solve or solved and at its prettiest, never an empty start and no spoilers. Same height
  on every cover, a little right of centre, tilted **+2 degrees**, with the #7a4e32 border and a flat shadow.
- **A cast buddy** lower left, feet on the shelf, at **true size** (never scaled up), may overlap the board's
  corner but not hide a piece. Same cast, new props: Jaime picks or OKs the buddy and the prop.
- **The wall and card colour come from the game itself** (its own colours, a full edge-to-edge wallpaper pattern,
  not shapes only around the box). Colours for one game should feel related to its cover.
- No gradients, stripes or gingham. Friend pictures come from `newfriends.html`, measured to house size
  ([cast-and-props.md](cast-and-props.md)).
- Reviewed by Mr. Picky plus an independent second reviewer, then all covers on one contact sheet
  ([art-review.md](art-review.md)).

Output: `arcade/img/<id>.jpg`. Then bump the arcade cache.

## 1b. Square card picture (480 x 480): what players see on the shelf and the notice board

**House rule (Jaime, 2027-01-02): every game card and every notice shows the square picture, `arcade/img/sq/<id>.jpg`.
Never the wallpaper-and-shelf cover.** The cover of section 1 is still made: the share picture is built from it.

- **The real game fills the whole square:** no wallpaper, no shelf, no tilt, no plain strip at a side. Pick the best
  square moment and cut where nothing is sliced through (a half lighthouse, a cropped face).
- **The buddy is small, whole and lower left**, feet tucked inside the picture, standing on ground that makes sense (dry
  sand, not on top of a pool). Nothing important hides behind them, and a prop is visibly held.
- **The brown rounded frame comes from the card's CSS**, never baked into the picture.
- The buddy fits the game's world. Jaime picks or OKs them (Typhoon the water dragon for the tide pools, not Hazel).
- It must read at about 150 px wide, its size on a phone.

How: an optional `SQ_BOARDS` line in `arcade/tools/covers/render_covers.py` for a better square moment, then

    python arcade/tools/covers/render_covers.py --boards --sq-boards <id>
    python arcade/tools/covers/square/grab_friends.py <id>
    python arcade/tools/covers/square/make_squares.py <id>

Show it through `window.arcadeCardImg(g)` (games.js), never `g.img`, anywhere a game is shown as a card.

## 2. Share picture (og-image, 1200 x 630): always `make_og.py`

    python arcade/tools/og/make_og.py <out_dir> <id> [id ...]

It builds the standard card (cream name plate with the name and arcade blurb on the left, the arcade cover on the
right, the tile colour behind) from `arcade/js/games.js` and `arcade/img/<id>.jpg`. Copy the result to
`<game>/og-image.jpg`, check the `og:image` meta tag points there (absolute URL, with a `?v=`), and bump the game's
cache. **Re-run it after every cover change.** Never hand-make one, and don't use a game's own `tools/og.html`
(those are old; see [DRIFT.md](DRIFT.md)).

## 3. Portfolio card (separate repo: `portfolio`)

- Cards live in `_includes/projects/group-<kind>.html` (action, apps, classics, logic, word). **A new card goes
  first in its group** ("newest first, rows of four").
- **Bump the counts** in `_includes/projects/projects.html`: the group's chip, the "All" chip and the group label
  ("Logic puzzles <small>28 projects</small>").
- The picture: a **tall mid-game phone screenshot** (600 x 1000, `images/<name>.jpg`), a puzzle in progress, not
  solved, spoiling nothing. **No mascot, no cover** on portfolio cards.
- Card text: `<h5>` name, a `game-kind` subtitle, one plain line of description, then "Play it here!" and
  "GitHub" links (GitHub points into this repo's folder: `.../tree/main/<folder>`). Emojis are allowed on the
  portfolio only.
- Copy the markup of the card above it exactly; check the peeking easter egg on the page still works.
- Commit message names the card and the new counts ("Marble Run card first in Logic (28; All 57)").

## 4. Notice-board notice (town)

**Its picture is the square card picture** (section 1b; Jaime, 2027-01-02). Write `img: "img/<id>.jpg"` as before, or leave it
out: town.js `noticePic` swaps in `img/sq/<id>.jpg`. A picture drawn for one notice (`img/news-*.jpg`) is a full scene too,
never a wallpaper and shelf.

Every new game, every new friend and every big update gets a notice: a **small card** (picture, short title, one
short line), four to a phone page, never a big paper filling the board (Jaime, 2026-12-29). A new game is one line in
`NEWS_DATA` in `arcade/js/town.js`: `{ game: "<id>", date: "<day>" },`. Other news adds `img`, `head`, `line`, and a
`note` + `links` only if there is more to say (a tap then opens the bigger paper). Details in
[launch-a-game.md](launch-a-game.md) "Notice-board notices". Check with `town.html?board=demo&news=1`.
New friends are `NEW_PALS` (their card opens their paper with a dress-up button).

## When the look changes

Redo, in this order: the cover recipe, the square card picture, the share picture, the portfolio photo, any arcade peeker or party picture
of a changed friend, and after an arcade-wide change, the arcade's own share picture and its portfolio card.
