# Deep-sea friends: drawing a creature for Trench Lights and the aquarium

Trench Lights is the second place to collect sea creatures (Two by Two's 13 sea friends are the first). Now and then
a special bubble hangs among the lanterns with a tiny deep-sea friend inside; pop it and the friend is found, goes
into the game's own book (Deep-sea friends) and swims in the museum's aquarium, deep under the shelf. There are 47.
One file of data and a shared kit; each group of drawings in its own file, so helpers never edit the same lines.

## The files

| File | What is in it |
|---|---|
| `trench-lights/js/creatures.js` | `window.MUSEUM_DEEP`: the kit, the data table of all 47 (`LIST`), the API, and group 0's drawings |
| `trench-lights/js/creatures-1.js` | group 1, sharks and big fish (13) |
| `trench-lights/js/creatures-2.js` | group 2, glowing and strange small fish (13) |
| `trench-lights/js/creatures-3.js` | group 3, soft and shelled (13) |
| `trench-lights/js/collect.js` | the game side: the special bubble, the odds, the found moment, the card, the book |
| `trench-lights/tools/creatures.html` | the contact sheet: every drawn creature big (deep water and card), at its aquarium size, in the bubble, as a silhouette. `?group=2`, `?ids=a,b`, `?todo=1` |
| `arcade/js/museum-aqua.js` | the aquarium's deep wing: `DEEP_HOME_ALL` (each creature's spot), the zones' scenery |

A creature with no drawing yet is simply left out everywhere (the game never offers it, the aquarium leaves its spot
as open water, counts are "of the drawn ones"). So each drawing can land on its own.

## How to add a drawing

1. Find its entry in `LIST` in creatures.js (name, fact, tier, zone, size are filled in). Fix the fact if it is not
   true; keep it one or two short sentences, simple and a little funny, like the aquarium's ("No bones, no brain, no
   worries."). Never "cozy".
2. In your group file, replace its `// id: TODO` line with

       frilledshark: { box: [300, 90], art() { return `...svg...`; }, mini: { box: [150, 90], art() { ... } } },

   `box` is the creature's own natural box: draw in 0..w, 0..h. `mini` is optional, for long ones (see below).
3. Load `trench-lights/tools/creatures.html?ids=<id>` and look at it big, on the card, at aquarium size, in the
   bubble and as a silhouette. Then the review below.
4. Bump `?v=` for your file in `trench-lights/index.html` and `arcade/museum.html`, and the two caches
   (`trench-lights/sw.js`, `arcade/sw.js`). No other file changes.

## Natural shapes, not tiles (Jaime, 2026-12-29)

The Two by Two fish were squeezed into a tile. These are not: each keeps its real proportions in its own box. Long
ones are long and slender (oarfish 336 x 96, eels, frilled shark, siphonophore), tall ones tall (comb jelly 92 x 140,
jellies with trailing arms, tube worms), round ones round (anglerfish, sunfish, opah). Leave room for fins, arms,
lures and tentacles to spread naturally. Nose to the left (the aquarium turns them).

The size class (`size` in LIST) sets how wide it shows in the aquarium: small 64, medium 92, large 132, long 210
(scene units, 390 wide), so neighbours look right together. Not to scale: a sunfish is not shown 50 times a lantern
fish, but it is clearly big. Its height follows its own box.

Inside the game's bubble every creature is fitted to the bubble as a miniature (`draw(id, { mini: true })`). A long
one would be a thread at that size, so give it a `mini`: a shorter, curvier version of the same animal (the oarfish's
mini is the same drawing at 104 long with a deeper wave).

## The house style: THE bar is arcade/js/museum-fish.js

**Pretty side profiles, real proportions, never round tile fish** (Jaime, 2026-12-30). The bar is the museum's
specimen plates in `arcade/js/museum-fish.js`: bold outline, ribbed fins with scalloped edges, tidy rows of scales,
strong flat markings, the cast eye and cheeks, seen from the side. It is NOT Two by Two's round tile fish
(`double-bubble/js/art2.js`, two dot eyes on a chunky ball): never draw a deep-sea friend that way. Give each the
real animal's outline: the coelacanth long and lobe-finned, the oarfish a long ribbon with its red crest, the
anglerfish its lumpy profile with the lure.

The game's own fish (the anglerfish, coelacanth and oarfish that eat the last lanterns) are these same drawings:
`TL_ART.fish` in `trench-lights/js/art.js` bakes `MUSEUM_DEEP.draw(id)` and swims it in slices. Redraw one here and
the game follows; if its mouth moves, update `SPEC[kind].mouth` in art.js.

- One warm-brown outline `#7a4e32` (`SW` 3 on bodies, about 2 to 2.6 on fins and parts), round joins. Flat fills.
  No gradients, gloss, blur or filters. Never pure white: cream `#fffdf8`.
- The cast's own eye (`eye`: a tall dark oval with one small light) and pink cheeks (`cheek`). A small smile. On a dark
  body give the eye a cream ring (`eye(x, y, k, true)`) so it reads.
- Bodies with a back band and a pale belly clipped inside (`body(d, fill, inside)`), tidy scale rows (`scales`),
  ribbed fins with scalloped edges (`fan`), a gill line (`gill`), the leaf side fin (`pec`).
- Glow is flat: `glow(x, y, r)` is a dot in two translucent rings (class `dk-lit`, which the aquarium twinkles when
  you tap the water). No glows on the whole body. Keep every ring inside the box, or it is cut square.
- Teeth are fine and wanted on the anglerfish types (`teeth`: neat cream triangles in a row), never scary. Nothing
  gory. Charming first, then true.
