# Beetle Match

A cozy memory game for the Cozy Arcade. Every card is a hiding spot on the forest floor (a mossy rock, a toadstool cap, an old log or a green leaf). Tap two to peek underneath: two beetles that match come out to play, and two that don't tuck back in.

- **Just me, or with a friend:** play on your own with a friend from the Dress-Up Closet cheering you on, or take turns with them. Find a pair and you go again. Each game the friend quietly plays a little differently (a sharp memory, an ordinary one, a dreamy one), with no difficulty labels, and the end is happy either way: "You found 7, Baba found 5."
- **Scuttle (the usual way) or Classic:** in Scuttle, every third miss two hiding spots wiggle, grow little legs and slowly swap places, so you can follow them if you watch. Classic keeps the spots still, for anyone who picks it.
- **Four patches:** 6, 8, 10 or 15 pairs. Each game picks a random set from every beetle there is, leaning towards ones you haven't found yet.
- **The beetle case:** every beetle you've found, with its name and a line about it.
- **A long, showy win** (about 13 s, tap to skip after a moment): the beetles march in to a chiptune parade, hop, open their wings and fly up into a ring, and your friend pops up to say well done.
- Hint points at a good spot to try. No timer, no streaks and no wrong answers. Progress saves on the device and it plays offline.

## Files
- `js/game.js`: the game (the board, turns, the friend's turn, Scuttle, the hint, the case, the win).
- `js/art.js`: reads the artist's drawings from `img/` (with stand-ins drawn in code, only for when the art can't load).
- `js/wins.js`: the win show. `js/sound.js`: soft chiptune sounds made in code, with haptics for the iPhone app.
- `js/friends.js`: drawings of a few friends for when the closet can't load. The cast comes from the Dress-Up Closet's `visit.js`.
- `img/`: the art. `beetles.json` lists the beetles, `covers.json` the hiding spots, the ground tiles and the forest-floor backdrops. New beetles drop straight in: add the drawing and a line in `beetles.json`. Then run `python tools/pack_art.py`: it writes `art-pack.json`, every drawing in one file, so the game opens with one download instead of one per beetle (`--check` says whether the pack is up to date; a changed drawing keeps its old look until the pack is rewritten). (The folder is `img/`, not `art/`, because the iPhone app build leaves `art/` folders out.)

The cover rotation lives at the top of `js/game.js` (`COVER_TURNS`, and `COVERS_MIXED` to try mixed covers).
