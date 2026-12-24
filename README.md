# Little Pinball prototype

A physics prototype for a cozy pinball game (planned for a later release of the Cozy Arcade). Placeholder art only.

- Two flippers: tap the left or right half of the screen (or the left and right arrow keys). Hold to keep one up.
- A plunger: drag down anywhere and let go (or hold the down arrow or space). A longer pull is a harder shot.
- Three pop bumpers, two kickers, three stars to roll over.
- Three balls a game, classic rules: a ball that slips between the flippers is done.
- The end is kind: "New high score!" with a party when you beat your best, "So close!" otherwise.

Plain HTML, CSS and JS; no build step. Serve the folder with any static web server and open `index.html`.

## Files

- `js/physics.js`: the table and the ball physics. All the feel numbers are in `PH` at the top.
- `js/game.js`: the loop, controls, rules (`RULES` at the top) and placeholder drawing.
- `js/sound.js`: synthesised sounds and the haptics `buzz` helper (the Teeny Golf sound engine, copied).
- `js/house-kit.js`, `js/house-icons.js`, `css/house-frame.css`: the shared house header, copied.
- `flip.gif`: a short phone capture (real touch events: a plunger pull, then flips).

`window.__pb` holds test hooks (state, manual stepping, placing the ball).

Local only for now: no remote, nothing published.
