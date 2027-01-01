# Chain Reaction: art hand-off

All drawing lives in `js/art.js` (`window.ART`); `game.js` only calls it. Swap the file, keep the names.
Everything draws flat colour in CSS pixels on a canvas context; no gradients, gleam or glow strokes.
Shell types: 0 ring (red), 1 cross (teal), 2 willow (gold), 3 spinner (purple, Medium and Hard only).

| Call | Draws |
|---|---|
| `backdrop(c, W, H)` -> townTop | dusk sky bands, stars, the Sunville strip along the bottom; returns the y where the town starts (the finale fills the sky above it) |
| `plate(c, x, y, w, h)`, `cell(c, x, y, s)` | the board plate and one night-sky square |
| `wash(c, x, y, s, colour, alpha)` | tint on one square: ONLY for the shell being placed or just placed |
| `dots(c, x, y, s, [colours], alpha)` | faint reach dots for every other shell; several colours sit side by side, never blended |
| `cloud(c, cx, cy, s)` | a blocker (clouds only) |
| `mortar(c, x, y, s, {type, lit, fizz, pulse})` | the ONE tube body for empty and loaded mortars (empty = open dark mouth, no mark). `lit`: bright gold outline (will light). `fizz`: small fizzled mark (not reached), drawn at full opacity. `pulse`: hint ring |
| `matchPost(c, x, y, s, lit)`, `fuse(...)`, `link(...)` | the Start match post under the board, the glowing fuse up into the first mortar, dotted chain links |
| `shellIcon(c, type, cx, cy, r)` | a shell |
| `bloom(c, x, y, R, p, kind, seed, palette)` | a flat firework bloom at life p (0..1); kind 0 ring, 1 cross, 2 willow, 3 spinner, 4 all-round |
| `comet(c, x0, y0, x1, y1, p, colour, width)` | a spark flying between two points |
| `shellSvg(type, px)`, `patternSvg(type, px)` | tray icons: the shell, and its tiny 5x5 spread diagram |
| `TYPE_COL`, `TYPE_NAME`, `FIRE` | shell colours, names, the five bloom colours (red, gold, teal, pink, purple) |
