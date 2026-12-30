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

Study scores, round 4 (2026-12-30): Mr. Picky 7.5 overall (monstera 8.5, pitcher plant 8, bird-of-paradise 8),
independent 7. The flytrap was weakest (5.5 to 6) before its last bristle fix. Open notes for the next pass:
- the water lily reads as a dish at 70 px (try a taller crop);
- the orchid washes out small on cream;
- the saguaro arms want to be longer.
