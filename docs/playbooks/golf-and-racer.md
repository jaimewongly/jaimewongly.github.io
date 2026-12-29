# Racer tracks and golf worlds: content that's easy to add

## Toot Toot Rally (works well; copy its shape)

- How to build a track, in order: [racer/docs/NEW-TRACK-RECIPE.md](../../racer/docs/NEW-TRACK-RECIPE.md).
- Every rule, why, and how it's checked: [racer/docs/NEW-TRACK-CHECKLIST.md](../../racer/docs/NEW-TRACK-CHECKLIST.md).
- The checker: `python racer/tools/track_check.py --tracks <id>` (PASS, WARN, FAIL; `--quick` while working).

**What made it work**, so other games can copy it:

1. **One recipe in build order**, cheapest-to-change first (layout, road test, scenery, audit, music, balance,
   card shots, review). Nobody draws scenery on a road that will move.
2. **Every rule cites the commit that fixed it.** Lessons can't be forgotten, and the diff shows the fix.
3. **An automatic checker** covers what a machine can see (clipping, floating props, draw order, item visibility,
   balance, frame time, garbage, sound levels, version tags), so a person only judges what it can't.
4. **Reviewed exceptions are written down** (`KNOWN` in track_check.py, with the reason), so each run shows only
   new things.
5. **Shared feel numbers live in one place** (`K` in game.js) and a track may never change them.
6. **Start from the newest track of the same kind**, not the oldest.
7. **The "Eye" rows are Mr. Picky's checklist**, with survey sheets, so the review is the same every time.
8. **Known drawing techniques are written down once** ("Drawing smooth surfaces" in the recipe: tunnels as rings,
   walls laid along the road, no raw edges, reuse the best drawing of a thing). Read it before drawing any tunnel,
   arch, wall or bridge, so no helper reinvents a worse way. A golf world's walls and bridges should follow it too.

## Teeny Golf

Its recipe is now written the same way: [teeny-golf/docs/NEW-WORLD-RECIPE.md](../../teeny-golf/docs/NEW-WORLD-RECIPE.md).
Worlds are data (`js/worlds/<id>.js`), art is a manifest plus a generated lookup (`tools/pieces.py`), and the
version bump is one script (`tools/bump.py`). What golf still lacks compared with the racer:

- the **ace bench** (measures every hole in one) lives outside the repo; move it into `teeny-golf/tools/`;
- no **win hook** in `tools/smoke/hooks.json` (it has `window.__tg`; add a forced world win);
- no automatic check that a glow-up never changed a hole's collision shapes (a small script could compare
  `PHY.prep(hole)` before and after).

## For the next content-heavy game

When a game will keep growing (more worlds, rooms, levels), give it a `docs/NEW-<THING>-RECIPE.md` in build order,
a checker in `tools/`, and a bump script, the moment the second batch is made.

## Don't make changes that re-test every level (Jaime, 2026-12-29)

On 2026-12-28/29, two jobs each turned into hours of re-testing every level. The stronger golf putt changed the physics for all 171 holes, so the ace bench and a 240,000-putt wall check had to cover every hole. The prop audit redrew 25 racer tracks, so every track needed a speed re-check. Jaime wants future work to avoid this.

- **New mechanics are opt-in.** A new physics rule, power level, prop kit or effect switches on only for the worlds or tracks that ask for it (a flag in that world's or track's file). Old levels keep their exact behaviour and need no re-test. If a change must reach old levels, say so in the brief and plan the re-test before starting.
- **One track or world per branch** for art passes. Each goes live on its own after its own check, instead of 25 at once with one big check at the end.
- **Test only what changed.** List the levels that use the changed piece, and bench those. Run whole-game benches only for shared-engine changes.
- **Write the cost into the brief.** Before a rework, the brief says how many levels it touches and roughly how long their checks take. If it's more than about an hour of checks, split the job.
