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

  // The pictures are drawn in js/stickers.js; here are the names and tile colours.
  // Fish tiles go from pale shallows to deep ocean, one smooth step per level.
  const FISH = [
    { name: "Tiny Fry", bg: "hsl(188 62% 94%)" },
    { name: "Guppy", bg: "hsl(191 61% 90%)" },
    { name: "Neon Tetra", bg: "hsl(194 60% 86%)" },
    { name: "Goldfish", bg: "hsl(197 59% 82%)" },
    { name: "Clownfish", bg: "hsl(200 58% 79%)" },
    { name: "Blue Tang", bg: "hsl(203 57% 75%)" },
    { name: "Pufferfish", bg: "hsl(206 56% 71%)" },
    { name: "Sunfish", bg: "hsl(210 56% 67%)" },
    { name: "Koi", bg: "hsl(213 55% 63%)" },
    { name: "Betta", bg: "hsl(216 54% 59%)" },
    { name: "Rainbow Fish", bg: "hsl(219 53% 56%)" },
    { name: "Golden Koi", bg: "hsl(222 52% 52%)" },
    { name: "Royal Fish", bg: "hsl(225 51% 48%)" },
    { name: "Starlight Fish", bg: "hsl(228 50% 44%)" },
  ];
  const CAKES = [
    { name: "Plain Muffin", bg: "#fff7ec" },
    { name: "Vanilla Swirl", bg: "#fff1e2" },
    { name: "Strawberry Swirl", bg: "#ffebee" },
    { name: "Sprinkle Swirl", bg: "#ffe3ea" },
    { name: "Cherry Top", bg: "#ffdbe4" },
    { name: "Chocolate Swirl", bg: "#fbd3dc" },
    { name: "Mint Chocolate Chip", bg: "#ecdff9" },
    { name: "Lemon Star", bg: "#e2dcfa" },
    { name: "Blueberry Dream", bg: "#d6e7fc" },
    { name: "Rainbow Swirl", bg: "#d2f2e6" },
    { name: "Birthday Cupcake", bg: "#fff3c4" },
    { name: "Royal Cupcake", bg: "#ffe7a6" },
    { name: "Galaxy Cupcake", bg: "#efe3ff" },
    { name: "Unicorn Cupcake", bg: "#e3f4ff" },
  ];

  // ---------- build themes ----------
  function build(defs, draw) {
    return defs.map((d, i) => { const art = draw[i](); return { name: d.name, bg: d.bg, art, mini: window.FF_STICKERS.mini(art), small: window.FF_STICKERS.mini(art, 0.55) }; });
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
