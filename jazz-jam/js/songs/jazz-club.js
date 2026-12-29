/* Jazz Jam: the Jazz Club crate. Each song here joins the set list in this order (the first one is open from the start,
 * each one played opens the next). Song fields and chart rules: docs/ADD-A-SONG.md. */
JJ_SONGS.add("jazz", [
  { id: "walking-home", col: "#ffd45e", name: "Walking Home", feel: "walk", bpm: 90, key: "F", blurb: "a slow walk, just bass and brushes",
    band: ["lion", "pepper"], seed: 11,
    sections: [
      [["F7", "Bb7"], "two"],
      [["F7", "Bb7", "F7", "F7", "Bb7", "Bb7", "F7", "D7", "Gm7", "C7", "F7", "C7"], "two"],
      [["F7", "Bb7", "F7", "F7", "Bb7", "Bb7", "F7", "D7", "Gm7", "C7", "F7", "C7"], "walk"],
    ], end: "F6" },
  { id: "lamplight-stroll", col: "#ff9fb2", name: "Lamplight Stroll", feel: "walk", bpm: 98, key: "Bb", blurb: "Leelee's piano joins in",
    band: ["lion", "pepper", "leelee"], seed: 23,
    sections: [
      [["Cm7", "F7"], "two"],
      [["Cm7", "F7", "Bbmaj7", "Gm7", "Cm7", "F7", "Bb6", "F7"], "two"],
      [["Cm7", "F7", "Bbmaj7", "Gm7", "Cm7", "F7", "Bb6", "F7"], "walk"],
      [["Cm7", "F7", "Bbmaj7", "Gm7", "Cm7", "F7", "Bb6", "F7"], "walk"],
    ], end: "Bb6" },
  { id: "honey-toast", col: "#ffad5c", name: "Honey Toast", feel: "swing", bpm: 118, key: "F", blurb: "a sunny blues, swinging",
    band: ["lion", "pepper", "leelee"], seed: 37,
    sections: [
      [["Gm7 C7", "F6"], "walk"],
      [["F7", "Bb7", "F7", "Cm7 F7", "Bb7", "Bdim7", "F7", "Am7 D7", "Gm7", "C7", "F7 D7", "Gm7 C7"], "walk"],
      [["F7", "Bb7", "F7", "Cm7 F7", "Bb7", "Bdim7", "F7", "Am7 D7", "Gm7", "C7", "F7 D7", "Gm7 C7"], "walk"],
      [["F7", "Bb7", "F7", "Cm7 F7", "Bb7", "Bdim7", "F7", "Am7 D7", "Gm7", "C7", "F7 D7", "Gm7 C7"], "walk"],
    ], end: "F6" },
  { id: "marble-floor-shuffle", col: "#8fc6f0", name: "Marble Floor Shuffle", feel: "swing", bpm: 132, key: "Bb", blurb: "Snowball's trumpet comes in",
    band: ["lion", "pepper", "leelee", "snowpig"], lead: "trumpet", seed: 53,
    motifs: [[[0, 0.5, 2], [0.5, 0.5, 3], [1, 1, 4], [2.5, 0.5, 3], [3, 1, 2]], [[0.5, 0.5, 1], [1, 0.5, 2], [1.5, 1.5, 0], [3.5, 0.5, 1]]],
    sections: [
      [["Cm7 F7", "Cm7 F7"], "walk"],
      [["Bb6 G7", "Cm7 F7", "Bb6 G7", "Cm7 F7", "Fm7 Bb7", "Ebmaj7 Ab7", "Dm7 G7", "Cm7 F7"], "walk"],
      [["Bb6 G7", "Cm7 F7", "Bb6 G7", "Cm7 F7", "Fm7 Bb7", "Ebmaj7 Ab7", "Dm7 G7", "Cm7 F7"], "walk"],
      [["Bb6 G7", "Cm7 F7", "Bb6 G7", "Cm7 F7", "Fm7 Bb7", "Ebmaj7 Ab7", "Dm7 G7", "Cm7 F7"], "walk", "head"],
      [["Bb6 G7", "Cm7 F7", "Bb6 G7", "Cm7 F7", "Fm7 Bb7", "Ebmaj7 Ab7", "Dm7 G7", "Cm7 F7"], "walk", "head"],
    ], end: "Bb6" },
  { id: "brass-rail-blues", col: "#ff7a6b", name: "Brass Rail Blues", feel: "swing", bpm: 144, key: "Cm", blurb: "a minor blues with a trumpet",
    band: ["lion", "pepper", "leelee", "snowpig"], lead: "trumpet", seed: 79,
    motifs: [[[0, 1, 2], [1, 0.5, 3], [1.5, 0.5, 2], [2, 2, 1]], [[0.5, 0.5, 0], [1, 0.5, 1], [1.5, 0.5, 2], [2, 0.5, 1], [2.5, 1.5, 0]]],
    sections: [
      [["Ab7", "G7"], "walk"],
      [["Cm7", "Cm7", "Cm7", "Cm7", "Fm7", "Fm7", "Cm7", "Cm7", "Ab7", "G7", "Cm7", "G7"], "walk", "head"],
      [["Cm7", "Cm7", "Cm7", "Cm7", "Fm7", "Fm7", "Cm7", "Cm7", "Ab7", "G7", "Cm7", "G7"], "walk", "solo"],
      [["Cm7", "Cm7", "Cm7", "Cm7", "Fm7", "Fm7", "Cm7", "Cm7", "Ab7", "G7", "Cm7", "G7"], "walk", "head"],
    ], end: "Cm6" },
  { id: "spotlight-swing", col: "#ffad5c", name: "Spotlight Swing", feel: "swing", bpm: 164, key: "G", blurb: "the whole band, swinging hard",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 101,
    motifs: [[[0, 0.5, 0], [0.5, 0.5, 1], [1, 0.5, 2], [1.5, 0.5, 3], [2, 1.5, 4], [3.5, 0.5, 3]], [[0, 1, 2], [1.5, 0.5, 1], [2, 2, 0]]],
    sections: [
      [["Am7 D7", "Am7 D7", "Bm7 E7", "Am7 D7"], "walk"],
      [["Gmaj7 Em7", "Am7 D7", "Bm7 E7", "Am7 D7", "Gmaj7 G7", "Cmaj7 Cm6", "Bm7 E7", "Am7 D7"], "walk", "head"],
      [["Gmaj7 Em7", "Am7 D7", "Bm7 E7", "Am7 D7", "Gmaj7 G7", "Cmaj7 Cm6", "Bm7 E7", "Am7 D7"], "walk", "head"],
      [["Gmaj7 Em7", "Am7 D7", "Bm7 E7", "Am7 D7", "Gmaj7 G7", "Cmaj7 Cm6", "Bm7 E7", "Am7 D7"], "walk", "solo2"],
      [["Gmaj7 Em7", "Am7 D7", "Bm7 E7", "Am7 D7", "Gmaj7 G7", "Cmaj7 Cm6", "Bm7 E7", "Am7 D7"], "walk", "solo2"],
      [["Gmaj7 Em7", "Am7 D7", "Bm7 E7", "Am7 D7", "Gmaj7 G7", "Cmaj7 Cm6", "Bm7 E7", "Am7 D7"], "walk", "head"],
    ], end: "G6" },
  { id: "last-call", col: "#ff9fb2", name: "Last Call", feel: "swing", bpm: 176, key: "F", blurb: "the big closer, everyone in",
    band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "trumpet", lead2: "sax", seed: 127, finale: true,
    motifs: [[[0, 0.5, 2], [0.5, 0.5, 3], [1, 0.5, 4], [1.5, 0.5, 3], [2, 0.5, 2], [2.5, 1.5, 1]], [[0, 1, 4], [1, 1, 3], [2, 0.5, 2], [2.5, 0.5, 1], [3, 1, 0]]],
    sections: [
      [["Gm7 C7", "Gm7 C7", "Am7 D7", "Gm7 C7"], "walk"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "head"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "head"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "solo2"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "solo2"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "solo"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "head"],
      [["F6 D7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Cm7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7"], "walk", "head"],
    ], end: "F6" },
]);

