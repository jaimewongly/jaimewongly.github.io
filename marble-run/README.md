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
- **Building:** pieces snap to an 8 x 10 grid of 40-unit cells and turn in 45 degree steps with the two big turn
  buttons (ramp 4 turns, chute/spring/fan 8, seesaw and lift 2, funnel none). Tap a tray piece to drop it near the
  middle; drag a piece back to the tray to put it away. Cells next to fixed parts, bells and the dispenser are kept
  clear. Dark walnut with brass bolts = fixed parts of the level; chunky honey wood or teal metal with a blue working
  edge and screws = your pieces.
- **Running:** Go turns into Stop. After a run the marble's dotted trail stays on the board until a piece moves; a run
  that misses keeps every piece where it was and says how many bells rang. The seesaw's green marble rings bells too.
- **Stars:** every level gives one star; the bonus star is for finishing with the level's few-pieces count or fewer.
  Stars never lock anything.
- **The marble jar:** nine marbles (cherry red, cat's-eyes, planet swirls, a ringed one, a galaxy), a new one every
  three levels finished. Pick the one that rolls from the jar on the levels page. Cosmetic only.
- **The win** (the same length every level, about 6.5 s, tap anywhere to skip): the bells play a little tune and swing,
  every placed piece bounces in turn with its own sound, a ribbon banner drops in with a burst of paper confetti
  and the marble hops, the lanterns light one by one with more confetti and sparkles, the stars fly up. Then the card: Next level, Replay run, Keep building, Levels, and a close button to admire the board.
- **Physics** (`js/physics.js`): one small deterministic engine, a fixed 240 Hz step using only + - * / and sqrt, so a
  build always runs the same way. Capsule walls and pegs with bounce and friction; bells and lanterns are generous
  ring zones (not solid); springs, funnels, fans, the seesaw and the lift are scripted catches and throws. A run ends
  when every marble rests, reaches the bench or leaves the board (40 s at most).
- **Levels** (`js/levels.js`): each level stores the recorded build that wins (`sol`). `tools/check.html` (or
  `python <helper> tools/check.js` in headless Edge) replays it for every level and also checks that the empty board,
  the tray dropped unturned in a corner, and the recorded build left unturned do NOT win; it prints how many one-step
  nudges of the build still win. `tools/solve.js` is the design helper used to find and place bells.
- **Sound:** `js/sound.js` (Trail Ride's engine and master volume; every sound has its cozyHaptic). Music:
  `js/music.js`, an original 16-bar workshop tune with a clockwork tick (Workshop: marimba then celesta; Clock Tower:
  music box then marimba; Saloon: twangy guitar then harmonica). Its level matches Trail Ride's band: rendered
  samples measured -43.0 / -42.7 / -43.1 dB RMS against Trail Ride's -43.5.
- **Saves:** localStorage `marblerun.v1` (done levels with their bonus star, each board's build, the chosen marble,
  pieces seen, sound) and `marblerun.music`.
- **Keys:** Space Go/Stop, P picks the next piece, arrows move it, Q/E turn it, Delete puts it away, 1 to 7 drop a
  tray piece, Esc closes.
- **Test handles:** `MARBLE.demoWin(id)` places a level's recorded build and runs it to the full win (the smoke robot's
  hook); `MARBLE.demoMid(id, secs)` freezes a run part way; `MARBLE.demoBuild(id, n)` places part of a build;
  `MARBLE.fakeDone(n)` marks levels done for pictures of the menu and the jar. `?level=c3` opens a level.
- **Pictures:** the arcade cover is made by `arcade/tools/covers/covers.html` like every game's (see `arcade/tools/covers/README.md`) (the board picture is `arcade/tools/covers/boards/marble-run.png`; the
  cover buddy Blueberry is his cast drawing from `dress-up/js/cast.js`, on the cover only); the share picture comes from
  `arcade/tools/og/make_og.py`.
