# Cozy Arcade: house rules for every session and helper

This repo serves every game at jaimewongly.github.io (GitHub Pages, public). Plain HTML, CSS and JS, no build step.
Jaime owns it and decides every look. Most recurring jobs already have a **known good way**: use it, don't invent a
new one. The playbooks below are short; read the one for your job before you start.

## Before you do X, read Y

| Job | Read first |
|---|---|
| Launch a new game (or build one hidden for launch) | [docs/playbooks/launch-a-game.md](docs/playbooks/launch-a-game.md) |
| Arcade cover, share picture (og), portfolio card, notice-board paper | [docs/playbooks/covers-og-portfolio.md](docs/playbooks/covers-og-portfolio.md) and `arcade/tools/covers/README.md` |
| Any change to a live game (pushing, caches, ?v tags) | [docs/playbooks/cache-and-versions.md](docs/playbooks/cache-and-versions.md) |
| Testing: smoke robot, win hooks, friends check, click-through | [docs/playbooks/testing.md](docs/playbooks/testing.md) |
| Header, How to play, settings, win card, tap-to-skip, haptics, icons, menus, dragging | [docs/playbooks/game-ui.md](docs/playbooks/game-ui.md) |
| A win show | [docs/playbooks/wins.md](docs/playbooks/wins.md) |
| Sounds, music, volume levels | [docs/playbooks/sound-and-music.md](docs/playbooks/sound-and-music.md) |
| Drawing a cast friend, a closet outfit, or a common prop | [docs/playbooks/cast-and-props.md](docs/playbooks/cast-and-props.md) |
| Any new art or art pass (Mr. Picky review) | [docs/playbooks/art-review.md](docs/playbooks/art-review.md) |
| Generated puzzles, unique answers, word lists | [docs/playbooks/puzzles-and-words.md](docs/playbooks/puzzles-and-words.md) |
| Town places, rooms, museum halls, seasons | [docs/playbooks/town-and-museum.md](docs/playbooks/town-and-museum.md) |
| A Trench Lights deep-sea friend (drawing, data, odds) | [docs/playbooks/sea-creatures.md](docs/playbooks/sea-creatures.md) |
| Drawing a plant (the Conservatory, any plant art) | [docs/playbooks/plants.md](docs/playbooks/plants.md) |
| The iPhone/iPad app hand-off | [docs/playbooks/app-handoff.md](docs/playbooks/app-handoff.md) |
| A new Toot Toot Rally track | [racer/docs/NEW-TRACK-RECIPE.md](racer/docs/NEW-TRACK-RECIPE.md) + [NEW-TRACK-CHECKLIST.md](racer/docs/NEW-TRACK-CHECKLIST.md) |
| A new Teeny Golf world or hole | [teeny-golf/docs/NEW-WORLD-RECIPE.md](teeny-golf/docs/NEW-WORLD-RECIPE.md) |
| Where games still differ, and the agreed fix | [docs/playbooks/DRIFT.md](docs/playbooks/DRIFT.md) |

The index of all playbooks is [docs/playbooks/README.md](docs/playbooks/README.md). If you find a better way, change
the playbook in the same branch, so the next helper finds it.

## House rules (design)

- **Flat retro chibi.** Flat fills, one outline colour everywhere: warm brown **#7a4e32**, round joins. No gradients,
  gloss, blur, glows or soft drop shadows on characters, tiles or buttons. Fredoka font. Cream paper #fffaf3.
- **Cast animals** are all one size: the house body, measured feet to head top (not hats). Round belly patch,
  tall-oval eyes with cream rings, pink cheeks #ffb0c0, held things in the right paw (never the mouth), one mouth or
  one beak. Never draw a cast friend from scratch: start from `dress-up/js/cast.js`. Names are fixed; check
  `dress-up/js/closet.js` before writing one.
- **Common items** (food, plants, teacups, gems, books, furniture) come from `house/js/props.js`. Not there? Draw it
  into props.js, not into one game.
- **No emojis** in any game or the arcade. Use the drawn icons in `house/js/house-icons.js`.
- **No bugs** except beetles, fireflies, caterpillars, snails and worms (bugs behind glass in the museum are fine;
  the existing Tile Garden bees and the Spider Solitaire spider stay).
- **No vertical-stripe or gingham backgrounds** in new work (purposeful stripes like racing kerbs are fine).
- **No barns** (brown coops and stables instead). **No wild big animals as scenery**: anything big is a cast-style
  friend (sea creatures and sea turtles are welcome). No owls or dragons unless asked. No teeth or claws.
- **No 2D flips** (`scaleX(-1)` or card flips to fake a turn). Use a pop, swing, hop or fade.
- **No streak counters** or "days in a row". Dailies and best times are fine.
- **Wins are long and showy.** Never shorten one unasked. Every win skips with a tap after a **1.2 s grace**. No
  unskippable pop-ups. An art pass never changes how a win behaves.
- **Less friend cheering.** No running praise from friends in solo play or on win cards. Friends appear in a role
  (opponent, customer, host) or as silent cameos.
