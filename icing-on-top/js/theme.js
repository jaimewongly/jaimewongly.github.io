/* Icing on Top: the LOOK in one swappable file (art direction to be picked by Jaime; swap this file and js/art.js).
 * Sugar colours (the puzzle's colours), the cakes' base colours, and the house paints the drawings use.
 * The puzzle logic only reads `sugars` (id, c, word) and each cake's `bases` (c = the top, side = its side in 3/4). */
window.ICING_THEME = {
  sugars: [
    { id: "blush", c: "#f4b4c1", word: "Blush" },
    { id: "rose", c: "#d9718c", word: "Rose" },
    { id: "pist", c: "#a3c683", word: "Pistachio" },
    { id: "berry", c: "#a3365a", word: "Berry" },
    { id: "navy", c: "#3d4a78", word: "Midnight" },
    { id: "gold", c: "#dca64a", word: "Gilded" },
    { id: "cream", c: "#fbf0dc", word: "Vanilla" },
  ],
  bases: {
    round: [{ c: "#f8d6da", side: "#eab5bd" }, { c: "#f6e8cf", side: "#e3cca4" }, { c: "#d3e5bf", side: "#b5cf9c" }],
    heart: [{ c: "#f8d6da", side: "#eab5bd" }, { c: "#f6e8cf", side: "#e3cca4" }],
    tart: [{ c: "#f6dc9e", side: "#d59c50" }, { c: "#f3d2d6", side: "#d59c50" }],
    cookie: [{ c: "#e3b673", side: "#c99554" }],
  },
  paint: {
    ink: "#7a4e32", text: "#5a4636", paper: "#fffaf3", cream: "#fbf0dc",
    berry: "#a3365a", navy: "#33406b", navyD: "#28325a",
    gold: "#d9a84a", goldL: "#ecca7e", goldD: "#b88a3e", marble: "#efe9e2", vein: "#ddd2c6",
    glass: "#e4efed", glare: "#f7fbf9", pastry: "#e6b366", pastryLine: "#d29a4c", chip: "#cf9b58",
    candles: ["#a3365a", "#a3c683", "#f4b4c1"], piping: { light: "#a3365a", dark: "#fbf0dc" },
  },
};
