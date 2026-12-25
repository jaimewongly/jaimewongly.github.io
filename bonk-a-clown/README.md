# Bonk-a-Clown

A cozy fairground knockdown booth for the Cozy Arcade. Three sliding shelves of animal clowns, a tray of balls and a clock: pull back, swing forward and throw, and bonk as many clowns as you can before the time runs out.

## Run it
Serve the folder that holds this one (so `../dress-up/js/visit.js` can load the whole cast) with any static server and open this folder.
Without the closet next door it still plays, with three stand-in friends.

## What works
- The same one-touch swing as Roly Poly Lanes: press anywhere on the booth, pull back, then swing forward and let go. The ball flies the way you swing, and a longer (or faster) swing reaches a higher shelf. A dotted arc and a landing ring show where it will land. A plain flick up throws too. Mouse works too.
- Three shelves that slide side to side at their own pace: near clowns are worth 10, the middle 20, the far shelf 30. Every few seconds a clown lights up (a bulb arch that swaps slowly, no flashing) and is worth triple. A whole shelf down at once earns 50 and pops straight back up.
- 50 seconds on the clock, which starts with your first throw. The tray serves balls while the clock runs; after that the balls left in the tray still count.
- Solo, or 30 seconds each with a friend from the closet (three quiet ways of throwing, never named). Tap to hurry the friend.
- A showy "New high score!" show (tap to skip after 1.2 s, a buzz on each beat) and a gentle "So close!" otherwise.
- Keyboard: arrow keys slide the ball; 1, 2 and 3 throw at the near, middle and far shelf.
- Saves every second (Carry on, also after a reload), sound, a quiet fairground tune, haptics (`cozyHaptic`), the house header, settings and How to play, an offline helper.

## Where things live
- `js/booth.js`: the rules: shelves, the throw, hits, the clock, the tray, lit clowns, and the bots used for tuning (`BOOTH.botGame`). Every feel number is in the `K` block at the top.
- `js/draw.js`: places the artist's pieces (packed in `img/art.json`); code-drawn stand-ins show if the pack is missing.
- `js/game.js`: turns, the swing (`SWING` block), the friend (`STYLES`), saves, the shows.
- `js/sound.js`: the arcade's shared sound voice with this game's squeaks and tune.
- `tools/pack_art.py`: rebuilds `img/art.json` and the page's own pictures from the artist's folder and its `manifest.json`.

## The buddy
Snowball, the white pig, stands on the start and end cards (`img/snowball/`): the Dress-Up Closet's own drawing of him with one arm up in a ta-da, and two things that belong to this game only, a butter party hat (coral dots, teal pompom) and a booth ball in his trotter. On the end card his eyes are happy and he holds his paper pinwheel instead (he loves anything that spins). Lenteja, the grey Persian cat, was the buddy at launch; she still visits like every other friend.

## Not done yet
A feel check on a real iPhone, and loudness matching against the other games.
