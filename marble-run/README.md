# Marble Machine

(Was Marble Run until 2026-12-31: the folder, the save key and the arcade id stay `marble-run`.)

Fix the sweet factory's marble machine and sort the marbles. Each machine is already built on a square plum board,
with a few gaps: parts in dashed sockets that are turned the wrong way. Tap a gap part to turn it to its next way.
Marbles in several colours pour out of the big sweet jar all the time; sorter drums send their colour out of the side
and every other colour straight down. Each jar's lid is a darker shade of the colour it wants; the rainbow jar takes
any colour (red, the colours no drum sorts, and the player's special marbles). A wrong colour tips back out of a jar,
and misses roll off and come back round. A machine is done when every jar is full. No stars, no par, no timer, and no
free glow: only Hint lights up a part (colour sorting, 2026-12-31: Jaime found the one-path machines took 3 seconds).

- **Look** (Jaime's picks from the mocks, 2026-12-31): plum-on-plum wall (#2f2140, a darker band low down, soft round
  sweets, no stripes), a plum board (#4a3457) in a BRASS frame (#e2b65c), cream and cherry sweets, a slim cream ledge
  with a lollipop pot and wrapped sweets. No buddy in the game (Blueberry is on the arcade cover only). Flat fills, the
  house outline, no shine streaks.
- **Parts** (`js/art.js` PARTS, drawn in an 88 x 92 box, mirrored for the other way round): the sweet jar (hopper),
  candy-cane rails, a hanging swirl lollipop over a sweet-wrapper funnel, a glass sweet tube, a brass elbow pipe, and
  the **sorter drum** (a brass drum with a big window and side spout in its colour). The gaps: the **gumball machine**
  (glass globe, brass cap and finial, cherry pedestal with a coin plate; its crank points the way out) and the
  **caramel chute** with its tipping kettle (side in; across, or down through the red-flag gate).
- **Machines** (`js/levels.js`, written by `tools/machines.py --make`): 24, on three floors (the Gumball Floor 3x3
  then 4x4, the Caramel Floor 4x4 then 5x5, the Big Machines 5x5). A machine is a tree of parts grown from the hopper:
  forks (a gap whose ways all lead on into real parts, so the right turn can't be read off the part) and sorters make
  each colour's way depend on parts further down. `python marble-run/tools/machines.py` checks every machine has
  exactly one working setting and does not work at the start, and prints the measured difficulty per machine and floor.
  The game's own `MARBLE.checkLevels(true)` (the smoke hook) checks the same in the browser.
- **Tools:** Undo (takes back the last turn), Hint (the only glow: it lights a gap that is set wrong on the way of a
  colour that misses its jar, with a bubble showing the way it should face), Restart. Tips for machines 1 to 3 only.
- **The win** (about 6.5 s, tap to skip after 1.2 s): each jar's lid hops, a wave of bounces runs through
  the machine from the sweet jar to the jars with rising bell notes, the banner "The machine works!" drops in with
  confetti from every jar and the win tune, then the finale (the parts sway, the jars hop, a big burst). Then the card:
  Next machine, Play again, Machines, and a close button to admire the machine.
- **The marble jar:** nine marbles, a new one every three machines. The stream mixes the factory's six plain glass
  colours (`A.GLASS`) with every special marble from the jar, so it is colourful from machine 1, win included; the
  chosen marble sits on the title sign.
- **Saves:** localStorage `marblerun.v1`, `{ v: 3, sound, marble, owned, mm: { done: { m1: 1 } }, last, seenHelp }`,
  and `marblerun.music`. An old Marble Run save (no `v: 3`) keeps every marble it had earned (into `owned`), the chosen
  marble and sound; its old level progress and builds are dropped (those levels are gone).
- **Sound:** `js/sound.js` (Trail Ride's engine; every sound has its cozyHaptic). Music: `js/music.js`, the old
  workshop tune on its Clock Tower voices (music box, then marimba).
- **Test handles:** `MARBLE.demoWin(n)` (machine n fixed, the jars nearly full: the full win plays), `MARBLE.demoMid(n,
  fixed)` (a machine part way, the stream stuck at the glowing gap), `MARBLE.fakeDone(n)`, `MARBLE.checkLevels(strict)`
  (every machine works when fixed and not before; the smoke robot runs it strict), `MARBLE.openLevel(n)`. `?machine=10`
  opens a machine.
- **Pictures:** the arcade cover comes from `arcade/tools/covers/covers.html` (board picture
  `arcade/tools/covers/boards/marble-run.png`, captured by `render_covers.py --boards marble-run`); the share picture
  from `arcade/tools/og/make_og.py --install marble-run`.
