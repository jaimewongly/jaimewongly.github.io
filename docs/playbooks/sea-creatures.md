# Deep-sea friends: drawing a creature for Trench Lights and the aquarium

Trench Lights is the second place to collect sea creatures (Two by Two's 13 sea friends are the first). Now and then
a special bubble hangs among the lanterns with a tiny deep-sea friend inside; pop it and the friend is found, goes
into the game's own book (Deep-sea friends) and swims in the museum's aquarium, deep under the shelf. There are 47.
One file of data and a shared kit; each group of drawings in its own file, so helpers never edit the same lines.

## The files

| File | What is in it |
|---|---|
| `trench-lights/js/creatures.js` | `window.MUSEUM_DEEP`: the kit, the data table of them all (`LIST`, 69 since 2026-12-30), the API, and group 0's drawings |
| `trench-lights/js/creatures-1.js` | group 1, sharks and big fish (13) |
| `trench-lights/js/creatures-2.js` | group 2, glowing and strange small fish (13) |
| `trench-lights/js/creatures-3.js` | group 3, soft and shelled (13) |
| `trench-lights/js/creatures-4.js` | group 4, the Sunlit Reef (14) and the Kelp Forest (8): the expansion to 100 (2026-12-30) |
| `trench-lights/js/creatures-5.js` | group 5: the Open Ocean (8) and ten more from the deep; each friend brings its own data with its drawing |
| `trench-lights/js/creatures-6.js` | group 6: the blue tang and the yellow boxfish (Sunlit Reef), the last two of the aquarium's 100 (11 Two by Two + 89 here) |
| `trench-lights/js/collect.js` | the game side: the special bubble, the odds, the found moment, the card, the book |
| `house/js/sea-kit.js` | `window.SEA_KIT`: the house sea style's drawing kit, shared by the deep-sea friends and museum-fish.js |
| `trench-lights/tools/story-sheet.html` | the review sheet in the house style: big, in the bubble, the R2 reference. `?group=1`, `?ids=a,b` |
| `trench-lights/tools/creatures.html` | the contact sheet: every drawn creature big (deep water and card), at its aquarium size, in the bubble, as a silhouette. `?group=2`, `?ids=a,b`, `?todo=1` |
| `arcade/js/museum-aqua.js` | the aquarium: `DEEP_HOME_ALL` (the deep friends' spots), `SPLICES` + `SPLICE_HOME` (stretches of water slotted into the old scene, e.g. `reefkelp`, spots in the splice's own units), the zones' scenery |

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

## House sea style = Storybook naturalist (Jaime, 2026-12-30)

Jaime picked **R2 Storybook naturalist** from the style study: "This should be on the list of the best things we've
ever done... definitely storybook naturalist." It is THE style for every sea creature in the arcade: all 47 deep-sea
friends AND the museum's 13 original sea friends (`arcade/js/museum-fish.js`), which get redrawn in it.

**The reference is R2 as drawn**: the study's four (`trench-lights/tools/style-study.js`, key `r2`: coelacanth,
anglerfish, sunfish, frilled shark) and group 0 in `creatures.js`. Reviewers do not restyle it: the gentle larger
eyes and the faint blush stay (Jaime overruled reviewers who wanted them gone). Its parts:

- Real bodies in real proportions, seen from the side; nose to the left.
- A gentle, slightly larger eye (a soft real iris colour, a tall dark pupil, one small light), a soft smile along the
  real jaw, a faint blush.
