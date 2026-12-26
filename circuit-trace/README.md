# Circuit Trace

A cozy circuit path puzzle. A little green circuit board has pairs of matching gold pads:
draw a copper trace from each pad to its partner. Traces can't cross, and every square on
the board needs a trace. Fill the board and the power comes on: a glow runs along every
trace, and the little LEDs light up and grin.

Pads are plain gold with a drill hole, and each has a tiny printed net letter beside it (A, B, C…),
like a real board: matching letters make a pair, so colour is never needed. Colour only shows on a
trace once you draw it. Along the top of the board, a row of chibi parts is soldered in: a power
switch, a battery, a sleepy resistor, a chip with tiny legs, a capacitor and two LEDs, joined in one
little series loop that lights up when you win. Each part has its silkscreen label (B1, R1, U1, C2, D1, D2).
Chip, the little chip, gives friendly hints.

## How to play

- **Draw:** drag from a pad to its matching pad.
- **Rewind:** drag back along your trace.
- **Clear:** tap a trace to clear it.
- Dragging through another trace cuts it; back off and it comes back.
- Keyboard: arrows move, Space picks up and puts down a trace end, Delete clears a trace, Ctrl+Z undoes.

## Play

Endless only (house rule, 2026-12-27: games that make their own puzzles have no levels or daily): pick a size,
5×5 to 10×10, and a difficulty, Easy to Hard, and fresh puzzles are made in your browser, a new one every time.
Undo, restart, hints, a timer, best times per size and difficulty, and saved progress.

## How the puzzles are made

The puzzle engine, solver and drag controls come from
[Yarn Paws](https://github.com/jaimewongly/yarn-paws) (copied, not shared). `js/engine.js` lays
random paths that cover the board, then a solver keeps only boards with exactly **one** answer
that fills every square, with no long dull corridors, rated by how many real choices it needs.
It runs in a Web Worker (`js/worker.js`), so the page never freezes.

## Files

- `index.html`, `css/style.css`: the page.
- `js/art.js`: pads, traces and the component friends (all drawn in code; every colour lives here).
- `js/board.js`: the board canvas and animations (pad pops, sparks and the power-on glow).
- `js/game.js`: the size and difficulty pickers, saving, drag controls, hints, win.
- `js/how.js`: the animated how-to-play.
- `js/sound.js`: sounds made with Web Audio (no sound files).

No build step: open `index.html` from any web server.
