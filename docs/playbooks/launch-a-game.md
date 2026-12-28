# Launching a new game

Two stages. The **builder** makes the game and registers it hidden. The **hub** launches it: art, papers, push.
Since 2026-12-29 a finished game goes **fully live on the web** as the beta (cover, og, paper, What's new and all).
The app gets it later, once it's polished ([app-handoff.md](app-handoff.md)).

Worked examples to copy: Stained Glass (built hidden in `e12e009e`, launched in `19f86947`) and Jazz Jam
(`d7753352`, `b66ebf8e`). Read those diffs; they show every line.

## Stage 1: the builder (one branch, hidden)

Before building: Jaime has said yes to the idea; a phone-size mock is approved (one view only). The full polish
list is the handbook's new-game checklist; the parts helpers most often get wrong are below.

1. **Folder** `<game>/` at the repo root, named after its address. Copy the structure of the newest similar game,
   not the oldest (newest: stained-glass, jazz-jam, marble-run, trail-ride, hive-five, hoodoo-digs).
2. **Load the shared house files** from `../house/` (house-kit.js, house-icons.js, house-base.css,
   house-frame.css, and winfx.js if the win uses it). Never copy them into the game. See [game-ui.md](game-ui.md).
3. **Own `sw.js`** copied from the newest game's (the 37-game template with the `?v=` prefetch), with
   `PREFIX = "<folder>-v"`, every file in `SHELL`, and `?v=` tags on every script and stylesheet.
4. **Register it hidden** in `arcade/js/games.js`, each line marked with a `// <GAME NAME>` comment so the hub can
   find them:
   - `window.ARCADE_HIDDEN.push("<id>");` just under `ARCADE_HIDDEN` (deleting this one line reveals it);
   - an `ARCADE_KIND` line (the classic puzzle type, short);
   - an `ARCADE_PLACE` line (one of castle, observatory, windmill, booknook, bakery, cottage, fair, station,
     harbour; the hub may move it);
   - its id in `ARCADE_ORDER` (shelf order; its position inside a town place follows this order too);
   - its `ARCADE_GAMES` entry: `id, name, url, img: "img/<id>.jpg", blurb, color, tags` and a `read(s)` that turns
     its save into stat chips, read only, every key may be missing.
5. **Save prefix** in `arcade/js/move.js` `SAVES` (the Move my progress code only copies listed prefixes).
6. **Smoke hook** in `tools/smoke/hooks.json`: a way to force the win (`"js": "__x.demoWin()"`, with shot times).
   Build the test switch in from the start.
7. **Cover placeholder is not yours to invent:** don't make a `tools/tile.html`. The hub makes the cover with
   `arcade/tools/covers/covers.html` ([covers-og-portfolio.md](covers-og-portfolio.md)).
8. Run `python tools/smoke/smoke.py --only <folder>` and `python tools/smoke/friends.py` if friends appear.
9. Commit on your branch with a message that says what the game is, its save key, and "hidden until launch".

## Stage 2: the hub launches it

Do all of these. Missing one has happened before (no notice paper, no portfolio card, a cover made the wrong way).

| # | Step | Where |
|---|---|---|
| 1 | Cover with a cast **buddy** (Jaime picks or OKs the buddy and prop) | `arcade/tools/covers/covers.html`, saved to `arcade/img/<id>.jpg` |
| 2 | Share picture, from the cover | `python arcade/tools/og/make_og.py`, copied to `<game>/og-image.jpg` |
| 3 | Unhide: delete the `ARCADE_HIDDEN.push` line | `arcade/js/games.js` |
| 4 | `ARCADE_ADDED["<id>"] = "<launch day>"` (drives the "New games!" board) | `arcade/js/games.js` |
| 5 | Check its town place and its order within the place | `ARCADE_PLACE`, `ARCADE_ORDER` |
| 6 | **Notice-board paper**: a `NEW_NEWS` entry with `game: "<id>"`, `date`, `until` (about 5 weeks), `img`, `head` "<Name> is here!", a short `note`, and a play link | `arcade/js/town.js` |
| 7 | **What's new** line at the top, under today's date, in plain warm words | `arcade/js/whatsnew.js` |
| 8 | Museum sign, if the game belongs to a hall (Jazz Jam's lounge sign, shown once the game is out of `ARCADE_HIDDEN`) | `arcade/museum.html`, `arcade/js/museum.js` |
| 9 | Cast: if the game is a friend's new home, the closet's home-game entry | `dress-up/js/closet.js`, `dress-up/tools/build_visit.py` |
| 10 | Bump `?v=` on games.js in the four pages, town.js and whatsnew.js in town.html, and `arcade/sw.js` `CACHE` | [cache-and-versions.md](cache-and-versions.md) |
| 11 | Smoke the game and the arcade; check the town at phone and iPad size (`town.html?board=demo&n=4&news=1` shows the board) | [testing.md](testing.md) |
| 12 | Push; load the live page; run the robot against the live site | |
| 13 | **Portfolio card**, first in its kind group, counts bumped | [covers-og-portfolio.md](covers-og-portfolio.md) |
| 14 | Handbook: add the game to `games.md` (and `cast.md` if a buddy changed) | `arcade-handbook` |
| 15 | Tell Jaime it's live in one short message with the link; say once if something needs her own ears or eyes | |

Rules that came from mistakes:

- No game ships with a blank wallpaper behind the board.
- Food drawings wait for Jaime's review before going live.
- A game that changes a friend's look needs the friend's pictures redone everywhere ([cast-and-props.md](cast-and-props.md)).
- A big update to a known game (new worlds, new levels) uses `ARCADE_UPDATED` or the `fresh:` date in games.js
  and gets its own notice paper; small fixes don't.
