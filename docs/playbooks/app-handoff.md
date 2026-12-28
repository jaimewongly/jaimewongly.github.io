# The iPhone and iPad app hand-off

The arcade also ships as one free iOS app (no ads, ever). The app is built on a Mac from this repo, so a PC
session hands work over through the **cozy-arcade-app** repo.

## Web first, then the app

- Since 2026-12-29, a finished game goes **fully live on the web first**; that is the beta. It reaches the app
  once it's polished. Each hand-off lists which web games are ready; ask Jaime if unsure.
- The app is built from `origin/main` of this repo, never a working tree. Hidden games (`ARCADE_HIDDEN`) are left
  out automatically.

## App-ready rules for every game

- No files loaded from other sites besides the house font; no outside links; no tracking; no trademarked names.
- Art the game loads is in `img/` (the build leaves most `art/` folders out).
- Works offline (everything in `SHELL`), below the notch and above the home bar, and on iPad.
- Haptics through `window.cozyHaptic` ([game-ui.md](game-ui.md)); the app owns the "Little buzzes" switch.

## The hand-off (hub only)

1. Every game for the build is pushed, live, and checked in the town.
2. In cozy-arcade-app: pull, then write `handoff/READY.md` (the same file every time): the new build number, the
   exact commit of this repo, the version, a short list of games and fixes to look at, "upload: yes/no", and
   anything special (for example a change the Mac's `build.py` or `config.json` needs). Set `handoff/STATUS.md`
   to `MAC: build <n> ready`. Commit and push.
3. The Mac builds, tests and writes `handoff/MAC-REPORT.md`; the hub reads it and fixes what it can.

The full round is in cozy-arcade-app `handoff/README.md`.

## Never

- Never press Submit for Review, enter Apple ID details or accept agreements: Jaime does those.
- Never commit local paths, usernames or emails to either repo.
