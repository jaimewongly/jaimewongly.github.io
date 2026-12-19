/* Double Bubble - tile themes.
 *
 * A theme is a list of tiles, one per level: level 1 is the "2" tile, level 2 is "4",
 * level 11 is "2048", and so on. Each tile has:
 *   name  - what the tile is called ("Clownfish")
 *   art   - an image URL (a drawn SVG here, but a photo like "images/photos/3.jpg" works too)
 *   bg    - the tile's background (any CSS colour or gradient)
 * Optional theme settings: fit: "cover" makes photos fill the whole tile.
 * Levels past the end of the list reuse the last tile with a colour twist.
 *
 * To add a photo theme later, see the example at the bottom of this file.
 */
(function () {
  "use strict";

  // The pictures are drawn in js/stickers.js (sticker style); here are the names and tile colours.
  const FISH = [
    { name: "Tiny Fry", bg: "#e6f8fb" },
    { name: "Guppy", bg: "#d3f1f7" },
    { name: "Neon Tetra", bg: "#bde9f4" },
    { name: "Goldfish", bg: "#a6dfef" },
    { name: "Clownfish", bg: "#8fd4ea" },
    { name: "Blue Tang", bg: "#7ac6e6" },
    { name: "Pufferfish", bg: "#70b9e3" },
    { name: "Angelfish", bg: "#7da5e4" },
    { name: "Koi", bg: "#8b93de" },
    { name: "Betta", bg: "#a184d8" },
    { name: "Rainbow Fish", bg: "linear-gradient(135deg,#ffd1e8 0%,#ffe9a8 30%,#c8f5c8 55%,#b8e4ff 78%,#dcc8ff 100%)" },
    { name: "Golden Koi", bg: "linear-gradient(135deg,#ffe8a3,#ffc96b)" },
    { name: "Royal Fish", bg: "linear-gradient(135deg,#ffc2e2,#c9b5ff)" },
    { name: "Starlight Fish", bg: "linear-gradient(135deg,#5a5fc4,#a77fe0)" },
  ];
  const CAKES = [
    { name: "Plain Muffin", bg: "#fff6ea" },
    { name: "Vanilla Swirl", bg: "#fff0de" },
    { name: "Strawberry Swirl", bg: "#ffe9ec" },
    { name: "Sprinkle Swirl", bg: "#ffe0e8" },
    { name: "Cherry Top", bg: "#ffd8e2" },
    { name: "Chocolate Drip", bg: "#fbcfd9" },
    { name: "Mint Choc Chip", bg: "#e6d8f7" },
    { name: "Lemon Star", bg: "#dcd6f9" },
    { name: "Blueberry Dream", bg: "#cfe2fb" },
    { name: "Rainbow Swirl", bg: "#c9f0e2" },
    { name: "Birthday Cupcake", bg: "linear-gradient(135deg,#ffd1e8 0%,#ffe9a8 30%,#c8f5c8 55%,#b8e4ff 78%,#dcc8ff 100%)" },
    { name: "Royal Cupcake", bg: "linear-gradient(135deg,#ffe8a3,#ffc96b)" },
    { name: "Galaxy Cupcake", bg: "linear-gradient(135deg,#ffc2e2,#c9b5ff)" },
    { name: "Unicorn Cupcake", bg: "linear-gradient(135deg,#c9efff,#ffd6ec)" },
  ];

  // ---------- build themes ----------
  function build(defs, draw) {
    return defs.map((d, i) => ({ name: d.name, bg: d.bg, art: draw[i]() }));
  }

  const THEMES = {
    fish: {
      id: "fish", label: "Fishies", collection: "Your fish tank", newWord: "New fish",
      tiles: build(FISH, window.FF_STICKERS.fish),
    },
    cupcake: {
      id: "cupcake", label: "Cupcakes", collection: "Your bakery", newWord: "New cupcake",
      tiles: build(CAKES, window.FF_STICKERS.cupcake),
    },
    /* A photo theme would look like this (put the pictures in images/photos/):
    photo: {
      id: "photo", label: "Photos", collection: "Your album", newWord: "New photo", fit: "cover",
      tiles: [
        { name: "Photo 1", bg: "#fff", art: "images/photos/1.jpg" },
        { name: "Photo 2", bg: "#fff", art: "images/photos/2.jpg" },
        // ...one per level, up to 2048 (11 photos) or more
      ],
    },
    */
  };

  // tile for a level (1 = "2"); levels past the list reuse the last tile with a hue twist
  function tileFor(theme, level) {
    const list = theme.tiles;
    if (level <= list.length) return { ...list[level - 1], hue: 0 };
    const extra = level - list.length;
    return { ...list[list.length - 1], name: list[list.length - 1].name + " " + "★".repeat(Math.min(extra, 3)), hue: extra * 50 };
  }

  window.FF_THEMES = THEMES;
  window.FF_tileFor = tileFor;
})();
