/* Two by Two - tile themes.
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
  // Rework mock: light, warm tiles on a sea-blue board, so no fish ever sits blue on blue. No lavender anywhere.
  // every tile a blue, one step deeper per level (Jaime, round 2); 12 to 14 turn to bright lagoon blues
  const FISH = [
    { name: "Starfish", bg: "hsl(196 78% 94%)" },
    { name: "Clownfish", bg: "hsl(198 76% 91%)" },
    { name: "Goldfish", bg: "hsl(200 75% 88%)" },
    { name: "Pufferfish", bg: "hsl(201 73% 85%)" },
    { name: "Betta", bg: "hsl(203 72% 82%)" },
    { name: "Sea Turtle", bg: "hsl(205 70% 79%)" },
    { name: "Jellyfish", bg: "hsl(207 68% 76%)" },
    { name: "Whale", bg: "hsl(209 67% 73%)" },
    { name: "Koi", bg: "hsl(210 65% 70%)" },
    { name: "Golden Koi", bg: "hsl(212 64% 67%)" },
    { name: "Rainbowfish", bg: "hsl(214 62% 64%)" },
    { name: "Whale Shark", bg: "#9de0ea" },
    { name: "Royal Fish", bg: "#86d4e6" },
  ];
  // round 3: one smooth warm ramp (cream, butter, peach, pink, tan), each step deeper, so the colours go in order
  const CAKES = [
    { name: "Plain Muffin", bg: "#fffaf0" },
    { name: "Vanilla Swirl", bg: "#fff3dc" },
    { name: "Strawberry Swirl", bg: "#ffecc6" },
    { name: "Sprinkle Swirl", bg: "#ffe3b4" },
    { name: "Cherry Top", bg: "#ffd9a8" },
    { name: "Chocolate Swirl", bg: "#ffcfa2" },
    { name: "Mint Chocolate Chip", bg: "#ffc4a0" },
    { name: "Lemon Star", bg: "#fdb8a0" },
    { name: "Blueberry Dream", bg: "#f6ad98" },
    { name: "Rainbow Swirl", bg: "#eda488" },
    { name: "Birthday Cupcake", bg: "#e39a74" },
    { name: "Royal Cupcake", bg: "#d99066" },
    { name: "Galaxy Cupcake", bg: "#cf865a" },
    { name: "Unicorn Cupcake", bg: "#c57c50" },
  ];

  // ---------- build themes ----------
  function build(defs, draw) {
    return defs.map((d, i) => { const art = draw[i](); return { name: d.name, bg: d.bg, art, mini: window.FF_STICKERS.mini(art), small: window.FF_STICKERS.mini(art, 0.55) }; });
  }

  const THEMES = {
    fish: {
      id: "fish", label: "Sea Friends", collection: "Your sea friends", newWord: "New friend",
      tiles: build(FISH, window.FF_STICKERS.fish),
      // past the last friend the Royal Fish stays himself, with a star on his name and a golden tile (no colour twist)
      starBgs: ["#ffe7a3", "#ffd98a", "#ffc978"],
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
    const last = list[list.length - 1], stars = Math.min(extra, 3), name = ["Shiny ", "Extra Shiny ", "Superstar "][stars - 1] + last.name;   // words, not star symbols (no emoji-like text)
    if (theme.starBgs) return { ...last, name, bg: theme.starBgs[stars - 1], hue: 0 };
    return { ...last, name, hue: extra * 50 };
  }

  window.FF_THEMES = THEMES;
  window.FF_tileFor = tileFor;
})();
