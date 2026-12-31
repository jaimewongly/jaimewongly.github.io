# Drawing clothes for the cast (the Dress-Up Closet)

Every shared outfit in the closet fits every house-body friend, so a garment is drawn once, on the house body, in
the closet's own format. This page covers where a garment sits on the body, what makes the favourites work, what made
the round-collar dress fail, the anatomy checklist, and how to add a garment. Read
[cast-and-props.md](cast-and-props.md) for the cast itself and [art-review.md](art-review.md) for the review.

**New shapes before new colours** (Jaime, 2026-12-29): agree on a garment's shape in one colour first. Colourways
come after she has picked the shape.

## The house body, in garment terms

All coordinates are in the cast's 200-wide box (viewBox `0 -40 200 290`, body centre x = 100). The paths are in
`dress-up/js/closet.js` (the outfit block) and `dress-up/js/closet-candidates.js`.

| Anchor | Where | What it means for clothes |
|---|---|---|
| Chin | about y 162 at the centre, rising to y 148 at x 52 / 148 | The head is drawn **after** the outfit, so everything above the chin curve is hidden. A neckline's top edge is never seen. |
| Neck | the strip just under the chin, y 158 to 170 | Necklines, drawstrings and neck bands start here and hang **down**. Nothing sits on or in front of the chin. |
| Shoulders | arms start at (84,159) and (116,159); shoulder anchors about (66,184) and (134,184) | Sleeves, straps, puffs and hood rolls grow from here. A re-posed arm starts here too, never at the chin or mane. |
| Armpits | (60,190) and (140,190) | Where the arm leaves the body: the `SEAM` line runs from shoulder to armpit. A dress or coat can start to flare here. |
| Paws | the round arm ends, centre about (38,205) and (162,205) | Long sleeves stop at the `LONG` cuff line, about 14 units short of the paw centre, so paws stay attached and visible. |
| Waist | y 190 to 198 | Where a skirt, a sash or the overalls' waistband sits. The body edge here is about x 57 / 143. |
| Hem | y 220 to 226 | The lowest any garment goes. The feet are the two round lobes below (to about y 236, gap at x 96 to 104). |
| Belly | circle (100, 204), r 24 | Removed automatically under any outfit (Jaime, batch 12). |

**Layers, bottom to top:** the body and arms (with their outline), then the `@OUTFIT@` slot (clipped to the body and
arms), then the `-skirt` layer (unclipped), the neck piece, the head again, and the face, hats and held items.

- `OUTFITS[key]` goes in the `@OUTFIT@` slot. It is clipped to the friend's silhouette, so it can never stick out.
  Use it for everything that stays inside the body: bodices, tees, bibs, sleeves.
- `OUTFITS[key + "-skirt"]`, if it exists, is drawn too, over the body and legs and unclipped. Use it for anything
  that reaches past the body: a flared skirt, puff or bell sleeves, a coat's flare, a poncho, a hood roll. It is
  drawn before the head, so the head covers its top. closet.js also cuts the head shape out of it, for the few friends
  who don't draw their head again.
- Arms hang **in front of** skirts. Wrap skirt parts in `offArms(...)` (which cuts the arm shape out) and add
  `armLine(region)` (which redraws the arm outline where it crosses). Sleeves and puffs go on top of the arms.
- Don't outline a garment where it runs along the body's edge. The body outline is already there, and two lines make
  a dark crease. `edge(d)` (in the candidates file) and the sundress's `NOCREASE` mask leave that stretch out.
- The arms cover the body's sides from the armpit to the paw. A step or detail at the skirt's side near y 195 to 212
  is hidden there; put details in the middle of the body.

## Fit on a round body

- **Follow the body, then flare.** Inside the body, a garment takes the body's own shape (the clip does it). Below the
  armpits or the waist a skirt may flare out 6 to 12 units each side; it then reads as a dress, not a sack.
- **Leave fur showing.** The sundress shows the chest above its bodice; the overalls show the tee and the arms. A
  garment that covers all the fur from chin to hem in one colour reads as a gown or a uniform.
- **Short straight arms.** A sleeve is a band on the arm, ending at a cuff line straight across it (`SHORT` at
  mid-arm, `LONG` just above the paw). Cuffs and ribbing are a second band of `@n2@` above the cuff line.
- **One idea per garment, readable at 90 px.** A pocket, a bow, drawstrings: one or two details that name the
  garment. Rows of small marks or lines read as stripes, rulers or ric-rac at phone size (gather ticks on skirt tiers
  did, and a single seam line across a skirt read as a stripe).
