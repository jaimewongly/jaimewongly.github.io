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
   not the oldest (newest: stained-glass, jazz-jam, marble-run, trail-ride, hive-five).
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
   - its `ARCADE_GAMES` entry: `id, name, url, img: "img/<id>.jpg", saves, blurb, color, tags` and a `read(s)` that
     turns its save into stat chips, read only, every key may be missing.
5. **Save prefixes**: `saves: ["<prefix>"]` in that entry, right after `img`, covering every localStorage key the
   game writes (old names too). Move my progress builds its list from these; `python tools/check_launch.py <id>`
   fails if a key in the game's code isn't covered.
6. **Smoke hook** in `tools/smoke/hooks.json`: a way to force the win (`"js": "__x.demoWin()"`, with shot times).
   Build the test switch in from the start.
7. **Cover placeholder is not yours to invent:** don't make a `tools/tile.html`. The hub makes the cover with
   `arcade/tools/covers/covers.html` ([covers-og-portfolio.md](covers-og-portfolio.md)).
8. Run `python tools/smoke/smoke.py --only <folder>` and `python tools/smoke/friends.py` if friends appear.
   **Friends who visit wear their closet outfits**: draw them live with `../dress-up/js/visit.js`, never only a
   baked usual look ([cast-and-props.md](cast-and-props.md)). Test it with a saved outfit.
9. Commit on your branch with a message that says what the game is, its save key, and "hidden until launch".

## Stage 2: the hub launches it

Do all of these. Missing one has happened before (no notice paper, no portfolio card, a cover made the wrong way).

