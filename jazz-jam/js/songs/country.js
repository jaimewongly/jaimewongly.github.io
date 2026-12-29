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
]);
