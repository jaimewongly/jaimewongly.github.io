# The Usual, Please

A cozy tea counter for Jaime's Cozy Arcade. A friend's bubble shows a photo of their usual, and the player makes it in
three steps, each a matching choice: **TEA** (find the tin's twin on a shelf of look-alikes), **TEACUP** (their cup
from the dresser of fine china) and **TREAT** (their chocolate, found by spinning the tiered stand). Between the teacup
and the treat Rosie scoops the leaves in and the cup fills in about half a second with a pour sound, then it is straight
on to the treat (2026-12-28: the old pouring show and steeping ring were cut as too long). While the treat is being
found, the little dishes on the counter front are **extras** just for fun (lemon, honey, milk, mint and up to 3 sugar
cubes, tap to add or take out; the photo leaves them out and no order checks them). The carved TEA . TEACUP . TREAT
sign lights the step to do now, and that step's area gets a dashed butter panel.
No timer, no lives, no score: a wrong pick just goes back. Rosie keeps the counter in her Strawberry patch pattern.

- **The photo** ticks each step off as it is done. A wrong tin, cup or chocolate hops back; the extras are
  free: each tap of the sugar bowl drops in one more cube, and a fourth tap takes them back.
- **The stand** turns as one piece, like a lazy Susan: drag or swipe it (it glides on a little after a flick), or use
  its two turn buttons. A tap picks the nearest chocolate facing the front. The wanted one usually starts round the back.
  Look-alike chocolates (the same shell colour) can be on it at any difficulty.
- **Endless, at your difficulty** (no days or daily: house rule, 2026-12-27, games that make their own puzzles are endless
  only). Pick Easy, Medium or Tricky and open the shop: eight friends, then a closing-time show (about 9 seconds, tap to skip after 1.2 s) and a card.
  Each friend sips, waves and goes home, so the show has no customers in it, and the tin cabinet is the stage: the
  Closed sign drops in and the shop dims for the night, the lamps pop on with warm pools of light, the tins dance in waves, all twelve lids pop in a cascade with fountains of
  tea leaves, the brass dragon kettle puffs steam rings while the tins bow, Rosie sneaks a chocolate, and a big
  tea-leaf confetti finale pours down over it all.
  Open again brings a fresh eight. Easy is gentle for a first visit (six or nine tins, few look-alikes, no blends);
  Medium and Tricky bring more tins (up to 12), closer look-alikes, and now and then a blend (two tins in one bubble,
  both scooped into the one cup). Leave whenever: the eight in progress waits.
- **The regulars' book:** each friend's favourite tea goes in the first time you serve it.
- **Settings:** Sound, and "Just the tins", which skips the cup and the treat (the cup comes over all made up).

## Files

| File | What it is |
|---|---|
| `js/name.js` | The game's name and tagline. Everything on screen reads them from here |
| `js/shop.js` | The regulars and their teas, the tins, and the seeded shelf maker (no drawing) |
| `js/art.js` | Every drawing: tins, the fine-china cups, both kettles, the rug, the dresser, the extras' dishes, the tiered stand, the order photo, icons |
| `js/truffles.js` | A copy of Sweet Sleuth's chocolates: twelve sit on the tiered stand, and the friend's goes on their saucer |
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
- The brass dragon kettle, the fine china (white, gold rim, gold handle, a print), the Persian rug, the ROSIE'S sign, the wallpaper and the floor boards
  are copies of the Spot of Tea drawings (its builder leads the shared shop art). If one changes there, copy it here.
- After any change, bump the `?v=` tags in `index.html` and `CACHE` in `sw.js`.
- Each regular's cup (`china`) and toppings (`tops`) are in `USUAL` in `js/shop.js`; `SHOP.rack()` and `SHOP.stand()` lay out the dresser and the stand.
- `TEA_TEST` (end of `js/game.js`) lets a test script play: `tapRight()`, `tapWrong()` (tins), `order`, `treats()`, `jump(cup)`, `show()`.
