# Toot Toot Rally: how to build a new track

The order matters: each step is cheap to change before the next one is built on it. The rules for every step are in
[NEW-TRACK-CHECKLIST.md](NEW-TRACK-CHECKLIST.md); the automatic checks are `racer/tools/track_check.py`.
Jaime: "we had such a tough time getting the visuals right... I don't want to spend tons of time catching crazy issues
we've already solved." So nothing reaches her until the checker is clean and Mr. Picky has been over it.

Files for a track called `x`: `js/track-x.js` (the road and what's by it), `js/scenery-x.js` (the world: its pictures,
sky, ground and special drawing), `js/music-x.js` (its tune), loaded before `js/game.js` in index.html and listed in
sw.js `SHELL`. Copy the newest track of the same kind as a starting point (a spiral: dessert or jungle; a drive-through:
farm or pirate; a night world: city or snow), not the oldest.

## 1. Layout (road only, stand-in scenery)

- Write the road with `road(enter, hold, leave, curve, hill)` like track.js. Mark zones in an `at = {...}` table so
  later code reads `at.bridge`, not 1380.
- Start straight: 12 pieces behind the line and 40 after it straight and flat. Close the loop in height.
- Bends up to about 6 (the garden hairpin is 5.6); hills with eased slopes; no sharp crest outside a jump.
- Jumps through `T.jumps` and `s.gap`; give the world a reason to jump (a ledge, a curl, a ramp).
- Set `s.wall` where walls or rails come close, `s.deck` on bridges.
- Parcels: 3 rows a lap, across the road, not in the first 40 pieces. Treasure lines on tricky bits.
- Add the track to a cup (`cup: N`) and, if it's a new cup, its `CUPS` entry and trophy in cup.js.

## 2. Road test (before any art)

- `python racer/tools/track_check.py --tracks x --only static,layout,race` and drive it yourself (`?track=x`,
  keyboard; then `?auto` to watch the autopilot).
- Lap about 35 s; the reference driver places about 2nd, within 6 s of the winner; nobody gets stuck.
- Obstacles: only things you can see well ahead stay on the road (the verge rule); always a clear line.
- Tune the layout now. Moving a bend after the scenery is placed means moving the scenery too.

## 3. Scenery

- Plan the showpieces first (one you drive through or under, one far landmark that grows as you come, a hero moment),
  then the midground, then the ground texture. Look at the house's best: the garden windmill, the pirate ship, the
  geode, the giant planet.
- Before drawing a common item, look in `house/js/props.js` (and its gallery). Never draw a cast animal from scratch.
- Every plain picture stands on its bottom edge; pad canvases so nothing is cut off; no canvas over 2000 px; bake tall
  pieces at lower resolution; keep the world under 200 MB.
- Walls along the road through `SCENE.kit.picWalls`, fences through `SCENE.kit.fence`, never face-on panels.
- Big landmarks you drive round are world objects carried on road pieces, not screen-space backdrops.
- Nothing you drive under or past turns see-through. Tunnels ease dark in and out (40 / 72 pieces).
- Per frame: no new arrays, closures, Path2D or strings; one fill per colour; skip what's off screen or behind a hill.
- Vary every row (size, kind, spacing, facing).

## 4. Audit

- `python racer/tools/track_check.py --tracks x` (everything, about 3 minutes a track; `--quick` while iterating).
- Fix every FAIL. For each WARN, look; if it's by design, add it to `KNOWN` in track_check.py (or clip_audit.py) with
  the reason.
- `python racer/tools/clip_audit.py --worlds X --sheet clip.png` for a picture of anything cut off.

## 5. Music

- An original tune in `js/music-x.js` via `MUSIC.add("x", song)`: 32 bars A A' B A, 100 to 172 bpm, a final-lap lift
  of +6 to +10 bpm and up a key, swing 0.5 to 0.66, instruments that fit the world.
- `track_check.py --tracks x --only static,sound`: within 3 dB of the garden tune, under the effects.
- Listen to it through a whole race with the drift boosts: the boost whoosh must still sit on top.

## 6. Balance

- `track_check.py --tracks x --only race --races 10` for a firm number. Change the layout or the obstacles, never the
  shared feel numbers in `K`.

## 7. Card shots

- `python racer/tools/card_shots.py --survey out/` and pick the spot with the showpiece in view; add it to `SPOTS`.
- `python racer/tools/card_shots.py --only x`, then bump the racer `CACHE` and `?v=` tags.

## 7½. Prop sheet

Small roadside things hide in wide race shots, so a track can look fine at speed and still be full of weak little
drawings. Every track renders its prop sheet, and Mr. Picky scores it alongside the race shots.

- `python racer/tools/prop_sheet.py --tracks x --out sheets/ --views 0.2,0.5,0.8` draws every picture the world
  bakes, LARGE on labelled sheets: how many times each is placed, every animation frame, the backdrop layers on their
  own page, and a row of the house's best props (`house/js/props.js`) to compare against. `--views` adds race views at
  those lap spots, frozen like the card shots.
- Before drawing a common item (lantern, teacup, pumpkin, sunflower, cupcake, cake slice, book, gem, fern pot), copy
  the props.js drawing onto the canvas instead of drawing a new one. Clocks follow the cuckoo in
  `patchwork-sums/js/cuckoo.js` and the town's grandfather and cuckoo tower in `arcade/js/town-art.js`.
- Mr. Picky scores every picture (reads at a glance, house quality, charm, 1 to 10). Redraw everything under 7,
  starting with the ones placed most often, then render the sheet again and have a fresh reviewer score the after
  sheet. House rules still apply: one #7a4e32 outline, flat colour (no gradients, gloss or glow halos), cream
  #fffaf3 never white, no faces on objects, no teeth or claws, no circle-blob foliage.
- Keep key names, `WORLD_W`, canvas shapes and the placement `rnd()` calls, so nothing on the road moves, then
  run track_check again.

## 8. Mr. Picky

- Mr. Picky (the house artist agent) reviews with the visual checklist: the "Eye" rows of NEW-TRACK-CHECKLIST.md,
  section by section, at 8 to 16 spots round the lap (`card_shots.py --survey` sheets) plus a drive at full speed,
  and the prop sheet from step 7½.
- The anatomy check for every character or creature on the track (the Yeti, whales, the dragon, town friends): the
  house style sheet, house body size, one #7a4e32 outline, faces upright, no teeth or claws or scary faces unless
  Jaime asked (she did for the Yeti), side by side with the nearest existing cast drawing.
- Every option, not just the defaults: every state of every animated piece (open/closed, lit/unlit, each frame).
- A second, fresh-eyes reviewer checks the sheets; the hub scans them for floating things, circle blobs, wrong
  layering and unfortunate shapes.
- Re-run the checker after the fixes.

## 9. Jaime

- One contact sheet (the card plus 6 to 8 survey spots) and a short note of what's new. Her notes come back as numbered
  rounds; small fixes she described go live, a new look gets a look.
- After her yes: card shots again if anything moved, version tags and `CACHE` bumped, `games.md` in the handbook.
