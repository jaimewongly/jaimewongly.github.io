# Cookie Box

A calm, untimed logic puzzle. A friend from the Cozy Arcade cast comes to the counter with an order card. You arrange the cookies in the box so that every clue on the card is true.

Play it here: https://jaimewongly.github.io/cookie-box/

- **Orders:** endless, a new friend with a new order every time (no daily: house rule, 2026-12-27, games that make their own puzzles are endless only). Easy (a row of 3 or 4), Medium (a 2 × 3 box) and Hard (a 3 × 3 tin). Every puzzle is made by `js/engine.js` and checked by trying every arrangement, so each box has exactly one answer.
- **Make your own:** no rules at all. Pack any box you like and give it to a friend: invite anyone from the friend sheet (tap the friend or "Invite a friend"), or use the arrows. Each friend has one favourite cookie; include it and they get extra happy. Then they eat the whole box, bite by bite, and keep the crumbs on their face.

Drag cookies from the shelf into the box, or tap a cookie and then tap a spot. Undo, Restart and Hint are always there, and progress saves on the device. It plays offline too.

## Files
- `js/engine.js`: the cookies, the clues, the solver and the puzzle maker (no drawing).
- `js/cookies.js`: the cookie art from Cookie Rush, outline set to the house brown.
- `js/art.js`: the box, lid, ribbon, doily and clue pictures (placeholder art, kept here so a theme can drop in).
- `js/friends.js`: the friends who bring the orders, and their names.
- `js/game.js`: the game itself. `js/sound.js`: soft sounds made in code.
- `js/maker.js`: a background worker that makes the next puzzles ahead of time, so a 3 by 3 tin is ready at once.
- `tools/test-engine.html`: open it in a browser to check that hundreds of puzzles each have one answer. Every cookie starts on the shelf; extra clues keep the answer single.
