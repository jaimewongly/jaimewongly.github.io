# Drift: where games do the same job in different ways

Surveyed 2026-12-29 across the 57 game folders. **No cross-game refactor** (Jaime declined that as too risky):
the fix is the playbooks, cheap checks, and small targeted changes, one game at a time, each with a smoke run.
New games and any piece you touch follow the reference way in the playbooks. Fix the rest when a game is
opened for another reason, or in a planned polish tour.

Counts are from a code survey; a few "missing" items may be deliberate (a game with a very short win). Check the
game before changing it.

## Pipelines and tools (fix first: these cause the "different helper, different way" friction)

| Drift | Where | Suggested fix |
|---|---|---|
| Covers made outside the cover tool | own `tools/tile.html` in jazz-jam, marble-run, stained-glass, trail-ride (and plain-crossword has both a recipe and its own tile.html); bath-time only re-touched | Being fixed now: recipes in `arcade/tools/covers/covers.html` plus `check_covers.py`. Afterwards delete or mark the old tile pages "not used", so nobody copies them |
| Share pictures made outside `make_og.py` | own `tools/og.html` in chess-pals, cookie-box, cryptic-crosswords, dress-up, fish-tanks, spider-solitaire; own `tools/og-image.html` in big-top-meadow, lantern-festival, noon-and-moon, parcel-post, sock-drawer | Regenerate with make_og.py when each game's cover is next redone; add a "retired, use make_og.py" line at the top of each old page |
| Odd `og:image` tags | sparkle-swap (relative URL), spider-solitaire (`img/og.jpg`), cookie-box (`.png`), 14 games with no `?v=` | Point each at `og-image.jpg` with an absolute URL and `?v=` when next touched |
| Tools that still read the old frozen per-game repos | `arcade/tools/covers/covers.html` (`file:///.../code/arcade/...` friends), `dress-up/tools/gen.html` (`CODE = file:///.../code/`), `sound-lab/tools/volume-check/build.py` (`CODE = ...\code`) | Point each at this repo (a path relative to the tool, or a `?code=` default of `../../`). The old repos are frozen, so these silently read stale code |
| Stale instructions | `arcade/README.md` still describes the retired `tools/cards/make_cards.py` card kit; `little-pinball/README.md` says buzzes have a Settings switch (they don't); the handbook style guide says "each game is its own repo" | Update the text (done for CLAUDE.md and the playbooks; the two READMEs are small edits) |
| Golf's ace bench lives in a scratch folder | outside the repo | Move it into `teeny-golf/tools/ace-bench/`, pointed at the live `js/` files |
| Win hooks missing | 30 games have no `tools/smoke/hooks.json` entry: balloon-heights, bath-time, beetle-match, bonk-a-clown, cake-stacks, carrot-patch, chess-pals, circuit-trace, cookie-box, crossroads, dress-up, fish-tanks, fours-company, hamster-tubes, kakuro, little-constellations, masyu, noon-and-moon, pixel-pals-picross, plain-crossword, racer, roly-poly-lanes, slitherlink, snowfall-stars, sock-drawer, sparkle-swap, sunny-slice-pizzeria, sweet-sleuth, teeny-golf, yarn-paws | Add one per game as it's touched; several already have a localhost-only switch that just needs exposing |
| One bump script only | teeny-golf/tools/bump.py | Write one shared `tools/bump.py <folder>` (CACHE, changed `?v=` tags, SHELL check) instead of per-game scripts |
| `order.html` loads games.js with no `?v=` | arcade/order.html | Add the tag (then it's five pages, or keep order.html untagged on purpose and say so) |

## In the games (behaviour and markup)

| Drift | Where | Reference and fix |
|---|---|---|
| **Win skip without the 1.2 s grace** | big-top-meadow, circuit-trace, cookie-box, fish-tanks, little-lagoons, patchwork-sums, sock-drawer, toy-box | Add the grace (wins.md); a few lines each |
| **No win skip found** | 29 games, including balance, cake-stacks, carousel, galaxies, hamster-tubes, lantern-festival, masyu, parcel-post, pixel-pals-picross, slitherlink, spider-solitaire, tile-garden, yarn-paws | Check which have shows longer than about 2 s and add the grace + skip to those |
| Win length grows with board size | about 10 games (hamster-tubes, yarn-paws, sock-drawer, cookie-box, galaxies, little-constellations, picross, ...) | Faster steps on bigger boards (the hub note win-length.md has line-level fixes) |
| How to play built 4 ways | A: `<dialog id="help">` tap-anywhere (22 games, the reference); B: dialog that closes only on the backdrop (bonk-a-clown, roly-poly-lanes, little-pinball; racer only by its button); C: a `<div>` overlay (21 games); D: `.sheet-back #helpBack` (crosswords, hive-five, jazz-jam, marble-run, trail-ride; the last two close only outside the card). The button id is spelled 6 ways | The rule (tap anywhere closes, opens at the top, one way in) matters more than the markup. Fix B and D's "outside only" first: one line each |
| Win card markup in about 10 families | `#ribbon`, `#endCard`, `#win`, `#win-modal`, `#winOverlay`, `#winBack`, `#done`, `#card`, one-offs | Leave the markup; the card's content rules (wins.md) are what must match |
| "Admire it" missing | bonk-a-clown, carrot-patch, crossroads, double-bubble, dress-up, fours-company, little-pinball, mole-pop, noon-and-moon, racer, sunny-slice-pizzeria, sunny-stacks, trail-ride (some are booth or toast-only wins, which may be fine) | Add to the puzzle games among them; label it "Admire it" (chess-pals, patchwork-sums and roly-poly-lanes say something else) |
| Overflow-clip pattern missing | 42 of 57 games lack `body { overflow-x: clip }` | Add the two CSS lines (game-ui.md) when a game is next touched; a smoke run proves it |
| Notch spacing | 20 games use `var(--house-top)`, 37 write their own `env()` formula | Use `--house-top` when touching a header |
| Own copies of house-frame.css | crossroads, snug-lunch (older copies, missing the narrow-phone title rules); racer and sunny-slice-pizzeria have no frame | Switch the two copies to `../house/css/house-frame.css` with a 320-wide check |
| Stuck-finger helper | only billiards and hoodoo-digs use `HOUSE_KIT.hold`; other drag games hand-roll it, 16 only partly | Move each drag game to `HOUSE_KIT.hold` when touched, then run the click-through's lost-lift steps |
| Settings | about 44 games have a sheet with Sound inside; 11 have only a header sound button; a few have both a sheet and a second sound button | Fine as is for games with nothing else to set; don't add a second sound button |
| Haptics | all 57 call `cozyHaptic` through their own `buzz()`; 11 also call `navigator.vibrate` (big-top-meadow, carrot-patch, crossroads, fish-tanks, hamster-tubes, lantern-festival, little-lagoons, noon-and-moon, racer, slitherlink, snowfall-stars) | Remove the `navigator.vibrate` calls: the house rule is that the website never buzzes, only the app |
| Emoji-like text in game UI | ✓ ✗ in big-top-meadow's help, ✓ in both crosswords, ★ in double-bubble, ♥ in dress-up's photo wall | Swap for house icons (`house-icons.js` has check, star, heart) |
| `confirm()` dialogs | fish-tanks, kakuro and patchwork-sums use the browser's own `confirm()` | A house sheet when next touched |
| Soft tap missing | 11 games don't call `HOUSE_KIT.tapSound` | Add the one line when touched |
| Menu pages | `menu.js` identical in all 5 food games; `menu.css` differs (notch padding, iPad columns) | Copy cookie-box's menu.css rules for notch and iPad, keep each game's colours |
| sw.js variants | 37 share one template; 4 use a shorter one without the `?v=` prefetch (little-constellations, stained-glass, sunny-slice-pizzeria, yarn-paws); 15 one-offs | New games copy the 37-game template; leave working one-offs alone |
| Endless rule | generated games that still show a level list (fish-tanks, kakuro, little-lagoons, patchwork-sums, sock-drawer) or a daily (sparkle-swap, spider-solitaire, sunny-stacks); daily streak counters noted in kakuro, masyu and snowfall-stars | Confirm with Jaime which are truly generated, then follow puzzles-and-words.md. Streak counters go first (a house rule) |
| Hints that build on mistakes | pixel-pals-picross and both crosswords don't check wrong marks first | Big Top Meadow's hint order |
| Small shapes drawn differently | 12 star drawings, several sparkles, clouds, hearts, suns; 9 copies of confetti | Use house-icons and props.js shapes when a game is next drawn |
| Cast lists out of date | a few files miss newer friends or name retired ones | `python tools/smoke/friends.py` lists them; fix with each launch |

## Cheap automatic checks worth adding (like check_covers.py)

Each is a small read-only Python script in `tools/`, run before the hub merges. None changes a game.

1. **`check_house.py`:** every game loads `../house/` files (no own copies), has the overflow-clip lines, a
   `?v=` on every script and stylesheet tag, and no emoji code points in index.html or js/.
2. **`check_versions.py`:** per changed game since `origin/main`: `CACHE` moved, every changed file's `?v=` moved,
   every tagged file is in `SHELL`; for `arcade/js/games.js`, the same tag in all four pages.
3. **`check_launch.py <id>`:** a launched game has a cover recipe in covers.html, `arcade/img/<id>.jpg`,
   `<folder>/og-image.jpg` newer than the cover, `ARCADE_ADDED`, `ARCADE_PLACE`, `ARCADE_KIND`, an
   `ARCADE_ORDER` entry, a `move.js` SAVES prefix, a hooks.json entry, a `NEW_NEWS` paper and a What's new line.
   (The portfolio card is in another repo; print a reminder.)
4. **`check_wins.py`:** each game's win code contains a 1.2 s grace (`GRACE = 1200`) and a "Tap to skip" chip,
   and its help dialog closes on any tap. Rough text matching, so a WARN list, not a FAIL.

Adding these to the smoke robot's report would make drift visible on every run.
