/* Jazz Jam: the Metal crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("metal", [
  { id: "heavy-velvet", col: "#ff7a6b", name: "Heavy Velvet", feel: "metal", bpm: 132, key: "Em", blurb: "the house band goes heavy",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 151, heavy: true, finale: true,
    motifs: [[[0, 1, 0], [1, 0.5, 1], [1.5, 0.5, 2], [2, 2, 3]], [[0, 0.5, 3], [0.5, 0.5, 2], [1, 1, 1], [2, 2, 0]]],
    sections: [
      [["Em", "Em", "CM", "DM"], "chug"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "chug", "head"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "chug", "head"],
      [["Em", "CM", "DM", "B7", "Em", "CM", "DM", "B7"], "chug2", "solo2"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "chug", "head"],
    ], end: "Em" },
  { id: "thunder-paws", col: "#ff5a6e", name: "Thunder Paws", feel: "shred", bpm: 184, key: "Em", blurb: "full metal, screaming guitars",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 173, heavy: 2, bright: true, finale: true,
    voice: { sax: "shred", trumpet: "shred" },
    motifs: [[[0, 1, 2], [1, 0.5, 3], [1.5, 0.5, 4], [2, 2, 5]], [[0, 0.5, 5], [0.5, 0.5, 4], [1, 1, 3], [2, 2, 2]]],
    sections: [
      [["Em", "Em", "Em", "Em"], "gallop"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "gallop", "head"],
      [["CM", "DM", "Em", "Em", "CM", "DM", "B7", "B7"], "blast", "head"],
      [["Em", "Em", "CM", "DM", "Em", "Em", "CM", "B7"], "gallop", "head"],
      [["Em", "Em", "Em", "Em", "CM", "CM", "B7", "B7"], "break"],
      [["Em", "CM", "DM", "B7", "Em", "CM", "DM", "B7"], "shredsolo", "solo"],
      [["DM", "EM", "F#m", "F#m", "DM", "EM", "C#7", "C#7"], "blast", "head"],
    ], end: "F#m" },
]);

/* ---------- the second wave of metal songs: Rattle the Rafters and Boiler Room Stomp ----------
 * Relentless drums (blast beats and groove), a percussion player's extra hits on top (metal kegs and toms), heavy low
 * riffs, scratches and glitches, and a bounce section. Written out bar by bar by this file's own writer
 * (compose: "hvMetal"), from each song's hv field: hv.tonic (the midi of the tune's degree 0), hv.mode, the riffs
 * ([beat, beats, semitones over the low root, open?] for the guitars, [beat, beats, semitones, hold?] for Lion, cry
 * for the screams) and the tune [beat, beats, degree, sharp?]. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  // every scream in this file goes through here, asked for by kind (rah, yeah, grr, eek, hah, rawr): the one place to
  // re-point when the new scream voice lands
  const scream = (add, a, kind, o) => add(a, "ecScream", Object.assign({ scream: kind, set: "metal", v: 1 }, o || {}));   // kind: yell shout low high short long (the sound is music.js SCREAM)
  const SCALE = { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] };
  const tune = (hv, line) => (line || []).map(([a, d, g, sh]) => [a, d, hv.tonic + SCALE[hv.mode][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7) + (sh || 0)]);

  function hvMetalBar(x) {
    const { bar, ch, next, add, note, song } = x, s = bar.style, i = bar.i, hv = song.hv;
    const R = 40 + (((ch.root - 40) % 12) + 12) % 12, nR = 40 + (((next.root - 40) % 12) + 12) % 12;
    const up = (iv) => { let m = R + iv; while (m > 55) m -= 12; while (m < 40) m += 12; return m; };
    const appr = nR === R ? up(7) : nR > R ? nR - 1 : nR + 1;
    if (s === "end") {
      note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecChug", { m: R, d: 6, open: 1, v: 1.15 }); add(0, "ecKick", { v: 1 }); add(0, "crash2", { v: 1 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 7 });
      add(0, "hvClang", { f: 260, v: 1.1 }); add(0.02, "hvClang", { f: 390, v: 0.9, pan: 0.45 });
      add(0.5, "squeal", { m: 77, d: 5, v: 0.8 }); scream(add, 0.25, "long", { hold: 1.7 });
      return;
    }
    const lock = (pat, cries) => {   // the guitars, the kick and Lion all on the same hits
      pat.g.forEach(([a, d, iv, open]) => { add(a, "ecChug", { m: R + iv, d, open: open || 0, v: open ? 1 : 0.85 }); add(a, "ecKick", { v: open ? 0.8 : 0.6 }); });
      pat.b.forEach(([a, d, iv, hold]) => note(a, d, up(iv), hold ? { hold: true } : {}));
      if (cries) (pat.cry || []).forEach(([a, kind]) => scream(add, a, kind));
    };
    const keg = (a, v, g) => add(a, "hvClang", Object.assign({ f: hv.keg, v, pan: -0.45 }, g ? { g } : {}));
    const keg2 = (a, v, g) => add(a, "hvClang", Object.assign({ f: hv.keg * 1.33, v, pan: 0.45 }, g ? { g } : {}));
    if (s === "intro") {
      // the percussion players start it: kegs and toms, a scratch, then the guitars and the blast
      hv.introPerc[i % hv.introPerc.length].forEach(([a, what, v]) => (what === "k" ? keg(a, v) : what === "k2" ? keg2(a, v) : add(a, "tom", { v, p: what })));
      if (i === 1 || i === 3) add(3, "hvScratch", { d: 1, v: 1 });
      if (i >= 2) {
        add(0, "ecChug", { m: R, d: 2, open: 1, v: 1 }); add(0, "crash2", { v: 0.8 }); add(0, "ecKick", { v: 0.9 });
        note(0, 2, up(0), { hold: true }); note(2.5, 0.5, up(0)); note(3, 1, up(hv.introStep));
        if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.6 + j * 0.05 });
      }
      return;
    }
    if (s === "riff" || s === "stomp") {
      const pat = hv.riffs[(bar.si > 2 ? hv.order2 : hv.order)[i % 4]];
      lock(pat, true);
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.75 }); add(b + 0.5, "chh", { v: 0.5 }); }
      add(0, "crash2", { v: i % 4 === 0 ? 0.9 : 0.5 });
      // the percussion on top: the kegs on the off-beats, toms answering at the end of the phrase
      [0.5, 1.5, 2.5, 3.5].forEach((b, j) => (j % 2 ? keg2 : keg)(b, 0.55, s === "stomp" ? 0 : 2));
      if (i % 4 === 3) { [3, 3.25, 3.5, 3.75].forEach((b, j) => add(b, "tom", { v: 0.85, p: 1 + j * 2 })); add(2, "hvScratch", { d: 1, v: 0.9, g: 3 }); }
      if (i % 4 === 1) add(3.5, "hvGlitch", { n: 6, f: 2200, v: 0.8, g: 4 });
    } else if (s === "blast") {
      // the blast: the kick and the snare racing in sixteenths, the guitars tremolo-picking the chords
      for (let j = 0; j < 16; j++) add(j * 0.25, "ecChug", { m: R + 12 + (j % 8 < 4 ? 0 : 7), d: 0.25, open: 1, v: 0.6 });
      for (let j = 0; j < 8; j++) { add(j * 0.5, "ecKick", { v: 0.8 }); add(j * 0.5 + 0.25, "ecSnare", { v: 0.8 }); add(j * 0.5, "ride", { v: 0.6 }); }
      for (let j = 0; j < 8; j++) add(j * 0.5 + 0.25, "ecKick", { v: 0.55, g: 2 });
      add(0, "crash2", { v: 0.9 }); if (i % 2) add(2, "crash2", { v: 0.6 });
      keg(0, 0.7); keg2(2, 0.6, 2);
      if (i % 4 === 3) scream(add, 0, i === 3 ? "yell" : "low");
      note(0, 1, up(0)); note(1, 1, up(0)); note(2, 1, up(hv.blastStep)); note(3, 1, appr);
      if (hv.blastCry && i === 0) scream(add, 0, hv.blastCry, { hold: 1.3 });
    } else if (s === "chorus" || s === "big") {
      // the shout-along chorus: big open chords, a tune in harmony over the top, the double kick
      [[0, 1.5, 1], [1.5, 0.5, 0.8], [2, 1.5, 1], [3.5, 0.5, 0.8]].forEach(([a, d, v]) => add(a, "ecChug", { m: R, d, open: 1, v }));
      note(0, 1, up(0)); note(1, 1, up(0)); note(2, 1, up(12)); note(3, 0.5, up(7)); note(3.5, 0.5, appr);
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecKick", { v: 0.6 });
      for (let j = 0; j < 8; j++) add(j * 0.5 + 0.25, "ecKick", { v: 0.45, g: 3 });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      add(0, "crash2", { v: i % 4 === 0 ? 0.95 : 0.6 }); for (let j = 0; j < 4; j++) add(j + 0.5, "crash2", { v: 0.35, g: 2 });
      [1, 3].forEach((b) => keg(b, 0.7));
      if (i % 4 === 3) for (let j = 0; j < 4; j++) add(3 + j * 0.25, "tom", { v: 0.85, p: 1 + j * 2 });
      const ln = tune(hv, hv.chorus[i]);
      E.line(add, ln, "harm", 1, { slide: 1 });
      E.line(add, ln.map(([a, d, m]) => [a, d, E.under(ch, m)]), "harm", 0.7, { side: 1 });
      if (s === "big") { E.line(add, ln.map(([a, d, m]) => [a, d, m - 12]), "harm", 0.5, { g: 4, side: 2 }); add(0, "hvScratch", { d: 0.5, v: 0.7, g: 3 }); }
      if (i === 7) scream(add, 3, "shout");
    } else if (s === "bounce") {
      // the bounce: half time, the open chord hits with gaps for everyone to jump, the kegs on two and four
      const pat = hv.bounce[i % hv.bounce.length];
      lock(pat, true);
      add(2, "ecSnare", { v: 1.05 }); add(0, "crash2", { v: 0.8 });
      [1, 3].forEach((b) => keg(b, 0.9)); keg2(3.5, 0.6);
      for (let b = 0; b < 4; b++) add(b, "chh", { v: 0.6, g: 2 });
      if (i % 2 === 1) add(3, "hvScratch", { d: 1, v: 0.9 });
      if (i % 4 === 2) add(1.5, "hvGlitch", { n: 6, f: 1500, v: 0.8 });
      if (i === hv.bounceRoll) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "tom", { v: 0.8, p: Math.min(7, j) });
    } else if (s === "perc") {
      // the percussion break: the kegs and toms take over, Lion keeps the groove, the guitars only stab
      hv.introPerc[i % hv.introPerc.length].forEach(([a, what, v]) => (what === "k" ? keg(a, v) : what === "k2" ? keg2(a, v) : add(a, "tom", { v, p: what })));
      [0, 1.5, 2.5].forEach((b) => add(b, "ecKick", { v: 0.85 })); [1, 3].forEach((b) => add(b, "ecSnare", { v: 0.9 }));
      add(0, "ecChug", { m: R, d: 0.5, open: 1, v: 0.9 });
      note(0, 1.5, up(0)); note(1.5, 0.5, up(0)); note(2, 1, up(0)); note(3, 1, up(1));
      if (i % 2 === 1) add(2, "hvScratch", { d: 2, v: 0.9 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.6 + j * 0.05 });
      if (i === 0) scream(add, 0, "short");
    }
  }
  S.writer("hvMetal", hvMetalBar);

  // the kegs' and toms' intro figures: [beat, what (k, k2 a keg; a number a tom, 0 high to 7 floor), loudness]
  const PERC_A = [
    [[0, "k", 1], [0.5, 6, 0.8], [0.75, 6, 0.6], [1, "k2", 0.8], [1.5, 4, 0.8], [2, "k", 1], [2.5, 6, 0.8], [3, "k2", 0.9], [3.5, 2, 0.7], [3.75, 2, 0.6]],
    [[0, "k", 1], [0.5, 6, 0.8], [1, "k2", 0.8], [1.25, 4, 0.6], [1.5, 4, 0.8], [2, "k", 1], [2.5, 6, 0.8], [2.75, 6, 0.6], [3, "k2", 0.9], [3.25, 5, 0.7], [3.5, 3, 0.75], [3.75, 1, 0.8]],
  ];
  const PERC_B = [
    [[0, 7, 1], [0.75, 7, 0.8], [1, "k", 0.9], [2, 7, 1], [2.5, 5, 0.7], [3, "k2", 0.9], [3.5, 5, 0.6]],
    [[0, 7, 1], [0.75, 7, 0.8], [1, "k", 0.9], [1.75, 6, 0.6], [2, 7, 1], [2.5, "k2", 0.7], [3, "k", 0.9], [3.25, 4, 0.7], [3.5, 3, 0.8], [3.75, 2, 0.85]],
  ];
  JJ_SONGS.add("metal", [
    { id: "rattle-the-rafters", col: "#ffad5c", name: "Rattle the Rafters", feel: "metal", bpm: 184, key: "Fm", blurb: "blast beats, metal kegs, a big bounce",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 1201, compose: "hvMetal", heavy: 2, bright: true, finale: true,
      hv: {
        tonic: 65, mode: "m", keg: 330, introStep: 1, blastStep: 7, blastCry: "long", bounceRoll: 7,
        introPerc: PERC_A,
        order: ["A", "B", "A", "B"], order2: ["A", "A", "B", "B"],
        riffs: {
          A: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.5, 0.25, 0], [0.75, 0.25, 0], [1, 0.5, 1, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.5, 6, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 3, 1], [3.5, 0.5, 1, 1]],
               b: [[0, 1, 0], [1, 1, 1], [2, 1, 6], [3, 0.5, 3], [3.5, 0.5, 1]] },
          B: { g: [[0, 0.5, 0, 1], [0.5, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.25, 0.25, 0], [1.5, 0.5, 12, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 11, 1]],
               b: [[0, 0.5, 0], [0.5, 1, 0], [1.5, 0.5, 12], [2, 1, 0], [3, 1, 11]], cry: [[1.5, "low"]] },
        },
        bounce: [
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.25, 0], [2, 0.5, 0, 1], [2.5, 0.5, 1, 1], [3, 0.25, 0], [3.5, 0.5, 0, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [2, 0.5, 0], [2.5, 1, 1], [3.5, 0.5, 0]], cry: [[0, "yell"]] },
          { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.25, 0], [2, 1, 6, 1], [3, 0.5, 5, 1], [3.5, 0.5, 3, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [2, 1, 6], [3, 0.5, 5], [3.5, 0.5, 3]] },
        ],
        chorus: [
          [[0, 1, 5], [1, 1, 4], [2, 2, 5]],
          [[0, 1, 6], [1, 1, 5], [2, 2, 3]],
          [[0, 0.5, 4], [0.5, 1.5, 7], [2, 1, 6], [3, 1, 4]],
          [[0, 3.5, 2]],
          [[0, 1, 5], [1, 1, 4], [2, 2, 7]],
          [[0, 1, 8], [1, 1, 7], [2, 2, 6]],
          [[0, 1, 6, 1], [1, 1, 4], [2, 2, 8]],
          [[0, 4, 6, 1]],
        ],
      },
      sections: [
        [["Fm", "Fm", "Fm", "Fm"], "intro"],
        [["Fm", "Fm", "Fm", "Fm", "Fm", "Fm", "Fm", "Fm"], "riff"],
        [["Fm", "DbM", "EbM", "CM", "Fm", "DbM", "EbM", "CM"], "blast"],
        [["Fm", "Fm", "Fm", "Fm"], "riff"],
        [["DbM", "EbM", "Fm", "Fm", "DbM", "EbM", "CM", "CM"], "chorus", "head"],
        [["Fm", "Fm", "Fm", "Fm", "Fm", "Fm", "Fm", "Fm"], "bounce"],
        [["Fm", "DbM", "EbM", "CM"], "blast"],
        [["DbM", "EbM", "Fm", "Fm", "DbM", "EbM", "CM", "CM"], "big", "head"],
      ], end: "Fm" },
    { id: "boiler-room-stomp", col: "#8fdc9a", name: "Boiler Room Stomp", feel: "metal", bpm: 132, key: "Gm", blurb: "a heavy stomp, a percussion break, a blast",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 1207, compose: "hvMetal", heavy: 2, bright: true, finale: true,
      hv: {
        tonic: 67, mode: "m", keg: 280, introStep: 1, blastStep: 3, bounceRoll: 3,
        introPerc: PERC_B,
        order: ["A", "B", "A", "B"], order2: ["A", "B", "B", "A"],
        riffs: {
          A: { g: [[0, 0.5, 0, 1], [0.5, 0.25, 0], [0.75, 0.25, 0], [1, 0.5, 0, 1], [1.5, 0.5, 1, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.5, 3, 1], [3, 0.25, 0], [3.25, 0.25, 0], [3.5, 0.5, 6, 1]],
               b: [[0, 0.5, 0], [0.5, 0.5, 0], [1, 0.5, 0], [1.5, 1, 1], [2.5, 1, 3], [3.5, 0.5, 6]], cry: [[0, "yell"]] },
          B: { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 12, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 10, 1], [3.5, 0.5, 8, 1]],
               b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 12], [2, 1, 0], [3, 0.5, 10], [3.5, 0.5, 8]], cry: [[3, "short"]] },
        },
        bounce: [
          { g: [[0, 1, 0, 1], [1.5, 0.5, 0, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 1, 1, 1]], b: [[0, 1, 0], [1.5, 0.5, 0], [2, 0.5, 0], [2.5, 1.5, 1]], cry: [[0, "low"]] },
          { g: [[0, 1, 0, 1], [1.5, 0.5, 0, 1], [2, 0.5, 6, 1], [2.5, 0.5, 5, 1], [3, 1, 3, 1]], b: [[0, 1, 0], [1.5, 0.5, 0], [2, 0.5, 6], [2.5, 0.5, 5], [3, 1, 3]] },
        ],
        chorus: [
          [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 4]],
          [[0, 1, 3], [1, 1, 2], [2, 2, 0]],
          [[0, 0.5, 2], [0.5, 0.5, 3], [1, 2, 5], [3, 1, 3]],
          [[0, 3.5, 4]],
          [[0, 1.5, 4], [1.5, 0.5, 5], [2, 2, 7]],
          [[0, 1, 8], [1, 1, 7], [2, 2, 6]],
          [[0, 1, 4], [1, 1, 6, 1], [2, 2, 8]],
          [[0, 4, 6, 1]],
        ],
      },
      sections: [
        [["Gm", "Gm", "Gm", "Gm"], "intro"],
        [["Gm", "Gm", "Gm", "Gm", "Gm", "Gm", "Gm", "Gm"], "stomp"],
        [["EbM", "BbM", "FM", "Gm", "EbM", "BbM", "DM", "DM"], "chorus", "head"],
        [["Gm", "Gm", "Gm", "Gm"], "bounce"],
        [["Gm", "EbM", "FM", "DM"], "blast"],
        [["Gm", "Gm", "Gm", "Gm"], "perc"],
        [["Gm", "Gm", "Gm", "Gm"], "stomp"],
        [["EbM", "BbM", "FM", "Gm", "EbM", "BbM", "DM", "DM"], "big", "head"],
      ], end: "Gm" },
  ]);
})();
