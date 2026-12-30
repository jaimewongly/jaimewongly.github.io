# Plants: drawing a plant in the house style (the future museum Conservatory)

The Conservatory will be a museum room of about 100 plants in one vertical scroll, from the forest floor up to a glass
skylight dome. This playbook is the rule book for drawing them. It came out of a style study of eight hard cases
(2026-12-30). Read the fern lessons first: plants have gone wrong in this house before.

## The files

| File | What is in it |
|---|---|
| `house/js/plant-kit.js` | `window.PLANT_KIT`: the plant drawing kit, built on `house/js/sea-kit.js` (load sea-kit first) |
| `house/js/plant-study.js` | `window.PLANT_STUDY`: the eight study plants (Boston fern, monstera, moth orchid, pitcher plant, Venus flytrap, giant water lily, bird-of-paradise, saguaro). Copy their patterns |
| `house/plant-sheet.html` | The review sheet: every plant big and as the 70 px miniature (and 2x), beside the Storybook coelacanth. `?ids=a,b`, `?zoom=2`, `?cols=N`, `?ref=0` |

Nothing live uses these yet. When the Conservatory is built, the plant data and drawings get their own files the way
the deep-sea friends do (see [sea-creatures.md](sea-creatures.md)), and this kit is shared by them.

## The style: Storybook naturalist, for plants

This is the same hand as the sea creatures, which Jaime picked as one of the best things the arcade has done. A plant
should look like a page from the same storybook field guide as the coelacanth.

- **Real plants, in real proportions.** A monstera has heart-shaped leaves with splits between the side veins and
  holes beside the midrib. A Boston fern frond is one rib with paired leaflets. A moth orchid has a top sepal, two
  lower sepals, two broad petals and a small lip. Look it up, then draw what is really there. It is refined, not
  baby-level, and no part is a circle blob.
- **One warm-brown outline `#7a4e32`**, flat fills, no gradients, gloss, blur or glow. Never pure white: cream is
  `#fffdf8`, and plant creams sit warmer, around `#f6e3c8`. Pots have a flat shaded side, never a gloss streak.
- **Woodblock texture, calm.** Fish get woodblock scales; leaves get the same quiet texture:
  - two tones per leaf: a lighter half on one side of the midrib;
  - pinnate veins, with fine in-between veins (big drawings only);
  - a sparse fleck of the light tone;
  - rib bands on cacti, a radial web on lily pads, speckles on pitchers and clay.

  Lines go one step darker or lighter than the fill, never cream on mid-green. The texture must not go busy at 70 px:
  the kit drops it in the miniature.

  **The woodblock layer (round 2: this is what turned stickers into field-guide plates).** Fish get a dark scale arc
  with a light arc inside it. Plants get the same pairing, and `K.leaf` and `K.petal` draw it for you:
  - **carved veins:** every side vein is a dark groove with a light ridge one unit beside it (`K.carve`). Cactus
    ribs and lily-pad ribs get the same treatment;
  - **the inked edge band:** a light line just inside the leaf's edge (`K.edgeBand`), on petals too. Turn it off with
    `f.edge: false`;
  - **banding:** light stripes down stems (`f.band`), inner bands on petals and sepals.

  The miniature keeps the grooves and the edge band but drops the ridges.
- **Mid-tone true colours with one accent.** Greens come from `PLANT_KIT.G` (`fern`, `fernBack`, `leaf`, `deep`,
  `sage`, `lime`: fill, light half, vein). The accent is the flower or the trap: orange and blue on the
  bird-of-paradise, red on the pitcher rims.
- **One scale for every plant.** Draw each plant in its own natural box, standing on the box's bottom, at one shared
  unit size (the sheet shows them all at 1.1 px a unit). That keeps outlines the same weight and sizes believable. A
  flytrap is small and a monstera is big. Do not fit each plant to a card.

## Do and don't: the lessons

### The fern lessons (what went wrong before)

The old house ferns failed in four ways:
- a hairy scribble of hundreds of separately outlined leaflets;
- crowns floating over their pots;
- two rooms drawing two different ferns;
- circle-blob foliage on the bushes and orange tree.

The rules that fix them:

0. **Silhouette first (round 2, the fix that worked).** Draw a fern frond as ONE tapering feather ribbon whose edge is
   cut into leaflet lobes: `K.frond2`. The lobes alternate (never in pairs, or they read as a row of legs), lean
   towards the tip, and are cut about halfway to the rib. Inside, draw a carved vein to each lobe tip, the light half
   and the rib. Use about nine big arching fronds from one clear crown: back fronds a shade darker, two spilling over
   the rim. At 70 px this reads as a fountain of feathers, not fuzz. Use `K.frond` (separate leaflets) only for ferns
   whose leaflets really are spaced apart.
