# The plan: one repo for every game

The goal is one home for all the Cozy Arcade games, so shared pieces can be fixed once and the app can be built
from one place. The rule for the whole move: **players notice nothing.** Same addresses, same saves.

There are two separate jobs:

- **Job A, the move** (before the App Store 1.0 release): every game comes into this repo with no code changes.
- **Job B, the sharing** (after 1.0): shared code, one piece at a time.

## The steps

### Step 1: move every game in, unchanged

- Each game comes in with its full history (`git subtree add`), in its own folder.
- The folder is named after the game's current address: the game at `/teeny-golf/` goes in `teeny-golf/`.
  Some games have a different name on the shelf than in their address (Teacup Cryptics lives at
  `/cryptic-crosswords/`); the address is what counts.
- Nothing inside a game changes in this step. No tidying, no renaming, no shared code.
- The arcade itself (`/arcade/`) moves the same way.
- There is no `index.html` at the top of this repo until we decide what the bare address should show.
- This repo never changes line endings (`.gitattributes`) and is served without Jekyll (`.nojekyll`), so every
  file goes out byte-for-byte as it was written.

### Step 2: the smoke robot and its baseline pictures (the safety net)

- `tools/smoke/` opens every game at three sizes (phone, small phone, tablet) and checks for errors, missing
  files, sideways scrolling and runaway effects, then takes a screenshot.
- Where a game has a way to force its win or big show, the robot plays that too and pictures it.
- A baseline set of pictures is kept in `tools/smoke/baseline/`. After any change, the robot runs again and lists
  every screen that looks different.
- The baseline was made from the games as they were in their own repos, before the move. After step 1 the robot
  must show the same pictures from this repo.

### Step 3: build the app from this repo

The iOS app is built from the games in this repo, so the web and the app are always the same games.

### After the App Store 1.0 release: shared code, one piece at a time

Only after 1.0 is out. Each shared piece (a sound helper, the house buttons, a win effect) goes like this:

1. Try it on 2 or 3 games first.
2. Then roll it out about 5 games at a time.
3. After **every** change, run the robot on **all** games, not just the ones that moved.
4. People spot-check the games that moved, on real phones.
5. Web first. The app picks the change up later, once the web has been fine for a while.

A piece that causes trouble is taken back out. Games that work are never rewritten just to match.

### Switching a game over

- A game switches by turning off GitHub Pages on its old repo. From then on its address is served from this repo.
- **Saves are safe**: saved progress belongs to the site's address (`jaimewongly.github.io`), and that does not
  change. A player's progress, bests and settings carry straight over.
- Old repos are kept (archived), not deleted.

---

## Test plan

### Step 0: the answer key, before anything moves

Per game, taken from the version that is live today:

- the list of files it serves, with a fingerprint of each (`smoke.py --files`)
- the names of the things it stores in the browser (the report's "Stored key names")
- screenshots at small iPhone, iPhone and iPad sizes: the first visit, the game itself, and the win where the
  game has a way to force one (`tools/smoke/baseline/`)
- still to collect by hand, where it matters: help and settings screens, a win recording, a click-through list,
  sound and buzz notes

Pass rules, written down before testing:

- **Files:** every file identical. No exceptions in Job A.
- **Screenshots:** a screen is flagged when more than 2% of its pixels changed. Flagged screens are looked at
  by eye; games that are always moving will be flagged sometimes.
- **Anything that is meant to look different is signed off by Jaime.**

### Job A: the move (nothing a player can see or keep changes)

1. **Same files, file for file, in every game.** Automatic: `smoke.py --files --against https://jaimewongly.github.io`
   compares each game's folder here with what the live site serves. Because the files are identical, the games
   do not need to be played through again to prove the move.
2. **The app's `www/`**, built by `build.py` from this repo, matches the one built from the old repos.
3. **The smoke robot** on every game, the website and the app build: no errors, no missing files, works offline.
4. **Stored key names unchanged** (automatic: `smoke.py --compare` lists any game whose key names changed),
   plus a few real old saves loaded (`tools/smoke/saves/`).
5. **The returning player:** open the old version, then the moved version without clearing anything, including
   a home-screen copy. No mix of old and new files, no stuck old version. This is the old service-worker cache
   meeting the new files.
6. **Links:** covers, portfolio cards and share pictures all point to the right place; Peeking Elmo still works.
7. **Switch-over.** Go-live = turn off the old repo's Pages. Undo = turn it back on. See "Confirmed" just below.
8. **After each publish** the robot checks the live site straight away. No "watch it for a day": there is no
   data and no reports to watch.
9. **Old repos are archived, never deleted**, until everything has settled.

After one pilot game has gone through all of this, the rest can move together.

#### Confirmed on 2026-12-24 (item 7)

Tested with marker files in this repo and a throwaway repo (`pages-switch-test`, now archived). No game's Pages
was touched.

- **The old repo wins.** While a game's own repo has Pages on, it serves that whole address. A same-named folder
  in this repo is ignored completely, even for files the old repo doesn't have (those give "not found").
  So games can be copied into this repo, and published, without anything changing for players.
- **Go-live is fast and has no gap.** After turning the old repo's Pages off, this repo's copy was being served
  within 5 seconds on one try and within 31 seconds on the other, with no "not found" in between.
- **Undo takes about 50 seconds and has a gap.** After turning the old repo's Pages back on, the address gave
  "not found" for roughly 40 seconds while GitHub rebuilt the old site, then served the old copy again
  (47 s and 50 s on two tries). So undo works, but it is not instant: switch at a quiet time, and prefer
  fixing forward in this repo if a moved game needs a small repair.
- **The bare address** `jaimewongly.github.io/` still gives "not found", as before, because this repo has no
  top-level `index.html`.
- Pages is **on** for this repo. GitHub switches it on by itself for a repo with this name; it is harmless
  while the old repos are still serving.
- The first two builds of this repo failed with Jekyll's "Page build failed"; adding `.nojekyll` fixed it.
  Keep that file.
- Browsers may keep a page for up to 10 minutes (GitHub's own cache time), so a player can see the old copy
  for a little while after a switch.

The switch-over itself was done later the same day: all 54 game folders went live from this repo, and the
robot's live run straight afterwards passed on every one (54 of 54 at phone size).

Still to do: the returning-player check (item 5).

### Transfer my progress (test with the 1.0 build)

- Every game's save transfers and loads in the app: progress, settings and daily state.
- Transferring twice, into an app that already has progress, or stopping half-way: saves stay intact on both sides.
- A game with no save, and a save from an older version, both transfer without errors.
- Checked on a real iPhone.

### Between A and B: make the games testable

Per-game test switches come after the move and before any sharing:

- a test switch per game: fixed shuffle, frozen clock, paused animations, jump to near-win, so screenshots
  stop crying wolf
- a way to force the win in every game (the robot's report lists the games that have none)
- prove the tools catch a deliberately broken copy (`smoke.py --self-test` does this today)

### Job B: the sharing (after 1.0)

Before sharing anything:

- Line up all the copies of a piece and mark each difference as an accident or intentional. Every intentional
  difference becomes a named check. A piece with many intentional differences may simply stay copied.
- Share only what has actually hurt: rank the pieces by how often one fix had to be copied across games, and
  take only the top few.
- Write down the pass rules (the screenshot threshold, and who signs off) before testing each piece.

For each piece:

- Pilot games first, then the rest. One shared piece at a time (the header, say).
- Sweep every game that uses it against the answer key.
- Test what the piece touches in every game, plus its named checks. Not a full playthrough of everything.
- 2 or 3 full playthroughs to a win, across different kinds of game: the win matches the recording and
  tap-to-skip works.
- Click-through where the piece's screens are touched.
- The returning-player check again, and the app rebuilt and smoke-tested.

Publishing:

- One repo means one publish, and one bad publish could break every game. So a **pre-publish gate** blocks
  any publish whose sweep fails, changes are tried at a side address first, and **undo is one step**: go back
  to the previous publish.

### Devices

- The PC robot does the bulk (about 6 helpers at most, one browser each).
- The Mac simulators check layout only, on a sample plus any changed layouts.
- A real iPhone checks sound, mute, resume, buzz and speed, on a handful of games per round.

### After Job B

Sound levelling, the haptics table and the art pass, each as its own change.

---

## What the robot does today

- `smoke.py`: every game at three sizes, with forced wins where a game has a hook; `--save-baseline`, `--compare`.
- `smoke.py --live https://jaimewongly.github.io`: the same checks on the published site, phone size, every
  game folder. Run it straight after each publish.
- `smoke.py --files --against <site or folder>`: the file-for-file proof.
- `smoke.py --self-test`: breaks a copy of a game on purpose and proves the robot notices.
- `friends.py`: every place that lists the cast has the whole current cast and no retired friends.
- Stored key names are listed per game and compared with the baseline; save samples load from `tools/smoke/saves/`.

## Robot to-dos

Things the smoke robot does not do yet:

- **Offline check**: load each game once, cut the network, load it again.
- **Returning-player check**: old files cached by the service worker, then new files. Local runs have service
  workers off (they only register on the real site or `localhost`); the live run has them on but starts clean.
- **More screens**: help, settings and mid-game pictures; iPad landscape and desktop sizes.
- **Forced wins for every game**: see the to-do table in `tools/smoke/baseline/report.md`. Most existing
  hooks only work on this computer, so the live run skips forced wins.
- **Real save samples**: `tools/smoke/saves/` is empty. Add a mid-game save and an after-a-win save per game.
- **A pre-publish gate** that runs the robot and blocks the publish on a failure.
- **The app build**: run the robot against `www/` from `build.py`.
- **Costume check**: that each friend's outfit suits the game they appear in. `friends.py` only checks who is
  listed, not what they wear.