/* ---------- the club's written-out songs: a cool trumpet ballad, a piano trio and a bebop burner ----------
 * These three are written out bar by bar by this file's own writer (compose: "jz"), from the song's jz field:
 *   jz.sw     the swing (where the "and" falls: 0.5 straight, 0.66 a lazy swing)
 *   jz.tunes  the written tunes by name, one string a bar: "E5:1.5 D5:.5 r:2" (a note or r for a rest, then beats)
 *   jz.lead   who plays a written tune: "flug" (Snowball's soft open horn), "piano" (Leelee), "horns" (sax and
 *             trumpet together); a section's 4th field { lead } names its spotlight
 * A section is [chords, groove, tune or "solo"]: the groove is intro, two, two2 (a two-feel walking its last beat),
 * walk or bop. Solos are made up from the chords with the song's own dice (seed), so every play is the same.
 * The sounds: the jz... kinds in music.js (JZ_VOICES), plus the club's own piano, brushes, ride, sax and trumpet. */
(function () {
  "use strict";
  const S = JJ_SONGS, E = S.ec;
  if (!S.writer || !E) return;   // (an older songs.js still in a cache: these songs wait for the new one)
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const tuneBar = (str) => { let a = 0; const out = []; (str || "").trim().split(/\s+/).filter(Boolean).forEach((tok) => { const [n, d] = tok.split(":"), b = d.includes("/") ? d.split("/")[0] / d.split("/")[1] : +d; if (n !== "r") out.push([a, b, midi(n)]); a += b; }); return out; };
  // the piano's voicings: rootless, close, around middle C; B swaps the top pair under (7-9-3-5 instead of 3-5-7-9)
  const voicing = (c, b, lo = 52) => { let v = c.q.voice.slice(); if (b) v = [v[2] - 12, v[3] - 12, v[0], v[1]]; let ms = v.map((iv) => 48 + c.root + iv); while (Math.min(...ms) < lo) ms = ms.map((m) => m + 12); while (Math.min(...ms) >= lo + 12) ms = ms.map((m) => m - 12); return ms.sort((p, q) => p - q); };
  const scaleOf = (c) => c.q.scale.map((iv) => (c.root + iv) % 12);
  const tonesOf = (c) => c.q.tones.map((iv) => (c.root + iv) % 12);

  // a made-up solo bar: swung eighths along the chord's scale, chord tones on the beats, a chromatic step into the next
  // chord, a triplet now and then; phrases of a few bars with a breath at the end
  function soloBar(x, r, st, lo, hi, busy) {
    const { bar } = x, out = [], i = bar.i, end = i % 4 === 3;
    const chAt = (a) => bar.ch[Math.min(3, Math.floor(a))];
    let m = st.sm == null ? Math.round((lo + hi) / 2) : st.sm, dir = st.dir || 1;
    const from = i % 4 === 0 ? (r() < 0.5 ? 0.5 : 0) : 0, stop = end ? (r() < 0.5 ? 2 : 2.5) : 4;
    for (let a = from; a < stop - 1e-6;) {
      const c = chAt(a), on = Math.abs(a - Math.round(a)) < 1e-6;
      if (m >= hi - 2) dir = -1; else if (m <= lo + 2) dir = 1; else if (r() < 0.16) dir = -dir;
      const pool = on ? tonesOf(c) : scaleOf(c);
      let n = m + dir; while (!pool.includes(((n % 12) + 12) % 12) && Math.abs(n - m) < 5) n += dir;
      if (!on && a % 1 > 0.4 && Math.floor(a) + 1 < 4 && chAt(a + 0.5) !== c && r() < 0.5) { const t = E.near(chAt(a + 0.5).root, n, lo, hi); n = t + (t > m ? -1 : 1); }   // a step into the next chord
      if (busy && on && r() < 0.14 && a + 1 <= stop) {   // a triplet turn
        [0, 1, 2].forEach((k) => out.push([a + k / 3, 1 / 3, n + [0, dir * 2, dir * 1][k]])); m = n + dir; a += 1; continue;
      }
      const d = !on || r() < (busy ? 0.85 : 0.6) ? 0.5 : 1;
      out.push([a, d, n]); m = n; a += d;
    }
    if (end && out.length) out[out.length - 1][1] = Math.max(out[out.length - 1][1], 1);   // the phrase's last note rings
    st.sm = m; st.dir = dir;
    return out;
  }

  function jzBar(x) {
    const { bar, add, note, st, song } = x, J = song.jz, i = bar.i, style = bar.style, kind = J.kind;
    const sw = J.sw, swing = (a) => { const w = Math.floor(a + 1e-6), f = a - w; return w + (Math.abs(f - 0.5) < 1e-6 ? sw : f); };
    const r = st.r || (st.r = E.dice(song.seed)), rs = st.rs || (st.rs = E.dice(song.seed * 7 + 1));
    const chAt = (a) => bar.ch[Math.min(3, Math.floor(a))];
    const c0 = bar.ch[0], c2 = bar.ch[2], split = c2.name !== c0.name;
    const prev = st.prev == null ? 45 : st.prev;
    const R = E.near(c0.root, prev, 40, 52), R2 = split ? E.near(c2.root, R, 40, 52) : R;
    const nR = (m) => E.near(x.next.root, m, 40, 53);
    const tone = (c, iv, from) => E.near((c.root + iv) % 12, from, 40, 55);
    const appr = (m) => { const t = nR(m); return t === m ? E.fit(t + 7) : r() < 0.7 ? E.fit(t + (t > m ? -1 : 1)) : E.near((x.next.root + 7) % 12, m); };
    // Easy: ballad and trio play beats one and three (the trio's walking bars every beat); the burner one and three,
    // and all four in the last bar of each four
    const ez = (a) => Number.isInteger(a) && (a % 2 === 0 || (kind === "trio" && style === "walk" && i % 2 === 1) || (kind === "bop" && i % 4 === 3));
    const bn = (a, d, m, o) => { note(swing(a), d, m, Object.assign({ easy: ez(a) }, o || {})); st.prev = m; };

    // ----- the end: a long last note, the last chord rolled, the horn or the tune's last word -----
    if (style === "end") {
      const m = E.near(c0.root, prev, 40, 52);
      note(0, 8, m, { hold: true, easy: true, last: true });
      const v = voicing(c0, false, 55), big = [m + 12].concat(v, [v[1] + 12, v[3] + 12]);
      big.filter((p) => p >= 52).forEach((p, j) => add(j * (kind === "bop" ? 0.02 : 0.12), "piano", { m: p, d: 7, v: 0.8 }));
      if (kind === "bop") { add(0, "ride", { v: 1.4 }); add(0, "kick", { v: 0.8 }); add(0, "swish", { v: 1, d: 6 }); add(0, "lead", { m: E.near((c0.root + 4) % 12, 74, 70, 80), d: 5, inst: "trumpet", v: 1 }); add(0, "lead", { m: E.near((c0.root + 9) % 12, 67, 62, 72), d: 5, inst: "sax", v: 0.85 }); }
      else { add(0, "swish", { v: 0.8, d: 7 }); add(0, "ride", { v: 0.6 }); }
      if (J.last) tuneBar(J.last).forEach(([a, d, p]) => add(a, kind === "trio" ? "jzPiano" : "jzFlug", { m: p, d, v: 0.95 }));
      return;
    }

    // ----- Lion -----
    if (style === "intro" && kind !== "bop") {   // the opening: long notes under the piano's chords
      bn(0, split ? 2 : 4, R, { hold: true });
      if (split) bn(2, 2, R2);
    } else if (style === "two" || style === "two2") {
      const walk4 = style === "two2" || (kind === "trio" && i % 4 === 3);
      bn(0, 2, R, { hold: i % 4 === 0 && kind === "ballad" });
      const m2 = split ? R2 : tone(c0, r() < 0.6 ? 7 : c0.q.tones[1], R);
      if (kind === "trio" && i % 4 === 1) { bn(2, 0.5, m2); bn(2.5, 0.5, tone(c0, 7, m2)); bn(3, 1, appr(m2)); }   // (Lion answers the tune)
      else if (walk4) { bn(2, 1, m2); bn(3, 1, appr(m2)); } else if (i % 2 === 1 && kind === "ballad") { bn(2, 1.5, m2); bn(3.5, 0.5, appr(m2)); } else bn(2, 2, m2);
    } else {   // walking: one, a chord tone, the half bar's root (or another chord tone), a step into the next bar
      const half = kind === "bop" && i % 4 === 2 && i % 8 !== 2;   // (the burner breathes: a half note every eight bars)
      const m1 = tone(chAt(1), r() < 0.5 ? c0.q.tones[1] : 7, R);
      const m2 = split ? R2 : tone(c0, r() < 0.5 ? 7 : 12, m1);
      bn(0, 1, R); bn(1, 1, m1);
      if (half) bn(2, 2, m2);
      else if (kind === "trio" && i % 2 === 0) { bn(2, 1, m2); bn(3, 0.5, m2); bn(3.5, 0.5, appr(m2)); }   // (a skip into the next bar)
      else { bn(2, 1, m2); bn(3, 1, appr(m2)); }
    }

    // ----- Pepper -----
    if (kind === "bop") {
      [0, 1, 2, 3].forEach((b) => add(b, "ride", { v: b % 2 ? 0.95 : 0.75 }));
      [1, 3].forEach((b) => { add(swing(b + 0.5), "ride", { v: 0.5 }); add(b, "hat", { v: 0.6 }); });
      if (style !== "intro") { const n = rs() < 0.5 ? 1 : 2; for (let j = 0; j < n; j++) add(swing(Math.floor(rs() * 8) / 2), "tap", { v: 0.35 + rs() * 0.25, g: 1 }); }
      if (i % 4 === 3 && rs() < 0.6) add(swing(3.5), "kick", { v: 0.5, g: 2 });
      if (i % 8 === 7 || (style === "intro" && i === 3)) [2, 2.333, 2.667, 3, 3.333, 3.667].forEach((b, j) => add(b, j % 3 === 2 ? "kick" : "tap", { v: 0.5 + j * 0.06 }));
    } else {   // brushes: a long sweep each half bar, the snare's soft tap on two and four
      [0, 2].forEach((b) => add(b, "swish", { v: style === "intro" ? 0.5 : 0.7, d: 2 }));
      if (style !== "intro") [1, 3].forEach((b) => add(b, "tap", { v: 0.45 }));
      if (style !== "intro") add(0, "kick", { v: 0.25, g: 2 });
      if (style === "walk" || style === "two2") [1, 3].forEach((b) => add(swing(b + 0.5), "tap", { v: 0.22, g: 1 }));
      if (kind === "trio" && bar.part === "solo") [0, 1, 2, 3].forEach((b) => add(b, "ride", { v: 0.4, g: 3 }));
    }

    // ----- Leelee's comping -----
    const B = i % 2 === 1;
    const chordAt = (a, d, v, roll, lo) => voicing(chAt(a), B, lo).forEach((p, j) => add(swing(a) + (roll ? j * roll : j * 0.012), "piano", { m: p, d, v }));
    if (kind === "ballad") {
      if (bar.part !== "B") { chordAt(0, split ? 1.8 : 3.6, 0.7, 0.07); if (split) chordAt(2, 1.8, 0.6, 0.05); }
      else { chordAt(0, 1.8, 0.55, 0.05, 48); if (split) chordAt(2, 1.8, 0.5, 0.05, 48); }
      if (bar.part === "A" || bar.part === "A2") if (i % 2 === 1) chordAt(3.5, 0.5, 0.4, 0, 60);
    } else if (kind === "trio") {
      const lo = bar.part ? 48 : 52;   // (under the tune, the chords sit lower)
      if (style === "intro") chordAt(0, 3.8, 0.7, 0.1, 55);
      else { const pat = [[[0, 1.2]], [[-0.5 + 4, 0.6], [1.5, 1]], [[0, 0.8], [2.5, 1]], [[1.5, 1.6]]][i % 4]; pat.forEach(([a, d]) => { if (a < 4) chordAt(a, d, 0.55, 0.02, lo); }); if (split && !pat.some(([a]) => a >= 2)) chordAt(2, 1, 0.5, 0.015, lo); }
    } else {
      const pat = [[[0, 0.4], [1.5, 0.4]], [[0.5, 0.3], [2, 0.6]], [[1.5, 0.4], [3.5, 0.3]], [[0, 0.3], [2.5, 0.5]]][Math.floor(rs() * 4)];
      pat.forEach(([a, d]) => chordAt(a, d, 0.55, 0, 52));
    }

    // ----- the tune, or a solo -----
    const lead = (bar.o && bar.o.lead) || song.lead, part = bar.part;
    let line = null;
    if (part === "solo") line = kind === "bop" ? soloBar(x, r, st, lead === "trumpet" ? 65 : 60, lead === "trumpet" ? 82 : 78, true) : soloBar(x, r, st, 62, 81, false);
    else if (part && J.tunes[part]) line = tuneBar(J.tunes[part][i % J.tunes[part].length]);
    if (!line) return;
    line.forEach(([a, d, m]) => {
      const t = swing(a);
      if (kind === "ballad") {
        if (part === "B") { add(t, "jzPiano", { m, d: d * 0.95, v: 0.85 }); }
        else add(t, "jzFlug", { m, d: d * 0.94, v: 1 });
      } else if (kind === "trio") {
        add(t, "jzPiano", { m, d: d * 0.95, v: part === "solo" ? 0.8 : 0.9 });
        if (part !== "solo") add(t, "jzPiano", { m: m - 12, d: d * 0.95, v: 0.4, g: 2 });   // the tune in octaves, as the groove rises
      } else {
        const inst = part === "solo" ? lead : "sax";
        add(t, "lead", { m, d: d * 0.9, inst, v: 1 });
        if (part !== "solo") add(t, "lead", { m, d: d * 0.9, inst: "trumpet", v: 0.75 });   // the head: both horns in unison
      }
    });
    // the ballad's piano answers in the horn's long notes (a little fill), as the groove rises
    if (kind === "ballad" && part !== "B" && line.length && line[line.length - 1][1] >= 2) {
      const [a0, d0] = line[line.length - 1], v = voicing(chAt(a0), false, 64);
      if (a0 + 1 < 4) [v[3], v[2], v[1]].forEach((p, j) => add(swing(a0 + 0.5 + j * 0.5), "piano", { m: p, d: 0.5, v: 0.45, g: 1 }));
    }
  }
  S.writer("jz", jzBar);

  const BALLAD_A = ["Ebmaj7", "Abmaj7", "Gm7", "C7b9", "Fm7", "Bb7", "Gm7 C7", "Fm7 Bb7"];
  const BALLAD_A2 = ["Ebmaj7", "Abmaj7", "Gm7", "C7b9", "Fm7", "Abm6", "Ebmaj7 C7", "Fm7 Bb7"];
  const TRIO_A = ["Cmaj7", "Bbmaj7", "Am7", "Abmaj7", "Gm7", "C7", "Fmaj7", "Dm7 G7"];
  const TRIO_B = ["Em7", "A7b9", "Dm7", "G7", "Em7", "Ebdim7", "Dm7", "G7"];
  const BOP = ["Bb6", "Bb6", "Am7b5 D7b9", "Gm7", "Gm7 C7", "Fm7 Bb7", "Ebmaj7", "Ebm6", "Dm7 G7", "Cm7 F7", "Dm7 G7", "Cm7 F7", "Fm7 Bb7", "Eb7", "Cm7 F7", "Bb6 F7"];
  JJ_SONGS.add("jazz", [
    // a cool, quiet trumpet ballad: Snowball's soft open horn, low and close, lots of air between the phrases
    { id: "blue-hour-horn", col: "#8fc6f0", name: "Blue Hour Horn", feel: "ballad", bpm: 70, key: "Eb", blurb: "a soft trumpet ballad, low and slow",
      band: ["lion", "pepper", "leelee", "snowpig"], lead: "trumpet", seed: 5101, compose: "jz",
      jz: { kind: "ballad", sw: 0.64, last: "G4:4", tunes: {
        A: ["r:1 Bb4:.5 C5:.5 D5:2", "C5:1.5 Bb4:.5 G4:2", "r:.5 F4:.5 G4:.5 Bb4:.5 D5:1 C5:1", "Db5:1.5 Bb4:.5 G4:1 E4:1",
          "F4:1.5 Ab4:.5 C5:1 Eb5:1", "D5:2 C5:.5 Bb4:.5 Ab4:1", "G4:1.5 F4:.5 E4:1 G4:1", "F4:3 r:1"],
        B: ["r:.5 G5:.5 Eb5:.5 D5:.5 C5:1 Bb4:1", "A4:1.5 C5:.5 Eb5:1 D5:1", "C5:1 Ab4:.5 F4:.5 Eb5:2", "D5:1 C5:1 Bb4:.5 Ab4:.5 F4:1"],
        A2: ["r:1 Bb4:.5 C5:.5 D5:1 Eb5:1", "F5:1.5 Eb5:.5 C5:2", "Bb4:1 A4:.5 Bb4:.5 D5:2", "Db5:1 C5:.5 Bb4:.5 Ab4:1 G4:1",
          "r:.5 C5:.5 Eb5:1 F5:1 Eb5:1", "Eb5:1.5 B4:.5 Ab4:2", "G4:2 E4:1 G4:1", "F4:1 G4:.5 Ab4:.5 Bb4:2"],
      } },
      sections: [
        [["Fm7 Bb7", "Gm7 C7"], "intro"],
        [BALLAD_A, "two", "A"],
        [["Cm7", "F7", "Fm7", "Bb7"], "two", "B", { lead: "piano" }],
        [BALLAD_A2, "two2", "A2"],
      ], end: "Eb6" },
    // a piano trio: drifting major-seventh chords, Leelee's tune over brushes, a bass that talks back
    { id: "skylight-rain", col: "#c7a6f0", name: "Skylight Rain", feel: "swing", bpm: 120, key: "C", blurb: "a piano trio, soft chords and brushes",
      band: ["lion", "pepper", "leelee"], lead: "piano", seed: 5203, compose: "jz",
      jz: { kind: "trio", sw: 0.62, last: "r:.5 G5:.5 B5:.5 D6:.5 E6:2", tunes: {
        A: ["E5:1.5 D5:.5 B4:2", "r:.5 F5:.5 D5:1 A4:2", "G5:1.5 E5:.5 C5:1 B4:1", "C5:1 Eb5:1 G5:2",
          "F5:1.5 D5:.5 Bb4:1 A4:1", "G4:1 Bb4:.5 D5:.5 E5:2", "A5:1.5 G5:.5 E5:1 C5:1", "F5:1 E5:1 D5:1 B4:1"],
        B: ["r:1 G5:.5 A5:.5 B5:1 G5:1", "Bb5:1.5 G5:.5 E5:1 C#5:1", "F5:2 E5:.5 D5:.5 C5:1", "B4:2 D5:1 F5:1",
          "E5:1 G5:1 B5:1.5 A5:.5", "A5:1.5 F#5:.5 Eb5:1 C5:1", "D5:1.5 E5:.5 F5:1 A5:1", "G5:2 F5:1 D5:1"],
      } },
      sections: [
        [["Cmaj7", "Bbmaj7", "Abmaj7", "Dm7 G7"], "intro"],
        [TRIO_A, "two", "A"],
        [TRIO_B, "walk", "B"],
        [TRIO_A, "walk", "solo"],
        [TRIO_A, "two", "A"],
      ], end: "Cmaj7" },
    // the fastest song in the club: a bebop head in unison, then the sax and the trumpet take a chorus each
    { id: "kettle-whistle", col: "#ff7a6b", name: "Kettle Whistle", feel: "swing", bpm: 200, key: "Bb", blurb: "a bebop burner, as fast as it goes",
      band: ["lion", "pepper", "leelee", "luigi", "snowpig"], lead: "sax", lead2: "trumpet", seed: 5309, compose: "jz",
      jz: { kind: "bop", sw: 0.6, tunes: {
        H: ["r:.5 F4:.5 G4:.5 Bb4:.5 D5:.5 F5:.5 E5:.5 Eb5:.5", "D5:.5 Db5:.5 C5:.5 Bb4:.5 G4:1 r:1",
          "r:.5 C5:.5 Eb5:.5 G5:.5 F#5:.5 Eb5:.5 C5:.5 A4:.5", "Bb4:1 r:1.5 D5:.5 F5:.5 A5:.5",
          "G5:.5 F5:.5 D5:.5 Bb4:.5 E5:.5 F5:.5 G5:.5 Bb5:.5", "Ab5:.5 G5:.5 F5:.5 Eb5:.5 D5:.5 F5:.5 Ab5:.5 Gb5:.5",
          "F5:.5 Eb5:.5 D5:.5 Bb4:.5 G4:1 r:1", "r:.5 Gb4:.5 Bb4:.5 C5:.5 Eb5:.5 C5:.5 r:1",
          "r:.5 A4:.5 C5:.5 F5:.5 E5:.5 D5:.5 B4:.5 G4:.5", "Bb4:.5 C5:.5 Eb5:.5 G5:.5 F#5:.5 F5:.5 Eb5:.5 C5:.5",
          "D5:1 r:.5 F5:.5 E5:.5 F5:.5 G5:.5 Ab5:.5", "G5:.5 Eb5:.5 C5:.5 Bb4:.5 A4:.5 C5:.5 Eb5:.5 E5:.5",
          "F5:1 r:1.5 D5:.5 F5:.5 Ab5:.5", "G5:.5 F5:.5 Eb5:.5 Db5:.5 C5:.5 Bb4:.5 G4:.5 Bb4:.5",
          "C5:.5 Eb5:.5 G5:.5 Bb5:.5 A5:.5 F5:.5 Eb5:.5 C5:.5", "D5:.5 Bb4:1 r:2.5"],
      } },
      sections: [
        [["Cm7 F7", "Cm7 F7", "Dm7 G7", "Cm7 F7"], "intro"],
        [BOP, "walk", "H", { lead: "sax" }],
        [BOP, "walk", "solo", { lead: "sax" }],
        [BOP, "walk", "solo", { lead: "trumpet" }],
        [BOP, "walk", "H", { lead: "sax" }],
      ], end: "Bb6" },
  ]);
})();
