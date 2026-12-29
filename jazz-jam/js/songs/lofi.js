/* Jazz Jam: the Lo-Fi crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Slow, swung study beats, all instrumental. Written out bar by bar by this file's own writer (compose: "lofi"), from
 * each song's lf field:
 *   sw      how late the swung sixteenths land (beats); lay how far behind the beat the snare sits
 *   bass    Lion's figures by name, [beat, beats, semitones over the chord's root, hold?]: "a" a half step into the next
 *           chord; order which figure each bar of a four plays; split the figure for a bar with two chords
 *   kick    the kick's beats (on the swung grid); keys the Rhodes' hits, [beat, beats, level]
 *   tunes   the melody lines by name, a bar each, [beat, beats, midi]; a section's fourth field picks one
 *           ({ tune: "a" }), with { voice: "vibe" } or "keys" for a tune not played by a horn (those leave the
 *           spotlight off); vib: the vibraphone doubles the tune an octave up (from groove 3)
 * Styles: intro (keys and the record's crackle), beat, drop (no drums, Lion holds), end. The sounds are the lf...
 * kinds in music.js. */
(function () {
  "use strict";
  const S = window.JJ_SONGS, E = S && S.ec;
  if (!S || !S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const rootOf = (c) => 40 + (((c.root - 40) % 12) + 12) % 12;
  const keys = (c) => c.q.voice.map((iv) => { let m = 48 + ((c.root + iv) % 12); while (m < 55) m += 12; while (m > 69) m -= 12; return m; }).sort((a, b) => a - b);

  function lofiBar(x) {
    const { bar, bars, bi, add, note, song } = x, s = bar.style, i = bar.i, lf = song.lf, o = bar.o || {};
    const cAt = (a) => bar.ch[Math.min(bar.ch.length - 1, Math.floor(a + 1e-6))];
    const nR = rootOf(x.next), last = !bars[bi + 1] || bars[bi + 1].si !== bar.si;
    // the swung grid: the second and fourth sixteenth of each beat land a little late
    const sw = (a) => { const w = Math.floor(a + 1e-6), f = a - w; return Math.abs(f - 0.25) < 1e-6 || Math.abs(f - 0.75) < 1e-6 ? a + lf.sw : a; };
    const pitch = (a, iv) => {
      const R = rootOf(cAt(a));
      if (iv === "a") return nR === R ? (R + 7 <= 55 ? R + 7 : R - 5) : nR > R ? nR - 1 : nR + 1;
      let m = R + iv; while (m > 55) m -= 12; while (m < 40) m += 12; return m;
    };
    const lion = (fig) => fig.forEach(([a, d, iv, hold]) => note(sw(a), d, pitch(a, iv), Object.assign({ easy: Number.isInteger(a) }, hold ? { hold: true } : {})));
    add(0, "lfCrackle", { d: 4, v: 1 });

    if (s === "end") {
      const c = cAt(0);
      note(0, 8, rootOf(c), { hold: true, easy: true, last: true });
      add(0, "lfRhodes", { notes: keys(c).concat([keys(c)[1] + 12]), d: 6, v: 0.9, roll: 0.07, trem: 1 });
      add(0, "lfKick", { v: 0.8 });
      add(0.5, "lfVibe", { m: top1(c), d: 5, v: 0.8 });
      add(4, "lfCrackle", { d: 4, v: 1 });
      return;
    }

    // ----- the drums: dusty, swung, the snare lazy behind the beat -----
    if (s === "beat") {
      const fillBar = last;
      lf.kick.forEach((b) => add(sw(b), "lfKick", { v: Number.isInteger(b) ? 1 : 0.75 }));
      if (i % 4 === 3) add(sw(3.75), "lfKick", { v: 0.6 });
      [1, 3].forEach((b) => add(b + lf.lay, "lfSnare", { v: 1 }));
      for (let j = 0; j < 8; j++) add(j * 0.5, "lfHat", { v: j % 2 ? 0.6 : 0.9 });
      [0.75, 2.75].forEach((b) => add(sw(b), "lfHat", { v: 0.4, g: 2 }));
      if (i % 2 === 1) add(sw(1.75), "lfSnare", { rim: 1, v: 0.5, g: 3 });
      if (fillBar) [3.25, 3.5, 3.75].forEach((b, j) => add(sw(b) + lf.lay, "lfSnare", { v: 0.35 + j * 0.12 }));
      if (i === 0) add(0, "ride", { v: 0.6, g: 3 });
    } else if (s === "drop") {
      for (let j = 0; j < 4; j++) add(j + 0.5, "lfHat", { v: 0.5 });
      if (last) [3, 3.5].forEach((b) => add(b + lf.lay, "lfSnare", { rim: 1, v: 0.6 }));
    } else if (s === "intro" && i === bars.filter((b) => b.si === bar.si).length - 1) {
      [2, 3].forEach((b) => add(b, "lfHat", { v: 0.5 })); add(3 + lf.lay, "lfSnare", { rim: 1, v: 0.6 });
    }

    // ----- Lion -----
    if (s === "drop") lion(lf.bass.drop);
    else if (!(s === "intro" && i === 0)) {
      const two = bar.ch.some((c) => c.root !== bar.ch[0].root);
      lion(two ? lf.bass.split : s === "intro" ? lf.bass.drop : lf.bass[lf.order[i % 4]]);
    }

    // ----- the keys: Rhodes chords on the swung grid -----
    (s === "intro" || s === "drop" ? [[0, 3.5, 0.85]] : lf.keys).forEach(([a, d, v]) => {
      const c = cAt(a); add(sw(a), "lfRhodes", { notes: keys(c), d, v, roll: 0.025, trem: s !== "beat" ? 1 : 0 });
    });
    if (s === "beat" && i % 4 === 3) {   // a little vibes sparkle down the chord at the end of a four (groove 3)
      E.pool(cAt(3), 72, 88, []).slice(-4).reverse().forEach((m, j) => add(sw(2.5 + j * 0.25), "lfVibe", { m, d: 0.5, v: 0.45, g: 3 }));
    }

    // ----- the tune -----
    const tune = o.tune && lf.tunes[o.tune];
    if (tune) {
      const line = tune[i % tune.length] || [];
      line.forEach(([a, d, m]) => {
        if (o.voice === "vibe") add(sw(a), "lfVibe", { m, d, v: 1 });
        else if (o.voice === "keys") add(sw(a), "lfRhodes", { m, d: d * 0.95, v: 1.1, lp: 3000, pan: 0.05 });
        else add(sw(a), "lead", { m, d: d * 0.92, inst: o.lead || song.lead, v: 0.85 });
        if (o.vib) add(sw(a), "lfVibe", { m: m + 12 <= 96 ? m + 12 : m, d: Math.min(d, 1.5), v: 0.4, g: 3 });
      });
    }
  }
  const top1 = (c) => E.pool(c, 72, 84, []).slice(-1)[0] || 76;
  S.writer("lofi", lofiBar);

  // Lion's figures the songs share: a lazy walk with a swung pickup, a held root, a bar of two chords, the drop's holds
  const BASS = {
    a: [[0, 1.5, 0], [1.75, 0.25, 0], [2, 1, 7], [3, 0.5, 10], [3.5, 0.5, "a"]],
    b: [[0, 2, 0, 1], [2.5, 0.5, 7], [3, 1, "a"]],
    c: [[0, 1, 0], [1, 0.75, 7], [1.75, 0.25, 12], [2, 1.5, 10], [3.5, 0.5, "a"]],
    split: [[0, 1.5, 0], [1.75, 0.25, 7], [2, 1.5, 0], [3.5, 0.5, "a"]],
    drop: [[0, 2.5, 0, 1], [3, 1, 7]],
  };
  const band = ["lion", "pepper", "leelee", "luigi", "snowpig"];

  JJ_SONGS.add("lofi", [
    { id: "steam-on-the-mug", col: "#7fd3c8", name: "Steam on the Mug", feel: "pop", bpm: 74, key: "D",
      blurb: "a warm drink and a slow, swung beat", band, lead: "trumpet", seed: 451, compose: "lofi",
      lf: {
        sw: 0.08, lay: 0.03, bass: BASS, order: ["a", "b", "a", "c"], kick: [0, 1.75, 2.5],
        keys: [[0, 1.5, 0.8], [1.75, 0.75, 0.5], [3.5, 0.5, 0.45]],
        tunes: {
          a: [
            [[0.5, 0.5, 69], [1, 1, 73], [2, 2, 76]],
            [[0, 1.5, 74], [1.75, 0.75, 71], [2.5, 1.5, 69]],
            [[0.5, 0.5, 67], [1, 1, 71], [2, 1, 74], [3, 1, 73]],
            [[0, 3, 76]],
            [[0.5, 0.5, 73], [1, 1, 76], [2, 1.5, 78], [3.5, 0.5, 76]],
            [[0, 2, 74], [2.5, 0.5, 73], [3, 1, 71]],
            [[0, 1, 74], [1, 1, 71], [2, 2, 67]],
            [[0.5, 0.5, 64], [1, 3, 69]],
          ],
          b: [
            [[0, 1, 71], [1, 1, 74], [2, 1, 78], [3, 1, 76]],
            [[0, 2, 73], [2.5, 1.5, 69]],
            [[0, 1, 71], [1, 0.5, 74], [1.5, 1.5, 78], [3, 1, 74]],
            [[0, 3, 73]],
            [[0, 1, 74], [1, 1, 78], [2, 1, 81], [3, 1, 79]],
            [[0, 2, 76], [2, 2, 73]],
            [[0, 1, 71], [1, 1, 74], [2, 2, 73]],
            [[0, 3.5, 69]],
          ],
        },
      },
      sections: [
        [["Dmaj7", "Bm7"], "intro"],
        [["Dmaj7", "Bm7", "Em7", "A7", "Dmaj7", "Bm7", "Em7", "A7"], "beat", "head", { tune: "a" }],
        [["Gmaj7", "F#m7", "Em7", "A7", "Gmaj7", "F#m7", "Em7 A7", "Dmaj7"], "beat", "head", { tune: "b", vib: 1 }],
        [["Dmaj7", "Bm7", "Em7", "A7"], "drop", "head", { tune: "a" }],
      ], end: "Dmaj7" },

    { id: "library-hours", col: "#8fc6f0", name: "Library Hours", feel: "pop", bpm: 80, key: "F",
      blurb: "vibes, Rhodes and a quiet page turning", band, lead: "sax", seed: 457, compose: "lofi",
      lf: {
        sw: 0.07, lay: 0.025, bass: BASS, order: ["a", "c", "b", "a"], kick: [0, 1.5, 2.75],
        keys: [[0, 1, 0.75], [1.5, 1, 0.55], [2.75, 1, 0.5]],
        tunes: {
          a: [
            [[0, 0.5, 72], [0.5, 0.5, 76], [1, 1, 79], [2, 2, 76]],
            [[0, 1, 74], [1, 1, 71], [2, 1, 73], [3, 1, 76]],
            [[0, 1.5, 77], [1.5, 0.5, 76], [2, 2, 74]],
            [[0, 1, 70], [1, 1, 67], [2, 1, 69], [3, 1, 75]],
            [[0, 2, 74], [2, 1, 77], [3, 1, 81]],
            [[0, 1.5, 79], [1.5, 0.5, 76], [2, 2, 78]],
            [[0, 1, 77], [1, 1, 74], [2, 1, 70], [3, 1, 74]],
            [[0, 3, 76]],
          ],
          b: [
            [[0.5, 0.5, 74], [1, 1, 77], [2, 1.5, 81], [3.5, 0.5, 79]],
            [[0, 2, 77], [2, 1, 73], [3, 1, 72]],
            [[0, 1, 76], [1, 1, 72], [2, 2, 69]],
            [[0, 1, 74], [1, 1, 78], [2, 2, 81]],
            [[0, 1.5, 82], [1.5, 0.5, 81], [2, 1, 77], [3, 1, 74]],
            [[0, 2, 76], [2, 1, 79], [3, 1, 82]],
            [[0, 3, 81]],
            [[0, 1, 77], [1, 1, 76], [2, 2, 72]],
          ],
        },
      },
      sections: [
        [["Fmaj7", "Fmaj7"], "intro"],
        [["Fmaj7", "Em7 A7", "Dm7", "Cm7 F7", "Bbmaj7", "Am7 D7", "Gm7", "C7"], "beat", null, { tune: "a", voice: "vibe" }],
        [["Bbmaj7", "Bbm7", "Am7", "D7", "Gm7", "C7", "Fmaj7", "Fmaj7"], "beat", "head", { tune: "b" }],
        [["Fmaj7", "Em7 A7", "Dm7", "Cm7 F7"], "drop", null, { tune: "a", voice: "vibe" }],
      ], end: "Fmaj7" },

    { id: "late-bus-home", col: "#c7a6f0", name: "Late Bus Home", feel: "pop", bpm: 84, key: "Cm",
      blurb: "streetlights going by, a soft sax", band, lead: "sax", seed: 463, compose: "lofi",
      lf: {
        sw: 0.09, lay: 0.035, bass: BASS, order: ["a", "a", "c", "b"], kick: [0, 0.75, 2.5],
        keys: [[0, 2, 0.8], [2.75, 1, 0.55]],
        tunes: {
          a: [
            [[0.5, 0.5, 67], [1, 1, 70], [2, 1.5, 72], [3.5, 0.5, 70]],
            [[0, 2, 75], [2.5, 0.5, 74], [3, 1, 72]],
            [[0, 1, 72], [1, 1, 75], [2, 2, 79]],
            [[0, 1.5, 77], [1.5, 0.5, 74], [2, 2, 71]],
            [[0.5, 0.5, 67], [1, 1, 70], [2, 1, 72], [3, 1, 75]],
            [[0, 2, 74], [2, 1, 70], [3, 1, 67]],
            [[0, 1, 68], [1, 1, 72], [2, 1, 75], [3, 1, 72]],
            [[0, 3, 71]],
          ],
          b: [
            [[0, 1, 72], [1, 1, 75], [2, 2, 77]],
            [[0, 1.5, 74], [1.5, 0.5, 72], [2, 2, 70]],
            [[0, 1, 70], [1, 1, 74], [2, 1.5, 79], [3.5, 0.5, 77]],
            [[0, 3, 75]],
            [[0, 1, 74], [1, 1, 77], [2, 2, 80]],
            [[0, 1.5, 79], [1.5, 0.5, 77], [2, 2, 74]],
            [[0, 1, 75], [1, 1, 72], [2, 2, 67]],
            [[0, 2, 71], [2, 2, 74]],
          ],
        },
      },
      sections: [
        [["Cm7", "Abmaj7"], "intro"],
        [["Cm7", "Cm7", "Abmaj7", "G7", "Cm7", "Ebmaj7", "Abmaj7", "G7"], "beat", "head", { tune: "a" }],
        [["Fm7", "Bb7", "Ebmaj7", "Abmaj7", "Dm7b5", "G7", "Cm7", "G7"], "beat", "head", { tune: "b" }],
        [["Cm7", "Cm7", "Abmaj7", "G7", "Cm7", "Ebmaj7", "Abmaj7", "G7"], "beat", "head", { tune: "a", vib: 1 }],
      ], end: "Cm7" },

    { id: "window-seat-snow", col: "#fff1dc", name: "Window Seat Snow", feel: "pop", bpm: 70, key: "Eb",
      blurb: "the slowest one: snow outside, keys inside", band, lead: "trumpet", seed: 467, compose: "lofi",
      lf: {
        sw: 0.08, lay: 0.04, bass: BASS, order: ["b", "a", "b", "c"], kick: [0, 2.5, 2.75],
        keys: [[0, 1.75, 0.8], [2, 0.5, 0.45], [2.75, 1, 0.55]],
        tunes: {
          a: [
            [[0.5, 0.5, 70], [1, 1, 74], [2, 2, 79]],
            [[0, 1.5, 77], [1.5, 0.5, 75], [2, 2, 72]],
            [[0, 1, 72], [1, 1, 75], [2, 1, 77], [3, 1, 80]],
            [[0, 2.5, 79], [3, 1, 77]],
            [[0, 1, 74], [1, 1, 77], [2, 2, 82]],
            [[0, 1.5, 79], [1.5, 0.5, 76], [2, 2, 72]],
            [[0, 1, 75], [1, 1, 72], [2, 1, 68], [3, 1, 72]],
            [[0, 3, 74]],
          ],
          c: [
            [[0, 1, 79], [1, 1, 75], [2, 2, 72]],
            [[0, 1, 77], [1, 1, 74], [2, 2, 70]],
            [[0, 1, 75], [1, 1, 72], [2, 2, 68]],
            [[0, 2, 74], [2, 2, 77]],
          ],
        },
      },
      sections: [
        [["Ebmaj7", "Cm7"], "intro"],
        [["Ebmaj7", "Cm7", "Fm7", "Bb7", "Gm7", "C7", "Fm7", "Bb7"], "beat", "head", { tune: "a" }],
        [["Abmaj7", "Gm7", "Fm7", "Bb7"], "drop", null, { tune: "c", voice: "keys" }],
        [["Ebmaj7", "Cm7", "Fm7", "Bb7", "Gm7", "C7", "Fm7", "Bb7"], "beat", "head", { tune: "a", vib: 1 }],
      ], end: "Ebmaj7" },
  ]);
})();
