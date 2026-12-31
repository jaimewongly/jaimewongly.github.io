# Marble Machine

(Was Marble Run until 2026-12-31: the folder, the save key and the arcade id stay `marble-run`.)

Fix the sweet factory's marble machine. Each machine is already built on a square plum board, with a few gaps: parts
in dashed sockets that are turned the wrong way. Tap a gap part to turn it to its next way. Marbles from the player's
own collection pour out of the big sweet jar all the time; the moment the path joins up they run all the way through,
down the brass chute and into the jars on the slim cream ledge. Misses just roll out of the machine and fade (they
come back round from the sweet jar). A machine is done when every jar is full. No stars, no par, no timer.

- **Look** (Jaime's picks from the mocks, 2026-12-31): plum-on-plum wall (#2f2140, a darker band low down, soft round
  sweets, no stripes), a plum board (#4a3457) in a BRASS frame (#e2b65c), cream and cherry sweets, a slim cream ledge
  with a lollipop pot and wrapped sweets. No buddy in the game (Blueberry is on the arcade cover only). Flat fills, the
  house outline, no shine streaks.
- **Parts** (`js/art.js` PARTS, drawn in an 88 x 92 box, mirrored for the other way round): the sweet jar (hopper),
  candy-cane rails, a hanging swirl lollipop over a sweet-wrapper funnel, a glass sweet tube, a brass elbow pipe. The
  gaps: the **gumball machine** (top in; out left, down or right: its crank handle points the way) and the **caramel
  chute** with its tipping kettle (side in; across, or down through the red-flag gate). The gap where the marbles get
  stuck glows.
- **Machines** (`js/levels.js`): 24, on three floors: the Gumball Floor (1 to 8, 3x3, 1 or 2 gaps), the Caramel Floor
  (9 to 16, 3x3, up to 4 gaps and 3 jars) and the Big Machines (17 to 24, 4x4). A floor opens after 6 machines of the
  one before. Each machine is a short spec: the hopper's cell and way out, then each next cell's way out (`*` = a
  gap). Each gap starts on a wrong way, and never so that the machine already works.
- **Tools:** Undo (takes back the last turn), Hint (a bubble over the stuck gap showing the way it should face),
  Restart. Tips on the hint line for machines 1 to 3 only.
- **The win** (about 6.5 s, tap to skip after 1.2 s): a cherry lid pops onto each jar, a wave of bounces runs through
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
