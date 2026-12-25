# The Usual, Please

A cozy tea counter for Jaime's Cozy Arcade. A friend's bubble shows a picture of the tin they'd like; you find its
twin on a shelf of look-alikes, the tin scoops itself, you tap the kettle to pour, the tea steeps while a ring goes
round, and the cup goes over. No timer, no lives, no score. Rosie keeps the counter in her Strawberry patch pattern.

- **A day** is eight cups, then a long closing-time show (about 14 seconds, tap to skip after 1.2 s) and a card.
  Each friend sips, waves and goes home, so the show has no customers in it: the lamps come on, Rosie pours her own
  cup at last, the kettle whistles, the day's cups stack up, and the tins shimmy and pop their lids.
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
| `js/art.js` | Every drawing: tins, cups, kettle, scoop, steam, icons |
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
- The shop art (tins, kettle, counter, floor, wall colours, leaf) matches the sister game, Spot of Tea. Change both
  together.
- After any change, bump the `?v=` tags in `index.html` and `CACHE` in `sw.js`.
- `TEA_TEST` (end of `js/game.js`) lets a test script play: `tapRight()`, `tapWrong()`, `jump(cup)`, `show()`.
