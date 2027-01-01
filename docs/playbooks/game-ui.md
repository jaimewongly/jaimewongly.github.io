# The common game UI

Games share behaviour through the files in `house/` (loaded from `../house/`, never copied in) and through the
patterns below. Today games build some of these pieces in several different ways ([DRIFT.md](DRIFT.md)). **New
games and any piece you touch use the reference way here.** The reference game for most of it is Hoodoo Digs
(`hoodoo-digs/`); copy its code, then change only names and looks.

## Load order in index.html

    <link rel="stylesheet" href="../house/css/house-base.css?v=...">
    <link rel="stylesheet" href="../house/css/house-frame.css?v=...">
    <script src="../house/js/house-kit.js?v=..."></script>      <!-- first: it watches the audio contexts -->
    <script src="../house/js/house-icons.js?v=..."></script>
    <script src="../house/js/winfx.js?v=..."></script>           <!-- if the win uses WinFX -->
    ...the game's own scripts

`house-kit.js` options are attributes on its tag (`data-arcade="corner"`, `data-wake-hint="off"`,
`data-banner="under-header"`, `data-insets="off"`); its header comment explains each.

## Header (the title plate)

`[ ? ]  [ title plate + tagline + one small ornament ]  [ gear ]`, from `house-frame.css`, with the
**arcade-cabinet button** first on the left: `<a data-arcade class="hf-btn"></a>` (house-kit fills it in).
Sound lives inside Settings; a game with no settings panel puts the sound button on the right. Extra buttons
(undo, new game) go in the game's toolbar row, not the header. The ornament carries the one gentle idle
animation, stopped under reduced motion.

## How to play

Reference (22 games, Hoodoo Digs among them): a native `<dialog id="help" class="sheet">`.

    function openHelp() { $("help").showModal(); $("help").scrollTop = 0; }
    $("helpBtn").addEventListener("click", openHelp);
    $("help").addEventListener("click", () => $("help").close());   // a tap anywhere closes it

- Shown by itself on the **first visit**; one way in afterwards: the "?" button (`#helpBtn`). Not also a
  banner, not a second "How to play" button elsewhere.
- Opens scrolled to the top; closes on a tap **anywhere** (backdrop or sheet), its button, and Escape.
- Short, with a little animation if possible; under reduced motion it shows its last step.
- Multi-page tutorials keep Next and Back working (stop those taps from closing it).

## Settings

A `<dialog>` settings sheet behind the gear (`#setBtn`), holding: Sound (and Music if any), the game's own
options, and "How to play" may appear here too. Toggles are house chips; flip on-off-on must work.
**Haptics have no switch in the game:** the iPhone app owns the one "Little buzzes" switch.

## Play-screen controls (every puzzle game, consistency pass 2026-12-30)

Top to bottom: header, **pickers**, **status strip**, board, tip line, **tool row**. Reference: Fish Tanks, Turtle Tilt (was Snail Mail).

- **Pickers** live on the play screen (no menu-first screen for an endless game): the size row, then the
  difficulty row. Changing one opens that board as it was left, or a fresh one.