| # | Step | Where |
|---|---|---|
| 1 | Cover with a cast **buddy** (Jaime picks or OKs the buddy and prop) | `arcade/tools/covers/covers.html`, saved to `arcade/img/<id>.jpg` |
| 1b | **Square card picture** (the shelf and the notice board show this one) | `render_covers.py --boards --sq-boards <id>`, `square/grab_friends.py <id>`, `square/make_squares.py <id>`: [covers-og-portfolio.md](covers-og-portfolio.md) 1b |
| 2 | Share picture, from the cover | `python arcade/tools/og/make_og.py`, copied to `<game>/og-image.jpg` |
| 3 | Unhide: delete the `ARCADE_HIDDEN.push` line | `arcade/js/games.js` |
| 4 | `ARCADE_ADDED["<id>"] = "<launch day>"` (drives the "New games!" board) | `arcade/js/games.js` |
| 5 | Check its town place and its order within the place | `ARCADE_PLACE`, `ARCADE_ORDER` |
| 6 | **Notice-board notice**: one line at the top of `NEWS_DATA`, `{ game: "<id>", date: "<launch day>" },`. It is a small card (cover, name, where it lives; a tap plays), several to a page: see "Notice-board notices" below | `arcade/js/town.js` |
| 7 | **What's new** line at the top, under today's date, in plain warm words | `arcade/js/whatsnew.js` |
| 8 | Museum sign, if the game belongs to a hall (Jazz Jam's lounge sign, shown once the game is out of `ARCADE_HIDDEN`) | `arcade/museum.html`, `arcade/js/museum.js` |
| 9 | Cast: if the game is a friend's new home, the closet's home-game entry | `dress-up/js/closet.js`, `dress-up/tools/build_visit.py` |
| 10 | Bump `?v=` on games.js in the four pages, town.js and whatsnew.js in town.html, and `arcade/sw.js` `CACHE` | [cache-and-versions.md](cache-and-versions.md) |
| 11 | Smoke the game and the arcade; check the town at phone and iPad size (`town.html?board=demo&n=4&news=1` shows the board) | [testing.md](testing.md) |
| 12 | Push; load the live page; run the robot against the live site | |
| 13 | **Portfolio card**, first in its kind group, counts bumped | [covers-og-portfolio.md](covers-og-portfolio.md) |
| 14 | ~~Friend postcard~~: RETIRED 2026-12-30 (Jaime: the pictures came out too plain); skip this step | `arcade/js/letters-postcards.js`, `arcade/tools/letters/game_shots.py` |
| 15 | Handbook: add the game to `games.md` (and `cast.md` if a buddy changed) | `arcade-handbook` |
| 16 | Tell Jaime it's live in one short message with the link; say once if something needs her own ears or eyes | |

## Friend postcards: RETIRED 2026-12-30, kept for reference only

Jaime, 2026-12-30: "we should have a postcard for every game". Every game has a postcard in the town mailbox, from a
friend who is there, sent only once she has played that game. A new game gets its postcard at launch:

1. **Who sends it.** The game's home friend, or its cover buddy; if that friend already has four game postcards,
   another friend who fits the place. Every friend should send some (`cast.md` lists the 21).
2. **The words.** One line in `arcade/js/letters-postcards.js`: `{ id: "post-<id>", f: "<friend>", g: ["<id>"],
   src: "game:<id>", title, where, me, t }`. `title` is the plate on the picture (2 or 3 words), `where` sits under
   the sender's name on the back ("at the tide pools"). `t`: about 30 words in that friend's own voice (their
   section in `letters-data.js` says how they write: Baba's exact times, Pip's nose, the moles saying hello) about
   being at or playing that place. No "!", no closing question, no guilt, nagging or streaks.
3. **The picture.** A recipe line for the game in `arcade/tools/letters/game_shots.py`: the game's own scene
   (the default; `keep` the board if it is plain HTML, `go` to press through its menus), or `compose` (its backdrop
   with its mid-game cover board from `arcade/tools/covers/boards/`) when a fresh board would look empty. Then
   `python arcade/tools/letters/make_letter_art.py --only post-<id>` bakes `arcade/img/letters/post-<id>.webp`.
   `me` puts the tiny sender in the corner the picture keeps clear (`{ x: 96, ... }` lower left, `x: 584` lower right).
4. **Look at it.** `arcade/tools/letters/game_postcards.html` (repo served) shows every game postcard as the town
   draws it, labelled. Same review as all art: Mr. Picky plus an independent reviewer. An empty or weak picture
   doesn't ship: fix the recipe first. House rules apply (flat colour, #7a4e32 outline, no stripe, gingham or
   checker backgrounds, no barns, no bugs but beetles, fireflies, caterpillars and snails).
5. **Check.** `python arcade/tools/letters/check_letters.py` (0 fail) and `python arcade/tools/letters/robot_cards.py`,
   then bump `letters-postcards.js?v=` in `arcade/town.html` and the arcade `CACHE`.

## Notice-board notices: small cards, several to a page

Jaime, 2026-12-29: "When you see a notice board, there's lots of things that fit at once, not gigantic ones that
take up the whole board." Every notice is a **small pinned card**: a little picture, a short title (about 3 words)
and one short line (about 4 words). Four fit a phone page (two by two), six an iPad page. Never a big paper that
fills the board. The picture is the game's **square card picture** (Jaime, 2027-01-02), never the old wallpaper-and-shelf cover.

- **Adding one is one line** at the top of `NEWS_DATA` in `arcade/js/town.js` (newest first):
  - a new game: `{ game: "strata", date: "2026-12-30" },` (picture, title and "at the Harbour" come from games.js;
    it stays up about 5 weeks; add `until:` to change that)
  - other news: `{ id: "favs-10", date: "2026-12-28", img: "img/dress-up.jpg", head: "10 favourites", line: "in the Closet", note: "...", links: [["Pick favourites", "/dress-up/"]] },`
- A tap on a game's card plays it. Give a `note` only when there is more to say: then the tap opens a bigger paper
  with that text and its `links` buttons, and "Back to the board".
