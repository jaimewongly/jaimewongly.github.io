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

`baseline/` holds half-size JPEG copies of a full run's screenshots plus that run's report. Games that are
always moving will differ a little between runs; `compare.md` is a list of screens to look at, not a verdict.