- **Trousers** (Jaime, 2026-12-29: boys' options need real long trousers, not shorts). The body has no legs, so a
  top must end at the waist (about y 198) to leave the trousers about 40% of the body. They go in the `-skirt`
  layer (arms in front): two legs from the waist, the outer edge a little past the body's side, a hem just above
  the foot lobes (about y 226 to 228, feet still showing below), and a V notch at the inseam so two legs read. Give
  them a colour darker than any friend's fur (khaki vanished on the tan and brown friends). One naming detail each:
  one deep turn-up cuff (jeans), a tapered ribbed ankle band (joggers), a flap pocket on each outer thigh (cargos),
  a full-length crease (pressed trousers). `trousers(kind)` in closet.js's outfit block draws all four.
- **Sleeves go on top of the body layer.** Where the arm meets the body the two shapes overlap, so a body fill drawn
  after the sleeves paints that corner of the arm in the body colour (Jaime saw the tee "bleeding into the sleeves"
  on the overshirt and the varsity jacket). In the outfit slot draw `inBody(...)` first, then `sleeves(...)`.
- **Layering:** draw the under layer first, in its own tokens (`@t1@`, `@t2@`), then the top layer over it.
  `tee-overalls` is the striped tee plus `OUT.overalls`. The cardigan candidate is the sundress skirt plus the cardigan
  fronts, both in the `-skirt` layer, so the cardigan hangs over the skirt.

## Why the favourites work

Jaime's most-worn outfits are the **sundress** and the **overalls with the striped tee**.

- **The sundress** is sleeveless, so the arms and shoulders stay the friend's own. Thin straps run from the
  shoulders. A bodice crosses the chest and leaves the upper chest fur showing, with no collar and nothing near the
  chin. It has a waist, and a skirt that flares just past the body and stops above the feet, with a contrasting wavy
  hem band. The animal stays recognisable and the dress reads at once.
- **The overalls and tee** are two layers in two colours. The bib has straps over the shoulders, buttons and a pocket,
  workwear details that read at a glance. The short legs split at the centre so both feet show. The tee shows only at
  the sleeves and sides, so the colour is broken up.
- **What they share:** a clear change of silhouette from the bare body, the neck left open, the feet free, two
  colours, and a waist line.

## Why the round-collar dress failed

`OUT["collar-dress"]` in closet.js (the "Round-collar dress" options) is the one Jaime never liked:

- It is a **boxy tube**: one colour from the neck to a straight hem, sleeves the same colour, no waist and no flare.
  On the round body it reads as a nightgown or a school uniform.
- **A Peter Pan collar is crammed under the chin**: two cream lobes at y 164 to 177 read as a bib or as part of the
  chin, the opposite of the sundress's open neck.
- Its only detail is two little cream buttons down the middle, so nothing names the garment.

New garments avoid all three: a waist or a flare, the neck left open (no collars at the chin), and one or two details
that name the garment.

## The anatomy checklist

Score every friend in every look, row by row (see [art-review.md](art-review.md)):

- **A** Arms come from the shoulders.
- **B** Feet are visible (no onesies).
- **C** Footwear sits under the hems.
- **D** No hair.
- **E** The face is clear and any face paint is complete.
- **F** Clothes follow the body outline, and the head covers the neckline.
- **G** Eyebrows are visible.
- **H** Neckwear and necklines sit on the neck anchor, never the chin.
- **I** Paws and hooves are attached and visible (one hoof colour).

Plus the house style: flat fills, outline #7a4e32, no gradients, never pure white, and no stripe, gingham or check
prints in new work.

## Adding a garment to closet.js

1. Draw it in the outfit block of `closet.js`. The helpers there are `BODY`, `ARMS`, `SEAM`, `sleeves`, `inBody`,
   `offArms` and `armLine`; the candidates file has the same helpers plus `LONG` cuffs and `edge`. Colours are tokens:
   `@n1@` the cloth, `@n2@` a shade or trim, `@t1@` and `@t2@` an under layer. Ids must be unique inside one drawing
   (closet.js renames them per friend with `uniq`).
2. Put anything that reaches past the body in `OUTFITS[key + "-skirt"]`; closet.js draws it automatically.
3. Add its colourways to `OUTFIT_SHARED` (`[id, label, key, {n1, n2, ...}]`) and the ids to `ORDER.OUTFIT`. The
   console warns about any you leave out.
4. Render it on every friend (`dress-up/tools/shapes.html?all=1` does this for candidates). Check Skunky and Hazel
   (drawn bigger), Blueberry (hooves), and Pickle and Camel (held item, bag strap).
5. Mr. Picky and a second reviewer score it with the checklist. Then run `python dress-up/tools/build_visit.py` and
   `python tools/bump.py dress-up`, and smoke it (`python tools/smoke/smoke.py --only dress-up`, then `friends.py`).

## Candidates waiting for a pick

`dress-up/js/closet-candidates.js` holds new shapes drawn in the real format but kept out of the closet (only
`dress-up/tools/shapes.html` loads it). To move a picked one in, follow steps 1 to 3 above, copying the drawing as it
is.

The first set (2026-12-29), all scored 8 or more by both reviewers: pinafore over a tee, puff-sleeve smock dress,
cardigan over a sundress, wrap dress, hoodie, swing coat. Tried and dropped: a tiered skirt (seams read as stripes,
gather ticks as a ruler, wavy seams as ric-rac) and a poncho (with the arms under it, it read as a cape, bib or napkin).

Jaime picked the first three ("these are really cute"); they are in the closet now (`pinafore`, `smock`,
`cardigan`), six colourways each. On the way in, the smock's row of gather ticks became three smocking dots and its
puffs one crease each (a full row of ticks read as a ruler). Still waiting: 4 wrap dress, 5 hoodie, 6 swing coat.

The second set (2026-12-29), boy-leaning, every one with long trousers: 7 overshirt over a tee with cuffed jeans,
8 varsity jacket with joggers, 9 utility vest with cargo trousers, 10 braces and a shirt with pressed trousers.
Jaime picked all four; they are in the closet now (`overshirt`, `varsity`, `utility`, `braces`, six colourways
each, with the sleeve fix above). First drafts failed review because the tops hung to the hips and the trousers read as shorts (10 read as
lederhosen); see Trousers above.

### Colour candidates (round 4, 2026-12-29)

Jaime asked for fresh colours in place of rose, lilac, berry and burgundy (the burgundy varsity stays), utility sets
"closer to a monochrome look", and braces with a white shirt. They live in `closet-candidates.js` as
`COLOUR_CANDIDATES` (each names the live id it would replace) and show with `shapes.html?recolour=1` (add `&orig=1`
for the live colourway beside them; `?recolour=uv-mono,br-white` for one group). The live `os-plum` is purple too, so
it has options as well. Lessons from four review rounds: no twin of a live colourway of the same shape; dark shades
for anything on the arms or legs of the yellow, brown and blue friends; a tonal utility set is one hue at three
depths, and brown tonal sets vanish on the brown cast; a white shirt (`#fbf6ec`, never `#fff`) needs dark braces and a
darker cuff (`#e3d8c4`) to read on the pale friends. When Jaime picks, the rows move into `OUTFIT_SHARED` under the
replaced ids' places in `ORDER.OUTFIT` (new ids), and the replaced rows go.

Her picks (2026-12-29): the dress colours stay as they were; every boys' slot took option A (overshirt ochre, warm
stone, teal with olive jeans; braces dark ochre, teal with an oat shirt); the six tonal utility sets replaced the
live six; white-shirt braces 1 (denim blue) and 4 (dark ochre) were added. Saved picks of a removed id wear its
replacement through `MOVED` beside `chosen()` in closet.js; add to it whenever a colourway id goes away.

