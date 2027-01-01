# Pyrotechnics: art notes

The board art is the approved mock "chain-art12", ported to `js/art.js` (`window.ART`). The finale's fireworks
drawing is on its own in `js/finale-art.js` (`window.FINALE`: `bloom`, `comet`), so it can be swapped alone.

- `art.js` draws in reference units (one board square = 42); `game.js` scales the canvas so 42 units = one square.
- The SVG pieces (pads, tubes, match, clouds, the Sunville strip) become images once per scale (`ART.setScale`).
- The Sunville strip is the real town art (`arcade/js/town-art.js`, `TOWN_ART.BUILDINGS`) recoloured at load by `tf()`.
- Tray chips and the help sheet pictures are inline SVG from `ART.chipSvg(kind, count, spent, selected)`.
- Shell kinds: 0 ring, 1 cross, 2 willow, 3 spinner (Medium and Hard only).
