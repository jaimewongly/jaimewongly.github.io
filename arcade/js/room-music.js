/* Cozy Arcade rooms: each room's own quiet background tune (Jaime, 2026-12-27: "let's definitely add some music to all
 * of the special rooms. Maybe like a gentle music box for the Star Dome, whatever else makes sense for the others").
 *
 * Made live by the browser's synthesizer, the same way as Four's Company's jazz (fours-company/music.js): no audio
 * files at all. A room declares its tune in its own file, as `music: { ... }` on COZY_ROOMS.add (format below); this
 * file is the little band that plays any of them: a music box, celesta, glockenspiel, felt piano, piano, guitar, lute,
 * harp, ukulele, pizzicato strings, flute, whistle, band organ, accordion, soft strings, a round bass, birdsong chirps
 * and a shaker, in a soft room echo, through the house output chain (a gentle compressor and a limiter).
 *
 * Every tune is an original melody in a few sections (an A, its second ending, a B, sometimes a quiet C), played in a
 * form of six or seven sections where the lead changes hands, a pad comes and goes and the bass rests now and then, so
 * the loop runs about two to two and a half minutes before anything repeats; it loops with no seam.
 *
 * It sits quietly under everything (about Four's Company's jazz level). It starts on the first tap or key (with a
 * quick fade in), rests while the page is hidden and comes back on return, and dips under an activity's little tunes
 * (any COZY_ROOMS.sound.notes(): a done jingle, a ding-ding) and comes back gently after. In an activity the room's
 * tune carries on, lighter: a little quieter, with no bass and no pad, picking up from the bar it was on in the room.
 *
 * The switch: the room's badge at the top right of the top bar is the music button (a little note on it; a line
 * through the note when it is off), saved as localStorage "cozy.rooms.music" ("off" = off). The town's sound switch
 * ("cozy.town.sound", "0" = off) silences it too; turning the music on from a room turns that sound back on as well.
 *
 * Rain (Jaime, 2026-12-27: "if somebody chose one of the windows that has rain, we should have a rain sound effect to
 * go with it"): a room that can show rain says so with rain(api) -> true on COZY_ROOMS.add (the Book Nook's Rainy Day
 * window, the Conservatory's Soft Rain), and while that pick is showing a soft rain plays under the tune: a dark, gently
 * swelling bed of filtered noise with little drops pattering on the glass and now and then a fatter drip. Made live too
 * (no files). It fades in and out over a second or two when the pick changes, and follows the same switch, the page
 * being hidden and the room closing, exactly like the music. In an activity it plays on, a little lighter.
 *
 * A tune: {
 *   bpm, meter (beats in a bar: 3 or 4), swing (optional: the off-beat eighth's place, e.g. .63),
 *   level (optional, 1 = the house music level), echo: [seconds, wet] (optional),
 *   inst: { lead, alt, acc, bass, pad } instrument names (alt: who takes the tune when a section says lead: "alt"),
 *   accLo: the lowest note the accompaniment's chord root may sit on (MIDI; the bass is an octave under),
 *   pattern: the accompaniment (PATTERNS below),
 *   sections: { A: { chords: "F Am Bb F ...", tune: "A4:2 C5:1 | E5:2 C5:1 | ..." }, ... }
 *      chords: one per bar, two with a comma ("Gm,C": the first takes the first half, 2 beats of 4 or 2 of 3);
 *      tune: bars split by "|", each note NAME+OCTAVE:BEATS ("r" is a rest); the beats in a bar add up to the meter.
 *   form: [{ s: "A", lead: "alt" | false, oct, pad, bass: false, birds, shaker }, ...]
 *   warm (optional): the band's top, in Hz (6200 when not given)
 * } */
