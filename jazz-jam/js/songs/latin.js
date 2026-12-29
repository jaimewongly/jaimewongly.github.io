/* Jazz Jam: the Latin crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("latin", [
  { id: "little-bossa", col: "#8fdc9a", name: "Little Bossa", feel: "bossa", bpm: 132, key: "C", blurb: "a gentle bossa nova",
    band: ["lion", "pepper", "leelee", "luigi"], lead: "sax", seed: 67,
    motifs: [[[0, 1.5, 2], [1.5, 1, 1], [2.5, 1.5, 0]], [[0.5, 0.5, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 2, 2]]],
    sections: [
      [["Cmaj7", "Cmaj7", "Dm7", "G7"], "bossa"],
      [["Cmaj7", "Cmaj7", "Dm7", "G7", "Em7", "A7", "Dm7", "G7", "Fmaj7", "Fm6", "Em7", "A7", "Dm7", "G7", "Cmaj7", "Cmaj7"], "bossa", "head"],
      [["Cmaj7", "Cmaj7", "Dm7", "G7", "Em7", "A7", "Dm7", "G7", "Fmaj7", "Fm6", "Em7", "A7", "Dm7", "G7", "Cmaj7", "Cmaj7"], "bossa", "head"],
    ], end: "Cmaj7" },
  { id: "rainy-window", col: "#7fd3c8", name: "Rainy Window", feel: "bossa", bpm: 136, key: "Am", blurb: "a minor bossa for a grey day",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 113,
    motifs: [[[0, 2, 3], [2, 0.5, 2], [2.5, 1.5, 1]], [[1, 0.5, 0], [1.5, 0.5, 1], [2, 2, 2]]],
    sections: [
      [["Am7", "Am7", "Bm7b5", "E7b9"], "bossa"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "solo2"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "solo2"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
    ], end: "Am6" },
]);
