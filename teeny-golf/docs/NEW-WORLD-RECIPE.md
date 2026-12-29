# Teeny Golf: how to add a world (or a hole)

Written 2026-12-29 from how the 18 worlds are built, so a new world goes in the same way every time, like a racer
track (`racer/docs/NEW-TRACK-RECIPE.md`). The order matters: each step is cheap to change before the next is
built on it. Copy the newest world of the same kind as your starting point, not the oldest: **Music Room
(`js/worlds/music.js`, world 18)** is the model, because it brings its own look, sounds and win in one file.

## What a world is

| Piece | File | What it holds |
|---|---|---|
| The holes | `js/worlds/<id>.js` | `TG_WORLDS.<id> = { id, order, name, mapName, tag, caddie, sign, header, hello, ace, finish, sinkVoice, rail, dropLines, confetti, sounds, boardSound, amb, win, holes: [9 holes] }` |
| Its look | the same file, `KIT_ART.addWorld(id, theme, look)` | colours, floor and wall art keys, rail style |
| Its setting (the glow-up) | `js/glow/<id>.js`, `KIT_ART.glow.<id> = { setting, props, prop, drop, slow, slope, block, bumper, over, live }` | everything round the course. **Art only: never a collision shape, a hole or a tip** |
| Its art pieces | `img/<group>/*.svg` + entries in `img/manifest.json` (`items`, plus `worlds.<group>` and `worldOrder`) | floor tile, wall, bumpers, props, cup, header, the caddie's poses `<prefix>-flag/-cheer/-roll/-face/-win`, and `img/ui/sign-<id>.svg` |
| Piece lookup | `js/kit-pieces.js`, generated | run `python teeny-golf/tools/pieces.py` (add the group to its `G` map first) |
| Ambience and a sink tune | the world file: `SND.EXTRA.amb.<id> = { k, play }`, `SND.EXTRA.tune.<id> = (LN, LI) => ({...})` | |
| Its win show | the world file's `win` (staged by `WINS_KIT.stage`) or `WINS_KIT.<id>` in `js/wins-kit.js` | |

## A hole

Every hole fits a **360 x 600** course box. Shape helpers are in `js/worlds/shapes.js`
(`rect, circle, bowlLane, lane, laneSides, pad, ramp, turn`). A world file defines small makers for its own
pieces (`drum(x, y)`, `saucer(x, y, r)`) at the top, then lists the holes:

    { name: 'Drum Roll', par: 2, tee: [180, 532], cup: [180, 104],
      tip: 'The drums are bouncy! Aim between them.',
      course: rect(68, 60, 292, 574),
      bumpers: [drum(130, 400), drum(232, 400)],
      decor: { props: [{ k: 'gramophone', x: 326, y: 300, s: 0.85 }] } }

Pieces the physics understands (`js/physics.js` `prep`): `course` (the outline; `open` edges have no rail),
`bumpers` (`r`, `kind`, `feel`: bouncy, soft or firm; `hide: true` for an invisible solid), `blocks` (wall bars),
`sugar` (solid boxes), `wells` (gentle pulls, `g`), `movers` (`platform`, `hand`, `orbit`, ...; with `speed` or
`period`), `boosts` (`pad`, `turn`), `ramps` and `drops` (jumps over gaps or water), `slopes`, `slow` patches (use
the house slow-patch friction, `SLOW_FRIC`), `swirls`, `tunnels`, `bridges`, `puffs`, `tiles`. `decor` is art only.

**A timed part in a gap between walls** (a clam that shuts, a door that slides shut) must not shove a ball sideways
into the wall beside the gap: give it `squeeze` (a timed bumper: `squeeze: 'y'` or `'x'`, the gap's way through; a
`door` mover: `squeeze: true`). The sea's clams and the Cuckoo Door leaked through the reef and the wall until they had
it (2026-12-29). Check with the ace bench's `--mode tunnel` on the new holes.

## 1. Layout (holes only, stand-in art)

