# Monster Mix-Up (working name)

A cozy Galaxies-style (Tentai Show) logic puzzle with one-eyed blob monsters, for Jaime's Cozy Arcade. Share out every square between the monsters: each monster has exactly one eye, is one joined-up piece, and looks the same when spun halfway round its eye. Eyes can sit in the middle of a square, on an edge or on a corner.

Play: https://jaimewongly.github.io/galaxies/

- Puzzles are generated in the browser (`js/engine.js`): a logic solver finishes each one and a separate search double-checks there is exactly one answer. Easy and Medium use plain deductions; Hard needs a "what if" step.
- Modes: 200 numbered puzzles per size and difficulty, a Daily puzzle, and Endless. Sizes 5×5, 7×7 and 10×10.
- Controls: press on a monster and drag to paint squares; tap a square to clear it. The mirror helper (on by default) fills the twin square too.
- Finished monsters fill in and smile; on a win each one gets its own fur, stripes, spots, zigzags or hearts.
- Theme art and words live in `js/art.js` (name, colours, textures, monster) and the colour variables at the top of `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
- `tools/engine-test.html` times the generator.
