/* Jazz Jam: the Metal crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("metal", [
  { id: "heavy-velvet", col: "#ff7a6b", name: "Heavy Velvet", feel: "metal", bpm: 132, key: "Em", blurb: "the house band goes heavy",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 151, heavy: true, finale: true,
    motifs: [[[0, 1, 0], [1, 0.5, 1], [1.5, 0.5, 2], [2, 2, 3]], [[0, 0.5, 3], [0.5, 0.5, 2], [1, 1, 1], [2, 2, 0]]],
    sections: [
      [["Em", "Em", "CM", "DM"], "chug"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "chug", "head"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "chug", "head"],
      [["Em", "CM", "DM", "B7", "Em", "CM", "DM", "B7"], "chug2", "solo2"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "chug", "head"],
    ], end: "Em" },
  { id: "thunder-paws", col: "#ff5a6e", name: "Thunder Paws", feel: "shred", bpm: 184, key: "Em", blurb: "full metal, screaming guitars",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 173, heavy: 2, bright: true, finale: true,
    voice: { sax: "shred", trumpet: "shred" },
    motifs: [[[0, 1, 2], [1, 0.5, 3], [1.5, 0.5, 4], [2, 2, 5]], [[0, 0.5, 5], [0.5, 0.5, 4], [1, 1, 3], [2, 2, 2]]],
    sections: [
      [["Em", "Em", "Em", "Em"], "gallop"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "gallop", "head"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "blast", "head"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "gallop", "head"],
      [["Em", "Em", "Em", "Em", "CM", "CM", "B7", "B7"], "break"],
      [["Em", "CM", "DM", "B7", "Em", "CM", "DM", "B7"], "shredsolo", "solo"],
      [["DM", "EM", "F#m", "F#m", "DM", "EM", "C#7", "C#7"], "blast", "head"],
    ], end: "F#m" },
]);
