# Cache and version bumps

Players keep every game saved for offline play. Without a bump they keep seeing the old files. This is the most
repeated chore in the repo (hundreds of commits), so do it the same way every time.

## A game (`<game>/`)

On **every** change that ships:

1. `CACHE` in `<game>/sw.js`: `const CACHE = PREFIX + "N"` becomes `N + 1`. (`PREFIX` is `"<folder>-v"`; never
   rename it, old caches are cleaned up by prefix.)
2. `?v=` on every `<script>` and `<link>` tag whose file changed, **in every page that loads it** (second pages
   such as `menu.html`, `photo-wall.html` or a gallery are the ones people miss).
3. A new file goes into `SHELL` in sw.js, or it won't work offline.
4. Game art the game loads lives in `img/` (the app build leaves most other art folders out).

Tag style: use the game's own existing style. Most use a date plus a word (`?v=20261229glass`); counter games keep
their counter (`tgNN` Teeny Golf, `trNNN` racer, `sotN`, `pbN`, `rpN`, `mpN`, `blN`, `bcN`).

### The shared bump script: `python tools/bump.py <folder>`

Run it once you're done changing a game, before you commit. It compares the folder with `origin/main` (committed
and uncommitted changes; `tools/`, `docs/` and `*.md` don't count) and:

1. moves `CACHE` in `sw.js` up by one, unless it has already moved on this branch;
2. moves the `?v=` of every changed script or stylesheet, in **every** root page of the folder (index.html,
   menu.html, photo-wall.html, ...), unless that tag already moved. It keeps the game's tag style: a shared
   counter on every own tag (racer `trNNN`) moves all of them together; a per-file counter (`sotN`) goes to the
   folder's highest + 1; anything else gets today's date and a word (`--word glass` gives `20261229glass`,
   default `fix`);
3. lists tagged files missing from `SHELL` (it never edits SHELL: add them by hand).

Options: `--dry-run` says what it would do; `--base <ref>` compares with something else. Files are rewritten
byte for byte apart from the tags (line endings kept).

- `python tools/bump.py house` after changing a `house/` file: a new `?v=` for that file in every page in the
  repo that loads it, then the CACHE bump for each game whose page changed (arcade CACHE excepted, below).
- `python tools/bump.py arcade` moves the games.js tag in all five pages together and leaves `arcade/sw.js` to
  the hub.
- Teeny Golf keeps its own `python teeny-golf/tools/bump.py` (all `?v=tgN`, `CACHE`, and rebuilds `SHELL` with
  every picture); `tools/bump.py teeny-golf` just runs that one.
- Racer: every racer script carries the same `?v=trNNN`; `track_check.py`'s `static` check fails if one is off
  (`tools/bump.py racer` moves them all at once).
- Tags written by a script (a Worker url, a `document.write`) aren't seen: bump those by hand.

Then check it: `python tools/check_versions.py <folder>` (below).

## The arcade (`arcade/`)

- `CACHE = "arcade-vNNN"` in `arcade/sw.js`. Numbers are handed out by the hub (it keeps "next free vNNN" in its
  notes); a helper on a branch can leave the bump to the hub, but must say so in the hand-off.
- `arcade/js/games.js` is loaded with a `?v=` by **five pages: `index.html`, `town.html`, `museum.html`,
  `move.html` and `order.html`** (the shelf-order helper page). Change games.js, bump all five (same tag).
- `town.js` and `whatsnew.js` are tagged in `town.html`; museum files in `museum.html`; room files in `room.html`.
- The arcade's `SHELL` also lists files **borrowed from games** (`../hoodoo-digs/js/art.js`,
  `../dress-up/js/cast.js`, `../stuffy-sort/js/plushies.js` and more). Changing one of those means an arcade
  bump too.

## The house files (`house/`)

Every game loads them from `../house/` with a `?v=` tag (`house-kit.js?v=20261227care`). After changing one:

- bump its `?v=` in **every** page that loads it (grep for the file name across the repo), and the arcade's tag
  if the arcade loads it;
- smoke every game (`python tools/smoke/smoke.py`), because every game runs it.

## After the push (the hub)

`python tools/merge_helper.py <branch>` lands a helper branch in one go: merges origin/main (resolves
CACHE-only and line-ending-only conflicts itself, stops on any other), sets arcade CACHE to main + 1 when arcade
files changed, runs check_versions, pushes to main, removes the worktree and branch. `--dry-run` first if unsure.

Load the live page and confirm the new `CACHE` name is served and the console is clean. Log it as
"PUSHED <sha>, arcade-vN; next free vN+1".

## The check: `python tools/check_versions.py`

Read only. For each game with changed files since `origin/main`: FAIL if `CACHE` didn't move, or a changed file
(or a changed `../house/` file) is still loaded with its old `?v=`. For every game: FAIL if a game file loaded by a
tag is missing from `SHELL` (WARN for borrowed `../house/` files, which the `?v=` prefetch keeps anyway). For the
arcade: the games.js tag must match in all five pages and move when games.js changes; an unmoved arcade `CACHE`
is a WARN (the hub bumps it). It also runs inside every smoke run's report ("Drift checks"), and alone with
`python tools/smoke/smoke.py --drift`. See [DRIFT.md](DRIFT.md).
