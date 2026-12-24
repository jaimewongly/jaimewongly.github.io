# The plan: one repo for every game

The goal is one home for all the Cozy Arcade games, so shared pieces can be fixed once and the app can be built
from one place. The rule for the whole move: **players notice nothing.** Same addresses, same saves.

## Step 1: move every game in, unchanged

- Each game comes in with its full history (`git subtree add`), in its own folder.
- The folder is named after the game's current address: the game at `/teeny-golf/` goes in `teeny-golf/`.
  Some games have a different name on the shelf than in their address (Teacup Cryptics lives at
  `/cryptic-crosswords/`); the address is what counts.
- Nothing inside a game changes in this step. No tidying, no renaming, no shared code.
- The arcade itself (`/arcade/`) moves the same way.
- There is no `index.html` at the top of this repo until we decide what the bare address should show.

## Step 2: the smoke robot and its baseline pictures (the safety net)

- `tools/smoke/` opens every game at three sizes (phone, small phone, tablet) and checks for errors, missing
  files, sideways scrolling and runaway effects, then takes a screenshot.
- Where a game has a way to force its win or big show, the robot plays that too and pictures it.
- A baseline set of pictures is kept in `tools/smoke/baseline/`. After any change, the robot runs again and lists
  every screen that looks different.
- The baseline was made from the games as they were in their own repos, before the move. After step 1 the robot
  must show the same pictures from this repo.

## Step 3: build the app from this repo

The iOS app is built from the games in this repo, so the web and the app are always the same games.

## After the App Store 1.0 release: shared code, one piece at a time

Only after 1.0 is out. Each shared piece (a sound helper, the house buttons, a win effect) goes like this:

1. Try it on 2 or 3 games first.
2. Then roll it out about 5 games at a time.
3. After **every** change, run the robot on **all** games, not just the ones that moved.
4. People spot-check the games that moved, on real phones.
5. Web first. The app picks the change up later, once the web has been fine for a while.

A piece that causes trouble is taken back out. Games that work are never rewritten just to match.

## Switching a game over

- A game switches by turning off GitHub Pages on its old repo. From then on its address is served from this repo.
- A few games at a time, with the robot run before and after.
- **Saves are safe**: saved progress belongs to the site's address (`jaimewongly.github.io`), and that does not
  change. A player's progress, bests and settings carry straight over.
- Old repos are kept (archived), not deleted.
