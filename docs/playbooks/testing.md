# Testing

## The smoke robot (every change)

Full docs: [tools/smoke/README.md](../../tools/smoke/README.md). Needs Python 3.12+, Edge, and Pillow.

    python tools/smoke/smoke.py --only <folder>[,<folder>]     # the games you touched
    python tools/smoke/smoke.py                                 # after a house/ or arcade/ change
    python tools/smoke/smoke.py --ref origin/main --only <f>    # the same game as it is on main, to compare
    python tools/smoke/smoke.py --compare                       # newest run against the baseline
    python tools/smoke/smoke.py --files --against https://jaimewongly.github.io   # after a publish

It opens each game at 390x844, 320x568 and 1024x1366 with touch, on a clean save, a fixed clock and fixed dice,
and fails on console errors, 404s, sideways overflow and runaway effects. Results go to `tools/smoke/out/<date>/`
(not committed). A full run is slow: run it in the background.

### Win hooks (`tools/smoke/hooks.json`)

Each game should have a way to force its win, so the robot photographs the win show at 0.5, 2 and 5 s.
Keyed by **folder name**. Copy an existing line:

    "stained-glass": [{"name": "win", "js": "__glass.demoWin()", "shots": [1, 3.5, 6.5]}]

`query` adds to the address (`?winmock=1`), `js` runs once the page settles (end with `, 1` if it returns
nothing useful). Every new game ships with one; about 30 older games still lack one ([DRIFT.md](DRIFT.md)).
Expose the hook on a short global (`window.__<game>` or `window.<GAME>.demoWin`) that works on the live site too,
not only on localhost.

## The zoom check (any art change, before a sheet goes to Jaime)

    python tools/smoke/zoomcheck.py <folder> [--theme <look>] [--sizes iphone,ipad] [--compare <prop ids>] [--out <png>]

One contact sheet: the play screen as on the phone, then a 3x3 split re-rendered at 3x, plus the house library's
drawings of `--compare` props. Look at every close-up against the prop detail bar (handbook art-bar.md) and fix
anything plainer than the library before sending the sheet. A self-check: it never adds a wait for Jaime.
One sheet per look. Details in tools/smoke/README.md "The zoom check".

## The drift checks (static, no browser)

Six read-only scripts in `tools/`, each printing PASS / WARN / FAIL per game ([DRIFT.md](DRIFT.md)):

    python tools/check_house.py [folders]      # ../house/ files (no own copies), overflow clip, ?v= on every tag, no emoji, no vibrate/confirm
    python tools/check_versions.py [folders]   # since origin/main: CACHE moved, changed files' ?v= moved, tagged files in SHELL, games.js in 5 pages
    python tools/check_launch.py <id> | --all  # a launched game has cover recipe, cover, og, games.js entries, saves: prefixes, hook, paper, What's new
    python tools/check_wins.py [folders]       # GRACE = 1200, "Tap to skip" chip, How to play closes on any tap (WARN only)
    python tools/check_collect.py [--list]     # museum finds: every id a game gives is in its museum room with art, unobtainable items,
                                               # no repeated top-level const in reward modules, reward scripts ?v= tagged and in SHELL
    python tools/check_props.py [folders]      # house props: a page that draws a prop loads the file it lives in (props.js or a
                                               # props-*.js group file, after props.js) (FAIL); a page loading a prop file it
                                               # never draws from (WARN). --list shows what each page draws. merge_helper runs it.

Every smoke run adds them to its report ("Drift checks"), for the games in that run; they report and never fail
the run. `python tools/smoke/smoke.py --drift [--only <folders>]` runs only them. A new game should come out
PASS on all four (check_wins may WARN for a short toast win).

## The collecting check (any change to a game that gives museum finds, or to the museum)

    python tools/smoke/collect.py [games] [--no-full]

One headless browser: for each giving game (the five plant games, Beetle Match, Two by Two fish and cupcakes, Trench
Lights, Strata, Hoodoo Digs) it wipes the saves, plays a win through the game's real saving path, checks a new id is
saved and its find card shows, then opens the museum room and checks the find is shown as found. Then the same with
the whole collection already found (no crash, nothing saved twice, a card still shows). Note: a plant game's `?demo=`
pages never save, and Strata's, Hoodoo Digs' and Trench Lights' smoke `win` hooks play the show without giving a
find, so the robot uses the games' own taps and digs instead.

## The friends check (any cast change, every launch)

    python tools/smoke/friends.py

Reads the code (no browser) and writes `tools/smoke/out/friends.md`: every file that lists the cast and who is
missing, mentions of retired friends, and copies of the closet's files that no longer match. A list that is short
on purpose goes in `tools/smoke/friends.json` `on_purpose`, with the reason.

## Game checkers

| Game | Checker |
|---|---|
| Toot Toot Rally | `python racer/tools/track_check.py --tracks <id>` (see `racer/docs/`) |
| Generated puzzles | the game's own `tools/check.html` or `tools/check_gen.html` (unique answers) |
| Hand-made puzzle sets | `fours-company/tools/check_puzzles.py`, `pixel-pals-picross/tools/check_puzzles.py`, `plain-crossword/tools/check.py`, `cryptic-crosswords/tools/check.py` |
| Dress-up fit | `dress-up/tools/check-tiles.html`, `bath-time/tools/clip-check.html` (whole cast in every closet option; `?control` proves it catches clipping) |
| Sound levels | `sound-lab/tools/volume-check` ([sound-and-music.md](sound-and-music.md)) |

## The click-through (before every launch and every app build)

A tester who did not build the game clicks **everything** at 390x844, 320x568, 844x390 and 1180x820, with touch
and a 47px notch inset: every button twice, every toggle on-off-on, How to play closed three ways, leave mid-game
and carry on, reload mid-game, finish a game, lose a finger lift mid-drag (`pointercancel`, `blur`,
`visibilitychange`), drag with two fingers, rotate, every random button several times, the console the whole
time. The full list is in the handbook's new-game checklist, section 7.

The tester fixes real bugs (with a cache bump), may enlarge a too-small tap area without changing its look, and
**reports** anything that changes the look or feel.

## Browser hygiene

One headless browser per helper on its own port; serve with `python -m http.server <port> --bind 127.0.0.1`;
stop only your own processes. About six browser helpers at once is the PC's limit.
