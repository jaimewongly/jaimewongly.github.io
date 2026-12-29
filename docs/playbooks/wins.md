# Win shows

Jaime loves long, showy, themed wins and has never seen one she wished would end. Build them big; never shorten one
unless she asks; an art pass never changes how a win behaves.

## The rules

- **Themed:** the show makes sense in the game's world (Hoodoo Digs' skeleton dances, Stained Glass's panes light
  in waves, Teeny Golf's cuckoo clock strikes nine). No butterflies, spiders, flashing or strobing.
- **Same length at every size and difficulty:** a bigger board steps faster, it doesn't play longer.
- **1.2 s grace, then tap to skip.** Taps and keys are ignored for the first 1.2 s, so the move that finished the
  game never skips the win. Then a small "Tap to skip" chip shows, and a tap or Enter, Space or Escape jumps to
  the final picture and the win card. A reveal before the show (toys rising) is part of the show: one tap skips both.
- No unskippable pop-ups, no coins or reward screens.
- Restart during a win restarts at once. Under reduced motion, a lighter version.
- The show never widens the page (the overflow-clip pattern in [game-ui.md](game-ui.md)).
- **The win card** sits over the middle of the board: the game's own piece as one picture at the top, a title,
  one info line, a best line, buttons ("Play again" or "Next", "Admire it"). **No friends on the card** and no
  praise from friends. The booth games (golf, Mole Pop, pinball, bowling, the clown game) keep their banded card
  with no picture.
- **A tap around the win card closes it** (added 2026-12-28, Jaime). After the show, a tap anywhere on the dimmed
  backdrop outside the card does what "Admire it" does: the card goes and the finished board stays in view. A tap on
  the card itself (its picture or words) does nothing, and its buttons work as usual. The tap that skipped the show
  never closes the card it brought (eat that click). `tools/check_wins.py` warns when it finds no such handler.

      // Lantern Festival, js/game.js: the backdrop is the #win overlay; the card is a child of it
      $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  Most games also ignore taps in the card's first 400 ms (`cardAt = performance.now()` when the card shows), so the
  tap that skipped the show can't close it (Stained Glass, `js/app.js`). A card with **no backdrop** of its own
  (Wobble Rock's ribbon, the `#endCard` games) uses one page-level handler instead:

      document.addEventListener("click", (e) => {
        if (!$("ribbon").classList.contains("show") || performance.now() - cardAt < 400) return;
        if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;   // the card and every button
        $("admire-btn").click();
      });

  If a part of the show still runs over the card (Lofty's balloon storm), ignore taps until it's gone. Booth cards,
  results screens and mid-game choices (Two by Two's Keep going) don't take it: `NO_AROUND` in `tools/check_wins.py`.
- A loss is soft: a gentle sound and a kind line. Never "game over".

- **A piece's resting place is never the stage's 0,0** (Two by Two, 2026-12-29: on Jaime's iPhone every cupcake
  also showed in the board's top-left corner during the win). A CSS or Web Animation `transform` on an SVG element
  replaces its own `transform="translate(...)"` attribute, and a piece placed only by its animation sits at 0,0
  whenever that animation isn't drawn (before its delay, or when the phone draws the element without it). So: wrap
  an SVG drawing in a `<g>` that keeps the translate and animate the inner one; give HTML pieces a wrapper that only
  travels (translate) and animate grow, squash, turn and fade on the piece inside; and give each piece a base style
  of opacity 0 parked where it ends up. Two by Two's `TBT_WIN.strays()` (its smoke hook) counts drawings that would
  rest at 0,0 with no animation drawn; copy it for a new show.

- **A show's element count stays flat** (Yarn Paws, 2026-12-29: the smoke robot's "runaway: elements keep
  growing"). A show that rebuilds its stage with `innerHTML` every frame adds elements as its pieces enter, and the
  robot can't tell that from a leak; it also re-parses every drawing 60 times a second. Build every piece once when
  the show starts (a fixed pool), then each frame only moves them and hides the ones not on stage
  (`display="none"`). Pieces that come and go (hearts, balls) get a fixed number of slots. Yarn Paws'
  `makePool()` in `js/burrito.js` is the pattern. To prove a rewrite looks the same, pin `performance.now` and
  drive `requestAnimationFrame` by hand, then compare old and new screenshots at the same moments.

## Reference code (Hoodoo Digs, `hoodoo-digs/js/game.js`, `winShow`)

    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip";
    chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return;
      if (show) show.skip();
    };
    host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    // ... play the show, await show.done, then remove the chip and both listeners

Write the grace as `GRACE = 1200` (ms) in new code, so a search finds it.

## Sound and haptics in the show

- The win tune lives in the game's own `js/winsound.js` and plays through `WinFX.play(ctx, master, fn, gain)`
  from `house/js/winfx.js`, into the game's master gain (so mute and volume apply). `h.stop()` on skip or a new
  game. Sounds fire as the show reaches them, so a skip also stops what's left.
- Levels: the win tune about -25 to -22, the whole show no louder than about -20 ([sound-and-music.md](sound-and-music.md)).
- Haptics: `medium` on the first beat, 3 to 5 buzzes on strong beats at least 250 ms apart, `success` once at the end.

## Testing a win

- Add a forced-win hook to `tools/smoke/hooks.json` and let the robot photograph it ([testing.md](testing.md)).
- By hand: finish a game, tap inside the first second (nothing skips), tap after (it skips to the card), try
  Enter, Space and Escape, press Restart mid-show, and check the page's scroll width stays the window's width.
