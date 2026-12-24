# Dress-Up Closet

Dress up the arcade friends in new colours of the things they already wear. Tumble's overalls, Capy's lei and head fruit, Baba's cap, Skunky's cookie and more.

Play: https://jaimewongly.github.io/dress-up/

- Pick a friend, pick a piece, tap a tile. Everything saves by itself.
- Choices are kept in the browser under `cozy.wardrobe`, so the arcade games can show them later (no game reads it yet).
- Four wallpapers: Rosette, Trellis, Sprig and the house stripes.

## How it's made

- Every friend is drawn by their own game's code. `tools/gen.html` runs that code (from the sibling game folders) and writes `js/cast.js`. Open it in Chrome with `--allow-file-access-from-files` and copy the output.
- Swappable colours are `@tokens@` in the drawings; swappable parts (head fruit, held sock, cookie, dim sum) are `@HAT@` / `@ITEM@` markers.
- `js/closet.js` holds each friend's pieces and options. The first option is always the usual look.
- `tools/wallpapers.py` makes the wallpaper tiles in `css/style.css`. `tools/sheet.html` is a phone sheet of every friend's swaps; `tools/og.html` makes `og-image.jpg`.
