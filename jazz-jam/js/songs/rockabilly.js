/* Jazz Jam: the Rockabilly crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("rockabilly", [
  { id: "pompadour-bop", col: "#8fc6f0", name: "Pompadour Bop", feel: "rockabilly", bpm: 168, key: "E", blurb: "rockabilly, Lion slapping the bass",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 141, voice: { trumpet: "twang" },
    motifs: [[[0, 0.5, 2], [0.5, 0.5, 3], [1, 1, 4], [2, 0.5, 3], [2.5, 1.5, 2]], [[0, 1, 4], [1, 0.5, 3], [1.5, 0.5, 2], [2, 2, 0]]],
    sections: [
      [["E7", "E7", "E7", "E7"], "slap"],
      [["E7", "E7", "E7", "E7", "A7", "A7", "E7", "E7", "B7", "A7", "E7", "B7"], "slap", "head"],
      [["E7", "E7", "E7", "E7", "A7", "A7", "E7", "E7", "B7", "A7", "E7", "B7"], "slap", "head"],
      [["E7", "E7", "E7", "E7", "A7", "A7", "E7", "E7", "B7", "A7", "E7", "B7"], "slap", "solo2"],
      [["E7", "E7", "E7", "E7", "A7", "A7", "E7", "E7", "B7", "A7", "E7", "B7"], "slap", "head"],
    ], end: "E6" },
]);
