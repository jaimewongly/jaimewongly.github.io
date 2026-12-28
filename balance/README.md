# Wobble Rock

A cozy physics game from Jaime's Cozy Arcade. Drag stones, rocking half-moon stones and whole coconuts onto tall stone heads standing in the sea, and stack them so nothing falls in. (It was called Balance; the repo and address keep that name.)

Play it at https://jaimewongly.github.io/balance/

- Hand-made levels in two chapters, each with something new: rocking half circles, coconuts that need a cradle, a star that stands on two arms, an arch over a gap, Z pieces that fit together under a low rock, a totem on a rocking base, a T that drops into a slot; then a second chapter of very tall, wobbly towers full of coconuts, up to a grand finale. A third chapter, Tricky stones, brings awkward new stones: a lumpy boulder, flat-faced pebbles, a bean with a dip, a long L, a T with its stem off to one side, the longest slab, a slab thick at one end, wedges and a lopsided crescent, ending in a one-at-a-time rubble tower. A splash ends the round with a Try again card. Tap a block to turn it. Progress saves on the device and it plays offline
- Drag to place; turn in 45 degree steps with the arrow buttons, a two-finger twist, the mouse wheel or Q and E
- Twists mixed into the levels, each where it fits, with a small card the first time one turns up: dotted props that hold things up and then vanish, blocks that unlock one at a time and stay where they are put, a seesaw on a skinny stone with dark basalt three times as heavy, and a lilac block that flips gravity. 33 levels in all
- `tools/check.js` proves every level can be won: it plays a recorded solution for each with the real physics, and can jiggle every placement to see how forgiving a level is. Its naive check drops every block unturned in tray order to make sure that does not win, and `tryLevel` tries out a draft level and times how long the tower rocks
- Levels are plain data in `js/levels.js`, so a world or chapter can add its own twist

Physics by [Matter.js](https://brm.io/matter-js/) 0.20.0 (MIT, kept in `js/vendor/`). Art: every picture is drawn in `js/art.js`, with colours at the top of `css/style.css`.
