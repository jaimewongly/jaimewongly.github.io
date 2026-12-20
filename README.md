# Sound Lab 🎧

A private soundboard for auditioning sound-effect ideas for my games and picking favourites.
Every sound is synthesized live with the Web Audio API, the same way the games make theirs: no audio files and no libraries.

Open `index.html` in a browser (or serve the folder), tap sounds, heart the ones you like, then press **Copy my picks**.
Hearts are saved in the browser (localStorage).

## Files

- `js/synth.js`: the small sound toolkit (tones, noise, bell-like partials, a soft room echo, pitch per tile level)
- `js/lab.js`: the page (cards, hearts, climb toggle, volume, copy picks)
- `js/games/<game>.js`: one file per game, each with its events and candidate sounds; "Now" copies the sound the game makes today. Sets so far: Sticker Stars, Let's Go Fishing, Flying Pig Racers, Cozy Kitchen, Four's Company, Snack Snake, and Double Bubble (its fish merge, cupcake merge and new-friend pickers were removed once Jaime chose Water Droplet, Wind Chime and Kalimba Hello)

## Adding a game

1. Copy `js/games/double-bubble.js` to `js/games/<game>.js` and change the id, name, colours and events.
2. Add one `<script src="js/games/<game>.js"></script>` line at the bottom of `index.html`.

A row of game chips appears at the top once there are two or more games.
