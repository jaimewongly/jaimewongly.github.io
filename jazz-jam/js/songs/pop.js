/* Jazz Jam: the Pop crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("pop", [
  { id: "glitter-paws", col: "#ff8fd6", name: "Glitter Paws", feel: "pop", bpm: 116, key: "C", blurb: "a bright pop song, synths and claps",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", seed: 181, punch: true, voice: { sax: "synth", trumpet: "synth" },
    // the tune, as scale degrees of the key (0 the tonic at C4, 7 the octave): [beat, beats, degree] per bar, by part
    tune: {
      verse: [
        [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1, 4], [3, 0.5, 3], [3.5, 0.5, 2]],
        [[0, 1.5, 1], [1.5, 0.5, 0], [2, 2, -2]],
        [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 3], [2, 0.5, 4], [2.5, 0.5, 5], [3, 1, 4]],
        [[0, 1, 2], [1, 1, 1], [2, 2, -1]],
        [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1, 4], [3, 0.5, 5], [3.5, 0.5, 4]],
        [[0, 1.5, 3], [1.5, 0.5, 2], [2, 2, 0]],
        [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 3], [2, 0.5, 4], [2.5, 0.5, 5], [3, 1, 4]],
        [[0, 1, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 2, 4]],
      ],
      pre: [
        [[0, 0.5, 1], [0.5, 0.5, 3], [1, 1, 5], [2, 0.5, 3], [2.5, 1.5, 1]],
        [[0, 0.5, 2], [0.5, 0.5, 4], [1, 1, 6], [2, 0.5, 4], [2.5, 1.5, 2]],
        [[0, 0.5, 3], [0.5, 0.5, 5], [1, 1, 7], [2, 0.5, 5], [2.5, 1.5, 3]],
        [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 6], [2, 2, 8]],
      ],
      hook: [
        [[0, 0.5, 7], [0.5, 0.5, 7], [1, 0.5, 8], [1.5, 1, 9], [2.5, 0.5, 8], [3, 1, 7]],
        [[0, 0.5, 6], [0.5, 0.5, 6], [1, 0.5, 7], [1.5, 1, 8], [2.5, 0.5, 7], [3, 1, 6]],
        [[0, 0.5, 5], [0.5, 0.5, 5], [1, 0.5, 6], [1.5, 1, 7], [2.5, 0.5, 9], [3, 1, 8]],
        [[0, 2.5, 7], [2.5, 0.5, 6], [3, 0.5, 5], [3.5, 0.5, 4]],
        null, null, null,
        [[0, 0.5, 3], [0.5, 0.5, 4], [1, 1, 5], [2, 2, 7]],
      ],
    },
    sections: [
      [["CM", "GM", "Am", "FM"], "popintro"],
      [["Am", "FM", "CM", "GM", "Am", "FM", "CM", "GM"], "popverse", "verse"],
      [["Dm", "Em", "FM", "GM"], "poplift", "pre"],
      [["CM", "GM", "Am", "FM", "CM", "GM", "Am", "FM"], "popchorus", "hook"],
      [["Am", "FM", "CM", "GM"], "popverse", "verse"],
      [["Dm", "Em", "FM", "GM"], "poplift", "pre"],
      [["CM", "GM", "Am", "FM", "CM", "GM", "Am", "FM"], "popchorus", "hook"],
    ], end: "CM" },
]);
