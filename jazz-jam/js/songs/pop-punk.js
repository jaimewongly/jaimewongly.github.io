/* Jazz Jam: the Pop-Punk crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Every song here is written out bar by bar by this file's own writer (compose: "ppBar"), from the song's pp field:
 *   tonic, mode   the midi of the tune's degree 0, and "M" or "m"
 *   intro, verse, pre, chorus, half, stop   the tunes by part, a list of bars, [beat, beats, degree, sharp?] a note
 *   hey           the band's gang shouts by part: [bar, beat]
 *   bare          bars of guitar alone at the very start
 *   beat          "polka" for the fast skate beat in the choruses (kick on the beats, snare on every and)
 * A section's fourth field can carry { up: 2 } (the tune moves up with a key change) and { lead: "trumpet" }.
 * The styles: intro, verse, pre, chorus, big (the last chorus), half (a half-time breakdown), stop (stop-time hits),
 * build (the theatrical lift before a last chorus: the band drops to ringing chords, stacked voices, a snare climbing).
 * The sounds are the ec... kinds (music.js EC_VOICES) and hvGang, hvChoir (HV_VOICES): nothing new in music.js. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const deg = (pp, g, up) => pp.tonic + (up || 0) + SCALE[pp.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
  const tune = (pp, line, up) => (line || []).map(([a, d, g, sh]) => [a, d, deg(pp, g, up) + (sh || 0), g]);
  // the lead, its harmony a third under in the key, and the crowd singing along an octave down ("whoa-oh")
  function sing(add, pp, line, up, voice, v, o) {
    const ln = tune(pp, line, up);
    E.line(add, ln, voice, v, o.slide ? { slide: 1 } : {});
    if (o.harm != null) E.line(add, ln.map(([a, d, , g]) => [a, d, deg(pp, g - 2, up)]), voice, v * 0.58, Object.assign({ side: 1 }, o.harm ? { g: o.harm } : {}));
    if (o.crowd) ln.forEach(([a, d, m]) => add(a, "hvChoir", { m: m - 12, d: d * 0.95, vow: "o", v: 0.55, g: o.crowd }));
  }
  const pick = (list, i) => (list && list.length ? list[i % list.length] : null);

  function ppBar(x) {
    const { bar, ch, add, st, song } = x, s = bar.style, i = bar.i, pp = song.pp, T = ch.q.tones, o = bar.o || {}, up = o.up || 0;
    const R = E.near(ch.root, st.prev == null ? 45 : st.prev, 40, 51);
    st.prev = R; st.up = up;
    // (in the fastest songs Easy keeps to beats one and three)
    const fast = song.bpm >= 180;
    const note = (a, d, m, op) => x.note(a, d, m, Object.assign(fast && a % 2 === 1 ? { easy: false } : {}, op || {}));
    const full = [R, R + 7, R + 12, R + 12 + T[1], R + 19];
    const ends = !x.bars[x.bi + 1] || x.bars[x.bi + 1].si !== bar.si;
    if (s === "end") {
      x.note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecStrum", { notes: full, d: 6, v: 1.1 }); add(0, "crash2", { v: 1 }); add(0, "ecKick", { v: 1 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 6 });
      sing(add, pp, [[0, 6, pp.endDeg == null ? 7 : pp.endDeg]], up, "crunch", 1, { harm: 0 });
      add(0, "hvGang", { v: 1, secs: 0.45 });
      return;
    }
    const bare = s === "intro" && i < (pp.bare || 0);
    // ----- Lion: [beat, beats, what, hold?], what semitones over the root, "t" the third, "a" a step into the next chord -----
    const nR = E.near(x.next.root, R, 40, 51), hi = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R ? hi(7) : nR > R ? nR - 1 : nR + 1;
    const STOP = i % 4 === 3 ? [[0, 1], [1, 1], [2, 1], [3, 1]] : [[0, 1.5], [2.5, 1.5]];
    const F = {
      intro: [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, "a"]],
      verse: i % 2 ? [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 7], [3, 1, 12]] : [[0, 1, 0], [1, 1, 0], [2, 1.5, 0], [3.5, 0.5, "a"]],
      pre: i % 4 === 3 ? [[0, 1, 0], [1, 1, 0], [2, 0.5, 0], [2.5, 0.5, 0], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, "a"]],
      chorus: i % 2 ? [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 12], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 12], [3, 1, 7]],
      half: i % 4 === 3 ? [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, "a"]] : [[0, 2, 0, 1], [2, 1.5, 0], [3.5, 0.5, "a"]],
      stop: STOP.map(([a, d], j, l) => [a, d, j === l.length - 1 ? "a" : 0]),
      build: i % 4 === 3 ? [[0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, "a"]] : [[0, 2.5, 0, 1], [3, 1, "a"]],
    };
    F.big = F.chorus;
    if (!bare) (F[s] || []).forEach(([a, d, w, h]) => note(a, d, w === "a" ? appr : hi(w === "t" ? T[1] : w), h ? { hold: true } : {}));
    // ----- the guitars -----
    const strum = (a, d, v, upst) => add(a, "ecStrum", { notes: full, d, v, up: !!upst });
    if (bare) for (let j = 0; j < 8; j++) strum(j * 0.5, 0.5, j % 2 ? 0.55 : 0.8, j % 2 === 1);
    else if (s === "intro") F.intro.forEach(([a, d]) => strum(a, d, 1));
    if (s === "verse") {
      for (let j = 0; j < 8; j++) if (!(i % 4 === 3 && j >= 4)) add(j * 0.5, "ecChug", { m: R, d: 0.25, v: j % 2 ? 0.45 : 0.6 });
      if (i % 4 === 3) { strum(2, 1, 0.9); strum(3, 1, 0.95); }
      const p = E.pool(ch, 64, 90), b = Math.max(0, p.findIndex((m) => m >= 71));
      [0, 2, 1, 3].forEach((k, j) => add(j, "ecTwinkle", { m: p[Math.min(p.length - 1, b + k)], d: 0.9, v: 0.5, pan: j % 2 ? 0.36 : -0.26, g: 2 }));
    }
    if (s === "pre") { [0, 1, 2, 3].forEach((b) => strum(b, 1, 0.72 + b * 0.06 + i * 0.03)); for (let j = 0; j < 4; j++) strum(j + 0.5, 0.5, 0.5, true); }
    if (s === "chorus" || s === "big") for (let j = 0; j < 8; j++) strum(j * 0.5, 0.5, j % 2 ? 0.7 : 1, j % 2 === 1);
    if (s === "half") {
      if (i % 4 === 3) { strum(0, 1.5, 1.05); strum(1.5, 1.5, 1); strum(3, 1, 1); }
      else { strum(0, 2, 1.05); add(2, "ecChug", { m: R, d: 0.25, v: 0.8 }); add(2.25, "ecChug", { m: R, d: 0.25, v: 0.7 }); strum(2.5, 1.5, 0.95); }
    }
    if (s === "stop") STOP.forEach(([a, d]) => strum(a, d, 1.05));
    if (s === "build") {
      if (i % 4 === 3) [0, 1, 2, 3].forEach((b) => strum(b, 1, 0.8 + b * 0.08)); else strum(0, 3.5, 0.75);
      // the stacked voices: the chord sung in three parts, rising a part each bar
      [R + 24, R + 24 + T[1], R + 31].slice(0, 1 + Math.min(2, i)).forEach((m, j) => add(0, "hvChoir", { m, d: 3.9, vow: "a", v: 0.6 - j * 0.08, pan: (j - 1) * 0.3 }));
    }
    // ----- the lead -----
    if (s === "intro" && pick(pp.intro, i)) sing(add, pp, pick(pp.intro, i), up, "crunch", 0.95, { harm: bare ? 4 : 3 });
    if (s === "verse") sing(add, pp, pick(pp.verse, i), up, "clean", 1, { harm: 4 });
    if (s === "pre") sing(add, pp, pick(pp.pre, i), up, "crunch", 0.95, { slide: 1, harm: 0 });
    if (s === "chorus" || s === "big") {
      sing(add, pp, pick(pp.chorus, i), up, "crunch", 1, { harm: 0, crowd: s === "big" ? 2 : 3 });
      if (s === "big") E.line(add, tune(pp, pick(pp.chorus, i), up - 12), "harm", 0.42, { g: 4, side: 2 });
    }
    if (s === "half") sing(add, pp, pick(pp.half, i), up, "crunch", 0.95, { harm: 3, crowd: 2 });
    if (s === "stop") sing(add, pp, pick(pp.stop, i), up, "crunch", 1, { harm: 0 });
    if (s === "build") sing(add, pp, pick(pp.build, i), up, "clean", 1, { harm: 0 });
    ((pp.hey || {})[s === "big" ? "chorus" : s] || []).forEach(([b, a]) => { if (b === i % 8) add(a, "hvGang", { v: 1 }); });
    // ----- the drums -----
    const hats = (v) => { for (let j = 0; j < 8; j++) add(j * 0.5, "chh", { v: j % 2 ? v * 0.6 : v }); };
    const fill = (from, n, v) => { for (let j = 0; j < n; j++) add(from + j * 0.25, j < 2 ? "ecSnare" : "tom", { v: v + j * 0.03, p: Math.min(7, j) }); };
    if (bare) {
      if (i === pp.bare - 1) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.35 + j * 0.08 });
    } else if (s === "intro") {
      F.intro.forEach(([a]) => { add(a, "ecKick", { v: 0.9 }); add(a, "crash2", { v: a === 0 ? 0.9 : 0.6 }); });
      [1, 2].forEach((b) => add(b, "ecSnare", { v: 0.8 })); hats(0.5);
      if (ends) fill(3, 4, 0.8);
    } else if (s === "verse") {
      hats(0.6); [0, 1.5, 2].forEach((b) => add(b, "ecKick", { v: 0.75 }));
      [1, 3].forEach((b) => { if (!(ends && b === 3)) add(b, "ecSnare", { v: 0.85 }); });
      if (i === 0) add(0, "crash2", { v: 0.75 });
      [0.75, 2.75].forEach((b) => add(b, "tap", { v: 0.3, g: 2 }));
      if (ends) fill(2.5, 6, 0.7);
    } else if (s === "pre") {
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecKick", { v: 0.55 });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 0.9 })); for (let b = 0; b < 4; b++) add(b, "ride", { v: 0.55 });
      if (i === 0) add(0, "crash2", { v: 0.8 });
      if (ends) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.45 + j * 0.08 });
    } else if (s === "chorus" || s === "big") {
      if (i % 2 === 0) add(0, "crash2", { v: i % 4 === 0 ? 0.95 : 0.7 });
      if (pp.beat === "polka") {
        for (let b = 0; b < 4; b++) { add(b, "ecKick", { v: 0.8 }); add(b, "ride", { v: 0.6 }); if (!(ends && b >= 2)) add(b + 0.5, "ecSnare", { v: 0.85 }); }
        for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.4, g: 2 });
      } else {
        hats(0.8); [0, 0.75, 2, 2.5].forEach((b) => add(b, "ecKick", { v: 0.8 }));
        [1, 3].forEach((b) => { if (!(ends && b === 3)) add(b, "ecSnare", { v: 1 }); });
        if (!ends && i % 2 === 1) { add(3.5, "ecSnare", { v: 0.5 }); add(3.75, "ecSnare", { v: 0.65 }); }
        for (let j = 0; j < 4; j++) add(j + 0.5, "ohat", { v: 0.5, g: 2 });
      }
      if (ends) fill(2, 8, 0.75);
      if (s === "big") add(2, "crash2", { v: 0.5, g: 4 });
    } else if (s === "half") {
      add(0, "crash2", { v: 0.85 }); add(0, "tom", { v: 0.6, p: 7 });
      (i % 4 === 3 ? [0, 1.5, 3] : [0, 1.5, 1.75]).forEach((b) => add(b, "ecKick", { v: 0.9 }));
      add(2, "ecSnare", { v: 1.05 });
      for (let b = 0; b < 4; b++) add(b, "ride", { v: 0.55 });
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.4, g: 3 });
      if (i % 4 === 3) fill(3.5, 2, 0.85);
    } else if (s === "stop") {
      STOP.forEach(([a]) => { add(a, "ecKick", { v: 0.95 }); add(a, "ecSnare", { v: 0.9 }); add(a, "crash2", { v: 0.7 }); });
      if (i % 4 !== 3) [1, 2, 3.5].forEach((b) => add(b, "chh", { v: 0.45 }));
    } else if (s === "build") {
      // quiet at first, then the kick on every beat and a snare roll climbing into the last chorus
      if (i === 0) add(0, "crash2", { v: 0.6 });
      if (i >= 1) for (let b = 0; b < 4; b++) add(b, "ecKick", { v: 0.4 + i * 0.12 });
      if (i >= 2) for (let j = 0; j < 8; j++) add(j * 0.5, "ecSnare", { v: 0.3 + i * 0.08 + j * 0.02 });
      if (i % 4 === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.6 + j * 0.05 });
    }
  }
  S.writer("ppBar", ppBar);

  const BAND = ["lion", "pepper", "leelee", "luigi", "snowpig"];
  JJ_SONGS.add("poppunk", [
    // Bus Stop Daydream (D major, 160): the gentlest one. Guitar alone, then the band; one breakdown, one big chorus.
    { id: "bus-stop-daydream", col: "#8fdc9a", name: "Bus Stop Daydream", feel: "pop", bpm: 160, key: "D", blurb: "bright power chords and a sing-along chorus",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 2301, compose: "ppBar", bright: true, finale: true,
      pp: {
        tonic: 74, mode: "M", bare: 2,
        intro: [null, null, [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 4], [2, 0.5, 5], [2.5, 1.5, 4]], [[0, 1, 2], [1, 1, 1], [2, 2, 0]]],
        verse: [
          [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 2], [2, 0.5, 1], [2.5, 1, 2], [3.5, 0.5, 4]],
          [[0, 1.5, 1], [1.5, 0.5, 0], [2, 1, -1], [3, 1, -3]],
          [[0.5, 0.5, 0], [1, 0.5, 0], [1.5, 0.5, 0], [2, 0.5, 1], [2.5, 1, 2], [3.5, 0.5, 1]],
          [[0, 2, -2], [2.5, 0.5, -1], [3, 1, 0]],
          [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 4], [2, 0.5, 4], [2.5, 1, 5], [3.5, 0.5, 4]],
          [[0, 1.5, 4], [1.5, 0.5, 2], [2, 1, 1], [3, 1, -1]],
          [[0.5, 0.5, 0], [1, 0.5, 1], [1.5, 0.5, 2], [2, 1, 4], [3, 1, 2]],
          [[0, 3, 1], [3.5, 0.5, -1]],
        ],
        pre: [[[0, 1, -2], [1, 1, -1], [2, 2, 0]], [[0, 1, 0], [1, 1, 1], [2, 2, 2]], [[0, 1, 1], [1, 1, 2], [2, 2, 4]], [[0, 3, 4], [3, 0.5, 5], [3.5, 0.5, 6]]],
        chorus: [
          [[0, 0.5, 2], [0.5, 1, 5], [1.5, 0.5, 4], [2, 1, 5], [3, 1, 7]],
          [[0, 2, 7], [2, 1, 4], [3, 1, 2]],
          [[0, 0.5, 1], [0.5, 1, 4], [1.5, 0.5, 1], [2, 1, 4], [3, 1, 6]],
          [[0, 3, 5], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 0.5, 2], [0.5, 1, 5], [1.5, 0.5, 4], [2, 1, 5], [3, 1, 7]],
          [[0, 2, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 1, 6], [1, 1, 7], [2, 1.5, 8], [3.5, 0.5, 7]],
          [[0, 1, 6], [1, 3, 4]],
        ],
        half: [[[0, 2, 2], [2, 2, 1]], [[0, 2, 0], [2, 2, -2]], [[0, 2, 0], [2, 1, 1], [3, 1, 2]], [[0, 4, 1]]],
        hey: { chorus: [[3, 3]], half: [[3, 2]] },
      },
      sections: [
        [["DM", "AM", "Bm", "GM"], "intro"],
        [["DM", "AM", "Bm", "GM", "DM", "AM", "Bm", "GM"], "verse", "head"],
        [["Em", "GM", "Em", "AM"], "pre", "head"],
        [["GM", "DM", "AM", "Bm", "GM", "DM", "AM", "AM"], "chorus", "head"],
        [["DM", "AM", "Bm", "GM"], "verse", "head"],
        [["GM", "DM", "AM", "Bm", "GM", "DM", "AM", "AM"], "chorus", "head", { lead: "trumpet" }],
        [["Bm", "GM", "DM", "AM"], "half", "head"],
        [["GM", "DM", "AM", "Bm", "GM", "DM", "AM", "AM"], "big", "head"],
      ], end: "DM" },

    // Scraped Knees Club (E major, 176): the skate beat in the choruses, a stop-time bit with gang shouts.
    { id: "scraped-knees-club", col: "#ff7a6b", name: "Scraped Knees Club", feel: "pop", bpm: 176, key: "E", blurb: "a fast skate beat and gang shouts",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 2303, compose: "ppBar", bright: true, finale: true,
      pp: {
        tonic: 76, mode: "M", beat: "polka",
        intro: [
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 4], [2, 0.5, 2], [2.5, 0.5, 4], [3, 1, 0]],
          [[0, 0.5, 0], [0.5, 0.5, 2], [1, 0.5, 5], [1.5, 0.5, 2], [2, 1, 4], [3, 1, 2]],
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 4], [2, 0.5, 2], [2.5, 0.5, 4], [3, 1, 7]],
          [[0, 1, 1], [1, 1, -1], [2, 2, -3]],
        ],
        verse: [
          [[0, 0.5, 0], [0.5, 0.5, -1], [1, 0.5, 0], [1.5, 0.5, 2], [2, 1, 0], [3, 0.5, -2], [3.5, 0.5, -1]],
          [[0, 1.5, 0], [1.5, 0.5, -2], [2, 2, -3]],
          [[0, 0.5, -1], [0.5, 0.5, 0], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 2], [3, 1, 0]],
          [[0, 3, -1], [3.5, 0.5, -3]],
          [[0, 0.5, 2], [0.5, 0.5, 1], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 2], [3, 0.5, 0], [3.5, 0.5, 1]],
          [[0, 1.5, 2], [1.5, 0.5, 0], [2, 2, -2]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 4], [3, 1, 2]],
          [[0, 2, 1], [2, 1, -1], [3, 1, 1]],
        ],
        pre: [[[0, 2, 0], [2, 2, 2]], [[0, 2, 1], [2, 2, 3]], [[0, 2, 2], [2, 2, 4]], [[0, 2, 5], [2, 2, 6]]],
        chorus: [
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 5], [3, 1, 4]],
          [[0, 2, 4], [2, 1, 2], [3, 1, 0]],
          [[0, 0.5, 3], [0.5, 1.5, 6], [2, 1, 4], [3, 1, 3]],
          [[0, 3, 2], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 5], [3, 1, 7]],
          [[0, 2, 7], [2, 1, 6], [3, 1, 4]],
          [[0, 1, 5], [1, 1, 6], [2, 1.5, 8], [3.5, 0.5, 7]],
          [[0, 4, 6]],
        ],
        stop: [[[0, 0.5, 4], [0.5, 0.5, 4], [1, 1, 2]], [[0, 0.5, 4], [0.5, 0.5, 5], [1, 1, 4]], [[0, 0.5, 5], [0.5, 0.5, 5], [1, 1, 3]], [[0, 1, 3], [1, 1, 4], [2, 1, 5], [3, 1, 6]]],
        half: [[[0, 2, 2], [2, 1.5, 0], [3.5, 0.5, -1]], [[0, 3, 0]], [[0, 1, -1], [1, 1, 0], [2, 2, 2]], [[0, 4, 1]]],
        build: [[[0, 2, 0], [2, 2, 2]], [[0, 2, 2], [2, 2, 4]], [[0, 2, 4], [2, 2, 5]], [[0, 1, 4], [1, 1, 5], [2, 1, 6], [3, 1, 7]]],
        hey: { chorus: [[3, 3], [7, 2]], stop: [[0, 2], [1, 2], [2, 2]], half: [[1, 2], [3, 2]] },
      },
      sections: [
        [["C#m", "AM", "EM", "BM"], "intro"],
        [["C#m", "AM", "EM", "BM", "C#m", "AM", "EM", "BM"], "verse", "head"],
        [["AM", "EM", "BM", "C#m", "AM", "EM", "BM", "BM"], "chorus", "head"],
        [["EM", "EM", "AM", "BM"], "stop", "head"],
        [["C#m", "AM", "EM", "BM"], "verse", "head"],
        [["AM", "BM", "C#m", "BM"], "pre", "head"],
        [["AM", "EM", "BM", "C#m", "AM", "EM", "BM", "BM"], "chorus", "head", { lead: "sax" }],
        [["C#m", "AM", "EM", "BM"], "half", "head"],
        [["AM", "BM", "C#m", "BM"], "build", "head"],
        [["AM", "EM", "BM", "C#m", "AM", "EM", "BM", "BM"], "big", "head"],
      ], end: "EM" },

    // Rooftop Fireworks (A major, 186): the fastest. A long half-time breakdown, then the last chorus a step up (B).
    { id: "rooftop-fireworks", col: "#ffd45e", name: "Rooftop Fireworks", feel: "pop", bpm: 186, key: "A", blurb: "a long breakdown, then the key goes up",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 2307, compose: "ppBar", bright: true, finale: true,
      pp: {
        tonic: 69, mode: "M", endDeg: 7,
        intro: [
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 4], [2, 0.5, 2], [2.5, 0.5, 4], [3, 0.5, 6], [3.5, 0.5, 7]],
          [[0, 1.5, 6], [1.5, 0.5, 4], [2, 1, 1], [3, 1, 4]],
          [[0, 0.5, 2], [0.5, 0.5, 5], [1, 0.5, 7], [1.5, 0.5, 5], [2, 0.5, 2], [2.5, 0.5, 5], [3, 0.5, 7], [3.5, 0.5, 8]],
          [[0, 3, 8], [3, 0.5, 7], [3.5, 0.5, 6]],
        ],
        verse: [
          [[0.5, 0.5, 0], [1, 0.5, 0], [1.5, 0.5, 1], [2, 0.5, 2], [2.5, 0.5, 2], [3, 1, 2]],
          [[0, 0.5, 1], [0.5, 1, 1], [1.5, 0.5, 0], [2, 1, -1], [3, 1, -3]],
          [[0.5, 0.5, 0], [1, 0.5, 0], [1.5, 0.5, 1], [2, 0.5, 2], [2.5, 0.5, 4], [3, 1, 2]],
          [[0, 3, 0], [3.5, 0.5, -1]],
          [[0.5, 0.5, 2], [1, 0.5, 2], [1.5, 0.5, 3], [2, 0.5, 4], [2.5, 0.5, 4], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 1, 6], [1.5, 0.5, 4], [2, 1, 3], [3, 1, 1]],
          [[0.5, 0.5, 2], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 1, 5]],
          [[0, 4, 3]],
        ],
        pre: [[[0, 1, 1], [1, 1, 3], [2, 2, 5]], [[0, 1, 3], [1, 1, 5], [2, 2, 7]], [[0, 1, 4], [1, 1, 6], [2, 2, 8]], [[0, 2, 8], [2, 1, 7], [3, 0.5, 6], [3.5, 0.5, 4]]],
        chorus: [
          [[0, 0.5, 5], [0.5, 1.5, 7], [2, 0.5, 7], [2.5, 0.5, 8], [3, 1, 7]],
          [[0, 2, 4], [2, 1, 2], [3, 1, 0]],
          [[0, 0.5, 4], [0.5, 1.5, 8], [2, 1, 6], [3, 1, 4]],
          [[0, 3, 5], [3, 0.5, 4], [3.5, 0.5, 4]],
          [[0, 0.5, 5], [0.5, 1.5, 7], [2, 0.5, 7], [2.5, 0.5, 8], [3, 1, 7]],
          [[0, 2, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 1, 8], [1, 1, 7], [2, 1, 6], [3, 1, 8]],
          [[0, 4, 6]],
        ],
        half: [
          [[0, 1.5, 5], [1.5, 1.5, 4], [3, 1, 2]], [[0, 3, 3], [3, 1, 2]], [[0, 1.5, 2], [1.5, 1.5, 4], [3, 1, 7]], [[0, 4, 6]],
          [[0, 1.5, 7], [1.5, 1.5, 5], [3, 1, 4]], [[0, 3, 5], [3, 1, 3]], [[0, 1.5, 4], [1.5, 1.5, 7], [3, 1, 9]], [[0, 4, 8]],
        ],
        hey: { chorus: [[3, 3]], half: [[1, 2], [3, 2], [5, 2], [7, 0]] },
      },
      sections: [
        [["AM", "EM", "F#m", "DM"], "intro"],
        [["AM", "EM", "F#m", "DM", "AM", "EM", "F#m", "DM"], "verse", "head"],
        [["Bm", "DM", "EM", "EM"], "pre", "head"],
        [["DM", "AM", "EM", "F#m", "DM", "AM", "EM", "EM"], "chorus", "head"],
        [["AM", "EM", "F#m", "DM"], "verse", "head"],
        [["Bm", "DM", "EM", "EM"], "pre", "head"],
        [["DM", "AM", "EM", "F#m", "DM", "AM", "EM", "EM"], "chorus", "head", { lead: "trumpet" }],
        [["F#m", "DM", "AM", "EM", "F#m", "DM", "AM", "EM"], "half", "head"],
        [["EM", "BM", "F#M", "G#m", "EM", "BM", "F#M", "F#M"], "big", "head", { up: 2 }],
      ], end: "BM" },

    // Paper Plane Getaway (F# minor, 172): a darker one, stop-time hits to open, a half-time breakdown mid-song.
    { id: "paper-plane-getaway", col: "#8fc6f0", name: "Paper Plane Getaway", feel: "pop", bpm: 172, key: "F#m", blurb: "minor chords, stop-time hits and a big build",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 2311, compose: "ppBar", bright: true, finale: true,
      pp: {
        tonic: 66, mode: "m", endDeg: 7,
        stop: [
          [[0, 0.5, 7], [0.5, 0.5, 7], [1, 1, 6], [2, 0.5, 4], [2.5, 1.5, 4]],
          [[0, 1, 5], [1, 1, 4], [2, 2, 2]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 1, 2], [2, 1, 4], [3, 1, 6]],
          [[0, 1, 8], [1, 1, 8], [2, 1, 8], [3, 1, 8]],
        ],
        verse: [
          [[0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 4], [2, 0.5, 5], [2.5, 1, 4], [3.5, 0.5, 2]],
          [[0, 1.5, 2], [1.5, 0.5, 0], [2, 2, -2]],
          [[0.5, 0.5, 0], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 4], [3, 1, 2]],
          [[0, 3, 1], [3.5, 0.5, -1]],
          [[0.5, 0.5, 4], [1, 0.5, 4], [1.5, 0.5, 5], [2, 0.5, 6], [2.5, 1, 7], [3.5, 0.5, 6]],
          [[0, 1.5, 5], [1.5, 0.5, 4], [2, 2, 2]],
          [[0.5, 0.5, 4], [1, 0.5, 6], [1.5, 0.5, 4], [2, 1, 2], [3, 1, 4]],
          [[0, 2, 1], [2, 2, 3]],
        ],
        chorus: [
          [[0, 0.5, 7], [0.5, 1.5, 9], [2, 1, 7], [3, 1, 5]],
          [[0, 2, 8], [2, 1, 6], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 6], [3, 1, 7]],
          [[0, 3, 4], [3, 0.5, 6], [3.5, 0.5, 7]],
          [[0, 0.5, 7], [0.5, 1.5, 9], [2, 1, 7], [3, 1, 5]],
          [[0, 2, 10], [2, 1, 9], [3, 1, 8]],
          [[0, 1, 9], [1, 1, 8], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 4, 8]],
        ],
        half: [[[0, 2, 4], [2, 2, 2]], [[0, 4, 0]], [[0, 2, 2], [2, 2, 3]], [[0, 4, 1]]],
        build: [[[0, 1, 4], [1, 1, 5], [2, 2, 7]], [[0, 1, 5], [1, 1, 7], [2, 2, 9]], [[0, 1, 7], [1, 1, 8], [2, 2, 10]], [[0, 1, 8], [1, 1, 8], [2, 1, 9], [3, 1, 10]]],
        hey: { stop: [[0, 3.5], [2, 3.5]], chorus: [[3, 3], [7, 2]], half: [[1, 2], [3, 0]] },
      },
      sections: [
        [["F#m", "DM", "AM", "EM"], "stop"],
        [["F#m", "DM", "AM", "EM", "F#m", "DM", "AM", "EM"], "verse", "head"],
        [["DM", "EM", "F#m", "F#m", "DM", "EM", "AM", "EM"], "chorus", "head"],
        [["F#m", "F#m", "DM", "EM"], "half", "head", { lead: "sax" }],
        [["F#m", "DM", "AM", "EM", "F#m", "DM", "AM", "EM"], "verse", "head"],
        [["DM", "EM", "F#m", "F#m", "DM", "EM", "AM", "EM"], "chorus", "head"],
        [["F#m", "DM", "AM", "EM"], "stop", "head"],
        [["DM", "EM", "F#m", "EM"], "build", "head"],
        [["DM", "EM", "F#m", "F#m", "DM", "EM", "AM", "EM"], "big", "head"],
      ], end: "F#m" },
  ]);
})();
