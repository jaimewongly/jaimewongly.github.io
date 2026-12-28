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

Scripts that do it for you:

- Teeny Golf: `python teeny-golf/tools/bump.py` (all `?v=tgN`, `CACHE`, and rebuilds `SHELL`).
- Racer: every racer script carries the same `?v=trNNN`; `track_check.py`'s `static` check fails if one is off.

## The arcade (`arcade/`)

- `CACHE = "arcade-vNNN"` in `arcade/sw.js`. Numbers are handed out by the hub (it keeps "next free vNNN" in its
  notes); a helper on a branch can leave the bump to the hub, but must say so in the hand-off.
- `arcade/js/games.js` is loaded with a `?v=` by **four pages: `index.html`, `town.html`, `museum.html` and
  `move.html`**. Change games.js, bump all four (same tag).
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

Load the live page and confirm the new `CACHE` name is served and the console is clean. Log it as
"PUSHED <sha>, arcade-vN; next free vN+1".

## Cheap check worth adding

A small script (`tools/check_versions.py`, not written yet) could, per game: list files in `index.html` tags that
are missing from `SHELL`, files whose content changed since `origin/main` without a `?v=` change, and a `CACHE`
that didn't move when any file did. That would catch most stale-cache bugs before the hub merges.
See [DRIFT.md](DRIFT.md).