1. **One outline per frond, not per leaflet.** `K.frond` joins every leaflet and the rib under ONE outer outline (an
   outline-coloured underlay, then all the fills). The leaflets are lance-shaped, broad enough to overlap at their
   bases and slightly pointed, so the frond reads as a feathery ribbon. Avoid blunt round leaflets in a regular row:
   reviewers read them as centipede legs, and Jaime dislikes bugs.
2. **Fewer, broader leaflets in the miniature.** `K.mini` drops about half the leaflets and widens the rest, so a
   70 px fern is a fountain, not fuzz.
3. **Everything grows from the soil.** Draw the pot's `soil` first, then the plant with its stems starting in the
   soil, then the pot's `front` (the rim covers the stem bases). Fronds that spill over the rim are drawn after the
   front, starting at the soil line. Nothing hovers. A hanging plant needs its hook or bracket.
4. **Fronds arch and cascade.** Use `arc(base, angle, length, droop)` (gravity bends the frond towards the ground).
   Too much droop curls a frond back into a claw. Keep the droop about the frond's length or less.
5. **One canonical drawing per plant.** A plant drawn for the Conservatory is THE drawing of it. Rooms and games
   reuse it; nobody draws a second fern.

### Everything else

- DO draw flowers from their real parts with `K.petal` and `K.ring`, back to front. Use `tilt` for a 3/4 view.
  Never five ellipses round a dot.
- DO give each flower its own stalk off the stem or spike (`K.stem`). A flower pasted in front of the leaves reads
  as stuck on.
- DO make tendrils run on from the leaf tip and go in BEHIND what they hold (the pitchers hang from them). A loop
  round a pitcher reads as a scribble.
- DO vary the pots: terracotta, celadon, indigo, ochre, stone, a woven basket, a sand bed, a stone pool. A
  conservatory of 100 identical clay pots is dull. Desert plants stand in a sand mound, and water plants in a pool.
- DO use `K.tubeD` for cacti (domed tips) and `K.unite` to join the arms to the trunk as one body.
- DON'T draw anything that reads as teeth, claws, a face or a bug:
  - flytrap bristles are short, soft lines in the leaf green, with no outline;
  - no orchid "whiskers";
  - don't pair two round flowers side by side on a top, or they become eyes;
  - spine dots stay staggered and sparse, never a polka-dot grid.
- DO keep the Venus flytrap's spines (Jaime likes them). Draw them as fine green lines of uneven length on a
  dull red trap with veins, with longer, paler spines in the miniature.
- DO draw water plants from a low 3/4 view with no outlined oval pool round them: a pool plus a pad reads as a dish.
  Show a tall upturned rim, open water with ripples, and something upright (the bud). Seat lily flowers at the water
  line, not on lollipop stalks. In the miniature, tilt the pad more towards the viewer and make the flower bigger.
- DO draw cactus flowers on the crown only, as side-view cups (a green base, a flared cream cup with a scalloped rim,
  a yellow mouth). Round discs read as buttons or eyes.
- DO give pale flowers enough colour to hold up on cream: the moth orchid is lilac with plum veins. Keep the lip
  one step darker than the petals, not near-black, with lilac side lobes. A dark lip with yellow lobes reads as a
  face at 70 px.
- DON'T use too much pink. Keep it to an accent, like the orchid's plum lip and blush veins.
- DON'T add gloss streaks, vertical stripes, or anything near pure white.

