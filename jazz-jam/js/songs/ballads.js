/* Jazz Jam: the Ballads crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("ballad", [
  { id: "velvet-chairs", col: "#c7a6f0", name: "Velvet Chairs", feel: "ballad", bpm: 70, key: "Eb", blurb: "a ballad, long held notes",
    band: ["lion", "pepper", "leelee", "luigi"], lead: "sax", seed: 41,
    motifs: [[[0, 1.5, 3], [1.5, 0.5, 2], [2, 2, 1]], [[0.5, 0.5, 0], [1, 0.5, 1], [1.5, 0.5, 2], [2, 2, 4]]],
    sections: [
      [["Ebmaj7", "Bb7"], "ballad"],
      [["Ebmaj7", "Cm7", "Fm7", "Bb7", "Gm7", "C7", "Fm7 Bb7", "Ebmaj7"], "ballad", "head"],
      [["Ebmaj7", "Cm7", "Fm7", "Bb7", "Gm7", "C7", "Fm7 Bb7", "Ebmaj7"], "ballad", "head"],
    ], end: "Ebmaj7" },
  { id: "midnight-navy", col: "#8fc6f0", name: "Midnight Navy", feel: "ballad", bpm: 80, key: "F", blurb: "a soft trumpet ballad",
    band: ["lion", "pepper", "leelee", "snowpig"], lead: "trumpet", seed: 83,
    motifs: [[[0, 2, 2], [2, 1, 3], [3, 1, 1]], [[0, 1, 0], [1, 1, 1], [2, 2, 3]]],
    sections: [
      [["Gm7", "C7"], "ballad"],
      [["Fmaj7", "D7", "Gm7", "C7", "Am7", "D7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Bbm6", "Am7", "D7", "Gm7", "C7", "Fmaj7", "C7"], "ballad", "head"],
      [["Fmaj7", "D7", "Gm7", "C7", "Am7", "D7", "Gm7 C7", "Fmaj7"], "ballad", "head"],
    ], end: "Fmaj7" },
  { id: "teacup-waltz", col: "#ffd45e", name: "Teacup Waltz", feel: "waltz", bpm: 144, bpb: 3, key: "Bb", blurb: "a jazz waltz, one two three",
    band: ["lion", "pepper", "leelee", "luigi"], lead: "sax", seed: 97,
    motifs: [[[0, 1, 2], [1, 1, 3], [2, 1, 1]], [[0, 2, 2], [2, 1, 0]]],
    sections: [
      [["Cm7", "F7", "Cm7", "F7"], "waltz2"],
      [["Bbmaj7", "Bbmaj7", "Cm7", "F7", "Dm7", "G7", "Cm7", "F7", "Ebmaj7", "Ebm6", "Dm7", "G7", "Cm7", "F7", "Bbmaj7", "F7"], "waltz", "head"],
      [["Bbmaj7", "Bbmaj7", "Cm7", "F7", "Dm7", "G7", "Cm7", "F7", "Ebmaj7", "Ebm6", "Dm7", "G7", "Cm7", "F7", "Bbmaj7", "F7"], "waltz", "solo"],
      [["Bbmaj7", "Bbmaj7", "Cm7", "F7", "Dm7", "G7", "Cm7", "F7", "Ebmaj7", "Ebm6", "Dm7", "G7", "Cm7", "F7", "Bbmaj7", "F7"], "waltz", "head"],
    ], end: "Bbmaj7" },
]);