- Mid-tone colours: the aquarium's deep water is dark navy, so a black fish disappears. Use the animal's real hue a
  step lighter (the anglerfish is plum, not black) and keep strong flat markings.
- Not on any list: sea spiders, sea butterflies (house rule: no spiders or butterflies), isopods, anything gory.

## Lessons from Jaime's first look (2026-12-30)

- **One joined animal.** A soft-bodied friend (an octopus, a squid) is ONE outline: the mantle flows into the webbed
  arms as a single path, never a head shape laid on a skirt shape (that read as "a fish attached to a fish"). Fins and
  ears go behind the body so their roots tuck under its outline.
- **Teeth follow the jaw.** Use `teethOn(cubic, n, len, inward)`: each tooth stands on the curved jaw line and points
  along its normal into the mouth, evenly spaced. Never a straight row of teeth set at an angle to a curved mouth.
- **No second eye.** Anything on a face that looks like an eye (a nostril dot) is left out or made unmistakable; the
  barreleye's friendly eye lives in its green tube eye under the dome.
- **No beaks by accident.** A pointed taper at the head reads as a beak; long fish get a rounded head and a small mouth.
- **Dull real colouring must not be boring.** Keep the true look but make it a beauty: a richer base, a warm accent
  (bronze-gold fin rims, a coloured eye ring), a hint of sheen in flat bands, irregular flecks (never even polka dots),
  and the animal's signature features made bold (the coelacanth's lobed fins and three-lobed tail).
- **Long ones curve.** A long ribbon is drawn in a graceful S along its spine (offset along the normals so it keeps
  its width on the bends), not a straight bar.

## The kit (`MUSEUM_DEEP.kit`)

    INK CREAM CH SW n          colours, the stroke width, a rounder (one decimal)
    P(d, fill, w)              an outlined filled path        D(d, fill, op)   a flat fill, no outline
    Ln(d, col, w, op)          a line                         C(x, y, r, fill, op) / Co(...) a dot / an outlined dot
    eye(x, y, k, ring)         the cast eye (ring: true = cream ring behind it)
    cheek(x, y, rx)  smile(x, y, w)
    body(d, fill, inside)      fill, inside clipped to it, outline on top
    clip(d, inner)             anything clipped to a shape
    fan(b1, b2, tips, fill, rib, { band, edge, dip, k, tail })   a ribbed fin (tail: the aquarium wags it)
    pec(x, y, fill, rib, k, rot)   the side fin          gill(x, y0, y1, col)
    scales(x0, x1, y0, y1, col, r) scale rows (clip them inside a body)
    lobe(x, y, ang, len, w, flesh, fin, rib, o)   a fleshy lobed fin (coelacanth)
    glow(x, y, r, col, core)   a photophore              halo(x, y, r, col, rings, op)  flat rings behind a lure
    limb(d, col, w, hi)        an outlined thick line: arms, tentacles, rods, filaments
    teeth(a, b, n, len, dir)   a row of neat teeth       dots(pts, r, fill)  suckers, cirri, spots
    smooth(pts, closed)        a smooth path through points (Catmull-Rom)   spark(x, y, r)  a four-point sparkle

API: `list`, `ready()`, `get(id)`, `has(id)`, `box(id, mini)`, `draw(id, { w, h, mini, ghost, flip, cls })`,
`inner(id, { mini, ghost })`, `add({ id: { box, art, mini } })`, `TIERS`, `ZONES`, `SIZES`, `MARGIN`.
`draw` with `w`/`h` fits the drawing inside, keeping its shape. `ghost: "#5a7fa8"` is the soft one-colour silhouette
of a friend not found yet (its glows left out).

## Data: tier, zone, size

- **tier**: `common` (weight 6), `uncommon` (3), `rare` (1). Showpieces are rare: the coelacanth, the oarfish, the
  big sharks, the nautilus, the bigfin squid, the siphonophore. About half are common or uncommon in each zone.
- **zone**, where it really lives (and lives in the aquarium): `twilight` 200 to 1,000 m, `midnight` 1,000 to
  4,000 m, `trench` the deep floor and its vents.
- **size**: small, medium, large, long (above).
- A new creature not on the brief's list: say so in your report and pick a real deep-sea animal.

## The odds (collect.js; the book shows them in plain words)

A special bubble turns up on about one layout in three (easy .34, medium .36, hard .38) and never more than two
layouts go by without one; the very first layout ever has one. The friend inside is drawn only from the ones not
found yet, weighted by tier, so there are no repeats until all are found; after that an old friend drops by now and
then ("Hello again!"). It pops when a match pops right next to it, when it is left hanging and drops, or when the
layout is cleared with it still up.

## The review checklist (Mr. Picky and the second reviewer, both 8+/10)

Render with `tools/creatures.html` (big and tiny) and the aquarium (`arcade/museum.html?deep=all#aquarium`, which
shows every one as found without saving anything). For each creature:

1. **Recognisable as the real animal** from its silhouette alone: its real outline and its signature features
   (the barreleye's clear dome and green barrel eyes, the oarfish's red crest and oars, the dumbo's ear fins, the
   comb jelly's rainbow comb rows). Would someone who knows the animal name it?
2. **Beautiful** and charming, never scary; matches museum-fish.js for finish (outline weight, ribbed fins, scales).
3. **House style**: one outline colour, flat fills, cast eye and cheeks, no pure white, no blur, glows flat and
   inside the box.
4. **Readable tiny** inside the bubble on a phone (about 70 px across) and as a silhouette in the book.
5. **Fits its spot** in the aquarium: no overlap with a neighbour, the right size against them, on the floor if it
   lives on the floor.
6. A 4x zoom: no fill crossing an outline, eyes clear of edges, parts attached.
