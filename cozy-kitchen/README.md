# Cozy Kitchen

A cozy cooking game for the browser. Cook one dish at a time with Pepper the red panda and Gordon the frog. Every recipe is a chain of quick skill mini-games, and how well you do each step shows in the finished dish and its star rating.

## How to play
Pick a recipe from the book and a level (Easy, Chef or Master). Each step starts with a one-line tip from Pepper, then you play it:

- **Crack the egg**: hold to lift, let go to knock it on the bowl. Too hard and it splats!
- **Pour to the line**: hold to pour and let go at the dotted line. Syrup keeps flowing after you let go.
- **Mix / roll**: circle on the bowl (or anywhere in the lower area) at a steady pace. Too fast spills the batter or squashes the meatball.
- **Bake / flip**: take it out (or flip it) when it's golden.
- **Frost, sprinkles and the cherry on top**: decorate the signature layer cake.
- **Chop**: tap fast. Quick taps make neat slices; too slow leaves a big chunk.
- **Add in order**: the next ingredient is hidden under blocks. Guess it early!
- **Mind the heat**: keep the needle in the green while the heat drifts.

Each step is graded Perfect, Great, Good or Oops. The dish earns 1–3 stars, plus a gold spoon if every step was Perfect. One star unlocks the next recipe; 2★ on Easy opens Chef, and 3★ on Chef opens Master. You can redo one step per recipe. There's no game over.

Works with touch, mouse and keyboard (Space to tap or hold, arrow keys for the heat, number keys for ingredients). Progress is saved in the browser.

## Made with
Plain HTML, CSS and JavaScript. All art is drawn in code as inline SVG (`js/art.js`), and all music and sound are synthesized live with the Web Audio API (`js/audio.js`). There are no image or audio files in the game itself. The style sheet is at `tools/style-sheet.html`.
