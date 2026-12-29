# Toot Toot Rally: new track checklist

Everything here was learned the hard way on the first 20 tracks (2026-12-25 to 12-27). Each rule says what to do, why
(the commit that fixed it, so you can read the diff), and how to check it. **Auto** means
`python racer/tools/track_check.py --tracks <id>` checks it; **Eye** means a person looks; **Tool** names another tool.

Run the checker before every hand-off. It prints PASS / WARN / FAIL per check and exits 1 on any FAIL. Fix every FAIL.
A WARN is a "look at this" (some are by design: once a person has looked, add it to `KNOWN` in track_check.py with
the reason, so the next run only shows new things).

The order to build a track in is in [NEW-TRACK-RECIPE.md](NEW-TRACK-RECIPE.md).

---

## 1. Scenery clipping into the road, or through walls

| Rule | Why | Check |
|---|---|---|
| No roadside picture pokes onto the road: the opaque part of every plain roadside picture stays outside the road edge (`|x|` past 0.92 road half-widths, the inside of the kerb, worked out from its `WORLD_W` width and its baked canvas). Things over the road are `wide: true` (arches, gates, bunting). | Pirate hoards and signs, cliff tiles and stairs crowded the road and karts drove through them. | Auto `layout` "on the road" |
| Fences run ALONG the road, post to post, through `SCENE.kit.fence`. Never face-on fence panels. | Each panel faced the camera and stuck out sideways like its own little row of posts; the jungle rail floated over the drop. `b8264734` | Eye (the kit draws them) |
| Walls beside the road (cliffs, hedges, cake, bark, parapets) are ONE continuous wall laid along the road (`SCENE.kit.picWalls`), not face-on cards with a ground seam at each one. Ask Jaime when a wall reads better face-on (the volcano's lava rock went back, `e96eb52c`). | `5e287c6b`, `13d16f1e`, `03987277`, `9e1791e9`, `90481e5e` | Eye |
| A wall meant to feel tall runs out of view at the top of the screen; never stop it low with sky over it. | The spiral cake wall looked cut off. `3235756c` | Eye |
| **Smooth surfaces** ([recipe](NEW-TRACK-RECIPE.md#drawing-smooth-surfaces-read-this-before-any-tunnel-arch-wall-or-bridge)): a tunnel or a row of arches is drawn as rings, far to near, each filling the band to the next ring (mountain `ring()`, pancake `tunRing()`), never a baked picture every few pieces; its mouth's hole is the first ring's outline. No raw wall edge in view: a wall starts by sweeping in from the field with a finished end (`st.end`), a face picture ends in something natural, not its canvas edge. Reuse the house's best drawing of a thing (props.js, cast.js, a game's own art via tieins.js) instead of redrawing it worse. | Pancake Peaks' falls arches read as "many flat pieces arranged in front of each other"; the stack wall's cut end showed; the pancakes fell short of Cake Stacks' cakes (Jaime 12-28). `9a4f2bdf` (rings), pancake glow-up | Eye (drive through every tunnel; zoom on the roof for seams) |
| Narrow places set `s.wall` (how far out a kart can drive) to just inside the walls or rails. | The karts drove into the trunks, torii posts and corn. `track-blossom.js`, `track-farm.js`, `track-harbour.js` | Eye |
| Nothing is drawn from a road piece whose near end is behind the camera's near plane; ropes, rails and cables have capped stroke widths and fade over the last few pieces. | Giant brown slabs flashed across the screen on the Treetop bridge; cables smeared under the camera. `6d1281a7`, `4d5920f9`, `0a24590c` | Eye (drive under every bridge) |
| No picture is cut off at its own canvas edge (crowns, puffs, roofs, crests). Pad the canvas. Tiles that join edge to edge go in `KNOWN` in clip_audit.py. | Flat-topped clouds in seven worlds, cut tree tops, cut chick wings. `4d5920f9`, `c3e373d3`, `1032849b`, `a29ff268` | Auto `clip` (Tool `clip_audit.py --sheet`) |
| Slices that build one big thing overlap the next slice by a pixel; never close a path you only meant to stroke across the road. | Hairline seams turned the moon planet into square tiles; dark seams crossed the treetop trunk road. `77273e5e`, `307fc24e` | Eye (zoom on card shots) |
| No stamped rows: trees, booths and huts vary in size, kind and spacing, some face the other way. | `4100322f`, `ede47b1f`, `2e7db697`, `bbe11102`, `872445ad` | Eye |
| Big solid things you drive under or past never turn see-through: no crossfades, no ghosts. They leave the screen by moving off it. | Ghost whales over the beach, a melting balloon arch, a see-through donut arch and chick sheet. `10a39b48`, `6c4e95eb`, `e9808b9e`, `9f617b4a`, `2224e7b3` | Eye |

## 2. Floating or sunken props

| Rule | Why | Check |
|---|---|---|
| Every plain picture stands on its bottom edge: the game draws it with the canvas bottom on the road's height, so clear rows under the drawing make it float. Draw the foot, base, skirt or shadow down to the bottom row. | The flower clock, Yeti, pines and cakes floated. `5e287c6b`, `13d16f1e`, `4d666d9f`, `c3e373d3` | Auto `layout` "floating" (over 5% and 4 px of clear rows under the lowest drawn row, a soft shadow counts as drawn) |
| Things that should touch something touch it: lava falls pour into the lake, sea fans sit on a reef ridge, rainbow feet go behind the cloud tops, cakes grow out of a frosting skirt. | Floating outlined pools, floaty quarter circles. `313326c8`, `2c53deee`, `c11ed98b`, `c3e373d3` | Eye |
| Nothing stands past a bridge deck's edge or over a gap. Railings go ON the deck edge. | The jungle railing floated out over the drop. `b8264734` | Auto `layout` "past a bridge deck's edge" (WARN) |
| Remove lone props that hang in the air (lanterns beside a tunnel mouth, flat green ovals). When you remove a placed prop, keep its `rnd()` calls so nothing else moves. | `c0ef8b23` | Eye |

## 3. Draw order and layering

| Rule | Why | Check |
|---|---|---|
| Far to near, always: a farther picture is never painted over a nearer one. Worlds that draw extras must draw them inside the roadside loop, from the piece they belong to. | The checker wraps each world's `special()` and sees every picture's depth. | Auto `order` (24 spots round the lap) |
| A big landmark you drive round is a WORLD object (slices carried on the road pieces), not a screen-space backdrop. Screen-space backdrops never cut across the road. | The moon planet only felt real as world slices; the flat brown box beside the Great Trunk cut across the branch. `09296950`, `041b1d02` | Eye |
| Things meant to be crisp are drawn after the haze; far things before it. | The hill Yeti looked washed out. `03987277` | Eye |
| Layers of one thing go in order (pine tiers back to front; tunnel ribs stroked again over the whales behind the glass). | `2fbe6a82`, `2c53deee` | Eye |
| No foot shadow over a wall face; boats slip behind a bridge with a quick fade, never show through it. | `90481e5e`, `99869907` | Eye |
| Every SVG drawing in the page has its own ids (clipPath, gradient). | Doubled head lines, Cheese lost his chin line. `388e265f` | Eye (podium, results) |

## 4. Items hard to see or unclear

| Rule | Why | Check |
|---|---|---|
| Parcels, treasures and a dropped jelly show on screen from a little way back (at least half their pixels visible) and stand out from the road behind them. | A hidden item is an unfair one. | Auto `items` (every parcel row from 30, 20 and 12 pieces back, every treasure line from 24, 16 and 10, a jelly 8 and 13 pieces ahead at 12 spots; the best view counts) |
| Parcels and treasures sit on the road (not on a gap); at least 3 parcel rows a lap; treasure lines off the friends' racing line. | `43e01a1c`, `298b6f15` | Auto `layout` "parcel rows" |
| Own themed treasure, not the default: add a kind to `KINDS` in js/treasures.js with this track's id in `tracks`, and its art in `ART` (flat house gold, same 100 x 100 framing). `forTrack` falls back to the strawberry, so a missing one fails silently. | The 4 Daydream Cup tracks shipped with strawberries (2026-12-28). | Eye: the HUD counter pill and the road show the world's own treasure |
| Hazards read as "go round me": the jelly is strawberry red with a face, a pulsing ring and a "!". | `de8ed2e3` | Eye |
| Every item has its own job, launch sound, flight trail and hit burst; the Item Guide card lists them. A new item needs all of these. | `c8a85210` | Eye |
| Anything that covers the screen leaves the road ahead showing or is over in under half a second (pie cream on the edges only, cloud banks a soft veil, the chick blizzard 0.4 s, Party Popper keeps the road clear). | Cloud white-outs, cream over everything. `b01bc52f`, `99869907`, `c8a85210` | Eye |
| Tunnels: darkness eases in over 40 pieces and out over 72 (smoothstep); the exit glow eases away as the opening grows. No whole-screen flashes or lamp pulses. | Grey-white and orange washes at tunnel exits. `313dc96b`, `4a7ca6db`, `630d2238`, `d252c83d`, `1df4069c` | Auto `items` (jelly in the dark) + Eye |
| No hit banners; a friend's hit word has a minimum size and their mini-map dot pulses. | `de8ed2e3`, `8aa07e48`; see also "less friend cheering" | Eye |

## 5. Unfair hazards

| Rule | Why | Check |
|---|---|---|
| The verge rule: anything that rolls, falls or crosses onto the road on cue stays on the verge as scenery (add its kind to `MOVERS`/`FALLERS` in game.js). What stays on the road is visible well ahead and the same for everyone. | "As soon as you see it, it's already hit you." Win rate 35% to 47%. `d791434d` | Auto `race` "hits from the course" (WARN over 1 a race) |
| Static road obstacles always leave a clear line (hay bales 60 pieces apart, one side each); a bump off one is a gentle slow-down with a 1 s grace. | Chains of bounces. `d0194807` | Auto `race` + Eye |
| A level crossing leaves a gap by the verge and two seconds of lights. | `bf659f65` | Eye |
| Never change the fairness numbers per track: hit grace 3.5 s, at most 2 hits in 15 s, bots hold items 1.4 to 4.6 s, start calm 9 s. | `43e01a1c` | Read `K` in game.js |

## 6. Bump feel

| Rule | Why | Check |
|---|---|---|
| A bump is a friendly shove (`K.shove`), the same for everyone: never clamp the kart behind to the front kart's speed, never spin or drop anything. A track never adds its own bump rule. | "Felt like hitting a wall." Speed lost per bump 15% to 2.7%. `5fa0e1bf` | Auto `race` (bumps in the JSON) |

## 7. Start grid and balance

| Rule | Why | Check |
|---|---|---|
| You start 4th of 8, mid-grid. The grid (10 pieces behind the line) and the first 40 pieces after it are straight, flat and clear: no props on the road, no obstacles, no jump; the first parcels 40+ pieces on. | `43e01a1c` | Auto `layout` "start grid" |
| A lap takes about 35 s (a race 80 to 135 s; the house is about 105 s). | Under the Sea was trimmed from 110 to 105 s. `38840ed6` | Auto `race` "race N s" |
| The reference driver (the autopilot at skill 0.9) places about 2nd on average (keep 1.2 to 3.8) within 6 s of the winner. The house sims: win ~50%, mean place ~2.1, median gap ~0 s. | `43e01a1c`, `298b6f15`, `5fa0e1bf`, `d791434d` | Auto `race` "reference driver": the gap is a FAIL, the place a WARN (3 races are few: use `--races 10` for a firmer number) |
| Nobody gets stuck (every kart still racing moves at least 3 pieces every 6 s). | | Auto `race` |
| Don't touch rubber-banding (0.03 / 0.05), treasure boost (0.6% each, max 10) or grid speeds per track. | `298b6f15`, `43e01a1c` | Read `K` |

## 8. Camera and mini map

| Rule | Why | Check |
|---|---|---|
| Far landmarks glide (speed-limited) and only hop when off screen; the sun and the far castle never overlap. | Landmarks jumped across the sky. `313dc96b`, `21488c55`, `0a24590c` | Eye (a whole lap) |
| Bends stay within 6.5 (the garden hairpin is 5.6); the loop closes in height at the line. | | Auto `layout` "bends" |
| Steep slopes and sharp crests outside a jump hide the road ahead; keep a slope under 0.6 and a change of slope under 0.2 a piece. | | Auto `layout` (WARN) + Eye |
| The race canvas is sized from its own layout box; an upright phone shows the turn-sideways card. Don't add screen-size code to a track. | `fdfa8daf` | Eye (turn the phone) |
| The mini map is drawn from the bends; check it reads as the lap (bridges and spirals can make it odd). | | Eye |

## 9. Per-frame garbage and heat on old phones

| Rule | Why | Check |
|---|---|---|
| Only the world being raced is baked; a world's pictures stay under 200 MB (all mip levels at RES 2) and no canvas side is over 2000 px. Bake tall pieces at lower resolution. | All 8 worlds at once was 1.3 GB and crashed iPhones. `19d8ab2f`, `45060dfb`, `185bfa17`, `a68bbd17`, `7964b402`, `c868f7de` | Auto `layout` "world bake" |
| Nothing new is made per frame: no array literals, destructuring, closures, Path2D or colour strings in the draw loop. Work out what never changes once per road piece and keep it. | Jaime's older phone got warm. `fec5eb43`, `4fe2780d`, `72786dbc` | Auto `perf` "garbage" (KB a frame; the courses run about 300 to 450, the limit is 520: don't be the worst) |
| One path and one fill per colour (batch); skip work that's behind a hill or above the screen; no `shadowBlur` or per-frame gradients; cap particle counts (fireworks spark cap 880). | `4fe2780d`, `a29ff268`, `2fbe6a82`, `3235756c` | Auto `perf` "frame" (script ms a frame with the CPU slowed 2x: mean 16.7, p95 25; the courses run 8 to 15) |
| A cache of little ready-made pictures has room for every size it is asked for (or it empties itself and rebakes all lap). A very big picture drawn a piece at a time (an arch's canopy and legs) is baked as its pieces, each its own canvas. Reused point arrays (`SCENE.kit` walls' `P`, a ring of 64) and typed-array batches with a count, never `arr.length = 0`. | Racer tune-up 2026-12-28: the garden's hedge roses made ~6 canvases a frame (cache cap 160 < sizes asked); blossom's tunnel ran 19 ms a frame drawing pieces of one 1800 x 1300 canvas, 3 ms from its own piece canvases; the cake, ice and cobble walls made a new array per point. | Auto `perf` (and count `document.createElement('canvas')` during a lap: it should be 0) |
| Anything big is made under the "Warming up the karts..." card, a breath (`breathe()`) between pieces; never at the first frame of the countdown. | The countdown froze for 8 s on a slow phone. `a8052251`, `34963c18` | Eye (CPU 6x in DevTools) |

## 10. Freeze after a pause

| Rule | Why | Check |
|---|---|---|
| Timers that let pictures go (or anything else that must count real time) read the REAL clock. While the road is drawn `performance.now` is the scene clock, which stops while paused. Never let a world's pictures go while its race is on. | The garden froze every 2 s after any pause. `72786dbc`, `4fe2780d` | Auto `pause` (race, pause 5.5 s, carry on, no frames over 200 ms) |
| Scenery animates from `performance.now()` so a paused race holds still; don't use your own clock for it. | `34963c18` | Eye |

## 11. Audio levels and music tempo

| Rule | Why | Check |
|---|---|---|
| Every sound goes through `SND`'s master gain and the house chain; the sound heard most sits at about -32; nothing is more than 11 dB over it; peaks under -1 dBFS. | The house loudness standard (handbook style guide). | Auto `sound` |
| Friends' sounds are quieter by distance and skipped when 20 are playing. | `72786dbc`, `c8a85210` | Read sound.js |
| Each track has its own tune: original, `MUSIC.add(id, song)`, 32 bars (A A' B A, about 50 to 56 s), looping with no seam; a final-lap brass sting then up a key and about 8 bpm faster; muffled in tunnels. Tempo 100 to 172 bpm (the 20 tunes: 108 to 168), lift +6 to +10, swing 0.5 to 0.66. | `966711cc`, every course commit | Auto `static` "tune" |
| The music is mixed UNDER the effects (Jaime loves hearing the drift boost): every race tune within 3 dB of the garden tune (about -33 loudest 100 ms). | `966711cc` | Auto `sound` "tune" |
| Sound comes back after the phone stops it (the house kit's stuck-context care; the music swaps a stuck context on a real tap). | `4e729438`, `490fcaab` | Eye (switch apps on an iPhone) |

## 12. Jumps and ramps

| Rule | Why | Check |
|---|---|---|
| Use `js/jumps.js` (`T.jumps = [{ seg, power, big, when }]`); the road is always under you. Road holes are `s.gap = true` (a kart that rolls onto one hops over). | `39dbc9c6` | Read jumps.js |
| At top speed a jump flies 0.25 to 3 s and lands on road, not on a gap (low-gravity worlds may float longer); with a full boost, landing on a gap is a WARN to look at. | `22426d63`, `28d8bf74` | Auto `layout` "jump" |
| A gap you can't see is a gap you shouldn't have: Jaime's jungle branch gap was closed. Make every jump read as a jump (a ledge, a ramp, a curl). | `b8264734` | Eye |

## 13. Tie-ins and party hats

| Rule | Why | Check |
|---|---|---|
| Other games' drawings come through `js/tieins.js` (read from their own files); every borrowed file is in sw.js `SHELL` and `BORROWED` so it works offline. | `9a59c492` | Auto `static` "borrowed tie-in files" |
| No cast friends as roadside scenery (they race); no giant heads (the conductor bear in the cab); the same thing never in view twice (one toy train in one place). | `bf659f65`, `cd7d4f90`, `1ecf1d99` | Eye |
| Town buildings drawn big stay on-model with the town art. | Jaime, update 2 plan | Eye, side by side with the town drawing |
| Party hats sit on the driver's head and last at least half a lap; helmets (space) seal round kart parts. | `298b6f15`, `374ef423` | Eye (Party Popper on every friend) |
| House rules: no red barns (brown coops and stables), no wild big animals as scenery (sea creatures and sea turtles are loved), no bugs but beetles and caterpillars, no stripes or gingham as backgrounds (cliffs are ledged rock, not stripes), no emojis, no gambling look. | `d5a9f7f8`, `6307760b`, `92cbc28e`, `6e1eb310` | Eye (Mr. Picky) |

## 14. Card shots

| Rule | Why | Check |
|---|---|---|
| Every track has a `SPOTS` entry in card_shots.py, a picture in `img/cards/<id>.webp` and both in sw.js `SHELL`. Re-bake the card after every art pass, then bump `CACHE`. | The cards showed the old sideways fences. `0c18d5ed` | Auto `static` "card" (WARN when the card is older than the track's last change) |
| Pick the spot from `card_shots.py --survey`; a showpiece in view, not bare road; a raised camera only when the landmark needs it (the moon). | `0c18d5ed` | Tool `card_shots.py --survey out/` |

## 14½. Prop sheet

| Rule | Why | Check |
|---|---|---|
| Every track renders its prop sheet, and Mr. Picky scores every picture on it, alongside the race shots. Redraw anything under 7, then a fresh reviewer scores the after sheet. | Small side items hid in wide race shots: plain jars, a flat brown mantel clock, pill-shaped hinges, scratchy lettering and saw-blade gears on Tick Tock Speedway, and about 400 more across the tracks (the prop audit, 2026-12-28). | Tool `prop_sheet.py --tracks <id> --views ...` |
| Common items reuse the house drawing from `house/js/props.js` (lantern, teacup, teapot, pumpkin, sunflower, cupcake, cake slice); never a new quick one. | The quick versions were the weakest props on every track. | Eye (the sheet's reference row) |

## 15. Everything else

| Rule | Why | Check |
|---|---|---|
| A new track's files (`track-x.js`, `scenery-x.js`, `music-x.js`) load before game.js in index.html and are in sw.js `SHELL`; every racer script carries the same `?v=trNNN`. Bump the tags and `CACHE` on every change. | `de09ba80` | Auto `static` |
| LF line endings in racer files. | `2a5820d0`, `c3b97707` | `git diff --check` |
| A cup stays locked ("More tracks coming!") until it has 4 tracks; its trophy goes in `CUPS[].trophy` in cup.js. | `e6c98b5a`, `388e265f` | Eye |
| Reduced motion gets a lighter version of every big effect. | `99869907`, `187bdc56` | Eye (reduce motion on) |
| No script errors anywhere in a race. | | Auto `errors` |
| Showpieces fade in out of the haze, never pop. Clocks on towers tell the real time (Jaime loves them). | Many art passes | Eye |

---

## What the checker covers

`python racer/tools/track_check.py [--tracks a,b] [--only ...] [--quick] [--races N] [--cpu 2] [--json out.json] [-v]`

About 3 minutes a track for everything (`--quick`: under a minute). It uses one headless Edge and closes it.

| Check | What it does |
|---|---|
| `static` | Reads the files: script order and version tags, offline list, borrowed files, card picture/spot/age, each tune's bpm, lift and swing. |
| `sound` | Opens `tools/sound-check.html`: every `SND` sound in its own slot of an offline render (loudest 100 ms, K-weighted), and each track's tune through `MUSIC.render` (22 s plus the final-lap lift). |
| `layout` | Bakes the world, then: road clearance, props grounded, props past a deck edge, start grid, bends, slopes and crests, jumps, parcels and treasures, the world's baked memory. |
| `clip` | `clip-audit.js` on the track's world, with clip_audit.py's `KNOWN` list. |
| `order` | 24 spots round the lap: every picture drawn, with the depth of the roadside thing it belongs to; a farther one over a nearer one fails. |
| `items` | Draws each parcel row, treasure line and a jelly with and without the item (time and dice held still), counts the pixels that change against the item's own drawn size, and how much they differ from what's behind. |
| `perf` | The world's lazy pieces made (`warm`), a third of a lap to fill the caches, then one lap on the autopilot with the CPU slowed 2x, one frame per browser frame: script ms per drawn frame (mean, p95) and garbage per frame (sampled heap profile, collected objects included). |
| `race` | 3 races on the autopilot (the reference line, skill 0.9) against the 7 friends: nobody stuck, race time, place and gap, hits from the course. |
| `pause` | Real time: race 2.5 s, pause 5.5 s, carry on, and count frames over 200 ms. |
| `errors` | Any script error during the track's checks. |

The limits are at the top of track_check.py (`LIM`); reviewed exceptions go in `KNOWN` there (and in clip_audit.py).
The checker is a test tool: it only reads the game through `window.__racer` and wraps the worlds' functions while it
draws, and puts them back.

Still by eye (the checker can't see these): see-through solids and ghosts, seams, stamped rows, landmark jumps,
fences and walls laid along the road, hats on heads, the mini map's shape, on-model tie-ins, and the house rules. That
is Mr. Picky's job, with the card shots and `--survey` sheets (see the recipe).
