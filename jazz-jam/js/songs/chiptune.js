/* Jazz Jam: the Chiptune crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Little game-console music: pulse-wave leads (12.5, 25 and 50% duty) with a late vibrato and a glide on the leaps, a
 * triangle bass doubling Lion, noise drums and arpeggiated chords. Every song is written out bar by bar by this
 * file's own writer (compose: "chip"), from the song's chip field:
 *   chip.tonic  the midi of the tune's degree 0;  chip.mode  "M" or "m"
 *   chip.duty   the lead's pulse;  chip.harmDuty  the harmony's;  chip.glide  slide into big leaps
 *   chip.tunes  the tunes by name, one list of notes a bar: [beat, beats, degree, sharp?]
 * A section is [chords, groove, tune]: the groove is shop, hop, night, boss (with lead) or intro, brk, drift, rush
 * (the band alone), plus "+harm" (a second pulse a third under), "+echo" (a thin echo off the left) or "+oct".
 * The sounds are the ch... kinds in music.js (CH_VOICES). No dice anywhere: each song is the same on every play. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const deg = (cp, g, sh) => cp.tonic + SCALE[cp.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0);
  const tuneBar = (cp, name, i) => { const t = cp.tunes[name]; return ((t && t[i % t.length]) || []).map(([a, d, g, sh]) => [a, d, deg(cp, g, sh)]); };
  // the chord's own notes from lo upward, n of them
  const tonesUp = (c, lo, n) => E.pool(c, lo, lo + 30, []).slice(0, n);

  function chipBar(x) {
    const { bar, add, st, song } = x, cp = song.chip, i = bar.i;
    const [s, ...fx] = bar.style.split("+"), has = (f) => fx.includes(f);
    const chAt = (a) => bar.ch[Math.min(bar.ch.length - 1, Math.floor(a))];
    const c0 = bar.ch[0], c2 = bar.ch[2] || c0;
    const R = E.near(c0.root, st.prev == null ? 45 : st.prev, 40, 51), R2 = E.near(c2.root, R, 40, 51);
    st.prev = R2;
    const nR = E.near(x.next.root, R2, 40, 51);
    const up = (base, iv) => { let m = base + iv; while (m > 55) m -= 12; return m; };
    const appr = nR === R2 ? up(R2, 7) : nR > R2 ? nR - 1 : nR + 1 <= 55 ? nR + 1 : nR - 1;
    // Lion's figure [beat, beats, what, hold?]: what is semitones over the chord's root, "t" its third, "a" a step
    // into the next chord. The triangle doubles him an octave up (tri: its length, as a share of the note).
    const fig = (f, tri) => f.forEach(([a, d, w, hold]) => {
      const base = a >= 2 ? R2 : R, m = w === "a" ? appr : up(base, w === "t" ? chAt(a).q.tones[1] : w);
      x.note(a, d, m, hold ? { hold: true } : {});
      if (tri) add(a, "chTri", { m: m + 12, d: d * tri, v: 0.9 });
    });

    if (s === "end") {
      x.note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "chTri", { m: R + 12, d: 6, v: 1 }); add(0, "chKick", { v: 1 }); add(0, "chCrash", { v: 1.1 }); add(0, "chSnare", { v: 0.8 });
      const big = tonesUp(c0, 60, 5);
      add(0, "chArp", { notes: big.concat(big.slice(1, -1).reverse()), d: 6, step: 0.0625, duty: 0.25, v: 1 });
      add(0, "chLead", { m: deg(cp, 7), d: 6, duty: cp.duty, v: 1, vib: 0.009 });
      add(0, "chLead", { m: E.under(c0, deg(cp, 7)), d: 6, duty: cp.harmDuty, v: 0.5, side: 1 });
      return;
    }

    // ----- the grooves: Lion and the triangle, the noise drums, the arpeggios -----
    const stab = (a, lo, o) => { const t = tonesUp(chAt(a), lo, 3); add(a, "chArp", Object.assign({ notes: t, d: 0.42, step: 0.0625, dec: 0.16, duty: 0.25, v: 0.9, pan: -0.3 }, o || {})); };
    const roll = (lo, o) => {   // sixteenths rolling up and down the chord, each its own little blip
      [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, j) => [0, 2].forEach((half) => {
        const a = half + j * 0.25, p = tonesUp(chAt(a), lo, 5);
        add(a, "chLead", Object.assign({ m: p[k], d: 0.24, duty: 0.125, sus: 0.25, vib: 0, v: 0.42, pan: j % 2 ? 0.36 : -0.36, wet: 0.5 }, o || {}));
      }));
    };
    const hats = (v, g) => { for (let j = 0; j < 8; j++) add(j * 0.5, "chHat", { v: (j % 2 ? 0.6 : 1) * v, g }); };
    if (s === "intro") {
      if (cp.feel === "night") roll(64, { v: i < 2 ? 0.3 : 0.4 });
      else [0.5, 1.5, 2.5, 3.5].forEach((a) => stab(a, 65, { v: 0.8 }));
      if (i >= 2) fig([[0, 2, 0], [2, 2, 7]], 0.8);
      if (i >= 2 && cp.feel !== "night") hats(0.7);
      if (i === 3 && cp.feel !== "night") [3, 3.5].forEach((a) => add(a, "chSnare", { v: 0.5 + a * 0.05 }));
    } else if (s === "shop") {   // a little shop on the corner: a bouncy two-step, stabs on the off-beats
      fig(i % 2 === 0 ? [[0, 1, 0], [1, 1, 7], [2, 1, "t"], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 0.5, "t"], [2, 1, 7], [3, 1, "a"]], 0.6);
      [0, 2].forEach((a) => add(a, "chKick", { v: 0.8 })); [1, 3].forEach((a) => add(a, "chSnare", { v: 0.5 }));
      [0.5, 1.5, 2.5, 3.5].forEach((a) => add(a, "chHat", { v: 0.6, g: 1 }));
      [0.5, 1.5, 2.5, 3.5].forEach((a) => stab(a, 65));
      if (i % 4 === 3) add(3.5, "chOhat", { v: 0.7, g: 2 });
    } else if (s === "hop") {   // out on the hills: a skipping bass, the backbeat, stabs (and a sparkle on top later)
      fig(i % 2 === 0 ? [[0, 1, 0], [1.5, 0.5, 7], [2, 1, 12], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 0.5, 7], [2, 1, "t"], [3, 1, "a"]], 0.55);
      [0, 2.5].forEach((a) => add(a, "chKick", { v: 0.85 })); [1, 3].forEach((a) => add(a, "chSnare", { v: 0.8 }));
      hats(0.8, 1);
      if (i % 4 === 3) add(3.5, "chOhat", { v: 0.8 });
      if (i % 8 === 0) add(0, "chCrash", { v: 0.7 });
      [0.5, 1.5, 2.5, 3.5].forEach((a) => stab(a, 62, { v: 0.85 }));
      if (has("harm")) [0, 2].forEach((a) => add(a, "chArp", { notes: tonesUp(chAt(a), 74, 3).concat([tonesUp(chAt(a), 74, 3)[1]]), d: 2, step: 0.125, duty: 0.125, v: 0.45, pan: 0.42, g: 3 }));
    } else if (s === "brk") {   // the band alone: a busier bass, four on the floor, little bloops answering
      fig([[0, 0.5, 0], [0.5, 0.5, 12], [1, 1, 7], [2, 0.5, 0], [2.5, 0.5, 12], [3, 1, "a"]], 0.6);
      [0, 1, 2, 3].forEach((a) => add(a, "chKick", { v: 0.8 })); [1, 3].forEach((a) => add(a, "chSnare", { v: 0.75 }));
      hats(0.8);
      const p = tonesUp(c0, 72, 4);
      [[0.5, p[0]], [0.75, p[1]], [1.5, p[2]], [2.5, p[3]], [2.75, p[2]], [3.5, p[1]]].forEach(([a, m]) => add(a, "chLead", { m, d: 0.22, duty: 0.125, sus: 0.3, vib: 0, v: 0.6, pan: 0.3 }));
      if (i === 3) [2, 2.5, 3, 3.25, 3.5, 3.75].forEach((a, j) => add(a, "chSnare", { v: 0.5 + j * 0.08 }));
    } else if (s === "night" || s === "drift") {   // the night sky: slow bass, a rolling arpeggio, stars blinking
      fig(s === "drift" ? [[0, 3, 0, 1], [3, 1, 7]] : i % 2 === 0 ? [[0, 2, 0, 1], [2, 1, 7], [3, 1, "t"]] : [[0, 1.5, 0], [1.5, 0.5, 7], [2, 2, 12, 1]], 0.95);
      roll(64, { v: s === "drift" ? 0.48 : 0.4 });
      add(0, "chKick", { v: 0.5, g: 1 }); add(2, "chOhat", { v: 0.5, g: 2 });
      [0.75, 1.75, 2.75, 3.75].forEach((a) => add(a, "chHat", { v: 0.35, g: 3 }));
      if (i % 2 === 1 || s === "drift") {
        const p = tonesUp(c0, 79, 4);
        [[1.75, p[2]], [3.25, p[3]]].forEach(([a, m]) => {
          const mm = m > 88 ? m - 12 : m;
          add(a, "chLead", { m: mm, d: 0.3, duty: 0.125, sus: 0.2, vib: 0, v: 0.35, pan: 0.5, wet: 0.7, g: 1 });
          add(a + 0.5, "chLead", { m: mm, d: 0.3, duty: 0.125, sus: 0.2, vib: 0, v: 0.15, pan: -0.5, wet: 0.7, g: 2 });
        });
      }
    } else if (s === "boss" || s === "rush") {   // the big fight: the triangle pumping eighths, the kick on every beat
      if (s === "rush") fig([[0, 1, 0], [1, 1, 7], [2, 1, 0], [3, 1, i === 3 ? "a" : 7]]);
      else fig(i % 2 === 0 ? [[0, 1, 0], [1.5, 0.5, 0], [2, 1, 12], [3, 1, 7]] : [[0, 1, 0], [1.5, 0.5, 12], [2.5, 0.5, 7], [3, 1, "a"]]);
      for (let j = 0; j < 8; j++) { const b = j < 4 ? R : R2; add(j * 0.5, "chTri", { m: b + (j % 2 ? 24 : 12), d: 0.42, v: 0.75 }); }
      [0, 1, 2, 3].forEach((a) => add(a, "chKick", { v: 0.85 }));
      if (s === "boss") [1, 3].forEach((a) => add(a, "chSnare", { v: 0.85 }));
      hats(0.75, 1);
      if (i % 8 === 0 || s === "rush" && i === 0) add(0, "chCrash", { v: 0.8 });
      if (s === "boss") {
        [0, 2].forEach((a) => { const p = tonesUp(chAt(a), 64, 4); add(a, "chArp", { notes: p.concat([p[2], p[1]]), d: 2, step: 0.125, duty: 0.125, v: 0.55, pan: -0.35, g: 1 }); });
        if (i % 4 === 3) [3, 3.25, 3.5, 3.75].forEach((a, j) => add(a, "chSnare", { v: 0.55 + j * 0.12 }));
      } else {   // the rush: sweeps up the chord, the snare climbing
        [0, 2].forEach((a) => add(a, "chArp", { notes: tonesUp(chAt(a), 60, 8), d: 2, step: 0.25, duty: 0.25, v: 0.8, pan: -0.3 }));
        (i < 2 ? [1, 3] : i === 2 ? [0.5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75]).forEach((a) => add(a, "chSnare", { v: 0.45 + i * 0.12 + a * 0.03 }));
      }
    }

    // ----- the lead: the section's tune on a pulse, with its harmony and echo -----
    if (bar.part && cp.tunes[bar.part]) {
      tuneBar(cp, bar.part, i).forEach(([a, d, m0]) => {
        let m = m0 + (has("oct") ? 12 : 0); if (m > 88) m -= 12;
        const from = cp.glide && st.last != null && Math.abs(m - st.last) >= 5 && d >= 0.75 ? st.last : null;
        add(a, "chLead", Object.assign({ m, d: d * 0.92, duty: cp.duty, v: 1 }, from ? { from } : {}));
        st.last = m;
        if (has("harm")) add(a, "chLead", { m: E.under(chAt(a), m), d: d * 0.92, duty: cp.harmDuty, v: 0.5, side: 1, g: 2 });
        if (has("echo")) add(a + 0.75, "chLead", { m, d: d * 0.7, duty: 0.125, vib: 0, v: 0.3, pan: -0.5, wet: 0.5, g: 1 });
      });
    }
  }
  S.writer("chip", chipBar);

  const BAND = ["lion", "pepper", "leelee", "luigi", "snowpig"];
  JJ_SONGS.add("chiptune", [
    // the corner shop in a little pixel town: a warm square-wave tune, a bouncy two-step
    { id: "lantern-market", col: "#ffd45e", name: "Lantern Market", feel: "pop", bpm: 112, key: "F", blurb: "a little town's shop tune, square waves and a bounce",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 4011, compose: "chip",
      chip: { feel: "shop", tonic: 65, mode: "M", duty: 0.5, harmDuty: 0.25, glide: false, tunes: {
        A: [
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 4], [2, 0.5, 5], [2.5, 0.5, 4], [3, 1, 2]],
          [[0, 1, 5], [1, 0.5, 4], [1.5, 0.5, 5], [2, 2, 7]],
          [[0, 0.5, 7], [0.5, 0.5, 6], [1, 1, 5], [2, 0.5, 3], [2.5, 0.5, 5], [3, 1, 7]],
          [[0, 1.5, 8], [1.5, 0.5, 7], [2, 2, 6]],
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 4], [2, 0.5, 7], [2.5, 0.5, 6], [3, 1, 7]],
          [[0, 1, 9], [1, 0.5, 8], [1.5, 0.5, 7], [2, 2, 5]],
          [[0, 0.5, 3], [0.5, 0.5, 4], [1, 1, 5], [2, 0.5, 6], [2.5, 0.5, 4], [3, 1, 1]],
          [[0, 1, 2], [1, 1, 1], [2, 2, 0]],
        ],
        B: [
          [[0, 1, 3], [1, 1, 5], [2, 1.5, 7], [3.5, 0.5, 6]],
          [[0, 2, 4], [2, 0.5, 8], [2.5, 0.5, 7], [3, 1, 6]],
          [[0, 1, 2], [1, 1, 4], [2, 1.5, 6], [3.5, 0.5, 5]],
          [[0, 3, 5], [3, 0.5, 4], [3.5, 0.5, 5]],
          [[0, 1, 8], [1, 0.5, 7], [1.5, 0.5, 8], [2, 1, 10], [3, 1, 8]],
          [[0, 1, 6], [1, 0.5, 5], [1.5, 0.5, 6], [2, 2, 8]],
          [[0, 1, 9], [1, 1, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 3], [1, 1, 1], [2, 1, 4], [3, 1, 6]],
        ] } },
      sections: [
        [["FM", "Dm", "BbM", "CM"], "intro"],
        [["FM", "Dm", "BbM", "CM", "FM", "Dm", "Gm7 C7", "FM"], "shop", "A"],
        [["FM", "Dm", "BbM", "CM", "FM", "Dm", "Gm7 C7", "FM"], "shop+harm", "A"],
        [["BbM", "CM", "Am", "Dm", "Gm", "CM", "Am Dm", "Gm7 C7"], "shop", "B"],
        [["FM", "Dm", "BbM", "CM", "FM", "Dm", "Gm7 C7", "FM"], "shop+echo", "A"],
      ], end: "FM" },
    // setting off over the hills: a skipping 25% pulse, a bouncy bass, the stabs on the off-beats
    { id: "hilltop-hop", col: "#8fdc9a", name: "Hilltop Hop", feel: "pop", bpm: 140, key: "D", blurb: "a bouncy adventure over the hills",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 4013, compose: "chip",
      chip: { feel: "hop", tonic: 62, mode: "M", duty: 0.25, harmDuty: 0.5, glide: true, tunes: {
        A: [
          [[0, 0.75, 4], [0.75, 0.75, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 0.5, 5], [3.5, 0.5, 4]],
          [[0, 1.5, 3], [1.5, 0.5, 5], [2, 1, 7], [3, 1, 5]],
          [[0, 0.5, 4], [0.5, 0.5, 2], [1, 1, 0], [2, 0.5, 2], [2.5, 0.5, 4], [3, 1, 7]],
          [[0, 2, 8], [2, 0.5, 6], [2.5, 0.5, 8], [3, 1, 6]],
          [[0, 0.75, 4], [0.75, 0.75, 4], [1.5, 0.5, 5], [2, 1, 7], [3, 0.5, 9], [3.5, 0.5, 8]],
          [[0, 1.5, 7], [1.5, 0.5, 5], [2, 1, 3], [3, 0.5, 5], [3.5, 0.5, 7]],
          [[0, 1, 8], [1, 1, 7], [2, 1, 6], [3, 0.5, 4], [3.5, 0.5, 6]],
          [[0, 2, 7], [2.5, 0.5, 4], [3, 0.5, 5], [3.5, 0.5, 6]],
        ],
        B: [
          [[0, 1, 5], [1, 0.5, 4], [1.5, 0.5, 5], [2, 1, 9], [3, 1, 7]],
          [[0, 1.5, 7], [1.5, 0.5, 5], [2, 2, 3]],
          [[0, 1, 4], [1, 0.5, 2], [1.5, 0.5, 4], [2, 1, 7], [3, 1, 9]],
          [[0, 3, 8], [3, 0.5, 7], [3.5, 0.5, 6]],
          [[0, 1, 5], [1, 0.5, 6], [1.5, 0.5, 7], [2, 1, 9], [3, 0.5, 8], [3.5, 0.5, 7]],
          [[0, 1, 10], [1, 1, 9], [2, 1, 7], [3, 1, 5]],
          [[0, 1, 8], [1, 0.5, 7], [1.5, 0.5, 8], [2, 1, 10], [3, 1, 8]],
          [[0, 1, 6], [1, 1, 4], [2, 0.5, 6], [2.5, 0.5, 8], [3, 1, 11]],
        ] } },
      sections: [
        [["DM", "GM", "DM", "AM"], "intro"],
        [["DM", "GM", "DM", "AM", "DM", "GM", "Em A7", "DM"], "hop", "A"],
        [["Bm", "GM", "DM", "AM", "Bm", "GM", "Em", "AM"], "hop", "B"],
        [["DM", "GM", "DM", "AM", "DM", "GM", "Em A7", "DM"], "hop+harm", "A"],
        [["GM", "AM", "Bm", "AM"], "brk"],
        [["Bm", "GM", "DM", "AM", "Bm", "GM", "Em", "AM"], "hop+echo", "B"],
        [["DM", "GM", "DM", "AM", "DM", "GM", "Em A7", "DM"], "hop+harm+echo", "A"],
      ], end: "DM" },
    // a level under the stars: slow, a rolling 12.5% arpeggio, a tune with an echo, stars blinking far off
    { id: "night-sky-level", col: "#8fc6f0", name: "Night Sky Level", feel: "pop", bpm: 92, key: "E", blurb: "a dreamy night stage, stars blinking",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 4019, compose: "chip",
      chip: { feel: "night", tonic: 64, mode: "M", duty: 0.25, harmDuty: 0.5, glide: true, tunes: {
        A: [
          [[0, 2, 9], [2, 1, 7], [3, 1, 6]],
          [[0, 3, 8], [3, 0.5, 7], [3.5, 0.5, 6]],
          [[0, 1, 5], [1, 1, 7], [2, 2, 8]],
          [[0, 3, 6], [3, 1, 4]],
          [[0, 1, 4], [1, 1, 5], [2, 1, 7], [3, 1, 9]],
          [[0, 2, 11], [2, 1, 10], [3, 1, 9]],
          [[0, 1.5, 9], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 3.5, 8]],
        ],
        B: [
          [[0, 1, 7], [1, 1, 9], [2, 2, 11]],
          [[0, 2, 10], [2, 1, 9], [3, 1, 7]],
          [[0, 3, 9], [3, 1, 8]],
          [[0, 2, 8], [2, 1, 6], [3, 1, 4]],
          [[0, 1, 5], [1, 1, 7], [2, 1, 9], [3, 1, 11]],
          [[0, 2, 11], [2, 1, 10], [3, 1, 9]],
          [[0, 2, 8], [2, 1, 7], [3, 1, 5]],
          [[0, 2, 6], [2, 2, 4]],
        ] } },
      sections: [
        [["Amaj7", "G#m7", "F#m7", "B6"], "intro"],
        [["Amaj7", "G#m7", "F#m7", "B6", "Amaj7", "G#m7", "C#m7", "B6"], "night", "A"],
        [["C#m7", "Amaj7", "Emaj7", "B6", "C#m7", "Amaj7", "F#m7", "B7"], "night", "B"],
        [["Amaj7", "Emaj7", "Amaj7", "B6"], "drift"],
        [["Amaj7", "G#m7", "F#m7", "B6", "Amaj7", "G#m7", "C#m7", "B6"], "night+echo", "A"],
      ], end: "Emaj7" },
    // the top of the tower: fast and driving, the triangle pumping octaves, two pulses in harmony
    { id: "top-of-the-tower", col: "#ff7a6b", name: "Top of the Tower", feel: "pop", bpm: 168, key: "Em", blurb: "a fast boss fight, pulses racing",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 4021, compose: "chip",
      chip: { feel: "boss", tonic: 64, mode: "m", duty: 0.25, harmDuty: 0.5, glide: true, tunes: {
        A: [
          [[0, 0.5, 7], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 8], [2, 1, 9], [3, 0.5, 8], [3.5, 0.5, 7]],
          [[0, 1.5, 9], [1.5, 0.5, 8], [2, 0.5, 7], [2.5, 0.5, 4], [3, 1, 5]],
          [[0, 0.5, 6], [0.5, 0.5, 3], [1, 0.5, 6], [1.5, 0.5, 8], [2, 1, 10], [3, 1, 8]],
          [[0, 2, 7], [2, 0.5, 4], [2.5, 0.5, 6], [3, 1, 7]],
          [[0, 0.5, 7], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 8], [2, 0.5, 9], [2.5, 0.5, 11], [3, 1, 10]],
          [[0, 1, 9], [1, 0.5, 7], [1.5, 0.5, 9], [2, 1, 12], [3, 1, 11]],
          [[0, 1, 10], [1, 0.5, 8], [1.5, 0.5, 6], [2, 1, 8], [3, 1, 10]],
          [[0, 1, 11], [1, 1, 10], [2, 1, 8], [3, 1, 6, 1]],
        ],
        B: [
          [[0, 1.5, 10], [1.5, 0.5, 9], [2, 1, 7], [3, 1, 5]],
          [[0, 1.5, 4], [1.5, 0.5, 6], [2, 2, 7]],
          [[0, 1, 9], [1, 1, 11], [2, 1, 12], [3, 1, 11]],
          [[0, 3, 8], [3, 1, 6, 1]],
          [[0, 1, 10], [1, 0.5, 12], [1.5, 0.5, 10], [2, 1, 9], [3, 1, 7]],
          [[0, 1, 8], [1, 1, 9], [2, 2, 11]],
          [[0, 1, 12], [1, 1, 10], [2, 2, 8, -1]],
          [[0, 2, 11], [2, 1, 8], [3, 1, 6, 1]],
        ] } },
      sections: [
        [["Em", "CM", "DM", "BM"], "boss"],
        [["Em", "CM", "DM", "Em", "Em", "CM", "DM", "BM"], "boss", "A"],
        [["Em", "CM", "DM", "Em", "Em", "CM", "DM", "BM"], "boss+harm", "A"],
        [["Am", "Em", "CM", "BM", "Am", "Em", "FM", "BM"], "boss", "B"],
        [["Am", "BM", "CM", "BM"], "rush"],
        [["Em", "CM", "DM", "Em", "Em", "CM", "DM", "BM"], "boss+harm+echo", "A"],
        [["Am", "Em", "CM", "BM", "Am", "Em", "FM", "BM"], "boss+harm", "B"],
      ], end: "Em" },
  ]);
})();