## Shoes (the Feet tab)

Cowboy boots and low-top sneakers (2026-12-30). `dress-up/js/shoes.js` holds the drawings, each friend's feet
(`anchors`), the colourways and the layering; closet.js adds the Feet tab from it, and `build_visit.py` packs it into
visit.js, so visiting friends wear their shoes. `dress-up/tools/shoes.html` is the phone try-on page (`?sheet=1` the
lineup sheet, `?sheet=hems` every outfit shape on every friend).

- Each shoe is drawn side-on with its toe pointing outward (the Jazz Jam recipe), and the two close up to touch in the
  middle, so no tummy shows between them.
- **Over leg wear, under dresses** (Jaime): boots go over trousers, jeans, overalls and shorts (tucked in), and under
  dresses and skirts, whose hems cover the tops. A new outfit key is a dress unless it's added to `SHOES.LEGWEAR`.
- Boots are 30% shorter than the first draw; sneakers are low-tops with a wide, rounded top. Flip-flops were tried and
  dropped.
- Blueberry's hooves take boots only; Rosie the teapot wears smaller shoes over the bottom of her pot.

## Leg-fill robot (2026-12-30)

Trousers must fill the WHOLE leg down to the hem. The varsity joggers once tapered inside the leg and showed fur at the ankles, which boots hid. Run `python dress-up/tools/check_legs.py` after any legwear change, and add every new outfit with legs to its list.

## The patissier apron (2026-12-31)

`OUT.apron` / `apron-skirt` ("Patissier apron", made for Pudding as Pudding & Co.'s patissier, worn by everyone): a
rose tee under a cream bib (`#f6ead2`, never white) on a walnut neck strap, a whisk-and-cake motif stitched on the bib
in walnut and gold, a walnut waistband with its bow at the right of the waist (inside the body, clear of the arm), and
a short apron skirt with one wide pocket. Shoes go under its hem (it's a dress to `SHOES`). Pudding can also pick
Pepper's four chef's hats (shared copies in `HEADS["chef-*"]`): his head is the house head, the same as hers.
