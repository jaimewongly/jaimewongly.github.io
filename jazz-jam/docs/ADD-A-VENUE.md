# Add a venue to a Jazz Jam crate

Each crate can play in its own room: Metal plays the Rumble Arena, Country the Chinook Rodeo, and so on. The Jazz
Club keeps the museum's Jazz Lounge. Since batch 3 every crate has one (16 of 16). A crate with no venue plays in the lounge, recoloured by its `ROOMS` colours in
`tools/genre-art.js`.

The venue only changes what is drawn **behind the band and around the page**. The lane (Lion's bass neck) is
opaque and drawn the same on every venue, so the notes read exactly as before. Saves, charts, the sound and the win
show do not change.

## What a venue is made of

| Piece | Where | What it does |
|---|---|---|
| The room | `tools/venues.js`, `G.<look>.venue` | The wall, signs, riser and stage front, baked into `img/stage-<look>.svg` with the band. |
| The page backdrop | `css/style.css`, `body[data-look="<look>"]` | A dark 160 px tile with two quiet motifs (like the lounge's gramophones and notes). |
| The stage lights | `css/style.css`, `.stage[data-look="<look>"] .jg-bulbs i` | The marquee bulbs along the top of the stage, dressed for the venue (off, `.on`, `.on.hot`) plus `--jv-on` / `--jv-hot` for the menu twinkle. |
| The crowd | `css/style.css`, `.stage[data-look="<look>"] .jg-crowd` | The audience heads in two venue colours. |
| The name plate | `js/game.js`, `VENUES` | `{ <look>: "Name" }`. The name pops up as a song starts there, once each time the venue changes. Its colour is `.stage[data-look="<look>"] .jg-up.venue`. |

The look id is the crate's band look (`lookOf()` in game.js: the genre id when `img/stage-<id>.svg` exists).

## The recipe

1. **Draw the room in `tools/venues.js`.** Copy one venue's block (Emo is the simplest) and change it. The pieces,
   all SVG strings in the lounge's units (viewBox 0 0 390 630):
   - `back`: the wall, y 0 to 380. Drawn first; the groove's dark wash covers it at groove 0 and 1.
   - `top`: over the players and under the spotlights. The lamps hang at y 38 to 64, so give them a bar, truss or
     ceiling to hang from.
   - `board`: the sign at y 84 to 136 (only seen on wide screens). Keep `id="muJzName"` on its song-name text, or
     use `""` for no sign.
   - `riser`: the back row's riser. Its first shape keeps `class="jz-riser" x="92" y="301" width="206" height="84"`.
   - `front`: the stage front, y 380 to 414. `over`: things standing on the stage edge.
   - `drapes: false, valance: false`: drop the lounge's drapes, valance and top rail.

   **What shows:** the game shows y 48 to 404, but on a phone only about y 140 to 404 (anything higher, like a lantern string under the top beam, is seen only on wide screens), and the band covers the
   middle. So a venue lives at the sides (x 0 to 90 and 300 to 390), in the strip above the back row's heads
   (y 150 to 200) and on the stage front. Put the things that say "this is the place" there.

2. **Make it move on the beat, cheaply.** Nothing is redrawn per frame. Put things in these groups:
   - `.jv-a` and `.jv-b`: swapped on every beat while a song plays (one attribute, `data-bt`, set by the game), and
     slowly by themselves in the menu and behind the results card. Use them for lights that alternate (PAR cans,
     bulbs, windows, an LED picture with two frames).
   - `.jv-g4`: shows only at groove 4 and in the curtain call (the metal flames, the idol confetti).
   - `.jv-tw`: a slow twinkle all the time (a lantern, a lamp).
   - `.jv-name`: a band name or sign drawn in `top` (over the spotlight beams, so they never slice its letters); it
     dims with the room at groove 0 and 1. Give it an outline (`stroke` `#7a4e32` with `paint-order="stroke"`).

   Venues cap the spotlight beams a step lower than the lounge (`.stage.venue[data-g] .jz-cone`), so the room still
   shows at groove 3 and 4. A song's colour wash (`data-mood`) can be turned off for a venue that is moody already
   (the Basement does this).

3. **House style.** Flat fills, outline `#7a4e32`, no gradients, never pure white (`#fff1dc` or `#fffaf3` are the
   lightest), no emojis, no stripe or gingham backgrounds (bricks, LED cells, fences and bunting are objects, fine),
   no barns, no bugs (beetles and fireflies only), no real band names, logos or venues: make up our own. Keep the
   backdrop darker and quieter than the band, so the friends stay the brightest thing on the stage.

4. **Bake:** `python jazz-jam/tools/bake_stage.py <look>` (only that look; needs Edge). It rewrites
   `img/stage-<look>.svg`. Don't re-bake looks you didn't change. Then bump `STV` in `js/game.js` (the stage
   files' `?v=`), or players keep the old room.

5. **CSS** (copy the Emo lines in the venues section at the end of `css/style.css`): the page tile, the bulbs, the
   crowd colours and the plate colour. Keep the page tile dark (the cream labels on it must read).

6. **Name it** in `VENUES` in `js/game.js`.

7. **Look at it on a phone** (390 x 844): the crate's song list, a song mid-play at groove 3 (`JAZZ.groove(3, true)`)
   and at groove 0, the curtain call (`JAZZ.demoWin(id)`) and the card. Check the name plate at the song start, and
   that the band reads clearly against the room.

8. **Review:** Mr. Picky and a second reviewer score the venue's sheet (look, and "can I still read the notes?")
   until both give 8 or more (docs/playbooks/art-review.md).

9. **Bump and test:** `python tools/bump.py jazz-jam`, add nothing to SHELL (the stage files are already in it),
   `python tools/check_versions.py jazz-jam`, autoplay one song in the crate on Hard with no page errors, and
   `timeout 400 python tools/smoke/smoke.py --only jazz-jam,arcade`.

## The venues so far

| Crate | Venue | The idea |
|---|---|---|
| Metal | Rumble Arena | A charcoal arena, a dark red banner for our band Iron Whiskers, amp stacks, truss towers with PAR cans flashing red and amber, a lighting truss, flame jets at groove 4. |
| Country | Chinook Rodeo | An open-air stage at dusk: wooden frame with string lights, the Rockies and foothills, the arena fence, hay bales, a lasso and a lantern, bunting. |
| Idol Pop | Starlight Stage | A dark LED-panel wall whose pink hearts beat on the beat, a pink arch with heart lights that chase, sparkles, pastel confetti at the sides at groove 4. |
| Emo | The Basement | Brick wall, a low ceiling pipe with fairy lights, the Sad Socks banner, posters (Late Bus, Soft Static, two picture-only), a combo amp and a floor lamp; the songs' violet wash is off here. |
| Chiptune | Pixel Arcade | A pixel skyline whose windows blink on the beat, pixel stars and moon, two unbranded arcade cabinets (pixel icons, a heart that hops on the beat), a block stage front. |
| Ballads | Lantern Roof Garden | A moonlit rooftop: a vine-wrapped pergola, paper lanterns that glow in turn on the beat, the town's rooftops and a water tower, planters, fireflies blinking on the beat. |
| Latin | Sunset Plaza | A plaza bandstand at dusk: cream posts and a scalloped terracotta canopy, papel picado that flutters on the beat, terracotta houses with arched windows, the low sun, potted palms, a painted-tile stage front. |
| Rockabilly | Comet Diner | A fifties diner: teal wall over a cherry panel, a "COMET" sign in flat neon tubes with a comet tail that flicks on the beat, a jukebox whose bubble tubes change colour, a soda counter and stools, an atomic clock. No checkerboard. |
| Metalcore | The Steel Yard | A warehouse: rust columns, braces and beam, steel-teal factory windows, cool blue LED bars on the beat, an extractor fan whose blades turn on the beat, road cases, a crowd barrier, cold-spark fountains at groove 4. The songs' red pulse turns ice blue here. |
| Pop | Studio Seven | A TV studio: an arch of LED cells chasing mint, butter and coral, a flat light grid overhead, a camera crane (drawn in `top`, over the beams, so they never wash it out) and a pedestal camera, an ON AIR light on the beat, the studio screen as the board. |
| Pop-Punk | Kickflip Park | A sunny skate park: the band in the flat of a half-pipe (concrete ramps with a pale riding surface down to the floor, steel coping, deck rails), a concrete wall with our own words SUNNY SIDE UP in fat burner letters with drips, a painted sun whose rays swap on the beat, stickers, a skateboard and a cone. Softer beams (daylight). |
| Ska | Gull Pier Bandstand | A seaside pier bandstand: cream posts with lifebuoys, a coral roof with a scalloped valance, the sea, a far lighthouse that blinks and a Ferris wheel whose cabins light in turn, gulls that flap on the beat, the railing with globe lamps, a plank-topped sand platform with arches, a bucket and spade. No checkerboard. Softer beams. |
| Funk & Disco | The Glide Rink | A roller-disco: a mirror ball of flat facets that sparkle on the beat (drawn in `top`), light flecks on the walls, a skate cubby, the rink barrier with skates on the rail, an ALL SKATE sign with chasing bulbs, a light-up tile floor (each tile its own colour, not a checkerboard) on the riser's bottom row and the stage front. |
| Lo-Fi | The Rainy Room | A bedroom studio at night: a rainy window (the rain falls on the beat) with the town's lights, a steaming mug, a hanging plant, record sleeves, a desk with a 4x4 sampler and a cone-shade lamp, a clock and two pictures, a sleeping cat-shaped cushion (square, stitched seam, button, tassels: a cushion, not a pet). |
| Adventure | Firefly Glade | A forest clearing amphitheatre at dusk: a waterfall down a mossy cliff (its water runs on the beat), a big old tree reaching over, pines behind the band, glass jars of fireflies on strings at the sides, fireflies blinking, three curved stone tiers at each side, a mossy stone stage, mushrooms and ferns. Softer beams. |

## The museum

`arcade/js/museum-lounge.js` only reads `venue` when Jazz Jam's bake asks for it; the museum's Jazz Lounge has
none, so it draws exactly as before. A change to museum-lounge.js still needs its `?v=` in `arcade/museum.html`
and an arcade cache bump.
