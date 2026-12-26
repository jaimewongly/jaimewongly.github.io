# Choo-Choo Circuit

A cozy Slitherlink-style loop logic puzzle with a wooden toy train track, for Jaime's Cozy Arcade. Join the dots into one closed loop; each number says how many of its four sides the loop uses. The loop never crosses itself or branches.

Play: https://jaimewongly.github.io/slitherlink/

- Puzzles are generated in the browser (`js/engine.js`) and every one is checked by a logic solver, so each has exactly one answer. Easy and Medium solve with plain deductions; Hard needs one step of look-ahead.
- Endless only (2026-12-27, like Little Constellations): a fresh puzzle every time at the chosen size (4×4, 5×5, 7×7, 10×10) and difficulty; the top holds just those two pickers.
- Theme art and words live in `js/art.js` (name, words, engine, ornament) and the colour variables at the top of `css/style.css`. The display name is `THEME.name`; if it changes, also update `<title>` and the og tags in `index.html`.
- `tools/bench.html` times the generator and double-checks uniqueness with a brute-force counter.
