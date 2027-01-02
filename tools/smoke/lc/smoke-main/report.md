# Smoke run, smoke-main

- Games: **1** (the arcade itself included), at 3 sizes: iphone 390x844, small 320x568, ipad 1024x1366
- Pages checked: **2**, screenshots: **5**
- Passed: **2**, failed: **0**
- Code tested: each game at `origin/main` (snapshots; the folders were not touched)
- Every page gets a clean slate (no saved progress), a steady clock (2026-06-15T10:00:00) and steady dice, so runs can be compared.

## Failures

None.

## Every page

| Game | Size | Screen | Result | Why | Elements | Frame ms (avg / worst) | Version |
|---|---|---|---|---|---|---|---|
| parcel-post | iphone | start | pass |  | 3413 -> 3389 | 17 / 17 | 535dd4a3 (this repo) |
| parcel-post | iphone | win | pass |  | 4069 -> 4074 | 50 / 83 | 535dd4a3 (this repo) |

## Forced wins and big shows

| Game | Screen | How |
|---|---|---|
| Tartlet (parcel-post) | win | `__pp.solveIt()` |

## Stored key names

What each game keeps in the browser after a first visit (names only). These must not change in the move.

| Game | Keys |
|---|---|
| parcel-post | `parcel-post.v1` |

## To do: games with no way to force a win (0)

The robot can only picture these games' start screens. Each needs a small test switch that plays its win.

| Game | Path | Address switches found | Script hooks found |
|---|---|---|---|
