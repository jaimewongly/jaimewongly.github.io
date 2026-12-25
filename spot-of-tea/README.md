# Spot of Tea

A cozy spot-the-difference game for the Cozy Arcade. Somebody has muddled Rosie's tea shop: the top picture is the shop how it was, the bottom one is the shop now. Tap anything that changed, in either picture, and it pops back into place.

- **Endless shops, and one a day:** every shop is put together from parts by a seeded generator, so they never run out. Easy has 5 things to tidy, Medium 7, Hard 10. Today's shop is a Medium that is the same for everyone on that date.
- **Fair by rule:** nothing changes behind Rosie, the visiting friend or another item; changes sit at least a thumb apart; only one thing changes in a matching row (the tins, the hanging cups); colour changes use pairs that stay different for colour-blind players.
- **No pressure:** no timer on screen, no lives and no hint counts. A wrong tap is a tiny shake and a soft "tok". Hint has Rosie lean and puff a little steam over one changed thing, as often as you like.
- **Friends:** Rosie hosts in her Strawberry patch pattern. Lenteja lives here: she is at the table on the menu, in your first shop and in every Daily, in her tea-shop best (a strawberry hat and a flower neckerchief). After that the whole cast drops in from the Dress-Up Closet in their saved outfits, with empty paws so nothing they carry hides the shop.
- **Two ceilings:** some shops have a rail of hanging teacups, some a tea-leaf garland with white blossoms.
- **A long, showy win** (about 10 s at every size, tap to skip after a moment): the two pictures merge, a sparkle sweep makes everything hop, Rosie does her ta-da, pours a long arc of tea into the friend's cup, twelve cups slide the whole way along the counter and fill, and the kettle whistles while sugar cubes and tea leaves fall. Then: Next puzzle, Admire it, or Back to the arcade.
- Progress saves on the device (one key, `spotoftea.v1`) and it plays offline. Coming back after a win always offers a fresh shop.

## Files
- `js/scene.js`: the shop's parts, the seeded puzzle maker with its fairness rules, and the drawing of a picture.
- `js/rosie.js`: Rosie the teapot in her Strawberry patch pattern, and the teacup used for the progress pips.
- `js/game.js`: the menu, a puzzle (taps, rings, the hint), the save, fitting the two pictures to the screen.
- `js/win.js`: the win show. `js/sound.js`: soft sounds made in code, with haptics for the iPhone app.
- `js/friends.js`: baked drawings of a few friends for when the closet can't load.
- `tools/check.html`: makes hundreds of shops and checks every fairness rule (open it through a local web server; add `?boxes` to see the tap boxes).

Sister game: Tea Order shares the shop's look. Each game keeps its own copy of the art.
