# Snack Snake

A cute snake game for the browser, made with plain HTML, CSS and JavaScript.
Guide a hungry little green snake around the garden, munch burgers, donuts, fries, hot dogs,
pizza, cherries, cupcakes, apples and strawberries, and grow as long as you can without bumping into the fence
or your own tail.

**Play it here: https://jaimewongly.github.io/snack-snake/**

## How to play

- **Computer:** arrow keys or WASD to steer. `P`, `Space` or `Esc` pauses, `M` turns sound on or off.
- **Phone:** swipe anywhere on the garden, or tap the big arrow buttons under it.
- After you press Play the snake waits for you, so start whenever you're ready.
- Every snack is worth 1 point and makes the snake one square longer.
- The game pauses by itself if you switch to another tab or app.

## Modes

- **Garden:** the classic. Fences all around.
- **Wrap-around:** no fences! Go off one side and pop out on the other.
- **Zoomies:** fences, and every snack makes the snake a little faster.

Each mode keeps its own best score, saved in your browser. If you played the original version,
your old high score carries over into Garden.

## Snake looks

Pick how your snake looks on the menu or the game-over card (your choice is remembered):
**Leafy** (the classic green), **Blueberry**, **Rainbow** (colours flow down the body),
**Bubblegum** (with eyelashes), **Golden** (with sparkles), **Galaxy** (soft purple with
twinkling stars) and **Candy Stripe**. Each one has its own matching head, eyes and cheeks.
They're all soft pastels with one warm brown outline, on a sage garden inside a wooden fence,
to match the cute flat style of my other games.

You can also switch the body between **Classic beads** (the default) and **Smooth** (one round, bendy snake).
Classic beads is a chain of separate little circles like my original version, where every snack pops another
bead onto the tail. Beads work with every look (rainbow beads, galaxy beads...).

## The original version

My first version of this game (May 2025) is still here, just as it was:
**https://jaimewongly.github.io/snack-snake/classic/** (the code is in [`classic/`](classic/)).

## How it's made

- [`js/game.js`](js/game.js) runs the game. The snake moves one square at a time, but each frame
  it's drawn sliding smoothly between squares, as lots of overlapping circles so it looks round
  and gets thinner toward the tail. The head is drawn in code too: a rounded spade that tucks
  into the body, with big bulging eyes that look where it's going, blinks, cheeks and a little
  forked tongue that flicks out. There's no mouth: when a snack is right ahead, the eyes squeeze
  shut happily and the tongue flicks at it.
- [`js/art.js`](js/art.js) has the snacks, drawn in code in the same flat style as the snake:
  soft colours, one warm brown outline and a little dot-eye face. Each snack draws itself in a
  small square, so it stays crisp at any size.
- Sounds (munch, oof, a little hooray for a new best) are made on the fly with the browser's
  Web Audio synthesizer, so there are no audio files.
- No build step: it's plain files served as a static site.

## Running it locally

Any static web server works, for example:

```
python -m http.server 8197
```

then open http://localhost:8197.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- The snake, snacks and garden are original drawings made in code.
