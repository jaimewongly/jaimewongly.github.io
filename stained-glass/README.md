# Stained Glass

A light-and-colour puzzle for the Cozy Arcade. Sunlight shines into a garden-conservatory window. Tap the mirrors to
turn them, send the light through coloured panes, and light every lantern with light of its own colour.

- **Mirrors** turn the light a quarter turn. A tap swaps "/" and "\". They are the only pieces that move.
- **Prisms** split clear sunlight: red turns left, yellow goes straight on, blue turns right. Coloured light passes through.
- **Panes** add their colour: red + blue = purple, red + yellow = orange, yellow + blue = green (all three = brown).
- **Lanterns** stop the light and light only in their own colour. Each colour also has a shape (heart, star, drop,
  moon, flower, leaf) for colour-blind players.

Endless only (the house rule for generated puzzles): three sizes (5×6, 6×7, 7×8) and three difficulties, no levels and
no daily. Every puzzle is built backward from its answer and checked by a solver: exactly one mirror setting lights
every lantern. Every finished window keeps its own design (colours, glass shapes, frame paint, transom motif) in the
**Window gallery**.

**The look (jewel glass, 2026-12-28):** bold, saturated ruby, amber, sapphire, amethyst, tangerine and emerald glass,
all flat fills with no gradients or glow. While you play the unlit glass is deep slate with dark lead, so the beams
and panes pop. A finished window turns jewel-bright, with heavy dark lead wherever two colours meet. Windows saved
before the rework are upgraded to the matching jewel colours when the game loads (`Glass.upgrade`).

**The window and the board (2026-12-28, after Jaime played Hard on her phone):** the window sits in a gilded
casement (gold frame, pearl beads, a shell crest with a ruby, a gold sill on brass corbels) on a mahogany wall with brass
studs. Small phones and phones held sideways get a slim frame (no crest, beads or corbels) so the glass is as big as
before. The board is kept calm so the lanterns read first: thin flat beams with no ray dashes, small clean prisms, plain
glass-slab mirrors, panes as smaller inset tinted tiles, and big lanterns with a solid jewel disc in a softly pulsing
ring. The colour-blind shapes are off by default; How to play has a small **Colour-blind marks** switch, which sets the arcade-wide `cozy.colour-marks` setting ("on" shows them in every game that has marks).

**Master (2026-12-28, Jaime's idea):** a fourth difficulty where the player places the pieces. The window starts with
only the suns, the fixed prisms and the lanterns; a tray under the window holds the pieces (3 to 5 mirrors and 1 or 2
panes with fixed colours, no colour toggling). Tap a tray piece then an empty cell (or drag it), tap a placed mirror to
turn it, tap a placed pane to send it back, drag a piece to move it or back to the tray. Undo covers every move; Hint
takes back a misplaced piece first, then turns a wrong mirror, then puts the next piece (nearest the sun) in place.
Sizes: 5×6 (1 sun, 3 mirrors + 1 pane, 3 lanterns), 6×7 (1 sun, 4 mirrors + 1-2 panes, 3 lanterns), 7×8 (2 suns,
4-5 mirrors + 1-2 panes, 4-5 lanterns). Uniqueness: `Glass.masterCount` follows the light in a fixed order and, the first
time it reaches an undecided cell, branches on "empty" or each piece left in the tray; any set of pieces that lights every
lantern with every piece touched by the light is a solution. A window is kept only with exactly one, using every piece,
and with the empty board lighting nothing. The search tree's size (`p.nodes`) is the difficulty band. On a phone the 7×8
takes a few seconds to cut, so the next Master window for that size is made ahead in a second worker and kept in the save
(`next`). On 320×568 the tray stands beside the window; held sideways it sits under the window.

**Puzzle rules the generator keeps:** exactly one answer; every pane matters to it (no decoys); at most 4 / 5 / 6
mirrors on Easy / Medium / Hard (Hard: 4 lanterns, two suns, since a prism only splits clear light); no lantern lit at
the start, and at least 2 / 3 / 4 mirrors to turn. `tools/check.html` proves all of it.

## Files

- `js/glass.js` the engine: light simulation, the solver, the generator and the finished-window design (no drawing)
- `js/art.js` every drawing, as SVG strings (the sun is Noon & Moon's)
- `js/app.js` the board, taps, timer, saves (`stained-glass-v1`), hints, the win show and the gallery
- `js/sound.js`, `js/winsound.js` sounds on Little Constellations' volume chain; the win's chimes follow the show
- `js/worker.js` makes puzzles off the main thread
- the arcade cover is made by `arcade/tools/covers/covers.html?c=stained-glass` like every game's (board `arcade/tools/covers/boards/stained-glass.png`); `&buddy=<cast id>` swaps the friend.
  Pudding (`snowball`) wears the usual round glasses and a glass-maker's apron on it
- `tools/check.html` proves puzzles by brute force (one answer, no decoy panes, a cold start): `tools/check.html?n=200`.
  Master windows are proved by a second, separate solver (ordinary simulator, a different branching order): `&nm=12`,
  and `&cap=60000000` for the biggest 7×8 trees

## Test hooks

`?demo=mid`, `?demo=win`, `?demo=solved`, `?demo=gallery` (add `&size=large&diff=hard&seed=5`, or `&diff=master`, and `&shapes=1` for the colour-blind shapes) open test pages that
never save. In the console: `__glass.solveIt()` plays the win, `__glass.solveIt(true)` jumps to the finished window.
