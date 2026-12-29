/* Jazz Jam: the Emo crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("emo", [
  { id: "porch-light", col: "#c7a6f0", name: "Porch Light, Left On", feel: "emo", bpm: 156, key: "D", blurb: "emo: twinkly guitars, then loud",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 181, compose: "emo", bright: true,
    sections: [
      [["Gmaj7", "A6", "F#m7", "Bm7"], "intro"],
      [["Gmaj7", "A6", "F#m7", "Bm7", "Gmaj7", "A6", "F#m7", "Bm7"], "verse", "head"],
      [["GM", "DM", "Bm", "AM", "GM", "DM", "Em", "AM"], "chorus", "head"],
      [["Gmaj7", "A6", "F#m7", "Bm7", "Gmaj7", "A6", "F#m7", "Bm7"], "verse", "head"],
      [["GM", "DM", "Bm", "AM", "GM", "DM", "Em", "AM"], "chorus", "head"],
      [["Em7", "F#m7", "Gmaj7", "A6"], "odd"],
      [["Bm7", "Gmaj7", "Dmaj7", "A6"], "hush"],
      [["GM", "DM", "Bm", "AM", "GM", "DM", "Em", "AM"], "big", "head"],
    ], end: "Dmaj7" },
]);
