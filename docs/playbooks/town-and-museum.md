# The town, rooms and the museum

All of it lives in `arcade/`. Every file's top comment is its full API; read it before adding.

## Town places (`arcade/town.html`, `arcade/js/town.js`)

- Every game on the shelf has a place in `ARCADE_PLACE` (`arcade/js/games.js`): castle, observatory, windmill,
  booknook, bakery, cottage, fair, station or harbour. A game left out still shows in the Town Square sheet
  under "New", with a console warning. The racer lives at the Speedway (town.js), not in a place.
- Order inside a place follows `ARCADE_ORDER`.
- Check every change at phone and iPad sizes, and with the test switches:
  `town.html?season=winter&time=night&rain=1`, `town.html?board=demo&n=4&news=1` (the notice board),
  `?board=show` (every paper).
- Town buildings drawn elsewhere (the racer's town track) stay on-model with `arcade/js/town-art.js`.
- Seasonal decorations use props from `house/js/props.js` ([cast-and-props.md](cast-and-props.md)).

## The notice board and What's new

- `NEWS_DATA` in town.js: one line per notice, shown as small cards, four to a phone page (since 2026-12-29; field
  list in [launch-a-game.md](launch-a-game.md) "Notice-board notices"). A card with a `note` opens a bigger paper.
  `NEW_PALS`: cards for new friends. `ARCADE_UPDATED` in games.js: a "New in town!" card and tile ribbon for a
  big update to a known game.
- Papers are never shown on a first visit, run until their `until` day (about 5 weeks), and are seen once closed.
- `arcade/js/whatsnew.js`: newest day first, plain warm sentences for players, no code words, no real people's
  names. `{ t: "...", app: true }` for app-only items.
- The same short list of changes feeds three places: What's new, the board papers and the App Store notes.

## Rooms (`arcade/room.html?b=<building>`)

- Your room is one file, `arcade/js/room-<id>.js`, copied from `room-cottage.js`, registered with
  `COZY_ROOMS.add({ id, title, sub, view, mark, needs, slots, activities, draw })` (the full API is at the top of
  `arcade/js/rooms.js`). Add one `<script>` line to `room.html` after `room-cottage.js` and before `room-page.js`.
- Every room has a wall slot, a floor slot and one gentle activity, plus a nod to each game that lives in the
  building. Use `api.uid()` for every pattern and clipPath id. Show finds with `api.shelf` and `api.spot`;
  plushies with `api.plush(castId)`.
- Every picker option is drawn well, not only the default: render them all for review ([art-review.md](art-review.md)).
- Check at 390x844, 375x667, both sideways sizes and 820x1180.
- Add the room file (and any game art it borrows) to the arcade `SHELL` in `arcade/sw.js`, and bump the cache.

## The museum (`arcade/museum.html`)

- The museum only **reads** other games' saves, never writes them. What it reads and how is listed at the top of
  `arcade/js/museum-data.js` (`window.MUSEUM_DATA`).
- The secret-tier rule lives only in museum-data.js (`shown(kind)`): secret finds aren't shown at all, not even as
  a silhouette, until found. Every view uses it.
- A hall that shows a game's finds reuses that game's own art file and its own collection reader (the Dinosaur
  Hall loads `../strata/js/creatures.js` and the six ex-Hoodoo dinosaurs' `dino-art.js`), never a redrawn copy. Add borrowed files to the arcade
  `SHELL`.
- A game that belongs to a hall gets a sign or link there, hidden while the game is in `ARCADE_HIDDEN` (Jazz Jam's
  lounge sign: `#mu-jzplay` in museum.html, shown by museum.js).
- The aquarium goes on under the deep's shelf with the Trench Lights friends (twilight, midnight, the trench): their spots are
  `DEEP_HOME_ALL` in `arcade/js/museum-aqua.js`, their drawings the game's own `trench-lights/js/creatures*.js`
  ([sea-creatures.md](sea-creatures.md)).
- **Every collection counts out of 100** (Jaime, 2026-12-30; the Cafe's cupcakes are 11): the Aquarium 100 (11 Two by
  Two sea friends + 89 Trench Lights friends; the two secret Two by Two tiers add on top once found, by the secret-tier
  rule), the Bug Zoo 100 beetles, the Conservatory 100 plants, and the Dinosaur Hall 100 CREATURES (the 6 hall
  dinosaurs (ex-Hoodoo Digs, retired 2027-01-01) + Strata's 94, each counted when all its pieces are found: `MUSEUM_DATA.creatures()`; the pieces, fossils
  and gems still show inside the hall and its book). Hall cards, statues, room signs and the books all use `count()`.
  Adding a creature to a game changes the total: keep it at 100 or tell Jaime.
- Plaques reuse the menu-page look. Bug Zoo bugs live behind glass (that's the one place bugs are welcome).
