# Little Pinball

A cozy little pinball table for the Cozy Arcade: one classic table in the Cream colourway.

- Two flippers: tap anywhere on the left or right half of the screen (or the left and right arrow keys). Hold to keep one up.
- A plunger: drag down anywhere and let go (or hold the down arrow or space). A longer pull is a harder shot.
- Three goals: light the three top-lane stars, knock down the three targets, and send the ball up a side lane four times. All three start the big show (a celebration; it does not give an extra ball), then the lights start again.
- Also on the table: three pop bumpers, two slingshots, a spinner in the left lane, a dish in the right lane and two star buttons.
- Three balls a game, classic rules: a ball that slips between the flippers is done. No timers, no free comeback.
- The end is kind: "New high score!" with a party when you beat your best, "So close!" otherwise.
- A quiet tune and sounds, each with its own switch in Settings. In the iPhone app it also gives little buzzes;
  the app's one "Little buzzes" switch controls them (the game itself has no buzz switch, and the website never buzzes).

Plain HTML, CSS and JS; no build step. Serve the folder with any static web server and open `index.html`.

## Files

- `js/physics.js`: the table and the ball physics. All the feel numbers are in `PH` at the top; the layout follows the painted playfield.
- `js/game.js`: the loop, controls, rules (`RULES` at the top), goals, the big show.
- `js/draw.js`: places the pictures, swaps their frames, writes the title, score and pops.
- `js/sound.js`: synthesised sounds, the tune and the haptics `buzz` helper (the Teeny Golf sound engine, copied).
- `js/house-kit.js`, `js/house-icons.js`, `css/house-frame.css`: the shared house header, copied.
- `img/`: the run-time art as SVG, one file per piece. `img/art.json` packs every piece (size, anchor and SVG text) so the game fetches them in one go; rebuild it whenever a picture changes.
- `sw.js`: keeps the game on the device for offline play. Bump `CACHE` there and the `?v=` tags in `index.html` together on every release.

`window.__pb` holds test hooks (state, manual stepping, placing the ball). Add `?nohelp` to the address to skip the first-visit How to play.