- The board packs the pages itself: each posting day's notices fill a page until it holds 4, then the next page
  starts (the Page N of M arrows). New friends (`NEW_PALS`) and big updates (`ARCADE_UPDATED` in games.js) get the
  same small card, with their bigger paper behind it.
- Check: `town.html?board=demo&news=1` (the notices) or `?board=show`, at 390x844, 320x568 and an iPad; the
  smoke's board-papers check fails a page with more than 4 cards, a big paper on a page, or words spilling out.

## games.js is the master list

`arcade/js/games.js` is the one list of games. Everything that needs "every game" reads it, or is checked
against it. Adding, hiding, renaming or retiring a game is a games.js change first; never start a new hand-kept list.

Read straight from games.js (nothing else to edit):

| What | How |
|---|---|
| The shelf, the List, search, chip counts | `arcade/js/arcade.js` (`ARCADE_GAMES`, `ARCADE_HIDDEN`, `ARCADE_ORDER`, `ARCADE_KIND`) |
| The town: which building each game is in, the "New games!" board, ribbons | `town.js` / `town-art.js` (`ARCADE_PLACE`, `ARCADE_ADDED`, `ARCADE_UPDATED`, `ARCADE_TOWN_TWINS`) |
| Move my progress: which saves move | `move.js` builds its list from every entry's `saves:` (hidden and retired games too) plus `OTHER_SAVES` (`arcade.`, `cozy.`, `sound-lab-`) |
| The museum café's Menus card: names, hidden games left out | `museum.js` `menus()` |
| Offline pre-load in the installed web app | `arcade.js` `preloadGames()` |
| The smoke robot's game list | `tools/smoke/smoke.py` `read_games()` |
| Cover check, share pictures, card colours | `arcade/tools/covers/check_covers.py`, `arcade/tools/og/make_og.py` |
| The iPhone app's games | the app repo's `build.py` `live_games()` reads games.js at the ref (every entry not hidden, minus `config.json` `exclude_games`) |

Can't be derived (hand-picked content or another repo), so `python tools/check_launch.py --all` checks them:

| What | Check |
|---|---|
| `saves:` prefixes vs the game's own localStorage keys | FAIL if a key in its code is uncovered, or an entry has no `saves:` |
| `ARCADE_ADDED`, `ARCADE_PLACE`, `ARCADE_KIND`, `ARCADE_ORDER` | FAIL if the game is missing |
| Notice-board papers (`town.js` `NEW_NEWS`), What's new (`whatsnew.js`) | for a fresh game: no paper WARN, no line FAIL |
| `tools/smoke/hooks.json` win hooks | FAIL if missing |
| Cover recipe (`covers.html` CTHEME) and `arcade/tools/covers/themes.py` row | FAIL if missing |
| Cast homes (`dress-up/tools/build_visit.py` `ARCADE`) | FAIL if a home isn't a games.js id, WARN if it's hidden |
| Portfolio cards and chip counts (portfolio repo) | WARN if a live game has no card, or a count doesn't match the cards |

Fine as they are: `arcade/sw.js` `SHELL` (the arcade's own files plus a few shared scripts, no game list);
`peek.js` `FRIENDS` and `outfits.js` `BANK` (art for the games that have it; no entry just means no peeker);
museum halls and signs (each tied to one game's data, written by hand); the retired `arcade/tools/cards/`.

Rules that came from mistakes:

- No game ships with a blank wallpaper behind the board.
- Food drawings wait for Jaime's review before going live.
- A game that changes a friend's look needs the friend's pictures redone everywhere ([cast-and-props.md](cast-and-props.md)).
- A big update to a known game (new worlds, new levels) uses `ARCADE_UPDATED` or the `fresh:` date in games.js
  and gets its own notice paper; small fixes don't.
- The `fresh:` tag reads "New levels!"; add `freshKind: "foods"` for "New foods!" (Snug Lunch's new lunches). Other
  wordings are one more line in `FRESH_KINDS` in games.js.
