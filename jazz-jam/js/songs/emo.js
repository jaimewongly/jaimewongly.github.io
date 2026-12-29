/* Jazz Jam: the Emo crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("emo", [
  { id: "porch-light", col: "#c7a6f0", name: "Porch Light, Left On", feel: "emo", bpm: 156, key: "D", blurb: "twinkly guitars, then loud",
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

/* ---------- the second wave of emo songs: Ghost Light Parade and Every Window Lit ----------
 * Written out bar by bar by this file's own writer (compose: "hvEmo"), from each song's own tunes in its hv field:
 * hv.tonic (the midi of the tune's degree 0), hv.mode ("M" or "m"), and the tunes by part, [beat, beats, degree,
 * sharp?] a note. The sounds are the ec... kinds (music.js EC_VOICES) and the hv... kinds (HV_VOICES). */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  // every scream in this file goes through here, asked for by kind (rah, yeah, grr, eek, hah, rawr): the one place to
  // re-point when the new scream voice lands
  const scream = (add, a, kind, o) => add(a, "ecScream", Object.assign({ scream: kind, set: "emo", v: 1 }, o || {}));   // kind: yell shout low high short long (the sound is music.js SCREAM)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const tune = (hv, line) => (line || []).map(([a, d, g, sh]) => [a, d, hv.tonic + SCALE[hv.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0)]);
  const sing = (add, ch, hv, line, voice, v, o, harm) => {
    const ln = tune(hv, line);
    E.line(add, ln, voice, v, o || {});
    if (harm) E.line(add, ln.map(([a, d, m]) => [a, d, E.under(ch, m)]), voice, v * 0.6, Object.assign({ side: 1 }, harm === true ? {} : { g: harm }));
  };
  // Lion's figure [beat, beats, what, hold?]: what is semitones over the root, "t" the chord's third, "a" a step into
  // the next chord
  function bassFig(x, fig, R) {
    const T = x.ch.q.tones, nR = E.near(x.next.root, R, 40, 51), up = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R ? up(7) : nR > R ? nR - 1 : nR + 1 < 56 ? nR + 1 : nR - 1;
    fig.forEach(([a, d, w, hold]) => x.note(a, d, w === "a" ? appr : up(w === "t" ? T[1] : w), hold ? { hold: true } : {}));
  }
  // a tapped guitar figure: sixteenths stepping through the chord's notes from `from` (fig: steps up the chord)
  function tap(add, ch, from, fig, o = {}) {
    const p = E.pool(ch, 60, 98), b = Math.max(0, p.findIndex((m) => m >= from));
    fig.forEach((k, j) => add(j * 0.25, "ecTwinkle", Object.assign({ m: p[Math.min(p.length - 1, b + k)], d: 0.6, v: (j % 4 ? 0.62 : 0.9) * (o.v || 1), pan: j % 2 ? 0.36 : -0.26 }, o.g ? { g: o.g } : {})));
  }

  function hvEmoBar(x) {
    const { bar, ch, add, st, song } = x, s = bar.style, i = bar.i, hv = song.hv, T = ch.q.tones;
    const R = E.near(ch.root, st.prev == null ? 45 : st.prev, 40, 51);
    st.prev = R;
    const chordNotes = [R, R + 7, R + 12, R + 12 + T[1], R + 19];
    if (s === "end") {
      x.note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecStrum", { notes: chordNotes, d: 6, v: 1.1 }); add(0, "crash2", { v: 1 }); add(0, "ecKick", { v: 1 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 6 });
      E.pool(ch, 64, 92).slice(0, 10).forEach((m, j) => add(0.5 + j * 0.5, "ecTwinkle", { m, d: 4, v: 0.85, pan: j % 2 ? 0.34 : -0.24 }));
      sing(add, ch, hv, [[0, 6, hv.endDeg || 7]], "crunch", 1, {}, true);
      add(0, "hvChoir", { m: R + 24, d: 6, vow: "a", v: 0.8 }); add(0, "hvChoir", { m: R + 28 - (T[1] === 3 ? 1 : 0), d: 6, vow: "a", v: 0.6 });
      return;
    }
    // ----- Lion -----
    const F = {
      intro: i < 2 ? [] : [[0, 2, 0], [2, 1.5, 7], [3.5, 0.5, "a"]],
      verse: i % 2 ? [[0, 1.5, 0], [1.5, 1, 0], [2.5, 0.5, 7], [3, 1, 12]] : [[0, 1, 0], [1, 1, 0], [2, 1, 7], [3, 0.5, "t"], [3.5, 0.5, "a"]],
      pre: i === 3 ? [[0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, "a"]] : [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 7], [3, 1, "a"]],
      chorus: i % 4 === 3 ? [[0, 1, 0], [1, 1, 7], [2, 0.5, 12], [2.5, 0.5, 7], [3, 0.5, "t"], [3.5, 0.5, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 12], [3, 0.5, 7], [3.5, 0.5, "a"]],
      march: [[0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, i % 2 ? "a" : 7]],
      drop: i === 3 ? [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, "a"]] : [[0, 1.5, 0], [1.5, 0.5, 0], [2, 2, 12, 1]],
      tech: i % 2 ? [[0.5, 1, 0], [1.5, 1, 7], [2.5, 1, 12], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 1.5, 7], [3, 1, 12]],
      hush: i === 3 ? [[0, 1, 0], [1, 1, 7], [2, 1, "t"], [3, 1, "a"]] : [[0, 2, 0, 1], [2, 1, 7], [3, 1, "t"]],
    };
    F.big = F.chorus;
    bassFig(x, F[s] || [], R);
    const loud = s === "chorus" || s === "big";
    // ----- the guitars -----
    if (s === "intro") tap(add, ch, hv.tapFrom, hv.tapFig, { v: i < 2 ? 0.85 : 1 });
    if (s === "verse") {
      for (let j = 0; j < 8; j++) if (!(i % 4 === 3 && j >= 6)) add(j * 0.5, "ecChug", { m: R, d: 0.25, v: j % 2 ? 0.55 : 0.7 });
      if (i % 4 === 3) add(3, "ecStrum", { notes: chordNotes, d: 1, v: 0.9 });
      tap(add, ch, hv.tapFrom + 7, hv.tapFig, { v: 0.4, g: 2 });
    }
    if (s === "pre") { [0, 1, 2, 3].forEach((b) => add(b, "ecStrum", { notes: chordNotes, d: 1, v: 0.75 + b * 0.06 })); tap(add, ch, hv.tapFrom + i * 2, hv.tapFig, { v: 0.5, g: 3 }); }
    if (loud) {
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecStrum", { notes: chordNotes, d: 0.5, v: j % 2 ? 0.7 : 1, up: j % 2 === 1 });
      tap(add, ch, hv.tapFrom + 10, hv.tapFig, { v: 0.4, g: 3 });
    }
    if (s === "march") {
      add(0, "ecStrum", { notes: chordNotes, d: 2, v: 1 }); add(2, "ecStrum", { notes: chordNotes, d: 2, v: 0.9 });
      [R + 12, R + 12 + T[1], R + 19].forEach((m, j) => add(j * 0.01, "pad", { m, d: 3.9, v: 0.9, pan: (j - 1) * 0.3 }));
      add(0, "hvChoir", { m: R + 24, d: 3.9, vow: "o", v: 0.7, g: 2 });
      if (i % 2 === 1) add(3, "hvGang", { v: 1 });
    }
    if (s === "drop") {
      (i === 3 ? [[0, 1.5], [1.5, 1.5], [3, 1]] : [[0, 1.5], [2, 2]]).forEach(([a, d]) => { add(a, "ecChug", { m: R, d, open: 1, v: 1.05 }); add(a, "ecStrum", { notes: chordNotes, d, v: 0.8 }); });
      add(1.5, "ecChug", { m: R, d: 0.25, v: 0.8 }); add(1.75, "ecChug", { m: R, d: 0.25, v: 0.8 });
      add(0, "hvChoir", { m: R + 24, d: 3.8, vow: "a", v: 0.6, g: 3 });
    }
    if (s === "tech") {
      tap(add, ch, hv.tapFrom + 3, hv.techFig, { v: 1 });
      (i % 2 ? [[0.5, 1], [1.5, 1], [2.5, 1.5]] : [[0, 1.5], [1.5, 1.5], [3, 1]]).forEach(([a, d]) => add(a, "ecStrum", { notes: chordNotes, d, v: 0.95 }));
    }
    if (s === "hush") { tap(add, ch, hv.tapFrom, hv.tapFig, { v: 0.85 }); add(0, "pad", { m: R + 24, d: 3.9, v: 0.6 }); }
    // ----- the lead -----
    if (s === "intro" && hv.intro) sing(add, ch, hv, hv.intro[i], "crunch", 0.95, {}, i >= 2 ? 3 : 0);
    if (s === "verse") sing(add, ch, hv, hv.verse[i], "clean", 1, {}, 4);
    if (s === "pre") sing(add, ch, hv, hv.pre[i], "crunch", 0.95, { slide: 1 }, true);
    if (loud) { sing(add, ch, hv, hv.chorus[i], "crunch", 1, {}, true); if (s === "big") sing(add, ch, hv, hv.chorus[i].map(([a, d, g]) => [a, d, g - 7]), "harm", 0.45, { g: 4, side: 2 }); }
    if (s === "march") { sing(add, ch, hv, hv.march[i], "crunch", 1, {}, 3); tune(hv, hv.march[i]).forEach(([a, d, m]) => add(a, "hvChoir", { m: m - 12, d: d * 0.95, vow: "o", v: 0.55, g: 2 })); }
    if (s === "hush") sing(add, ch, hv, hv.verse[i], "clean", 0.95);
    // ----- the screams -----
    (hv.cries[s] || []).forEach(([bi, a, kind, o]) => { if (bi === i) scream(add, a, kind, o); });
    // ----- the drums -----
    const hats = (v) => { for (let b = 0; b < 4; b++) { add(b, "chh", { v }); add(b + 0.5, "chh", { v: v * 0.6 }); } };
    const fillDown = (from, n, v) => { for (let j = 0; j < n; j++) add(from + j * 0.25, j < 2 ? "ecSnare" : "tom", { v: v + j * 0.03, p: Math.min(7, j) }); };
    if (s === "intro") {
      if (i >= 2) { hats(0.5); add(0, "ecKick", { v: 0.7 }); add(2, "ecKick", { v: 0.6 }); add(1, "rim", { v: 0.7 }); add(3, "rim", { v: 0.7 }); }
      if (i === 3) fillDown(2, 8, 0.6);
    } else if (s === "verse") {
      hats(0.55); [0, 1.5, 2.5].forEach((b) => add(b, "ecKick", { v: 0.7 }));
      [1, 3].forEach((b) => { if (!(i % 4 === 3 && b === 3)) add(b, "ecSnare", { v: 0.85 }); });
      if (i % 4 === 3) { add(3, "crash2", { v: 0.5 }); add(3.5, "ecSnare", { v: 0.6 }); add(3.75, "ecSnare", { v: 0.75 }); }
      [0.75, 2.25].forEach((b) => add(b, "tap", { v: 0.3, g: 2 }));
    } else if (s === "pre") {
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecKick", { v: 0.55 });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 0.9 })); add(0, "crash2", { v: 0.7 });
      for (let b = 0; b < 4; b++) add(b, "ride", { v: 0.55 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.45 + j * 0.08 });
    } else if (loud) {
      hats(0.8); [0, 0.75, 2, 2.75].forEach((b) => add(b, "ecKick", { v: 0.8 }));
      add(0, "crash2", { v: i % 2 ? 0.55 : 0.9 });
      const fill = i % 4 === 3;
      [1, 3].forEach((b) => { if (!(fill && b === 3)) add(b, "ecSnare", { v: 1 }); });
      if (fill) fillDown(2, 8, 0.75);
      for (let j = 0; j < 4; j++) add(j + 0.5, "ohat", { v: 0.5, g: 2 });
      if (s === "big") add(2, "crash2", { v: 0.5, g: 4 });
    } else if (s === "march") {
      // the march: the snare on every eighth (the beats loud), the kick on one and three, a tom roll every other bar
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecSnare", { v: j % 2 ? 0.45 : 0.85 });
      [0.25, 2.25].forEach((b) => add(b, "ecSnare", { v: 0.35, g: 2 }));
      [0, 2].forEach((b) => add(b, "ecKick", { v: 0.9 })); [1, 3].forEach((b) => add(b, "ecKick", { v: 0.5 }));
      if (i % 4 === 0) add(0, "crash2", { v: 0.85 });
      if (i % 2 === 1) [3.5, 3.75].forEach((b, j) => add(b, "tom", { v: 0.8, p: 3 + j * 2 }));
      if (i === 7) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.6 + j * 0.06 });
    } else if (s === "drop") {
      (i === 3 ? [0, 1.5, 3] : [0, 1.5, 1.75, 2]).forEach((b) => add(b, "ecKick", { v: 0.9 }));
      add(2, "ecSnare", { v: 1.05 }); add(0, "crash2", { v: 0.85 }); add(0, "tom", { v: 0.7, p: 7 });
      for (let b = 0; b < 4; b++) add(b, "chh", { v: 0.6, g: 3 });
      if (i === 3) fillDown(3, 4, 0.85);
    } else if (s === "tech") {
      hats(0.75); add(0, "crash2", { v: i % 2 ? 0.5 : 0.85 });
      (i % 2 ? [0.5, 1.5, 2.5] : [0, 1.5, 3]).forEach((b) => add(b, "ecKick", { v: 0.85 }));
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 0.95 }));
      if (i === 3) fillDown(3, 4, 0.8);
    } else if (s === "hush") {
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.4 });
      add(0, "ecKick", { v: 0.5 }); add(2, "rim", { v: 0.6 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.35 + j * 0.09 });
    }
  }
  S.writer("hvEmo", hvEmoBar);

  JJ_SONGS.add("emo", [
    { id: "ghost-light-parade", col: "#ff9fb2", name: "Ghost Light Parade", feel: "emo", bpm: 168, key: "Bm", blurb: "a dark little march, then a big sing-along",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 1181, compose: "hvEmo", bright: true, finale: true,
      hv: {
        tonic: 71, mode: "m", tapFrom: 71, endDeg: 7,
        tapFig: [0, 2, 4, 2, 1, 3, 5, 3, 2, 4, 6, 4, 3, 5, 7, 5],
        intro: [
          [[0, 0.5, 0], [0.5, 0.25, 2], [0.75, 0.25, 4], [1, 0.5, 7], [1.5, 0.5, 4], [2, 0.5, 6], [2.5, 0.5, 4], [3, 1, 2]],
          [[0, 0.5, -2], [0.5, 0.25, 0], [0.75, 0.25, 2], [1, 0.5, 5], [1.5, 0.5, 2], [2, 0.5, 4], [2.5, 0.5, 2], [3, 1, 0]],
          [[0, 0.5, 2], [0.5, 0.25, 4], [0.75, 0.25, 5], [1, 0.5, 9], [1.5, 0.5, 7], [2, 0.5, 8], [2.5, 0.5, 7], [3, 1, 4]],
          [[0, 1, 1], [1, 1, 3], [2, 0.5, 4], [2.5, 0.5, 3], [3, 1, 1]],
        ],
        verse: [
          [[0.5, 0.5, 0], [1, 0.5, 0], [1.5, 0.5, 2], [2, 1, 4], [3, 1, 2]],
          [[0, 1.5, 0], [1.5, 0.5, -1], [2, 2, -2]],
          [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 5], [3, 1, 4]],
          [[0, 3, 1]],
          [[0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 1, 6]],
          [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 0]],
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 1, 5], [2, 1, 4], [3, 1, 2]],
          [[0, 3, 1], [3.5, 0.5, -1]],
        ],
        pre: [[[0, 2, 3], [2, 2, 4]], [[0, 2, 5], [2, 2, 4]], [[0, 2, 3], [2, 1, 4], [3, 1, 5]], [[0, 4, 6, 1]]],
        chorus: [
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 6], [3, 1, 5]],
          [[0, 2, 6], [2, 1, 4], [3, 1, 1]],
          [[0, 0.5, 4], [0.5, 1.5, 9], [2, 1, 7], [3, 1, 6]],
          [[0, 3.5, 7]],
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 6], [3, 1, 7]],
          [[0, 2, 8], [2, 1, 7], [3, 1, 6]],
          [[0, 1, 5], [1, 1, 6], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 3.5, 4]],
        ],
        march: [
          [[0, 1, 0], [1, 1, 0], [2, 1, 2], [3, 1, 4]],
          [[0, 3, 4], [3, 1, 2]],
          [[0, 1, 3], [1, 1, 3], [2, 1, 4], [3, 1, 5]],
          [[0, 3, 4], [3, 1, 3]],
          [[0, 1, 2], [1, 1, 2], [2, 1, 4], [3, 1, 5]],
          [[0, 2, 7], [2, 2, 5]],
          [[0, 1, 4], [1, 1, 4], [2, 1, 6, 1], [3, 1, 8]],
          [[0, 4, 4]],
        ],
        cries: { chorus: [[3, 3, "shout"]], march: [[7, 0, "yell"]], drop: [[0, 0, "long"], [2, 0, "low"], [3, 3, "yell"]], big: [[7, 3.5, "long", { hold: 1.4 }]] },
      },
      sections: [
        [["Bm", "GM", "DM", "AM"], "intro", "head"],
        [["Bm", "GM", "DM", "AM", "Bm", "GM", "DM", "AM"], "verse", "head"],
        [["Em", "GM", "Em", "F#M"], "pre", "head"],
        [["GM", "AM", "Bm", "Bm", "GM", "AM", "DM", "F#M"], "chorus", "head"],
        [["Bm", "GM", "DM", "AM"], "verse", "head"],
        [["GM", "AM", "Bm", "Bm", "GM", "AM", "DM", "F#M"], "chorus", "head"],
        [["Bm", "Bm", "Em", "Em", "GM", "GM", "F#M", "F#M"], "march", "head"],
        [["Bm", "Bm", "GM", "F#M"], "drop"],
        [["GM", "AM", "Bm", "Bm", "GM", "AM", "DM", "F#M"], "big", "head"],
      ], end: "Bm" },
    { id: "every-window-lit", col: "#8fc6f0", name: "Every Window Lit", feel: "emo", bpm: 182, key: "E", blurb: "fast, twisty guitars and a sky-high chorus",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 1187, compose: "hvEmo", bright: true, finale: true,
      hv: {
        tonic: 76, mode: "M", tapFrom: 68, endDeg: 7,
        tapFig: [0, 3, 6, 3, 1, 4, 7, 4, 2, 5, 8, 5, 6, 5, 4, 3],
        techFig: [0, 2, 4, 1, 3, 5, 2, 4, 6, 3, 5, 7, 6, 4, 5, 3],
        verse: [
          [[0, 0.5, -2], [0.5, 0.5, -1], [1, 0.5, 0], [1.5, 1, -2], [2.5, 0.5, 0], [3, 1, 2]],
          [[0, 1.5, 1], [1.5, 0.5, 0], [2, 1, -2], [3, 1, -3]],
          [[0, 0.5, -1], [0.5, 0.5, 0], [1, 0.5, 2], [1.5, 1, 4], [2.5, 0.5, 2], [3, 1, 0]],
          [[0, 3, -1], [3.5, 0.5, -3]],
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 0.5, 5], [1.5, 1, 4], [2.5, 0.5, 2], [3, 1, 4]],
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 1, 3], [3, 1, 2]],
          [[0, 0.5, 0], [0.5, 0.5, 2], [1, 1, 4], [2, 1, 7], [3, 1, 6]],
          [[0, 3, 4], [3, 1, 6]],
        ],
        chorus: [
          [[0, 1, 4], [1, 1.5, 5], [2.5, 0.5, 4], [3, 1, 5]],
          [[0, 2, 6], [2, 1, 5], [3, 1, 4]],
          [[0, 0.5, 2], [0.5, 1.5, 6], [2, 1, 4], [3, 1, 2]],
          [[0, 3.5, 5]],
          [[0, 1, 4], [1, 1.5, 5], [2.5, 0.5, 4], [3, 1, 7]],
          [[0, 2, 8], [2, 1, 7], [3, 1, 6]],
          [[0, 1, 7], [1, 1, 6], [2, 1, 4], [3, 1, 6]],
          [[0, 4, 7]],
        ],
        cries: { tech: [[0, 0, "high"]], chorus: [[3, 3.5, "shout"]], drop: [[0, 0, "yell"], [1, 2, "short"], [2, 0, "low"], [3, 3, "long"]], big: [[7, 3, "long", { hold: 1.3 }]] },
      },
      sections: [
        [["C#m", "AM", "EM", "BM"], "intro"],
        [["C#m", "AM", "EM", "BM", "C#m", "AM", "EM", "BM"], "verse", "head"],
        [["AM", "BM", "G#m", "C#m", "AM", "BM", "EM", "EM"], "chorus", "head"],
        [["C#m", "C#m", "AM", "BM"], "tech"],
        [["C#m", "AM", "EM", "BM", "C#m", "AM", "EM", "BM"], "verse", "head"],
        [["AM", "BM", "G#m", "C#m", "AM", "BM", "EM", "EM"], "chorus", "head"],
        [["C#m", "AM", "EM", "BM"], "drop"],
        [["C#m", "AM", "EM", "BM"], "hush", "head"],
        [["AM", "BM", "G#m", "C#m", "AM", "BM", "EM", "EM"], "big", "head"],
      ], end: "EM" },
  ]);
})();

