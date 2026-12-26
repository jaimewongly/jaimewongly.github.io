# Lofty

A cozy logic puzzle (working name, not final: "Lofty Balloons" is a possible variant; the display name lives in one constant, `NAME` in `js/art.js`).

Fill the sky with hot-air balloons. Each balloon's number is how high it flies. Every row and column has one balloon at each height, and a little arrow between two squares points to the higher balloon. Every puzzle has exactly one answer, found by logic alone.

- Sizes 4×4 to 7×7; Easy, Medium and Hard, rated by the thinking needed (singles and arrows; pairs and triples; a short "what if").
- Endless only (house rule, 2026-12-27: games that make their own puzzles have no levels or daily): pick a size and a difficulty, and a fresh sky is made every time.
- Notes, Undo, Hint (the next balloon logic can place, and why), a gentle Check, and slips shown softly as you go.
- Puzzles are made in a Web Worker (`js/worker.js`, `js/engine.js`): a logic solver removes clues while it can still finish the puzzle, then a plain search double-checks there is exactly one answer.
- Works offline (`sw.js`).

Placeholder art: all pictures are drawn in `js/art.js` and the colours are variables at the top of `css/style.css`, so the chosen theme drops in later.

Play: https://jaimewongly.github.io/balloon-heights/
