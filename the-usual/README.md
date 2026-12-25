# The Usual, Please

A cozy tea counter for Jaime's Cozy Arcade. A friend's bubble shows a picture of the tin they'd like; you find its
twin on a shelf of look-alikes, the tin scoops itself, you tap the kettle to pour, the tea steeps while a ring goes
round, and the cup goes over. No timer, no lives, no score. Rosie keeps the counter in her Strawberry patch pattern.

- **A day** is eight cups, then a long closing-time show (about 14 seconds, tap to skip after 1.2 s) and a card.
  Each friend sips, waves and goes home, so the show has no customers in it: the grandfather clock strikes, the lamps
  ripple on, the brass dragon kettle blows steam rings, Rosie pours her own cup and twirls, the tins run a lid-pop
  domino, the day's cups stack into a pyramid with a gold star on top, the ROSIE'S sign gleams, Rosie sneaks a
  chocolate, and tea-leaf confetti drifts down over it all.
  Days get gently trickier up to day 7: more tins (6, 9, then 12), closer look-alikes, and now and then two tins in
  one bubble.
- **Daily shop:** one fixed day per date, the same for everyone. Nothing is lost for skipping one.
- **Slow afternoon:** friends keep coming at Easy, Medium or Tricky; leave whenever.
- **The regulars' book:** each friend's favourite tea goes in the first time you serve it.
- **Settings:** Sound, and "Just the tins", which skips the brewing.

## Files

| File | What it is |
|---|---|
| `js/name.js` | The game's name and tagline. Everything on screen reads them from here |
| `js/shop.js` | The regulars and their teas, the tins, and the seeded shelf maker (no drawing) |
| `js/art.js` | Every drawing: tins, cups, both kettles, the clock, the rug, the chocolate stand, icons |
| `js/truffles.js` | A copy of Sweet Sleuth's chocolates: one comes on every saucer, and three sit on the stand by Rosie |
| `js/friends.js` | The friends, from the Dress-Up Closet (`../dress-up/js/visit.js`), and Rosie's strawberries |
| `js/baked.js` | Stand-in drawings for a first visit with no internet, made by `tools/bake.html` |
| `js/sound.js` | Sounds and haptics, on Snug Lunch's engine and levels |
| `js/game.js` | Screens, saving and the game loop |
| `sw.js` | The offline helper |

The shared house files (`../house/`) give the header, the icons and the tap-to-wake sound.

## Renaming the game

Change `js/name.js`, then the `<title>` and link-preview lines at the top of `index.html`, and this heading.
The folder and the save name (`theusual.v1`) stay as they are.

## Notes for whoever changes it

- Progress is saved in the browser under `theusual.v1`. A damaged save is cleaned up on load, never fatal.
- The shelf maker promises exactly one of each wanted tin. `SHOP.shelf()` checks it and tries again if not.
- A lid and band of one colour count as one detail. Coral and green lids are never the only difference.
- The shop art and the "tea merchant" colours (navy, soft burgundy, antique gold, bottle green, walnut wood) are shared
  with the sister game, Spot of Tea. Change both together. The kettle here is always yellow.
- Each regular has a favourite tea, a tin and a chocolate (`treat`) in `js/shop.js`.
- The grandfather clock's hour hand follows the day: nine at the first cup, five at closing time.
- The brass dragon kettle, the walnut moon-dial clock, the two-tier chocolate stand, the Persian rug and the ROSIE'S sign
  are copies of the Spot of Tea drawings (its builder leads the shared shop art). If one changes there, copy it here.
- After any change, bump the `?v=` tags in `index.html` and `CACHE` in `sw.js`.
- `TEA_TEST` (end of `js/game.js`) lets a test script play: `tapRight()`, `tapWrong()`, `jump(cup)`, `show()`.
