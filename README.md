# Snug Lunch

A cozy, untimed packing puzzle for the Cozy Arcade. A friend from the cast asks for a lunch, and you fit every food into the box: drag foods in from the tray, tap to turn them, and fill every square with nothing left over. Foods can't cross the little walls between compartments.

- **Five kinds of lunch:** Bento, Comfort food, Fair food, Breakfast and Picnic, 20 boxes each, from three foods in a little box up to eleven in a big one. Every food the artist drew turns up somewhere in its pack.
- **Endless:** a fresh box every time, in any of the five kinds, small, medium or big.
- **Who you pack for:** pick a friend from the whole cast, or "Surprise me". They wear their closet outfit, and when the box is full they say thank you in one of two long win shows (tap to skip). Each friend you've packed for gets a polaroid on the string at the top.
- Hint, Undo and Unpack are always there. No timers, no streaks and no wrong answers. Progress saves on the device and it plays offline.

On a phone the food you're holding sits above your finger (there's a setting to turn that off). A second finger, the R key or the mouse wheel turns a held food. Keyboard: Tab to a food, Enter to pick it up, arrows to move, R to turn, Enter to put it down.

## Files
- `js/puzzle.js`: the food shapes, the boxes, the level maker (tiles a box, then shuffles the pieces) and the solver. No drawing.
- `js/levels.js`: the 100 fixed boxes, baked from `puzzle.js` so they open at once. They are checked again on load.
- `js/art.js`: reads the food drawings from `art/foods.json` and draws the box frames (from `art/boxes`, or in the same style for other sizes and shapes).
- `js/game.js`: the game. `js/wins.js`: the two win shows. `js/sound.js`: soft sounds made in code.
- `js/friends.js`: drawings of a few friends for when the cast file can't load. The cast comes from the Dress-up Closet's `visit.js`.
- `art/`: the food art and box frames, one folder per kind of lunch.
- `tools/check.html`: open it in a browser to check that every fixed box, and 60 Endless boxes, can be packed.