- **Forgiving.** Mistakes never punished, soft losses, never "game over". Hints fix wrong marks first.
- **Generated-puzzle games are endless only:** difficulty and size pickers, no level list, no daily.
- No ads, coins, tip jar or selling, ever. No gambling look. No brand look-alikes or trademarked names.
- Don't call everything "cozy" in blurbs and taglines; say what the game is. The brand name stays.
- Mock first for any look change: one phone-size view, at most three options (A, B, C), with your pick.
- Mobile first: check 390x844, 320x568, 844x390 and iPad 1180x820. Below the notch, above the home bar.
- **Public repo:** game and design rules only. Never commit personal details, real people's names beyond what's
  already public, machine paths, emails or secrets.

## Repo layout

- `<game>/` one folder per game, served at `/<game>/` (index.html, css/, js/, img/, sw.js, og-image.jpg,
  optional docs/ and tools/). Game ids in `arcade/js/games.js` can differ from folders (`sunny-slice`,
  `picross`, `teacup-cryptics`).
- `house/` shared files every game loads: `js/house-kit.js`, `js/house-icons.js`, `js/winfx.js`, `js/props.js`
  (gallery `props.html`), `js/trees.js`, `css/house-base.css`, `css/house-frame.css`. A change here reaches every game:
  smoke all of them.
- `arcade/` the shelf (`index.html`), the town (`town.html`), the museum, rooms, `move.html`, `order.html`.
  `arcade/js/games.js` is the game list; `town.js` the town and notice board; `whatsnew.js` the What's new list.
  `arcade/tools/covers/` covers, `arcade/tools/og/make_og.py` share pictures.
- `dress-up/` the Dress-Up Closet, the source of every cast drawing (`js/cast.js`, `js/visit.js`).
- `tools/smoke/` the smoke robot. `docs/playbooks/` these playbooks. `sound-lab/` sound tool pages.

## games.js is the master list

`arcade/js/games.js` is the one list of games: the shelf, town, Move my progress (each entry's `saves:` prefixes),
museum menus, offline pre-load, smoke robot, covers, share pictures and the app build all read it. What can't read it
(win hooks, cover themes, papers, What's new, cast homes, the portfolio) is checked against it by
`python tools/check_launch.py --all`. Never start a new hand-kept list of games. Full table: "games.js is the master
list" in [docs/playbooks/launch-a-game.md](docs/playbooks/launch-a-game.md).

## Test commands

    python tools/smoke/smoke.py --only <folder>[,<folder>]   # every change to a game, before hand-off
    python tools/smoke/smoke.py                               # after any change to house/ or arcade/
    python tools/smoke/friends.py                             # after any cast or friend-list change
    python tools/smoke/smoke.py --drift [--only <folder>]     # the four drift checks alone, no browser (DRIFT.md)
    python tools/check_versions.py                            # before hand-off: CACHE, ?v= tags and SHELL moved
    python racer/tools/track_check.py --tracks <id>           # every racer track change
    git diff --check                                          # no stray whitespace or line-ending damage

Run long jobs in the background. One headless browser per helper, its own port, bound to 127.0.0.1; stop only the
processes you started. Don't run more than about 6 browser helpers at once on this PC.

## Cache and version bumps (every change, or players keep the old version)

- Game: bump `CACHE` in `<game>/sw.js`, bump `?v=` on every changed script or stylesheet tag (in every page that
  loads it), add new files to `SHELL`. **`python tools/bump.py <folder>` does the first two and lists SHELL gaps**
  (it runs Teeny Golf's own `teeny-golf/tools/bump.py` for golf; racer's one `?v=trNNN` on all moves together).
  Then `python tools/check_versions.py <folder>` should pass.
- Arcade: bump `CACHE` in `arcade/sw.js` (`arcade-vNNN`; read the current number, the hub hands out the next free
  one). Changing `games.js` means bumping its `?v=` in all five pages that load it: `arcade/index.html`,
  `town.html`, `museum.html`, `move.html` and `order.html` (`python tools/bump.py arcade` does all five). Same for
  `town.js` and `whatsnew.js` in `town.html`.
- Details: [docs/playbooks/cache-and-versions.md](docs/playbooks/cache-and-versions.md).

## Line endings

`.gitattributes` says `* -text`: files are served byte for byte. Keep each file's existing endings (racer files are
LF). Never rewrite files with PowerShell Get-Content/Set-Content (it garbles emoji and endings). In Python, open
with `newline=""` to keep what's there.

## Git: helpers commit to branches, the hub merges and pushes

- Helpers work in their own worktree on their own branch, commit there, and **never push** or merge to main.
  The hub merges, bumps the arcade cache and pushes.
- Pull or rebase on `origin/main` before handing off. Commit only your own files; leave anyone else's work alone.
- Bug fixes may go live after testing; look or feel changes need Jaime's own yes (not another session's note).
- Never prune or remove worktrees you didn't make, or while helpers are running.
- End every commit message with:

      Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

## The private handbook

The full style guide, cast list, game list and decisions log live in the private `arcade-handbook` repo (same
machine: `../arcade-handbook/`). The playbooks here are the working summary; the handbook links back to them.
