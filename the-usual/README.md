# The Usual, Please

A cozy tea counter for Jaime's Cozy Arcade. A friend's bubble shows a picture of the tin they'd like; you find its
twin on a shelf of look-alikes, and that is the only tap: Rosie does the rest as a short show (the tin scoops
itself, the kettle pours, the tea steeps while a ring goes round, and the cup goes over; a tap on the shop hurries it).
The carved POUR . STEEP . SERVE sign on the counter front lights up word by word as it plays (a sign, not buttons).
No timer, no lives, no score. Rosie keeps the counter in her Strawberry patch pattern.

- **A day** is eight cups, then a closing-time show (about 9 seconds, tap to skip after 1.2 s) and a card.
  Each friend sips, waves and goes home, so the show has no customers in it, and the tin cabinet is the stage: the
  Closed sign drops in and the shop dims for the night, the lamps pop on with warm pools of light, the tins dance in waves, all twelve lids pop in a cascade with fountains of
  tea leaves, the brass dragon kettle puffs steam rings while the tins bow, Rosie sneaks a chocolate, and a big
  tea-leaf confetti finale pours down over it all.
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
| `js/art.js` | Every drawing: tins, cups, both kettles, the rug, the chocolate stand, icons |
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
- The brass dragon kettle, the two-tier chocolate stand, the china cups, the Persian rug, the ROSIE'S sign, the wallpaper and the floor boards
  are copies of the Spot of Tea drawings (its builder leads the shared shop art). If one changes there, copy it here.
- After any change, bump the `?v=` tags in `index.html` and `CACHE` in `sw.js`.
- `TEA_TEST` (end of `js/game.js`) lets a test script play: `tapRight()`, `tapWrong()`, `jump(cup)`, `show()`.
