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
  { id: "saddle-shoe-jump", col: "#ffd45e", name: "Saddle Shoe Jump", feel: "rockabilly", bpm: 164, key: "Bb", blurb: "jump blues, honking sax and a walking bass",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 3041, tw: { riff: true },
    motifs: [[[0, 0.5, 3], [0.5, 1, 4], [2, 0.5, 3], [2.5, 0.5, 2], [3, 1, 3]], [[0.5, 0.5, 2], [1, 0.5, 3], [1.5, 0.5, 2], [2, 2, 0]]],
    sections: [
      [["Bb7", "Bb7", "Cm7 F7", "Bb7 F7"], "two"],
      [["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "G7", "Cm7", "F7", "Bb7", "Cm7 F7"], "walk", "head"],
      [["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "G7", "Cm7", "F7", "Bb7", "Cm7 F7"], "walk", "head"],
      [["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "G7", "Cm7", "F7", "Bb7", "Cm7 F7"], "walk", "solo2"],
      [["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "G7", "Cm7", "F7", "Bb7", "F7"], "walk", "head"],
    ], end: "Bb6" },
]);
