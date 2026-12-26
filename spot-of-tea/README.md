# Spot of Tea

A cozy spot-the-difference game for the Cozy Arcade. It is closing time and Rosie's tea shop is in a muddle: the top picture is the shop how it was, the bottom one is the shop now. Tap anything that changed, in either picture, and it pops back into place.

- **Endless shops:** every shop is put together from parts by a seeded generator, so they never run out. Pick a place and a difficulty: Easy has 5 things to tidy, Medium 8, Hard 12. No daily (house rule, 2026-12-27: games that make their own puzzles are endless only).
- **Fair by rule:** nothing changes behind Rosie, the dragon kettle or another item; changes sit at least a thumb apart; only one thing changes in a matching row (the tins, the hanging cups); colour changes use pairs that stay different for colour-blind players.
- **Sneaky on Hard:** there are bold changes (something missing, a new colour) and subtle ones all over the shop: a print on the tea towel or the oven mitt, one lemon or one flower fewer, a lid or a handle gone, a picture hanging crooked, a label of a different shape, a small thing a little bigger or smaller, or a shade lighter or darker (lightness only, so it reads the same for colour-blind players). Easy mostly deals the bold ones; Hard deals almost only the subtle ones, on small things rather than big furniture, and each place has a few more small things in its Hard picture so there is more to scan. No corner gets more than three changes (four on Hard). Every change is measured to show clearly on a 320-wide phone.
- **No pressure:** no timer on screen, no lives and no hint counts. A wrong tap is a tiny shake, a soft "tok" and Rosie tipping her head. Hint has the host lean and a little puff appear over one changed thing, as often as you like.
- **The shop:** the "tea merchant" look: walnut, antique gold, soft burgundy, navy and bottle green. Rosie hosts in her Strawberry patch pattern. The treasures are a grandfather clock (five designs, one per shop), Jaime's brass dragon kettle (it never changes), a two-tier stand of Sweet Sleuth truffles, a faded heirloom Persian-style rug and a brass frame with a friend's photo.
- **Friends:** nobody visits after hours, so the shop pictures have no friend in them. The photo frame shows one of the cast, and a difference may be whose photo it is (only ever a friend of a clearly different colour). Lenteja lives here: she sits at the table on the menu in her tea-shop best (a strawberry hat and a flower neckerchief). Tap her, Rosie, the kettle or the clock there for a little hello.
- **A long, showy win** (about 8 s at every size, tap to skip after a moment): the two pictures merge, a sparkle sweep makes everything hop, Rosie does her ta-da, the grandfather clock chimes, twelve cups slide along the counter and fill, and the kettle whistles while the truffles hop and two waves of sugar cubes and tea leaves fall. Then, under the tidy shop: Next puzzle, Admire it, or Menu.
- Progress saves on the device (one key, `spotoftea.v1`) and it plays offline. Coming back after a win always offers a fresh shop.

## Files
- `js/scene.js`: the shop's parts, the seeded puzzle maker with its fairness rules, and the drawing of a picture.
- `js/rosie.js`: Rosie the teapot in her Strawberry patch pattern, and the teacup used for the progress pips.
- `js/hosts.js`: who looks after each place. Rosie keeps the tea shop; Lion hosts the castle hall, Pudding the star dome, Snowball the windmill garden, Leelee the book nook, Capy the aquarium, Baba the kart track after hours (Toot Toot Rally), Skunky the cookie shop (Cookie Box) and Mabel the chocolate shop (Sweet Sleuth, minding it for Pudding), each in their plain closet look at Rosie's size, with their own lines (set in each `js/place-*.js`).
- `js/game.js`: the menu, a puzzle (taps, rings, the hint), the save, fitting the two pictures to the screen.
- `js/win.js`: the win show. `js/sound.js`: soft sounds made in code, with haptics for the iPhone app.
- `js/truffles.js`: the truffle drawings, a straight copy of Sweet Sleuth's (copy again if those change).
- `js/karts.js` and `js/cookies.js`: Toot Toot Rally's karts and Cookie Box's cookies, for the kart track and the cookie shop, baked from those games' own drawing code by `tools/bake-borrowed.html` (bake again if those change).
- `js/friends.js`: the cast's portraits for the photo frame and Lenteja for the menu, baked from the Dress-Up Closet by `tools/bake-friends.html` (bake again if the closet's drawings change).
- `tools/check.html`: makes hundreds of shops in every scene and checks every fairness rule, and draws each distinct change at 320-wide size to count the pixels that differ (open it through a local web server; `?n=900` for a full run, `?scene=shop` for one scene, `?boxes` to see the tap boxes, `?kit` to see the clocks).
- More scenes: a scene is an entry in `TEA_SCENE.SCENES` in `js/scene.js` (a layout of parts, its fixed things, its region words and its drawing); the parts, the puzzle maker and the fairness check are shared.

Sister game: The Usual, Please shares the shop's look. Each game keeps its own copy of the art.
