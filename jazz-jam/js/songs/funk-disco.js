/* Jazz Jam: the Funk & Disco crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Written out bar by bar by this file's own writer (compose: "funk"), from each song's fk field:
 *   disco   four on the floor, open hats on the off-beats, strings and an octave bass (else a funk kit and slap bass)
 *   riffs   Lion's figures by name, [beat, beats, semitones over the chord's root, slap]: 12 is the octave (the fifth when
 *           the octave is out of reach), "a" a half step into the next chord; slap "s" the thumb, "p" a popped string
 *   order   which riff each bar of a four plays; brk the four breakdown bars; dead the muted dead notes between (beats)
 *   kick    the funk kick's beats; ghost the soft snares; gtr the guitar's sixteen sixteenths ("x" a chord chop, "." a
 *           muted scratch, "-" nothing); wah: the guitar through a wah
 *   horns   the horn section's hits in the hook, [beat, beats]
 *   tunes   the lead's lines by name, a bar each, [beat, beats, midi]
 * A section's fourth field picks its tune ({ tune: "a" }), harm adds the second horn a third under, lead swaps the
 * soloist. The sounds are the fk... kinds in music.js (and the Lo-Fi crate's Rhodes, lfRhodes); the strings are ipStr. */
(function () {
  "use strict";
  const S = window.JJ_SONGS, E = S && S.ec;
  if (!S || !S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const rootOf = (c) => 40 + (((c.root - 40) % 12) + 12) % 12;
  const top = (c, lo, hi, n) => E.pool(c, lo, hi, []).slice(-n);
  const keys = (c) => c.q.voice.map((iv) => { let m = 48 + ((c.root + iv) % 12); while (m < 55) m += 12; while (m > 69) m -= 12; return m; }).sort((a, b) => a - b);

  function funkBar(x) {
    const { bar, bars, bi, add, note, song } = x, s = bar.style, i = bar.i, fk = song.fk, o = bar.o || {};
    const cAt = (a) => bar.ch[Math.min(bar.ch.length - 1, Math.floor(a + 1e-6))];
    const nR = rootOf(x.next), last = !bars[bi + 1] || bars[bi + 1].si !== bar.si;
    const pitch = (a, iv) => {
      const R = rootOf(cAt(a));
      if (iv === "a") return nR === R ? (R + 7 <= 55 ? R + 7 : R - 5) : nR > R ? nR - 1 : nR + 1;
      if (iv === 12) return R + 12 <= 55 ? R + 12 : R + 7 <= 55 ? R + 7 : R - 5;
      let m = R + iv; while (m > 55) m -= 12; while (m < 40) m += 12; return m;
    };
    const lion = (fig, slap) => fig.forEach(([a, d, iv, k]) => {
      note(a, d, pitch(a, iv), { easy: Number.isInteger(a) });
      if (k && slap) add(a, "fkSlap", { pop: k === "p" ? 1 : 0, v: 0.9 });
    });
    const deads = (v) => (fk.dead || []).forEach((a) => add(a, "fkSlap", { dead: 1, v }));

    if (s === "end") {
      const c = cAt(0), R = rootOf(c);
      note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "fkKick", { v: 1 }); add(0, "crash2", { v: 1 }); add(0, "fkSnare", { v: 1 }); add(0, "fkSlap", { v: 1 });
      add(0, "fkHorn", { notes: top(c, 64, 82, 4), d: 3, v: 1.1, fall: 1 });
      add(0, "lfRhodes", { notes: keys(c), d: 6, v: 0.8, roll: 0.03 });
      if (fk.disco) add(0, "ipStr", { notes: top(c, 64, 88, 5), d: 6, a: 0.1, rel: 0.6, swoop: true, v: 1.3 });
      add(0, "lead", { m: top(c, 70, 84, 1)[0], d: 6, inst: song.lead, v: 1 });
      if (song.lead2) add(0, "lead", { m: top(c, 62, 76, 1)[0], d: 6, inst: song.lead2, v: 0.7 });
      return;
    }

    // ----- the drums -----
    const quiet = s === "intro" && i < 2;
    if (fk.disco) {
      for (let b = 0; b < 4; b++) {
        if (!quiet) add(b, "fkKick", { v: 1 });
        add(b, "fkHat", { v: 0.55 }); add(b + 0.5, "fkHat", { open: 1, v: quiet ? 0.6 : 0.9 });
        if (!quiet) { add(b + 0.25, "fkHat", { v: 0.3, g: 2 }); add(b + 0.75, "fkHat", { v: 0.3, g: 2 }); }
      }
      if (!quiet) [1, 3].forEach((b) => { add(b, "fkSnare", { v: 0.85 }); add(b, "clap", { v: 0.9, g: 1 }); });
      if (s !== "intro" && s !== "break") for (let j = 0; j < 8; j++) add(j * 0.5, "shaker", { v: 0.7, g: 4 });
    } else {
      for (let j = 0; j < 16; j++) add(j * 0.25, "fkHat", Object.assign({ v: j % 4 === 0 ? 0.8 : j % 2 ? 0.38 : 0.6 }, j % 2 ? { g: 1 } : {}));
      if (!quiet) {
        fk.kick.forEach((b) => add(b, "fkKick", { v: 1 }));
        [1, 3].forEach((b) => add(b, "fkSnare", { v: 1 }));
        (fk.ghost || []).forEach((b) => add(b, "fkSnare", { v: 0.22, g: 2 }));
        if (s !== "intro") [1, 3].forEach((b) => add(b, "clap", { v: 0.6, g: 3 }));
        if (s === "hook") for (let j = 0; j < 16; j++) add(j * 0.25, "shaker", { v: j % 2 ? 0.5 : 0.8, g: 4 });
      }
    }
    if (i === 0 && s !== "intro") add(0, "crash2", { v: 0.75 });
    if (last && s !== "break") {   // a fill into the next part
      for (let j = 0; j < 6; j++) add(2.5 + j * 0.25, j < 3 ? "fkSnare" : "tom", { v: 0.55 + j * 0.07, p: j * 1.4 | 0 });
    }
    if (s === "break" && i === 3) for (let j = 0; j < 4; j++) add(3 + j * 0.25, "fkSnare", { v: 0.5 + j * 0.15 });

    // ----- Lion -----
    if (s === "intro") { if (i >= 2) lion(fk.riffs[fk.order[i % 4]], !fk.disco); }
    else if (s === "break") { lion(fk.riffs[fk.brk[i % fk.brk.length]], !fk.disco); deads(1); }
    else if (s === "pre") lion([[0, 1, 0], [1, 1, 12], [2, 1, 0], [3, 0.5, 12], [3.5, 0.5, "a"]], false);
    else {
      const two = bar.ch.some((c) => c.root !== bar.ch[0].root);
      lion(fk.riffs[two && fk.riffs.split ? "split" : (s === "hook" && fk.hookOrder ? fk.hookOrder : fk.order)[i % 4]], !fk.disco);
      if (!fk.disco) deads(0.7);
    }

    // ----- the guitar -----
    if (s !== "pre" && !(s === "break" && i < 2)) {
      const p = fk.gtr, gv = s === "break" ? 0.6 : 1;
      for (let j = 0; j < 16; j++) {
        const ch = p[j], a = j * 0.25; if (ch === "-") continue;
        const w = fk.wah ? { wah: [0.1, 0.45, 0.9, 0.55][j % 4] } : {};
        add(a, "fkGtr", Object.assign({ notes: top(cAt(a), 62, 77, 3), d: 0.25, mute: ch === "." ? 1 : 0, v: gv * (ch === "." ? 0.8 : 1) }, w));
      }
    }

    // ----- the keys: Rhodes on the one and a soft push (from groove 2) -----
    if (s !== "intro" && s !== "break") {
      add(0, "lfRhodes", { notes: keys(cAt(0)), d: 1.4, v: 0.7, g: 2 });
      add(2.5, "lfRhodes", { notes: keys(cAt(2.5)), d: 0.8, v: 0.55, g: 2 });
    }

    // ----- the strings (disco) -----
    if (fk.disco && s !== "break") {
      const c0 = cAt(0), sv = s === "hook" ? 1.2 : s === "pre" ? 0.9 + i * 0.12 : 0.8;
      if (s === "intro") add(0, "ipStr", { notes: top(c0, 64, 84, 3), d: 4, a: 1.5, rel: 0.3, v: 0.8 });
      else if (s === "pre") add(0, "ipStr", { notes: top(c0, 64 + i * 2, 88, 4), d: 3.8, a: 1, rel: 0.2, v: sv });
      else add(0, "ipStr", Object.assign({ notes: top(c0, 64, 84, 3), d: 3.8, a: 0.2, rel: 0.25, v: sv, swoop: i === 0 }, s === "hook" ? {} : { g: 2 }));
      if (i % 4 === 3 && s !== "intro") {   // a run up the chord into the next bar
        const run = E.pool(cAt(2), 72, 96, []);
        for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ipStr", { notes: [run[Math.min(run.length - 1, j)]], d: 0.25, rel: 0.08, v: 0.9, g: 3 });
      }
    }

    // ----- the horns -----
    if (s === "hook" || (s === "groove" && o.harm)) {
      (fk.horns || []).forEach(([a, d], j, arr) => add(a, "fkHorn", { notes: top(cAt(a), 64, 81, 4), d, v: s === "hook" ? 1 : 0.7, fall: last && j === arr.length - 1 ? 1 : 0 }));
    }
    if (s === "break" && i === 3) add(3, "fkHorn", { notes: top(cAt(3), 64, 81, 4), d: 0.5, v: 0.9 });

    // ----- the lead -----
    const tune = o.tune && fk.tunes[o.tune];
    if (tune) {
      const line = tune[i % tune.length] || [], who = o.lead || song.lead;
      line.forEach(([a, d, m]) => add(a, "lead", { m, d: d * 0.92, inst: who, v: 1 }));
      if (o.harm && song.lead2) line.forEach(([a, d, m]) => add(a, "lead", { m: E.under(cAt(a), m), d: d * 0.92, inst: song.lead2, v: 0.6, g: 2 }));
    }
  }
  S.writer("funk", funkBar);

  // the riffs the funk songs share (each song can bring its own)
  const SLAP = {
    a: [[0, 0.5, 0, "s"], [0.75, 0.25, 0, "s"], [1.5, 0.5, 12, "p"], [2, 0.5, 10], [2.5, 0.5, 7, "s"], [3.5, 0.5, 12, "p"]],
    b: [[0, 0.5, 0, "s"], [0.75, 0.5, 0, "s"], [1.5, 0.5, 12, "p"], [2, 0.5, 7], [2.5, 0.5, 10], [3, 1, "a"]],
    c: [[0, 0.75, 0, "s"], [1, 0.5, 12, "p"], [2, 0.5, 0, "s"], [2.5, 0.25, 12, "p"], [2.75, 0.25, 10], [3, 0.5, 7], [3.5, 0.5, "a"]],
    d: [[0, 1, 0, "s"], [1.5, 0.5, 3], [2, 0.5, 5], [2.5, 0.5, 7, "s"], [3, 0.5, 10], [3.5, 0.5, 12, "p"]],
  };
  const OCT = {
    a: [[0, 0.5, 0], [0.5, 0.5, 12], [1.5, 0.5, 12], [2, 0.5, 0], [2.5, 0.5, 12], [3.5, 0.5, 12]],
    b: [[0, 0.5, 0], [0.5, 0.5, 12], [1, 0.5, 0], [1.5, 0.5, 12], [2.5, 0.5, 12], [3, 1, "a"]],
    c: [[0, 0.75, 0], [0.75, 0.75, 12], [1.5, 0.5, 0], [2, 0.5, 12], [3, 0.5, 7], [3.5, 0.5, "a"]],
  };

  JJ_SONGS.add("funk", [
    { id: "lava-lamp-strut", col: "#ffad5c", name: "Lava Lamp Strut", feel: "pop", bpm: 100, key: "Em",
      blurb: "a slow, slinky groove to warm up on", band: ["lion", "pepper", "leelee", "luigi", "snowpig"],
      lead: "sax", lead2: "trumpet", seed: 401, compose: "funk", punch: true,
      fk: {
        riffs: SLAP, order: ["a", "a", "a", "b"], hookOrder: ["d", "a", "d", "b"], brk: ["c", "a", "c", "b"], dead: [1, 3, 3.25],
        kick: [0, 0.75, 2.5], ghost: [1.75, 2.25, 3.75], gtr: "-.x.-.x.-.x.-.xx", horns: [[0, 0.5], [1.5, 0.25], [3.5, 0.5]],
        tunes: {
          a: [
            [[0.5, 0.5, 71], [1, 0.5, 74], [1.5, 1, 76], [3, 0.5, 74], [3.5, 0.5, 76]],
            [[0, 1.5, 79], [2, 0.5, 76], [2.5, 0.5, 74], [3, 1, 71]],
            [[0.5, 0.5, 72], [1, 0.5, 76], [1.5, 1.5, 79], [3, 0.5, 76], [3.5, 0.5, 72]],
            [[0, 2, 71], [2.5, 0.5, 67], [3, 1, 69]],
            [[0.5, 0.5, 71], [1, 0.5, 74], [1.5, 1, 76], [3, 0.5, 74], [3.5, 0.5, 76]],
            [[0, 1, 79], [1, 0.5, 81], [1.5, 0.5, 79], [2, 1, 76], [3, 0.5, 74], [3.5, 0.5, 76]],
            [[0, 1.5, 79], [1.5, 0.5, 76], [2, 2, 71]],
            [[0, 0.5, 75], [0.5, 0.5, 78], [1, 1, 81], [2, 2, 78]],
          ],
          b: [
            [[0, 0.75, 76], [0.75, 0.75, 79], [1.5, 1, 83], [3, 1, 81]],
            [[0, 1.5, 78], [1.5, 0.5, 76], [2, 1, 74], [3, 1, 78]],
            [[0, 0.75, 76], [0.75, 0.75, 72], [1.5, 1, 69], [3, 0.5, 72], [3.5, 0.5, 76]],
            [[0, 2, 75], [2, 1, 78], [3, 1, 71]],
            [[0, 0.75, 76], [0.75, 0.75, 79], [1.5, 1, 83], [3, 1, 81]],
            [[0, 1.5, 83], [1.5, 0.5, 81], [2, 2, 78]],
            [[0, 0.5, 81], [0.5, 0.5, 79], [1, 1, 76], [2, 1, 72], [3, 1, 76]],
            [[0, 3, 78]],
          ],
        },
      },
      sections: [
        [["Em7", "Em7", "Em7", "Em7"], "intro"],
        [["Em7", "Em7", "Am7", "Em7", "Em7", "Em7", "Cmaj7", "B7"], "groove", "head", { tune: "a" }],
        [["Cmaj7", "Bm7", "Am7", "B7", "Cmaj7", "Bm7", "Am7", "B7"], "hook", "head", { tune: "b", lead: "trumpet" }],
        [["Em7", "Em7", "Em7", "Em7"], "break"],
        [["Em7", "Em7", "Am7", "Em7", "Em7", "Em7", "Cmaj7", "B7"], "groove", "head", { tune: "a", harm: 1 }],
      ], end: "Em7" },

    { id: "roller-rink-sparkle", col: "#c7a6f0", name: "Roller Rink Sparkle", feel: "pop", bpm: 118, key: "Em",
      blurb: "four on the floor, strings and a mirror ball", band: ["lion", "pepper", "leelee", "luigi", "snowpig"],
      lead: "trumpet", lead2: "sax", seed: 409, compose: "funk", punch: true,
      fk: {
        disco: true, riffs: OCT, order: ["a", "a", "a", "b"], hookOrder: ["a", "c", "a", "b"], brk: ["c", "c", "c", "b"],
        gtr: "--x---x---x---x-", horns: [[0, 0.5], [0.75, 0.25], [2.5, 0.5]],
        tunes: {
          a: [
            [[0, 0.5, 71], [0.5, 0.5, 74], [1, 1, 76], [2.5, 0.5, 74], [3, 1, 71]],
            [[0, 1.5, 73], [1.5, 0.5, 69], [2, 2, 73]],
            [[0, 0.5, 74], [0.5, 0.5, 78], [1, 1, 79], [2, 0.5, 78], [2.5, 1.5, 74]],
            [[0, 3, 76]],
            [[0, 0.5, 71], [0.5, 0.5, 74], [1, 1, 76], [2.5, 0.5, 74], [3, 1, 71]],
            [[0, 1, 73], [1, 0.5, 76], [1.5, 0.5, 78], [2, 2, 81]],
            [[0, 1.5, 79], [1.5, 0.5, 78], [2, 1, 74], [3, 1, 71]],
            [[0, 3.5, 73]],
          ],
          b: [
            [[0, 1, 79], [1, 0.5, 79], [1.5, 1, 83], [2.5, 1.5, 79]],
            [[0, 1, 78], [1, 1, 74], [2, 2, 78]],
            [[0, 0.5, 76], [0.5, 0.5, 78], [1, 1, 79], [2, 1, 78], [3, 1, 76]],
            [[0, 3, 71]],
            [[0, 1, 79], [1, 0.5, 79], [1.5, 1, 83], [2.5, 1.5, 79]],
            [[0, 1.5, 83], [1.5, 0.5, 81], [2, 2, 78]],
            [[0, 1, 81], [1, 1, 79], [2, 1, 76], [3, 1, 72]],
            [[0, 2, 75], [2, 2, 78]],
          ],
        },
      },
      sections: [
        [["Em7", "F#m7", "Gmaj7", "F#m7"], "intro"],
        [["Em7", "F#m7", "Gmaj7", "F#m7", "Em7", "F#m7", "Gmaj7", "F#m7"], "groove", "head", { tune: "a" }],
        [["Cmaj7", "Bm7", "Em7", "Em7", "Cmaj7", "Bm7", "Am7", "B7"], "hook", "head", { tune: "b" }],
        [["Em7", "Em7", "F#m7", "F#m7"], "break"],
        [["Em7", "F#m7", "Gmaj7", "F#m7", "Em7", "F#m7", "Gmaj7", "F#m7"], "groove", "head", { tune: "a", lead: "sax", harm: 1 }],
        [["Cmaj7", "Bm7", "Em7", "Em7", "Cmaj7", "Bm7", "Am7", "B7"], "hook", "head", { tune: "b", harm: 1 }],
      ], end: "Em7" },

    { id: "wah-wah-waffles", col: "#ffd45e", name: "Wah-Wah Waffles", feel: "pop", bpm: 106, key: "Gm",
      blurb: "slap bass, a wah guitar and big horn hits", band: ["lion", "pepper", "leelee", "luigi", "snowpig"],
      lead: "trumpet", lead2: "sax", seed: 419, compose: "funk", punch: true,
      fk: {
        riffs: {
          a: [[0, 0.5, 0, "s"], [0.75, 0.25, 0, "s"], [1, 0.5, 12, "p"], [2, 0.5, 0, "s"], [2.5, 0.25, 10, "p"], [3, 0.5, 7], [3.5, 0.5, "a"]],
          b: [[0, 0.5, 0, "s"], [0.5, 0.5, 12, "p"], [1.5, 0.5, 0, "s"], [2, 0.5, 3], [2.5, 0.5, 5], [3, 0.5, 7, "s"], [3.5, 0.5, 10, "p"]],
          c: SLAP.c, d: SLAP.d,
        },
        order: ["a", "a", "b", "a"], hookOrder: ["d", "a", "d", "b"], brk: ["a", "c", "a", "b"], dead: [0.5, 1.75, 2.75], wah: true,
        kick: [0, 1.5, 2.75], ghost: [0.75, 2.25, 3.5], gtr: "x.x.-.x.x.x.-.x.", horns: [[0, 0.25], [0.5, 0.25], [2, 1], [3.5, 0.5]],
        tunes: {
          a: [
            [[0.5, 0.5, 67], [1, 0.5, 70], [1.5, 0.5, 72], [2, 1, 74], [3.5, 0.5, 72]],
            [[0, 1, 70], [1, 0.5, 67], [1.5, 1.5, 64], [3, 1, 67]],
            [[0.5, 0.5, 74], [1, 0.5, 77], [1.5, 1.5, 79], [3, 1, 77]],
            [[0, 2, 76], [2.5, 0.5, 74], [3, 1, 70]],
            [[0.5, 0.5, 67], [1, 0.5, 70], [1.5, 0.5, 72], [2, 1, 74], [3.5, 0.5, 72]],
            [[0, 0.5, 79], [0.5, 0.5, 76], [1, 1, 72], [2, 1, 70], [3, 1, 67]],
            [[0, 1.5, 70], [1.5, 0.5, 74], [2, 2, 79]],
            [[0, 1, 78], [1, 1, 74], [2, 2, 72]],
          ],
          b: [
            [[0, 0.75, 75], [0.75, 0.75, 74], [1.5, 1, 72], [3, 1, 70]],
            [[0, 1, 69], [1, 1, 72], [2, 1.5, 75], [3.5, 0.5, 74]],
            [[0, 3, 74]],
            [[0.5, 0.5, 70], [1, 0.5, 72], [1.5, 0.5, 74], [2, 2, 77]],
            [[0, 0.75, 75], [0.75, 0.75, 74], [1.5, 1, 72], [3, 1, 70]],
            [[0, 1, 81], [1, 1, 77], [2, 2, 75]],
            [[0, 1, 79], [1, 1, 74], [2, 1, 70], [3, 1, 74]],
            [[0, 3.5, 78]],
          ],
        },
      },
      sections: [
        [["Gm7", "Gm7", "Gm7", "Gm7"], "intro"],
        [["Gm7", "C7", "Gm7", "C7", "Gm7", "C7", "Ebmaj7", "D7"], "groove", "head", { tune: "a" }],
        [["Gm7", "Gm7", "Gm7", "Gm7"], "break"],
        [["Cm7", "F7", "Gm7", "Gm7", "Cm7", "F7", "Ebmaj7", "D7"], "hook", "head", { tune: "b", lead: "sax" }],
        [["Gm7", "C7", "Gm7", "C7", "Gm7", "C7", "Ebmaj7", "D7"], "groove", "head", { tune: "a", harm: 1 }],
      ], end: "Gm7" },

    { id: "velvet-rope-boogie", col: "#ff8fd6", name: "Velvet Rope Boogie", feel: "pop", bpm: 122, key: "F#m",
      blurb: "the big disco night: strings, horns, everybody up", band: ["lion", "pepper", "leelee", "luigi", "snowpig"],
      lead: "sax", lead2: "trumpet", seed: 431, compose: "funk", punch: true, finale: true,
      fk: {
        disco: true, riffs: OCT, order: ["a", "a", "c", "b"], hookOrder: ["a", "c", "a", "b"], brk: ["c", "a", "c", "b"],
        gtr: "--x-.-x---x-.-x-", horns: [[0, 0.25], [0.5, 0.5], [2.5, 0.25], [3, 0.5]],
        tunes: {
          a: [
            [[0, 0.5, 73], [0.5, 0.5, 76], [1, 1, 78], [2, 0.5, 76], [2.5, 1.5, 73]],
            [[0, 1, 74], [1, 0.5, 71], [1.5, 1.5, 74], [3, 1, 78]],
            [[0, 1.5, 80], [1.5, 0.5, 78], [2, 1, 76], [3, 1, 74]],
            [[0, 3, 73]],
            [[0, 0.5, 73], [0.5, 0.5, 76], [1, 1, 78], [2, 0.5, 76], [2.5, 1.5, 73]],
            [[0, 1, 78], [1, 1, 81], [2, 1, 83], [3, 1, 81]],
            [[0, 1.5, 81], [1.5, 0.5, 78], [2, 2, 73]],
            [[0, 1, 77], [1, 1, 80], [2, 2, 83]],
          ],
          b: [
            [[0, 1, 78], [1, 0.5, 81], [1.5, 1, 85], [2.5, 1.5, 81]],
            [[0, 1, 80], [1, 1, 77], [2, 2, 80]],
            [[0, 0.5, 78], [0.5, 0.5, 80], [1, 1, 81], [2, 1, 80], [3, 1, 78]],
            [[0, 3, 73]],
            [[0, 1, 78], [1, 0.5, 81], [1.5, 1, 85], [2.5, 1.5, 81]],
            [[0, 1.5, 83], [1.5, 0.5, 80], [2, 2, 77]],
            [[0, 1, 81], [1, 1, 78], [2, 1, 74], [3, 1, 71]],
            [[0, 3.5, 77]],
          ],
        },
      },
      sections: [
        [["F#m7", "Bm7", "E7", "Amaj7"], "intro"],
        [["F#m7", "Bm7", "E7", "Amaj7", "F#m7", "Bm7", "Dmaj7", "C#7"], "groove", "head", { tune: "a" }],
        [["Dmaj7", "C#7", "F#m7", "F#m7", "Dmaj7", "C#7", "Bm7", "C#7"], "hook", "head", { tune: "b", lead: "trumpet" }],
        [["F#m7", "F#m7", "Bm7", "Bm7"], "break"],
        [["Dmaj7", "Dmaj7", "C#7", "C#7"], "pre"],
        [["Dmaj7", "C#7", "F#m7", "F#m7", "Dmaj7", "C#7", "Bm7", "C#7"], "hook", "head", { tune: "b", harm: 1 }],
      ], end: "F#m7" },
  ]);
})();
