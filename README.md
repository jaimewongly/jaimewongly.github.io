# Ducks Ahoy!

A cozy hide-and-seek board game for two: hide your toy boats and rubber duckies in your harbour, then take turns with a friend looking for theirs.

Play it here: https://jaimewongly.github.io/bath-time/

- Invite any friend from the Dress-Up Closet to play. Each game they quietly play one of a few styles (dreamy, splashy or sneaky), and what they say hints at which. Nobody ever looks in the same square twice.
- Hide four boats (one 4 long, two 3 long, one 2 long) and two rubber duckies. Drag a toy to move it, tap it to turn it, or shuffle them all. Toys never touch, not even at a corner.
- Take turns tapping a square of the other harbour. A ripple means just water. A float means you found something, but never what: you only see whole boats at the end, when every toy rises up out of the water.
- Soft dots show squares that can't hold a toy (you can turn them off).
- Find all 14 toy squares first to win. Hint suggests a good square; there's no undo.
- Plays offline, on phones and on computers. Your game is saved as you go.

The friends are drawn by the Dress-Up Closet (`../dress-up/js/visit.js`), in the outfit you've dressed them in there, with empty paws unless you chose something for them to hold. `js/friends.js` (baked by `tools/bake-friends.html`) stands in for Capy, Pip and Pickle until the closet loads. `tools/art-sheet.html` and `tools/wins.html` show every picture and win show, `tools/win-sounds.html` plays the three win tunes side by side, and `tools/clip-check.html` checks that no friend is ever cut off, in any closet outfit.

Part of Jaime's Cozy Arcade, in the Harbour: https://jaimewongly.github.io/arcade/
