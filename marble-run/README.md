# Marble Machine

(Was Marble Run until 2026-12-31: the folder, the save key and the arcade id stay `marble-run`.)

Fix the travelling show wagon's marble machine and sort the marbles. **Endless** since 2026-12-31 (Jaime: "YES YES YES"): no
levels, a fresh machine every time, Easy / Medium / Hard, and New. Marbles in several colours pour out of the brass
horn all the time; tap a turnable part (on a brass-rimmed plum plate) to turn it. **Every turn of every part leads into a real
part**, so no bit looks broken and every marble lands in some jar: the puzzle is tracing where each colour goes. Sorter
drums send their colour out of the side and every other colour straight down, and some parts sit on the way of two
colours at once (**shared pieces**: turning one for pink moves blue too). Each jar's lid is a darker shade of the colour
it wants; the rainbow jar takes "other" (red, the colours no drum sorts, and the player's special marbles). A wrong
colour tips back out and you keep playing. A machine is done when every jar is full. No stars, no par; the house clock
(TIME / BEST per difficulty); only Hint lights up a part. Jaime's playtest of the three test ideas (2026-12-31): trace
the colours and shared pieces "very good"; "no broken bit" (every part in a socket) was out.

- **Look** (the travelling show wagon, Jaime's pick 2026-12-31, "Cream & cherry"; before it: a plum sweet factory at
  night): the machine is built into the open side of an ivory painted wagon (no wood grain) with thin gold pinstripe
  panels, gold scrollwork, a cherry awning with cream and cherry scallops and a row of warm marquee bulbs, a small
  brass-and-glass carnival lamp at each corner (never paper lanterns), strings of little pennants, a "The Marble Show"
  name plate and two big spoked wheels (`A.wagon`, colours in `A.W`). The board inside is a dark calm plum so every
  marble colour pops. The backdrop is a dusk meadow painted by `paintBackdrop()` in game.js: a soft purple sky with a
  few stars, a warm glow, quiet far hills and tent tops, fresh green hills with the grass line at the wagon's sill
  wherever the board lands (so it fits every screen). Tufts and daisies by the wheels; the jars stand on a brass
  shelf, with a brass pressure gauge where no jar is. The title sign's ornament is a red pennant (left). No buddy in the game. Flat fills, the house outline, no
  shine streaks, no stripes.
- **Parts** (`js/art.js` PARTS, drawn in an 88 x 92 box, mirrored for the other way round; game.js draws the
  endless-game versions of a few): the brass horn (hopper, heaped with marbles), plain brass rails
  with small ruby clamps (they replaced the candy canes), a wrapper **funnel** (one, two or three
  ways in, down out; the one-sided funnel lost its hanging lollipop, whose stick looked like a way in), a glass sweet
  tube, a brass elbow (no red valve wheel: Jaime asked what the floating pink circles were for), and the **sorter
  drum**. The turnable parts: the red **dispenser** (a gumball-machine shape, kept by Jaime; top in; out two or three of left / down / right; its globe holds
  only the colours in play) and the **switch box** (side in; across or down; a brass box with a cream dial whose red
  arrow points the way out; it replaced the caramel chute's kettle, which Jaime couldn't read).
- **Machines** (`js/gen.js`, in `js/worker.js`): a grid of parts with every edge agreed on both sides (no dead ends,
  no decoration that goes nowhere). Each machine has exactly one working setting, doesn't work at the start, and is
  solved by reasoning alone (the house rule): the checker keeps the turns still possible for each part and rules one
  out only when, with it, some colour can no longer reach its jar whatever the undecided parts do. Its rounds are the
  difficulty: round 1 is one colour alone, later rounds need turns settled earlier (the shared pieces).
  Easy 4x4, 2 jars, 3-4 turns, 1-2 rounds; Medium 4x4, 3 jars, 4-5 turns, 2-3 rounds; Hard 5x5, 3 jars, 5-7 turns,
  2-4 rounds, at least 3 shared pieces. Measured on a desktop: Easy about 15 ms, Medium about 0.3 s, Hard about 2 s
  (up to 13 s); one machine per difficulty is made ahead in the worker and saved, and `js/bank.js` holds 8 per
  difficulty made before release for the moments none is ready. The rainbow jar turns up in about 2 in 5 machines.
- **Controls** (the house endless layout): New at the left of the Easy / Medium / Hard row (asks first only when
  the machine has turns on it), the status strip (FIXED n, the clock), the board, the tip line, then Undo, Hint (the
  only glow: a part set wrong on the way of a colour that misses its jar, with a bubble showing its right way),
  Restart and Jar (the marble jar). Tips for the first three machines only. A difficulty opens as it was left.
- **The win** (about 6.5 s, tap to skip after 1.2 s): each jar's lid hops, a wave of bounces runs through
  the machine from the sweet jar to the jars with rising bell notes, the banner "The machine works!" drops in with
  confetti from every jar and the win tune, then the finale (the parts sway, the jars hop, a big burst). Then the card:
  "The machine works!", Machines fixed: n, the house "New best time!" line on a new best, Next machine (a fresh one
  at the same difficulty), and a close button to admire the machine.
- **The marble jar:** nine marbles, a new one every three machines. The stream mixes the factory's six plain glass
  colours (`A.GLASS`) with every special marble from the jar, so it is colourful from machine 1, win included; the
  chosen marble sits on the title sign.
- **Saves:** localStorage `marblerun.v1`, `{ v: 4, sound, marble, owned, fixed, diff, boards: { easy: { m, st, t } },
  ahead: { easy: machine }, bank: { easy: k }, bestTimes: { easy: s }, seenHelp }`, and `marblerun.music`. A `v: 3`
  save (the 24 fixed machines) turns its done count into `fixed` and keeps its marbles, chosen marble and sound; an
  older Marble Run save does the same from its old levels. Machines in progress from before are dropped. Smoke save
  samples: `tools/smoke/saves/marble-run/` (the first Marble Run, and a v3 save).
- **Sound:** `js/sound.js` (Trail Ride's engine; every sound has its cozyHaptic). Music: `js/music.js`, the old
  workshop tune on its Clock Tower voices (music box, then marimba).
- **Test handles:** n picks a bank machine (1-8 Easy, 9-16 Medium, 17-24 Hard). `MARBLE.demoWin(n)` (fixed, the jars
  nearly full: the full win plays), `MARBLE.demoMid(n, fixed, fill)` (part way), `MARBLE.fakeDone(n)` (n machines
  fixed), `MARBLE.checkLevels(strict)` (every bank machine and the open one: one answer, not working at the start,
  solved by reasoning, no dead ends; the smoke robot runs it strict), `MARBLE.gen(diff, seed)`, `MARBLE.openLevel(n)`,
  `MARBLE.openDiff(d)`, `MARBLE.newMachine()`. `?machine=10` opens a bank machine, `?diff=hard` a difficulty.
- **Pictures:** the arcade cover comes from `arcade/tools/covers/covers.html` (board picture
  `arcade/tools/covers/boards/marble-run.png`, captured by `render_covers.py --boards marble-run`); the share picture
  from `arcade/tools/og/make_og.py --install marble-run`.
