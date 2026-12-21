# Many Monsters

A cozy Galaxies-style (Tentai Show) logic puzzle with one-eyed blob monsters, for Jaime's Cozy Arcade. Share out every square between the monsters: each monster has exactly one eye, is one joined-up piece, and looks the same when spun halfway round its eye. Eyes can sit in the middle of a square, on an edge or on a corner.

Play: https://jaimewongly.github.io/galaxies/

- Puzzles are generated in the browser (`js/engine.js`): a logic solver finishes each one and a separate search double-checks there is exactly one answer. Easy and Medium use plain deductions; Hard needs a "what if" step.
- Modes: 200 numbered puzzles per size and difficulty, a Daily puzzle, and Endless. Sizes 5×5, 7×7 and 10×10.
- Controls: tap a monster's eye to choose it, then tap or drag over empty squares to give them to it; tap one of its squares again to clear it. The mirror helper (off by default, in Settings) fills the twin square too.
- Puzzle 1 of 5x5 Easy is a hand-picked teaching puzzle with an on-board tip.
- Finished monsters fill in and smile, with little teeth (a fang, two fangs or a toothy grin); on a win each one gets its own texture: stripes, scales, fur tufts, hearts, zigzag stripes, shaggy fur, zigzags or scallops. Some also get little horns or bat or dragon wings where they fit.
- The wallpaper is sandy dirt with monster footprint trails (bird, clawed, webbed and blobby feet, each trail walking left, right, left, right): `img/footprints.svg`, drawn by `python tools/make_wallpaper.py`.
- Theme art and words live in `js/art.js` (name, colours, textures, monster) and the colour variables at the top of `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
- `tools/engine-test.html` times the generator.
