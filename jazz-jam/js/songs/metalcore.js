/* Jazz Jam: the Metalcore crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("metalcore", [
  { id: "claws-and-halos", col: "#ff5a6e", name: "Claws and Halos", feel: "core", bpm: 172, key: "Dm", blurb: "metalcore: chugs, a big chorus, a breakdown",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 191, compose: "core", heavy: 2, bright: true, finale: true,
    sections: [
      [["Dm", "Dm", "Dm", "Dm"], "riff", "head"],
      [["Dm", "Dm", "Dm", "Dm", "Dm", "Dm", "Dm", "Dm"], "riff"],
      [["BbM", "CM", "Dm", "AM"], "pre"],
      [["BbM", "FM", "CM", "Dm", "BbM", "FM", "CM", "CM"], "chorus", "head"],
      [["Dm", "Dm", "Dm", "Dm"], "riff"],
      [["BbM", "FM", "CM", "Dm", "BbM", "FM", "CM", "CM"], "chorus", "head"],
      [["Dm", "Dm", "Dm", "Dm", "Dm", "Dm", "Dm", "Dm"], "breakdown"],
      [["BbM", "FM", "CM", "Dm", "BbM", "FM", "CM", "Dm"], "big", "head"],
    ], end: "Dm" },
]);