- **New**: `<button class="<game pill> hs-new" aria-label="New puzzle"><i data-hi="plus"></i><span class="hs-new-t">New</span></button>`,
  always the first thing in the difficulty row (only one picker row: the first thing in it). Always the word
  "New", never "New puzzle / trellis / window...". Plus only at 360px wide and under (house-status.css). It asks
  first in the game's own house box only when the board has progress. Win cards keep their own "Next ..." button.
  Hand-made puzzle sets (crosswords, Pixel Pals, Four's Company, Marble Machine) keep their Next puzzle flow.
- **Status strip**: counters and the clock are info chips, NOT buttons: `HOUSE_STATUS.chip(el, [["Steps", 12], ["Par", 14]])`
  inside `<div class="hs-strip"><div class="hs-left">...chips</div><span class="hs-chip hs-clock" id="clock"></span></div>`
  (`house/css/house-status.css`, loaded before the game's stylesheet, and `house/js/house-clock.js`). Progress on the
  left, the clock on the right, directly under the pickers. Short uppercase labels: STEPS, MOVES, PAR, FEWEST,
  WORDS, PAIRS, HOME, SOLVED... Tint the progress chips with `--hs-ink / --hs-paper / --hs-line`; the clock is
  always house ink on cream.
- **Clock**: every endless/generated puzzle shows `TIME m:ss · BEST m:ss`, best per size + difficulty:
  `const clock = HOUSE_CLOCK.make({ el, onTick })`, `clock.start(saved)`, `clock.stop()` at the win,
  `clock.reset(0)` for New, `clock.best = s`. It pauses by itself while the tab is hidden or any dialog / `.modal`
  / `[role=dialog]` is open (`pauseSel` for other overlays). Restart keeps it running; New resets it. Keep a
  game's existing best saves; new ones go in the game's own save as `bestTimes["<size>-<diff>"]` plus `t` on a
  saved board. No clock for games whose clock is the game (Sunny Stacks), versus games, no-solve games (Two by
  Two, Sparkle Swap) or toys.
- **"New best time!" on the win card** (Jaime, 2026-12-30): every clocked game says it ONE way, the house line
  `New best time! 1:42` in a small butter ribbon (`.hs-best`, house-status.css). Put an empty `<p>` (or `<div>`) in
  the card and fill it at the win with `HOUSE_CLOCK.bestLine(el, sec, prevBest)` (`prevBest`: the best for this size
  + difficulty *before* this win), or `clock.bestLine(el)` when `clock.best` was set for the board before `stop()`;
  `HOUSE_CLOCK.bestHTML(sec, prevBest)` gives the same line as text for cards built as a string. It shows only on a
  real new best: nothing on a first solve, a slower solve, or while "Show the clock" is off. No other time words on
  the card (no "Best 1:05", "Your first time...", "was 1:20", star icons, or a "New best time!" title): the clock
  chip's `BEST` says the rest. Keep the game's own best saves (letters and covers read them).
- **No scoring on puzzles**: no stars, grades or par as a target; a finished level shows a small house check
  (`data-hi="check"`), and a stamp or reward comes with every finish. Score stays only where it is the genre
  (pinball, bowling, arcade high scores, golf par, racing).
- **"Show the clock"**: one arcade-wide key `cozy.show-clock` (`"off"` hides every clock; bests still count).
  `HOUSE_CLOCK.mountSwitch(parent, before)` puts the quiet house switch in Settings, or in How to play's footer
  when the game has no Settings. One per game.
- **Tool row**: Undo, Hint, Restart, then the game's own extras (Check, Notes, Shuffle, Gallery, Sound...), with
  `<i data-hi="undo">`, `<i data-hi="hint">`, `<i data-hi="restart">` (and `redo`, `plus`). A button that
  empties the whole board is **Restart**, not Clear. No New in this row.

## Colour-blind marks (one arcade-wide setting, off by default)

Little shapes drawn on coloured pieces only so colours can be told apart (hearts or stars on cars, shells, beads,
orbs) are **hidden unless the player turns them on** (Jaime, 2026-12-29: with them always on, the games look like a
toy box). Shapes that ARE the game (clues, suits, rules) are not marks.

- One localStorage key for the whole arcade: `cozy.colour-marks` = `"on"` shows them; anything else hides them.
  It starts with `cozy.`, so Move my progress carries it.
- Each game with marks reads it when it draws, and has a small **"Colour-blind marks"** switch: in How to play's
  footer (Turtle Tilt, Baba's Rail Yard, Stained Glass: a quiet `button.cb-sw[role=switch][aria-checked]` with a
  `span.sw` pill, copy the CSS from `turtle-tilt/css/style.css`) or in an existing Settings sheet (Hive Five, Yarn
  Paws). The switch writes `"on"`/`"off"` and redraws.
- With marks off the piece must still look finished: put a plain detail where the mark was (a roof hatch, a spiral,
  a wax seal), never a hole.

## Haptics (every sound has a buzz)

Copy Hoodoo Digs' helper into the game's `sound.js`, and call it **before** any "sound is off" return so a muted
game still buzzes:

    function buzz(kind, at = 0) {
      if (!window.cozyHaptic) return;                       // the website: nothing happens
      const ms = Math.round((0.01 + at) * 1000);
      if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
    }

| Moment | Kind |
|---|---|
| place, draw, toggle, pick | `select` |
| a match, a line or row done, undo, clear | `light` |
| a heavy lock or big bump (rare) | `medium` |
| a mistake, a miss, a lost ball; plain menu buttons | nothing |
| solved | `medium` on the win tune's first beat |
| the win tune's strong beats | 3 to 5 in all, at least 250 ms apart |
| the end of the win show | `success`, once |

Never on every note of a fast run or a counting-up score. Don't call `navigator.vibrate`.

## Win card and "Admire it"

Rules in [wins.md](wins.md). Markup reference: a card over the middle of the board, the game's own piece as one
picture at the top, a title, one info line, a best line, then buttons. The Admire button is
`<button id="admireBtn">Admire it</button>`: it closes the card so the finished board can be looked at, with
the toolbar still there and a way back to the card. No friends on the win card.

## Icons and buttons

- Every icon is a drawn house icon: `HOUSE_ICONS.svg("hint")`, or `<i data-hi="hint"></i>`, or
  `HOUSE_ICONS.url("star", 64)` for canvas. **No emojis** (not even ✓ ✗ ★ ♥ as text). Need a new icon? Add it to
  `house/js/house-icons.js` so every game gets it.
- Buttons: 2.5px #7a4e32 outline, flat fill (cream, or the game's accent for the main button), a flat 3px ledge
  (`box-shadow: 0 3px 0 <ledge>`), pressed drops 2px, disabled 45%. Pills for words, 44px circles for icons.
- Soft tap: `HOUSE_KIT.tapSound(fn)` plays the game's soft sound on any button that made no sound of its own.
- Never the browser's own `confirm()` or `alert()`: use a house sheet.

## Menu pages (food games)

`menu.html`, `css/menu.css`, `js/menu.js`, copied from Cookie Box. `menu.js` is identical in every game; change
only the colours and the list of treats. No unlocking, counts or ticks. Add the three files to `SHELL`.

## Dragging, aiming, holding: the stuck-finger helper

Every drag game uses the house helper instead of its own listeners:

    const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) });
    // pointerdown: if (!hold.start(e)) -> a real second finger;  the game ends a drag: hold.clear();
    // pointercancel: hold.cancel()

It lets go by itself on a lift with no fingers left, a fresh first finger, leaving the page, and touchcancel.
Billiards and Hoodoo Digs use it. Touch rules: a tap counts when it lands; small targets get at least a 40px tap
area; a held piece sits above the finger; flick games use "pull back and let go" (Teeny Golf).

## Screen edges

- `viewport-fit=cover`; the title plate sits 26px below the notch through `var(--house-top)` (from
  house-base.css), not a new `env()` formula; pinned top things add the top inset, bottom rows add
  `env(safe-area-inset-bottom)`.
- The overflow-clip pattern, so a win never widens the page:

      html { overflow-x: hidden; overscroll-behavior: none; }
      body { overflow-x: clip; }

- Late insets in the app: house-kit fires `house:insets` and a `resize`; a board sized by code refits on resize.
- Use `100dvh`, not `100vh`. Tab icon: an inline SVG favicon. Fredoka for all text.

## "Surprise me" and friend pickers

"Surprise me" picks at random every tap and is never a toggle. Friend face circles use the closet's own frame,
`COZY_VISIT.portrait(id)` from `dress-up/js/visit.js`.
