/* Jazz Jam: the Metalcore crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("metalcore", [
  { id: "claws-and-halos", col: "#ff5a6e", name: "Claws and Halos", feel: "core", bpm: 172, key: "Dm", blurb: "chugs, a big chorus, a breakdown",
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

/* ---------- the second wave of metalcore songs: Clockwork Lullaby and Candlelit Machine ----------
 * Dark and gothic: a choir and cold synths over the chugs, little industrial glitches, huge breakdowns and a big sung
 * chorus. Written out bar by bar by this file's own writer (compose: "hvCore"), from each song's hv field: hv.tonic
 * (the midi of the tune's degree 0), hv.mode, the riffs ([beat, beats, semitones over the low root, open?] for the
 * guitars, [beat, beats, semitones, hold?] for Lion, cry for the screams) and the tunes [beat, beats, degree, sharp?]. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  // every scream in this file goes through here, asked for by kind (rah, yeah, grr, eek, hah, rawr): the one place to
  // re-point when the new scream voice lands
  const scream = (add, a, kind, o) => add(a, "ecScream", Object.assign({ scream: kind, set: "metalcore", v: 1 }, o || {}));   // kind: yell shout low high short long (the sound is music.js SCREAM)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const tune = (hv, line) => (line || []).map(([a, d, g, sh]) => [a, d, hv.tonic + SCALE[hv.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0)]);
  const sing = (add, ch, hv, line, voice, v, o, harm) => {
    const ln = tune(hv, line);
    E.line(add, ln, voice, v, o || {});
    if (harm) E.line(add, ln.map(([a, d, m]) => [a, d, E.under(ch, m)]), voice, v * 0.7, Object.assign({}, o || {}, { side: 1 }, harm === true ? {} : { g: harm }));
  };

  function hvCoreBar(x) {
    const { bar, ch, next, add, note, song } = x, s = bar.style, i = bar.i, hv = song.hv, T = ch.q.tones;
    const R = 40 + (((ch.root - 40) % 12) + 12) % 12, nR = 40 + (((next.root - 40) % 12) + 12) % 12;
    const up = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const tri = [R + 12, R + 12 + T[1], R + 19];
    if (s === "end") {
      note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecChug", { m: R, d: 6, open: 1, v: 1.15 }); add(0, "ecKick", { v: 1 }); add(0, "crash2", { v: 1 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 7 });
      tri.forEach((m) => add(0, "hvChoir", { m: m + 12, d: 6, vow: "a", v: 0.8 }));
      add(0.5, "squeal", { m: 78, d: 5, v: 0.7 }); scream(add, 0.25, "long", { hold: 1.6 });
      return;
    }
    const lock = (pat, cries) => {   // the guitars, the kick and Lion all on the same hits
      pat.g.forEach(([a, d, iv, open]) => { add(a, "ecChug", { m: R + iv, d, open: open || 0, v: open ? 1 : 0.85 }); add(a, "ecKick", { v: open ? 0.75 : 0.55 }); });
      pat.b.forEach(([a, d, iv, hold]) => note(a, d, up(iv), hold ? { hold: true } : {}));
      if (cries) (pat.cry || []).forEach(([a, kind, g]) => scream(add, a, kind, g ? { g } : {}));
    };
    const glitch = (a, g) => add(a, "hvGlitch", Object.assign({ n: 8, f: 1600 + (i % 3) * 500, v: 0.9 }, g ? { g } : {}));
    if (s === "intro") {
      if (hv.introKind === "box") {
        // a music box in the dark: a soft high synth arpeggio, a choir under it, then the band crashes in
        const p = E.pool(ch, 76, 92);
        [0, 1, 2, 3, 2, 1, 2, 4].forEach((k, j) => add(j * 0.5, "hvSynth", { m: p[Math.min(p.length - 1, k)], d: 0.45, open: 6000, v: 0.55, pan: j % 2 ? 0.3 : -0.3 }));
        tri.forEach((m, j) => add(j * 0.01, "hvChoir", { m: m + 12, d: 3.9, vow: "u", v: 0.7 }));
        if (i >= 2) { note(0, 2, up(0), { hold: true }); note(2.5, 1, up(7)); }
        if (i === 3) { for (let j = 0; j < 8; j++) add(2 + j * 0.25, "tom", { v: 0.5 + j * 0.06, p: j }); glitch(3.5); }
      } else {
        // a machine starting up: a cold synth sequence in sixteenths, glitches, then the chugs and a four-on-the-floor
        [0, 12, 7, 12, 0, 12, 10, 7, 0, 12, 7, 12, 15, 12, 10, 7].forEach((iv, j) => add(j * 0.25, "hvSynth", { m: R + 24 + iv, d: 0.22, open: 2500 + j * 150, v: j % 4 ? 0.5 : 0.75, pan: j % 2 ? 0.35 : -0.35 }));
        if (i % 2 === 1) glitch(3);
        if (i >= 2) { [0, 1, 2, 3].forEach((b) => add(b, "ecKick", { v: 0.75 })); add(0, "ecChug", { m: R, d: 1.5, open: 1, v: 1 }); add(0, "crash2", { v: 0.7 }); note(0, 1.5, up(0)); note(2, 1, up(0)); note(3, 1, up(hv.introStep || 3)); }
        add(0, "hvChoir", { m: R + 24, d: 3.9, vow: "o", v: 0.5, g: 2 });
      }
      return;
    }
    if (s === "riff") {
      const pat = hv.riffs[(bar.si > 2 ? hv.order2 : hv.order)[i % 4]];
      lock(pat, true);
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.7 }); add(b + 0.5, "chh", { v: 0.45 }); }
      add(0, "crash2", { v: i % 4 === 0 ? 0.9 : 0.5 });
      if (i % 4 === 0) add(0, "hvSynth", { m: R + 36, d: 1, open: 5000, v: 0.7 });
      if (i % 4 === 3) glitch(3.5, 2);
      add(0, "hvChoir", { m: R + 12, d: 3.9, vow: "o", v: 0.55, g: 3 });
      if (i % 2 === 1) for (let j = 0; j < 4; j++) add(j + 0.5, "hvSynth", { m: R + 31 - (j % 2) * 7, d: 0.3, open: 3500, v: 0.4, g: 4, pan: 0.4 });
    } else if (s === "pre") {
      lock({ g: [[0, 1.5, 0, 1], [1.5, 1, 0, 1], [2.5, 0.5, 0, 1], [3, 1, 0, 1]], b: [[0, 1.5, 0], [1.5, 1, 0], [2.5, 0.5, 0], [3, 1, 0]] });
      if (i === 3) scream(add, 3, "shout");
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 })); add(0, "crash2", { v: 0.8 });
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.5 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "tom", { v: 0.8 + j * 0.02, p: j });
      tri.forEach((m) => add(0, "hvChoir", { m: m + 12, d: 3.9, vow: "a", v: 0.6 + i * 0.1 }));
      sing(add, ch, hv, hv.pre[i], "harm", 0.85, { slide: 1 }, true);
    } else if (s === "chorus" || s === "big") {
      // the sung chorus: big open chords ringing, the double kick, the choir and two leads soaring over it
      [[0, 1.5, 1], [1.5, 0.5, 0.8], [2, 1.5, 1], [3.5, 0.5, 0.8]].forEach(([a, d, v]) => add(a, "ecChug", { m: R, d, open: 1, v }));
      note(0, 1, R); note(1, 1, R); note(2, 1, up(12)); note(3, 0.5, up(7)); note(3.5, 0.5, nR === R ? up(12) : nR > R ? nR - 1 : nR + 1);
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecKick", { v: 0.5 });
      for (let j = 0; j < 8; j++) add(j * 0.5 + 0.25, "ecKick", { v: 0.4, g: 3 });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      add(0, "crash2", { v: i % 4 === 0 ? 0.95 : 0.6 });
      for (let j = 0; j < 8; j++) add(j * 0.5, "ride", { v: j % 2 ? 0.45 : 0.7 });
      if (i % 4 === 3) for (let j = 0; j < 4; j++) add(3 + j * 0.25, "tom", { v: 0.8, p: 1 + j * 2 });
      tri.forEach((m, j) => add(j * 0.01, "hvChoir", { m: m + 12, d: 3.9, vow: "a", v: 0.85, pan: (j - 1) * 0.35 }));
      E.pool(ch, 72, 96).slice(0, 4).concat(E.pool(ch, 72, 96).slice(1, 3).reverse()).concat(E.pool(ch, 72, 96).slice(0, 2))
        .forEach((m, j) => add(j * 0.5, "hvSynth", { m, d: 0.4, open: 4500, v: 0.4, g: 2, pan: j % 2 ? 0.4 : -0.4 }));
      sing(add, ch, hv, hv.chorus[i], "harm", 1, { slide: 1 }, true);
      if (s === "big") { sing(add, ch, hv, hv.chorus[i].map(([a, d, g, sh]) => [a, d, g - 7, sh]), "harm", 0.5, { g: 4, side: 2 }); tri.forEach((m) => add(0, "hvChoir", { m: m + 24, d: 3.9, vow: "a", v: 0.5, g: 3 })); }
      if (i === 7 && s === "chorus") scream(add, 3, "yell");
    } else if (s === "breakdown") {
      const pat = hv.bd[i];
      lock(pat, true);
      pat.g.forEach(([a, d, , open]) => { if (open && d >= 0.75) add(a, "crash2", { v: 0.6 }); if (open && a === 0) add(a, "tom", { v: 0.6, p: 7 }); });
      add(2, "ecSnare", { v: 1.05 });   // half time: the snare on three
      for (let b = 0; b < 4; b++) add(b, "chh", { v: 0.6, g: 3 });
      if (pat.glitch != null) glitch(pat.glitch);
      add(0, "hvChoir", { m: R + 12, d: 3.9, vow: "u", v: 0.7, g: 2 });
      if (i >= 4) add(0, "hvSynth", { m: R + 24, d: 3.5, open: 1200, v: 0.6, g: 4 });
      if (pat.fill) for (let j = 0; j < 4; j++) add(2.5 + j * 0.25, "tom", { v: 0.85, p: 1 + j * 2 });
    } else if (s === "hush") {
      // the eye of the storm: the choir and a slow synth, Lion alone, the lead quiet
      tri.forEach((m, j) => add(j * 0.01, "hvChoir", { m: m + 12, d: 3.9, vow: "o", v: 0.75 }));
      const p = E.pool(ch, 68, 90);
      for (let j = 0; j < 8; j++) add(j * 0.5, "hvSynth", { m: p[[0, 2, 1, 3, 2, 4, 3, 1][j] % p.length], d: 0.45, open: 3200, v: 0.45, pan: j % 2 ? 0.35 : -0.35 });
      note(0, 2, up(0), { hold: true }); note(2.5, 0.5, up(7)); note(3, 1, up(12));
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.35 }); add(0, "ecKick", { v: 0.55 });
      if (i === 3) { for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.4 + j * 0.08 }); glitch(1); }
      sing(add, ch, hv, hv.chorus[i], "clean", 0.95);
    }
  }
  S.writer("hvCore", hvCoreBar);

  JJ_SONGS.add("metalcore", [
    { id: "clockwork-lullaby", col: "#c7a6f0", name: "Clockwork Lullaby", feel: "core", bpm: 150, key: "F#m", blurb: "a music box, a choir, then the floor drops out",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 1191, compose: "hvCore", heavy: 2, bright: true, finale: true,
      hv: {
        tonic: 66, mode: "m", introKind: "box",
        order: ["A", "B", "A", "C"], order2: ["A", "B", "C", "C"],
        riffs: {
          A: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.5, 0.25, 0], [1, 0.5, 1, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.5, 3, 1], [3, 0.5, 6, 1], [3.5, 0.5, 5, 1]],
               b: [[0, 1, 0], [1, 1, 1], [2, 0.5, 0], [2.5, 0.5, 3], [3, 1, 6]] },
          B: { g: [[0, 0.75, 0, 1], [0.75, 0.25, 0], [1, 0.25, 0], [1.25, 0.25, 0], [1.5, 0.5, 7, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 8, 1]],
               b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 7], [2, 1, 0], [3, 1, 8]], cry: [[0, "low"]] },
          C: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.5, 0.5, 12, 1], [1, 0.25, 0], [1.25, 0.25, 0], [1.5, 0.5, 10, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.5, 7, 1], [3, 0.5, 6, 1], [3.5, 0.5, 1, 1]],
               b: [[0, 0.5, 0], [0.5, 1, 12], [1.5, 1, 10], [2.5, 0.5, 7], [3, 0.5, 6], [3.5, 0.5, 1]], cry: [[3, "short"]] },
        },
        bd: [
          { g: [[0, 1, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 1, 1, 1], [3.25, 0.25, 0], [3.5, 0.5, 0, 1]], b: [[0, 1, 0], [1.5, 0.5, 0], [2, 1, 1], [3.5, 0.5, 0]], cry: [[0, "long"]], glitch: 3 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 0, 1], [2, 2, 6, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 2, 6, 1]] },
          { g: [[0, 1, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 1, 3, 1], [3.25, 0.25, 0], [3.5, 0.5, 1, 1]], b: [[0, 1, 0], [1.5, 0.5, 0], [2, 1, 3], [3.5, 0.5, 1]], cry: [[0, "low"]], glitch: 3 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 0, 1], [2, 1, 5, 1], [3, 1, 6, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 1, 5], [3, 1, 6]], cry: [[3, "short"]] },
          { g: [[0, 1.5, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 1.5, 0, 1], [3.5, 0.5, 1, 1]], b: [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1.5, 0], [3.5, 0.5, 1]], cry: [[0, "yell"]], glitch: 3 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 0, 1], [2, 2, 6, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 2, 6, 1]], cry: [[2, "low"]] },
          { g: [[0, 1.5, 0, 1], [1.5, 1.5, 0, 1], [3, 1, -1, 1]], b: [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, -1]], cry: [[0, "shout"]] },
          { g: [[0, 2.5, 0, 1], [3.5, 0.5, 0, 1]], b: [[0, 2.5, 0, 1], [3.5, 0.5, 12]], cry: [[3, "high"]], fill: true },
        ],
        pre: [[[0, 4, 5]], [[0, 4, 6]], [[0, 4, 7]], [[0, 2, 6, 1], [2, 2, 8]]],
        chorus: [
          [[0, 0.5, 5], [0.5, 0.5, 7], [1, 2, 9], [3, 1, 7]],
          [[0, 2, 6], [2, 1, 4], [3, 1, 2]],
          [[0, 1.5, 4], [1.5, 0.5, 6], [2, 2, 8]],
          [[0, 3.5, 7]],
          [[0, 0.5, 5], [0.5, 0.5, 7], [1, 2, 9], [3, 1, 10]],
          [[0, 2, 11], [2, 1, 9], [3, 1, 7]],
          [[0, 1, 8], [1, 1, 6, 1], [2, 2, 4]],
          [[0, 4, 8]],
        ],
      },
      sections: [
        [["F#m", "DM", "Bm", "C#M"], "intro"],
        [["F#m", "F#m", "F#m", "F#m"], "riff"],
        [["DM", "EM", "DM", "C#M"], "pre", "head"],
        [["DM", "AM", "EM", "F#m", "DM", "AM", "C#M", "C#M"], "chorus", "head"],
        [["F#m", "F#m", "F#m", "F#m"], "riff"],
        [["DM", "AM", "EM", "F#m", "DM", "AM", "C#M", "C#M"], "chorus", "head"],
        [["F#m", "F#m", "F#m", "F#m", "F#m", "F#m", "F#m", "F#m"], "breakdown"],
        [["DM", "AM", "EM", "F#m", "DM", "AM", "C#M", "C#M"], "big", "head"],
      ], end: "F#m" },
    { id: "candlelit-machine", col: "#7fd3c8", name: "Candlelit Machine", feel: "core", bpm: 166, key: "G#m", blurb: "cold synths, a choir, the heaviest breakdown yet",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 1193, compose: "hvCore", heavy: 2, bright: true, finale: true,
      hv: {
        tonic: 68, mode: "m", introKind: "machine", introStep: 3,
        order: ["A", "A", "B", "C"], order2: ["A", "B", "A", "C"],
        riffs: {
          A: { g: [[0, 0.5, 0, 1], [0.5, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.5, 5, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 3, 1], [3.5, 0.25, 0], [3.75, 0.25, 0]],
               b: [[0, 0.5, 0], [0.5, 1, 0], [1.5, 0.5, 0], [2, 1, 5], [3, 1, 3]], cry: [[0, "yell"]] },
          B: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.5, 6, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 7, 1], [3.5, 0.5, 10, 1]],
               b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 1, 6], [2.75, 0.25, 0], [3, 0.5, 7], [3.5, 0.5, 10]], cry: [[1.5, "low"]] },
          C: { g: [[0, 1, 0, 1], [1, 0.25, 0], [1.25, 0.25, 0], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.5, 12, 1], [2.5, 0.5, 11, 1], [3, 0.5, 7, 1], [3.5, 0.5, 6, 1]],
               b: [[0, 1, 0], [1, 1, 0], [2, 0.5, 12], [2.5, 0.5, 11], [3, 0.5, 7], [3.5, 0.5, 6]], cry: [[3, "short"]] },
        },
        bd: [
          { g: [[0, 1.5, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 1, 1]], b: [[0, 1.5, 0], [1.5, 0.5, 0], [2.5, 0.5, 0], [3, 1, 1]], cry: [[0, "long"]], glitch: 2 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 1, 0, 1], [3, 1, 6, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 1, 0], [3, 1, 6]], glitch: 2.5 },
          { g: [[0, 1.5, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 3, 1]], b: [[0, 1.5, 0], [1.5, 0.5, 0], [2.5, 0.5, 0], [3, 1, 3]], cry: [[0, "low"]], glitch: 2 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 0, 1], [2, 1, 5, 1], [3, 0.5, 6, 1], [3.5, 0.5, 7, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 1, 5], [3, 0.5, 6], [3.5, 0.5, 7]], cry: [[3, "short"]] },
          { g: [[0, 2, 0, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 1, 1]], b: [[0, 2, 0, 1], [2.5, 0.5, 0], [3, 1, 1]], cry: [[0, "yell"]], glitch: 2 },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 1, 0, 1], [3, 1, 6, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 1, 0], [3, 1, 6]], cry: [[1.5, "low"]] },
          { g: [[0, 1, 0, 1], [1, 1, 0, 1], [2, 1, -1, 1], [3, 1, -2, 1]], b: [[0, 1, 0], [1, 1, 0], [2, 1, -1], [3, 1, -2]], cry: [[0, "shout"]] },
          { g: [[0, 2.5, -4, 1], [3.5, 0.5, 0, 1]], b: [[0, 2.5, -4, 1], [3.5, 0.5, 0]], cry: [[2, "high"]], fill: true },
        ],
        pre: [[[0, 2, 7], [2, 2, 6]], [[0, 2, 5], [2, 2, 6]], [[0, 2, 7], [2, 2, 9]], [[0, 4, 8]]],
        chorus: [
          [[0, 1, 4], [1, 1, 5], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 2, 6], [2, 2, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 5], [1, 2, 6], [3, 1, 8]],
          [[0, 3.5, 7]],
          [[0, 1, 4], [1, 1, 5], [2, 1.5, 7], [3.5, 0.5, 9]],
          [[0, 2, 10], [2, 1, 9], [3, 1, 8]],
          [[0, 1, 8], [1, 1, 7], [2, 2, 6, 1]],
          [[0, 4, 4]],
        ],
      },
      sections: [
        [["G#m", "G#m", "G#m", "G#m"], "intro"],
        [["G#m", "G#m", "G#m", "G#m", "G#m", "G#m", "G#m", "G#m"], "riff"],
        [["EM", "BM", "F#M", "G#m", "EM", "BM", "D#M", "D#M"], "chorus", "head"],
        [["G#m", "G#m", "G#m", "G#m"], "riff"],
        [["EM", "F#M", "EM", "D#M"], "pre", "head"],
        [["EM", "BM", "F#M", "G#m", "EM", "BM", "D#M", "D#M"], "chorus", "head"],
        [["G#m", "G#m", "G#m", "G#m", "G#m", "G#m", "G#m", "G#m"], "breakdown"],
        [["EM", "BM", "F#M", "G#m"], "hush", "head"],
        [["EM", "BM", "F#M", "G#m", "EM", "BM", "D#M", "D#M"], "big", "head"],
      ], end: "G#m" },
  ]);
})();
