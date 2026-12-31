# Marble Run

A build-then-watch contraption puzzle. Drag pieces from the tray onto the board, turn them, press Go and watch one
marble roll out of the dispenser. Ring every bell in one run to finish the level. 24 hand-made levels in three rooms,
each room with its own calm colours and its own music voices. No timers, no lives, no streaks, no animals in the game.

- **Look:** each room is a real drawn scene behind the board at reduced strength (one flat group opacity, no
  gradients): the Workshop's pegboard of tools, window and shelf of jars; the Clock Tower's big clock, still gears and
  night windows; the Saloon's sweet-shop jars, wanted poster, lasso and swinging half-doors (no bar, no bottles). Each
  room also has its own page wallpaper, a studded frame with a little cap, paper lanterns and a garland.
- **Rooms:** The Workshop (levels w1 to w8: ramp, curved chute, funnel, spring), The Clock Tower (c1 to c8: fan and
  seesaw join), The Saloon (s1 to s8: the boot lift joins). A room opens after 6 levels of the one before; every level
  in an open room can be played in any order.
- **Building:** no grid: a piece goes exactly where it is dropped (a tiny 5-unit magnet lines it up with another
  piece's centre, shown by a dashed guide). Each piece has a footprint that hugs its drawing; pieces can't overlap
  each other, fixed parts, bells or the dispenser. Dropped on a taken spot, the piece slides to the nearest free one:
  while dragging, a soft red outline shows the blocked spot and a dotted line leads to where it will go. Pieces turn
  in 45 degree steps with the two big turn buttons (ramp 4 turns, chute/spring/fan 8, seesaw and lift 2, funnel
  none); a turn that would bump something shifts the piece to the nearest spot where it fits. Tap a tray piece to
  drop it near the middle; drag a piece back to the tray to put it away.
- **Fan:** its breeze is a pale dashed box (112 x 52 units) drawn exactly where it acts. A marble touching the box
  is pushed along it with the same strength everywhere in the box, up to the breeze's own speed: no sweet spot; still arrowheads at
  its far end show the way it blows. A picked or dragged fan shows its box brighter, so it can be lined up before
  dropping. A turn that had to shift a piece remembers where it was put, so turning back returns it there. A marble
  that barely moves for 1.5 s (pinned by a breeze, say) ends the run. Dark walnut with brass bolts = fixed parts of the level; chunky honey wood or teal metal with a blue working
  edge and screws = your pieces.
- **Running:** Go turns into Stop. After a run the marble's dotted trail stays on the board until a piece moves; a run
  that misses keeps every piece where it was and says how many bells rang. The seesaw's green marble rings bells too.
- **No stars or scores** (taken out 2026-12-30, Jaime found them pointless): a finished level shows a green check.
  Rooms and marbles open by levels finished. Old saves keep their `bonus` flag; nothing reads it.
- **The marble jar:** nine marbles (cherry red, cat's-eyes, planet swirls, a ringed one, a galaxy), a new one every
  three levels finished. Pick the one that rolls from the jar on the levels page. Cosmetic only.
- **The win** (the same length every level, about 6.5 s, tap anywhere to skip): the bells play a little tune and swing,
  every placed piece bounces in turn with its own sound, a ribbon banner drops in with a burst of paper confetti
  and the marble hops, the lanterns light one by one with more confetti and sparkles, a last big confetti burst. Then the card: Next level, Replay run, Keep building, Levels, and a close button to admire the board.
- **Physics** (`js/physics.js`): one small deterministic engine, a fixed 240 Hz step using only + - * / and sqrt, so a
  build always runs the same way. Capsule walls and pegs with bounce and friction; bells and lanterns are generous
  ring zones (not solid); springs, funnels, fans, the seesaw and the lift are scripted catches and throws. A run ends
  when every marble rests, reaches the bench or leaves the board (40 s at most).
- **Levels** (`js/levels.js`): each level stores the recorded build that wins (`sol`, `[kind, x, y, turns]`). `tools/check.html` (or
  `python <helper> tools/check.js` in headless Edge) replays it for every level and also checks that the empty board,
  the tray dropped unturned in a corner, and the recorded build left unturned do NOT win; it prints how many one-step
  nudges of the build still win. `tools/solve.js` is the design helper used to find and place bells.
- **Sound:** `js/sound.js` (Trail Ride's engine and master volume; every sound has its cozyHaptic). Music:
  `js/music.js`, an original 16-bar workshop tune with a clockwork tick (Workshop: marimba then celesta; Clock Tower:
  music box then marimba; Saloon: twangy guitar then harmonica). Its level matches Trail Ride's band: rendered
  samples measured -43.0 / -42.7 / -43.1 dB RMS against Trail Ride's -43.5.
- **Saves:** localStorage `marblerun.v1` (done levels, with the old unused bonus flag, each board's build as
  `[kind, x, y, turns]`, the chosen marble, pieces seen, sound; `bv: 2`) and `marblerun.music`. Builds saved on the
  old grid (`[kind, col, row, turns]`) are turned into points once on load; a piece that no longer fits slides to
  the nearest free spot. Done levels and stars are never touched.
- **Keys:** Space Go/Stop, P picks the next piece, arrows move it 10 units, Q/E turn it, Delete puts it away, 1 to 7 drop a
  tray piece, Esc closes.
- **Test handles:** `MARBLE.demoWin(id)` places a level's recorded build and runs it to the full win (the smoke robot's
  hook); `MARBLE.demoMid(id, secs)` freezes a run part way; `MARBLE.demoBuild(id, n)` places part of a build;
  `MARBLE.fakeDone(n)` marks levels done for pictures of the menu and the jar; `MARBLE.checkLevels(strict)` replays
  every level's recorded build headless and says how many fit and win (the smoke robot's "levels" hook runs it
  strict, so a level that stops being solvable fails the run); `MARBLE.demoDrag(id, kind, x, y)` freezes a drag. `?level=c3` opens a level.
- **Pictures:** the arcade cover is made by `arcade/tools/covers/covers.html` like every game's (see `arcade/tools/covers/README.md`) (the board picture is `arcade/tools/covers/boards/marble-run.png`; the
  cover buddy Blueberry is his cast drawing from `dress-up/js/cast.js`, on the cover only); the share picture comes from
  `arcade/tools/og/make_og.py`.
