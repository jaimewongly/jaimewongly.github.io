# Yarn Paws

A cozy yarn path puzzle. Every kitten has lost her ball of yarn: drag a yarn
from each kitten to the ball of the same colour. Yarns can't cross, and every
square on the board needs yarn, so the whole board fills up when it's solved.

Luigi the tuxedo cat is your guide and gives friendly hints.

## How to play

- **Draw:** drag from a kitten (or a ball) to its matching ball.
- **Rewind:** drag back along your yarn.
- **Roll up:** tap a yarn to clear it.
- Dragging through another yarn snips it; back off and it comes back.
- Keyboard: arrows move, Space picks up and puts down a yarn end, Delete rolls a yarn up, Ctrl+Z undoes.

## Play

Endless only (house rule, 2026-12-27: games that make their own puzzles have no levels or daily): pick a size,
5×5 to 10×10, and a difficulty, Easy to Hard, and fresh puzzles are made in your browser, a new one every time.
Undo, restart, hints, a timer, best times per size and difficulty, and saved progress.
The settings can turn off the bare-square marks, add colour-blind marks (shapes on the yarn balls; the arcade-wide `cozy.colour-marks` setting, off by default), and
turn the sound off.

## How the puzzles are made

`js/engine.js` lays a random path that visits every square, cuts it into
yarns, then reshapes them until the board has the right number of colours.
A solver then checks each board:

- it must have exactly **one** answer, and that answer fills every square;
- boards with long boring straight corridors are thrown away;
- the difficulty comes from how many real choices the solver had to make.

It runs in a Web Worker (`js/worker.js`), so the page never freezes.

## Files

- `index.html`, `css/style.css`: the page.
- `js/art.js`: kittens and yarn balls (all drawn in code).
- `js/mascots.js`: Luigi, the host, on the house body.
- `js/board.js`: the board canvas and animations.
- `js/game.js`: modes, saving, drag controls, hints, win.
- `js/how.js`: the animated how-to-play.
- `js/sound.js`: sounds made with Web Audio (no sound files).

No build step: open `index.html` from any web server.
