# Juice Junction art API (canvas 2D)

The game draws everything on ONE `<canvas>` (2D context, already scaled for devicePixelRatio, so draw in CSS
pixels). `js/art.js` defines a global `JJArt` object. Every function is optional: the game uses its own
placeholder for any function that is missing, so art can land one piece at a time. Functions draw at the
position given and must not change canvas state they don't restore (use `ctx.save()` / `ctx.restore()`).
No emojis, no gleam streaks, no stripe backgrounds. Flat house style (cream outlines `#5a3b2e`-ish, hard shadows OK).

Loaded before `js/game.js`: `<script src="js/art.js?v=...">`.

## Colours
`JJArt.hex` : object, colour name -> CSS colour. Names the game uses:
`red, yellow, blue, orange, green, purple, brown` (brown = three juices mixed, nobody wants it),
plus `tube` (empty tube body) and `yuck` (sludge tint). Missing names fall back to the game's own.

## Functions (all x, y = top-left, in CSS px)
- `JJArt.backdrop(ctx, w, h, t)` : whole-screen background behind everything. `t` = seconds (for twinkles etc).
  Called every frame, so cache to an offscreen canvas if it is heavy.
- `JJArt.board(ctx, x, y, w, h)` : the plate/tray under the tile grid (grid is exactly x,y,w,h).
- `JJArt.tile(ctx, x, y, s, kind, rot, fills, joined)` : one s x s tube tile. `joined` (optional, base directions like
  `fills`): true where that end meets an open neighbour, so no joint line is drawn there.
  - `kind`: `"straight"` (open N,S), `"elbow"` (open N,E), `"tee"` (open N,E,S), `"cross"` (all four).
  - `rot`: 0..3 quarter turns CLOCKWISE applied to the base openings. The game animates turns by passing a
    fractional `rot` (e.g. 1.4) mid-turn: rotate the whole drawing by `rot * 90deg` about the tile centre.
  - `fills`: array of 4 (index = direction in the BASE drawing, before rotation: 0=N,1=E,2=S,3=W), each `null` or
    `{ c: "red", a: 0..1, inward: true|false }`: juice in that arm. `a` = how much of the arm (edge to centre) is
    full. `y: true` = this juice went through sludge (draw it murky). `inward: true` = juice entered from the edge, so it fills from the edge toward the centre;
    `false` = it is leaving, filling from the centre out to the edge. `c` is a colour name.
  - a cross is a plain 4-way junction: all four arms join (and mix), drawn as one solid piece like a tee.
- `JJArt.sludge(ctx, x, y, s, t)` : drawn ON TOP of a tile that holds sludge (a murky blob at the centre,
  must still show the tube under/around it so the player can read the shape).
- `JJArt.tap(ctx, x, y, w, h, colour, pouring, t)` : a juice tap/barrel on the left edge, its spout on the
  RIGHT side at mid height (y + h/2), where it joins the grid. `pouring` true while juice flows from it.
- `JJArt.glass(ctx, x, y, w, h, colour, fill, yucky)` : a customer's glass. `colour` = the ORDER colour
  (show it clearly when empty, e.g. a coloured band/label), `fill` 0..1 how full, `yucky` true = the juice
  reaching it was sludgy (murky with bits). Juice in the glass is drawn in the arriving colour; the game passes
  it as `colour` once filling starts.
- `JJArt.customer(ctx, x, y, s, who, mood, t)` : a thirsty friend, s x s box, facing LEFT toward the board.
  `who` = integer 0..n (pick a look by `who % n`), `mood` = `"wait"`, `"worried"` (patience low),
  `"happy"` (cheering/lip-smacking), `"grumpy"` (leaving cross), `t` = seconds for bobbing/blinks.
- `JJArt.patience(ctx, x, y, w, h, frac)` : patience bar, frac 1 = full, 0 = empty.

## Layout the game uses (phone landscape 844x390)
Top 44 px = house title frame (HTML, not canvas). Bottom ~44 px = text buttons (HTML).
Canvas in between: taps column ~60 px wide on the left, grid of ~40 px tiles (10 x 7) in the middle,
customers column ~120 px wide on the right (customer box ~54 px, glass ~28 x 38 px beside it, bar under).

## Placeholders and the stub
`js/art.js` starts as a one-line stub (`window.JJArt = window.JJArt || {};`) so the page loads; replace it whole.
The game's placeholders live in `js/game.js` (search `PH.`) and show the exact sizes each function gets.
Canvas font: the page loads Fredoka (400/500/600), usable in `ctx.font`.