/* ---------- the third wave of emo songs: Carousel After Dark, Glow-in-the-Dark Heart, Little Ghost, Big Moon ----------
 * Spooky-cute electro-emo: music boxes, bright synth arps, supersaw stabs, a wobbly synth bass, drum-machine hits and
 * glitchy stutters under big pop-punk sing-along choruses. Written out bar by bar by this file's own writer
 * (compose: "gtEmo"), from each song's tunes in its gt field (as the second wave's hv): gt.tonic (the midi of degree
 * 0), gt.mode, and the tunes by part, [beat, beats, degree, sharp?] a note. A section's o.up moves the tune up that
 * many semitones (a last chorus a key higher; gt.endUp for the last chord). The sounds are the gt... kinds (music.js GT_VOICES), with borrowed
 * ch..., ip..., ec... and hv... kinds. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;
  // every scream in this block goes through here, asked for by kind (the sound is music.js SCREAM_PICK.emo)
  const scream = (add, a, kind, o) => add(a, "ecScream", Object.assign({ scream: kind, set: "emo", v: 1 }, o || {}));
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const tune = (gt, line, up) => (line || []).map(([a, d, g, sh]) => [a, d, gt.tonic + (up || 0) + SCALE[gt.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0)]);
  // Lion's figure [beat, beats, what, hold?]: what is semitones over the root, "t" the chord's third, "a" a step into
  // the next chord
  function bassFig(x, fig, R) {
    const T = x.ch.q.tones, nR = E.near(x.next.root, R, 40, 51), up = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R ? up(7) : nR > R ? nR - 1 : nR + 1 < 56 ? nR + 1 : nR - 1;
    fig.forEach(([a, d, w, hold]) => x.note(a, d, w === "a" ? appr : up(w === "t" ? T[1] : w), hold ? { hold: true } : {}));
  }
  // a stuttered supersaw chord: n slices a sixteenth apart (the glitch at a phrase end)
  const stutter = (add, a, notes, n, o = {}) => { for (let j = 0; j < n; j++) add(a + j * 0.125, "gtSuper", Object.assign({ notes, d: 0.08, lp: 3000 + j * 900, v: 0.7 + j * 0.06 }, o)); };

  function gtEmoBar(x) {
    const { bar, ch, add, st, song } = x, s = bar.style, i = bar.i, gt = song.gt, T = ch.q.tones, up = (bar.o && bar.o.up) || 0;
    const R = E.near(ch.root, st.prev == null ? 45 : st.prev, 40, 51);
    st.prev = R;
    const C = E.near(ch.root, 62, 57, 68), syn = [C, C + T[1], C + T[2]], arp = [C + 12, C + 12 + T[1], C + 12 + T[2], C + 24, C + 12 + T[2], C + 12 + T[1]];
    const power = [R + 12, R + 19, R + 24], strum = [R, R + 7, R + 12, R + 12 + T[1], R + 19];
    const line = (part) => tune(gt, (gt[part] || [])[i], up);
    const lead = (part, voice, v, o) => line(part).forEach(([a, d, m]) => add(a, "ecSing", Object.assign({ m, d: d * 0.95, voice, v }, o || {})));
    const chip = (part, v, o) => line(part).forEach(([a, d, m]) => add(a, "chLead", Object.assign({ m, d: d * 0.92, duty: 0.25, v }, o || {})));
    if (s === "end") {
      x.note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecStrum", { notes: strum, d: 6, v: 1.05 }); add(0, "gtSuper", { notes: syn, d: 5, hold: true, lp: 5200, v: 0.9, rel: 1.2 });
      add(0, "crash2", { v: 1 }); add(0, "ecKick", { v: 1 }); add(0, "ipKick", { v: 0.8 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 6 });
      E.pool(ch, 76, 96).slice(0, 8).forEach((m, j) => add(0.5 + j * 0.5, "gtBox", { m, d: 3, v: 0.9, pan: j % 2 ? 0.4 : -0.3 }));
      tune(gt, [[0, 6, gt.endDeg || 7]], gt.endUp || 0).forEach(([a, d, m]) => { add(a, "ecSing", { m, d, voice: "crunch", v: 1 }); add(a, "ecSing", { m: E.under(ch, m), d, voice: "crunch", v: 0.6, side: 1 }); add(a, "chLead", { m: m + 12, d: 4, duty: 0.25, v: 0.35 }); });
      add(0, "hvChoir", { m: R + 24, d: 6, vow: "o", v: 0.8 }); add(2, "gtWoo", { m: R + 36, from: R + 29, d: 4, v: 0.7 });
      return;
    }
    // ----- Lion -----
    const F = {
      intro: i < 2 ? [[0, 2, 0, 1], [2, 2, 7]] : [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 7], [3, 1, "a"]],
      carny: i % 2 ? [[0, 1, 0], [1.5, 0.5, 0], [2, 1, 7], [3, 0.5, 12], [3.5, 0.5, "a"]] : [[0, 1, 0], [1.5, 0.5, 7], [2, 1, 7], [3, 1, "t"]],
      verse: i % 2 ? [[0, 1.5, 0], [1.5, 1, 0], [2.5, 0.5, 7], [3, 1, 12]] : [[0, 1, 0], [1, 1, 0], [2, 1, 7], [3, 0.5, "t"], [3.5, 0.5, "a"]],
      pre: i === 3 ? [[0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 7], [3, 1, 0]],
      chorus: i % 4 === 3 ? [[0, 1, 0], [1, 1, 7], [2, 0.5, 12], [2.5, 0.5, 7], [3, 0.5, "t"], [3.5, 0.5, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 12], [3, 0.5, 7], [3.5, 0.5, "a"]],
      drop: i % 2 ? [[0, 1.5, 0], [1.5, 0.5, 12], [2, 1, 0], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 2, 0, 1], [2, 1.5, 0], [3.5, 0.5, 12]],
      hush: i === 3 ? [[0, 1, 0], [1, 1, 7], [2, 1, "t"], [3, 1, "a"]] : [[0, 2, 0, 1], [2, 2, 7]],
    };
    F.big = F.chorus;
    bassFig(x, F[s] || [], R);
    const loud = s === "chorus" || s === "big";
    // ----- the synths and guitars -----
    if (s === "intro") {
      gt.boxFig.forEach((k, j) => { const p = E.pool(ch, 74, 98); add(j * 0.5, "gtBox", { m: p[Math.min(p.length - 1, k)], d: 0.5, v: j % 2 ? 0.6 : 0.85, pan: j % 2 ? 0.35 : -0.15 }); });
      if (i >= 2) for (let b = 0; b < 4; b++) add(b, "chArp", { notes: arp, d: 1, step: 0.25, duty: 0.125, dec: 0.5, v: 0.8 });
      if (i === 0) add(0, "gtWoo", { m: R + 31, from: R + 24, d: 7, v: 0.6 });
      if (i === 3) { add(0, "riser", { d: 4, v: 0.8 }); stutter(add, 3, syn, 4); }
    }
    if (s === "carny") {
      // oom-pah: Lion on one and three, a short supersaw "pah" on two and four, the music box over it
      [1, 3].forEach((b) => add(b, "gtSuper", { notes: syn, d: 0.3, lp: 4200, v: 0.85 }));
      add(2.5, "gtSuper", { notes: syn, d: 0.2, lp: 3000, v: 0.5, g: 2 });
      for (let b = 0; b < 4; b++) add(b, "chArp", { notes: arp, d: 1, step: 0.25, duty: 0.125, dec: 0.45, v: 0.55, g: 2 });
      line("verse").forEach(([a, d, m]) => add(a, "gtBox", { m: m + 12, d, v: 0.5, g: 3 }));
      if (i % 4 === 3) add(3.5, "hvGlitch", { n: 8, f: 2200, v: 1 });
      if (i % 2 === 1) add(3.5, "gtZap", { m: C + 12, v: 0.8, g: 2 });
    }
    if (s === "verse") {
      for (let b = 0; b < 4; b++) add(b, "chArp", { notes: arp, d: 1, step: 0.25, duty: 0.125, dec: 0.5, v: 0.85 });
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecChug", { m: R + 12, d: 0.25, v: j % 2 ? 0.45 : 0.6, g: 2 });
      [1.5, 3.5].forEach((b) => add(b, "gtSuper", { notes: syn, d: 0.25, lp: 3600, v: 0.6, g: 3 }));
      if (i % 4 === 3) { stutter(add, 3, syn, 4); add(3, "hvGlitch", { n: 8, f: 1900, v: 0.9 }); }
    }
    if (s === "pre") {
      [0, 1, 2, 3].forEach((b) => add(b, "gtSuper", { notes: syn, d: 0.9, pump: true, hold: true, lp: 1200 + i * 1100 + b * 250, v: 0.9 }));
      for (let b = 0; b < 4; b++) add(b, "ecStrum", { notes: strum, d: 1, v: 0.6 + b * 0.05, g: 2 });
      if (i === 0) add(0, "riser", { d: 16, v: 1 });
      if (i === 3) { add(3.5, "gtZap", { m: C + 24, v: 1 }); add(3, "hvGlitch", { n: 8, f: 2600, v: 1 }); }
    }
    if (loud) {
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecStrum", { notes: strum, d: 0.5, v: j % 2 ? 0.65 : 0.9, up: j % 2 === 1 });
      [0, 2].forEach((b) => add(b, "gtSuper", { notes: syn, d: 1.6, pump: true, lp: 5600, v: 0.85 }));
      for (let b = 0; b < 4; b++) add(b, "chArp", { notes: arp, d: 1, step: 0.25, duty: 0.125, dec: 0.4, v: 0.5, g: 3 });
      if (i % 4 === 3) stutter(add, 3.5, syn, 4, { g: 2 });
      if (s === "big") add(0, "hvChoir", { m: R + 24, d: 3.9, vow: "o", v: 0.55, g: 2 });
    }
    if (s === "drop") {
      // the wobble: Lion's notes doubled an octave up by the wobbly synth bass, its wobble faster every other bar
      add(0, "gtWob", { m: R + 12, d: 2, rate: i % 2 ? 4 : 2, v: 1 }); add(2, "gtWob", { m: R + 12, d: 2, rate: i % 4 === 3 ? 6 : i % 2 ? 4 : 1, v: 1 });
      add(0, "gtSuper", { notes: syn, d: 0.4, lp: 5000, v: 0.9 });
      add(3.5, "hvGlitch", { n: 8, f: 1700 + (i % 2) * 600, v: 1.1 });
      if (i % 2 === 1) { add(1.5, "gtZap", { m: C + 12, v: 0.9 }); add(2.75, "gtZap", { m: C + 19, v: 0.7, pan: -0.4 }); }
      if (i % 4 === 3) stutter(add, 2, syn, 8, { g: 2 });
      add(0, "hvChoir", { m: R + 24, d: 3.8, vow: "u", v: 0.45, g: 3 });
    }
    if (s === "hush") {
      line("hush").forEach(([a, d, m]) => { add(a, "gtWoo", { m, from: m - 4, d: d * 0.95, v: 0.8 }); add(a, "gtBox", { m: m + 12, d, v: 0.7 }); });
      for (let j = 0; j < 8; j++) add(j * 0.5, "gtBox", { m: E.pool(ch, 76, 98)[[0, 2, 1, 3, 2, 4, 3, 1][j]], d: 0.5, v: 0.4, pan: j % 2 ? 0.45 : -0.35 });
      add(0, "pad", { m: R + 24, d: 3.9, v: 0.55 }); add(0, "hvChoir", { m: R + 24 + T[1], d: 3.9, vow: "u", v: 0.4, g: 2 });
      if (i === 3) { add(2, "riser", { d: 2, v: 1 }); stutter(add, 3, syn, 8); }
    }
    // ----- the lead -----
    if (s === "intro" && gt.intro) { line("intro").forEach(([a, d, m]) => add(a, "gtBox", { m: m + 12, d, v: 1 })); if (i >= 2) chip("intro", 0.75, { duty: 0.125 }); }
    if (s === "carny" || s === "verse") { chip("verse", 1); line("verse").forEach(([a, d, m]) => add(a, "chLead", { m: E.under(ch, m), d: d * 0.92, duty: 0.125, v: 0.45, side: 1, g: 3 })); }
    if (s === "pre") lead("pre", "crunch", 0.95, { slide: 1 });
    if (loud) {
      lead("chorus", "crunch", 1);
      line("chorus").forEach(([a, d, m]) => { add(a, "ecSing", { m: E.under(ch, m), d: d * 0.95, voice: "crunch", v: 0.6, side: 1 }); add(a, "chLead", { m: m + 12, d: d * 0.9, duty: 0.25, v: 0.3, g: 2 }); });
      if (s === "big") line("chorus").forEach(([a, d, m]) => add(a, "hvChoir", { m: m - 12, d: d * 0.95, vow: "o", v: 0.5, g: 2 }));
    }
    if (s === "drop" && gt.drop) chip("drop", 1, { duty: 0.125 });
    // ----- the screams and shouts -----
    (gt.cries[s] || []).forEach(([bi, a, kind, o]) => { if (bi === i) scream(add, a, kind, o); });
    (gt.hey[s] || []).forEach(([bi, a]) => { if (bi === i) add(a, "hvGang", { v: 0.9, g: 2 }); });
    // ----- the drums -----
    const hats = (v) => { for (let b = 0; b < 4; b++) { add(b, "chh", { v }); add(b + 0.5, "chh", { v: v * 0.6 }); } };
    const fillDown = (from, n, v) => { for (let j = 0; j < n; j++) add(from + j * 0.25, j < 2 ? "ecSnare" : "tom", { v: v + j * 0.03, p: Math.min(7, j) }); };
    if (s === "intro") {
      if (i >= 2) { for (let b = 0; b < 4; b++) add(b, "ipKick", { v: 0.6 }); add(1, "clap", { v: 0.7 }); add(3, "clap", { v: 0.7 }); hats(0.4); }
      if (i === 3) fillDown(2, 8, 0.6);
    } else if (s === "carny") {
      // the drum machine: a bouncy kick, claps on two and four, ticking hats
      [0, 2].forEach((b) => add(b, "ipKick", { v: 0.85 })); if (i % 2) add(2.5, "ipKick", { v: 0.6 });
      [1, 3].forEach((b) => { add(b, "clap", { v: 0.9 }); add(b, "ipSnare", { v: 0.5 }); });
      hats(0.5); [0.75, 2.75].forEach((b) => add(b, "chh", { v: 0.3, g: 2 }));
      for (let b = 0; b < 4; b++) add(b + 0.5, "ohat", { v: 0.4, g: 3 });
      if (i % 4 === 3) [3.5, 3.75].forEach((b, j) => add(b, "tom", { v: 0.75, p: 2 + j * 2 }));
    } else if (s === "verse") {
      hats(0.55); [0, 1.5, 2.5].forEach((b) => add(b, "ecKick", { v: 0.8 })); add(0, "ipKick", { v: 0.6 });
      [1, 3].forEach((b) => { add(b, "ecSnare", { v: 0.85 }); add(b, "clap", { v: 0.5, g: 2 }); });
      if (i % 4 === 3) { add(3.5, "ecSnare", { v: 0.6 }); add(3.75, "ecSnare", { v: 0.75 }); }
    } else if (s === "pre") {
      for (let b = 0; b < 4; b++) add(b, "ipKick", { v: 0.75 });
      [1, 3].forEach((b) => add(b, "clap", { v: 0.8 })); add(0, "crash2", { v: i ? 0.4 : 0.7 });
      if (i >= 2) for (let j = 0; j < 8; j++) add(j * 0.5, "ecSnare", { v: 0.35 + j * 0.04 + (i - 2) * 0.15 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.5 + j * 0.06 });
    } else if (loud) {
      hats(0.8); [0, 0.75, 2, 2.75].forEach((b) => add(b, "ecKick", { v: 0.85 })); [0, 2].forEach((b) => add(b, "ipKick", { v: 0.55 }));
      add(0, "crash2", { v: i % 2 ? 0.55 : 0.9 });
      const fill = i % 4 === 3;
      [1, 3].forEach((b) => { if (!(fill && b === 3)) { add(b, "ecSnare", { v: 1 }); add(b, "clap", { v: 0.55, g: 2 }); } });
      if (fill) fillDown(2, 8, 0.75);
      for (let j = 0; j < 4; j++) add(j + 0.5, "ohat", { v: 0.5, g: 2 });
      if (s === "big") add(2, "crash2", { v: 0.5, g: 4 });
    } else if (s === "drop") {
      // half time: the big kick, a fat snare and clap on three, sixteenth hats from groove 2
      (i % 2 ? [0, 1.5, 1.75] : [0, 0.75, 1.5]).forEach((b) => { add(b, "ipKick", { v: 1 }); add(b, "ecKick", { v: 0.6 }); });
      add(2, "ipSnare", { v: 1 }); add(2, "clap", { v: 0.9 }); add(2, "ecSnare", { v: 0.7 });
      if (i % 4 === 0) { add(0, "crash2", { v: 0.85 }); add(0, "ipBoom", { v: 0.8 }); }
      for (let j = 0; j < 16; j++) add(j * 0.25, "chh", { v: j % 2 ? 0.3 : 0.5, g: 2 });
      if (i % 4 === 3) fillDown(3, 4, 0.85);
    } else if (s === "hush") {
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.35 });
      add(0, "ipKick", { v: 0.45 }); add(2, "rim", { v: 0.55 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.35 + j * 0.09 });
    }
  }
  S.writer("gtEmo", gtEmoBar);

  JJ_SONGS.add("emo", [
    { id: "carousel-after-dark", col: "#c7a6f0", name: "Carousel After Dark", feel: "emo", bpm: 128, key: "Am", blurb: "a music box, wobbly synths and a spooky little bop",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 1361, compose: "gtEmo", bright: true, finale: true,
      gt: {
        tonic: 69, mode: "m", endDeg: 7,
        boxFig: [4, 2, 0, 2, 4, 6, 5, 3],
        intro: [
          [[0, 1.5, 7], [1.5, 1.5, 9], [3, 1, 8]],
          [[0, 1.5, 7], [1.5, 1.5, 4], [3, 1, 6, 1]],
          [[0, 1.5, 5], [1.5, 1.5, 7], [3, 1, 10]],
          [[0, 1.5, 8], [1.5, 1.5, 6, 1], [3, 1, 4]],
        ],
        verse: [
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 0.5, 0], [1.5, 0.5, 2], [2, 1, 4], [3, 0.5, 5], [3.5, 0.5, 4]],
          [[0, 1, 6, 1], [1, 0.5, 4], [1.5, 0.5, 1], [2, 2, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 0.5, 0], [1.5, 0.5, 2], [2, 0.5, 4], [2.5, 0.5, 7], [3, 1, 9]],
          [[0, 1.5, 8], [1.5, 0.5, 7], [2, 1, 6, 1], [3, 1, 4]],
          [[0, 0.5, 3], [0.5, 0.5, 5], [1, 0.5, 7], [1.5, 0.5, 5], [2, 1, 3], [3, 1, 7]],
          [[0, 1, 9], [1, 0.5, 7], [1.5, 0.5, 4], [2, 2, 2]],
          [[0, 0.5, 1], [0.5, 0.5, 4], [1, 0.5, 6, 1], [1.5, 0.5, 8], [2, 1, 6, 1], [3, 1, 4]],
          [[0, 2, 0], [2.5, 0.5, 2], [3, 0.5, 3], [3.5, 0.5, 4]],
        ],
        pre: [[[0, 1, 7], [1, 1, 7], [2, 2, 9]], [[0, 1, 8], [1, 1, 8], [2, 2, 10]], [[0, 1, 6, 1], [1, 1, 8], [2, 2, 11]], [[0, 4, 11]]],
        chorus: [
          [[0, 1, 7], [1, 1.5, 9], [2.5, 0.5, 8], [3, 1, 7]],
          [[0, 2, 8], [2, 1, 6], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 1.5, 9], [2, 1, 8], [3, 1, 7]],
          [[0, 3.5, 7]],
          [[0, 1, 7], [1, 1.5, 9], [2.5, 0.5, 10], [3, 1, 9]],
          [[0, 2, 11], [2, 1, 10], [3, 1, 8]],
          [[0, 1, 8], [1, 1, 6, 1], [2, 1.5, 8], [3.5, 0.5, 6, 1]],
          [[0, 3.5, 4]],
        ],
        drop: [
          [[0, 0.5, 7], [0.5, 0.5, 9], [1, 0.5, 11], [1.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 6, 1]],
          [[0, 1, 7], [2, 0.5, 4], [2.5, 0.5, 5], [3, 1, 4]],
          [[0, 0.5, 7], [0.5, 0.5, 9], [1, 0.5, 12], [1.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 9]],
          [[0, 1, 8], [1, 1, 6, 1], [2, 2, 4]],
        ],
        hush: [[[0, 2, 3], [2, 2, 5]], [[0, 2, 4], [2, 2, 2]], [[0, 2, 5], [2, 2, 7]], [[0, 3, 6, 1]]],
        cries: { pre: [[3, 3, "shout"]], drop: [[0, 0, "yell"], [3, 3, "short"]], big: [[7, 3.5, "long", { hold: 1.2 }]] },
        hey: { chorus: [[3, 3.5]], big: [[3, 3.5], [7, 0]] },
      },
      sections: [
        [["Am", "Am", "Dm", "EM"], "intro", "head"],
        [["Am", "EM", "Am", "EM", "Dm", "Am", "EM", "Am"], "carny", "head"],
        [["FM", "GM", "EM", "EM"], "pre", "head"],
        [["FM", "GM", "Am", "Am", "FM", "GM", "EM", "EM"], "chorus", "head"],
        [["Am", "EM", "Am", "EM"], "carny", "head"],
        [["Am", "Am", "FM", "EM"], "drop", "head"],
        [["Dm", "Am", "FM", "EM"], "hush", "head"],
        [["FM", "GM", "Am", "Am", "FM", "GM", "EM", "EM"], "big", "head"],
      ], end: "Am" },
    { id: "glow-in-the-dark-heart", col: "#9be0c0", name: "Glow-in-the-Dark Heart", feel: "emo", bpm: 174, key: "F#m", blurb: "fast synths, glitchy hits and a shouted chorus",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 1367, compose: "gtEmo", bright: true, finale: true,
      gt: {
        tonic: 66, mode: "m", endDeg: 7,
        boxFig: [0, 2, 4, 6, 4, 2, 3, 5],
        verse: [
          [[0, 0.5, 0], [0.5, 0.5, 2], [1, 0.5, 4], [1.5, 0.5, 2], [2, 0.5, 0], [2.5, 1, 4], [3.5, 0.5, 2]],
          [[0, 1, 5], [1, 0.5, 4], [1.5, 0.5, 2], [2, 2, 0]],
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 4], [2, 0.5, 2], [2.5, 1, 4], [3.5, 0.5, 7]],
          [[0, 1.5, 6, 1], [1.5, 0.5, 4], [2, 2, 1]],
          [[0, 0.5, 7], [0.5, 0.5, 6], [1, 0.5, 4], [1.5, 0.5, 2], [2, 1, 4], [3, 1, 7]],
          [[0, 1.5, 9], [1.5, 0.5, 7], [2, 1, 5], [3, 1, 2]],
          [[0, 0.5, 4], [0.5, 0.5, 7], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 4], [3, 1, 2]],
          [[0, 2, 6, 1], [2, 1, 4], [3, 1, 8]],
        ],
        pre: [[[0, 1, 3], [1, 1, 5], [2, 2, 7]], [[0, 1, 5], [1, 1, 7], [2, 2, 9]], [[0, 1, 7], [1, 1, 9], [2, 2, 10]], [[0, 4, 11]]],
        chorus: [
          [[0, 0.5, 7], [0.5, 1, 9], [1.5, 0.5, 7], [2, 1, 9], [3, 1, 12]],
          [[0, 1.5, 11], [1.5, 0.5, 9], [2, 1, 8], [3, 1, 6]],
          [[0, 0.5, 7], [0.5, 1, 9], [1.5, 0.5, 7], [2, 1, 9], [3, 1, 11]],
          [[0, 3.5, 7]],
          [[0, 0.5, 9], [0.5, 1, 12], [1.5, 0.5, 11], [2, 1, 12], [3, 1, 14]],
          [[0, 2, 13], [2, 1, 12], [3, 1, 11]],
          [[0, 1, 11], [1, 1, 10], [2, 1, 8], [3, 1, 6, 1]],
          [[0, 3.5, 8]],
        ],
        drop: [
          [[0, 0.25, 7], [0.25, 0.25, 9], [0.5, 0.5, 11], [1, 0.5, 9], [1.5, 0.5, 7], [3, 0.5, 4], [3.5, 0.5, 6]],
          [[0, 1, 7], [1.5, 0.5, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 0.25, 9], [0.25, 0.25, 10], [0.5, 0.5, 12], [1, 0.5, 10], [1.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 5]],
          [[0, 1, 8], [1, 1, 6, 1], [2, 2, 4]],
          [[0, 0.25, 7], [0.25, 0.25, 9], [0.5, 0.5, 11], [1, 0.5, 9], [1.5, 0.5, 7], [3, 0.5, 4], [3.5, 0.5, 6]],
          [[0, 1, 7], [1.5, 0.5, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 0.25, 9], [0.25, 0.25, 10], [0.5, 0.5, 12], [1, 0.5, 10], [1.5, 0.5, 9], [3, 0.5, 7], [3.5, 0.5, 5]],
          [[0, 0.5, 4], [0.5, 0.5, 6, 1], [1, 0.5, 8], [1.5, 2.5, 11]],
        ],
        cries: { verse: [[7, 3, "shout"]], chorus: [[7, 3.5, "shout"]], drop: [[0, 0, "yell"], [2, 2, "short"], [3, 3, "high"], [4, 0, "low"], [7, 2, "long"]], big: [[7, 3.5, "long", { hold: 1.4 }]] },
        hey: { chorus: [[1, 3], [5, 3]], big: [[1, 3], [5, 3], [7, 0]] },
      },
      sections: [
        [["F#m", "DM", "AM", "C#M"], "intro"],
        [["F#m", "DM", "AM", "C#M", "F#m", "DM", "AM", "C#M"], "verse", "head"],
        [["Bm", "DM", "Bm", "C#M"], "pre", "head"],
        [["DM", "EM", "F#m", "F#m", "DM", "EM", "C#M", "C#M"], "chorus", "head"],
        [["F#m", "DM", "AM", "C#M"], "verse", "head"],
        [["F#m", "F#m", "DM", "C#M", "F#m", "F#m", "DM", "C#M"], "drop", "head"],
        [["Bm", "DM", "Bm", "C#M"], "pre", "head"],
        [["DM", "EM", "F#m", "F#m", "DM", "EM", "C#M", "C#M"], "big", "head"],
      ], end: "F#m" },
    { id: "little-ghost-big-moon", col: "#ffd27a", name: "Little Ghost, Big Moon", feel: "emo", bpm: 148, key: "C#m", blurb: "the big haunted sing-along, up a key at the end",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 1373, compose: "gtEmo", bright: true, finale: true,
      gt: {
        tonic: 61, mode: "m", endDeg: 14, endUp: 1,
        boxFig: [7, 4, 2, 4, 7, 9, 8, 6],
        intro: [
          [[0, 1.5, 14], [1.5, 1.5, 11], [3, 1, 9]],
          [[0, 1.5, 12], [1.5, 1.5, 9], [3, 1, 7]],
          [[0, 1.5, 11], [1.5, 1.5, 13], [3, 1, 16]],
          [[0, 1.5, 13, 1], [1.5, 1.5, 11], [3, 1, 13, 1]],
        ],
        verse: [
          [[0, 1, 11], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 9], [3, 0.5, 7], [3.5, 0.5, 6]],
          [[0, 1.5, 7], [1.5, 0.5, 5], [2, 2, 2]],
          [[0, 1, 9], [1, 0.5, 11], [1.5, 0.5, 13], [2, 1, 11], [3, 0.5, 9], [3.5, 0.5, 10]],
          [[0, 3, 10], [3, 1, 8]],
          [[0, 0.5, 7], [0.5, 0.5, 9], [1, 1, 11], [2, 0.5, 14], [2.5, 0.5, 13], [3, 1, 11]],
          [[0, 1.5, 12], [1.5, 0.5, 11], [2, 1, 9], [3, 1, 7]],
          [[0, 0.5, 6], [0.5, 0.5, 7], [1, 1, 9], [2, 1, 11], [3, 1, 13]],
          [[0, 2, 13], [2, 1, 12], [3, 1, 10]],
        ],
        pre: [[[0, 2, 9], [2, 2, 12]], [[0, 2, 10], [2, 2, 13]], [[0, 1, 12], [1, 1, 14], [2, 2, 16]], [[0, 2, 11], [2, 2, 13, 1]]],
        chorus: [
          [[0, 0.5, 9], [0.5, 1.5, 14], [2, 1, 13], [3, 1, 12]],
          [[0, 2, 13], [2, 1, 10], [3, 1, 8]],
          [[0, 0.5, 9], [0.5, 1.5, 16], [2, 1, 14], [3, 1, 13]],
          [[0, 3.5, 11]],
          [[0, 0.5, 9], [0.5, 1.5, 14], [2, 1, 13], [3, 1, 14]],
          [[0, 2, 15], [2, 1, 14], [3, 1, 13]],
          [[0, 1, 13, 1], [1, 1, 14], [2, 1.5, 15], [3.5, 0.5, 14]],
          [[0, 3.5, 11]],
        ],
        drop: [
          [[0, 0.5, 14], [0.5, 0.5, 11], [1, 0.5, 9], [1.5, 0.5, 11], [2, 1, 14], [3, 1, 13, 1]],
          [[0, 2, 14], [3, 0.5, 11], [3.5, 0.5, 13]],
          [[0, 0.5, 12], [0.5, 0.5, 9], [1, 0.5, 7], [1.5, 0.5, 9], [2, 1, 12], [3, 1, 14]],
          [[0, 2, 16], [2, 2, 14]],
        ],
        hush: [[[0, 2, 7], [2, 2, 9]], [[0, 2, 12], [2, 2, 9]], [[0, 2, 13], [2, 2, 11]], [[0, 3, 13, 1]]],
        cries: { chorus: [[3, 3.5, "shout"]], drop: [[0, 0, "long"], [2, 2, "yell"]], big: [[3, 3.5, "shout"], [7, 3.5, "long", { hold: 1.5 }]] },
        hey: { chorus: [[7, 3.5]], big: [[1, 3], [5, 3], [7, 3.5]] },
      },
      sections: [
        [["C#m", "AM", "EM", "G#M"], "intro", "head"],
        [["C#m", "AM", "EM", "BM", "C#m", "AM", "EM", "BM"], "verse", "head"],
        [["AM", "BM", "AM", "G#M"], "pre", "head"],
        [["AM", "BM", "C#m", "C#m", "AM", "BM", "G#M", "G#M"], "chorus", "head"],
        [["C#m", "AM", "EM", "BM"], "verse", "head"],
        [["C#m", "C#m", "AM", "AM"], "drop", "head"],
        [["Dm", "BbM", "FM", "AM"], "hush", "head", { up: 1 }],
        [["BbM", "CM", "Dm", "Dm", "BbM", "CM", "AM", "AM"], "big", "head", { up: 1 }],
      ], end: "Dm" },
  ]);
})();
