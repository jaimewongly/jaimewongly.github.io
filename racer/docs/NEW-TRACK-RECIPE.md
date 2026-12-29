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
- Tunnels, arches in a row, walls and bridges: **Drawing smooth surfaces** below, before you draw any of them.
- Big landmarks you drive round are world objects carried on road pieces, not screen-space backdrops.
- Nothing you drive under or past turns see-through. Tunnels ease dark in and out (40 / 72 pieces).
- Per frame: no new arrays, closures, Path2D or strings; one fill per colour; skip what's off screen or behind a hill.
- Vary every row (size, kind, spacing, facing).

### Drawing smooth surfaces (read this before any tunnel, arch, wall or bridge)

Jaime, on Pancake Peaks' first syrup tunnel: it looked like "many flat pieces arranged in front of each other instead
of one flat one kind of wrapped". The house solved this long ago; use the known way, never a row of pictures.

| You're drawing | The known-good way | Copy it from |
|---|---|---|
| A **tunnel**, cave, covered bridge or any overhang you drive under for more than a few pieces | **Rings, far to near.** A `wide: true` sprite on every 2nd road piece works out the cross-section's outline on screen (left foot, up the wall, over the roof, down to the right foot) into a reused Float32Array, and fills only the **band between its outline and the one just beyond it** (swap the two buffers after each ring; reset at the start of every frame, in the world's `sky()`). The bands join into one surface wrapped along the road. | `ring()` in `js/scenery-mountain.js` (the Toot Toot Tunnel, `9a4f2bdf`; calmer fades `313dc96b`); volcano, mine and Pancake Peaks' syrup falls (`tunRing()` in `js/scenery-pancake.js`, 12-28) the same way |
| Its **look**: layers, stones, a lip | Give each edge of the outline its own colour (one fill per colour per ring), so every line runs **along** the tunnel: pancake layers and their creases, a crease where wall meets roof, a lip. Nothing drawn across the tunnel except what really runs across (a rib every 24 pieces, syrup runnels). | `TX`/`TY`/`TE` in `js/scenery-pancake.js` |
| Its **mouth** | One big face picture drawn at the **first ring**, its hole cut to that ring's exact outline, so face and tunnel meet; its sides finish in something natural (round pancake ends, a rock face), never the picture's edge. | `drawPortal()` in mountain; `fallsFace()` in pancake |
| A **wall** beside the road (hedge, cliff, cake, bark, stack, parapet) | `SCENE.kit.wall` / `SCENE.kit.picWalls`: one continuous run laid along the road, a point on every piece, its texture in the stretch's own perspective. | `5e287c6b`, `90481e5e`, `9e1791e9` |
| A **bridge**'s deck and rails | The deck in the world's `segment()` (it's road), rails and parapets through `SCENE.kit.fence` / `SCENE.kit.wall`. | `b8264734`, `90481e5e` |
| A single **arch** or gate over the road | One baked `wide: true` picture is fine for a single one (a gantry, the windmill gate). Two or more in a row: it's a tunnel, use rings. | |

Three rules that go with it:

- **Never leave a raw wall edge in view.** Where a wall or cliff starts nearest you, sweep the run in from out in the
  field (the pieces' `x` easing in over 20+ pieces) and give it a finished end: `st.end` in the wall kit (a world's
  own end, e.g. the pancake stack's round pancake ends), a rounded hedge end, a pier. A big face picture ends in
  something that finishes it, not its canvas edge. Tall walls run out of view at the top of the screen.
- **No hairline seams.** Adjacent fills overlap a pixel: the ring's colour quads run a pixel past their ends and a
  pixel on into the farther band, the band's base fill stops at the far outline (so it never shows through as a
  light line). Zoom in on a shot of the roof before you hand off.
- **Reuse the house's best drawing of a thing instead of redrawing it worse.** Look first: `house/js/props.js` (and
  its gallery `house/props.html`), the cast in `dress-up/js/cast.js`, and the other games' own art through
  `js/tieins.js` (the cake race shows Cake Stacks' own cakes from `cake-stacks/js/candle.js`). Pancake Peaks'
  pancakes copy that cake tier's way (`pancake()`, `syrupTop()`, `stack()` in `js/scenery-pancake.js`: soft rounded
  layers that bulge, golden-brown crust with the lighter cooked rim, round syrup drips, a butter pat): every stack on
  the track, near or far, uses that one drawing.

### Memory (the world bake)

The checker's `layout` prints "world bake N MB" (every fresh canvas and its mips, 4 bytes a pixel). Aim for about
150 MB, not the 200 MB cap: the garden and the shared art (about 110 MB) stay baked under every world, so a phone holds
both. The worlds run 100 to 197 MB (2026-12-28). What saves the most without a visible loss (Splash: 192 to 131 MB):
- **Draw big simple shapes live.** A stroked tube arch over the road, a hoop, a ring: a few strokes and fills a frame
  in the picture's own frame (`translate`, `scale`, the hill clip through `SCENE.kit.clipTo`), instead of a big mostly
  empty canvas. Splash's three slide arcs (1700 x 1000) and two spray hoops were 44 MB baked; live they cost nothing and
  are crisper overhead. Keep it to a handful of paths, no new arrays (flat number lists, indexed loops).
- **One picture, the changing part live.** The fort bucket was four bakes (one per water level); now one empty bucket
  and two ellipses of water drawn live in its frame.
- **Mirror instead of a second bake** for props that are exact mirror images (a cannon aimed left or right), the way
  the umbrellas are drawn the other way round. Static only: never a flip that fakes a turn.
- **Don't bake what isn't placed.** Grep the track file for each kind and its variants (Splash baked cannons no road
  piece used).
- Share one picture across repeats (the giant floats are the small floats drawn big), and alias names
  (`SP.a = SP.b`): an alias costs nothing.
- Bake far-only or flat-lying pictures at 1x (pools, the far tower); RES 2 is for things right beside the road.
- To see where the MB go, list each fresh key's canvases (width x height x 4, all mips), biggest first.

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
