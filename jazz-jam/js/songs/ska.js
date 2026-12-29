/* Jazz Jam: the Ska crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Every song here is written out bar by bar by this file's own writer (compose: "skBar"), from the song's sk field:
 *   tonic, mode   the midi of the tune's degree 0, and "M" or "m"
 *   intro, verse, chorus, solo, drop, punk, half, stop   the horn tunes by part, a list of bars, [beat, beats, degree,
 *                 sharp?] a note (the lead horn plays it, the other horn a third under, a low horn an octave down)
 *   walk          Lion walks in quarters (two-tone); otherwise he bounces (rocksteady)
 *   four          the kick on every beat (the fast two-tone)
 * The styles: intro (a horn fanfare), verse, chorus (the skank, the organ, the horns), steady (a rocksteady chorus),
 * solo (one horn alone), drop (the one-drop: the beat on three, the organ bubbling), stop (stop-time hits), punk (the
 * ska-punk's distorted chorus), half (its half-time breakdown). A section's fourth field can carry { lead: "sax" }.
 * The sounds: the sk... kinds (music.js SK_VOICES: skSkank, skOrgan, skStab), the horns ("lead"), and for the
 * ska-punk the ec... guitars and drums (EC_VOICES) and hvGang. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const deg = (sk, g) => sk.tonic + SCALE[sk.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
  const pick = (list, i) => (list && list.length ? list[i % list.length] : null);

  function skBar(x) {
    const { bar, ch, add, st, song } = x, s = bar.style, i = bar.i, sk = song.sk, T = ch.q.tones, o = bar.o || {};
    const R = E.near(ch.root, st.prev == null ? 45 : st.prev, 40, 51);
    st.prev = R;
    const fast = song.bpm >= 180;
    const note = (a, d, m, op) => x.note(a, d, m, Object.assign(fast && a % 2 === 1 ? { easy: false } : {}, op || {}));
    const ends = !x.bars[x.bi + 1] || x.bars[x.bi + 1].si !== bar.si;
    const lead = o.lead || song.lead, other = lead === "trumpet" ? "sax" : "trumpet";
    // the chord's voicings: the skank up high, the organ in the middle, the horn stabs on top, the punk guitars
    const skank = E.pool(ch, 62, 74, []), organ = E.pool(ch, 55, 67, []), stab = E.pool(ch, 63, 77, []).slice(-3);
    const full = [R, R + 7, R + 12, R + 12 + T[1], R + 19];
    // ----- the horns -----
    const blow = (line, inst, v, shift, ex) => (line || []).forEach(([a, d, g, sh]) => add(a, "lead", Object.assign({ m: deg(sk, g + (shift || 0)) + (shift ? 0 : sh || 0), d: d >= 1 ? d * 0.9 : d * 0.7, inst, v }, ex || {})));
    const horns = (line, v, solo) => {
      blow(line, lead, v);
      if (solo) return;
      blow(line, other, v * 0.6, -2);
      (line || []).forEach(([a, d, g, sh]) => add(a, "lead", { m: deg(sk, g) + (sh || 0) - 12, d: d >= 1 ? d * 0.9 : d * 0.7, inst: "sax", v: 0.45, g: 3 }));
    };
    if (s === "end") {
      x.note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "skStab", { notes: stab, d: 5, v: 1.1, fall: 1 }); add(0, "skOrgan", { notes: organ, d: 5, v: 1 });
      blow([[0, 5.5, sk.endDeg == null ? 7 : sk.endDeg]], lead, 1); blow([[0, 5.5, sk.endDeg == null ? 7 : sk.endDeg]], other, 0.6, -2);
      add(0, "crash2", { v: 1 }); add(0, "ecKick", { v: 1 }); add(0, "ecSnare", { v: 0.9 });
      if (sk.punk) add(0, "ecStrum", { notes: full, d: 6, v: 1.05 });
      return;
    }
    // ----- Lion: [beat, beats, what, hold?], what semitones over the root, "t" the third, "a" a step into the next chord -----
    const nR = E.near(x.next.root, R, 40, 51), hi = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R ? hi(7) : nR > R ? nR - 1 : nR + 1;
    const HITS = i % 4 === 3 ? [[0, 1], [1, 1], [2, 1], [3, 1]] : [[0, 1.5], [1.5, 1], [3, 1]];
    const walk = i % 2 ? [[0, 1, 0], [1, 1, 7], [2, 1, 12], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1, 0], [1, 1, "t"], [2, 1, 7], [3, 1, "a"]];
    const bounce = i % 2 ? [[0, 1, 0], [1, 0.5, 7], [1.5, 0.5, 12], [2, 1.5, 0], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 7], [3, 1, 12]];
    const quick = i % 2 ? [[0, 1.5, 0], [1.5, 1.5, 7], [3, 1, "a"]] : [[0, 1, 0], [1, 1, 7], [2, 1.5, 12], [3.5, 0.5, "a"]];
    const groove = fast ? quick : sk.walk ? walk : bounce;
    const F = {
      intro: HITS.map(([a, d], j, l) => [a, d, j === l.length - 1 ? "a" : 0]),
      verse: groove, chorus: groove, steady: groove, solo: groove,
      drop: i % 2 ? [[0.5, 1, 0], [1.5, 0.5, "t"], [2, 1, 7], [3, 0.5, 12], [3.5, 0.5, "a"]] : [[0, 2, 0, 1], [2.5, 0.5, 7], [3, 1, 12]],
      stop: HITS.map(([a, d], j, l) => [a, d, j === l.length - 1 ? "a" : 0]),
      punk: i % 2 ? [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, "a"]] : [[0, 1, 0], [1, 1, 0], [2, 1, 12], [3, 1, 7]],
      half: i % 4 === 3 ? [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, "a"]] : [[0, 2, 0, 1], [2, 1.5, 0], [3.5, 0.5, "a"]],
    };
    (F[s] || []).forEach(([a, d, w, h]) => note(a, d, w === "a" ? appr : hi(w === "t" ? T[1] : w), h ? { hold: true } : {}));
    // ----- the skank, the organ and the stabs -----
    const offbeats = (k, ex) => [0.5, 1.5, 2.5, 3.5].forEach((a) => add(a, k, Object.assign({}, ex)));
    const skanky = s === "verse" || s === "chorus" || s === "steady" || s === "solo" || s === "drop";
    if (skanky) {
      offbeats("skSkank", { notes: skank, v: s === "drop" ? 0.85 : 1 });
      if (s === "drop" || s === "steady") offbeats("skOrgan", { notes: organ, d: 0.3, v: 0.9 });
      else offbeats("skOrgan", { notes: organ, d: 0.3, v: 0.8, g: 2 });
      if (s === "drop") [0.75, 2.75].forEach((a) => add(a, "skOrgan", { m: organ[0], d: 0.2, v: 0.8 }));   // the bubble's little low notes
      if (s === "chorus") { if (i % 2 === 1) add(3.5, "skStab", { notes: stab, d: 0.4, v: 0.8, g: 2 }); }
      if (s === "verse" && i % 4 === 3) [[2.5, 0.4], [3.5, 0.4]].forEach(([a, d]) => add(a, "skStab", { notes: stab, d, v: 0.75, g: 3 }));
    }
    if (s === "intro" || s === "stop") HITS.forEach(([a, d]) => { add(a, "skStab", { notes: stab, d: Math.min(d, 1) * 0.6, v: 1 }); add(a, "skOrgan", { notes: organ, d: Math.min(d, 1) * 0.5, v: 0.9 }); if (sk.punk) add(a, "ecStrum", { notes: full, d, v: 1 }); });
    if (s === "punk") { for (let j = 0; j < 8; j++) add(j * 0.5, "ecStrum", { notes: full, d: 0.5, v: j % 2 ? 0.7 : 1, up: j % 2 === 1 }); if (i % 2 === 1) add(3.5, "skStab", { notes: stab, d: 0.4, v: 0.9 }); }
    if (s === "half") {
      if (i % 4 === 3) [[0, 1.5], [1.5, 1.5], [3, 1]].forEach(([a, d]) => add(a, "ecStrum", { notes: full, d, v: 1 }));
      else { add(0, "ecStrum", { notes: full, d: 2, v: 1.05 }); add(2, "ecChug", { m: R, d: 0.25, v: 0.8 }); add(2.25, "ecChug", { m: R, d: 0.25, v: 0.7 }); add(2.5, "ecStrum", { notes: full, d: 1.5, v: 0.95 }); }
      [0.5, 1.5].forEach((a) => add(a, "skStab", { notes: stab, d: 0.35, v: 0.85 }));
    }
    // ----- the horns' tunes -----
    if (s === "intro") horns(pick(sk.intro, i), 1);
    if (s === "verse") blow(pick(sk.verse, i), lead, 0.95);
    if (s === "chorus" || s === "steady" || s === "punk") horns(pick(sk[s === "punk" ? "punk" : "chorus"], i), 1);
    if (s === "solo") horns(pick(sk.solo, i), 1, true);
    if (s === "drop") blow(pick(sk.drop, i), lead, 0.85);
    if (s === "stop") horns(pick(sk.stop, i), 1);
    if (s === "half") horns(pick(sk.half, i), 0.95);
    ((sk.hey || {})[s] || []).forEach(([b, a]) => { if (b === i % 8) add(a, "hvGang", { v: 0.9 }); });
    // ----- the drums -----
    const fill = (from, n, v) => { for (let j = 0; j < n; j++) add(from + j * 0.25, j < 2 ? "ecSnare" : "tom", { v: v + j * 0.03, p: Math.min(7, j) }); };
    const snare = sk.punk ? "ecSnare" : "snare", kick = sk.punk ? "ecKick" : "kick";
    if (s === "intro" || s === "stop") {
      HITS.forEach(([a]) => { add(a, kick, { v: 1 }); add(a, snare, { v: 0.9 }); add(a, "crash2", { v: a === 0 ? 0.8 : 0.5 }); });
      if (i % 4 !== 3) [1, 2.5].forEach((b) => add(b, "chh", { v: 0.45 }));
    } else if (s === "verse" || s === "chorus" || s === "solo") {
      // two-tone: the kick on one and three (or every beat), the snare on two and four, the open hat on the off-beats
      (sk.four ? [0, 1, 2, 3] : [0, 2]).forEach((b) => add(b, kick, { v: 0.85 }));
      [1, 3].forEach((b) => { if (!(ends && b === 3)) add(b, snare, { v: s === "verse" ? 0.8 : 0.95 }); });
      for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.5 }); add(b + 0.5, "ohat", { v: 0.6 }); }
      if (s !== "verse" && i % 4 === 0) add(0, "crash2", { v: 0.7 });
      if (s === "solo") for (let b = 0; b < 4; b++) add(b, "ride", { v: 0.5, g: 2 });
      [0.75, 2.75].forEach((b) => add(b, "tap", { v: 0.3, g: 2 }));
      if (ends) fill(3, 4, 0.75);
    } else if (s === "steady") {
      [0, 2].forEach((b) => add(b, kick, { v: 0.75 })); [1, 3].forEach((b) => add(b, "rim", { v: 0.9 }));
      if (!ends) add(3, snare, { v: 0.55, g: 2 });
      for (let j = 0; j < 8; j++) add(j * 0.5, "chh", { v: j % 2 ? 0.55 : 0.4 });
      if (i % 4 === 0) add(0, "crash2", { v: 0.6 });
      if (ends) fill(3, 4, 0.7);
    } else if (s === "drop") {
      // the one-drop: nothing on one, the kick and the snare together on three
      add(2, kick, { v: 0.95 }); add(2, snare, { v: 0.7 }); add(2, "rim", { v: 0.8 });
      for (let j = 0; j < 8; j++) add(j * 0.5, "chh", { v: j % 2 ? 0.5 : 0.35 });
      if (i % 2 === 1) [3.25, 3.75].forEach((b) => add(b, "chh", { v: 0.3 }));
      if (ends) fill(3, 4, 0.6);
    } else if (s === "punk") {
      if (i % 2 === 0) add(0, "crash2", { v: i % 4 === 0 ? 0.95 : 0.7 });
      for (let b = 0; b < 4; b++) { add(b, "ecKick", { v: 0.8 }); add(b, "ride", { v: 0.6 }); if (!(ends && b >= 2)) add(b + 0.5, "ecSnare", { v: 0.85 }); }
      if (ends) fill(2, 8, 0.75);
    } else if (s === "half") {
      add(0, "crash2", { v: 0.85 }); add(0, "tom", { v: 0.6, p: 7 });
      (i % 4 === 3 ? [0, 1.5, 3] : [0, 1.5, 1.75]).forEach((b) => add(b, "ecKick", { v: 0.9 }));
      add(2, "ecSnare", { v: 1.05 });
      for (let b = 0; b < 4; b++) add(b, "ride", { v: 0.55 });
      if (i % 4 === 3) fill(3.5, 2, 0.85);
    }
  }
  S.writer("skBar", skBar);

  const BAND = ["lion", "pepper", "leelee", "luigi", "snowpig"];
  JJ_SONGS.add("ska", [
    // Checkerboard Stroll (G major, 112): the gentlest. A rocksteady bounce, a one-drop in the middle.
    { id: "checkerboard-stroll", col: "#fffaf3", name: "Checkerboard Stroll", feel: "pop", bpm: 112, key: "G", blurb: "a slow ska bounce, organ and horns",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 2401, compose: "skBar", finale: true,
      sk: {
        tonic: 67, mode: "M",
        intro: [
          [[0, 0.5, 4], [0.5, 0.5, 4], [1.5, 0.5, 4], [2, 1, 7], [3, 1, 4]],
          [[0, 0.5, 2], [0.5, 0.5, 4], [1, 1, 6], [2, 2, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 1, 9]],
          [[0, 3, 8], [3, 1, 6]],
        ],
        verse: [
          [[0, 1, 4], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 1, 4], [1, 1, 2], [2, 2, -2]],
          [[0, 1, 2], [1, 0.5, 0], [1.5, 0.5, 2], [2, 1.5, 5], [3.5, 0.5, 4]],
          [[0, 3, 1], [3, 1, -1]],
          [[0, 1, 4], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 1, 4], [1, 1, 6], [2, 2, 7]],
          [[0, 1, 9], [1, 0.5, 7], [1.5, 0.5, 5], [2, 1.5, 4], [3.5, 0.5, 2]],
          [[0, 4, 1]],
        ],
        chorus: [
          [[0.5, 0.5, 4], [1, 0.5, 5], [1.5, 0.5, 4], [2, 1, 2], [3, 1, 4]],
          [[0.5, 0.5, 5], [1, 0.5, 6], [1.5, 0.5, 5], [2, 1, 1], [3, 1, 5]],
          [[0, 1.5, 7], [1.5, 0.5, 6], [2, 1, 4], [3, 1, 2]],
          [[0, 2, 4], [2, 2, 2]],
          [[0.5, 0.5, 4], [1, 0.5, 5], [1.5, 0.5, 4], [2, 1, 2], [3, 1, 4]],
          [[0.5, 0.5, 5], [1, 0.5, 6], [1.5, 0.5, 5], [2, 1, 1], [3, 1, 5]],
          [[0, 1, 7], [1, 1, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 4, 7]],
        ],
        drop: [[[0, 1, -2], [1, 1, 0], [2, 2, 2]], [[0, 1, 0], [1, 1, 2], [2, 2, 4]], [[0, 1, 2], [1, 1, 4], [2, 2, 7]], [[0, 4, 6]]],
      },
      sections: [
        [["GM", "Em", "CM", "DM"], "intro", "head"],
        [["GM", "Em", "CM", "DM", "GM", "Em", "CM", "DM"], "verse", "head"],
        [["CM", "DM", "GM", "Em", "CM", "DM", "GM", "GM"], "steady", "head"],
        [["Em", "CM", "GM", "DM"], "drop", "head", { lead: "sax" }],
        [["CM", "DM", "GM", "Em", "CM", "DM", "GM", "GM"], "steady", "head"],
      ], end: "GM" },

    // Two-Tone Teacups (Bb major, 156): the classic quick ska, Lion walking, a trumpet solo, stop-time hits.
    { id: "two-tone-teacups", col: "#3a2a26", name: "Two-Tone Teacups", feel: "pop", bpm: 156, key: "Bb", blurb: "quick upstrokes, a walking bass and a trumpet solo",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 2403, compose: "skBar", finale: true,
      sk: {
        tonic: 70, mode: "M", walk: true, endDeg: 7,
        intro: [
          [[0, 0.5, 7], [0.5, 0.5, 6], [1, 0.5, 4], [1.5, 0.5, 2], [2, 0.5, 4], [2.5, 0.5, 4], [3, 1, 7]],
          [[0, 0.5, 5], [0.5, 0.5, 4], [1, 0.5, 2], [1.5, 0.5, 0], [2, 1, 2], [3, 1, 5]],
          [[0, 0.5, 3], [0.5, 0.5, 2], [1, 0.5, 0], [1.5, 0.5, -2], [2, 1, 0], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 6], [1.5, 0.5, 6], [2, 2, 8]],
        ],
        verse: [
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 4], [2, 0.5, 4], [2.5, 0.5, 5], [3, 1, 4]],
          [[0, 0.5, 2], [0.5, 0.5, 0], [1, 1, 2], [2, 1, -2], [3, 1, 0]],
          [[0, 0.5, 3], [0.5, 0.5, 2], [1, 1, 3], [2, 0.5, 3], [2.5, 0.5, 4], [3, 1, 5]],
          [[0, 3, 6], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 4], [2, 0.5, 7], [2.5, 0.5, 6], [3, 1, 4]],
          [[0, 0.5, 5], [0.5, 0.5, 4], [1, 1, 2], [2, 1, 1], [3, 1, -2]],
          [[0, 1, 0], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1, 4], [3, 1, 5]],
          [[0, 4, 1]],
        ],
        chorus: [
          [[0, 1, 7], [1, 0.5, 7], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 6], [1, 0.5, 6], [1.5, 0.5, 7], [2, 1, 6], [3, 1, 4]],
          [[0, 1, 5], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 6], [3, 1, 2]],
          [[0, 3, 2], [3, 1, 1]],
          [[0, 1, 7], [1, 0.5, 7], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 6], [1, 0.5, 6], [1.5, 0.5, 7], [2, 1, 6], [3, 1, 4]],
          [[0, 1, 9], [1, 1, 8], [2, 1, 7], [3, 1, 6]],
          [[0, 4, 7]],
        ],
        solo: [
          [[0, 0.5, 5], [0.5, 0.5, 7], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 5], [3, 0.5, 4], [3.5, 0.5, 2]],
          [[0, 1.5, 3], [1.5, 0.5, 4], [2, 1, 5], [3, 1, 7]],
          [[0, 0.5, 9], [0.5, 0.5, 8], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 4]],
          [[0, 2, 8], [2, 1, 6], [3, 1, 4]],
          [[0.5, 0.5, 5], [1, 0.5, 7], [1.5, 0.5, 5], [2, 0.5, 7], [2.5, 0.5, 9], [3, 1, 9]],
          [[0, 2, 10], [2, 1, 9], [3, 1, 7]],
          [[0, 0.5, 9], [0.5, 0.5, 7], [1, 0.5, 4], [1.5, 0.5, 2], [2, 1, 4], [3, 1, 7]],
          [[0, 4, 8]],
        ],
        stop: [[[0, 1, 7]], [[0, 0.5, 4], [0.5, 0.5, 6], [1, 1, 7]], [[0, 1, 5], [1.5, 1, 7]], [[0, 1, 8], [1, 1, 8], [2, 1, 9], [3, 1, 8]]],
      },
      sections: [
        [["BbM", "Gm", "EbM", "FM"], "intro", "head"],
        [["BbM", "Gm", "EbM", "FM", "BbM", "Gm", "EbM", "FM"], "verse", "head"],
        [["EbM", "FM", "Dm", "Gm", "EbM", "FM", "BbM", "BbM"], "chorus", "head"],
        [["Gm", "EbM", "BbM", "FM", "Gm", "EbM", "BbM", "FM"], "solo", "head", { lead: "trumpet" }],
        [["BbM", "Gm", "EbM", "FM", "BbM", "Gm", "EbM", "FM"], "verse", "head"],
        [["BbM", "BbM", "EbM", "FM"], "stop", "head"],
        [["EbM", "FM", "Dm", "Gm", "EbM", "FM", "BbM", "BbM"], "chorus", "head"],
      ], end: "BbM" },

    // Pier Lantern Shuffle (D minor, 128): a minor ska bounce, horns in harmony, a long one-drop for the sax.
    { id: "pier-lantern-shuffle", col: "#7fd3c8", name: "Pier Lantern Shuffle", feel: "pop", bpm: 128, key: "Dm", blurb: "a minor ska bounce and a one-drop for the sax",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 2407, compose: "skBar", finale: true,
      sk: {
        tonic: 62, mode: "m", endDeg: 7,
        intro: [
          [[0, 0.5, 7], [0.5, 0.5, 9], [1, 0.5, 11], [1.5, 0.5, 9], [2, 1, 7], [3, 1, 4]],
          [[0, 0.5, 5], [0.5, 0.5, 7], [1, 0.5, 9], [1.5, 0.5, 7], [2, 1, 5], [3, 1, 2]],
          [[0, 0.5, 6], [0.5, 0.5, 8], [1, 0.5, 10], [1.5, 0.5, 8], [2, 1, 6], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 6, 1], [1, 1, 8], [2, 2, 6, 1]],
        ],
        verse: [
          [[0, 0.5, 4], [0.5, 1, 7], [1.5, 0.5, 6], [2, 0.5, 7], [2.5, 1, 9], [3.5, 0.5, 7]],
          [[0, 1, 5], [1, 0.5, 4], [1.5, 0.5, 5], [2, 2, 2]],
          [[0, 0.5, 3], [0.5, 1, 6], [1.5, 0.5, 5], [2, 0.5, 6], [2.5, 1, 8], [3.5, 0.5, 6]],
          [[0, 3, 4], [3, 0.5, 6, 1], [3.5, 0.5, 4]],
          [[0, 0.5, 4], [0.5, 1, 7], [1.5, 0.5, 6], [2, 0.5, 7], [2.5, 1, 9], [3.5, 0.5, 7]],
          [[0, 1, 9], [1, 0.5, 7], [1.5, 0.5, 5], [2, 2, 9]],
          [[0, 1, 10], [1, 0.5, 8], [1.5, 0.5, 6], [2, 1, 8], [3, 1, 10]],
          [[0, 4, 8]],
        ],
        chorus: [
          [[0.5, 0.5, 7], [1, 0.5, 8], [1.5, 1, 10], [2.5, 0.5, 9], [3, 1, 7]],
          [[0.5, 0.5, 8], [1, 0.5, 9], [1.5, 1, 10], [2.5, 0.5, 9], [3, 1, 8]],
          [[0.5, 0.5, 9], [1, 0.5, 10], [1.5, 1, 11], [2.5, 0.5, 10], [3, 1, 9]],
          [[0, 3, 8], [3, 1, 6, 1]],
          [[0.5, 0.5, 7], [1, 0.5, 8], [1.5, 1, 10], [2.5, 0.5, 9], [3, 1, 7]],
          [[0.5, 0.5, 8], [1, 0.5, 9], [1.5, 1, 8], [2.5, 0.5, 6, 1], [3, 1, 4]],
          [[0, 1, 7], [1, 1, 9], [2, 1, 11], [3, 1, 9]],
          [[0, 4, 7]],
        ],
        drop: [
          [[0, 2, 4], [2, 1, 2], [3, 1, 0]], [[0, 2, 3], [2, 2, 1]], [[0, 2, 2], [2, 2, 0]], [[0, 4, 1]],
          [[0, 1, 4], [1, 1, 5], [2, 2, 4]], [[0, 1, 3], [1, 1, 4], [2, 2, 3]], [[0, 1, 2], [1, 1, 3], [2, 2, 2]], [[0, 2, 1], [2, 2, -1, 1]],
        ],
      },
      sections: [
        [["Dm", "BbM", "CM", "AM"], "intro", "head"],
        [["Dm", "BbM", "CM", "AM", "Dm", "BbM", "CM", "AM"], "verse", "head"],
        [["Gm", "CM", "FM", "AM", "Gm", "AM", "Dm", "Dm"], "chorus", "head"],
        [["Dm", "CM", "BbM", "AM", "Dm", "CM", "BbM", "AM"], "drop", "head", { lead: "sax" }],
        [["Dm", "BbM", "CM", "AM"], "verse", "head"],
        [["Gm", "CM", "FM", "AM", "Gm", "AM", "Dm", "Dm"], "chorus", "head"],
      ], end: "Dm" },

    // Pogo Stick Panic (G major, 192): ska-punk. Skanking verses, distorted choruses, a half-time breakdown.
    { id: "pogo-stick-panic", col: "#ff7a6b", name: "Pogo Stick Panic", feel: "pop", bpm: 192, key: "G", blurb: "fast ska-punk, upstrokes then loud guitars",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 2411, compose: "skBar", bright: true, finale: true,
      sk: {
        tonic: 67, mode: "M", punk: true, four: true, endDeg: 7,
        intro: [
          [[0, 0.5, 7], [0.5, 0.5, 7], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 9]],
          [[0, 0.5, 7], [0.5, 0.5, 7], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 5], [3, 1, 4]],
          [[0, 0.5, 8], [0.5, 0.5, 8], [1, 0.5, 8], [1.5, 0.5, 9], [2, 1, 8], [3, 1, 6]],
          [[0, 1, 8], [1, 1, 8], [2, 1, 8], [3, 1, 8]],
        ],
        verse: [
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 7], [3, 1, 4]],
          [[0, 0.5, 5], [0.5, 0.5, 5], [1, 0.5, 4], [1.5, 0.5, 2], [2, 1, 0], [3, 1, 2]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 6], [1.5, 0.5, 4], [2, 1, 1], [3, 1, -1]],
          [[0, 3, 5], [3, 1, 4]],
          [[0, 0.5, 4], [0.5, 0.5, 4], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 7], [3, 1, 4]],
          [[0, 0.5, 5], [0.5, 0.5, 5], [1, 0.5, 4], [1.5, 0.5, 2], [2, 1, 0], [3, 1, 2]],
          [[0, 0.5, 6], [0.5, 0.5, 6], [1, 0.5, 8], [1.5, 0.5, 6], [2, 1, 4], [3, 1, 1]],
          [[0, 4, 4]],
        ],
        punk: [
          [[0, 1, 7], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 9]],
          [[0, 1, 9], [1, 0.5, 9], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 7], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 4], [3, 1, 2]],
          [[0, 3, 6], [3, 1, 4]],
          [[0, 1, 7], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 9]],
          [[0, 1, 9], [1, 0.5, 9], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 8], [1, 1, 9], [2, 1, 10], [3, 1, 11]],
          [[0, 4, 8]],
        ],
        half: [[[0, 2, 4], [2, 2, 2]], [[0, 4, 0]], [[0, 2, 2], [2, 2, 4]], [[0, 4, 1]]],
        stop: [[[0, 1, 7], [1.5, 1, 7]], [[0, 1, 7], [1.5, 1, 9]], [[0, 1, 5], [1.5, 1, 4]], [[0, 1, 8], [1, 1, 8], [2, 1, 9], [3, 1, 10]]],
        hey: { stop: [[0, 3], [1, 3], [2, 3]], half: [[1, 2], [3, 2]], punk: [[3, 3], [7, 2]] },
      },
      sections: [
        [["GM", "CM", "DM", "DM"], "intro", "head"],
        [["GM", "CM", "DM", "CM", "GM", "CM", "DM", "CM"], "verse", "head"],
        [["Em", "CM", "GM", "DM", "Em", "CM", "DM", "DM"], "punk", "head"],
        [["GM", "CM", "DM", "CM", "GM", "CM", "DM", "CM"], "verse", "head", { lead: "sax" }],
        [["Em", "CM", "GM", "DM", "Em", "CM", "DM", "DM"], "punk", "head"],
        [["Em", "CM", "GM", "DM"], "half", "head"],
        [["GM", "GM", "CM", "DM"], "stop", "head"],
        [["Em", "CM", "GM", "DM", "Em", "CM", "DM", "DM"], "punk", "head"],
      ], end: "GM" },
  ]);
})();