## The kit: `house/js/plant-kit.js`

    K = PLANT_KIT.hand({ mini })      everything SEA_KIT.hand gives (P, F, L, C, Co, clip, outline, body, unite, taper,
                                      sm, cr, lerp, taperD...) plus:
    K.along(pts)                      a curve you can walk: at(u) -> { p, T, nm, ang }
    K.leafShape(rib, W, f)            a leaf outline along a midrib; f.shape: ovate, lance, elliptic, oblong, strap, paddle,
                                      obovate, petal, round, heart; f.turn (one half narrower); f.map (a point function)
    K.leaf(rib, W, col, f)            a whole leaf: f.light half, f.veins (pinnate) or f.parallel (strap leaves), f.rib,
                                      f.vein, the woodblock fleck and fine veins (f.tex: false turns them off), f.inside
    K.frond2(rachis, f)               THE fern frond (round 2): one feather ribbon with alternate leaflet lobes cut into
                                      its edge; f: w, n, depth, lean, prof, col, light, vein, lightSide
    K.carve(d, col, hi, T)            a carved line: dark groove plus a light ridge shifted by T (dropped in the mini)
    K.edgeBand(S, col, light, f)      the inked light band inside a leaf's edge (leaf and petal draw it; f.edge: false)
    K.mix(a, b, t)                    mix two colours (for highlight tones)
    K.frond(rachis, f)                a fern frond under one outline: n, len(u), wk, ang, pinna ("lance"), col, light, vein
    K.fiddlehead(base, top, r, col)   a crozier coil
    K.petal(base, ang, len, w, col, f)   one petal (f.band inner band, f.veins); K.ring(cx, cy, n, len, w, col, f) radial
    K.stem(pts, w0, w1, col, f)       a tapered stem or vine (f.band: a lighter stripe down it); K.tubeD (domed tube)
    K.pot(cx, y, w, h, kind, f)       { soil, front }; kinds terracotta, celadon, cream, indigo, ochre, stone, basket,
                                      bowl; f.mound heaps sand above the rim
    K.speckle, K.ribs                 calm textures (clip them inside a shape)

A drawing is `art(K)` returning SVG in its own box. Branch on `K.mini` to simplify the 70 px miniature. The kit
already halves veins, leaflets and flecks there.

## The review checklist (Mr. Picky AND an independent second reviewer, both 8+/10)

Render `house/plant-sheet.html` (big, 70 px, 2x, with the coelacanth) and `?zoom=2.2` crops. Stills only. Score each
plant on:

1. **Beautiful:** would it sit happily on a storybook field-guide page?
2. **Recognisable at a glance:** would someone who knows the plant name it from its silhouette and signature parts?
3. **Matches the Storybook fish:** the same outline weight at the shared scale, flat fills, calm woodblock texture.
4. **Works small:** at 70 px it still reads as that plant, not a blob, fuzz or a dish.
5. **House rules:**
   - one outline colour, no gradients or gloss, no pure white, no circle blobs;
   - no teeth, claws, faces or bug look-alikes;
   - not too pink;
   - grows from its soil, nothing stuck on or floating;
   - a 4x zoom shows no fill crossing an outline.

Study scores, round 2 (2026-12-30), after two fix rounds:
- Mr. Picky 8.7 overall: monstera 9, bird-of-paradise 9, orchid 8.5, saguaro 8.5, fern 8, pitcher 8, flytrap 8,
  water lily 8.
- Independent reviewer 8 overall: monstera 9, saguaro 8.5, the rest 8, except the flytrap at 7. It reads the
  small red traps as faintly mouth-like and says the plant is too low to hold up at 70 px.

Notes for the next pass:
- flytrap: keep the spines, but make the leaves taller and the rosette bigger in the miniature, and add more
  green contrast to the trap rims;
- the lily flower still sits low on the pad's rim at 70 px;
- the saguaro could take more carving beside its areole rows;
- texture is still lighter than the coelacanth's dense scales. For the 100 plants, keep the carve and edge-band
  pairing on every leaf, and add a sparse fleck where a leaf is large and plain.

## The plant book: one shared collection (2026-12-30)

All five plant games (Hanagrams, Vine Weaver, Garden Strands, Sliding Vines, Word Square Garden) fill ONE shared
collection, `plants.found` = `{ v: 1, found: [ids], at: { id: day }, from: { id: game } }`, through ONE helper:
`house/js/plant-reward.js` (`PLANT_REWARD.init(game)`, `give(demo)`, `found()`, `collection()`). Rules:

- A win always gives a plant the player hasn't got (no repeats until all 100); after 100, an old favourite, unsaved.
- About 70% of a game's finds are its own kind (`KIND` in the helper: Hanagrams flowers, Vine Weaver vines/climbers/
  hanging, Garden Strands floor/understory/ferns/carnivores, Sliding Vines trees and palms, Word Square the Dry House).
  Every plant is in exactly one kind, and any game can find any plant, so no game is ever required.
- **A new plant goes in `KIND` too** (else it is found only by the 30% "any" picks).
- The old per-game keys (hanagrams.found etc.) are only read and merged in, never changed.
- The museum reads `PLANT_REWARD.collection()` (read only); an unfound plant is a seed (its silhouette).
  `museum.html?plants=all|none` for pictures. `plants.` is in move.js OTHER_SAVES (Move my progress).
