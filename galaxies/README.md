# Many Monsters

A cozy Galaxies-style (Tentai Show) logic puzzle with one-eyed blob monsters, for Jaime's Cozy Arcade. Share out every square between the monsters: each monster has exactly one eye, is one joined-up piece, and looks the same when spun halfway round its eye. Eyes can sit in the middle of a square, on an edge or on a corner.

Play: https://jaimewongly.github.io/galaxies/

- Puzzles are generated in the browser (`js/engine.js`): a logic solver finishes each one and a separate search double-checks there is exactly one answer. Easy and Medium use plain deductions; Hard needs a "what if" step.
- Endless only (2026-12-27, like Little Constellations): a fresh puzzle every time at the chosen size (5×5, 7×7, 10×10) and difficulty; the top holds just those two pickers.
- Controls: tap a monster's eye to choose it, then tap or drag over empty squares to give them to it; tap one of its squares again to clear it. The mirror helper (off by default, in Settings) fills the twin square too.
- A new player's very first puzzle (5x5 Easy) is a hand-picked teaching puzzle with an on-board tip.
- A monster fills in and smiles only when its shape is exactly its answer (2026-12-26): once you have grown it, or from the start for a ready-made little one whose eye already covers its whole answer. A closed-in, balanced monster that is the wrong shape gets a wide wobbly mouth, worried brows and a sweat drop instead; the first time ever, it wiggles and the tip says what it means. Long tips shrink a little to fit the speech bubble. When the board fills up but isn't the answer, a gentle "So close!" note lights the monsters without a smile. "Show missing twins" (Settings, on by default) draws a dashed ghost where a square's twin belongs when another monster or the board edge is in the way (it replaced the old pink dots).
- Smiling monsters have little teeth (a fang, two fangs or a toothy grin); on a win each one gets its own texture: stripes, scales, fur tufts, hearts, zigzag stripes, shaggy fur, zigzags or scallops. Some also get little horns or bat or dragon wings where they fit.
- The scene is the monsters' bedroom (2026-12-25 glow-up): an ivory wall with a window and the moon, floorboards, and the board as the quilt on a bed. Growing monsters are blobs (rounded corners, a domed head before they are grown, a wobbly hem over empty squares); the shapes follow only the squares painted so far. Under the bed lives a big monster: its eye follows your finger, it ducks when tapped, and on phones the tip is its speech bubble. The bed only shows where it costs the board at most 9% of its size. Art in `js/art.js` (`room`), layout in `fitBoard` / `placeScene` in `js/game.js`.
- Theme art and words live in `js/art.js` (name, colours, textures, monster) and the colour variables at the top of `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
- `tools/engine-test.html` times the generator.
