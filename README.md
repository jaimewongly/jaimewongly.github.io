# Double Bubble

A cute sliding-tile merge game for the browser, made with plain HTML, CSS and JavaScript.
Slide the tiles, bump two matching friends together, and they grow into the next one: a
tiny fry grows into a guppy, then a goldfish, a clownfish... all the way up to a shimmering
Rainbow Fish. Or switch to the bakery and grow a plain muffin into a birthday cupcake.

**Play it here: https://jaimewongly.github.io/fins-and-frosting/**

## How to play

- Swipe (phone) or use the arrow keys / WASD (computer) to slide every tile at once.
- Two matching tiles that bump together join into the next, fancier one, and you score its number.
- After each move a new little tile appears. Keep going until the board is full and nothing can join.
- Reach the **2048** tile to win, then keep going for even fancier ones if you like.
- **Undo** (or `U` / `Ctrl+Z`) takes back moves, as many as you need.
- Your board, score, best score, theme and the friends you've found are saved in your browser.

## Themes

- **Fishies:** Tiny Fry, Guppy, Neon Tetra, Goldfish, Clownfish, Blue Tang, Pufferfish,
  Angelfish, Koi, Betta, Rainbow Fish (2048), then Golden Koi (4096), Royal Fish (8192)
  and Starlight Fish (16384).
- **Cupcakes:** Plain Muffin, Vanilla Swirl, Strawberry Swirl, Sprinkle Swirl, Cherry Top,
  Chocolate Drip, Mint Choc Chip, Lemon Star, Blueberry Dream, Rainbow Swirl, Birthday Cupcake (2048),
  then Royal Cupcake (4096), Galaxy Cupcake (8192) and Unicorn Cupcake (16384).
- Past 16384 the last tile comes back with a new colour and a star in its name, so you can keep going forever.

Switching theme keeps your game: the same board just changes outfit.

### Adding a new theme (for example, photos)

Themes live in [`js/themes.js`](js/themes.js) (the pictures themselves are drawn in
[`js/stickers.js`](js/stickers.js)). Each theme is a list of tiles, one per level,
and each tile has a `name`, a `bg` (background colour) and `art` (any image URL). To make a
photo theme, put pictures in `images/photos/`, add an entry like the commented-out example at the
bottom of `themes.js` (with `fit: "cover"` so photos fill the tile), and add a button for it in
`index.html` next to the Fishies and Cupcakes buttons.

## Running it locally

Any static web server works, for example:

```
python -m http.server 8161
```

then open http://localhost:8161.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- All the fish and cupcakes are original sticker-style drawings made as SVG in code
  ([`js/stickers.js`](js/stickers.js)), each with a white sticker border; sounds are made on the fly
  with the browser's Web Audio synthesizer. Based on the classic sliding-tile number game idea.
