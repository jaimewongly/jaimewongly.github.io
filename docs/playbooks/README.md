# Playbooks: the known good way to do each recurring job

Why these exist: the biggest friction has been helpers doing a job we already know how to do in a new way of
their own (four new games once made their arcade covers with their own `tile.html` instead of the shared cover
tool, dropped off the contact sheet and drifted from the cover style). Each playbook is the agreed way. If you find
a better way, update the playbook in the same branch.

`CLAUDE.md` at the repo root is loaded into every session automatically and points here.

| Playbook | Covers |
|---|---|
| [launch-a-game.md](launch-a-game.md) | Building a game hidden, then launching it: games.js, town place, notice paper, What's new, museum sign, the hub's launch list |
| [covers-og-portfolio.md](covers-og-portfolio.md) | Arcade covers (covers.html only), share pictures (make_og.py only), portfolio cards, notice-board papers |
| [cache-and-versions.md](cache-and-versions.md) | sw.js CACHE, SHELL, ?v tags, the arcade's four games.js pages, bump scripts |
| [testing.md](testing.md) | Smoke robot, hooks.json win hooks, friends.py, the click-through, live check |
| [game-ui.md](game-ui.md) | Title plate, How to play, settings, win card, Admire it, haptics, icons, menu pages, dragging, notch |
| [wins.md](wins.md) | Win shows: length, 1.2 s grace and tap-to-skip, winfx.js, win cards |
| [sound-and-music.md](sound-and-music.md) | The output chain, loudness targets, measuring, phone audio, music |
| [cast-and-props.md](cast-and-props.md) | Cast drawings, sizes, the closet, outfits, visits, the prop collection |
| [clothes.md](clothes.md) | Drawing closet clothes: body anchors, layers, fit, why the favourites work, adding a garment |
| [art-review.md](art-review.md) | The Mr. Picky process: stand-ins, briefs, contact sheets of every option, second reviewer |
| [puzzles-and-words.md](puzzles-and-words.md) | Endless generators, one-answer checks, hand-made sets, word lists |
| [town-and-museum.md](town-and-museum.md) | Town places, rooms, museum halls, seasons |
| [sea-creatures.md](sea-creatures.md) | The 47 deep-sea friends of Trench Lights: the kit, natural shapes, tiers and zones, the odds, the review checklist |
| [plants.md](plants.md) | Drawing plants (the future Conservatory): the plant kit, the fern lessons, do and don't, the review checklist |
| [app-handoff.md](app-handoff.md) | Web first as the beta, then the app hand-off through cozy-arcade-app |
| [golf-and-racer.md](golf-and-racer.md) | Why the racer track recipe works, and the matching Teeny Golf world recipe |
| [DRIFT.md](DRIFT.md) | Where games still do the same job differently, with the fix and cheap checks |

Detailed game-specific recipes live beside the game: `racer/docs/`, `teeny-golf/docs/`.
