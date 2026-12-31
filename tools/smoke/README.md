# The smoke robot

Opens every game in the arcade at three screen sizes and checks it still looks alive. It is the safety net for
moving the games into this repo and, later, for sharing code between them.

## What it checks

For each game, at iPhone (390x844), small phone (320x568) and iPad (1024x1366) sizes, with touch on:

- errors in the console and uncaught exceptions
- files that fail to load (404s)
- sideways overflow (the page is wider than the screen)
- runaway effects: the number of elements on the page and the time between frames, watched for about 4 seconds.
  A page whose elements keep growing, or whose frames average over 50 ms, fails. This is the "particle effect
  going crazy" check.
- a screenshot of the first visit (`--first`) and of a second visit, once the help has been seen (`--again`)

For games listed in `hooks.json` it also forces the win or big show and takes pictures 0.5 s, 2 s and 5 s in.
Games with no entry there are listed in the report as a to-do: they need a small test switch.

Every page gets a clean slate (no saved progress), a steady clock and steady dice, so two runs draw the same
puzzle and the pictures can be compared.

## Running it

Needs Python 3.12 or newer and Microsoft Edge (or Chrome). Pillow is needed for baselines and comparing
(`pip install pillow`).

    python tools/smoke/smoke.py                    # full run
    python tools/smoke/smoke.py --only teeny-golf  # one game
    python tools/smoke/smoke.py --ref origin/main  # each game as it is on origin/main, folders untouched
    python tools/smoke/smoke.py --compare          # newest run against the baseline
    python tools/smoke/smoke.py --save-baseline    # run, then replace the baseline pictures
    python tools/smoke/smoke.py --files --against https://jaimewongly.github.io   # file-for-file proof
    python tools/smoke/smoke.py --self-test        # break a copy on purpose; the robot must notice

## More checks

- **Stored key names.** After each first visit the robot notes the names of everything the game stored in the
  browser. They are listed in the report and kept with the baseline; `--compare` says if any game's names changed.
- **Save samples.** Put a copy of a player's stored data in `tools/smoke/saves/<path>/<name>.json`
  (one object: key name to value) and the robot loads it before the game starts, runs the same checks and
  takes a picture (`--saved-<name>--start`). To capture one, open the game in a desktop browser and run
  `copy(JSON.stringify(Object.fromEntries(Object.entries(localStorage))))` in the console. Look through a
  sample before committing it.
- **File for file.** `python tools/smoke/smoke.py --files --against https://jaimewongly.github.io` uses no
  browser: it fingerprints every committed file of each game and compares it with the same file on the live
  site (or in another folder holding `<path>/` for each game). Result in `files.md`. This is the proof that a
  move changed nothing.
- **Drift checks.** Every run (not `--live`, `--ref` or `--self-test`) also runs the four read-only checks in
  `tools/` (`check_house.py`, `check_versions.py`, `check_launch.py`, `check_wins.py`, `check_collect.py`,
  `check_props.py`) for the games in the run
  and adds their PASS / WARN / FAIL lines to the report under "Drift checks". They never fail the run.
  `--drift` runs only them, with no browser. See `docs/playbooks/DRIFT.md` and `docs/playbooks/testing.md`.
- **Prove the robot works.** `python tools/smoke/smoke.py --self-test` copies one game to a temporary folder,
  breaks it four ways (a thrown error, a missing file, a too-wide page, elements that keep multiplying) and
  checks that every one is caught.

Results land in `tools/smoke/out/<date>/`: `report.md`, `results.json` and the screenshots. That folder is
not committed. `--compare` adds `compare.md`, listing screens where more than 2% of the pixels changed
(`--threshold` to change it).

The robot uses one headless browser for the whole run and one small local web server, and stops both when
it finishes. A full run takes a while; let it run in the background.

## Where the games come from

- A game that already lives in this repo (`<path>/index.html`) is tested from here.
- Otherwise the robot looks in the folder next to this repo for a checkout whose `origin` is that game's repo.
  Folder names don't have to match.
- The list of games is the arcade's own `js/games.js` (hidden games are skipped unless `--include-hidden`).

To change any of that, copy `smoke.config.example.json` to `smoke.config.json` (never committed) and edit it.

## The baseline

`baseline/` holds small JPEG copies (half size or less) of a full run's screenshots plus that run's report. Games that are
always moving will differ a little between runs; `compare.md` is a list of screens to look at, not a verdict.

## The zoom check

At phone size a plain prop looks fine; Jaime zooms in with her eyes. `zoomcheck.py` is a helper's self-check before
sending a sheet (never a waiting step for her): one contact sheet with the play screen as on the device, then a 3x3
split of it re-rendered at 3x (a real retina-style zoom, not blown-up pixels).

    python tools/smoke/zoomcheck.py carrot-patch                          # tools/smoke/out/zoom/carrot-patch.png
    python tools/smoke/zoomcheck.py carrot-patch --theme night --sizes iphone,ipad
    python tools/smoke/zoomcheck.py lantern-festival --theme manor --compare lantern --out C:/somewhere/sheet.png

- `--theme NAME` clicks the game's look switch (the radio whose data-look / data-theme is NAME, or whose label
  names it); it says so if there is none.
- `--compare a,b` adds the house library's drawings of those props (house/js/props.js) at the same zoom, light and
  dark wall, to hold the crops against. Unknown names are listed.
- `--grid N`, `--zoom Z` change the split and the magnification. A game can name its own prop regions with
  `window.__zoomRegions = [{x, y, w, h, label}]` (CSS px) or `data-zoom="label"` on elements; those come first.

Look at every close-up against the prop detail bar (handbook art-bar.md) and fix anything plainer than the library.

## The friends-list check

`python tools/smoke/friends.py` reads the games' code (no browser) and writes `out/friends.md`:

- every file that lists the cast, and who is missing from it. The current cast is whoever the Dress-Up
  Closet can dress (`dress-up/js/cast.js`).
- every mention of a retired friend (`friends.json`), in code and in comments
- copies of the closet's shared files that no longer match the closet's own

A list can be short on purpose. Add the file to `on_purpose` in `friends.json`, with the reason, to stop it
being reported.
