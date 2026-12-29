/* Jazz Jam: the Idol Pop crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 * Every song here is written out bar by bar (compose "idol": ipBar in songs.js, its sounds the "ip" voices in
 * music.js): a hook-heavy chorus, a rhythmic bridge on the chopped synth, an EDM build that stops dead before the
 * drop, a key change near the end, and a change of style or two along the way. */
JJ_SONGS.add("idol", [
  // Strawberry Wink: bright and cute. D major, 128; bells, a trap bridge, a dance-break drop, then up a half step.
  { id: "strawberry-wink", col: "#ff9fb2", name: "Strawberry Wink", feel: "pop", bpm: 128, key: "D", blurb: "bells, claps and a dance break",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 621, compose: "idol", punch: true, spark: "bell",
    tune: {
      verse: [
        [[0, 0.5, 4], [0.5, 0.5, 2], [1, 0.5, 4], [1.5, 0.5, 2], [2, 1, 4], [3, 0.5, 5], [3.5, 0.5, 4]],
        [[0, 1, 2], [1, 0.5, 1], [1.5, 1.5, -2], [3.5, 0.5, -1]],
        [[0, 0.5, 4], [0.5, 0.5, 3], [1, 0.5, 4], [1.5, 0.5, 3], [2, 1, 4], [3, 0.5, 5], [3.5, 0.5, 6]],
        [[0, 2, 7], [2.5, 0.5, 6], [3, 1, 4]],
        null,
        [[0, 1, 5], [1, 0.5, 4], [1.5, 1, 2], [2.5, 0.5, 4], [3, 1, 5]],
        [[0, 0.5, 5], [0.5, 0.5, 5], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 1, 5]],
        [[0, 1, 6], [1, 1, 4], [2, 2, 6]],
      ],
      pre: [
        [[0, 1, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1, 4], [3, 1, 3]],
        [[0, 1, 2], [1, 0.5, 3], [1.5, 0.5, 4], [2, 1, 5], [3, 1, 4]],
        [[0, 1, 3], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 6], [3, 1, 5]],
        [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 6], [1.5, 0.5, 7], [2, 2, 8]],
      ],
      hook: [
        [[0, 0.5, 7], [0.5, 0.5, 7], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 10], [3, 1, 9]],
        [[0, 0.5, 8], [0.5, 0.5, 8], [1, 0.5, 9], [1.5, 0.5, 8], [2, 2, 6]],
        [[0, 0.5, 6], [0.5, 0.5, 6], [1, 0.5, 8], [1.5, 0.5, 6], [2, 1, 9], [3, 1, 8]],
        [[0, 2.5, 7], [2.5, 0.5, 9], [3, 0.5, 8], [3.5, 0.5, 7]],
        null, null,
        [[0, 0.5, 7], [0.5, 0.5, 7], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 11], [3, 1, 9]],
        [[0, 3, 7]],
      ],
      rap: [
        [[0, 0.25, 5], [0.25, 0.25, 5], [0.5, 0.5, 7], [1, 0.5, 5], [1.5, 0.5, 4], [2, 0.25, 5], [2.25, 0.25, 5], [2.5, 0.5, 7], [3, 1, 9]],
        [[0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 5], [2, 0.5, 4], [2.5, 0.5, 2], [3, 0.5, 3], [3.5, 0.5, 4]],
        [[0, 0.25, 5], [0.25, 0.25, 5], [0.5, 0.5, 7], [1, 0.5, 5], [1.5, 0.5, 4], [2, 0.25, 5], [2.25, 0.25, 5], [2.5, 0.5, 9], [3, 1, 10]],
        [[0, 0.5, 9], [0.5, 0.5, 7], [1, 0.5, 5], [1.5, 0.5, 4], [2, 2, 3]],
      ],
      drop: [
        [[0, 0.75, 7], [0.75, 0.75, 9], [1.5, 0.5, 7], [2, 0.5, 11], [2.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 9]],
        [[0, 0.75, 7], [0.75, 0.75, 9], [1.5, 0.5, 7], [2, 1, 5], [3, 1, 4]],
        [[0, 0.75, 7], [0.75, 0.75, 9], [1.5, 0.5, 7], [2, 0.5, 10], [2.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 9]],
        [[0, 0.75, 8], [0.75, 0.75, 9], [1.5, 0.5, 8], [2, 2, 6]],
      ],
    },
    sections: [
      [["DM", "BM"], "intro"],
      [["DM", "Bm", "GM", "AM", "DM", "Bm", "GM", "AM"], "verse", "verse"],
      [["Em7", "F#m7", "Gmaj7", "A7"], "pre", "pre"],
      [["GM", "AM", "F#m", "Bm", "GM", "AM", "DM", "DM"], "hook", "hook"],
      [["Bm", "GM", "Bm", "GM"], "rap", "rap", { v: "chop", lead: "trumpet" }],
      [["Em7", "F#m7", "GM", "AM"], "build"],
      [["DM", "Bm", "GM", "AM"], "drop", "drop", { v: "chop" }],
      [["AbM", "BbM", "Gm", "Cm", "AbM", "BbM", "EbM", "EbM"], "hook", "hook", { up: 1 }],
    ], end: "EbM" },
]);