window.ROOM_MUSIC = (function () {
  "use strict";
  const KEY = "cozy.rooms.music", SOUND = "cozy.town.sound", POS = "cozy.rooms.music.pos";
  const LEVEL = 0.05;   // the house level for a tune at level 1; each room's own level brings its tune to the museum music's
                        // loudness (Jaime, 2026-12-27: the museum is the reference; ear-weighted 100 ms, about -47 on average)

  // ---------- reading a tune ----------
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (s) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) return null; return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const QUAL = { "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], dim: [0, 3, 6], sus: [0, 5, 7], 9: [0, 4, 7, 10] };
  const chord = (s) => { const m = /^([A-G])([#b]?)(.*)$/.exec(s.trim()); if (!m || !QUAL[m[3]]) return null; return { pc: (PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12, q: QUAL[m[3]] }; };
  const parseTune = (s) => s.split("|").map((bar) => bar.trim().split(/\s+/).filter(Boolean).map((tok) => { const [n, b] = tok.split(":"); return { m: n === "r" ? null : midi(n), b: +b, bad: (n !== "r" && midi(n) === null) || !(+b > 0) }; }));
  const parseChords = (s) => s.trim().split(/\s+/).map((bar) => bar.split(",").map(chord));

  // check(tune): what is wrong with it (empty when it is fine)
  function check(T) {
    const errs = [];
    if (!T || !T.sections || !Array.isArray(T.form)) return ["no sections or form"];
    Object.keys(T.sections).forEach((k) => {
      const S = T.sections[k], tune = parseTune(S.tune), ch = parseChords(S.chords);
      if (tune.length !== ch.length) errs.push(`${k}: ${tune.length} bars of tune, ${ch.length} of chords`);
      tune.forEach((bar, i) => { const sum = bar.reduce((a, n) => a + n.b, 0); if (Math.abs(sum - T.meter) > 1e-6) errs.push(`${k} bar ${i + 1}: ${sum} beats`); if (bar.some((n) => n.bad)) errs.push(`${k} bar ${i + 1}: a bad note`); });
      ch.forEach((bar, i) => { if (bar.some((c) => !c)) errs.push(`${k} bar ${i + 1}: a bad chord`); });
    });
    T.form.forEach((f, i) => { if (!T.sections[f.s]) errs.push(`form ${i + 1}: no section ${f.s}`); });
    Object.values(T.inst || {}).forEach((n) => { if (n && !INSTS.includes(n)) errs.push(`no instrument ${n}`); });
    if (!PATTERNS[T.pattern]) errs.push(`no pattern ${T.pattern}`);
    return errs;
  }

  // ---------- the accompaniment's patterns: [beat in the bar, which note, how long in beats] ----------
  // which: 0-5 the spread chord (root, fifth, root+8va, third+8va, fifth+8va, seventh or root 2 octaves up),
  // "c" the chord's three upper notes together, "b0"/"b1" the bass's root/fifth (an octave under the root)
  const PATTERNS = {
    box3: [[0, "b0", 3], [0.5, 1, 1.2], [1, 2, 1.2], [1.5, 3, 1.2], [2, 4, 1.2], [2.5, 3, 1]],
    lull3: [[0, "b0", 3], [0.5, 1, 2], [1, 2, 1.5], [1.5, 3, 1.2], [2, 4, 1], [2.5, 3, 0.6]],
    harp3: [[0, "b0", 3], [0.5, 1, 2.5], [1, 2, 2], [1.5, 3, 1.5], [2, 4, 1], [2.5, 5, 0.6]],
    waltz3: [[0, "b0", 1], [1, "c", 0.7], [2, "c", 0.7]],
    sway3: [[0, "b0", 1.4], [1, "c", 1.85]],
    arp4: [[0, "b0", 4], [0.5, 1, 2], [1, 2, 2], [1.5, 3, 1.5], [2, 4, 1.5], [2.5, 3, 1], [3, 2, 1], [3.5, 1, 0.5]],
    pick4: [[0, "b0", 1], [0.5, 3, 0.5], [1, "b1", 1], [1.5, 4, 0.5], [2, "b0", 1], [2.5, 3, 0.5], [3, "b1", 1], [3.5, 5, 0.5]],
    stride4: [[0, "b0", 0.9], [1, "c", 0.8], [2, "b1", 0.9], [3, "c", 0.8]],
    shuffle4: [[0, "b0", 0.9], [1, "c", 0.35], [2, "b1", 0.9], [3, "c", 0.35], [3.5, "c", 0.25]],
    pizz4: [[0, "b0", 0.5], [0.5, "c", 0.3], [1, "b1", 0.5], [1.5, "c", 0.3], [2, "b0", 0.5], [2.5, "c", 0.3], [3, "b1", 0.5], [3.5, "c", 0.3]],
    lull4: [[0, "b0", 4], [1, 2, 3], [2, 3, 2.2], [3, 4, 1.2]],   // the town's winter night: four soft notes a bar
  };

  // a small steady dice, so the made-up touches (a little velocity, the birds) are the same every time round
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };

  // the whole loop, worked out once: [{ t (beats from the loop's start), inst, m, d (beats), v, part }], and its length
  function score(T) {
    const meter = T.meter, ev = [], I = T.inst, bars = [];
    const swing = (p) => { if (!T.swing) return p; const f = p - Math.floor(p); return Math.abs(f - 0.5) < 1e-6 ? Math.floor(p) + T.swing : p; };
    let t0 = 0, k = 0;
    T.form.forEach((F) => {
      const S = T.sections[F.s], tune = parseTune(S.tune), chords = parseChords(S.chords);
      tune.forEach((bar, bi) => {
        const ch = chords[bi], split = ch.length > 1 ? (meter === 3 ? 2 : 2) : meter, start = t0 + bi * meter;
        bars.push(start);
        // the tune
        const leadInst = F.lead === false ? null : F.lead === "alt" ? I.alt : I.lead;
        if (leadInst) {
          let p = 0;
          bar.forEach((n, ni) => { if (n.m !== null) ev.push({ t: start + swing(p), inst: leadInst, m: n.m + 12 * (F.oct || 0), d: n.b, v: 0.92 + 0.12 * dice(++k), part: "lead" }); p += n.b; });
        }
        // the chords
        ch.forEach((c, ci) => {
          const from = ci ? split : 0, to = ci ? meter : split, lo = T.accLo || 48;
          const r = lo + ((c.pc - lo) % 12 + 12) % 12, th = c.q[1], fi = c.q[2], se = c.q[3];
          const sp = [r, r + fi, r + 12, r + 12 + th, r + 12 + fi, se ? r + 12 + se : r + 24];
          const cl = [r + 12 + th, r + 12 + fi, se ? r + 12 + se : r + 24];
          PATTERNS[T.pattern].forEach(([p, w, d]) => {
            if (p < from || p >= to) return;
            const at = start + swing(p), vv = 0.88 + 0.2 * dice(++k);
            if (w === "b0" || w === "b1") {
              if (F.bass === false) return;
              ev.push({ t: at, inst: I.bass || I.acc, m: (w === "b0" ? r : r + fi) - 12, d, v: vv, part: "bass" });
            } else if (w === "c") cl.forEach((m, j) => ev.push({ t: at + j * 0.012, inst: I.acc, m, d, v: vv * 0.6, part: "acc" }));
            else ev.push({ t: at, inst: I.acc, m: sp[w], d, v: vv, part: "acc" });
          });
          if (F.pad && I.pad) cl.forEach((m) => ev.push({ t: start + from, inst: I.pad, m: m - 12, d: to - from, v: 1, part: "pad" }));
        });
        // birdsong: now and then, a pair of little chirps in a gap of the tune
        if (F.birds && dice(start * 3 + 1) < 0.45) {
          const p = start + Math.floor(dice(start + 7) * meter) + 0.5, m = 91 + Math.floor(dice(start + 9) * 6);
          ev.push({ t: p, inst: "chirp", m, d: 0.2, v: 1, part: "birds" });
        }
        if (F.shaker) for (let e = 0; e < meter * 2; e++) ev.push({ t: start + swing(e / 2), inst: "shaker", m: 0, d: 0.1, v: e % 2 ? 1 : 0.55, part: "perc" });
      });
      t0 += tune.length * meter;
    });
    ev.sort((a, b) => a.t - b.t);
    return { ev, len: t0, bars };
  }

  // ---------- the band ----------
  const INSTS = ["musicbox", "celesta", "glock", "felt", "piano", "guitar", "lute", "harp", "uke", "pizz", "flute", "whistle", "organ", "accordion", "strings", "bass", "chirp", "shaker"];
  function chain(c) {
    const g = c.createGain(); g.gain.value = 0;
    const duck = c.createGain(); duck.gain.value = 1;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    g.connect(duck).connect(comp).connect(lim).connect(c.destination);
    g.duck = duck;
    return g;
  }
  function Band(c, out, T) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const F = (type, f, q) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const O = (type, f, t, end, to) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    // the room: a soft echo made from a little burst of fading noise (the same every time), dark at the top
    const [eSec, eWet] = T.echo || [1.6, 0.22];
    const mix = G(1), warm = F("lowpass", T.warm || 6200, 0.5);   // warm: a darker top, if a tune asks (the town's winter, under the sleigh bells) mix.connect(warm).connect(out);
    if (c.createConvolver && eWet > 0) {
      const n = Math.floor(c.sampleRate * eSec), ir = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let s = 7 + ch * 101; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5 - 1) * Math.pow(1 - i / n, 3) * Math.exp(-3 * i / n); } }
      const conv = c.createConvolver(); conv.buffer = ir;
      const send = G(eWet), dark = F("lowpass", 3800, 0.4); mix.connect(send).connect(conv).connect(dark).connect(out);
    }
    let noise = null;
    const hiss = (t, len, to) => {
      if (!noise) { const n = c.sampleRate; noise = c.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 11; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(t, (t * 0.37) % 0.9); s.stop(t + len + 0.05);
    };
    // a struck or plucked partial: a quick rise, then a fall to silence over ring seconds
    const ding = (type, f, t, peak, att, ring, to) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + ring); O(type, f, t, t + att + ring, g); g.connect(to); };
    // a held note's envelope: rise over a, hold to d, let go over r; returns when it is silent
    const held = (g, t, peak, a, d, r) => { const h = Math.max(a + 0.02, d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + h); g.gain.exponentialRampToValueAtTime(0.0001, t + h + r); return t + h + r; };
    const vib = (t, rate, depth, delay, to) => { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + delay); l.connect(g); to.forEach((p) => g.connect(p)); l.start(t); return l; };
    const hi = (f, k) => Math.min(1, Math.pow(440 / f, k));   // high notes ring a little shorter
    function pluck(f, t, v, o) {
      const ring = o.ring * hi(f, 0.35), lp = F("lowpass", o.bright, o.q || 0.8), g = c.createGain();
      lp.frequency.setValueAtTime(o.bright, t); lp.frequency.exponentialRampToValueAtTime(o.dark, t + Math.min(0.35, ring));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * o.peak, t + (o.att || 0.003)); g.gain.exponentialRampToValueAtTime(v * o.peak * 0.35, t + ring * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      O(o.type || "sawtooth", f, t, t + ring, lp); lp.connect(g).connect(mix);
      ding("sine", f, t, v * o.peak * (o.body || 0.5), 0.004, ring * 0.9, mix);
    }
    const play = {
      musicbox(f, t, d, v) { const r = 2.4 * hi(f, 0.5); ding("sine", f, t, 0.16 * v, 0.002, r, mix); ding("sine", f * 2, t, 0.035 * v, 0.002, r * 0.45, mix); ding("sine", f * 4.2, t, 0.03 * v, 0.001, 0.16, mix); },
      celesta(f, t, d, v) { const r = 1.8 * hi(f, 0.5); ding("sine", f, t, 0.16 * v, 0.003, r, mix); ding("sine", f * 2, t, 0.045 * v, 0.003, r * 0.4, mix); ding("sine", f * 4, t, 0.02 * v, 0.002, 0.14, mix); },
      glock(f, t, d, v) { const r = 1.5 * hi(f, 0.4); ding("sine", f, t, 0.15 * v, 0.002, r, mix); ding("sine", f * 2.76, t, 0.04 * v, 0.002, 0.35, mix); ding("sine", f * 5.4, t, 0.018 * v, 0.001, 0.1, mix); },
      felt(f, t, d, v) { const lp = F("lowpass", 700 + f * 1.2, 0.6); lp.connect(mix); const r = Math.max(0.8, Math.min(2.6, d + 1.4)) * hi(f, 0.3); ding("triangle", f, t, 0.2 * v, 0.014, r, lp); ding("sine", f * 2, t, 0.025 * v, 0.014, r * 0.5, lp); },
      piano(f, t, d, v) { const ring = Math.min(2.4, d + 0.7); [[1, 1], [2, 0.38], [3, 0.12], [4, 0.05]].forEach(([k, a]) => { ding(k === 1 ? "triangle" : "sine", f * k * (k > 1 ? 1.0015 : 1), t, 0.15 * v * a, 0.004, Math.min(ring, 1.9 / k + 0.2), mix); }); },
      guitar(f, t, d, v) { pluck(f, t, v, { bright: 2600, dark: 650, ring: 1.6, peak: 0.13 }); },
      lute(f, t, d, v) { pluck(f, t, v, { bright: 2000, dark: 900, q: 1.6, ring: 1.15, peak: 0.12, body: 0.35 }); },
      harp(f, t, d, v) { pluck(f, t, v, { type: "triangle", bright: 3200, dark: 1100, ring: 2.3, peak: 0.16, body: 0.6 }); },
      uke(f, t, d, v) { pluck(f, t, v, { bright: 3000, dark: 800, ring: 0.7, peak: 0.12, body: 0.4 }); },
      pizz(f, t, d, v) { pluck(f, t, v, { type: "triangle", bright: 1900, dark: 450, ring: 0.36, peak: 0.2, att: 0.005, body: 0.5 }); },
      flute(f, t, d, v) {
        const g = c.createGain(), end = held(g, t, 0.15 * v, 0.07, d * 0.92, 0.14), o = O("sine", f, t, end, g), o2 = c.createOscillator(), g2 = G(0.12);
        o2.type = "triangle"; o2.frequency.value = f * 2; o2.connect(g2).connect(g); o2.start(t); o2.stop(end + 0.05);
        const l = vib(t, 5, f * 0.0045, Math.min(0.4, d * 0.6), [o.frequency]); l.stop(end + 0.05); g.connect(mix);
        const b = c.createGain(), bp = F("bandpass", f * 2, 2); held(b, t, 0.01 * v, 0.03, Math.min(0.12, d), 0.05); hiss(t, Math.min(0.2, d) + 0.06, bp); bp.connect(b).connect(mix);
      },
      whistle(f, t, d, v) {
        const g = c.createGain(), end = held(g, t, 0.14 * v, 0.03, d * 0.85, 0.08), o = O("sine", f, t, end, g);
        o.frequency.setValueAtTime(f * 0.965, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
        const l = vib(t, 5.6, f * 0.005, Math.min(0.25, d * 0.5), [o.frequency]); l.stop(end + 0.05); g.connect(mix);
      },
      organ(f, t, d, v) {
        const g = c.createGain(), lp = F("lowpass", 2400, 0.5), end = held(g, t, 0.1 * v, 0.02, d * 0.9, 0.09);
        [[1, "sine", 0.9], [2, "sine", 0.5], [4, "sine", 0.16], [1, "square", 0.12]].forEach(([k, ty, a]) => { const gg = G(a); O(ty, f * k, t, end, gg); gg.connect(lp); });
        const trem = c.createGain(); trem.gain.value = 1; const l = vib(t, 5.8, 0.12, 0.2, [trem.gain]); l.stop(end + 0.05);
        lp.connect(g).connect(trem).connect(mix);
      },
      accordion(f, t, d, v) {
        const g = c.createGain(), lp = F("lowpass", 1500, 0.7), end = held(g, t, 0.07 * v, 0.06, d * 0.9, 0.1);
        [0.997, 1.003].forEach((k) => O("sawtooth", f * k, t, end, lp)); const sq = G(0.4); O("square", f / 2, t, end, sq); sq.connect(lp);
        lp.connect(g).connect(mix);
      },
      strings(f, t, d, v) {
        const g = c.createGain(), lp = F("lowpass", 1300, 0.5), end = held(g, t, 0.035 * v, 0.45, d, 0.8);
        [-7, 0, 7].forEach((cents) => O("sawtooth", f * Math.pow(2, cents / 1200), t, end, lp)); lp.connect(g).connect(mix);
      },
      bass(f, t, d, v) {
        const r = Math.min(1.6, d + 0.3), g = c.createGain(), lp = F("lowpass", 700, 0.7);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + r);
        O("sine", f, t, t + r, g); const tr = G(0.35); O("triangle", f, t, t + r, tr); tr.connect(lp).connect(g); g.connect(mix);
      },
      chirp(f, t, d, v) {
        [0, 0.12].forEach((dt, i) => { const g = c.createGain(), o = O("sine", f * (i ? 1.06 : 1), t + dt, t + dt + 0.1, g);
          o.frequency.setValueAtTime(f * (i ? 1.06 : 1), t + dt); o.frequency.exponentialRampToValueAtTime(f * (i ? 1.3 : 1.22), t + dt + 0.07);
          g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.03 * v, t + dt + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.09); g.connect(mix); });
      },
      shaker(f, t, d, v) { const g = c.createGain(), hp = F("highpass", 6000); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03 * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); hiss(t, 0.09, hp); hp.connect(g).connect(mix); },
    };
    const parts = Object.assign({ lead: 1, acc: 0.55, bass: 0.7, pad: 1, birds: 1, perc: 1 }, T.mix || {});
    return {
      note(e, t, beat) { const fn = play[e.inst]; if (fn) fn(hz(e.m), t, e.d * beat, e.v * (parts[e.part] || 1)); },
      close() { try { mix.disconnect(); } catch (x) { /* gone */ } },
    };
  }

  // ---------- live playback ----------
  let T = null, S = null, light = false, roomId = "", ac = null, gain = null, band = null, timer = null, idx = 0, base = 0, beat = 0.8, woken = false, btn = null;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } };
  const soundOn = () => { try { return localStorage.getItem(SOUND) !== "0"; } catch (e) { return true; } };
  const allowed = () => !!T && isOn() && soundOn() && !document.hidden;
  const level = () => LEVEL * (T.level || 1) * (light ? 0.72 : 1);
  function ctx() {
    if (!ac || ac.state === "closed") {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      try { ac = new A(); } catch (e) { return null; }
      ac.__born = performance.now(); gain = null; band = null; if (timer) { clearInterval(timer); timer = null; } if (rain) { clearInterval(rain.timer); rain = null; }   // a closed context's band (and its timer) went with it
      ac.onstatechange = () => { if (ac && ac.state === "running") { if (!timer) start(); else rainSync(false); } };
    }
    return ac;
  }
  // where the loop is now, in beats
  const now = () => (ac && timer ? ((ac.currentTime - base) / beat) % S.len : 0);
  function tick() {
    if (!band || !ac) return;
    const until = ac.currentTime + 0.4;
    for (;;) {
      if (idx >= S.ev.length) { idx = 0; base += S.len * beat; }
      const e = S.ev[idx], at = base + e.t * beat;
      if (at > until) break;
      if (at > ac.currentTime - 0.05 && !(light && (e.part === "bass" || e.part === "pad"))) band.note(e, Math.max(at, ac.currentTime), beat);
      idx++;
    }
  }
  // the bar to start on: the one it was on in this room a moment ago (the room and its activity share the tune)
  function resumeAt() {
    try {
      const p = JSON.parse(sessionStorage.getItem(POS) || "null");
      if (!p || p.id !== roomId || Date.now() - p.at > 90000) return 0;
      const b = (p.beat + (Date.now() - p.at) / 1000 / beat) % S.len;
      let k = 0; while (k + 1 < S.bars.length && S.bars[k + 1] <= b) k++;
      return S.bars[k];
    } catch (e) { return 0; }
  }
  function remember() { if (!timer || !S) return; try { sessionStorage.setItem(POS, JSON.stringify({ id: roomId, beat: now(), at: Date.now() })); } catch (e) { /* no matter */ } }
  function start(force) {
    rainSync(force);
    if (timer || !ac || !allowed() || (ac.state !== "running" && !(force && ac.state === "suspended"))) return;
    if (!gain) { gain = chain(ac); band = Band(ac, gain, T); }
    const t = ac.currentTime + 0.05, from = resumeAt();
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(level(), t + (from ? 1.6 : 0.8));
    base = t - from * beat; idx = 0; while (idx < S.ev.length && S.ev[idx].t < from - 1e-6) idx++;
    timer = setInterval(tick, 90); tick();
  }
  function run(force) {
    if (!allowed()) return;
    const c = ctx(); if (!c) return;
    if (c.state !== "running") { try { const p = c.resume(); if (p && p.then) p.then(() => start(), () => {}); } catch (e) { /* the next tap tries again */ } }
    start(force);
  }
  function stop() {
    remember(); rainStop();
    if (timer) { clearInterval(timer); timer = null; }
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
    if (band) { const b = band; band = null; gain = null; setTimeout(() => b.close(), 600); }
  }
  // ---------- rain: a soft bed of filtered noise, drops on the glass, now and then a fatter drip ----------
  const RAIN_LEVEL = 0.012;   // measured against the tunes (rainRender, ear-weighted 100 ms): about 8 dB under the tunes on average, so it sits underneath
  let rainWant = false, rain = null;
  const rainOk = () => rainWant && !!window.COZY_RAIN && isOn() && soundOn() && !document.hidden;
  // the rain itself lives in rain-sound.js, shared with the town's spring rain
  const rainVoice = (c, out, offline) => window.COZY_RAIN.voice(c, out, offline);
  function rainStart() {
    if (rain || !ac) return;
    const c = ac, t = c.currentTime, out = c.createGain();
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(RAIN_LEVEL * (light ? 0.75 : 1), t + 1.8);
    out.connect(lim).connect(c.destination);
    const v = rainVoice(c, out);
    const r = rain = { out, lim, v, timer: setInterval(() => v.plan(c.currentTime + 0.6), 200) };
    v.plan(t + 0.6);
    return r;
  }
  function rainStop() {
    const r = rain; if (!r) return;
    rain = null; clearInterval(r.timer);
    const t = ac.currentTime; r.out.gain.cancelScheduledValues(t); r.out.gain.setValueAtTime(Math.max(0.0001, r.out.gain.value), t); r.out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
    r.v.stop(t + 1.3);
    setTimeout(() => { try { r.out.disconnect(); r.lim.disconnect(); } catch (e) { /* gone */ } }, 1600);
  }
  // keep the rain in step with the pick, the switch and the page (force: inside a tap, the audio may still be waking)
  function rainSync(force) {
    if (rainOk() && ac && (ac.state === "running" || (force && ac.state === "suspended"))) rainStart();
    else if (!rainOk()) rainStop();
  }
  // the page tells us whether the room's picks show rain right now
  function setRain(on) {
    rainWant = !!on;
    if (rainWant && !ac) return;   // the first tap wakes the audio, and the rain with it
    rainSync(false);
  }

  // a context "running" with its clock stopped is silent: between two taps half a second or more apart, its clock
  // should have moved on with the wall clock (the games' house kit marks this as __houseStuck; the arcade has no kit)
  function frozen(c) {
    const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
    return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
  }
  // Phones can leave audio asleep after the page was away, or "running" but silent, and a resume may never bring it
  // back: then a real tap (not a press) swaps in a fresh context and the music starts again on it. A context made in
  // the last second is only resumed, so one tap's touchend + click don't build two. (2026-12-27)
  let stale = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) stale = true; });
  addEventListener("pageshow", (e) => { if (e.persisted) stale = true; });   // back from the browser's page cache
  function renew(e) {
    if (!ac || ac.state === "closed" || (e && e.type === "pointerdown")) return false;
    // (not running after a tap has already tried to wake it; the first tap only resumes one made as the page opened)
    const stuck = frozen(ac) || stale || ac.__houseStuck || (ac.state !== "running" && ac.__tapped);
    if (e && e.isTrusted) ac.__tapped = true;
    if (!stuck || performance.now() - (ac.__born || 0) < 1000) return false;
    const old = ac;
    remember();   // the fresh context picks the tune up at the bar it was on
    if (timer) { clearInterval(timer); timer = null; }
    if (rain) { clearInterval(rain.timer); rain = null; }
    ac = null; gain = null; band = null; woken = false;
    stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
    return true;
  }
  // every tap or key wakes the audio where the browser needs one; older iPhones also want a silent sound inside the tap
  const wake = (e) => {
    if (btn && e && e.target && btn.contains(e.target)) return;   // the music button does its own thing
    if (!allowed()) return;
    renew(e);
    run(true);
    if (!woken && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); woken = ac.state === "running"; } catch (x) { /* no matter */ } }
  };

  // an activity's little tune plays: the music dips under it and comes back gently (a long one dips further)
  function duck(secs) {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime, deep = secs > 0.7 ? 0.25 : 0.45;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(deep, t + 0.06);
    d.setValueAtTime(deep, t + secs + 0.15); d.linearRampToValueAtTime(1, t + secs + 1.4);
  }
  function hookSounds() {
    const snd = window.COZY_ROOMS && window.COZY_ROOMS.sound; if (!snd || snd.musicHooked) return;
    const notes = snd.notes;
    snd.notes = function (seq, bpm = 132, o) {
      try { const b = 60 / bpm, end = Math.max(...seq.map(([f, at, len]) => (at + (len || 1)) * b)); duck(end); } catch (e) { /* no matter */ }
      return notes.apply(this, arguments);
    };
    snd.musicHooked = true;
  }

  // ---------- the button: the room's badge in the top bar, with a little note on it ----------
  const NOTE = `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M8,14.5 V4.5 L15,3 V12.5" fill="none" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6" cy="14.6" rx="2.6" ry="2.1" fill="#7a4e32"/><ellipse cx="13" cy="12.6" rx="2.6" ry="2.1" fill="#7a4e32"/><path class="rm-music-off" d="M3,3 L17,17" stroke="#7a4e32" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  function paint() {
    if (!btn) return;
    const on = isOn() && soundOn();
    btn.classList.toggle("off", !on); btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Music: on" : "Music: off");
  }
  function makeButton(mark) {
    if (!mark) return;
    btn = document.createElement("button");
    btn.type = "button"; btn.id = mark.id; btn.className = mark.className + " rm-music"; btn.innerHTML = mark.innerHTML + `<span class="rm-music-note">${NOTE}</span>`;
    mark.replaceWith(btn);
    btn.addEventListener("click", () => {
      if (isOn() && soundOn()) { try { localStorage.setItem(KEY, "off"); } catch (e) { /* just for now */ } stop(); }
      else {
        try { localStorage.setItem(KEY, "on"); if (!soundOn()) localStorage.setItem(SOUND, "1"); } catch (e) { /* just for now */ }
        run(true);
      }
      paint();
    });
    paint();
  }

  // boot(room, { act, mark }): the page calls this once the room is known
  function boot(room, o) {
    o = o || {};
    if (!room || !room.music) return;
    const errs = check(room.music);
    if (errs.length) { console.warn("room music:", room.id, errs); return; }
    T = room.music; S = score(T); roomId = room.id; light = !!o.act; beat = 60 / T.bpm;
    makeButton(o.mark); hookSounds();
    ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else run(false); });
    addEventListener("pagehide", remember);
    // back from a game by the Back button (the browser's page cache): a fresh context at once, and the tune with it
    addEventListener("pageshow", (e) => { if (e.persisted) { stale = true; renew(e); run(false); } });
    // and straight away, as the room opens (also coming back from a game): wherever the browser lets sound start by
    // itself (the app, or a browser that lets this site play after a tap on an earlier page) the tune starts at once
    // (onstatechange); anywhere else the context waits and the first tap starts it (2026-12-27)
    run(false);
    addEventListener("storage", (e) => { if (e.key === KEY || e.key === SOUND) { if (allowed()) run(false); else stop(); paint(); } });
  }

  return {
    // the band itself, shared with the town's music (town-music.js): chain(c) the house output with its fader,
    // Band(c, out, tune) the players, score(tune) the worked-out loop, LEVEL the house music level
    engine: { chain, Band, score, check, LEVEL },
    boot, check, duck, isOn, rain: setRain, playing: () => !!timer, raining: () => !!rain, score: (tune) => score(tune),
    // for the samples: `secs` seconds of the rain alone into an OfflineAudioContext, at its live level
    rainRender(offline, secs, act) {
      const out = offline.createGain(); out.gain.setValueAtTime(0.0001, 0); out.gain.linearRampToValueAtTime(RAIN_LEVEL * (act ? 0.75 : 1), 0.8); out.connect(offline.destination);
      rainVoice(offline, out, secs); return offline.startRendering();
    },
    // for the samples: `secs` seconds of a tune from its start into an OfflineAudioContext, through the same chain
    render(tune, offline, secs, act) {
      const g = chain(offline), b = Band(offline, g, tune), sc = score(tune), bt = 60 / tune.bpm, lv = LEVEL * (tune.level || 1) * (act ? 0.72 : 1);
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(lv, 0.8);
      sc.ev.forEach((e) => { if (act && (e.part === "bass" || e.part === "pad")) return; const at = 0.05 + e.t * bt; if (at < secs) b.note(e, at, bt); });
      return offline.startRendering();
    },
  };
})();
