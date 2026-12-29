/* Jazz Jam: the Adventure crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md.
 *
 * Music for journeys, the way a film or a game would score them: a whimsical waltz, a dusty town's laid-back fusion
 * groove, a little town's walking tune and a heroic march. Every tune here is our own. Every song is written out bar by bar by this
 * file's own writer (compose: "av"), from the song's av field:
 *   av.kind   waltz, fusion, town or hero (each its own band and grooves)
 *   av.tunes  the tunes by name, one string a bar: "F5:1.5 E5:.5 D5:1" (a note or r for a rest, then beats)
 * A section is [chords, groove, tune]; the grooves are named in each kind's part of the writer below.
 * The sounds are the av... kinds in music.js (AV_VOICES): flute, accordion, brass, strings, pizzicato,
 * harp, glockenspiel, electric piano, timpani, field snare, cymbal and triangle, plus the band's own piano, marimba
 * and drums. No dice anywhere: each song is the same on every play. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const tuneBar = (str) => { let a = 0; const out = []; (str || "").trim().split(/\s+/).filter(Boolean).forEach((tok) => { const [n, d] = tok.split(":"), b = d.includes("/") ? d.split("/")[0] / d.split("/")[1] : +d; if (n !== "r") out.push([a, b, midi(n)]); a += b; }); return out; };
  // the chord's notes from lo upward, n of them; a close chord around lo (root, third, fifth, and the seventh if any)
  const tonesUp = (c, lo, n) => E.pool(c, lo, lo + 36, []).slice(0, n);
  const chordNear = (c, lo) => { const ms = c.q.tones.slice(0, c.q.tones[3] === 12 ? 3 : 4).map((iv) => { let m = 36 + c.root + iv; while (m < lo) m += 12; return m; }); return ms.sort((p, q) => p - q); };
  const up = (base, iv) => { let m = base + iv; while (m > 55) m -= 12; return m; };

  function avBar(x) {
    const { bar, add, note, st, song } = x, A = song.av, kind = A.kind, i = bar.i, bpb = song.bpb || 4;
    const [style, ...fx] = bar.style.split("+"), has = (f) => fx.includes(f);
    const chAt = (a) => bar.ch[Math.min(bpb - 1, Math.floor(a))];
    const c0 = bar.ch[0], half = bpb === 3 ? 2 : 2, c2 = bar.ch[half] || c0, split = c2.name !== c0.name;
    const prev = st.prev == null ? 45 : st.prev;
    const R = E.near(c0.root, prev, 40, kind === "fusion" ? 47 : 52), R2 = split ? E.near(c2.root, R, 40, 52) : R;
    const nR = (m) => E.near(x.next.root, m, 40, 53);
    const appr = (m) => { const t = nR(m); return t === m ? up(m, 7) : t > m ? t - 1 : t + 1 <= 55 ? t + 1 : t - 1; };
    const fifth = (m) => (m + 7 <= 55 ? m + 7 : m - 5);
    const third = (c, m) => E.near((c.root + c.q.tones[1]) % 12, m + 3, 40, 55);
    // Easy: the waltz's one (and three); everywhere else beats one and three, and every beat in every other bar
    const ez = (a) => Number.isInteger(a) && (bpb === 3 ? a !== 1 : a % 2 === 0 || i % 2 === 1);
    const bn = (a, d, m, o) => { note(a, d, m, Object.assign({ easy: ez(a) }, o || {})); st.prev = m; };
    const fig = (f) => f.forEach(([a, d, m, hold]) => bn(a, d, m, hold ? { hold: true } : {}));
    const tune = bar.part && A.tunes[bar.part] ? tuneBar(A.tunes[bar.part][i % A.tunes[bar.part].length]) : [];

    // ----- the end: one long last chord for everyone -----
    if (style === "end") {
      const m = E.near(c0.root, prev, 40, 52), ch = chordNear(c0, 55);
      note(0, 8, m, { hold: true, easy: true, last: true });
      add(0, "avStr", { notes: ch.concat([ch[0] + 12]), d: bpb * 1.8, v: 1, a: 0.3, rel: 0.8 });
      add(0, "avCym", { v: kind === "town" || kind === "fusion" ? 0.5 : 1 });
      if (kind === "waltz") { add(0, "avFlute", { m: E.near((c0.root + 4) % 12, 78, 72, 84), d: bpb * 1.7, v: 1 }); tonesUp(c0, 62, 6).forEach((p, j) => add(j * 0.25, "avHarp", { m: p, d: 3, v: 0.8 })); add(0, "avGlock", { m: E.near(c0.root, 86, 84, 95), v: 0.8 }); add(0, "avTimp", { m: E.near(c0.root, 43, 38, 50), v: 0.6 }); }
      if (kind === "fusion") { add(0, "avEp", { notes: chordNear(c0, 55).concat([E.near((c0.root + 2) % 12, 66, 62, 72)]), d: 6, v: 0.8 }); add(0, "lead", { m: E.near((c0.root + 2) % 12, 66, 62, 72), d: bpb * 1.6, inst: "sax", v: 0.9 }); add(0, "kick", { v: 0.7 }); add(0, "crash2", { v: 0.5 }); }
      if (kind === "town") { add(0, "avFlute", { m: E.near((c0.root + 4) % 12, 83, 76, 88), d: bpb * 1.6, v: 1 }); tonesUp(c0, 67, 5).forEach((p, j) => add(j * 0.25, "ipMallet", { m: p, v: 0.8 })); add(0, "avGlock", { m: E.near((c0.root + 7) % 12, 86, 84, 95), v: 0.8 }); add(0, "kick", { v: 0.5 }); }
      if (kind === "hero") { add(0, "avBrass", { notes: chordNear(c0, 57).concat([chordNear(c0, 57)[0] + 12]), d: bpb * 1.6, v: 1.2 }); add(0, "avTimp", { m: E.near(c0.root, 43, 38, 50), roll: 3, v: 1 }); add(0, "avSnare", { roll: 2, v: 0.6 }); }
      return;
    }

    // =========================== the waltz: piano, harp, strings, flute and accordion ===========================
    if (kind === "waltz") {
      // Lion: the one of each bar, the fifth on three every other bar, a little walk at the end of each four
      if (style === "box") fig([[0, 3, R, i % 2 === 0]]);
      else if (style === "coda") fig(i < 3 ? [[0, 1, R], [1, 1, third(c0, R)], [2, 1, fifth(R)]] : [[0, 3, R, true]]);
      else if (i % 4 === 3) fig([[0, 1, R], [1, 1, third(c0, R)], [2, 1, appr(R)]]);
      else if (i % 2 === 1 || style === "full" || split) fig([[0, 2, R], [2, 1, split ? R2 : fifth(R)]]);
      else fig([[0, 3, R, i % 8 === 0 && style !== "intro"]]);
      // the piano's "pah pah" on two and three (the music box bars have only the harp)
      const ch = chordNear(c0, 57), chB = chordNear(chAt(2), 57);
      if (style !== "box") [[1, ch], [2, chB]].forEach(([a, n]) => n.forEach((p) => add(a, "piano", { m: p, d: 0.7, v: style === "intro" ? 0.55 : 0.5 })));
      // the harp: up the chord in eighths (always in the quiet parts, as the groove rises elsewhere)
      const harp = style === "intro" || style === "box" || style === "coda";
      tonesUp(c0, 62, 6).forEach((p, j) => add(j * 0.5, "avHarp", Object.assign({ m: p, d: 1.5, v: harp ? 0.7 : 0.55 }, harp ? {} : { g: 1 })));
      // the strings: a soft held chord (from the groove's second step in the first tune, always later)
      if (style !== "intro") add(0, "avStr", Object.assign({ notes: chordNear(c0, 53), d: 2.9, v: style === "box" ? 0.5 : style === "full" ? 0.9 : 0.7, a: 0.4 }, style === "waltz" ? { g: 2 } : {}));
      // a pizzicato bounce under the accordion
      if (style === "waltz2" || has("pizz")) [[1, ch[1]], [2, chB[2] || chB[0]]].forEach(([a, p]) => add(a, "avPizz", { m: p - 12 >= 50 ? p - 12 : p, v: 0.8, g: 1 }));
      // the percussion: a triangle each four bars, timpani on the one in the last part, a roll and a swell into it
      if (i % 4 === 0 && style !== "intro") add(0, "avTing", { v: 0.8, g: 2 });
      if (style === "full") add(0, "avTimp", { m: E.near(c0.root, 43, 38, 50), v: 0.45, g: 1 });
      if (style === "full" && i === 0) add(0, "avCym", { v: 0.8 });
      if (has("swell")) { add(0, "avCym", { swell: 3 }); add(0, "avTimp", { m: E.near(x.next.root, 43, 38, 50), roll: 2.5, v: 0.7 }); }
      if (style === "waltz2" || style === "full") [1, 2].forEach((a) => add(a, "shaker", { v: 0.5, g: 3 }));
      // the tune: the flute (A, D), the accordion (B), the music box (C); in the last part the strings sing it too
      tune.forEach(([a, d, m]) => {
        if (bar.part === "B") add(a, "avAcc", { m, d: d * 0.92, v: 1 });
        else if (bar.part === "C") { add(a, "avGlock", { m: m + 12, v: 0.9 }); add(a, "avHarp", { m, d, v: 0.6 }); }
        else add(a, "avFlute", { m, d: d * 0.94, v: 1 });
        if (style === "full") add(a, "avStr", { m: m - 12, d: d * 0.96, v: 0.55, a: 0.05, g: 1 });
        if (style === "full" && a === 0) add(a, "avGlock", { m: m + 12, v: 0.5, g: 3 });
      });
      // the accordion's long countermelody in the last part (the chord's third, held)
      if (style === "full") add(0, "avAcc", { m: E.near((c0.root + c0.q.tones[1]) % 12, 64, 59, 69), d: 2.8, v: 0.5, g: 2 });
      return;
    }

    // ================= the dusty town: a laid-back fusion groove, slap bass, electric piano, smoky horns =================
    // (everything here sits a little behind the beat: the off-beat eighths are lightly swung)
    if (kind === "fusion") {
      const sw = (a) => { const w = Math.floor(a + 1e-6), f = a - w; return w + (Math.abs(f - 0.5) < 1e-6 ? 0.56 : Math.abs(f - 0.75) < 1e-6 ? 0.78 : f); };
      const ad = (a, k, o) => add(sw(a), k, o);
      const O = R + 12 <= 55 ? R + 12 : R + 7, b7 = up(R, c0.q.tones[3] === 11 ? 11 : 10), F5 = up(R, 7);
      const fz = (f) => f.forEach(([a, d, m, hold]) => { note(sw(a), d, m, Object.assign({ easy: ez(a) }, hold ? { hold: true } : {})); st.prev = m; });
      if (style === "intro") fz(i < 2 ? [[0, 2, R, true], [2.5, 0.5, R], [3, 1, O]] : [[0, 0.75, R], [1, 0.5, O], [1.5, 0.5, b7], [2.5, 0.5, R], [3, 1, F5]]);
      else if (style === "strut") fz([[0, 0.75, R], [1, 0.5, O], [1.5, 0.5, b7], [2.5, 0.5, split ? R2 : R], [3, 0.5, split ? up(R2, 7) : F5], [3.5, 0.5, appr(split ? R2 : R)]]);
      else if (style === "under") fz([[0, 1.5, R], [1.5, 0.5, O], [2, 0.5, split ? R2 : R], [2.5, 1, split ? up(R2, 7) : F5], [3.5, 0.5, appr(split ? R2 : R)]]);
      else if (style === "brk") fz(i % 2 === 0 ? [[0, 0.5, R], [0.5, 0.5, O], [1.5, 0.5, b7], [2, 0.5, F5], [3, 0.5, O], [3.5, 0.5, appr(R)]] : [[0, 0.5, R], [1, 0.5, O], [1.5, 0.5, F5], [2.5, 0.5, b7], [3, 1, appr(R)]]);
      else if (style === "hits") fz(i === 0 ? [[0, 1, R], [1.5, 0.5, O], [2, 1, R2], [3, 1, appr(R2)]] : [[0, 0.5, R], [1, 0.5, O], [1.5, 0.5, F5], [2, 2, R]]);
      // Pepper: a lazy backbeat (a rim click in the opening), swung hats, sixteenths and ghost notes as the groove rises
      const last = i % 8 === 7 || (style === "intro" && i === 3) || (style === "brk" && i === 3);
      [0, 1.75, 2.5].forEach((a) => (style === "intro" && i < 2 && a === 1.75) || ad(a, "kick", { v: a ? 0.6 : 0.8 }));
      [1, 3].forEach((a) => ad(a, style === "intro" ? "rim" : "snare", { v: style === "intro" ? 0.8 : 0.7 }));
      for (let j = 0; j < 8; j++) ad(j * 0.5, "hat", { v: (j % 2 ? 0.45 : 0.7) * (style === "under" ? 0.8 : 1) });
      for (let j = 0; j < 4; j++) ad(j + 0.75, "hat", { v: 0.32, g: 2 });
      [0.75, 2.75].forEach((a) => ad(a, "snare", { v: 0.16, g: 3 }));
      if (i % 2 === 1 && !last) ad(3.5, "ohat", { v: 0.6 });
      if (i === 0 && style !== "intro") ad(0, "crash2", { v: 0.5 });
      if (last) [2.5, 3, 3.25, 3.5, 3.75].forEach((a, j) => ad(a, "tom", { v: 0.55 + j * 0.05, p: 2 + j }));
      // Leelee: electric piano on the push (lower and darker underground), a muted guitar's scratch, a low string pad
      const lo = style === "under" ? 50 : 55, ep = chordNear(c0, lo), ep2 = chordNear(c2, lo);
      [[0, ep, 1.2], [1.75, ep, 0.5], [2.5, ep2, 0.9]].forEach(([a, n, d]) => ad(a, "avEp", { notes: n, d, v: 0.7 }));
      if (style !== "brk") ad(3.5, "avEp", { notes: ep2, d: 0.4, v: 0.45, g: 1 });
      if (style === "strut" || style === "brk") [0.5, 1.5, 2.5, 3.5].forEach((a) => ad(a, "ipGtr", { notes: chordNear(chAt(a), 62).slice(0, 3), mute: a !== 1.5, v: 0.8, g: 1 }));
      if (style === "under") ad(0, "avStr", { notes: chordNear(c0, 47), d: 3.9, v: 0.55, a: 0.6, lp: 1400 });
      if (style === "strut") ad(0, "avStr", { notes: chordNear(c0, 62), d: 3.9, v: 0.35, a: 0.6, lp: 1800, g: 3 });
      if (style === "brk" && i % 2 === 1) [[2, 74], [2.5, 76], [3, 79], [3.5, 81]].forEach(([a, m]) => ad(a, "avEp", { m: E.pool(chAt(a), 70, 86, [14]).reduce((b, p) => (Math.abs(p - m) < Math.abs(b - m) ? p : b)), d: 0.4, v: 0.55 }));
      // the tune: Luigi's sax (A), Snowball's muted trumpet (B); second time round the other horn harmonises under it
      tune.forEach(([a, d, m]) => {
        const c = chAt(a), inst = bar.part === "B" ? "trumpet" : "sax";
        ad(a, "lead", { m, d: d * 0.92, inst, v: 1 });
        if (has("harm")) ad(a, "lead", { m: E.under(c, m), d: d * 0.92, inst: inst === "sax" ? "trumpet" : "sax", v: 0.55, g: 1 });
      });
      return;
    }

    // =========================== the town: marimba, pizzicato, flute, strings, a light kit ===========================
    if (kind === "town") {
      if (style === "intro") fig([[0, 2, R], [2, 1, fifth(R)], [3, 1, appr(fifth(R))]]);
      else if (style === "lift") fig([[0, 1.5, R], [1.5, 0.5, R], [2, 1, split ? R2 : fifth(R)], [3, 1, appr(split ? R2 : R)]]);
      else fig([[0, 1, R], [1, 1, fifth(R)], [2, 1, split ? R2 : third(c0, R)], [3, 0.5, split ? fifth(R2) : fifth(R)], [3.5, 0.5, appr(split ? R2 : R)]]);
      // Pepper: a soft kick, a rim on two and four, a shaker as the groove rises
      if (style !== "intro" || i >= 2) { [0, 2].forEach((a) => add(a, "kick", { v: 0.5 })); [1, 3].forEach((a) => add(a, "rim", { v: 0.8 })); }
      for (let j = 0; j < 8; j++) add(j * 0.5, "shaker", { v: j % 2 ? 0.7 : 0.45, g: 1 });
      if (i % 8 === 7) [3, 3.25, 3.5, 3.75].forEach((a, j) => add(a, "tap", { v: 0.4 + j * 0.1 }));
      // the marimba: the off-beat "chick" (in the opening, a rolling figure)
      const ch = chordNear(c0, 64), chB = chordNear(c2, 64);
      if (style === "intro") [0, 1, 2, 1, 3, 2, 1, 2].forEach((k, j) => add(j * 0.5, "ipMallet", { m: tonesUp(chAt(j * 0.5), 67, 4)[k], v: 0.8 }));
      else [0.5, 1.5, 2.5, 3.5].forEach((a) => (a < 2 ? ch : chB).slice(1, 3).forEach((p) => add(a, "ipMallet", { m: p, v: 0.55 })));
      // the pizzicato countermelody, strings held, a glockenspiel sparkle (the groove's steps)
      if (style === "town" && bar.part === "A2" || style === "town2") [0, 1, 2, 3].forEach((a) => add(a, "avPizz", { m: tonesUp(chAt(a), 55, 4)[[3, 2, 1, 2][a]], v: 0.7, g: 1 }));
      if (style !== "intro") add(0, "avStr", Object.assign({ notes: chordNear(c0, 55), d: split ? 1.9 : 3.9, v: style === "lift" ? 0.8 : 0.5, a: 0.4 }, style === "lift" ? {} : { g: 2 }));
      if (split && style !== "intro") add(2, "avStr", Object.assign({ notes: chordNear(c2, 55), d: 1.9, v: style === "lift" ? 0.8 : 0.5, a: 0.3 }, style === "lift" ? {} : { g: 2 }));
      // the tune: the flute (A, A2) or the strings (B, the glockenspiel answering its long notes)
      tune.forEach(([a, d, m]) => {
        if (bar.part === "B") {
          add(a, "avStr", { m, d: d * 0.96, v: 0.9, a: 0.08, pan: 0.1 });
          if (d >= 2) tonesUp(chAt(a), m + 1, 3).forEach((p, j) => add(a + 1 + j * 0.5, "avGlock", { m: p, v: 0.7 }));
        } else {
          add(a, "avFlute", { m, d: d * 0.93, v: 1 });
          if (style === "town2") add(a, "avFlute", { m: E.under(chAt(a), m), d: d * 0.93, v: 0.45, pan: 0.25, g: 1 });
          if (style === "town2" && d >= 1) add(a, "avGlock", { m: m + 12, v: 0.45, g: 3 });
        }
      });
      return;
    }

    // =========================== the hero: brass, strings, flute, field snare and timpani ===========================
    if (kind === "hero") {
      const T = E.near(c0.root, 43, 38, 50);   // (the timpani's own note)
      if (style === "intro" || style === "fanfare") fig(i === 3 && style === "fanfare" ? [[0, 1, R], [1, 1, R], [2, 2, R]] : [[0, 3, R, true], [3, 1, i === 3 ? appr(R) : R]]);
      else if (style === "soft") fig([[0, 2, R, i % 2 === 0], [2, 1, fifth(R)], [3, 1, third(c0, R)]]);
      else fig([[0, 1, R], [1, 0.5, R], [1.5, 0.5, fifth(R)], [2, 1, split ? R2 : R], [3, 1, i % 2 ? appr(split ? R2 : R) : fifth(split ? R2 : R)]]);
      // the strings' engine: eighths round the chord (an octave up joins as the groove rises)
      const ost = (lo, o) => [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, j) => add(j * 0.5, "avStr", Object.assign({ m: chordNear(chAt(j * 0.5), lo)[k], d: 0.35, v: 0.75 }, o || {})));
      if (style === "march" || style === "tutti") { ost(55); ost(67, { v: 0.45, g: 2 }); }
      if (style === "soft") add(0, "avStr", { notes: chordNear(c0, 55), d: 3.9, v: 0.7, a: 0.5 });
      if (style === "soft") tonesUp(c0, 62, 8).forEach((p, j) => add(j * 0.5, "avHarp", { m: p, d: 1, v: 0.55, g: 1 }));
      // the brass: big chords in the opening and the fanfare, a held chord under the tutti
      if (style === "intro" || style === "fanfare") { add(0, "avBrass", { notes: chordNear(c0, 57), d: 2.8, v: 1 }); add(3, "avBrass", { notes: chordNear(c0, 57), d: 0.5, v: 0.8, stab: true }); }
      if (style === "tutti") add(0, "avBrass", { notes: chordNear(c0, 53), d: 3.8, v: 0.55, g: 2 });
      // Pepper: a field snare (rolls into each part), timpani on the strong beats, the cymbal at the big moments
      if (style === "intro") { add(0, "avSnare", { roll: i === 3 ? 4 : 1.5, v: 0.55 + i * 0.1 }); add(0, "avTimp", { m: T, v: 0.8 }); if (i === 3) add(2, "avTimp", { m: E.near(x.next.root, 43, 38, 50), roll: 2, v: 0.8 }); if (i === 0) add(0, "avCym", { v: 0.8 }); }
      else if (style === "soft") { add(0, "avTimp", { m: T, v: 0.4 }); if (i % 4 === 0) add(0, "avTing", { v: 0.8, g: 2 }); if (i === 7) { add(2, "avSnare", { roll: 2, v: 0.6 }); add(0, "avCym", { swell: 4 }); } }
      else {
        add(0, "avTimp", { m: T, v: style === "fanfare" ? 0.9 : 0.7 }); if (style === "tutti" || style === "fanfare") add(2, "avTimp", { m: T, v: 0.6 });
        [1, 3].forEach((a) => add(a, "avSnare", { v: 0.75 }));
        [0.5, 1.5, 2.5, 3.5].forEach((a) => add(a, "avSnare", { v: 0.3, g: 1 }));
        [0, 2].forEach((a) => add(a, "kick", { v: 0.6, g: 1 }));
        if (i === 0) add(0, "avCym", { v: 0.9 });
        if (i % 8 === 7) add(2, "avSnare", { roll: 2, v: 0.7 });
      }
      // the tune: the horns (A, A2, C, D), the flute (B); the flute sparkles over the brass, the strings join the tutti
      tune.forEach(([a, d, m]) => {
        const c = chAt(a);
        if (bar.part === "B") add(a, "avFlute", { m, d: d * 0.93, v: 1 });
        else {
          add(a, "avBrass", { notes: style === "march" && bar.part === "A" ? [m] : [m, E.under(c, m)], d: d * 0.9, v: 1.05, stab: d <= 0.5 });
          if (bar.part === "A2" && m + 12 <= 93) add(a, "avFlute", { m: m + 12, d: d * 0.9, v: 0.35, g: 2 });
          if (style === "tutti") add(a, "avStr", { m: m - 12, d: d * 0.95, v: 0.6, a: 0.05, g: 1 });
        }
      });
      return;
    }
  }
  S.writer("av", avBar);

  const BAND = ["lion", "pepper", "leelee", "luigi", "snowpig"];
  const WALTZ_A = ["Dm", "Dm", "Gm", "Gm", "C7", "C7", "Fmaj7", "A7", "Dm", "Dm", "BbM", "Gm", "Em7b5", "A7", "Dm", "A7"];
  const WALTZ_B = ["FM", "FM", "Am", "Am", "BbM", "C7", "FM", "D7", "Gm", "C7", "Am", "D7", "Gm", "Gm7 C7", "FM", "A7"];
  const WALTZ_A_TUNE = ["r:1 A4:1 D5:1", "F5:1.5 E5:.5 D5:1", "r:1 Bb4:1 D5:1", "G5:1.5 F5:.5 E5:1",
    "E5:1 G5:1 Bb5:1", "A5:1 G5:1 E5:1", "F5:2 C5:1", "C#5:1 E5:1 G5:1",
    "F5:1.5 E5:.5 D5:1", "A5:2 F5:1", "D6:1.5 C6:.5 Bb5:1", "G5:1.5 A5:.5 Bb5:1",
    "Bb5:1 G5:1 E5:1", "F5:1 E5:1 C#5:1", "D5:3", "r:1 E5:1 C#5:1"];
  const TOWN_A = ["Gmaj7", "Em7", "Cmaj7", "D7", "Gmaj7", "Bm7 E7", "Am7", "D7"];
  const TOWN_A2 = ["Gmaj7", "Em7", "Cmaj7", "Cm6", "Bm7", "E7", "Am7 D7", "GM"];
  const TOWN_A_TUNE = ["D5:.5 G5:.5 B5:1 A5:.5 G5:.5 F#5:1", "G5:1.5 E5:.5 B4:2", "E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1"];
  JJ_SONGS.add("adventure", [
    // a little town on the way: a flute tune over marimba and pizzicato, strings for the middle, a walking bass
    { id: "cobblestone-stroll", col: "#ffd45e", name: "Cobblestone Stroll", feel: "pop", bpm: 116, key: "G", blurb: "a walk through a friendly little town",
      band: BAND, lead: "sax", seed: 6203, compose: "av",
      av: { kind: "town", tunes: {
        A: TOWN_A_TUNE.concat(["F#5:1.5 E5:.5 D5:2", "D5:.5 G5:.5 B5:1 D6:1 B5:1", "A5:1.5 F#5:.5 G#5:1 B5:1", "C6:1 B5:.5 A5:.5 E5:1 G5:1", "F#5:1.5 E5:.5 D5:1 r:1"]),
        A2: TOWN_A_TUNE.concat(["Eb5:2 D5:1 C5:1", "D5:1.5 F#5:.5 A5:2", "G#5:1.5 B5:.5 D6:1 B5:1", "C6:1 A5:1 F#5:1 A5:1", "G5:3 r:1"]),
        B: ["E5:2 G5:1 B5:1", "A5:3 F#5:1", "D5:2 F#5:1 A5:1", "G5:3 r:1", "C5:1 E5:1 A5:1 C6:1", "B5:1.5 A5:.5 F#5:2", "G5:2 G#5:2", "A5:2 F#5:1 D5:1"],
      } },
      sections: [
        [["Gmaj7", "Em7", "Cmaj7", "D7"], "intro"],
        [TOWN_A, "town", "A"],
        [TOWN_A2, "town", "A2"],
        [["Cmaj7", "D7", "Bm7", "Em7", "Am7", "D7", "Gmaj7 E7", "Am7 D7"], "lift", "B", { lead: "trumpet" }],
        [TOWN_A2, "town2", "A2"],
      ], end: "Gmaj7" },
    // a whimsical waltz: a flute over the piano's "pah pah", an accordion for the second tune, a music box, a picardy end
    { id: "windmill-waltz", col: "#8fdc9a", name: "Windmill Waltz", feel: "waltz", bpm: 156, bpb: 3, key: "Dm", blurb: "a whimsical waltz, flute and accordion",
      band: BAND, lead: "sax", seed: 6101, compose: "av",
      av: { kind: "waltz", tunes: {
        A: WALTZ_A_TUNE,
        B: ["C5:1 F5:1 A5:1", "G5:1.5 A5:.5 F5:1", "E5:1 A5:1 C6:1", "B5:1.5 A5:.5 E5:1",
          "D5:1 F5:1 Bb5:1", "A5:1 G5:1 E5:1", "F5:1.5 G5:.5 A5:1", "F#5:1.5 E5:.5 D5:1",
          "Bb5:2 A5:.5 G5:.5", "E5:1 G5:1 Bb5:1", "C6:1.5 B5:.5 A5:1", "F#5:1 A5:1 C6:1",
          "Bb5:1.5 A5:.5 G5:1", "D5:1 F5:1 E5:1", "F5:3", "r:1 E5:1 C#5:1"],
        C: ["F5:1 D5:1 Bb4:1", "E5:1 C5:1 A4:1", "D5:1 Bb4:1 G4:1", "C#5:1 E5:1 A5:1",
          "D5:1.5 F5:.5 Bb5:1", "C6:1.5 A5:.5 E5:1", "Bb5:1 G5:1 E5:1", "A5:1 G5:1 E5:1"],
        D: ["D5:1 E5:1 F5:1", "E5:1.5 D5:.5 C#5:1", "D5:3", "r:3"],
      } },
      sections: [
        [["Dm", "BbM", "Gm", "A7"], "intro"],
        [WALTZ_A, "waltz", "A"],
        [WALTZ_B, "waltz2", "B", { lead: "trumpet" }],
        [["BbM", "Am", "Gm", "A7", "BbM", "Am", "Gm7 C7", "A7"], "box", "C"],
        [WALTZ_A, "full", "A"],
        [["Gm", "A7", "Dm", "Dm"], "coda", "D"],
      ], end: "DM" },
    // the heroic theme: a fanfare, the strings driving, horns with the tune, a flute's quieter middle, a big last climb
    { id: "brave-horizon", col: "#c7a6f0", name: "Brave Horizon", feel: "pop", bpm: 132, key: "D", blurb: "a heroic march for a big adventure",
      band: BAND, lead: "trumpet", lead2: "sax", seed: 6409, compose: "av",
      av: { kind: "hero", tunes: {
        A: ["A4:1.5 D5:.5 F#5:1 A5:1", "G5:.5 F#5:.5 E5:.5 F#5:.5 D5:2", "B4:1.5 D5:.5 G5:1 B5:1", "A5:3 F#5:.5 G5:.5",
          "A5:1 F#5:1 D5:1.5 E5:.5", "D5:1 B4:1 G5:2", "F#5:.5 G5:.5 A5:1 B5:1 G5:1", "A5:2 E5:1 C#5:1"],
        A2: ["D5:1.5 F#5:.5 A5:1 D6:1", "C#6:1.5 A5:.5 F#5:2", "B5:1 D6:1 G5:1 B5:1", "G5:1.5 F#5:.5 E5:2",
          "F5:1.5 Bb5:.5 D6:2", "C6:1.5 G5:.5 E5:1 G5:1", "F#5:1 A5:1 D6:2", "C#6:2 A5:1 E5:1"],
        B: ["F#5:2 B5:1 A5:.5 G5:.5", "F#5:1 E5:.5 D5:.5 B4:2", "A4:1 D5:1 F#5:1 A5:1", "E5:2 C#5:1 E5:1",
          "F#5:1.5 G5:.5 A5:1 B5:1", "D6:2 B5:1 G5:1", "E5:1 G5:1 B5:1.5 A5:.5", "A#5:2 F#5:1 r:1"],
        C: ["D5:1 G5:1 B5:1.5 A5:.5", "C#6:1 B5:.5 A5:.5 E5:2", "A5:1 F#5:1 C#6:1.5 B5:.5", "B5:2 F#5:1 D5:1",
          "E5:1.5 G5:.5 B5:2", "A5:1 B5:1 C#6:2", "D6:2 E6:2", "D6:4"],
        D: ["D5:1 F5:1 Bb5:2", "E5:1 G5:1 C6:2", "F#5:1 A5:1 D6:2", "r:4"],
      } },
      sections: [
        [["DM", "CM", "BbM", "AM"], "intro"],
        [["DM", "DM", "GM", "DM", "Bm", "GM", "Em", "AM"], "march", "A"],
        [["DM", "F#m", "GM", "Em", "BbM", "CM", "DM", "AM"], "march", "A2"],
        [["Bm", "GM", "DM", "AM", "Bm", "GM", "Em", "F#M"], "soft", "B", { lead: "sax" }],
        [["GM", "AM", "F#m", "Bm", "Em", "AM", "BbM CM", "DM"], "tutti", "C"],
        [["BbM", "CM", "DM", "DM"], "fanfare", "D"],
      ], end: "DM" },
    // a dusty town after dark: a laid-back jazz-fusion groove, slap bass, electric piano, a smoky sax and a muted trumpet
    { id: "desert-neon", col: "#ffad5c", name: "Desert Neon", feel: "pop", bpm: 104, key: "Em", blurb: "a smoky town groove, slap bass and keys",
      band: BAND, lead: "sax", lead2: "trumpet", seed: 6307, compose: "av",
      av: { kind: "fusion", tunes: {
        A: ["r:.5 B4:.5 D5:.5 E5:1.5 r:1", "r:.5 G5:.5 F#5:.5 E5:.5 C#5:1 r:1", "r:.5 B4:.5 D5:.5 E5:.5 G5:1 F#5:.5 E5:.5", "D5:1.5 E5:.5 C#5:2",
          "r:.5 E5:.5 G5:.5 B5:1.5 A5:1", "F#5:1 D#5:.5 C5:.5 B4:2", "r:.5 E5:.5 G5:.5 A5:.5 B5:1 G5:1", "E5:3 r:1"],
        B: ["r:1 C5:.5 E5:.5 G5:1.5 E5:.5", "F#5:1 E5:.5 D5:.5 C5:2", "r:.5 B4:.5 D5:.5 F#5:.5 A5:2", "G5:1.5 E5:.5 B4:2",
          "r:.5 A5:.5 C6:.5 A5:.5 E5:1 C5:1", "D#5:1 F#5:.5 A5:.5 C6:1 B5:1", "G5:1.5 F#5:.5 E5:1 D5:1", "B4:3 r:1"],
      } },
      sections: [
        [["Em7", "A7", "Em7", "A7"], "intro"],
        [["Em7", "A7", "Em7", "A7", "Cmaj7", "B7b9", "Em7", "Em7"], "strut", "A"],
        [["Am7", "D7", "Gmaj7", "Cmaj7", "F#m7b5", "B7b9", "Em7", "Em7"], "under", "B", { lead: "trumpet" }],
        [["Em7", "A7", "Em7", "B7b9"], "brk"],
        [["Em7", "A7", "Em7", "A7", "Cmaj7", "B7b9", "Em7", "Em7"], "strut+harm", "A"],
        [["Cmaj7 B7b9", "Em7"], "hits"],
      ], end: "Em7" },
  ]);
})();
