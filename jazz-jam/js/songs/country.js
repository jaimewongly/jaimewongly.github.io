/* Jazz Jam: the Country crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("country", [
  { id: "boots-and-bluebells", col: "#ffd45e", name: "Boots and Bluebells", feel: "country", bpm: 124, key: "G", blurb: "a country two-step, boots on",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", seed: 163, voice: { sax: "fiddle", trumpet: "fiddle" },
    motifs: [[[0, 1.5, 2], [1.5, 0.5, 3], [2, 2, 4]], [[0, 1, 4], [1, 1, 3], [2, 2, 2]]],
    sections: [
      [["GM", "GM", "CM", "GM"], "boom"],
      [["GM", "GM", "CM", "CM", "DM", "DM", "GM", "GM"], "boom", "head"],
      [["CM", "CM", "GM", "GM", "DM", "DM", "GM", "D7"], "boom", "head"],
      [["GM", "GM", "CM", "CM", "DM", "DM", "GM", "D7"], "boom", "solo"],
      [["GM", "GM", "CM", "CM", "DM", "DM", "GM", "GM"], "boom", "head"],
    ], end: "G6" },
  { id: "sawdust-two-step", col: "#ffad5c", name: "Sawdust Two-Step", feel: "twshuffle", bpm: 112, key: "A", blurb: "a honky-tonk shuffle, fiddle and pedal steel",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 3011, voice: { sax: "fiddle", trumpet: "twSteel" }, tw: { steel: true },
    motifs: [[[0, 1, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1.5, 2], [3.5, 0.5, 1]], [[0, 0.5, 3], [0.5, 0.5, 2], [1, 1, 1], [2, 2, 0]]],
    sections: [
      [["AM", "AM", "E7", "E7"], "boom"],
      [["AM", "AM", "DM", "DM", "EM", "E7", "AM", "AM"], "boom", "head"],
      [["DM", "DM", "AM", "F#m", "B7", "B7", "E7", "E7"], "boom", "head"],
      [["AM", "AM", "DM", "DM", "EM", "E7", "AM", "E7"], "boom", "solo2"],
      [["AM", "AM", "DM", "DM", "EM", "E7", "AM", "AM"], "boom", "head"],
    ], end: "A6" },
]);