- Nine holes, pars 2 to 4, from easy to the world's showpiece in hole 9 (it uses every idea in the world once).
- One new idea per world, introduced alone on an early hole, then combined.
- Tips are one short friendly line that teaches the hole's idea. The caddie gives the tip; **no cheering lines**
  (the old `cheers` field is no longer used; don't add one).
- **Every hole has a fair, readable hole in one:** a straight line, a clean bank, a tunnel or a turn wheel that
  points the way, readable from the screen. Aces stay special, never only off a glancing bumper.
- Keep the tee and the cup clear of moving parts; keep a safe route for an ordinary player.

## 2. Play test (before any art)

- Serve the repo locally, open `/teeny-golf/` and play every hole; `window.__tg` has `startWorld(id)`, `loadHole(i)`, `putt`, and
  `findShot({ da, dp })`, which lists every angle and power that sinks from the ball's spot.
- **The ace bench** measures how hard each hole in one is (median forward ace rate about 75%; below about 42% is
  flagged; fixes are one small nudge of one bumper or wall end). It currently lives outside the repo, in the hub's
  scratch folder (`golfbench/`, with its report `golf-ace-difficulty.md` in the hub notes). Moving it into
  `teeny-golf/tools/ace-bench/` is a listed next step ([docs/playbooks/DRIFT.md](../../docs/playbooks/DRIFT.md)).
- Tune the layout now: moving a bumper after the glow-up is drawn means moving the art too.

## 3. Art (Mr. Picky)

- Write the art brief from the manifest format: each piece's id, group, viewBox, anchor, and a note on how the game
  uses it. Course pieces are in course units with a 2-unit outline; cast pieces use the closet body (200 wide).
- The caddie is a **cast friend** in a world outfit, drawn from `dress-up/js/cast.js`, at house size. Jaime picks
  the caddie and the prop. Never a new animal.
- Reuse other games' drawings where the world borrows them (Stuffy Sort plushies, Bento Box dim sum, Beetle Match
  beetles) and say so in the manifest note. Common items come from `house/js/props.js`.
- Run `python teeny-golf/tools/pieces.py`, then draw the setting in `js/glow/<id>.js` with `layout(h)`'s
  `free/fits/place/rnd` so props sit only where the course leaves room and each hole keeps its own layout.
- Review every hole, every state of every moving piece, the caddie's five poses and the win show, with a fresh
  reviewer and an independent second one ([docs/playbooks/art-review.md](../../docs/playbooks/art-review.md)).
- No bugs (beetles, fireflies, caterpillars fine), no barns, no stripes as backgrounds, no wild big animals.

## 4. Sound

- `sinkVoice` and `sounds` map pieces to the shared golf sounds; `SND.EXTRA.amb.<id>` brings ambience at
  `k` near 1, so every world sits at the same level; `SND.EXTRA.tune.<id>` is the short sink tune.
- Measure against the other worlds ([docs/playbooks/sound-and-music.md](../../docs/playbooks/sound-and-music.md)).
- Every sound has its haptic (`buzz` in `js/sound.js`).

## 5. The world win

- Long and showy, themed to the world, 1.2 s grace then tap to skip (check that the world's `win`, staged by
  `WINS_KIT.stage`, keeps the grace and the skip, by tapping through it). No friends cheering on the win card.

## 6. Wire it in

1. `<script src="js/worlds/<id>.js?v=tgN">` and `<script src="js/glow/<id>.js?v=tgN">` in `index.html`, beside
   the others.
2. `order: 19` (the next number) and a `mapName`: worlds past 10 add themselves to the map.
3. **The map:** `img/ui/world-map.svg` is 360 x 1360 with **18 spots** (`MAP_POS` and `MAP_H` in `js/game.js`,
   `mapPositions` in the manifest). A 19th world needs the map art made taller and a new spot in both lists.
4. New worlds for returning players: list them in `NEW_WORLDS` in `js/game.js` **and** in
   `ARCADE_UPDATED["teeny-golf"].worlds` in `arcade/js/games.js` (same list), with a new `date` and `until`, and a
   notice paper and What's new line ([docs/playbooks/launch-a-game.md](../../docs/playbooks/launch-a-game.md)).
5. `python teeny-golf/tools/bump.py` (every `?v=tgN`, `CACHE`, and the offline `SHELL` from the files on disk).
6. `python tools/smoke/smoke.py --only teeny-golf`.

## 7. Before hand-off

- All nine holes played to the cup; every ace route found by `findShot` or the ace bench.
- No hole's collision changed by the glow-up (play a hole before and after).
- Cover and share picture unchanged unless the cover shows this world.
- More of something approved (another world) can go live without Jaime's review, unless it has food drawings.
