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

/* ---------- Night-Light Lullaby: a ballad written out bar by bar (compose: "blLull") ----------
 * A slow lullaby in G: Leelee's celesta rocking in triplets like a music box, soft strings, the brushes, and Luigi's
 * sax singing the tune low and gentle. The song's bl field: bl.tonic (the midi of the tune's degree 0) and bl.tunes,
 * one list of notes a bar: [beat, beats, degree, sharp?]. A section is [chords, style, tune]. The sounds are the
 * bl... kinds in music.js (BL_VOICES). No dice anywhere: the song is the same on every play. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: this song waits for the new one)
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const deg = (bl, g, sh) => bl.tonic + MAJ[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0);
  const tonesUp = (c, lo, n) => E.pool(c, lo, lo + 30, []).slice(0, n);
  // the celesta's rocking triplets: up the chord on one beat, back down on the next
  const ROCK = [[0, 1, 2], [3, 2, 1], [0, 1, 2], [3, 2, 1]];

  function lullBar(x) {
    const { bar, add, note, st, song } = x, bl = song.bl, s = bar.style, i = bar.i;
    const chAt = (a) => bar.ch[Math.min(bar.ch.length - 1, Math.floor(a))];
    const c0 = bar.ch[0], c2 = bar.ch[2] || c0;
    const R = E.near(c0.root, st.prev == null ? 43 : st.prev, 40, 50), R2 = E.near(c2.root, R, 40, 50);
    const nR = E.near(x.next.root, R2, 40, 50);
    st.prev = R2;
    const up = (base, iv) => { let m = base + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R2 ? up(R2, 7) : nR > R2 ? nR - 1 : nR + 1;
    const n = (a, d, m, easy, o) => note(a, d, m, Object.assign({ easy: !!easy }, o || {}));
    const cel = (a, m, v, o) => add(a, "blCelesta", Object.assign({ m: m > 91 ? m - 12 : m, v }, o || {}));

    if (s === "end") {
      n(0, 8, R, 1, { hold: true, last: true });
      tonesUp(c0, 67, 6).forEach((m, k) => cel(k * 0.333, m, 0.9 - k * 0.06, { ring: 2.4 }));
      cel(2.2, deg(bl, 7), 0.7, { ring: 3 });
      tonesUp(c0, 55, 4).forEach((m) => add(0, "blStrings", { m, d: 7, v: 0.9 }));
      add(0, "lead", { m: deg(bl, 2), d: 6, inst: "sax", v: 0.8 });
      add(0, "swish", { v: 0.8, d: 4 });
      return;
    }

    // ----- Lion's bass (the chart): a slow rocking root and fifth, a soft step into the next chord -----
    if (s === "intro" && i === 0) { /* the celesta alone */ }
    else if (s === "tag") { n(0, 3, R, 1, { hold: true }); n(3, 1, up(R, 7), 1); }
    else if (bar.ch[2] !== bar.ch[0] && bar.ch[2]) { n(0, 1.5, R, 1); n(1.5, 0.5, up(R, 7)); n(2, 1, R2, 1); n(3, 1, up(R2, 7), 1); }
    else if (i % 2 === 0) { n(0, 2, R, 1, { hold: true }); n(2, 1, up(R, 7), 1); n(3, 1, appr); }
    else { n(0, 1.5, R, 1); n(1.5, 0.5, up(R, c0.q.tones[1])); n(2, 1, up(R, 7), 1); n(3, 1, appr, 1); }

    // ----- the celesta, the strings, the brushes -----
    const soft = s === "intro" ? 0.75 : 0.55;
    ROCK.forEach((idx, b) => { const p = tonesUp(chAt(b), s === "B" ? 72 : 67, 4); idx.forEach((k, j) => cel(b + j / 3, p[k], (j === 0 ? 1 : 0.7) * soft, { pan: -0.25 + j * 0.1 })); });
    if (s !== "intro") {
      [[0, chAt(0)], [2, chAt(2)]].forEach(([a, c]) => tonesUp(c, 55, 3).forEach((m, k) => add(a, "blStrings", { m, d: 2, v: 0.85, pan: 0.15 + k * 0.1, g: s === "tag" ? 0 : 1 })));
      [0, 1, 2, 3].forEach((a) => add(a, "swish", { v: 0.5, d: 1, g: 1 }));
      [1, 3].forEach((a) => add(a, "tap", { v: 0.3, g: 2 }));
    }
    if (s === "tag" && i === 1) [3, 3.333, 3.667].forEach((a, j) => cel(a, deg(bl, 9 - j * 2), 0.6));

    // ----- the tune: Luigi's sax, and the celesta joining it an octave up later on -----
    if (bar.part && bl.tunes[bar.part]) {
      const t = bl.tunes[bar.part], line = (t[i % t.length] || []);
      line.forEach(([a, d, g, sh]) => {
        const m = deg(bl, g, sh);
        add(a, "lead", { m, d: d * 0.95, inst: "sax", v: 0.9 });
        if (s === "B" || s === "A2") cel(a, m + 12, 0.5, { pan: 0.2, g: s === "B" ? 2 : 1, ring: 1.8 });
      });
      // the celesta answers where the tune holds a long note
      if (s === "B" && line.length && line[line.length - 1][0] + line[line.length - 1][1] >= 3.5 && line[line.length - 1][1] >= 2) {
        const p = tonesUp(chAt(3), 79, 4); [3, 3.333, 3.667].forEach((a, j) => cel(a, p[3 - j], 0.5));
      }
    }
  }
  S.writer("blLull", lullBar);

  JJ_SONGS.add("ballad", [
    // a lullaby: a music-box celesta rocking in threes, soft strings, a sleepy sax
    { id: "night-light-lullaby", col: "#a8c8f0", name: "Night-Light Lullaby", feel: "ballad", bpm: 72, key: "G", blurb: "a lullaby, celesta and a sleepy sax",
      band: ["lion", "pepper", "leelee", "luigi"], lead: "sax", seed: 5113, compose: "blLull",
      bl: { tonic: 67, tunes: {
        A: [
          [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 0]],
          [[0, 1.5, 1], [1.5, 0.5, 2], [2, 2, 4]],
          [[0, 1, 7], [1, 1, 6], [2, 1.5, 4], [3.5, 0.5, 2]],
          [[0, 3, 3], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 1.5, 6], [1.5, 0.5, 4], [2, 2, 2]],
          [[0, 1, 2], [1, 1, 4], [2, 2, 5]],
          [[0, 1.5, 4], [1.5, 0.5, 3], [2, 1, 1], [3, 1, -1]],
          [[0, 4, 0]],
        ],
        B: [
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 2, 2]],
          [[0, 1.5, 4], [1.5, 0.5, 3], [2, 2, 1]],
          [[0, 1, 0], [1, 1, 2], [2, 1.5, 4], [3.5, 0.5, 5]],
          [[0, 3, 6]],
          [[0, 1.5, 7], [1.5, 0.5, 6], [2, 1, 4], [3, 1, 1]],
          [[0, 2, 3, 1], [2, 1, 2], [3, 1, 1]],
          [[0, 1.5, 4], [1.5, 0.5, 3], [2, 2, 0]],
          [[0, 2, -1], [2, 1, 1], [3, 1, 3]],
        ] } },
      sections: [
        [["Gmaj7", "Gmaj7"], "intro"],
        [["Gmaj7", "Em7", "Am7", "D7", "Gmaj7", "Cmaj7", "Am7 D7", "Gmaj7"], "A", "A"],
        [["Cmaj7", "Bm7", "Am7", "Gmaj7", "Em7", "A7", "Am7", "D7"], "B", "B"],
        [["Gmaj7", "Em7", "Am7", "D7"], "A2", "A"],
        [["Cmaj7", "Cm6"], "tag"],
      ], end: "Gmaj7" },
  ]);
})();
