/* Jazz Jam: the Latin crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("latin", [
  { id: "little-bossa", col: "#8fdc9a", name: "Little Bossa", feel: "bossa", bpm: 132, key: "C", blurb: "a gentle bossa nova",
    band: ["lion", "pepper", "leelee", "luigi"], lead: "sax", seed: 67,
    motifs: [[[0, 1.5, 2], [1.5, 1, 1], [2.5, 1.5, 0]], [[0.5, 0.5, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 2, 2]]],
    sections: [
      [["Cmaj7", "Cmaj7", "Dm7", "G7"], "bossa"],
      [["Cmaj7", "Cmaj7", "Dm7", "G7", "Em7", "A7", "Dm7", "G7", "Fmaj7", "Fm6", "Em7", "A7", "Dm7", "G7", "Cmaj7", "Cmaj7"], "bossa", "head"],
      [["Cmaj7", "Cmaj7", "Dm7", "G7", "Em7", "A7", "Dm7", "G7", "Fmaj7", "Fm6", "Em7", "A7", "Dm7", "G7", "Cmaj7", "Cmaj7"], "bossa", "head"],
    ], end: "Cmaj7" },
  { id: "rainy-window", col: "#7fd3c8", name: "Rainy Window", feel: "bossa", bpm: 136, key: "Am", blurb: "a minor bossa for a grey day",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 113,
    motifs: [[[0, 2, 3], [2, 0.5, 2], [2.5, 1.5, 1]], [[1, 0.5, 0], [1.5, 0.5, 1], [2, 2, 2]]],
    sections: [
      [["Am7", "Am7", "Bm7b5", "E7b9"], "bossa"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "solo2"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "solo2"],
      [["Am7", "Am7", "Dm7", "Dm7", "Bm7b5", "E7b9", "Am7", "E7b9"], "bossa", "head"],
    ], end: "Am6" },
]);

/* ---------- the second wave of Latin songs: Mango Mambo and Rose Petal Cha-Cha ----------
 * Written out bar by bar by this file's own writer (compose: "laLatin"), from each song's la field:
 *   la.groove  "mambo" (a tumbao bass, piano montuno, congas, timbales and the mambo bell, a horn section) or
 *              "chacha" (the cha-cha-cha bass, guiro and bell, a charanga flute and violins)
 *   la.tonic   the midi of the tune's degree 0;  la.mode  "M" or "m";  la.shift  an octave shift per tune
 *   la.tunes   the tunes by name, one list of notes a bar: [beat, beats, degree, sharp?]
 * A section is [chords, style, tune, { lead }]. The sounds are the la... kinds in music.js (LA_VOICES), plus the
 * band's own piano, clave, shaker and horns. No dice anywhere: each song is the same on every play. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const deg = (la, g, sh) => la.tonic + SCALE[la.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0);
  const tuneBar = (la, name, i) => { const t = la.tunes[name]; return ((t && t[i % t.length]) || []).map(([a, d, g, sh]) => [a, d, deg(la, g, sh) + ((la.shift && la.shift[name]) || 0)]); };
  const fifthOf = (R) => (R + 7 <= 55 ? R + 7 : R - 5);
  const apprTo = (nR, from) => (nR === from ? fifthOf(nR) : nR > from ? nR - 1 : nR + 1);
  // the chord's tones from lo upward, n of them
  const tonesUp = (c, lo, n) => E.pool(c, lo, lo + 30, []).slice(0, n);

  // ---------- the percussion ----------
  const conga = (add, a, hit, o) => add(a, "laConga", Object.assign({ hit, v: 1 }, o || {}));
  // the conga tumbao: heel, tip, slap, tip, heel, tip, then two open tones (the second on the tumba)
  function tumbao(add, v, g) {
    [[0, "heel", 0.6], [0.5, "tip", 0.5], [1, "slap", 0.9], [1.5, "tip", 0.5], [2, "heel", 0.6], [2.5, "tip", 0.5], [3, "open", 1], [3.5, "open", 0.95, 1]]
      .forEach(([a, hit, vv, lo]) => conga(add, a, hit, Object.assign({ v: vv * v, lo: lo || 0 }, g ? { g } : {})));
  }
  // son clave, 2-3: the two side, then the three side
  const clave = (add, bi, v, g) => (bi % 2 === 0 ? [1, 2] : [0, 1.5, 3]).forEach((a) => add(a, "clave", Object.assign({ v }, g ? { g } : {})));
  // the cascara on the timbale shell, a two-bar figure
  const CASCARA = [[0, 1, 1.5, 2.5, 3.5], [0, 1, 2, 2.5, 3.5]];
  const cascara = (add, bi, v, g) => CASCARA[bi % 2].forEach((a) => add(a, "laTimbale", Object.assign({ hit: "shell", v: a % 1 ? 0.7 * v : v }, g ? { g } : {})));
  // the mambo bell: quarters, the mouth on one and three
  const bell = (add, v, g) => [0, 1, 2, 3].forEach((a) => add(a, "laCowbell", Object.assign({ hit: a % 2 ? "heel" : "open", v: (a % 2 ? 0.75 : 1) * v }, g ? { g } : {})));
  // a timbale fill down the drums into the next part
  const fill = (add, from, v) => { for (let a = from, j = 0; a < 4; a += 0.25, j++) add(a, "laTimbale", { lo: j % 3 === 2 ? 1 : 0, v: (0.6 + j * 0.04) * v }); };
  // the bongo martillo: eighths, the finger and thumb, the open tones near the end
  const martillo = (add, v, g) => [[0, 0, "tip"], [0.5, 0, "tip"], [1, 0, "open"], [1.5, 0, "tip"], [2, 0, "tip"], [2.5, 0, "tip"], [3, 1, "open"], [3.5, 0, "open"]]
    .forEach(([a, lo, hit]) => add(a, "laBongo", Object.assign({ hit, lo, v: (hit === "open" ? 1 : 0.7) * v }, g ? { g } : {})));

  // ---------- the piano ----------
  // the montuno: a two-bar syncopated figure, the top note in octaves and the chord's inner notes between, its last
  // push leaning into the next chord
  const MONT = [[[0, 1], [0.5, 0], [1.5, 1], [2, 0], [3, 1], [3.5, 0]], [[0.5, 1], [1, 0], [2, 1], [2.5, 0], [3.5, 1]]];
  function montuno(add, chAt, next, i, v, g, lo) {
    MONT[i % 2].forEach(([a, top], j) => {
      const c = i % 2 === 1 && a >= 3.5 ? next : chAt(a), p = tonesUp(c, lo, 4), o = g ? { g } : {};
      const m = p[(j + i) % 3];
      if (top) { add(a, "piano", Object.assign({ m, d: 0.4, v: 0.8 * v }, o)); add(a + 0.006, "piano", Object.assign({ m: m + 12 <= 88 ? m + 12 : m - 12, d: 0.4, v: 0.7 * v }, o)); }
      else tonesUp(c, m + 1, 2).forEach((n, k) => add(a + k * 0.006, "piano", Object.assign({ m: n, d: 0.35, v: 0.5 * v }, o)));
    });
  }
  // the cha-cha piano: soft block chords on one, the and of two, and the cha-cha on four
  function chachaPiano(add, chAt, next, v, g) {
    [[0, 0.45], [1.5, 0.45], [3, 0.4], [3.5, 0.4]].forEach(([a, d]) => {
      const c = a >= 3.5 ? next : chAt(a);
      tonesUp(c, 60, 4).forEach((m, k) => add(a + k * 0.008, "piano", Object.assign({ m, d, v: (a === 0 ? 0.62 : 0.5) * v }, g ? { g } : {})));
    });
  }

  function latinBar(x) {
    const { bar, add, note, st, song, bi } = x, la = song.la, s = bar.style, i = bar.i, cha = la.groove === "chacha";
    const chAt = (a) => bar.ch[Math.min(bar.ch.length - 1, Math.floor(a))];
    const c0 = bar.ch[0], c2 = bar.ch[2] || c0;
    const R = E.near(c0.root, st.prev == null ? 45 : st.prev, 40, 50), R2 = E.near(c2.root, R, 40, 50);
    const nR = E.near(x.next.root, R2, 40, 50);
    st.prev = R2;
    const n = (a, d, m, easy, o) => note(a, d, m, Object.assign({ easy: !!easy }, o || {}));
    const horn = (a, d, m, inst, v, o) => add(a, "lead", Object.assign({ m, d, inst, v }, o || {}));

    if (s === "end") {
      n(0, 8, R, 1, { hold: true, last: true });
      add(0, "laTimbale", { v: 1.1 }); add(0.02, "laTimbale", { lo: 1, v: 1 }); add(0, "crash2", { v: 0.8 });
      tonesUp(c0, 55, 6).forEach((m, k) => add(k * 0.01, "piano", { m, d: 6, v: 0.7 }));
      if (cha) {
        add(0, "laFlute", { m: la.tonic + 12, d: 6, v: 1 });
        tonesUp(c0, 65, 4).forEach((m) => add(0, "laViolin", { m, d: 6, a: 0.3, v: 0.8 }));
        add(0, "laGuiro", { d: 1.5, v: 0.8 }); conga(add, 0, "open", { lo: 1 });
      } else {
        horn(0, 6, la.tonic + 12, "trumpet", 1); horn(0, 6, E.under(c0, la.tonic + 12), "sax", 0.8);
        [0, 0.25, 0.5].forEach((a, j) => conga(add, a, "open", { lo: j === 2 ? 1 : 0 }));
      }
      return;
    }

    // ----- Lion's bass (the chart) -----
    if (cha) {
      // the cha-cha-cha: root, the fifth on three, then the "cha-cha" on four and its and, into the next bar
      const f2 = fifthOf(R2), ap = apprTo(nR, R2), hold = s === "str" || s === "intro";
      if (s === "intro" && i < 2) { /* the guiro and the bell start it alone */ }
      else if (i % 4 === 1) { n(0, 1.5, R, 1); n(1.5, 0.5, R); n(2, 1, f2, 1); n(3, 1, ap, 1); }
      else if (i % 4 === 3) { n(0, 1, R, 1); n(1, 1, R + c0.q.tones[1] <= 55 ? R + c0.q.tones[1] : R + c0.q.tones[1] - 12, 1); n(2, 1, f2, 1); n(3, 0.5, R2); n(3.5, 0.5, ap); }
      else { n(0, 2, R, 1, hold ? { hold: true } : {}); n(2, 1, f2, 1); n(3, 0.5, R2); n(3.5, 0.5, ap); }
    } else {
      // the tumbao: the and of two and the four, the four leaning on the next chord
      const f1 = fifthOf(R), oct = R + 12 <= 55 ? R + 12 : f1;
      if (s === "intro" && i < 2) { /* the congas and the piano start it */ }
      else if (i % 4 === 0) { n(0, 1.5, R, 1); n(1.5, 1.5, f1); n(3, 1, nR, 1); }
      else if (i % 4 === 1) { n(1.5, 1.5, f1); n(3, 1, nR, 1); }
      else if (i % 4 === 2) { n(0, 1, R, 1); n(1, 0.5, oct); n(1.5, 1.5, f1); n(3, 1, nR, 1); }
      else { n(1.5, 1, f1); n(2.5, 0.5, R); n(3, 0.5, nR, 1); n(3.5, 0.5, apprTo(nR, R)); }
    }

    // ----- the percussion and the piano -----
    const lastBar = (bars) => i % bars === bars - 1;
    if (cha) {
      const guiro = (v, g) => [0, 1, 2, 3].forEach((a) => { add(a, "laGuiro", Object.assign({ d: 0.4, v }, g ? { g } : {})); add(a + 0.5, "laGuiro", Object.assign({ d: 0.12, rate: 60, v: 0.7 * v }, g ? { g } : {})); });
      guiro(s === "brk" ? 1 : 0.85);
      bell(add, s === "intro" ? 0.7 : 0.8, s === "intro" ? 0 : 1);
      if (!(s === "intro" && i < 2)) {
        chachaPiano(add, chAt, x.next, s === "brk" ? 1 : 0.85);
        [[1, "slap", 0.7], [3, "open", 0.85], [3.5, "open", 0.85, 1]].forEach(([a, hit, v, lo]) => conga(add, a, hit, { v, lo: lo || 0, g: s === "brk" ? 0 : 1 }));
        for (let j = 0; j < 8; j++) add(j * 0.5, "shaker", { v: j % 2 ? 0.6 : 0.9, g: 2 });
      }
      if (s === "brk") { martillo(add, 0.9); tumbao(add, 0.8); if (i === 3) fill(add, 2.5, 1); }
      if (s === "big") { add(0, "crash2", { v: i % 4 === 0 ? 0.6 : 0.3, g: 3 }); martillo(add, 0.6, 3); }
      if ((s === "cha" || s === "str" || s === "big") && lastBar(8)) fill(add, 3, 0.8);
      if (s === "intro" && i === 3) fill(add, 3, 0.8);
      // the violins: long chords under the tune, and the tune itself an octave under the flute in the big part
      if (s === "str" || s === "big" || (s === "cha" && bar.si === 2)) {
        [[0, 2, chAt(0)], [2, 2, chAt(2)]].forEach(([a, d, c]) => tonesUp(c, 62, 3).forEach((m, k) => add(a, "laViolin", { m, d: d * 0.98, a: 0.25, v: 0.6, pan: 0.2 + k * 0.12, g: s === "str" ? 0 : 1 })));
      }
    } else {
      if (s === "intro") {
        tumbao(add, 1); clave(add, bi, 0.8);
        if (i >= 1) montuno(add, chAt, x.next, i, 0.9, 0, 64);
        if (i >= 2) cascara(add, bi, 0.9);
        if (i === 3) fill(add, 2.5, 1);
      } else {
        tumbao(add, s === "brk" ? 1.05 : 0.9);
        montuno(add, chAt, x.next, i, s === "brk" ? 1 : 0.85, 0, 64);
        if (s === "big" || s === "mambo") montuno(add, chAt, x.next, i, 0.45, 3, 76);
        clave(add, bi, 0.6, 1);
        if (s === "mambo" || s === "big" || s === "vamp") { bell(add, 1); add(0, "crash2", { v: i % 4 === 0 ? 0.6 : 0.25, g: 2 }); }
        else cascara(add, bi, 0.85);
        if (s === "brk") { martillo(add, 1); [0, 2].forEach((a) => add(a, "laTimbale", { lo: 1, v: 0.5 })); }
        if (s === "brk" && i === 3) fill(add, 2, 1.1);
        else if (lastBar(8) || (s === "vamp" && lastBar(4))) fill(add, 3, 0.9);
        else if (lastBar(4)) [3.5].forEach((a) => add(a, "laTimbale", { v: 0.8 }));
        for (let j = 0; j < 4; j++) add(j + 0.5, "shaker", { v: 0.6, g: 3 });
      }
      // the vamp: the horns punch the and of two and the and of four
      if (s === "vamp") [1.5, 3.5].forEach((a) => { const c = a >= 3.5 ? x.next : chAt(a), top = tonesUp(c, 74, 3); horn(a, 0.4, top[1], "trumpet", 0.9); horn(a, 0.4, top[0], "sax", 0.7); });
    }

    // ----- the tune -----
    if (bar.part && la.tunes[bar.part]) {
      const lead = (bar.o && bar.o.lead) || song.lead, big = s === "big";
      tuneBar(la, bar.part, i).forEach(([a, d, m]) => {
        const c = chAt(a);
        if (cha) {
          if (lead === "sax") {
            add(a, "laFlute", { m, d: d * 0.94, v: 1 });
            if (big) add(a, "laViolin", { m: m - 12, d: d * 0.94, a: 0.05, v: 0.75, pan: 0.3 });
          } else horn(a, d * 0.94, m, "trumpet", 1);
        } else if (s === "mambo") {   // the horn section: the trumpet on top, the sax a third under, staccato
          horn(a, d * 0.75, m, "trumpet", 1); horn(a, d * 0.75, E.under(c, m), "sax", 0.8);
          horn(a, d * 0.75, m - 12, "sax", 0.45, { g: 3 });
        } else {
          horn(a, d * 0.92, m, lead, 1);
          if (s === "main2" || big) horn(a, d * 0.92, E.under(c, m), lead === "sax" ? "trumpet" : "sax", 0.6, { g: big ? 0 : 2 });
        }
      });
    }
  }
  S.writer("laLatin", latinBar);

  const GM_A = ["Gm", "Cm", "D7", "Gm", "EbM", "Cm", "D7", "D7"];
  JJ_SONGS.add("latin", [
    // a mambo for a crowded dance floor: congas, the montuno, the bell, and the horns riffing
    { id: "mango-mambo", col: "#ffad5c", name: "Mango Mambo", feel: "pop", bpm: 184, key: "Gm", blurb: "a hot mambo, congas and a horn section",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 5101, compose: "laLatin",
      la: { groove: "mambo", tonic: 67, mode: "m", tunes: {
        A: [
          [[0.5, 0.5, 4], [1, 0.5, 4], [1.5, 1, 5], [2.5, 0.5, 4], [3, 1, 2]],
          [[0, 1.5, 3], [1.5, 0.5, 2], [2, 0.5, 3], [2.5, 1.5, 5]],
          [[0, 1, 4], [1, 0.5, 6, 1], [1.5, 0.5, 4], [2, 1, 3], [3, 1, 1]],
          [[0, 3, 2], [3.5, 0.5, 4]],
          [[0, 0.5, 7], [0.5, 1, 6], [1.5, 0.5, 4], [2, 1, 6], [3, 1, 4]],
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 1, 3], [3, 0.5, 2], [3.5, 0.5, 3]],
          [[0, 1, 4], [1, 1, 6, 1], [2, 1, 8], [3, 1, 7]],
          [[0, 3, 6, 1], [3, 0.5, 4], [3.5, 0.5, 6, 1]],
        ],
        B: [
          [[0, 1.5, 3], [1.5, 0.5, 2], [2, 2, 0]],
          [[0, 0.5, -1], [0.5, 0.5, 0], [1, 1, 1], [2, 1, 2], [3, 1, 3]],
          [[0, 2, 4], [2, 0.5, 3], [2.5, 1.5, 2]],
          [[0, 1, 0], [1, 0.5, 2], [1.5, 0.5, 4], [2, 2, 5]],
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 1, 3], [3, 1, 1]],
          [[0, 1, 6, 1], [1, 1, 4], [2, 1, 1], [3, 1, -1, 1]],
          [[0, 2.5, 0], [3, 0.5, 2], [3.5, 0.5, 4]],
          [[0, 1, 6, 1], [1, 1, 4], [2, 2, 1]],
        ],
        M: [
          [[0, 0.5, 7], [0.5, 0.5, 7], [1.5, 0.5, 6], [2, 0.5, 4], [3, 0.5, 2], [3.5, 0.5, 4]],
          [[0.5, 0.5, 5], [1, 0.5, 3], [1.5, 1, 5], [3, 1, 7]],
          [[0, 0.5, 8], [0.5, 0.5, 8], [1.5, 0.5, 6, 1], [2, 0.5, 4], [3, 0.5, 1], [3.5, 0.5, 4]],
          [[0, 1.5, 7], [2, 0.5, 4], [2.5, 0.5, 6], [3, 1, 7]],
          [[0, 0.5, 7], [0.5, 0.5, 7], [1.5, 0.5, 6], [2, 0.5, 4], [3, 0.5, 2], [3.5, 0.5, 4]],
          [[0.5, 0.5, 5], [1, 0.5, 3], [1.5, 1, 5], [3, 1, 7]],
          [[0, 0.5, 8], [0.5, 0.5, 6, 1], [1, 0.5, 4], [1.5, 0.5, 1], [2, 0.5, 4], [2.5, 0.5, 6, 1], [3, 1, 8]],
          [[0, 0.5, 9], [0.5, 0.5, 8], [1, 0.5, 6, 1], [1.5, 1, 4], [3, 0.5, 6, 1], [3.5, 0.5, 8]],
        ] } },
      sections: [
        [["Gm", "Cm", "D7", "Gm"], "intro"],
        [GM_A, "main", "A"],
        [GM_A, "main2", "A"],
        [["Cm", "F7", "BbM", "EbM", "Am7b5", "D7", "Gm", "D7"], "main", "B", { lead: "sax" }],
        [["Gm", "Cm", "D7", "Gm", "Gm", "Cm", "D7", "D7"], "mambo", "M"],
        [["Gm", "Cm", "D7", "Gm"], "brk"],
        [["Gm", "Cm", "D7", "D7"], "vamp"],
        [GM_A, "big", "A"],
      ], end: "Gm" },
    // a slow, romantic cha-cha-cha: a flute and violins, the guiro, the cha-cha on four
    { id: "rose-petal-cha-cha", col: "#ff9fb2", name: "Rose Petal Cha-Cha", feel: "pop", bpm: 120, key: "F", blurb: "a romantic cha-cha, flute and violins",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 5107, compose: "laLatin",
      la: { groove: "chacha", tonic: 77, mode: "M", shift: { B: -12 }, tunes: {
        A: [
          [[0, 1.5, 2], [1.5, 0.5, 1], [2, 1, 2], [3, 0.5, 4], [3.5, 0.5, 2]],
          [[0, 2, 1], [2, 1, -2], [3, 0.5, 0], [3.5, 0.5, 1]],
          [[0, 1.5, 3], [1.5, 0.5, 2], [2, 1, 1], [3, 0.5, -1], [3.5, 0.5, 1]],
          [[0, 3, -1], [3, 0.5, -3], [3.5, 0.5, -2]],
          [[0, 1.5, -1], [1.5, 0.5, 0], [2, 1, 2], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 2, 5], [2, 0.5, 4], [2.5, 0.5, 3], [3, 1, 2]],
          [[0, 1, 1], [1, 1, 3], [2, 1, 2], [3, 1, -1]],
          [[0, 3.5, 0]],
        ],
        B: [
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 2, 2]],
          [[0, 1.5, 5, -1], [1.5, 0.5, 4], [2, 2, 3]],
          [[0, 1, 2], [1, 1, 4], [2, 1.5, 6], [3.5, 0.5, 7]],
          [[0, 3, 7, 1], [3, 0.5, 6], [3.5, 0.5, 5]],
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 1, 3], [3, 1, 1]],
          [[0, 2, 2], [2, 1, 3], [3, 1, 6]],
          [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 0]],
          [[0, 2, -1], [2, 0.5, 1], [2.5, 0.5, 2], [3, 1, 4]],
        ] } },
      sections: [
        [["Gm7", "C7", "Gm7", "C7"], "intro"],
        [["Fmaj7", "Dm7", "Gm7", "C7", "Am7", "D7", "Gm7 C7", "Fmaj7"], "cha", "A"],
        [["Fmaj7", "Dm7", "Gm7", "C7", "Am7", "D7", "Gm7 C7", "Fmaj7"], "cha", "A"],
        [["Bbmaj7", "Bbm6", "Am7", "D7", "Gm7", "C7", "Fmaj7", "C7"], "str", "B", { lead: "trumpet" }],
        [["Fmaj7", "Dm7", "Gm7", "C7"], "brk"],
        [["Fmaj7", "Dm7", "Gm7", "C7", "Am7", "D7", "Gm7 C7", "Fmaj7"], "big", "A"],
      ], end: "Fmaj7" },
  ]);
})();
