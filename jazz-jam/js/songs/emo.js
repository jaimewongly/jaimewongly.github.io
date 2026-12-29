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
