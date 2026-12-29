# Teeny Golf ace bench

How hard is each hole in one? The bench plays every hole headless with the game's **own live code**
(`../../js/physics.js` and `../../js/worlds/*.js`, loaded straight from the game, never a copy) and measures the
ace window and a human ace rate. Nothing in the game changes. First used on 2026-12-27 (the "fairer holes in
one" pass, tg72).

## Run it

From `teeny-golf/`:

    python tools/ace-bench/run_bench.py --holes space:3,choc:4 --quick   # a first look at two holes (seconds)
    python tools/ace-bench/run_bench.py                                   # every hole, full settings (slow, ~30 min)
    python tools/ace-bench/run_bench.py --fwd 100                         # the "forward rate": aim within 100 deg of the cup
    cd tools/ace-bench && python analyze.py                               # rank out/base.json -> out/rows.json
    python tools/ace-bench/run_bench.py --pmax 1                         # only the old full-ring putts (no extra-hard putt)
    python tools/ace-bench/run_bench.py --holes music --mode par          # the par bench: a careful ordinary player's scores
    python tools/ace-bench/run_bench.py --mode tunnel                     # hard putts at every power never pass through a wall

Hole numbers in `--holes` count from 0 (`space:3` is Space hole 4; a bare world id, `--holes music`, is all nine of its holes). `run_bench.py` starts `serve.py` and one
headless browser on 127.0.0.1 (`--port`, default 8765; the browser uses the next port) and stops both. Results
go to `out/` (not committed).

## How it measures (core.js)

- Each putt is played as the game plays it: `launch(power)`, the 240 Hz step, the space rocket as a solid bumper,
  the 12 s roll cap.
- A sweep over aim and power, then two finer rounds around the aces and near-misses. Holes with moving parts are
  swept at several moments of the obstacle cycle (*phases*).
- **Ace window**: the area of the ace region on the fine grid (degrees x power-percent; bigger is easier).
- **Human ace rate**: the share of putts that drop when aiming at the most forgiving ace with normal noise
  (1.5 deg aim, 4% power, 0.1 s timing). A rate is a floor: the search can miss a route.
- Power runs up to the game's `PH.PMAX` (the extra-hard putt past the full ring); `--pmax 1` tries only the old range.
- **Par bench** (`--mode par`): a careful player who each stroke picks the steadiest of its best putts (nearest the cup by
  walking distance round walls) and plays it with the same noise; scores per round, the mean and the share at or under par.
- **Tunnel check** (`--mode tunnel`): hard putts at powers 0.8 to PMAX in every direction; counts any that cross a
  wall or a shut gate, or leave the course.
  Treetop and Harbour holes report hundreds of "left the course": those are the rail-less branch and jetty sides (`open`
  edges), where rolling off is the design; only "crossed a wall" counts there.
- `--quick` uses the lighter settings the fix search used (4 phases, 20 candidates, 100 samples).

## The other pages

- `bench.html` + `worker.js`: `RUN(jobs, workers)` in the page; `JOBS(holes, opts)` and `META()` build the inputs.
- `runner.html?spec=<name>` reads `out/spec_<name>.json` (`holes`, `opts`, `fixes: true`, extra `jobs`) and
  measures each hole and, with `fixes`, every small one-element change `fixgen.js` proposes (move a bumper 18 px,
  shorten a wall end 20 px, slow a mover 25%). Results append to `out/<name>.jsonl`; `python fixes.py
  out/<name>.jsonl` lists the best fixes per hole.
- `drawpage.html?items=<name>` draws a contact sheet of holes with their ace paths from `out/<name>.json`
  (`items`, `cols`, `out`), saved through `serve.py`.

Serve with `python serve.py <port>` from this folder and open `http://127.0.0.1:<port>/tools/ace-bench/<page>`.
A change found here goes into the world file by hand, then `python tools/bump.py` (golf's own) and a smoke run.
