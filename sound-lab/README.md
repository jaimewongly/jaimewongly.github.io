# Sound Lab 🎧

A private soundboard for auditioning sound-effect ideas for my games and picking favourites.
Every sound is synthesized live with the Web Audio API, the same way the games make theirs: no audio files and no libraries.

Open `index.html` in a browser (or serve the folder), tap sounds, heart the ones you like, then press **Copy my picks**.
Hearts are saved in the browser (localStorage).

## Files

- `js/synth.js`: the small sound toolkit (tones, noise, bell-like partials, a soft room echo, pitch per tile level), plus the iPhone audio wake-up
- `js/lab.js`: the page (game chips in groups, one game at a time, hearts, "done" ticks, copy picks)
- `js/games/<game>.js`: one file per game with every sound event it plays. "Now" copies today's sound, then 2-3 alternatives. An event marked `decided: true` shows only its chosen sound.
- `js/games/house.js`: House sounds, shared by every game (tap, undo, mistake, hint, clear, section done, win, start). `SL_HOUSE` lists which game events each one stands for; those are folded away in their own game.
- `js/levels.js`: a loudness gain per sound, made by `tools/level-match` (open `tools/level-match/run.html` from a local server and save what it shows)

All 22 web games with sound are here, plus Teacup Cryptics (new; its sounds are still being picked). Music Shrine (plays songs) and Bearvania (Unity) are not.

## Adding a game

1. Copy a file in `js/games/`, change the id, name, group (`spotlight`, `new`, `puzzle` or `big`), colours and events. A brand-new game can go in `spotlight` with `spotlight: true`: its chip sits at the top and it opens first, once.
2. Add one `<script>` line for it in `index.html` (keep the `?v=` and bump it), then run the level match again.
