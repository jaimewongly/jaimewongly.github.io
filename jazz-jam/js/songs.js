/* Jazz Jam: the song engine, and the set list's registry (the songs themselves are in js/songs/, one file a genre).
 *
 * Each song is a chord chart in sections. From it this file writes every part the band plays: Lion's double bass
 * (a walking line, a two-feel, a bossa or a waltz), Leelee's piano comping, Pepper's brushes or ride, and a lead line
 * for Luigi's sax or Snowball's trumpet (a head built from the song's own two motifs, and later choruses of
 * improvised-sounding lines). Every song is the same on every play: each has its own seeded dice.
 *
 * JJ_SONGS.build(song) returns { beat (s), bpb, total (s), bass: [...], events: [...], sections: [...] }:
 *   bass:   { t, d (beats), m (midi), lane (0 E, 1 A, 2 D, 3 G string), hold, easy } in beats from the start
 *   events: { t (beats), k (kind), ... } everything else the band plays, sorted by t
 * The bass notes ARE the chart: Hard plays all of them, Easy only the ones marked easy (the rest play by themselves).
 * JJ_SONGS.curtain(song) builds the curtain call: every friend takes a one-bar spotlight, then the big last chord. */
(function () {
  "use strict";

  // ---------- chords ----------
  const PC = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
  const QUAL = {   // chord tones (for the bass and the lead) and the piano's rootless voicing
    maj7: { tones: [0, 4, 7, 11], voice: [4, 7, 11, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
    6: { tones: [0, 4, 7, 9], voice: [4, 7, 9, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
    7: { tones: [0, 4, 7, 10], voice: [4, 9, 10, 14], scale: [0, 2, 4, 5, 7, 9, 10] },
    "7b9": { tones: [0, 4, 7, 10], voice: [4, 9, 10, 13], scale: [0, 1, 4, 5, 7, 8, 10] },
    m7: { tones: [0, 3, 7, 10], voice: [3, 7, 10, 14], scale: [0, 2, 3, 5, 7, 9, 10] },
    m6: { tones: [0, 3, 7, 9], voice: [3, 7, 9, 14], scale: [0, 2, 3, 5, 7, 9, 11] },
    m7b5: { tones: [0, 3, 6, 10], voice: [3, 6, 10, 12], scale: [0, 1, 3, 5, 6, 8, 10] },
    dim7: { tones: [0, 3, 6, 9], voice: [3, 6, 9, 12], scale: [0, 2, 3, 5, 6, 8, 9, 11] },
    // plain triads, for the songs outside jazz: "GM" a major triad, "Em" a minor one
    M: { tones: [0, 4, 7, 12], voice: [4, 7, 12, 16], scale: [0, 2, 4, 5, 7, 9, 11] },
    m: { tones: [0, 3, 7, 12], voice: [3, 7, 12, 15], scale: [0, 2, 3, 5, 7, 8, 10] },
  };
  function chord(name) {
    const m = /^([A-G](?:#|b)?)(.*)$/.exec(name);
    const root = PC[m[1]], q = QUAL[m[2] || "maj7"] || QUAL[m[2] === "" ? "maj7" : "7"];
    return { name, root, q };
  }

  // ---------- seeded dice ----------
  function dice(seed) {
    let a = seed >>> 0;
    const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    return r;
  }
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  // ---------- the bass's range: low E (40) to the G string's G (55) ----------
  const LO = 40, HI = 55;
  const fit = (m, lo = LO, hi = HI) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
  const near = (pc, from, lo = LO, hi = HI) => {   // the pitch of class pc nearest to `from`, in range
    let best = null;
    for (let m = lo; m <= hi; m++) if (((m % 12) + 12) % 12 === pc && (best === null || Math.abs(m - from) < Math.abs(best - from))) best = m;
    return best === null ? fit(pc + 48) : best;
  };
  const laneOf = (m) => (m < 45 ? 0 : m < 50 ? 1 : m < 55 ? 2 : 3);

  /* ---------- THE SET LIST: genres, and the songs each genre file adds ----------
   * The songs live in js/songs/<genre file>.js, one file per genre, so several song writers can add songs at once.
   * Each file calls JJ_SONGS.add(genre, [songs]); the song gets song.genre, and the set list (SONGS) stays in genre
   * order, each genre's songs in its file's order. A genre shows in the menu once it has a song.
   * Every song field, and the chart rules for Easy and Hard: docs/ADD-A-SONG.md. In short:
   * feel: walk (swung, brushes), swing (ride), bossa (straight eighths), ballad, waltz (3/4), rockabilly, metal, shred,
   * country, pop. band: who plays. lead: who takes the melody. motifs: [rhythm [start, beats, degree]] x2, the song's
   * own call and answer; degrees count up the chord's notes (0 the lowest near F4, 1 the next...). sections:
   * [chords, style, part] with style the bass's way of playing (two, walk, bossa, waltz, waltz2, ballad, slap, chug,
   * boom, gallop, pop...) and part the lead's job (head, solo, solo2 or nothing).
   * look: the band's clothes for the genre (the band drawing reads it; every genre wears the jazz look for now). */
  const GENRES = [
    { id: "jazz", name: "Jazz Club", file: "jazz-club", c: ["#26305c", "#ffd45e"], look: "jazz" },
    { id: "ballad", name: "Ballads", file: "ballads", c: ["#8fc6f0", "#ff9fb2"], look: "jazz" },
    { id: "latin", name: "Latin", file: "latin", c: ["#7fd3c8", "#ffad5c"], look: "jazz" },
    { id: "rockabilly", name: "Rockabilly", file: "rockabilly", c: ["#ff7a6b", "#fff1dc"], look: "jazz" },
    { id: "country", name: "Country", file: "country", c: ["#c98548", "#8fdc9a"], look: "jazz" },
    { id: "metal", name: "Metal", file: "metal", c: ["#3a2a26", "#e0203a"], look: "jazz" },
    { id: "emo", name: "Emo", file: "emo", c: ["#3a2a26", "#ff9fb2"], look: "jazz" },
    { id: "metalcore", name: "Metalcore", file: "metalcore", c: ["#3a2a26", "#8fc6f0"], look: "jazz" },
    { id: "pop", name: "Pop", file: "pop", c: ["#ffd45e", "#ff8fd6"], look: "jazz" },
    { id: "idol", name: "Idol Pop", file: "idol-pop", c: ["#c7a6f0", "#ff8fd6"], look: "jazz" },
    { id: "poppunk", name: "Pop-Punk", file: "pop-punk", c: ["#8fdc9a", "#ff7a6b"], look: "jazz" },
    { id: "ska", name: "Ska", file: "ska", c: ["#fffaf3", "#3a2a26"], look: "jazz" },
    { id: "funk", name: "Funk & Disco", file: "funk-disco", c: ["#ffad5c", "#c7a6f0"], look: "jazz" },
    { id: "lofi", name: "Lo-Fi", file: "lofi", c: ["#7fd3c8", "#c7a6f0"], look: "jazz" },
    { id: "chiptune", name: "Chiptune", file: "chiptune", c: ["#2e3a8a", "#8fdc9a"], look: "jazz" },
    { id: "adventure", name: "Adventure", file: "adventure", c: ["#3a8f86", "#ffd45e"], look: "jazz" },
  ];
  const SONGS = [];
  const genreAt = (id) => GENRES.findIndex((g) => g.id === id);
  function add(genre, list) {
    const g = GENRES[genreAt(genre)];
    if (!g) { console.warn("Jazz Jam: no genre " + genre + " (add it to GENRES in songs.js)"); return; }
    g.loaded = true;
    (list || []).forEach((s) => {
      if (!s || !s.id || SONGS.some((x) => x.id === s.id)) { console.warn("Jazz Jam: a song with no id, or the same id twice", s && s.id); return; }
      s.genre = genre; SONGS.push(s);
    });
    SONGS.sort((a, b) => genreAt(a.genre) - genreAt(b.genre));   // (a stable sort: each file keeps its own order)
  }
  const inGenre = (id) => SONGS.filter((s) => s.genre === id);
  // A page that loads songs.js without the genre files (the museum's Jazz Lounge) gets them loaded here, once the
  // page's own scripts have run. The game page lists every file itself (index.html), so this does nothing there.
  const me = document.currentScript, base = me && me.src ? me.src.replace(/songs\.js([?#].*)?$/, "songs/") : null, ver = me && me.src ? (/\?v=[^&#]*/.exec(me.src) || [""])[0] : "";
  function loadMissing() {
    if (!base) return;
    GENRES.forEach((g) => { if (g.loaded) return; const el = document.createElement("script"); el.src = base + g.file + ".js" + ver; el.async = false; document.head.appendChild(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadMissing); else setTimeout(loadMissing, 0);

  const SWING = (bpm) => (bpm >= 170 ? 0.6 : bpm >= 140 ? 0.63 : 0.66);
  const straight = (feel) => feel === "bossa" || feel === "metal" || feel === "country" || feel === "shred" || feel === "pop";

  // the chord on each beat of a bar: "Cm7 F7" splits the bar in two (in 3/4: two beats, then one)
  function barChords(s, bpb) {
    const parts = s.split(/\s+/).map(chord);
    if (parts.length === 1) return Array(bpb).fill(parts[0]);
    const half = bpb === 3 ? 2 : bpb / 2;
    return Array.from({ length: bpb }, (_, i) => (i < half ? parts[0] : parts[1]));
  }

  // ---------- the bass ----------
  function bassBar(style, ch, next, prev, r, bpb, barIdx) {
    const out = [], first = ch[0], two = ch.some((c) => c.root !== first.root), half = bpb === 3 ? 2 : bpb / 2;
    const root = near(first.root, prev == null ? 45 : prev, 40, 52);
    const nextRoot = near(next.root, root);
    const tone = (c, iv, from) => near((c.root + iv) % 12, from);
    const approach = (target, from) => { const dir = from <= target ? -1 : 1; const roll = r(); if (roll < 0.62) return fit(target + dir); if (roll < 0.82) return near((target + 7) % 12, from); return fit(target - dir); };
    if (style === "two" || style === "ballad") {
      if (two) { const r2 = near(ch[half].root, root); out.push([0, 2, root], [2, 2, r2]); }
      else if (style === "ballad" && barIdx % 4 === 3) out.push([0, 4, root]);
      else out.push([0, 2, root], [2, 2, r() < 0.7 ? tone(first, first.q.tones[2], root) : approach(nextRoot, root)]);
    } else if (style === "bossa") {
      const c2 = two ? ch[2] : first, r2 = two ? near(c2.root, root) : root;
      const fifth = (c, from) => near((c.root + c.q.tones[2]) % 12, from - 5);
      out.push([0, 1.5, root], [1.5, 0.5, fifth(first, root)]);
      out.push([2, 1.5, two ? r2 : fifth(first, root)], [3.5, 0.5, two ? fifth(c2, r2) : root]);
    } else if (style === "waltz2") {
      out.push([0, 3, root]);
    } else if (style === "waltz") {
      if (barIdx % 4 === 3) out.push([0, 3, root]);
      else if (barIdx % 8 === 5 && r() < 0.6) out.push([0, 2, root], [2, 1, approach(nextRoot, root)]);
      else out.push([0, 1, root], [1, 1, tone(first, first.q.tones[r() < 0.5 ? 1 : 2], root)], [2, 1, approach(nextRoot, root)]);
    } else if (style === "slap") {   // rockabilly: the boogie walk, up one bar (1 3 5 6) and back down the next
      const iv = barIdx % 2 ? [10, 9, 7, 4] : [0, 4, 7, 9];
      if (two) { const r2 = near(ch[half].root, root); out.push([0, 1, root], [1, 1, fit(root + 7)], [2, 1, r2], [3, 1, fit(r2 + 7)]); }
      else iv.forEach((x, b) => out.push([b, 1, fit(root + x)]));
    } else if (style === "chug" || style === "chug2") {   // metal: palm-muted eighths with riff notes across the strings
      const lowR = near(first.root, prev == null ? 40 : prev, 40, 47);
      const pats = style === "chug2"
        ? [[0, 0, 0, 0, 3, 3, 5, 7], [0, 0, 12, 0, 10, 0, 7, 5]].map((p) => p.map((x, j) => [j * 0.5, 0.45, x]))
        : [[[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.45, 7], [1.5, 0.45, 0], [2, 0.45, 0], [2.5, 0.45, 10], [3, 0.9, 7]],
           [[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.45, 0], [1.5, 0.45, 3], [2, 0.9, 5], [3, 0.45, 7], [3.5, 0.45, 5]]];
      pats[barIdx % 2].forEach(([a, d, x]) => out.push([a, d, fit(lowR + x)]));
    } else if (style === "gallop" || style === "blast" || style === "break" || style === "shredsolo") {
      // full metal: palm-muted eighths and big quarter hits on the low root, with the fifth, octave and flat ninth
      const lowR = near(first.root, prev == null ? 40 : prev, 40, 47);
      const P = {
        gallop: [[[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.9, 7], [2, 0.45, 0], [2.5, 0.45, 0], [3, 0.9, 12]],
                 [[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.45, 0], [1.5, 0.45, 1], [2, 0.9, 0], [3, 0.9, 10]]],
        blast: [[[0, 0.9, 0], [1, 0.45, 7], [1.5, 0.45, 0], [2, 0.9, 12], [3, 0.45, 10], [3.5, 0.45, 7]],
                [[0, 0.9, 0], [1, 0.9, 12], [2, 0.45, 0], [2.5, 0.45, 3], [3, 0.9, 5]]],
        break: [[[0, 1.4, 0], [1.5, 0.9, 0], [3, 0.9, 1]], [[0, 1.4, 0], [1.5, 0.9, 0], [2.5, 0.45, 0], [3, 0.9, 7]]],
        shredsolo: [[[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.9, 7], [2, 0.45, 10], [2.5, 0.45, 7], [3, 0.9, 5]],
                    [[0, 0.45, 0], [0.5, 0.45, 0], [1, 0.45, 3], [1.5, 0.45, 5], [2, 0.9, 7], [3, 0.9, 12]]],
      }[style];
      P[barIdx % 2].forEach(([a, d, x]) => out.push([a, d, fit(lowR + x)]));
    } else if (style === "popintro" || style === "popverse") {   // pop verse: a pushed root, and a held note at each phrase end
      if (barIdx % 4 === 3) out.push([0, 2, root], [2, 1, root], [3, 0.5, root], [3.5, 0.5, fit(nextRoot + (nextRoot > root ? -1 : 1))]);
      else if (barIdx % 2) out.push([0, 1.5, root], [1.5, 0.5, root], [2, 1.5, fit(root + 7 > HI ? root - 5 : root + 7)], [3.5, 0.5, root]);
      else out.push([0, 1.5, root], [1.5, 0.5, root], [2, 1, root], [3, 0.5, root], [3.5, 0.5, fit(nextRoot + (nextRoot > root ? -2 : 2))]);
    } else if (style === "poplift") {   // the pre-chorus: driving eighths on the root, then three big hits and a held breath
      if (barIdx % 4 === 3) out.push([0, 1, root], [1, 1, root], [2, 2, root]);
      else for (let j = 0; j < 8; j++) out.push([j * 0.5, 0.45, j === 7 && barIdx % 2 ? fit(root + 7 > HI ? root - 5 : root + 7) : root]);
    } else if (style === "popchorus") {   // the chorus: octave bounces (up on the G string), a little run every fourth bar
      const up = root + 12 <= 60 ? root + 12 : root - 12 >= LO ? root - 12 : fit(root + 7);
      if (barIdx % 4 === 3) { const s1 = fit(root + 2), s2 = fit(root + 4); out.push([0, 1, root], [1, 0.5, up], [1.5, 0.5, root], [2, 0.5, root], [2.5, 0.5, s1], [3, 0.5, s2], [3.5, 0.5, fit(nextRoot + (nextRoot > s2 ? -1 : 1))]); }
      else out.push([0, 1, root], [1, 0.5, up], [1.5, 0.5, root], [2, 1, root], [3, 0.5, up], [3.5, 0.5, root]);
    } else if (style === "boom") {   // country: boom-chick, the root on one and the fifth on three, walking up every other bar
      const r2 = two ? near(ch[half].root, root) : fit(root + 7 > HI ? root - 5 : root + 7);
      out.push([0, 1.5, root], [2, barIdx % 4 !== 3 ? 0.9 : 1.5, r2]);
      if (barIdx % 4 !== 3) out.push([3, 0.45, fit(nextRoot - 3)], [3.5, 0.45, fit(nextRoot - 1)]);
    } else if (style === "twgrass" || style === "twsurf" || style === "twdoo") {
      // the Country and Rockabilly crates' own lines (no dice): bluegrass root-fifth on every beat with walk-ups,
      // surf's driving root-fifth-octave with eighth pickups, doo-wop's slow 1-3-5-6 climb and fall
      const T = first.q.tones, up = (iv) => (root + iv <= HI ? root + iv : root + iv - 12), r2 = two ? near(ch[half].root, root) : null;
      const step = (from) => fit(nextRoot + (nextRoot > from ? -1 : 1)), six = T[1] === 3 ? 10 : 9;
      if (style === "twgrass") {
        const low5 = fit(root + 7 > HI ? root - 5 : root + 7);
        if (two) out.push([0, 1, root], [1, 1, low5], [2, 1, r2], [3, 1, fit(r2 + 7 > HI ? r2 - 5 : r2 + 7)]);
        else if (barIdx % 4 === 3) out.push([0, 3, root], [3, 1, fit(nextRoot - 1)]);
        else if (barIdx % 2) out.push([0, 1, root], [1, 1, low5], [2, 1, root], [3, 0.5, fit(nextRoot - 3)], [3.5, 0.5, fit(nextRoot - 1)]);
        else out.push([0, 1, root], [1, 1, low5], [2, 1, up(T[1])], [3, 1, low5]);
      } else if (style === "twsurf") {
        if (two) out.push([0, 1, root], [1, 1, up(7)], [2, 1, r2], [3, 0.5, fit(r2 + 7)], [3.5, 0.5, step(r2)]);
        else if (barIdx % 4 === 3) out.push([0, 2.5, root], [2.5, 0.5, up(7)], [3, 0.5, up(T[1])], [3.5, 0.5, step(root)]);
        else if (barIdx % 2) out.push([0, 1, root], [1, 0.5, root], [1.5, 0.5, up(T[1])], [2, 1, up(7)], [3, 1, step(up(7))]);
        else out.push([0, 1, root], [1, 1, up(7)], [2, 1, up(12)], [3, 0.5, up(7)], [3.5, 0.5, up(T[1])]);
      } else {
        if (two) out.push([0, 1, root], [1, 1, up(7)], [2, 1, r2], [3, 1, fit(r2 + 7 > HI ? r2 - 5 : r2 + 7)]);
        else if (barIdx % 4 === 3) out.push([0, 2, root], [2, 1, up(7)], [3, 0.5, up(7)], [3.5, 0.5, step(up(7))]);
        else if (barIdx % 2) out.push([0, 1, up(six)], [1, 0.5, up(7)], [1.5, 0.5, up(7)], [2, 1, up(T[1])], [3, 0.5, root], [3.5, 0.5, step(root)]);
        else out.push([0, 1, root], [1, 0.5, up(T[1])], [1.5, 0.5, up(T[1])], [2, 1, up(7)], [3, 1, up(six)]);
      }
    } else {   // walk
      if (two) {
        const r2 = near(ch[half].root, root);
        out.push([0, 1, root], [1, 1, r() < 0.5 ? approach(r2, root) : tone(first, first.q.tones[r() < 0.5 ? 1 : 2], root)]);
        out.push([2, 1, r2], [3, 1, approach(near(next.root, r2), r2)]);
      } else {
        const pat = r.pick(["up", "up", "down", "step", "oct"]);
        const t = first.q.tones;
        let b1, b2;
        if (pat === "up") { b1 = fit(root + t[1], root, root + 12); b2 = fit(root + t[2], root, root + 12); }
        else if (pat === "down") { b1 = fit(root + t[3] - 12, root - 12, root); b2 = fit(root + t[2] - 12, root - 12, root); }
        else if (pat === "step") { b1 = root + first.q.scale[1]; b2 = root + t[1]; }
        else { b1 = root + 12 <= HI ? root + 12 : root + t[2]; b2 = fit(root + t[3], root, root + 12); }
        b1 = fit(b1); b2 = fit(b2);
        out.push([0, 1, root], [1, 1, b1], [2, 1, b2], [3, 1, approach(near(next.root, b2), b2)]);
      }
    }
    return out;
  }

  // ---------- the lead: the head (the song's two motifs, call and answer) and solos ----------
  function leadTones(c, lo, hi) {   // chord tones plus the ninth, every octave between lo and hi
    const pcs = [...c.q.tones, 14].map((iv) => (c.root + iv) % 12), out = [];
    for (let m = lo; m <= hi; m++) if (pcs.includes(m % 12)) out.push(m);
    return out;
  }
  function headBar(song, ch, barInSec, r, bpb) {
    const phrase = barInSec % 4, mot = song.motifs || [[[0, 2, 2], [2, 2, 1]], [[0, 1, 0], [1, 1, 1], [2, 2, 2]]];
    let rh;
    if (phrase === 3) rh = bpb === 3 ? [[0, 2.5, 2]] : [[0, 3, 2]];     // the phrase ends on a long note, then a breath
    else rh = mot[phrase === 1 ? 1 : 0].map(([a, d, g]) => [a, d, g + (phrase === 2 ? 1 : 0)]);
    const out = [];
    rh.forEach(([a, d, g]) => {
      if (a >= bpb) return;
      const c = ch[Math.min(bpb - 1, Math.floor(a))], pool = leadTones(c, 60, 82), base = pool.findIndex((m) => m >= 65);
      const m = pool[Math.max(0, Math.min(pool.length - 1, base + g))];
      out.push([a, Math.min(d, bpb - a), m]);
    });
    return out;
  }
  function soloBar(ch, r, bpb, state) {
    // eighth-note lines that wander up and down the chord, with breaths; a long note now and then
    const out = []; let b = r() < 0.3 ? 0.5 : 0;
    const pool = (c) => { const s = c.q.scale.map((iv) => (c.root + iv) % 12), o = []; for (let m = 62; m <= 81; m++) if (s.includes(m % 12)) o.push(m); return o; };
    if (r() < 0.18) { const c = ch[0], p = leadTones(c, 64, 79); out.push([0, bpb - 0.5, r.pick(p)]); return out; }
    while (b < bpb - 0.01) {
      const c = ch[Math.min(bpb - 1, Math.floor(b))], p = pool(c);
      let i = p.indexOf(state.m); if (i < 0) i = p.findIndex((m) => m >= state.m); if (i < 0) i = p.length - 1;
      if (state.m > 77) state.dir = -1; else if (state.m < 65) state.dir = 1; else if (r() < 0.22) state.dir = -state.dir;
      i = Math.max(0, Math.min(p.length - 1, i + state.dir * (r() < 0.75 ? 1 : 2)));
      state.m = p[i];
      // land chord tones on the beats
      if (Math.abs(b - Math.round(b)) < 0.01) { const ct = leadTones(c, 60, 82); state.m = ct.reduce((a, m) => (Math.abs(m - state.m) < Math.abs(a - state.m) ? m : a), ct[0]); }
      const long = r() < 0.16;
      out.push([b, long ? 1 : 0.5, state.m]);
      b += long ? 1.5 : 0.5;
    }
    return out;
  }

  // ---------- the piano ----------
  function voicing(c) { return c.q.voice.map((iv) => { let m = 48 + ((c.root + iv) % 12); while (m < 55) m += 12; while (m > 69) m -= 12; return m; }).sort((a, b) => a - b); }
  function compBar(feel, ch, r, bpb, slow) {
    let pat;
    if (feel === "bossa") pat = r.pick([[[0, 0.5], [1.5, 0.5], [3, 0.5]], [[0.5, 0.5], [2, 0.5], [3.5, 0.5]], [[0, 0.5], [1.5, 1], [3.5, 0.5]]]);
    else if (feel === "ballad") pat = r() < 0.6 ? [[0, 3.6, "roll"]] : [[0, 1.8, "roll"], [2, 1.8, "roll"]];
    else if (feel === "waltz") pat = r.pick([[[1, 0.6], [2, 0.6]], [[0, 0.8], [1.5, 0.4]], [[1, 0.5], [2.5, 0.4]]]);
    else if (feel === "rockabilly") pat = [[0.5, 0.3], [1.5, 0.3], [2.5, 0.3], [3.5, 0.3]];   // boogie stabs on the off-beats
    else if (feel === "metal") pat = [[0, 3.7]];
    else if (feel === "shred") pat = [];   // (the guitars have it)   // one big chord a bar, held
    else if (feel === "country") pat = [[1, 0.35], [3, 0.35]];
    else if (feel === "twshuffle") pat = [[1, 0.3], [1.5, 0.25], [3, 0.3], [3.5, 0.25]];   // honky-tonk: the shuffle's "chick-a"
    else if (feel === "pop") pat = [];   // (Leelee is on the synths: see popBar)   // the "chick" of boom-chick
    else if (slow) pat = r.pick([[[0, 1.6], [2, 1.6]], [[0, 3.5]], [[1.5, 1], [3.5, 0.4]]]);
    else pat = r.pick([[[0, 0.6], [1.5, 0.4]], [[1.5, 0.4], [3.5, 0.4]], [[0, 0.4], [2, 0.4]], [[0.5, 0.4], [2.5, 0.6]], [[0, 0.6], [1.5, 0.4], [3, 0.4]]]);
    return pat.filter(([a]) => a < bpb).map(([a, d, roll]) => ({ a, d, notes: voicing(ch[Math.min(bpb - 1, Math.floor(a))]), roll: !!roll }));
  }

  // ---------- the drums ----------
  function drumBar(feel, bpb, r, ride, add) {
    if (feel === "rockabilly") {   // kick on one and three, a snare backbeat, a shuffled hi-hat
      for (let b = 0; b < 4; b++) { add(b, b % 2 ? "snare" : "kick", b % 2 ? 0.9 : 0.5); add(b, "hat", 0.7); add(b + 0.5, "hat", 0.45); }
      return;
    }
    if (feel === "metal" || feel === "metal2") {   // a driving kick; double time puts the snare on every beat
      const two = feel === "metal2";
      for (let b = 0; b < 4; b++) {
        add(b, "kick", 0.55); if (two || b % 2 === 0) add(b + 0.5, "kick", 0.4);
        if (two || b % 2) add(b, "snare", b % 2 ? 1 : 0.7);
        add(b, "hat", 0.55); add(b + 0.5, "hat", 0.35);
      }
      return;
    }
    if (feel === "twshuffle") {   // a honky-tonk shuffle: kick on one and three, the snare's tap on two and four, a swung hat
      for (let b = 0; b < 4; b++) { if (b % 2) { add(b, "tap", 0.9); add(b, "snare", 0.32); } else add(b, "kick", 0.5); add(b, "hat", 0.65); add(b + 0.5, "hat", 0.4); }
      return;
    }
    if (feel === "country") {   // a train beat on the brushes: swishes every beat, the snare's tap on two and four
      for (let b = 0; b < 4; b++) { add(b, "swish", 0.6, 1); if (b % 2) add(b, "tap", 0.95); else add(b, "kick", 0.45); add(b + 0.5, "shaker", 0.4); }
      return;
    }
    if (feel === "bossa") {
      [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((b, i) => add(b, "shaker", i % 2 ? 0.55 : 0.8));
      r() < 0.5 ? [0, 1.5, 3].forEach((b) => add(b, "rim", 0.9)) : [1, 2.5].forEach((b) => add(b, "rim", 0.9));
      add(0, "kick", 0.55); add(1.5, "kick", 0.35); add(2, "kick", 0.5); add(3.5, "kick", 0.35);
      return;
    }
    if (feel === "ballad") {
      add(0, "swish", 0.9, 2); add(2, "swish", 0.9, 2); add(1, "tap", 0.45); add(3, "tap", 0.5);
      if (ride) { add(1, "ride", 0.45); add(3, "ride", 0.45); }
      add(0, "kick", 0.3);
      return;
    }
    if (feel === "waltz") {   // brushes in three: one long swirl a bar, light taps on two and three
      add(0, "swish", 0.85, 3); add(0, "kick", 0.4); add(1, "tap", 0.6); add(2, "tap", 0.5);
      if (r() < 0.35) add(2.5, "tap", 0.35);
      if (ride) add(0, "ride", 0.4);
      return;
    }
    for (let b = 0; b < bpb; b++) {
      if (!ride) add(b, "swish", 0.85, 1);
      if (b % 2) add(b, "tap", 0.9);
      if (b % 2 === 0) add(b, "kick", 0.42);
      if (ride) { add(b, "ride", b % 2 ? 0.95 : 0.75); if (b % 2) add(b + 0.5, "ride", 0.5); }
    }
  }

  // ---------- the groove layers ----------
  // Extra parts that join the band as the player's groove rises; g is the groove level each one needs (1 to 4).
  // The scheduler books an event only when the groove is at its level as its moment comes, so a layer joins (or
  // drops out) on the beat. Built without the song's dice, so the songs themselves stay exactly as they were.
  //   groove 2: the hi-hat's foot on the backbeat, a soft ride for the brushes songs, the piano pushing into each chord
  //   groove 3: the room claps along (snaps in a ballad, claps and a clave in a bossa), the horn section's backing
  //             chords (two or three voices), the piano's left hand
  //   groove 4: a brushed swell at each phrase, harmonised horn pushes, a counter-melody answering the tune (or
  //             piano answers and runs in the songs without horns)
  function grooveLayers(song, bar, t0, ch, next, bpb, ride, add, swing, soloist, leadLine) {
    const horns = [song.band.includes("luigi") && "sax", song.band.includes("snowpig") && "trumpet"].filter(Boolean);
    const drums = song.band.includes("pepper"), keys = song.band.includes("leelee") && !(bar.si === 0 && song.id === "lamplight-stroll");
    const back = bpb === 3 ? [1, 2] : [1, 3], ballad = song.feel === "ballad", bossa = song.feel === "bossa", push = t0 + swing(bpb - 0.5);
    // groove 2
    if (drums) {
      back.forEach((b) => add(t0 + b, "hat", { v: 0.8, g: 2 }));
      if (bossa) [0.5, 1.5, 2.5, 3.5].forEach((b) => add(t0 + b, "hat", { v: 0.4, g: 2 }));
      else if (!ride) for (let b = 0; b < bpb; b++) { add(t0 + b, "ride", { v: b % 2 ? 0.55 : 0.42, g: 2 }); if (bpb === 4 && b % 2) add(t0 + swing(b + 0.5), "ride", { v: 0.3, g: 2 }); }
    }
    if (keys && bar.i % 2 === 1 && !ballad) voicing(next).forEach((m, j) => add(push + j * 0.01, "piano", { m, d: 0.45, v: 0.6, g: 2 }));
    // groove 3
    if (ballad) back.forEach((b) => add(t0 + b, "snap", { v: 1, g: 3 }));
    else back.forEach((b) => add(t0 + b, "clap", { v: bossa ? 0.6 : 1, g: 3 }));
    if (bossa) (bar.i % 2 ? [1, 2] : [0, 1.5, 3]).forEach((b) => add(t0 + b, "clave", { v: 0.8, g: 3 }));
    const c0 = ch[0], keyTone = (c, iv) => (c.root + iv) % 12;
    // the voices of a chord's colour: its third, seventh and ninth, close together between lo and hi
    const colour = (c, lo, hi) => { const out = []; [c.q.tones[1], c.q.tones[3], 14].forEach((iv) => { let m = lo + ((keyTone(c, iv) - lo) % 12 + 12) % 12; if (m > hi) m -= 12; out.push(m); }); return out.sort((a, b) => a - b); };
    if (horns.length) {
      // groove 3: the horn section's backing chords, two or three voices, under everyone but the soloist
      const free = horns.filter((h) => h !== soloist), pad = free.length ? free : [horns[0]];
      if (bar.part !== "head") {
        const v3 = colour(c0, 58, 72), voices = pad.length > 1 ? v3 : v3.slice(0, 2);
        voices.forEach((m, j) => add(t0 + j * 0.015, "lead", { m, d: bpb * 0.9, inst: pad.length > 1 ? (j === voices.length - 1 ? "trumpet" : "sax") : pad[0], v: 0.36, g: 3 }));
      } else if (horns.length > 1 && leadLine && !(song.lead2 && bar.si >= song.sections.length - 1)) {
        leadLine.forEach(([a, d, m]) => {
          const c = ch[Math.min(bpb - 1, Math.floor(a))], under = leadTones(c, 55, 80).filter((x) => x < m - 2).pop();
          if (under) add(t0 + swing(a), "lead", { m: under, d: d * 0.94, inst: pad[0], v: 0.55, g: 3 });
        });
      }
    } else if (keys && bar.i % 2 === 0) {
      const v = voicing(c0); add(t0 + 0.02, "piano", { m: v[v.length - 1] + 12, d: bpb * 0.8, v: 0.4, g: 3 });
    }
    // groove 3: Leelee's left hand fills in under her comping, the third and seventh low and warm
    if (keys && !(bar.i % 2 && ballad)) colour(c0, 52, 64).slice(0, 2).forEach((m, j) => add(t0 + j * 0.02, "piano", { m, d: bpb * 0.85, v: 0.3, g: 3 }));
    // groove 4: a brushed cymbal swell at each phrase (no hard crash), a soft kick
    if (drums && bar.i % 4 === 0) { add(t0, "swish", { v: 1, d: 2, g: 4 }); add(t0, "kick", { v: 0.5, g: 4 }); }
    // groove 4: the horns push into every other bar in harmony, three voices
    if (bar.i % 2 === 1 && !ballad) {
      const nv = colour(next, 62, 77);
      if (horns.length) nv.forEach((m, j) => add(push + j * 0.006, "lead", { m, d: 0.5, inst: horns.length > 1 ? (j === 2 ? "trumpet" : "sax") : horns[0], v: bar.part === "head" ? 0.42 : 0.6, g: 4 }));
      else if (keys) voicing(next).forEach((m, j) => add(push + j * 0.008, "piano", { m: m + 12, d: 0.36, v: 0.5, g: 4 }));
      else if (drums) { add(push, "rim", { v: 0.9, g: 4 }); add(push, "kick", { v: 0.5, g: 4 }); }
    }
    // groove 4: a counter-melody that answers the tune at each phrase's end, a third under it on the second horn
    if (bar.i % 4 === 3) {
      const ans = leadTones(c0, 62, 77).slice(-4).reverse().slice(0, 3), at = [bpb - 2, bpb - 1.5, bpb - 1].map((b) => t0 + swing(Math.max(0, b)));
      if (horns.length) {
        const who = horns.find((h) => h !== soloist) || horns[0], two = horns.find((h) => h !== who);
        ans.forEach((m, j) => {
          add(at[j], "lead", { m, d: j === 2 ? 0.9 : 0.45, inst: who, v: 0.62, g: 4 });
          if (two) { const under = leadTones(c0, 55, 77).filter((x) => x < m - 2).pop(); if (under) add(at[j], "lead", { m: under, d: j === 2 ? 0.9 : 0.45, inst: two, v: 0.42, g: 4 }); }
        });
      } else if (keys) ans.forEach((m, j) => add(at[j], "piano", { m: m + 12 <= 84 ? m + 12 : m, d: 0.45, v: 0.42, g: 4 }));
    }
    if (keys && !horns.length && bar.i % 8 === 5) { const v = voicing(c0), step = bpb === 3 ? 1 / 6 : 1 / 3; for (let j = 0; j < 6; j++) add(t0 + bpb - 2 + j * step, "piano", { m: v[j % 4] + 12 * (1 + Math.floor(j / 4)), d: 0.3, v: 0.45, g: 4 }); }
  }

  // ---------- the Country and Rockabilly crates' extras (song.tw), with their own tw... voices in music.js ----------
  // Written without the song's dice, and only for a song that asks:
  //   roll: a banjo rolling sixteenths over the chord (it stops while the banjo takes its own solo)
  //   steel: a pedal steel's long swells (from groove 2) and a sliding answer when the tune holds its last note
  //   riff: the horn section's jump-blues shout under the solos
  //   surf: a surf guitar's drip down the neck into each section, tom rolls at the phrase ends
  //   doo: doo-wop oohs on every chord, the piano's triplets, a soft backbeat
  function twBar(song, bar, bi, bars, t0, ch, next, bpb, add, swing) {
    const tw = song.tw, c = ch[0], i = bar.i, tri = [0, c.q.tones[1], 7];
    const inRange = (lo, hi, ivs, cc = c) => { const out = []; for (let m = lo; m <= hi; m++) if (ivs.some((iv) => (cc.root + iv) % 12 === m % 12)) out.push(m); return out; };
    if (tw.roll && !(bar.part === "solo2" && i % 8 >= 4)) {
      const ROLL = [[0, 1, 3, 0, 1, 3, 0, 3], [0, 2, 4, 2, 0, 4, 2, 4]];
      for (let h = 0; h < bpb / 2; h++) {
        const cc = ch[Math.min(bpb - 1, h * 2)], p = inRange(55, 81, [0, cc.q.tones[1], 7], cc), b = Math.max(0, p.findIndex((m) => m >= 59));
        ROLL[(i + h) % 2].forEach((k, j) => add(t0 + h * 2 + j * 0.25, "lead", { m: p[Math.min(p.length - 1, b + k)], d: 0.5, inst: "twBanjo", v: j % 3 === 0 ? 0.62 : 0.46 }));
      }
    }
    if (tw.steel) {
      if (i % 2 === 0) inRange(62, 76, [c.q.tones[1], 7]).slice(-2).forEach((m, j) => add(t0 + j * 0.03, "lead", { m, d: bpb * 1.9, inst: "twSteel", v: 0.3, g: 2 }));
      if (i % 4 === 3 && bar.part === "head") {
        const p = inRange(64, 81, tri).reverse();
        [[1, 0.5, p[0]], [1.5, 0.5, p[1]], [2, 1.4, p[2]]].forEach(([a, d, m]) => add(t0 + swing(a), "lead", { m, d, inst: "twSteel", v: 0.55 }));
      }
    }
    if (tw.riff && (bar.part === "solo" || bar.part === "solo2")) {
      const p = inRange(60, 74, [c.q.tones[1], c.q.tones[3]]);
      [[0.5, 0.4], [1, 0.9], [2.5, 0.4]].forEach(([a, d]) => p.slice(0, 2).forEach((m, j) => add(t0 + swing(a), "lead", { m, d, inst: j ? "trumpet" : "sax", v: 0.4, g: 1 })));
    }
    if (tw.surf) {
      if (i === 0 && bar.si > 0) { const p = inRange(52, 79, c.q.scale).reverse(); for (let j = 0; j < 10; j++) add(t0 - 1.25 + j * 0.125, "lead", { m: p[j * 2] || p[p.length - 1], d: 0.25, inst: "twSurf", v: 0.5 - j * 0.02 }); }
      if (i % 4 === 3) [2, 2.5, 3, 3.5].forEach((b, j) => add(t0 + swing(b), "tom", { v: 0.7 + j * 0.05, p: 1 + j * 2 }));
    }
    if (tw.doo) {
      inRange(60, 72, tri).slice(0, 3).forEach((m, j) => add(t0 + j * 0.02, "lead", { m, d: bpb * 0.96, inst: "twOoh", v: 0.42 }));
      const v = voicing(c).slice(1);
      for (let j = 0; j < bpb * 3; j++) v.forEach((m, k) => add(t0 + j / 3 + k * 0.01, "piano", { m, d: 0.3, v: j % 3 ? 0.26 : 0.36 }));
      [1, 3].forEach((b) => add(t0 + b, "snare", { v: 0.35 }));
    }
  }

  // ---------- full metal (Thunder Paws): the guitars, the kit, the shred ----------
  // A solo bar of shredding: sixteenth runs up and down the chord's scale, a pedal-tone lick, and every fourth bar a
  // run into a long note that dive-bombs. Returns [beat, beats, midi, extras].
  function shredRun(c, barIdx) {
    const pool = []; for (let m = 62; m <= 88; m++) if (c.q.scale.includes(((m - c.root) % 12 + 12) % 12)) pool.push(m);
    const at = (i) => pool[Math.max(0, Math.min(pool.length - 1, i))], start = pool.findIndex((m) => m >= 69), out = [];
    const k = barIdx % 4;
    if (k === 0) for (let j = 0; j < 16; j++) out.push([j * 0.25, 0.25, at(start + j)]);
    else if (k === 1) for (let j = 0; j < 16; j++) out.push([j * 0.25, 0.25, at(start + 15 - j)]);
    else if (k === 2) for (let j = 0; j < 16; j++) out.push([j * 0.25, 0.25, j % 2 ? at(start + 9 - (j >> 1)) : at(start + 10)]);
    else { for (let j = 0; j < 8; j++) out.push([j * 0.25, 0.25, at(start + 4 + j)]); out.push([2, 2, at(start + 12), { dive: true, pinch: true }]); }
    return out;
  }
  function shredBar(song, bar, bi, bars, t0, ch, bass, add, leadLine) {
    const mine = bass.filter((n) => n.t >= t0 - 0.001 && n.t < t0 + 4 - 0.001), st = bar.style;
    if (st === "end") {   // the huge last hit: everything at once, then the guitar's feedback howls
      const root = mine.length ? mine[0].m : 42;
      add(t0, "rgtr", { m: root, d: 7, v: 1.1 }); add(t0, "kick", { v: 1 }); add(t0, "crash2", { v: 1 }); add(t0, "snare", { v: 1 });
      add(t0, "tom", { v: 0.9, p: 7 }); add(t0 + 0.5, "squeal", { m: 83 + ((ch[0].root + 7) % 12) - 11, d: 6, v: 1 });
      return;
    }
    // the rhythm guitars chug with Lion, note for note (double-tracked left and right), the kick locks with them
    mine.forEach((n) => { add(n.t, "rgtr", { m: n.m, d: n.d, v: n.d > 0.6 ? 1 : 0.85 }); add(n.t, "kick", { v: n.d > 0.6 ? 0.7 : 0.5 }); });
    // the kit: snare on two and four (on three in the half-time breakdown), a bright hat, crashes
    const half = st === "break";
    for (let b = 0; b < 4; b++) {
      if (half ? b === 2 : b % 2) add(t0 + b, "snare", { v: 1 });
      add(t0 + b, "chh", { v: 0.8 }); add(t0 + b + 0.5, "chh", { v: 0.5 });
    }
    if (bar.i % 4 === 0 || half) add(t0, "crash2", { v: 0.85 });
    // double kick: sixteenths under the choruses and the solo (and under the verses from groove 3)
    if (st === "blast" || st === "shredsolo" || st === "gallop") for (let j = 0; j < 16; j++) add(t0 + j * 0.25, "kick", { v: 0.26, g: st === "gallop" ? 3 : 0 });
    // groove 2: a crash on every bar; groove 4: a second lead in harmony over the tune
    if (bar.i % 4) add(t0, "crash2", { v: 0.6, g: 2 });
    if (bar.part === "head" && leadLine) leadLine.forEach(([a, d, m]) => { const c = ch[Math.min(3, Math.floor(a))], up = leadTones(c, m + 3, m + 9)[0]; if (up) add(t0 + a, "lead", { m: up, d: d * 0.94, inst: "shred", v: 0.6, g: 4, side: 1 }); });
    // a tom roll down the kit into each new section and into the last hit
    if (bar.i % 8 === 7 || bi === bars.length - 2) for (let j = 0; j < 8; j++) add(t0 + 2 + j * 0.25, "tom", { v: 0.85 + j * 0.02, p: j });
  }

  // ---------- pop (Glitter Paws): the synths, the claps, the hook ----------
  // The tune is the song's own (song.tune: verse, pre and hook bars as scale degrees of the key; see pop.js).
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const degMidi = (key, d) => 60 + key + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  function popTune(song, bar) {
    const len = song.sections[bar.si][0].length, set = song.tune[bar.part];
    let i = bar.part === "verse" && bar.i === len - 1 ? 7 : bar.i;
    while (!set[i]) i -= 4;   // the hook's bars 5 to 7 repeat 1 to 3
    const key = PC[song.key];
    return set[i].map(([a, d, g]) => [a, d, degMidi(key, g), g]);
  }
  // the pad's three notes (root, third, fifth) between G3 and F#4, and the pluck's arpeggio notes
  const triad = (c) => [0, c.q.tones[1], 7].map((iv) => 55 + (((c.root + iv - 55) % 12) + 12) % 12).sort((a, b) => a - b);
  function popBar(song, bar, bi, bars, t0, ch, next, add, leadLine) {
    const st = bar.style, c = ch[0], tri = triad(c), key = PC[song.key];
    if (st === "end") {   // the last chord: everyone on one, a soft dark crash, the pad held long
      add(t0, "kick", { v: 1 }); add(t0, "clap", { v: 1 }); add(t0, "crash", { v: 1.2 }); add(t0, "snare", { v: 0.8 });
      tri.concat([tri[0] + 12]).forEach((m, j) => add(t0 + j * 0.02, "pad", { m, d: 7, v: 1.1, pan: (j - 1.5) * 0.25 }));
      leadTones(c, 64, 79).forEach((m, j) => add(t0 + j * 0.12, "pluck", { m, d: 1, v: 0.8, pan: 0.3 - j * 0.15 }));
      return;
    }
    const intro = st === "popintro", verse = st === "popverse", lift = st === "poplift", chorus = st === "popchorus";
    const lastLift = lift && bar.i === 3, top = chorus && bar.i === 0;
    // the kit: four on the floor in the chorus and the pre-chorus, a lighter kick in the verse, claps on two and four
    if (intro) { if (bar.i >= 2) [0, 2].forEach((b) => add(t0 + b, "kick", { v: 0.5 })); }
    else if (verse) [0, 1.5, 2].forEach((b) => add(t0 + b, "kick", { v: b === 1.5 ? 0.4 : 0.6 }));
    else for (let b = 0; b < (lastLift ? 3 : 4); b++) add(t0 + b, "kick", { v: chorus ? 0.68 : 0.58 });
    if (!intro || bar.i === 3) [1, 3].forEach((b) => { if (lastLift && b === 3) return; add(t0 + b, "clap", { v: chorus ? 0.85 : 0.7 }); if (!verse && !intro) add(t0 + b, "snare", { v: chorus ? 0.7 : 0.5 }); });
    if (!lastLift) for (let j = 0; j < 8; j++) add(t0 + j * 0.5, "hat", { v: j % 2 ? 0.75 : 0.5 });
    if (chorus) [0.5, 1.5, 2.5, 3.5].forEach((b) => add(t0 + b, "ohat", { v: 0.8 }));
    if (top) add(t0, "crash", { v: 1.1 });
    // the lift: a riser over the whole pre-chorus, the snare doubling up, then a breath on the last beat
    if (lift && bar.i === 0) add(t0, "riser", { d: 15, v: 1 });
    if (lift && bar.i === 2) for (let j = 0; j < 8; j++) add(t0 + j * 0.5, "snare", { v: 0.3 + j * 0.03 });
    if (lastLift) for (let j = 0; j < 12; j++) add(t0 + j * 0.25, "snare", { v: 0.35 + j * 0.04 });
    // Leelee on the synths: the pad under everything, the plucky arpeggio in the intro and the chorus (verse from groove 2)
    const padD = lastLift ? 3 : 4;
    tri.forEach((m, j) => add(t0 + j * 0.01, "pad", { m, d: padD * 0.96, v: chorus ? 1 : verse ? 0.75 : 0.9, pan: (j - 1) * 0.3 }));
    const arp = leadTones(c, 64, 79), order = [0, 1, 2, 3, 2, 1, 2, 3];
    if (intro || chorus || verse) order.forEach((k, j) => { if (lastLift) return; add(t0 + j * 0.5, "pluck", Object.assign({ m: arp[Math.min(arp.length - 1, k)], d: 0.5, v: j % 2 ? 0.7 : 0.9 }, verse ? { g: 2 } : {})); });
    // groove 2: open hats in the verse, a shaker
    if (verse) [0.5, 1.5, 2.5, 3.5].forEach((b) => add(t0 + b, "ohat", { v: 0.6, g: 2 }));
    if (!lastLift) for (let j = 0; j < 16; j++) if (j % 4) add(t0 + j * 0.25, "shaker", { v: 0.35, g: 2 });
    // groove 3: the room claps along (a second, wider clap), Leelee's piano stabs in the chorus, the pad an octave up
    if (!intro) [1, 3].forEach((b) => { if (!(lastLift && b === 3)) add(t0 + b + 0.01, "clap", { v: 0.45, g: 3 }); });
    if (chorus) [1.5, 3.5].forEach((b) => voicing(ch[Math.floor(b)]).forEach((m, j) => add(t0 + b + j * 0.01, "piano", { m, d: 0.35, v: 0.55, g: 3 })));
    if (chorus || lift) add(t0, "pad", { m: tri[2] + 12, d: padD * 0.96, v: 0.7, g: 3 });
    // groove 4: the hook doubled a third under (the second synth, on the other side), a pluck sparkle an octave up
    if (chorus && leadLine) leadLine.forEach(([a, d, m, g]) => add(t0 + a, "lead", { m: degMidi(key, g - 2), d: d * 0.94, inst: "trumpet", v: 0.55, g: 4, side: 1 }));
    if (chorus && bar.i % 2 === 1) [2, 2.5, 3, 3.5].forEach((b, j) => add(t0 + b, "pluck", { m: arp[arp.length - 1 - j] + 12 <= 91 ? arp[arp.length - 1 - j] + 12 : arp[arp.length - 1 - j], d: 0.5, v: 0.5, pan: 0.35, g: 4 }));
    if (top && bar.si > 3) add(t0, "crash", { v: 0.8, g: 4 });
  }

  // ---------- pop and idol pop, written out bar by bar (compose: "idol") ----------
  // The newer Pop songs and the Idol Pop crate don't use popBar: each bar here is set down from its section's
  // arrangement (the style) by its own little figures. A section's optional fourth field holds its options:
  //   up: the tune moves up this many semitones (the key change near the end; the chords are written in the new key)
  //   v: the tune's voice ("synth" Glitter Paws' lead, "chop" a chopped vocal-ish synth, "whistle", "bell", "mallet")
  //   lead: "trumpet" puts Snowball in the spotlight for the section (Luigi has it otherwise)
  // song.tune: the tune by part, bars of [beat, beats, degree], degrees of the song's key counted from its tonic
  // between C4 and B4 (minor keys use the natural minor; x.5 is a half step up); null repeats the bar four back.
  // song.spark: the sparkle voice ("pluck", "bell", "mallet"); song.kit: "disco" (strings, guitar) or "synth".
  // Arrangements: intro, verse, pre, build (an EDM build that stops dead for a beat and a half: the pause before the
  // drop), drop, future (a half-time drop), hook (the chorus), disco, anthem, half, brk (a two-bar bass break),
  // rap (the rhythmic bridge: trap drums, the chopped synth), trap (a trap verse), tropic, ballad.
  // Its own sounds all start with "ip" (music.js IP_VOICES); pad, pluck, the synth lead, clap, hat, ohat, shaker,
  // snap, riser, crash2, tom and piano are Glitter Paws' and the band's own. The chart rules are composed()'s.
  const IP_MIN = [0, 2, 3, 5, 7, 8, 10];
  function ipDeg(song, g, up) {
    const minor = /m$/.test(song.key), key = PC[song.key.replace(/m$/, "")], sc = minor ? IP_MIN : MAJ, w = Math.floor(g);
    return 60 + key + (up || 0) + sc[((w % 7) + 7) % 7] + 12 * Math.floor(w / 7) + (g - w > 0.25 ? 1 : 0);
  }
  function ipTune(song, bar, o) {
    const set = song.tune && song.tune[bar.part];
    if (!set) return [];
    let i = bar.i;
    while (i >= 0 && (i >= set.length || !set[i])) i -= 4;
    return i < 0 ? [] : set[i].map(([a, d, g]) => [a, d, ipDeg(song, g, o.up), g]);
  }
  const IP_SPARK = { bell: "ipBell", mallet: "ipMallet" };
  function ipBar(x) {
    const { bar, ch, next, add, note, st, song } = x, s = bar.style, i = bar.i, o = bar.o || {};
    const len = song.sections[bar.si] ? song.sections[bar.si][0].length : 1, last = i === len - 1;
    const R = near(ch.root, st.prev == null ? 43 : st.prev, 40, 50);
    st.prev = R;
    const up = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; };
    const oct = R + 12 <= 55 ? R + 12 : R + 7 <= 55 ? R + 7 : R - 5;
    const nR = near(next.root, R, 40, 50), appr = nR === R ? up(7) : fit(nR + (nR > R ? -2 : 2));
    // the bass: [beat, beats, semitones over the root ("o" the octave or fifth up, "a" a step into the next chord), 1 a hold]
    const B = (pat) => pat.forEach(([a, d, iv, h]) => note(a, d, iv === "a" ? appr : iv === "o" ? oct : up(iv), h ? { hold: true } : {}));
    const tri = triad(ch), hiTri = tri.map((m) => m + 12), arp = leadTones(ch, 64, 81), spark = IP_SPARK[song.spark] || "pluck";
    const disco = song.kit === "disco", synth = song.kit === "synth";
    const G = (g, obj) => (g ? Object.assign(obj, { g }) : obj);
    // the kit
    const K = (b, v = 0.85) => add(b, "ipKick", { v });
    const SN = (b, v = 0.9, g) => { add(b, "ipSnare", G(g, { v })); add(b + 0.005, "clap", G(g, { v: v * 0.8 })); };
    const hats = (n, v, g, from = 0, to = 4) => { for (let j = 0; j < n; j++) { const b = (j * 4) / n; if (b >= from && b < to) add(b, "hat", G(g, { v: j % 2 ? v * 0.65 : v })); } };
    const offOpen = (v, g) => [0.5, 1.5, 2.5, 3.5].forEach((b) => add(b, "ohat", G(g, { v })));
    const shaker = (v, g) => { for (let j = 0; j < 16; j++) if (j % 4) add(j * 0.25, "shaker", G(g, { v })); };
    const roll = (from, to, step, v0, v1, kind = "ipSnare") => { const n = Math.round((to - from) / step); for (let j = 0; j < n; j++) add(from + j * step, kind, { v: v0 + ((v1 - v0) * j) / Math.max(1, n - 1) }); };
    const toms = (from) => [0, 0.25, 0.5, 0.75].forEach((b, j) => add(from + b, "tom", { v: 0.8, p: 1 + j * 2 }));
    // Leelee's synths
    const pad = (d, v, g) => tri.forEach((m, j) => add(j * 0.01, "pad", G(g, { m, d, v, pan: (j - 1) * 0.3 })));
    const sparkle = (step, v, g, order = [0, 1, 2, 3, 2, 1, 2, 3], to = 4) => { for (let j = 0; j * step < to - 1e-6; j++) add(j * step, spark, G(g, { m: arp[Math.min(arp.length - 1, order[j % order.length])], d: step, v: j % 2 ? v * 0.75 : v, pan: spark === "pluck" ? -0.28 : 0.25 })); };
    const saw = (b, d, v, o2) => add(b, "ipSaw", Object.assign({ notes: hiTri.concat([hiTri[0] + 12]), d, v }, o2 || {}));
    const strings = (b, d, v, o2) => add(b, "ipStr", Object.assign({ notes: hiTri, d, v }, o2 || {}));
    const gtr = (g) => { for (let j = 0; j < 16; j++) add(j * 0.25, "ipGtr", G(g, { notes: [hiTri[1], hiTri[2]], mute: j % 4 !== 2, v: j % 4 === 2 ? 1 : 0.55 })); };

    if (s === "end") {   // everyone on one: the big hit, the pad and the strings held, the sparkle up the chord
      note(0, 8, R, { hold: true, easy: true, last: true });
      K(0, 1.1); SN(0, 1); add(0, "crash2", { v: 1 }); add(0, "ipBoom", { v: 0.8 });
      tri.concat([tri[0] + 12]).forEach((m, j) => add(j * 0.02, "pad", { m, d: 7, v: 1.1, pan: (j - 1.5) * 0.25 }));
      saw(0, 3.5, 0.7); if (disco) strings(0, 5, 1, { swoop: 1 });
      arp.slice(0, 5).forEach((m, j) => add(0.25 + j * 0.25, spark, { m, d: 2, v: 0.8, pan: 0.3 - j * 0.15 }));
      const top = leadTones(ch, 69, 82).find((m) => m % 12 === ch.root) || 72;
      add(0, "lead", { m: top, d: 6, inst: "synth", v: 0.9 });
      return;
    }
    // ----- the bass, Lion's chart -----
    if (s === "intro") B(last ? [[0, 1, 0], [1, 1, 7], [2, 1, "o"], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 2.5, 0, 1], [3, 1, "o"]]);
    else if (s === "verse" || s === "trap") B(i % 4 === 3 ? [[0, 2, 0, 1], [2.5, 0.5, 7], [3, 0.5, "o"], [3.5, 0.5, "a"]]
      : s === "trap" ? [[0, 1.5, 0], [1.5, 0.5, 0], [2.5, 1, 7], [3.5, 0.5, 0]]
      : synth ? [[0, 1, 0], [1, 0.5, 0], [1.5, 0.5, 0], [2, 1, 0], [3, 0.5, 0], [3.5, 0.5, "a"]]
      : i % 2 ? [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1.5, 7], [3.5, 0.5, 0]] : [[0, 1.5, 0], [1.5, 0.5, 0], [2, 1, 0], [3, 0.5, 0], [3.5, 0.5, "a"]]);
    else if (s === "pre") B(last ? [[0, 1, 0], [1, 1, 0], [2, 2, 0, 1]] : [0, 1, 2, 3, 4, 5, 6, 7].map((j) => [j * 0.5, 0.5, j === 7 && i % 2 ? 7 : j === 6 ? "o" : 0]));
    else if (s === "build") B(last ? [[0, 1, 0], [1, 1, 0]] : i >= len - 2 ? [0, 1, 2, 3, 4, 5, 6, 7].map((j) => [j * 0.5, 0.5, j < 4 ? 0 : j < 6 ? 7 : "o"]) : [[0, 1, 0], [1, 1, 0], [2, 1, 7], [3, 1, "o"]]);
    else if (s === "drop") B(i % 2 === 0 ? [[0, 1, 0], [1, 0.5, "o"], [1.5, 0.5, 0], [2, 0.5, 0], [2.5, 0.5, "o"], [3, 0.5, 0], [3.5, 0.5, "a"]]
      : last ? [[0, 1, 0], [1, 1, "o"], [2, 2, 0, x.bars[x.bi + 1].style === "end" ? 0 : 1]] : [[0, 1.5, 0], [1.5, 0.5, "o"], [2.5, 0.5, 0], [3, 1, 7]]);
    else if (s === "future") B(i % 2 === 0 ? [[0, 1, 0], [1, 0.5, "o"], [1.5, 1, 0], [2.5, 0.5, 7], [3, 0.5, "o"], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 0.5, "o"], [2, 1, 0], [3, 0.5, 7], [3.5, 0.5, "a"]]);
    else if (s === "hook") B(i % 4 === 3 ? [[0, 1, 0], [1, 0.5, "o"], [1.5, 0.5, 0], [2, 0.5, 0], [2.5, 0.5, 7], [3, 0.5, "o"], [3.5, 0.5, "a"]]
      : [[0, 1, 0], [1, 0.5, "o"], [1.5, 0.5, 0], [2, 1, 0], [3, 0.5, "o"], [3.5, 0.5, 0]]);
    else if (s === "disco") B(i % 2 === 0 ? [[0, 0.5, 0], [0.5, 0.5, "o"], [1, 0.5, 0], [1.5, 0.5, "o"], [2, 1, 0], [3, 0.5, "o"], [3.5, 0.5, 0]]
      : [[0, 1, 0], [1, 0.5, "o"], [1.5, 0.5, 0], [2.5, 0.5, "o"], [3, 1, "a"]]);
    else if (s === "anthem") B(i % 4 === 3 ? [[0, 0.5, 0], [0.5, 0.5, 0], [1, 0.5, "o"], [1.5, 0.5, 0], [2, 1, 0], [3, 0.5, 7], [3.5, 0.5, "a"]]
      : [[0, 0.5, 0], [0.5, 0.5, 0], [1, 1, "o"], [2, 0.5, 0], [2.5, 0.5, 0], [3, 1, "o"]]);
    else if (s === "half") B(i % 2 === 0 ? [[0, 2, 0, 1], [2.5, 1.5, 7]] : [[0, 1, 0], [1, 1, "o"], [2, 2, 0, 1]]);
    else if (s === "brk") B(i === 0 ? [[0, 0.5, 0], [0.5, 0.5, "o"], [1, 0.5, 7], [1.5, 0.5, "o"], [2, 0.5, 0], [2.5, 0.5, 3], [3, 0.5, 5], [3.5, 0.5, 7]] : [[0, 1, "o"], [1, 1, 7], [2, 1, 5], [3, 1, 0]]);
    else if (s === "rap") B(i % 2 === 0 ? [[0, 1.5, 0], [1.5, 1, 0], [2.5, 0.5, 7], [3, 0.5, 0], [3.5, 0.5, "o"]] : [[0, 2.5, 0, 1], [3, 0.5, "o"], [3.5, 0.5, "a"]]);
    else if (s === "tropic") B(i % 4 === 3 ? [[0, 1.5, 0], [1.5, 1.5, 0], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 1.5, 0], [1.5, 1.5, 7], [3, 1, "o"]]);
    else if (s === "ballad") B(i % 4 === 3 ? [[0, 1, 0], [1, 0.5, 7], [1.5, 0.5, "o"], [2, 1, 7], [3, 1, "a"]] : i % 2 === 0 ? [[0, 1.5, 0], [1.5, 0.5, 7], [2, 1, "o"], [3, 0.5, 7], [3.5, 0.5, "a"]] : [[0, 2, 0, 1], [2.5, 0.5, 7], [3, 1, "a"]]);

    // ----- the drums and the synths -----
    const afterBuild = x.bi > 0 && x.bars[x.bi - 1].style === "build";
    if (afterBuild && s !== "drop" && s !== "future") { add(0, "crash2", { v: 1.05 }); add(0, "ipBoom", { v: 1 }); }
    if (s === "intro") {
      pad(3.9, 0.8); sparkle(0.5, 0.8, 0);
      if (disco) { if (i === 0) strings(0, 3.5, 1, { swoop: 1 }); K(0, 0.7); K(1, 0.6); K(2, 0.7); K(3, 0.6); offOpen(0.7); }
      else if (i >= len - 2 || len <= 2) { K(0, 0.6); K(2, 0.6); hats(8, 0.5); }
      if (last) roll(2, 4, 0.25, 0.3, 0.75);
    } else if (s === "verse") {
      pad(3.9, 0.7);
      if (disco) { [0, 1, 2, 3].forEach((b) => K(b, 0.75)); SN(1, 0.7); SN(3, 0.7); offOpen(0.65); hats(8, 0.45); gtr(2); if (i % 4 === 3) strings(2, 2, 0.8, { a: 0.3 }); }
      else if (synth) { K(0, 0.85); K(2, 0.8); SN(1, 0.75); SN(3, 0.75); hats(8, 0.5); sparkle(0.25, 0.55, 0, [0, 1, 2, 3]); offOpen(0.5, 2); }
      else { K(0, 0.75); K(1.5, 0.45); K(2, 0.7); add(1, "clap", { v: 0.75 }); add(3, "clap", { v: 0.75 }); add(1, "snap", { v: 0.6, g: 2 }); add(3, "snap", { v: 0.6, g: 2 }); hats(8, 0.5); sparkle(0.5, 0.75, 2); offOpen(0.55, 2); }
      if (i % 8 === 7) roll(3, 4, 0.25, 0.35, 0.6);
    } else if (s === "trap") {
      pad(3.9, 0.55); add(0, "ip808", { m: R - 12, d: 1.4, v: 0.9 }); add(1.5, "ip808", { m: R - 12, d: 1, v: 0.7 });
      SN(2, 0.9); hats(8, 0.5); if (i % 2) roll(3, 4, 1 / 6, 0.35, 0.55, "hat"); else hats(16, 0.3, 2);
      if (i % 2 === 0) saw(0, 0.4, 0.6); sparkle(0.5, 0.45, 2, [3, 2, 1, 2]);
    } else if (s === "pre") {
      pad(last ? 2.9 : 3.9, 0.85); add(0, "pad", { m: tri[2] + 12, d: 3.8, v: 0.6, g: 3 });
      if (i === 0) add(0, "riser", { d: len * 4, v: 0.9 });
      if (!last) { [0, 1, 2, 3].forEach((b) => K(b, 0.75)); SN(1, 0.7); SN(3, 0.7); hats(8, 0.55); sparkle(0.5, 0.7, 0); }
      else { K(0, 0.9); K(1, 0.85); K(2, 0.9); SN(1, 0.8); roll(2, 4, 0.25, 0.4, 0.85); saw(2, 1.8, 0.5, { pump: 1 }); }
      if (i === len - 2) roll(0, 4, 0.5, 0.3, 0.5);
    } else if (s === "build") {   // the build: the kick and snare double up bar by bar, the sweep opens, then the pause
      const rem = len - 1 - i, step = rem >= 3 ? 1 : rem === 2 ? 0.5 : rem === 1 ? 0.25 : 0.125, stop = last ? 2 : 4;
      if (i === 0) { add(0, "riser", { d: len * 4 - 2, v: 1.1 }); add(0, "ipSweep", { notes: tri.concat([tri[0] + 12]), d: len * 4 - 2, v: 1 }); }
      for (let b = 0; b < stop; b += step >= 0.5 ? step : 0.5) K(b, 0.6 + (i / len) * 0.3);
      roll(0, stop, step, 0.3 + (i / len) * 0.4, 0.45 + ((i + 1) / len) * 0.5);
      if (!last) { pad(3.9, 0.6); sparkle(0.25, 0.4 + i * 0.1, 2, [0, 1, 2, 3]); hats(8, 0.4); }
      else { add(0, "crash2", { v: 0.5 }); pad(1.9, 0.7); }
    } else if (s === "drop" || s === "future") {   // the drop: the boom and the crash on its first beat, then everyone
      if (i === 0) { add(0, "crash2", { v: 1.05 }); add(0, "ipBoom", { v: 1 }); } else if (i % 4 === 0) add(0, "crash2", { v: 0.7 });
      if (s === "drop") {
        [0, 1, 2, 3].forEach((b) => K(b, 1)); SN(1, 1); SN(3, 1); offOpen(0.8); hats(16, 0.35, 2);
        [0.5, 1.5, 2.5, 3.5].forEach((b) => saw(b, 0.45, 0.9, { pump: 1 })); pad(3.9, 0.6);
        sparkle(0.25, 0.45, 3, [0, 2, 1, 3, 2, 4, 3, 2]);
        if (i % 4 === 3) toms(3);
      } else {
        K(0, 1.05); K(1.5, 0.8); add(2.75, "ipKick", { v: 0.55, g: 2 }); SN(2, 1.1); hats(8, 0.5); if (i % 2) roll(3, 4, 1 / 6, 0.35, 0.6, "hat"); else hats(16, 0.3, 2);
        [[0, 0.7], [0.75, 0.7], [1.5, 0.9], [2.5, 0.45], [3, 0.9]].forEach(([b, d]) => saw(b, d, 0.95, { pump: 1, lp: 3800 }));
        pad(3.9, 0.8); sparkle(0.25, 0.45, 3, [3, 2, 1, 0]);
      }
    } else if (s === "hook") {
      pad(3.9, 1); add(0, "pad", { m: tri[2] + 12, d: 3.8, v: 0.7, g: 3 });
      [0, 1, 2, 3].forEach((b) => K(b, 0.9)); SN(1, 0.85); SN(3, 0.85); offOpen(0.8); hats(8, 0.55); shaker(0.35, 2);
      if (i % 4 === 0) add(0, "crash2", { v: i === 0 ? 0.95 : 0.6 });
      sparkle(0.5, 0.85, 0); if (i % 2) sparkle(0.25, 0.4, 4, [3, 2, 1, 0], 4);
      [1.5, 3.5].forEach((b) => voicing(ch).forEach((m, j) => add(b + j * 0.01, "piano", { m, d: 0.35, v: 0.55, g: 3 })));
      if (i % 8 === 7 && !last) roll(3, 4, 0.25, 0.5, 0.8); else if (i % 8 === 7) toms(3);
    } else if (s === "disco") {
      pad(3.9, 0.85); [0, 1, 2, 3].forEach((b) => K(b, 0.9)); SN(1, 0.85); SN(3, 0.85); offOpen(0.9); shaker(0.4); hats(8, 0.45, 2);
      if (i % 4 === 0) add(0, "crash2", { v: i === 0 ? 0.9 : 0.6 });
      if (i % 2 === 0) strings(0, 1.4, 1, { swoop: 1 }); [1.5, 2.5, 3.5].forEach((b) => strings(b, 0.4, 0.8));
      gtr(2); [1.5, 3.5].forEach((b) => voicing(ch).forEach((m, j) => add(b + j * 0.01, "piano", { m, d: 0.35, v: 0.55, g: 3 })));
      if (bar.part) sparkle(0.5, 0.5, 4, [3, 2, 1, 0]);
      if (i % 8 === 7) toms(3);
    } else if (s === "anthem") {
      pad(3.9, 1); saw(0, 3.8, 0.55, { lp: 4200 }); sparkle(0.25, 0.5, 2, [0, 1, 2, 3, 1, 2, 3, 4]);
      [0, 1, 2, 3].forEach((b) => K(b, 0.95)); SN(1, 1.05); SN(3, 1.05); hats(8, 0.6); offOpen(0.5, 3);
      if (i % 4 === 0) add(0, "crash2", { v: i === 0 ? 1 : 0.65 });
      if (i % 8 === 7) toms(3);
    } else if (s === "half") {
      pad(3.9, 0.9); saw(0, 3.6, 0.5, { lp: 3000 }); K(0, 1); K(2.5, 0.7); SN(2, 1.15); hats(4, 0.5);
      add(3, "tom", { v: 0.7, p: 2 }); add(3.5, "tom", { v: 0.75, p: 5 }); if (i === 0) add(0, "crash2", { v: 0.8 });
      if (last) { roll(2, 4, 0.25, 0.4, 0.9); add(0, "riser", { d: 4, v: 0.8 }); }
    } else if (s === "brk") {   // the bass break: Lion alone with the claps, then the strings swell back in
      add(1, "clap", { v: 0.8 }); add(3, "clap", { v: 0.8 }); hats(8, 0.4);
      if (i === 0) add(0, "riser", { d: 8, v: 0.8 }); else { strings(0, 3.8, 0.9, { a: 1.6 }); roll(2, 4, 0.25, 0.35, 0.8); }
    } else if (s === "rap") {   // the rhythmic bridge: trap drums, the 808 under Lion, the chopped synth on top
      pad(3.9, 0.55); add(0, "ip808", { m: R - 12, d: 1.4, v: 0.9 }); add(2.5, "ip808", { m: R - 12, d: 1.2, v: 0.75 });
      SN(2, 1); hats(8, 0.55); if (i % 2) roll(3, 4, 1 / 8, 0.3, 0.6, "hat"); else roll(1, 2, 1 / 6, 0.3, 0.5, "hat");
      if (i === 0) add(0, "crash2", { v: 0.6 }); if (last) roll(3, 4, 0.25, 0.5, 0.9);
    } else if (s === "tropic") {
      pad(3.9, 0.6); [0, 1, 2, 3].forEach((b) => K(b, 0.65)); add(1, "snap", { v: 0.9 }); add(3, "snap", { v: 0.9 }); add(3.005, "clap", { v: 0.45, g: 2 });
      shaker(0.4); offOpen(0.45, 2);
      [0.5, 1.5, 2.5, 3.5].forEach((b) => hiTri.forEach((m, j) => add(b + j * 0.012, "ipMallet", { m, d: 0.5, v: 0.75, pan: -0.2 + j * 0.2 })));
      if (i % 8 === 7) roll(3, 4, 0.25, 0.35, 0.6);
    } else if (s === "ballad") {   // Leelee's piano, the pad, a soft kick and a rim on three (a full kit from groove 2)
      voicing(ch).concat([voicing(ch)[0] + 12]).forEach((m, j) => add(j * 0.08, "piano", { m, d: i % 2 ? 1.9 : 3.8, v: 0.8 }));
      if (i % 2) voicing(ch).forEach((m, j) => add(2 + j * 0.06, "piano", { m, d: 1.9, v: 0.65 }));
      pad(3.9, 0.75); if (bar.si > 0) { K(0, 0.55); add(2, "rim", { v: 0.8 }); hats(4, 0.35, 2); add(2.5, "ipKick", { v: 0.4, g: 2 }); }
      if (bar.si > 1) { add(2, "ipSnare", { v: 0.5, g: 3 }); [0.5, 1.5, 2.5, 3.5].forEach((b) => add(b, "ipBell", { m: arp[arp.length - 1 - (b | 0) % 2], d: 1, v: 0.35, g: 3 })); }
      if (last && i > 0) roll(3, 4, 0.25, 0.3, 0.6);
    }

    // ----- the tune -----
    const tune = bar.part ? ipTune(song, bar, o) : [];
    const v = o.v || "synth";
    const voiceOf = (vv) => (vv === "synth" ? null : vv === "bell" ? "ipBell" : vv === "mallet" ? "ipMallet" : vv === "whistle" ? "ipWhistle" : "ipChop");
    const sing = (a, d, m, vol, ex) => {
      const k = voiceOf(v);
      if (!k) add(a, "lead", Object.assign({ m, d: d * 0.94, inst: "synth", v: vol }, ex));
      else add(a, k, Object.assign({ m, d: k === "ipChop" ? d * 0.82 : d * 0.94, v: vol }, ex));
    };
    tune.forEach(([a, d, m], j) => sing(a, d, m, 1, v === "chop" ? { vw: (i * 3 + j) % 4 } : {}));
    // the harmony a third under (groove 4; in the big parts from groove 3), and the tune an octave up on the sparkle
    const big = s === "hook" || s === "drop" || s === "disco" || s === "anthem" || s === "future";
    tune.forEach(([a, d, , g]) => sing(a, d, ipDeg(song, g - 2, o.up), 0.5, Object.assign({ g: big && o.up ? 3 : 4, side: 1 }, v === "chop" ? { vw: 1 } : {})));
    if (big && o.up) tune.forEach(([a, d, m]) => add(a, spark, { m: m + 12 <= 96 ? m + 12 : m, d: Math.min(d, 1), v: 0.4, pan: 0.3, g: 4 }));
  }

  // ---------- emo and metalcore (songs 17 and 18): written out bar by bar ----------
  // These two don't use the jazz writer above: each bar's guitars, drums, lead and bass are set down here from small
  // hand-written figures, and every event kind starts with "ec" (their own voices in music.js: ecTwinkle, ecStrum,
  // ecSing, ecChug, ecScream, ecSnare, ecKick). The chart rules at the end are the same as build's.
  const ecPool = (c, lo, hi, extra = [14]) => { const p = [...c.q.tones, ...extra].map((iv) => (c.root + iv) % 12), o = []; for (let m = lo; m <= hi; m++) if (p.includes(m % 12)) o.push(m); return o; };
  // a harmony a third under m, in the chord's own scale
  const ecUnder = (c, m) => { const s = c.q.scale.map((iv) => (c.root + iv) % 12); return [m - 3, m - 4].find((x) => s.includes(x % 12)) || m - 3; };
  // the twinkle: sixteenths in threes (3+3+3+3+2+2), a tapped, lopsided figure up and down the chord
  const TWINKLE = [0, 4, 2, 1, 5, 3, 0, 4, 2, 1, 5, 3, 0, 4, 6, 5];
  function ecTwinkle(add, c, from, o = {}) {
    const p = ecPool(c, 60, 93), b = p.findIndex((m) => m >= from), acc = (j) => (j < 12 ? j % 3 === 0 : j % 2 === 0);
    TWINKLE.forEach((x, j) => add(j * 0.25, "ecTwinkle", Object.assign({ m: p[Math.min(p.length - 1, b + x)], d: 0.7, v: (acc(j) ? 1 : 0.66) * (o.v || 1), pan: j % 2 ? 0.34 : -0.24 }, o.g ? { g: o.g } : {})));
  }
  const ecLine = (add, line, voice, v, o = {}) => (line || []).forEach(([a, d, m]) => add(a, "ecSing", Object.assign({ m, d: d * 0.95, voice, v }, o)));

  // Porch Light, Left On (emo, D major, 156): the lead's own melodies, [beat, beats, midi] a bar
  const EMO_VERSE = [
    [[1, 0.5, 71], [1.5, 0.5, 69], [2, 1, 71], [3, 1, 74]],
    [[0, 1.5, 73], [1.5, 0.5, 71], [2, 2, 69]],
    [[0.5, 0.5, 69], [1, 0.5, 73], [1.5, 1, 76], [2.5, 0.5, 73], [3, 1, 73]],
    [[0, 3, 74]],
    [[1, 0.5, 71], [1.5, 0.5, 74], [2, 1, 78], [3, 0.5, 76], [3.5, 0.5, 74]],
    [[0, 1.5, 76], [1.5, 0.5, 73], [2, 2, 69]],
    [[0, 0.5, 73], [0.5, 0.5, 74], [1, 1, 76], [2, 1, 78], [3, 1, 81]],
    [[0, 2, 78], [2, 1, 76], [3, 1, 73]],
  ];
  const EMO_CHORUS = [
    [[0, 0.5, 74], [0.5, 1.5, 83], [2, 1, 81], [3, 1, 79]],
    [[0, 2, 78], [2, 0.5, 76], [2.5, 1.5, 74]],
    [[0, 0.5, 74], [0.5, 1.5, 78], [2, 1, 76], [3, 1, 74]],
    [[0, 3, 76], [3.5, 0.5, 73]],
    [[0, 0.5, 74], [0.5, 1.5, 83], [2, 1, 81], [3, 1, 83]],
    [[0, 2, 86], [2, 1, 83], [3, 1, 81]],
    [[0, 1, 79], [1, 1, 78], [2, 1.5, 79], [3.5, 0.5, 78]],
    [[0, 3.5, 76]],
  ];
  const EMO_HUSH = [null, [[1, 0.5, 71], [1.5, 0.5, 74], [2, 2, 78]], [[0, 3, 76]], [[0, 1, 73], [1, 1, 74], [2, 1.5, 76]]];
  function emoBar(x) {
    const { bar, ch, next, add, st } = x, s = bar.style, i = bar.i, T = ch.q.tones;
    const R = near(ch.root, st.prev == null ? 45 : st.prev, 40, 50), up = (iv) => { let m = R + iv; while (m > 57) m -= 12; return m; };
    const nR = near(next.root, R, 40, 50), appr = nR === R ? up(T[2]) : nR > R ? nR - 1 : nR + 1;
    const quiet = s === "intro" || s === "verse" || s === "hush", note = (a, d, m, o) => x.note(a, d, m, Object.assign(quiet ? { gain: 0.5 } : {}, o || {}));
    st.prev = R;
    if (s === "end") {
      note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecStrum", { notes: [R, R + 7, R + 12, R + 16, R + 19], d: 6, v: 1.1 }); add(0, "crash2", { v: 1 }); add(0, "ecKick", { v: 1 }); add(0, "ecSnare", { v: 0.9 });
      ecPool(ch, 62, 90).slice(0, 10).forEach((m, j) => add(0.5 + j * 0.5, "ecTwinkle", { m, d: 4, v: 0.9, pan: j % 2 ? 0.34 : -0.24 }));
      add(0, "ecSing", { m: 74, d: 6, voice: "crunch", v: 1 }); add(0, "ecSing", { m: 69, d: 6, voice: "crunch", v: 0.6, side: 1 });
      return;
    }
    // ----- the bass: melodic and moving in the quiet parts, driving eighths in the loud ones -----
    if (s === "intro") { if (i >= 2) { note(0, 2, R, { easy: true }); note(2, 1.5, up(T[2]), { easy: true }); note(3.5, 0.5, appr); } }
    else if (s === "verse" && i % 4 === 3) { note(0, 2.5, R, { hold: true }); note(2.5, 0.5, up(T[2])); note(3, 0.5, up(12)); note(3.5, 0.5, appr); }
    else if (s === "verse" && i % 2 === 0) { note(0, 1.5, R); note(1.5, 1, up(T[2])); note(2.5, 0.5, up(12)); note(3, 1, up(T[3] === 12 ? 10 : T[3])); }
    else if (s === "verse") { note(0, 1, R); note(1, 0.5, up(T[1])); note(1.5, 1, up(T[2])); note(2.5, 0.5, up(T[1])); note(3, 0.5, R); note(3.5, 0.5, appr); }
    else if (s === "odd") {   // the trick: two bars of 3+3+3+3+2+2 eighths over a steady backbeat
      (i % 2 === 0 ? [[0, 1.5, R, 1], [1.5, 1.5, up(T[2]), 0], [3, 1.5, up(12), 1]] : [[0.5, 1.5, R, 0], [2, 1, up(T[2]), 1], [3, 1, appr, 1]])
        .forEach(([a, d, m, e]) => note(a, d, m, { easy: !!e }));
    } else if (s === "hush") {
      if (i === 0) { note(0, 2, R, { hold: true, easy: true }); note(2.5, 0.5, up(T[1])); note(3, 1, up(T[2]), { easy: true }); }
      else if (i === 1) { note(0, 1, R); note(1, 1, up(T[1])); note(2, 1, up(T[2])); note(3, 1, up(12)); }
      else if (i === 2) { note(0, 1.5, R); note(1.5, 0.5, up(T[1])); note(2, 1, up(T[2])); note(3, 1, up(T[3])); }
      else { note(0, 1, R); note(1, 1, up(T[2])); note(2, 0.5, up(12)); note(2.5, 0.5, up(T[2])); note(3, 0.5, R); note(3.5, 0.5, appr); }
    } else if (i % 4 === 3) { note(0, 1, R); note(1, 1, up(7)); note(2, 0.5, up(12)); note(2.5, 0.5, up(10)); note(3, 0.5, up(7)); note(3.5, 0.5, appr); }
    else { note(0, 1, R); note(1, 0.5, R); note(1.5, 0.5, R); note(2, 1, up(12)); note(3, 0.5, up(7)); note(3.5, 0.5, appr); }
    // ----- the guitars -----
    if (s === "intro" || s === "verse") ecTwinkle(add, ch, 66, { v: s === "intro" && i < 2 ? 0.85 : 1 });
    if (s === "verse" && bar.si > 1) ecTwinkle(add, ch, 78, { v: 0.35, g: 3 });
    if (s === "hush") { ecTwinkle(add, ch, 69, { v: 0.95 }); ecTwinkle(add, ch, 81, { v: 0.3, g: 2 }); }
    if (s === "chorus" || s === "big") {
      const p = ecPool(ch, 60, 98), b = p.findIndex((m) => m >= 76);
      [0, 2, 1, 3, 2, 4, 3, 5].forEach((k, j) => add(j * 0.5, "ecTwinkle", { m: p[Math.min(p.length - 1, b + k)], d: 0.8, v: j % 2 ? 0.5 : 0.62, pan: j % 2 ? 0.4 : -0.3 }));
    }
    if (s === "odd") for (let j = 0; j < 16; j++) add(j * 0.25, "ecTwinkle", { m: ecPool(ch, 60, 93).filter((m) => m >= 74)[[0, 2, 4][j % 3] + (j >= 12 ? 1 : 0)], d: 0.6, v: j % 3 ? 0.55 : 0.85, pan: j % 2 ? 0.34 : -0.24 });
    const chordNotes = [R, R + 7, R + 12, R + T[1] + 12, R + 19];
    if (s === "chorus" || s === "big") for (let j = 0; j < 8; j++) add(j * 0.5, "ecStrum", { notes: chordNotes, d: 0.5, v: j % 2 ? 0.72 : 1, up: j % 2 === 1 });
    if (s === "odd") (i % 2 === 0 ? [[0, 1.5], [1.5, 1.5], [3, 1]] : [[0.5, 1.5], [2, 1], [3, 1]]).forEach(([a, d]) => add(a, "ecStrum", { notes: chordNotes, d, v: 1.05 }));
    // ----- the lead -----
    if (s === "verse") { ecLine(add, EMO_VERSE[i], "clean", 1); ecLine(add, EMO_VERSE[i].map(([a, d, m]) => [a, d, ecUnder(ch, m)]), "clean", 0.5, { g: 4, side: 1 }); }
    if (s === "hush") ecLine(add, EMO_HUSH[i], "clean", 0.9);
    if (s === "chorus" || s === "big") {
      ecLine(add, EMO_CHORUS[i], "crunch", 1);
      ecLine(add, EMO_CHORUS[i].map(([a, d, m]) => [a, d, ecUnder(ch, m)]), "crunch", 0.62, Object.assign({ side: 1 }, bar.si === 2 ? { g: 3 } : {}));
    }
    // the little shouts: a couple of accents in each chorus, one in the bridge
    if ((s === "chorus" || s === "big") && i === 3) add(3, "ecScream", { scream: "shout", v: 1 });
    if (s === "big" && i === 7) add(3.5, "ecScream", { scream: "long", v: 1 });
    if (s === "odd" && i === 0) add(0, "ecScream", { scream: "yell", v: 0.9 });
    // ----- the drums -----
    if (s === "intro") {
      if (i >= 2) { for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.5 }); add(b + 0.5, "chh", { v: 0.3 }); } add(0, "ecKick", { v: 0.6 }); add(1, "rim", { v: 0.7 }); add(3, "rim", { v: 0.7 }); }
      if (i === 3) [3, 3.25, 3.5, 3.75].forEach((b, j) => add(b, "ecSnare", { v: 0.4 + j * 0.12 }));
    } else if (s === "verse" || s === "hush") {
      const quiet = s === "hush" && i < 2;
      if (!quiet) {
        for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.55 }); add(b + 0.5, "chh", { v: 0.32 }); }
        [0, 1.5, 2.5].forEach((b) => add(b, "ecKick", { v: 0.55 })); add(1, "rim", { v: 0.8 }); add(3, "rim", { v: 0.8 });
        [0.75, 2.25, 3.75].forEach((b) => add(b, "tap", { v: 0.3, g: 2 }));
        if (i % 4 === 1) add(1, "ride", { v: 0.5, g: 2 });
      }
      if (i % 8 === 7 || (s === "hush" && i === 3)) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "ecSnare", { v: 0.35 + j * 0.09 });   // the build into the loud part
    } else {
      for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.8 }); add(b + 0.5, "chh", { v: 0.55 }); }
      if (i % 4 === 0) add(0, "crash2", { v: 0.85 }); else add(0, "crash2", { v: 0.5, g: 2 });
      if (s === "odd") (i % 2 === 0 ? [0, 1.5, 3] : [0.5, 2, 3]).forEach((b) => { add(b, "ecKick", { v: 0.85 }); add(b, "crash2", { v: 0.45 }); });
      else [0, 1.75, 2, 2.5].forEach((b) => add(b, "ecKick", { v: 0.75 }));
      const fill = i % 4 === 3;
      [1, 3].forEach((b) => { if (!(fill && b === 3)) add(b, "ecSnare", { v: 1 }); });
      if (fill) for (let j = 0; j < 8; j++) add(2 + j * 0.25, j < 3 ? "ecSnare" : "tom", { v: 0.75 + j * 0.03, p: (j - 3) * 1.6 | 0 });   // a busy fill down the kit
      else if (i % 2 === 1) { add(3.5, "ecSnare", { v: 0.55 }); add(3.75, "ecSnare", { v: 0.7 }); }
      if (s === "big") add(1, "ride", { v: 0.6, g: 4 });
    }
  }

  // Claws and Halos (metalcore, D minor, drop D, 172). The riffs: g, the guitars' [beat, beats, semitones over low
  // D, open?] (muted chugs unless open); b, Lion's notes locked to them [beat, beats, semitones]; cry, the screams [beat, kind, groove]
  // (the kinds: yell, shout, low, high, short, long; the sound is music.js SCREAM)
  const CORE_RIFF = {
    r1: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.5, 3, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 8, 1], [3.5, 0.25, 6, 1], [3.75, 0.25, 5, 1]],
          b: [[0, 0.75, 0], [0.75, 1.25, 0], [2, 1, 3], [3, 0.5, 8], [3.5, 0.5, 6]] },
    r2: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.25, 0], [1.75, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.25, 0], [3, 0.5, 10, 1], [3.5, 0.5, 7, 1]],
          b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.75, 0], [2.25, 0.75, 0], [3, 0.5, 10], [3.5, 0.5, 7]], cry: [[3, "short"]] },
    r3: { g: [[0, 0.25, 0], [0.25, 0.25, 0], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.5, 12, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 0.5, 1, 1], [3.5, 0.25, 0], [3.75, 0.25, 0]],
          b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 1, 12], [3, 1, 1]], cry: [[3, "low", 3]] },
    r4: { g: [[0, 0.75, 0, 1], [0.75, 0.25, 0], [1, 0.25, 0], [1.5, 0.5, 6, 1], [2, 0.25, 0], [2.25, 0.25, 0], [2.5, 0.5, 5, 1], [3, 0.25, 0], [3.25, 0.25, 0], [3.5, 0.5, 1, 1]],
          b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 1, 6], [2.5, 1, 5], [3.5, 0.5, 1]], cry: [[0, "yell"]] },
  };
  // the breakdown: half time, big open hits with silences between, a scream on the hits
  const BD_A = { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 1, 0, 1], [2.5, 0.25, 0], [2.75, 0.25, 0], [3, 1, 1, 1]], b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 1, 0], [2.5, 0.5, 0], [3, 1, 1]] };
  const BD_B = { g: [[0, 1.5, 0, 1], [1.5, 0.25, 0], [1.75, 0.25, 0], [2, 0.75, 0, 1], [2.75, 0.75, 0, 1], [3.5, 0.5, 6, 1]], b: [[0, 1.5, 0], [1.5, 0.5, 0], [2, 0.75, 12], [2.75, 0.75, 0], [3.5, 0.5, 6]] };
  const CORE_BREAK = [
    Object.assign({ cry: [[0, "yell"]] }, BD_A), BD_B,
    { g: BD_A.g.slice(0, 5).concat([[3, 1, 12, 1]]), b: BD_A.b.slice(0, 4).concat([[3, 1, 12]]), cry: [[0, "low"]] },
    { g: [[0, 0.75, 0, 1], [0.75, 0.75, 0, 1], [1.5, 0.5, 0, 1], [2, 0.5, 6, 1], [2.5, 0.5, 5, 1], [3, 0.25, 0], [3.25, 0.25, 0], [3.5, 0.5, 1, 1]],
      b: [[0, 0.75, 0], [0.75, 0.75, 0], [1.5, 0.5, 0], [2, 0.5, 6], [2.5, 1, 5], [3.5, 0.5, 1]], cry: [[3.5, "short"]] },
    Object.assign({ cry: [[0, "long"]] }, BD_A), BD_B,
    { g: [[0, 1.5, 0, 1], [1.5, 1.5, 0, 1], [3, 1, 12, 1]], b: [[0, 1.5, 0], [1.5, 1.5, 0], [3, 1, 12]], cry: [[0, "shout"]] },
    { g: [[0, 2.5, 0, 1], [3.5, 0.5, 0, 1]], b: [[0, 2.5, 0, 1], [3.5, 0.5, 12]], cry: [[3, "high"]], fill: true },
  ];
  const CORE_INTRO = [
    [[0, 1, 74], [1, 1, 77], [2, 1.5, 81], [3.5, 0.5, 79]],
    [[0, 2, 77], [2, 1, 76], [3, 1, 74]],
    [[0, 1, 74], [1, 1, 77], [2, 1, 82], [3, 1, 81]],
    [[0, 2, 79], [2, 2, 77]],
  ];
  const CORE_PRE = [[[0, 4, 74]], [[0, 4, 76]], [[0, 4, 77]], [[0, 2, 76], [2, 2, 81]]];
  const CORE_CHORUS = [
    [[0, 0.5, 74], [0.5, 0.5, 77], [1, 2, 82], [3, 1, 81]],
    [[0, 2, 79], [2, 1, 77], [3, 1, 76]],
    [[0, 1.5, 76], [1.5, 0.5, 77], [2, 2, 79]],
    [[0, 3.5, 77]],
    [[0, 0.5, 74], [0.5, 0.5, 77], [1, 2, 82], [3, 1, 84]],
    [[0, 2, 86], [2, 1, 84], [3, 1, 81]],
    [[0, 1, 79], [1, 1, 81], [2, 2, 84]],
    [[0, 1, 82], [1, 3, 81]],
  ];
  function coreBar(x) {
    const { bar, ch, next, add, note } = x, s = bar.style, i = bar.i;
    const R = 38 + (((ch.root - 38) % 12) + 12) % 12;   // every chord from its lowest place in drop D (D is 38)
    if (s === "end") {
      note(0, 8, R, { hold: true, easy: true, last: true });
      add(0, "ecChug", { m: R, d: 6, open: 1, v: 1.15 }); add(0, "ecKick", { v: 1 }); add(0, "crash2", { v: 1 }); add(0, "ecSnare", { v: 1 }); add(0, "tom", { v: 0.9, p: 7 });
      add(0.5, "squeal", { m: 81, d: 5, v: 0.8 }); add(0.25, "ecScream", { scream: "long", hold: 1.7, v: 1 });
      return;
    }
    const lock = (pat) => {   // the guitars, the kick and Lion all on the same hits
      pat.g.forEach(([a, d, iv, open]) => { add(a, "ecChug", { m: R + iv, d, open: open || 0, v: open ? 1 : 0.85 }); add(a, "ecKick", { v: open ? 0.75 : 0.55 }); });
      pat.b.forEach(([a, d, iv, hold]) => note(a, d, R + iv, hold ? { hold: true } : {}));
      (pat.cry || []).forEach(([a, scream, g]) => add(a, "ecScream", Object.assign({ scream, v: 1 }, g ? { g } : {})));
    };
    if (s === "riff") {
      const pat = CORE_RIFF[(bar.si === 4 ? ["r1", "r2", "r3", "r4"] : ["r1", "r2", "r1", "r4"])[i % 4]];
      lock(bar.si === 0 ? { g: pat.g, b: pat.b } : pat);   // (no screams under the intro's lead)
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      for (let b = 0; b < 4; b++) { add(b, "chh", { v: 0.7 }); add(b + 0.5, "chh", { v: 0.45 }); }
      if (i % 4 === 0) add(0, "crash2", { v: 0.9 }); else add(0, "crash2", { v: 0.55, g: 2 });
      if (bar.si === 0) { ecLine(add, CORE_INTRO[i], "harm", 0.95); ecLine(add, CORE_INTRO[i].map(([a, d, m]) => [a, d, ecUnder(ch, m)]), "harm", 0.7, { side: 1 }); }
    } else if (s === "pre") {
      lock({ g: [[0, 1.5, 0, 1], [1.5, 1, 0, 1], [2.5, 0.5, 0, 1], [3, 1, 0, 1]], b: [[0, 1.5, 0], [1.5, 1, 0], [2.5, 0.5, 0], [3, 1, 0]], cry: i === 3 ? [[3, "shout"]] : [] });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 })); add(0, "crash2", { v: 0.8 });
      for (let b = 0; b < 4; b++) add(b + 0.5, "chh", { v: 0.5 });
      if (i === 3) for (let j = 0; j < 8; j++) add(2 + j * 0.25, "tom", { v: 0.8 + j * 0.02, p: j });
      ecLine(add, CORE_PRE[i], "harm", 0.8, { slide: 1 }); ecLine(add, CORE_PRE[i].map(([a, d, m]) => [a, d, ecUnder(ch, m)]), "harm", 0.55, { side: 1 });
    } else if (s === "chorus" || s === "big") {
      // the clean chorus: big open chords ringing, the double kick, two leads in harmony soaring over it
      const up = (iv) => { let m = R + iv; while (m > 55) m -= 12; return m; }, nR = 38 + (((next.root - 38) % 12) + 12) % 12;
      [[0, 1.5, 1], [1.5, 0.5, 0.8], [2, 1.5, 1], [3.5, 0.5, 0.8]].forEach(([a, d, v]) => add(a, "ecChug", { m: R, d, open: 1, v }));
      note(0, 1, R); note(1, 1, R); note(2, 1, up(12)); note(3, 0.5, up(7)); note(3.5, 0.5, nR === R ? up(12) : nR > R ? nR - 1 : nR + 1);
      for (let j = 0; j < 8; j++) add(j * 0.5, "ecKick", { v: 0.5 });
      for (let j = 0; j < 8; j++) add(j * 0.5 + 0.25, "ecKick", { v: 0.4, g: 3 });
      [1, 3].forEach((b) => add(b, "ecSnare", { v: 1 }));
      add(0, "crash2", { v: i % 4 === 0 ? 0.95 : 0.6 });
      for (let j = 0; j < 8; j++) add(j * 0.5, "ride", { v: j % 2 ? 0.45 : 0.7 });
      if (i % 4 === 3) for (let j = 0; j < 4; j++) add(3 + j * 0.25, "tom", { v: 0.8, p: 1 + j * 2 });
      ecLine(add, CORE_CHORUS[i], "harm", 1, { slide: 1 });
      ecLine(add, CORE_CHORUS[i].map(([a, d, m]) => [a, d, ecUnder(ch, m)]), "harm", 0.72, { side: 1 });
      if (s === "big") ecLine(add, CORE_CHORUS[i].map(([a, d, m]) => [a, d, m - 12]), "harm", 0.5, { g: 4, side: 2 });
    } else if (s === "breakdown") {
      const pat = CORE_BREAK[i];
      lock(pat);
      pat.g.forEach(([a, d, , open]) => { if (open && d >= 0.75) add(a, "crash2", { v: 0.6 }); if (open && a === 0) add(a, "tom", { v: 0.6, p: 7 }); });
      add(2, "ecSnare", { v: 1.05 });   // half time: the snare on three
      for (let b = 0; b < 4; b++) add(b, "chh", { v: 0.6, g: 3 });
      if (pat.fill) for (let j = 0; j < 4; j++) add(2.5 + j * 0.25, "tom", { v: 0.85, p: 1 + j * 2 });
    }
  }

  // the bar writers by name: emo and core here, and any a genre file adds with JJ_SONGS.writer(name, fn) (that file's
  // own songs then say compose: name). A writer gets the same x as emoBar; JJ_SONGS.ec has the helpers it can use.
  const WRITERS = { emo: emoBar, core: coreBar, idol: ipBar };
  function writer(name, fn) { if (WRITERS[name]) console.warn("Jazz Jam: a bar writer named " + name + " already"); else WRITERS[name] = fn; }
  // a written-out song: its bars from the sections, then the same chart rules as build
  function composed(song) {
    const bpb = song.bpb || 4, beat = 60 / song.bpm, COUNT = bpb, write = WRITERS[song.compose] || emoBar;   // (bpb: a written-out waltz in 3)
    const bars = [];
    song.sections.forEach(([chs, style, part, o], si) => chs.forEach((s, i) => bars.push({ ch: barChords(s, bpb), style, part: part || null, si, i, o })));
    bars.push({ ch: Array(bpb).fill(chord(song.end)), style: "end", part: null, si: song.sections.length, i: 0 });
    const bass = [], events = [], add = (t, k, o) => events.push(Object.assign({ t, k }, o)), st = { prev: null };
    for (let b = 0; b < COUNT; b++) add(b, "click", { v: b === 0 ? 1 : 0.7 });
    bars.forEach((bar, bi) => {
      const t0 = COUNT + bi * bpb, next = (bars[bi + 1] || bar).ch[0];
      // Easy: the beats (in a fast song, one and three only every other bar); "light" for the off-beat notes
      const note = (a, d, m, o) => bass.push(Object.assign({ t: t0 + a, d, m, lane: laneOf(m), hold: false, easy: Number.isInteger(a) && !(bar.i % 2 === 0 && a % 2 === 1), light: !Number.isInteger(a) }, o || {}));
      write({ bar, bi, bars, t0, ch: bar.ch[0], next, add: (a, k, o) => add(t0 + a, k, o), note, st, song });
    });
    bass.sort((a, b) => a.t - b.t);
    bass.forEach((n, i) => { const nx = bass[i + 1]; if (nx && n.d > nx.t - n.t) n.d = nx.t - n.t; });
    const breath = Math.max(0.75, 0.4 / beat);
    bass.forEach((n, i) => {
      const nx = bass[i + 1], pv = bass[i - 1];
      n.hd = n.d;
      if (n.hold && !nx) n.hd = Math.min(n.d, Math.max(bpb, 2.4 / beat));
      if (!n.hold || !nx) return;
      n.hd = Math.min(n.d, 2.5, nx.t - n.t - breath);
      if (n.hd < 1 || (pv && pv.hold && Math.abs(pv.lane - n.lane) <= 1)) { n.hold = false; n.hd = n.d; }
    });
    events.sort((a, b) => a.t - b.t);
    const sections = bars.map((bar, bi) => ({ t: COUNT + bi * bpb, part: bar.part, lead: bar.part ? (bar.o && bar.o.lead) || song.lead : null }));
    const total = (COUNT + (bars.length - 1) * bpb) * beat + Math.max(bpb * beat, 2.4) + 0.3;
    return { song, beat, bpb, count: COUNT, total, bass, events, sections, swing: (b) => b, heavy: song.heavy || 0, bright: !!song.bright, punch: !!song.punch };
  }

  // ---------- the whole song ----------
  function build(song) {
    if (song.compose) return composed(song);
    const bpb = song.bpb || 4, beat = 60 / song.bpm, sw = straight(song.feel) ? 0.5 : SWING(song.bpm);
    const r = dice(song.seed || hash(song.id)), rc = dice((song.seed || hash(song.id)) * 13 + 5);
    const swing = (b) => { const w = Math.floor(b + 1e-6), f = b - w; return w + (Math.abs(f - 0.5) < 1e-6 ? sw : f); };
    const COUNT = bpb;                                   // one bar of count-in clicks first
    const bars = [];
    song.sections.forEach(([chs, style, part], si) => chs.forEach((s, i) => bars.push({ ch: barChords(s, bpb), style, part: part || null, si, i })));
    const endCh = chord(song.end);
    bars.push({ ch: Array(bpb).fill(endCh), style: "end", part: null, si: song.sections.length, i: 0 });
    const bass = [], events = [], add = (t, k, o) => events.push(Object.assign({ t, k }, o));
    for (let b = 0; b < COUNT; b++) add(b, "click", { v: b === 0 ? 1 : 0.7 });
    let prev = null, last = 45;
    const solo = { m: 70, dir: 1 };
    const slow = song.bpm < 100;
    const barSec = bpb * beat;
    bars.forEach((bar, bi) => {
      const t0 = COUNT + bi * bpb, ch = bar.ch, next = (bars[bi + 1] || bar).ch[0];
      const ride = song.feel === "swing" || (song.feel === "ballad" && bar.part === "head");
      // the bass
      if (bar.style === "end") {
        const m = near(ch[0].root, last, 40, 50);
        bass.push({ t: t0, d: bpb * 2, m, lane: laneOf(m), hold: true, easy: true, last: true });
      } else {
        // the chart is kept lively: a note on (nearly) every beat on Easy, swung eighth pickups, little runs and
        // string changes on Hard, and fewer, shorter holds (its own dice, so the rest of the song stays the same)
        const notes = bassBar(bar.style, ch, next, prev, r, bpb, bar.i), nextRoot = near(next.root, notes[notes.length - 1][2]);
        const walk = (bar.style === "walk" || bar.style === "slap") && bpb === 4, swingy = !straight(song.feel);
        if (walk && notes.length === 4 && (bar.i % 2 === 1 || rc() < 0.35)) {
          // the and-of-four: a skip note into the next bar (the same note, or a half step towards the next root)
          const [a3, , m3] = notes[3], m4 = rc() < 0.5 ? m3 : fit(m3 + (nextRoot > m3 ? 1 : -1));
          notes[3] = [a3, 0.5, m3]; notes.push([3.5, 0.5, m4]);
        } else if (walk && notes.length === 4 && bar.i % 4 === 2 && rc() < 0.5) {
          // a little run: beat two splits into two eighths stepping to beat three
          const [, , m1] = notes[1], m2 = notes[2][2], mid = fit(Math.round((m1 + m2) / 2) === m1 ? m1 + (m2 > m1 ? 1 : -1) : Math.round((m1 + m2) / 2));
          notes[1] = [1, 0.5, m1]; notes.splice(2, 0, [1.5, 0.5, mid]);
        } else if ((bar.style === "two" || bar.style === "ballad") && notes.length === 2 && bar.i % 2 === 1) {
          // a two-feel bar now and then walks its second half (beat three, then a pickup on four)
          const [, , m2] = notes[1]; notes[1] = [2, 1, m2]; notes.push([3, 1, fit(m2 + (nextRoot > m2 ? 2 : -2))]);
        } else if (bar.style === "ballad" && notes.length === 2) {
          // a ballad's other bars: a soft pickup on the and-of-four leaning into the next bar
          const [, , m2] = notes[1]; notes[1] = [2, 1.5, m2]; notes.push([3.5, 0.5, fit(nextRoot + (nextRoot > m2 ? -1 : 1))]);
        }
        notes.forEach(([a, d, m]) => {
          // holds: only the long notes that end a phrase or open a ballad bar (the rest are taps that still ring)
          const hold = d >= 2 && (bar.style === "ballad" ? bar.i % 2 === 0 : bar.style === "two" ? a === 0 && bar.i % 4 === 0 : bar.i % 4 === 3);
          const on = Math.abs(a - Math.round(a)) < 1e-6;
          // Easy: every beat in most bars (the two in a fast song every other bar), eighth pairs at the phrase ends
          const easy = a === 0 || (on && !(song.bpm >= 150 && bar.i % 2 === 0 && a % 2 === 1) && !(bpb === 3 && a === 1)) || (swingy && song.bpm <= 140 && bar.i % 4 === 3 && a >= 3);
          bass.push({ t: t0 + (on ? a : swing(a)), d, m, lane: laneOf(m), hold, easy, light: (bpb === 3 && a > 0) || !on });
          last = m;
        });
        prev = last;
      }
      // the drums
      if (song.band.includes("pepper")) {
        if (bar.style === "end" && (song.feel === "shred" || song.feel === "pop")) { /* the big hit is in shredBar / popBar */ }
        else if (bar.style === "end") { add(t0, "ride", { v: 1.3 }); add(t0, "kick", { v: 0.7 }); add(t0, "swish", { v: 1, d: bpb * 1.6 }); }
        else if (song.feel !== "shred" && song.feel !== "pop") drumBar(bar.style === "chug2" ? "metal2" : song.feel, bpb, r, ride, (b, k, v, d) => add(t0 + (k === "ride" || k === "tap" || song.feel === "rockabilly" || song.feel === "twshuffle" ? swing(b) : b), k, { v, d: d || 1 }));
        // metal: a tom fill down the kit at the end of each eight, and a big roll into the last chord
        if (song.feel === "metal" && bar.style !== "end" && (bar.i % 8 === 7 || bi === bars.length - 2)) for (let j = 0; j < 8; j++) add(t0 + 2 + j * 0.25, "tom", { v: 0.75 + j * 0.03, p: j });
        if (song.feel === "metal" && bar.style === "end") [0, 0.5, 1, 1.5].forEach((b) => { add(t0 + b, "kick", { v: 0.8 }); add(t0 + b, "tom", { v: 0.8, p: 7 }); });
      }
      // rockabilly: Lion's slap, a clicky tick on every off-beat
      if (song.feel === "rockabilly" && bar.style !== "end") for (let b = 0; b < 4; b++) add(t0 + swing(b + 0.5), "slap", { v: b % 2 ? 0.9 : 0.7 });
      // the piano
      if (song.band.includes("leelee") && !(bar.si === 0 && song.id === "lamplight-stroll")) {
        if (bar.style === "end") voicing(ch[0]).concat([voicing(ch[0])[0] + 12, voicing(ch[0])[2] + 12]).forEach((m, j) => add(t0 + j * 0.06, "piano", { m, d: bpb * 1.8, v: 0.8 }));
        else compBar(song.feel, ch, r, bpb, slow).forEach((c) => c.notes.forEach((m, j) => add(t0 + swing(c.a) + (c.roll ? j * 0.09 : j * 0.012), "piano", { m, d: c.d, v: c.a === 0 ? 0.85 : 0.72 })));
      }
      // the lead
      let leadLine = null;
      const who = (part) => (part === "solo2" ? (bar.i % 8 < 4 ? song.lead : song.lead2 || song.lead) : song.lead);
      if (bar.part && song.lead && bar.style !== "end") {
        const inst = who(bar.part);
        const line = song.feel === "pop" ? popTune(song, bar) : bar.part === "head" ? headBar(song, ch, bar.i, r, bpb) : song.feel === "shred" ? shredRun(ch[0], bar.i) : soloBar(ch, r, bpb, solo);
        leadLine = line;
        line.forEach(([a, d, m, x], j) => add(t0 + swing(a), "lead", Object.assign({ m, d: d * 0.94, inst, v: 1 },
          song.feel === "shred" ? { bend: d >= 1.5 && !(x && x.dive), pinch: j === 0 && bar.i % 2 === 0 } : {}, x || {})));
        // in the last head with two horns, the second one plays a harmony a third or so under
        if (bar.part === "head" && song.lead2 && bar.si >= song.sections.length - 1) line.forEach(([a, d, m]) => {
          const c = ch[Math.min(bpb - 1, Math.floor(a))], p = leadTones(c, 55, 80), under = p.filter((x) => x < m - 2).pop();
          if (under) add(t0 + swing(a), "lead", { m: under, d: d * 0.94, inst: song.lead2, v: 0.7 });
        });
      }
      if (bar.style !== "end" && song.feel !== "shred" && song.feel !== "pop") grooveLayers(song, bar, t0, ch, next, bpb, ride, add, swing, bar.part && song.lead ? who(bar.part) : null, leadLine);
      if (song.tw && bar.style !== "end") twBar(song, bar, bi, bars, t0, ch, next, bpb, add, swing);
      if (song.feel === "shred") shredBar(song, bar, bi, bars, t0, ch, bass, add, leadLine);
      if (song.feel === "pop") popBar(song, bar, bi, bars, t0, ch, next, add, leadLine);
      if (bar.style === "end" && song.lead) add(t0, "lead", { m: leadTones(ch[0], 64, 78).filter((m) => m % 12 === (ch[0].root + 7) % 12)[0] || 72, d: bpb * 1.7, inst: song.lead, v: 1 });
    });
    // the chart's rules for a phone's narrow strings: nothing overlaps in time. A hold ends (hd, its held beats) a
    // clear breath before the next note starts, a hold too short for that becomes a tap, and two holds never come
    // back to back on neighbouring strings. A hold sounds for exactly its held beats (the sound ends as its tail
    // reaches the ring); every other note sounds for its full length (d). The song's last hold ends with the song's
    // own ring (one bar, at least 2.4 s), so it always plays out before the curtain call.
    const breath = Math.max(0.75, 0.4 / beat);
    bass.forEach((n, i) => {
      const nx = bass[i + 1], pv = bass[i - 1];
      n.hd = n.d;
      if (n.hold && !nx) n.hd = Math.min(n.d, Math.max(bpb, 2.4 / beat));
      if (!n.hold || !nx) return;
      n.hd = Math.min(n.d, 2.5, nx.t - n.t - breath);
      if (n.hd < 1 || (pv && pv.hold && Math.abs(pv.lane - n.lane) <= 1)) { n.hold = false; n.hd = n.d; }
    });
    // a song's own instrument voices (the rockabilly trumpet twangs, the country sax is a fiddle)
    if (song.voice) events.forEach((e) => { if (e.k === "lead" && song.voice[e.inst]) e.inst = song.voice[e.inst]; });
    events.sort((a, b) => a.t - b.t);
    // who plays when, for the stage lights: the lead's spotlight lights while their line plays
    const sections = bars.map((bar, bi) => ({ t: COUNT + bi * bpb, part: bar.part, lead: bar.part ? (bar.part === "solo2" ? (bar.i % 8 < 4 ? song.lead : song.lead2 || song.lead) : song.lead) : null }));
    // the song ends a short ring into its last chord (one bar, at least 2.4 s), so the quiet before the curtain call
    // stays short; the curtain call's own music then takes over
    const total = (COUNT + (bars.length - 1) * bpb) * beat + Math.max(bpb * beat, 2.4) + 0.3;
    return { song, beat, bpb, count: COUNT, total, bass, events, sections, swing, heavy: song.heavy || 0, bright: !!song.bright, punch: !!song.punch };
  }

  // ---------- the curtain call: one bar each in the spotlight, then the last chord ----------
  // The order: Pepper's fill, Leelee's run, Luigi's sax, Snowball's trumpet, Lion's bass, then everyone.
  // Last Call goes round twice and holds its last chord longer.
  function curtain(song) {
    const bpm = Math.max(120, Math.min(176, Math.round(song.bpm * 1.15))), beat = 60 / bpm, sw = SWING(bpm);
    const swing = (b) => { const w = Math.floor(b + 1e-6), f = b - w; return w + (Math.abs(f - 0.5) < 1e-6 ? sw : f); };
    const key = chord(song.end).root, tonic = song.end.includes("m") && !song.end.includes("maj") ? "m6" : "6";
    const nm = (iv, q) => { const n = Object.keys(PC).find((k) => PC[k] === ((key + iv) % 12) && k.length <= 2 && !k.includes("#")); return n + q; };
    const turn = [nm(0, tonic), nm(9, "7"), nm(2, "m7"), nm(7, "7")];
    const order = ["pepper", "leelee", "luigi", "snowpig", "lion"];
    const rounds = song.finale ? 2 : 1;
    const r = dice((song.seed || 1) * 7 + 3), events = [], add = (t, k, o) => events.push(Object.assign({ t, k }, o));
    const spots = [];
    let t = 0, last = 45;
    const solo = { m: 72, dir: 1 };
    for (let round = 0; round < rounds; round++) order.forEach((who, i) => {
      const ch = barChords(turn[i % 4], 4), next = barChords(turn[(i + 1) % 4], 4)[0];
      spots.push({ t, who });
      // everyone keeps time under the soloist: walking bass, ride and soft comping
      const walk = bassBar(who === "lion" ? "walk" : "walk", ch, next, last, r, 4, i);
      if (who === "lion") {   // Lion's bar: walking eighths up the neck
        const root = near(ch[0].root, last, 40, 50);
        [0, 2, 4, 5, 7, 9, 10, 12].forEach((iv, j) => add(t + swing(j * 0.5), "bass", { m: fit(root + iv, 40, 58), d: 0.5, v: 1 }));
        last = root;
      } else walk.forEach(([a, d, m]) => { add(t + a, "bass", { m, d, v: 0.85 }); last = m; });
      for (let b = 0; b < 4; b++) { add(t + b, "ride", { v: b % 2 ? 0.9 : 0.7 }); if (b % 2) { add(t + swing(b + 0.5), "ride", { v: 0.5 }); add(t + b, "tap", { v: 0.8 }); } }
      if (who === "pepper") {   // a fill round the kit
        [0, 0.5, 1, 1.5, 2, 2.333, 2.667, 3, 3.333, 3.667].forEach((b, j) => add(t + b, j % 3 === 2 ? "kick" : "tap", { v: 0.7 + j * 0.03 }));
      } else if (who === "leelee") {   // a run up the keys
        const v = voicing(ch[0]);
        for (let j = 0; j < 10; j++) add(t + j * 0.333, "piano", { m: v[j % 4] + 12 * Math.floor(j / 4), d: 0.4, v: 0.8 });
      } else if (who === "luigi" || who === "snowpig") {
        soloBar(ch, r, 4, solo).forEach(([a, d, m]) => add(t + swing(a), "lead", { m, d: d * 0.92, inst: who === "luigi" ? "sax" : "trumpet", v: 1 }));
      }
      if (who !== "leelee") compBar("swing", ch, r, 4, false).forEach((c) => c.notes.forEach((m, j) => add(t + swing(c.a) + j * 0.012, "piano", { m, d: c.d, v: 0.6 })));
      t += 4;
    });
    // everyone: a big pickup into the last chord, the drums roll, the horns hold
    const fin = chord(nm(0, tonic === "m6" ? "m6" : "6")), hold = song.finale ? 8 : 6;
    [[0, 7], [0.667, 9], [1, 11], [1.667, 12]].forEach(([b, iv]) => { add(t + b, "lead", { m: 60 + ((key + iv) % 12) + 12, d: 0.3, inst: "trumpet", v: 0.9 }); add(t + b, "lead", { m: 60 + ((key + iv - 3 + 12) % 12) + 12, d: 0.3, inst: "sax", v: 0.8 }); });
    for (let j = 0; j < 16; j++) add(t + j * 0.125, "tap", { v: 0.35 + j * 0.04 });
    t += 2;
    spots.push({ t, who: "all" });
    add(t, "bass", { m: near(key, 43, 40, 50), d: hold, v: 1.1 });
    add(t, "kick", { v: 0.9 }); add(t, "ride", { v: 1.6 }); add(t + 0.02, "ride", { v: 1.2 });
    add(t, "swish", { v: 1.2, d: hold * 0.8 });
    const fv = voicing(fin); fv.concat([fv[1] + 12, fv[3] + 12]).forEach((m, j) => add(t + j * 0.05, "piano", { m, d: hold, v: 0.85 }));
    add(t, "lead", { m: 60 + ((key + 4 - (tonic === "m6" ? 1 : 0)) % 12) + 12, d: hold * 0.9, inst: "trumpet", v: 1 });
    add(t, "lead", { m: 60 + ((key + 9) % 12), d: hold * 0.9, inst: "sax", v: 0.85 });
    events.sort((a, b) => a.t - b.t);
    return { beat, bpb: 4, events, spots, end: t + hold, chordAt: t, swing };
  }

  const SPEED = { easy: 1, hard: 1 };
  // (for the genre files' own bar writers: the emo and core helpers, and the bass's range helpers)
  const ec = { pool: ecPool, under: ecUnder, twinkle: ecTwinkle, line: ecLine, near, fit, dice };
  window.JJ_SONGS = { SONGS, GENRES, add, inGenre, build, curtain, chord, laneOf, SPEED, writer, ec };
})();