- **Woodblock scales on every fish** (Jaime, 12-30: "I love the scales on the coelacanth... the anglerfish and sunfish
  very well could have scales like that"). Every fish body gets `K.scales` (or `K.scalesAlong` on a long curved one),
  even where the real skin is smooth: it is the storybook texture. Size them to the body: r about 3.6-4 on big scaled
  fish, 2.6-3.2 on small or smooth-skinned fish, 2-2.6 (fine) on sharks and eels. Keep it CALM: scale lines one step
  darker than the body, light arcs one step lighter, not cream on a mid body; it must not go busy in the bubble. Start
  the scales behind the head (the gill cover) and leave the face clear.
- **No scales on soft animals** (jellies, comb jellies, octopuses, squids, sea angels, sea pigs, worms, crabs, the
  nautilus shell): give them their own storybook texture instead: soft dot skin (`K.skin`), bands or rings
  (`K.bands`), spots, comb rows.
- Banded fins: a body-coloured fin with a lighter inner band and fine rays, SMOOTH edges (a tiny scallop at most,
  never serrated). Sharks and eels: `soft: 1` (fewer, fainter rays). A warm accent rim (`edge`) where it suits
  (the coelacanth's bronze-gold).
- A lateral line with dots on fish that have one.
- One warm-brown outline `#7a4e32`, flat fills, no gradients, gloss, blur or filters; never pure white (`#fffdf8`).
  Glows are flat rings (`K.glow`, class `dk-lit`), kept inside the box.
- Mid-tone true colours with one beautiful accent: the aquarium's deep water is dark navy, so a black fish disappears.

### Do and don't (the lessons so far)

- DO make ONE joined body: a soft animal's mantle flows into its arms as one outline; join separate parts with
  `K.unite([[d, fill, inside], ...])` (all outlines first, then all fills: no seams). Fins go behind the body.
- DO put teeth ON the jaw: `K.teeth(jawPoints, n, ...)` stands each on the curved jaw and points it into the mouth.
  Few, round-tipped and neat (the anglerfish has 5 a jaw, 3 in the bubble); never needles, never a straight row.
- DO leave an open mouth's front open: fill the inside dark between the jaws, no outline across the gape (that reads
  as a mask). No crease lines behind the jaw.
- DO keep gold for the one thing that glows or the one accent (the anglerfish's lure only; the coelacanth's rims and
  eye ring). DO keep long ones graceful: an S along a spine (`K.ribbon`), a rounded head and a small mouth.
- DO use `K.taper` for limbs, plumes, oars and arms (thick enough to show their colour inside the outline; a thin
  line reads as a spider leg).
- DON'T draw fake beaks (a pointed head taper), a second eye (a nostril must be tiny and paired, or left out), round
  tile fish, serrated fins, busy scales on a big fish, or chibi blobs: this is refined, not baby-level.
- DON'T show frame strips of animations on review sheets for Jaime: stills only (a short GIF if motion must be shown).
- The frilled shark: wide mouth with 2-3 tiny teeth, bolder throat frill, thicker body. The sunfish SMILES.

The game's own fish (the anglerfish, coelacanth and oarfish that eat the last lanterns) are these same drawings:
`TL_ART.fish` in `trench-lights/js/art.js` bakes `MUSEUM_DEEP.draw(id)`. Redraw one and the game follows; if its
mouth, box or lights move, update `SPEC[kind]` (`mouth`: the eating point in the drawing's box; `w`: its width in
game units; `lights`: glow spots) in art.js.

## The kit: `house/js/sea-kit.js` (`window.SEA_KIT`, also `MUSEUM_DEEP.kit.story`)

One file for every sea creature. Pages that draw sea creatures load it first: `trench-lights/index.html`,
`arcade/museum.html` (before `museum-fish.js`), the tools sheets; it is in both service workers' lists. A drawing is
`art(K)`: `MUSEUM_DEEP.draw/inner` pass `K = SEA_KIT.hand({ mini })` (`K.mini` is the bubble miniature: bolder
strokes, bigger scales, fewer details; branch on it to simplify). Draw in your own box; `mini: { box, art }` only when
the bubble needs a different shape (long ones).

    K.body(d, fill, inside)            fill, markings clipped inside, outline       K.unite([[d, fill, inside], ...])  one joined silhouette
    K.fin(b1, b2, ctrl, col, { band, edge, rib, soft, open, dip, tail })   banded fin with rays (ctrl = its edge points)
    K.ridge(base[], outer[], col, { band, rib, soft, every })   a fin along a curve (long dorsal fins), drawn behind the body
    K.lobe(x, y, ang, len, w, flesh, col, { fan, spread, band, edge, inside })   fleshy lobed fin
    K.scales(x0, x1, y0, y1, r, col, hi)    woodblock scales (clip inside)   K.scalesAlong(ribbon, u0, u1, r, col, hi)  along a long body
    K.skin(x0, x1, y0, y1, step, col)  soft dot skin   K.bands([d...], col, w)  stripes/rings   K.lateral(pts, col)  lateral line
    K.eye(x, y, r, iris, { ring })     the storybook eye   K.mouth(d)  smile along the jaw   K.smile(x, y, w)   K.blush(x, y, rx)
    K.teeth(jawPts, n, l0, l1, t0, t1, toward)   round teeth on a jaw     K.glow(x, y, r, col, core)  photophore
    K.taper(pts, w0, w1, fill)  tapered limb   K.wag(svg, x, y)  wrap parts as the tail the aquarium wags
    K.P / F / L / C / Co / clip / outline      basic outlined path, fill, line, dot, outlined dot, clip, outline
    geometry: K.sm(pts) smooth path, K.cr, K.bez, K.resample, K.plen, K.lerp, K.table, K.ribbon(spine, hw), K.taperD, K.blotD (markings)
    K.mini, K.m (stroke multiplier), K.OW / K.FW (body / fin outline widths), K.INK, K.CREAM, K.BLUSH

The museum plates (120 x 90) use `SEA_KIT.hand({ mini, k: .85 })` so strokes match at that size. All 13 are redrawn in the house
style (2026-12-30); museum-fish.js wraps the hand so its fins default to `dip: 0` (the kit's tiny scallop read as
serrated at plate size). Every page that draws them loads the kit first: museum.html, jazz-jam's tools/bake.html and
tools/band-sheet.html; the racer (scenery-sea.js, tieins.js) fetches house/js/sea-kit.js and runs it on the same
stand-in window before museum-fish.js (both are in racer/sw.js SHELL and BORROWED). The older kit
(`MUSEUM_DEEP.kit`: `fan`, `pec`, `eye`, `cheek`...) is the PREVIOUS style: don't use it for new or redrawn art.

API: `list`, `ready()`, `get(id)`, `has(id)`, `box(id, mini)`, `draw(id, { w, h, mini, ghost, flip, cls })`,
`inner(id, { mini, ghost })`, `add({ id: { box, art, mini } })`, `TIERS`, `ZONES`, `SIZES`, `MARGIN`.
`draw` with `w`/`h` fits the drawing inside, keeping its shape. `ghost: "#5a7fa8"` is the soft one-colour silhouette
of a friend not found yet (its glows left out).

## A new group file with its own data (group 5 onwards)

A later file need not edit `LIST`: give each friend a `data` entry with its drawing and `add()` appends it to `LIST`:

    sailfish: { data: { group: 5, zone: "open", tier: "rare", size: "long", name: "Sailfish", fact: "..." }, box: [232, 112], art },

`data.w` (optional) is its own weight in the odds when it must be rarer than its tier (the giant squid: rare, `w: .5`,
the game's rarest; still always someone new, so it does turn up). Then add the file's script tag after the other
group files in `trench-lights/index.html` and `arcade/museum.html`, both sw.js SHELL lists and the two tools sheets.

## Data: tier, zone, size

- **tier**: `common` (weight 6), `uncommon` (3), `rare` (1). Showpieces are rare: the coelacanth, the oarfish, the
  big sharks, the nautilus, the bigfin squid, the siphonophore. About half are common or uncommon in each zone.
- **zone**, where it really lives (and lives in the aquarium): `reef` the sunlit coral reef, `kelp` the kelp forest
  (both live in the `reefkelp` splice, under the museum's own reef and above its own kelp),
  `open` the open ocean, 0 to 200 m (the big blue, near the surface), `twilight` 200 to 1,000 m, `midnight` 1,000 to
  4,000 m, `trench` the deep floor and its vents.
- **The aquarium's numbers**: the Open Ocean is drawn right under the deep's shelf lip (`openOcean()` and `OPEN_HOME`,
  in the scene's own numbers). Below it the deep wing keeps its older numbers: `DEEP_HOME_ALL` and `deepWing()` are
  moved into place by `DY` (twilight `OO`, midnight and trench `OO + EM`; `EM` is the twilight's extra room at its foot
  for the giant squid and the Greenland shark). Add a deep friend in those older numbers; never add OO by hand.
- **size**: small, medium, large, long (above).
- A new creature not on the brief's list: say so in your report and pick a real deep-sea animal.

## The odds (collect.js; the book shows them in plain words)

A special bubble turns up on about one layout in three (easy .34, medium .36, hard .38) and never more than two
layouts go by without one; the very first layout ever has one. The friend inside is drawn only from the ones not
found yet, weighted by tier, so there are no repeats until all are found; after that an old friend drops by now and
then ("Hello again!"). It pops when a match pops right next to it, when it is left hanging and drops, or when the
layout is cleared with it still up.

## The review checklist (Mr. Picky and an independent second reviewer, ONE round, both 8+/10)

Render with `trench-lights/tools/story-sheet.html?group=N` (big, in the bubble at 76 px and 2x, the R2 reference at
the end) and the aquarium (`arcade/museum.html?deep=all#aquarium`, every one shown as found, nothing saved). Stills
only. For each creature:

1. **Faithful to R2**: the same hand as the study's four and group 0 (eye, smile, blush, woodblock scales on fish,
   banded smooth fins, lateral line). Reviewers judge craft, not the style: no restyling the eyes or blush.
2. **Recognisable real animal** from its silhouette and signature features. Would someone who knows it name it?
3. **One joined body**: no part that looks stuck on; fins tucked behind; soft animals one outline.
4. **Works tiny** in the bubble (76 px): reads, not busy; scales calm.
5. **Not serrated**: smooth fin edges. **Teeth follow the jaw**, few and neat. **No fake beaks**, no second eye.
6. House rules: one outline colour, flat fills, no pure white, no blur, glows flat and inside the box; fits its
   aquarium spot; a 4x zoom shows no fill crossing an outline.

## Adding a stretch of water to the aquarium (SPLICES)

The aquarium is one tall scene. Never move the old drawing: add a splice in `arcade/js/museum-aqua.js`,
`{ id, at, h, draw }`. The old scene is cut at `at` (old units) and everything below moves down by `h`; `draw(o)`
returns `{ s }` drawn in the splice's own units (0 at its top). Its friends' spots go in `SPLICE_HOME[id]` (also
in its own units). `Y(y)` turns an old y into the new one; everything `MUSEUM_AQUA` hands out is in new units.
Cover the seams with a rock band or match the water colour exactly at both edges. (The Open Ocean is not a splice:
it is drawn in the old scene's own numbers under the deep's shelf, see above; the splice moves it down with the rest.)
