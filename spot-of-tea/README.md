# Spot of Tea

A cozy spot-the-difference game for the Cozy Arcade. It is closing time and Rosie's tea shop is in a muddle: the top picture is the shop how it was, the bottom one is the shop now. Tap anything that changed, in either picture, and it pops back into place.

- **Endless shops, and one a day:** every shop is put together from parts by a seeded generator, so they never run out. Easy has 5 things to tidy, Medium 7, Hard 10. Today's shop is a Medium that is the same for everyone on that date.
- **Fair by rule:** nothing changes behind Rosie, the dragon kettle or another item; changes sit at least a thumb apart; only one thing changes in a matching row (the tins, the hanging cups); colour changes use pairs that stay different for colour-blind players.
- **No pressure:** no timer on screen, no lives and no hint counts. A wrong tap is a tiny shake, a soft "tok" and Rosie tipping her head. Hint has Rosie lean and puff a little steam over one changed thing, as often as you like.
- **The shop:** the "tea merchant" look: walnut, antique gold, soft burgundy, navy and bottle green. Rosie hosts in her Strawberry patch pattern. The treasures are a grandfather clock (five designs, one per shop), Jaime's brass dragon kettle (it never changes), a two-tier stand of Sweet Sleuth truffles, a Persian-style rug and a brass frame with a friend's photo.
- **Friends:** nobody visits after hours, so the shop pictures have no friend in them. The photo frame shows one of the cast, and a difference may be whose photo it is (only ever a friend of a clearly different colour). Lenteja lives here: she sits at the table on the menu in her tea-shop best (a strawberry hat and a flower neckerchief). Tap her, Rosie, the kettle or the clock there for a little hello.
- **Two ceilings:** some shops have a rail of hanging teacups, some a tea-leaf garland with white blossoms.
- **A long, showy win** (about 10 s at every size, tap to skip after a moment): the two pictures merge, a sparkle sweep makes everything hop, Rosie does her ta-da and pours a long arc of tea into a cup for you, the grandfather clock chimes, twelve cups slide along the counter and fill, and the kettle whistles while the truffles hop and sugar cubes and tea leaves fall. Then, under the tidy shop: Next puzzle, Admire it, or Back to the arcade.
- Progress saves on the device (one key, `spotoftea.v1`) and it plays offline. Coming back after a win always offers a fresh shop.

## Files
- `js/scene.js`: the shop's parts, the seeded puzzle maker with its fairness rules, and the drawing of a picture.
- `js/rosie.js`: Rosie the teapot in her Strawberry patch pattern, and the teacup used for the progress pips.
- `js/game.js`: the menu, a puzzle (taps, rings, the hint), the save, fitting the two pictures to the screen.
- `js/win.js`: the win show. `js/sound.js`: soft sounds made in code, with haptics for the iPhone app.
- `js/truffles.js`: the truffle drawings, a straight copy of Sweet Sleuth's (copy again if those change).
- `js/friends.js`: the cast's portraits for the photo frame and Lenteja for the menu, baked from the Dress-Up Closet by `tools/bake-friends.html` (bake again if the closet's drawings change).
- `tools/check.html`: makes hundreds of shops and checks every fairness rule (open it through a local web server; add `?boxes` to see the tap boxes, `?kit` to see the clocks).

Sister game: The Usual, Please shares the shop's look. Each game keeps its own copy of the art.
