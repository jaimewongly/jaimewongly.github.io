# Parcel Post

**Play it here: https://jaimewongly.github.io/parcel-post/**

A cozy **Shikaku** logic puzzle. Wrap the sheet into parcels: every parcel holds exactly one stamp, and the stamp's number is the parcel's size in squares. Wrap every square to finish.

Mabel, the post-office mouse, keeps you company. Tap her for a hint.

## How to play
- **Drag** across the sheet to wrap a rectangle into a parcel. A tag shows its size, for example "2 × 3 = 6". The tag turns green when the parcel holds exactly one stamp of that size.
- **Tap** a parcel to unwrap it. Tap a **1** stamp to wrap it on its own. Drawing over old parcels unwraps them.
- Keyboard:
  - arrows move
  - Enter starts a box and Enter again wraps it
  - Delete unwraps a parcel
  - Ctrl+Z undoes

## What's inside
- **✉ Sheets:** 50 numbered sheets for each size (5×5, 7×7, 9×9, 12×12) and difficulty (Easy, Medium, Hard).
- **∞ Endless:** a fresh sheet every time.
- **☀ Daily:** one new 9×9 sheet each day (Hard at the weekend).
- **Fair puzzles:** every sheet is made in the browser (in a Web Worker) and checked by a logic solver. Each has exactly one answer, reachable without guessing. The difficulty comes from the hardest step the solver needed:
  - **Easy:** a stamp with only one fit
  - **Medium:** a square only one stamp can reach, or squares every option of a stamp shares
  - **Hard:** ruling out an option because it leads to a dead end
- **Help along the way:**
  - gentle mistake highlights (you can turn them off in Settings)
  - a "?" on any stamp with no room left
  - hints from Mabel
  - an animated how-to
- **Progress:** undo, restart, a timer, best times and saved progress.
- **Sound** made with Web Audio, with a mute button.

## Files
- `index.html` and `css/style.css`: the page
- `js/art.js`: all the art, drawn in code as SVG in the flat retro chibi house style
- `js/gen.js`: the puzzle maker and the logic solver; `js/worker.js` runs it off the main thread
- `js/sound.js`: the sounds
- `js/game.js`: the game itself

Plain HTML, CSS and JavaScript, with no build step. Open `index.html` through any local web server.
