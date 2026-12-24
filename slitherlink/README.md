# Choo-Choo Circuit

A cozy Slitherlink-style loop logic puzzle with a wooden toy train track, for Jaime's Cozy Arcade. Join the dots into one closed loop; each number says how many of its four sides the loop uses. The loop never crosses itself or branches.

Play: https://jaimewongly.github.io/slitherlink/

- Puzzles are generated in the browser (`js/engine.js`) and every one is checked by a logic solver, so each has exactly one answer. Easy and Medium solve with plain deductions; Hard needs one step of look-ahead.
- Modes: 200 numbered puzzles per size and difficulty, a Daily puzzle, and Endless. Sizes 5×5, 7×7 and 10×10.
- Theme art and words live in `js/art.js` (name, words, engine, ornament) and the colour variables at the top of `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
- `tools/bench.html` times the generator and double-checks uniqueness with a brute-force counter.
