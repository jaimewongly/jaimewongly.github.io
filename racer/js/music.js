/* Toot Toot Rally: the music. Original tunes played live by the browser's synthesizer, made the same way as the
 * museum's jazz band (arcade/js/museum-music.js): no audio files at all.
 *
 * Three tunes:
 *  - race: "Windmill Garden Loop". A bouncy polka-ish romp in C at 144 beats a minute: a tin whistle tune, an
 *    accordion on the off-beats (it takes the tune in the middle part), a plucky ukulele, an oom-pah bass and light
 *    drums. 32 bars (A A' B A, about 53 s), looping with no seam.
 *    The final lap gets a little brass-and-drum-roll sting, then the tune jumps up a key (to D) and a touch faster
 *    (152), with a glockenspiel doubling the tune and a tambourine on top.
 *  - harbour: "Seaside Harbour". A breezy sea-shanty-pop in D at 138 with a lilt (swung eighths): a fiddle on the
 *    tune (stomp-and-clap shanty verses with "heave-ho" repeated notes), a concertina chopping on the off-beats, a
 *    plucky banjo-ish ukulele, an oom-pah bass, stomps and claps, a tambourine, and a soft wave swell every four bars.
 *    The whistle takes the middle part. 32 bars (A A' B A, about 56 s), looping. Same final-lap lift: the brass sting,
 *    then up a key (to E) and a touch faster (146), with the glockenspiel doubling the tune.
 *  - west: "Tumbleweed Gulch". A cheerful cowboy hoedown in G at 150, straight eighths: a fiddle on the tune, a
 *    banjo rolling on every eighth, a boom-chick bass with a guitar chop on the off-beats, clip-clop hoof percussion, a
 *    washboard scrape and a stomp; the harmonica takes the middle part (with a little bend into its long notes). 32 bars
 *    (A A' B A, about 51 s), looping. Same final-lap lift: the brass sting, then up a key (to A) and a touch faster (158),
 *    with the glockenspiel doubling the tune.
 *  - menu: a calmer, lightly swung ukulele strum with the whistle, in G at 96 (16 bars, about 40 s, loops).
 *  - results: a short podium jingle (about 7 s), then the menu tune carries on softly.
 *
 * The music sits under the game's sounds (engine, drift fizz, star chimes, boost whoosh): Jaime loves hearing the
 * drift boost, so the band is quieter than the effects and is kept out of the fizz's high band.
 * Music has its own switch in the pause menu, saved as localStorage "cozy.racer.music" ("0" = off); the game's
 * Sound switch turns it off too. It starts on the first tap or key where the browser needs one, fades in quickly,
 * stops while the page is hidden and comes back on return.
 *
 * Hooks for game.js: MUSIC.menu(), MUSIC.race(trackSong), MUSIC.finalLap(), MUSIC.hush(), MUSIC.results(), MUSIC.pause(on). */
window.MUSIC = (function () {
  "use strict";
  const KEY = "cozy.racer.music";
  const LEVEL = 0.03;   // the band's level into the house chain (see the note at render() for the measured loudness)

  // ---------- writing the tunes down ----------
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  // one bar of tune = 8 eighths: a note, "-" to hold the last note, "." for a rest
  const tune = (bars) => bars.map((bar) => {
    const out = {}; let last = null;
    bar.trim().split(/\s+/).forEach((tok, e) => {
      if (tok === "-") { if (last) last.len++; return; }
      if (tok === ".") { last = null; return; }
      last = { m: midi(tok), len: 1 }; out[e] = last;
    });
    return out;
  });
  const chords = (list) => list.map((c) => c.split("|").map((n) => { const m = /^([A-G][#b]?)(m?)$/.exec(n); return { pc: (midi(m[1] + "4") - 60 + 12) % 12, minor: !!m[2] }; }));

  const RACE = {
    bpm: 144, liftBpm: 152, swing: 0.5, race: true, root: 60,
    chords: chords([
      "C", "Am", "F", "G", "C", "Am", "Dm|G", "C",
      "C", "Am", "F", "G", "F", "G", "Em|Am", "Dm|G",
      "F", "G", "Em", "Am", "F", "G", "Am", "G",
      "C", "Am", "F", "G", "C", "Am", "Dm|G", "C",
    ]),
    lead: tune([
      "G4 C5 E5 - G5 - E5 C5", "A5 - G5 E5 - C5 E5 -", "F5 - A5 - C6 - A5 F5", "G5 - - . D5 E5 F5 -",
      "E5 G5 C6 - B5 - G5 E5", "A5 - C6 - A5 G5 E5 C5", "D5 - F5 - B4 - D5 G5", "C5 - E5 G5 C6 - . .",
      "G4 C5 E5 - G5 - E5 C5", "A5 - G5 E5 - C5 E5 -", "F5 - A5 - C6 - A5 F5", "G5 - - . D5 E5 F5 -",
      "A5 - A5 G5 F5 - A5 -", "G5 - B5 - D6 - B5 G5", "G5 - E5 - A5 - C6 -", "D6 - B5 - G5 - . .",
      "A4 C5 F5 - A5 - F5 -", "B4 D5 G5 - B5 - G5 -", "B4 E5 G5 - B5 - G5 E5", "C5 E5 A5 - C6 - A5 -",
      "C6 - A5 - F5 - A5 C6", "D6 - B5 - G5 - B5 D6", "E6 - C6 - A5 - C6 -", "D6 - - - G5 A5 B5 -",
      "G4 C5 E5 - G5 - E5 C5", "A5 - G5 E5 - C5 E5 -", "F5 - A5 - C6 - A5 F5", "G5 - - . D5 E5 F5 -",
      "E5 G5 C6 - B5 - G5 E5", "A5 - C6 - A5 G5 E5 C5", "D5 - F5 - B4 - D5 G5", "C5 - . G4 C5 - . .",
    ]),
  };
  const HARBOUR = {
    bpm: 138, liftBpm: 146, swing: 0.62, race: true, root: 62,
    chords: chords([
      "D", "Bm", "G", "A", "D", "Bm", "Em|A", "D",
      "D", "Bm", "G", "A", "G", "D", "Em|A", "D",
      "G", "A", "F#m", "Bm", "Em", "A", "G|A", "A",
      "D", "Bm", "G", "A", "D", "Bm", "Em|A", "D",
    ]),
    lead: tune([
      "D5 D5 D5 - A4 - D5 F#5", "E5 - D5 B4 - . B4 D5", "G5 G5 G5 - D5 - G5 B5", "A5 - - - E5 F#5 G5 E5",
      "F#5 F#5 A5 - F#5 - D5 F#5", "B5 - A5 F#5 - D5 B4 D5", "E5 - G5 F#5 E5 - C#5 E5", "D5 - - - - - . .",
      "D5 D5 D5 - A4 - D5 F#5", "E5 - D5 B4 - . B4 D5", "G5 G5 G5 - D5 - G5 B5", "A5 - - - E5 F#5 G5 E5",
      "B5 B5 B5 - A5 - G5 F#5", "A5 A5 A5 - F#5 - E5 D5", "E5 - F#5 G5 A5 - C#6 -", "D6 - - - A5 - . .",
      "B4 D5 G5 - G5 - F#5 G5", "A5 - C#5 - E5 - A5 -", "F#5 - A5 - C#6 - A5 F#5", "D5 - F#5 B5 - - . .",
      "G5 - E5 - B4 - E5 G5", "A5 - C#6 - E6 - C#6 A5", "B5 - A5 G5 F#5 - G5 A5", "E5 - - - A4 C#5 E5 G5",
      "D5 D5 D5 - A4 - D5 F#5", "E5 - D5 B4 - . B4 D5", "G5 G5 G5 - D5 - G5 B5", "A5 - - - E5 F#5 G5 E5",
      "F#5 F#5 A5 - F#5 - D5 F#5", "B5 - A5 F#5 - D5 B4 D5", "E5 - G5 F#5 E5 - C#5 E5", "D5 - . A4 D5 - . .",
    ]),
  };
  const WEST = {
    bpm: 150, liftBpm: 158, swing: 0.5, race: true, root: 67,
    chords: chords([
      "G", "C", "G", "D", "G", "C", "D", "G",
      "G", "C", "G", "D", "C", "G", "D", "G",
      "C", "G", "Am", "D", "C", "G", "Em|D", "D",
      "G", "C", "G", "D", "G", "C", "D", "G",
    ]),
    lead: tune([
      "B4 D5 G5 - G5 A5 B5 G5", "C6 - B5 A5 G5 - E5 G5", "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 G5 A5 -",
      "B5 - D6 - B5 A5 G5 B5", "C6 - E6 - C6 B5 A5 G5", "A5 - F#5 - D5 E5 F#5 A5", "G5 - D5 - G5 - . .",
      "B4 D5 G5 - G5 A5 B5 G5", "C6 - B5 A5 G5 - E5 G5", "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 G5 A5 -",
      "E5 G5 C6 - E6 - C6 G5", "D6 - B5 - G5 - B5 D6", "C6 - A5 - F#5 - A5 C6", "B5 - G5 - G5 - . .",
      "E5 - - G5 - - E5 -", "D5 - - B4 - - G4 -", "C5 - E5 - A5 - G5 -", "F#5 - - - D5 - - -",
      "E5 - - G5 - - C6 -", "B5 - - G5 - - D5 -", "E5 - G5 - F#5 - A5 -", "D6 - - - A5 B5 C6 -",
      "B4 D5 G5 - G5 A5 B5 G5", "C6 - B5 A5 G5 - E5 G5", "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 G5 A5 -",
      "B5 - D6 - B5 A5 G5 B5", "C6 - E6 - C6 B5 A5 G5", "A5 - F#5 - D5 E5 F#5 A5", "G5 - . D5 G5 - . .",
    ]),
  };
  const MENU = {
    bpm: 96, swing: 0.6,
    chords: chords([
      "G", "Em", "C", "D", "G", "Em", "C|D", "G",
      "G", "Em", "C", "D", "C", "D", "Am|D", "G",
    ]),
    lead: tune([
      "D5 - B4 - G4 - B4 D5", "E5 - - - D5 - B4 -", "C5 - E5 - G5 - E5 C5", "D5 - - - - - . .",
      "B4 D5 G5 - F#5 - G5 -", "E5 - G5 - B5 - G5 -", "A5 - G5 - F#5 - E5 F#5", "G5 - - - - - . .",
      "D5 - B4 - G4 - B4 D5", "E5 - - - D5 - B4 -", "C5 - E5 - G5 - E5 C5", "D5 - - - - - . .",
      "E5 - G5 - C6 - B5 A5", "B5 - A5 - F#5 - D5 -", "C5 - E5 - D5 - F#5 -", "G5 - - - - - . .",
    ]),
  };
  const RESULTS = {
    bpm: 132, swing: 0.5, once: true, then: "menu",
    chords: chords(["C", "F|G", "C", "C"]),
    lead: tune(["G4 C5 E5 G5 C6 - G5 C6", "A5 - C6 A5 B5 - D6 B5", "C6 - - - - - - -", ". . . . . . . ."]),
  };
  const SONGS = { race: RACE, harbour: HARBOUR, west: WEST, menu: MENU, results: RESULTS };

  // ---------- the band: one per tune, everything into its own bus ----------
  function Band(ctx, out, t0) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gn = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const bus = gn(0); bus.gain.setValueAtTime(0, t0); bus.gain.linearRampToValueAtTime(1, t0 + 0.25);
    // mix -> warm low-pass (kept below the drift fizz's band) -> bus, with a short slap echo for a little garden air
    const mix = gn(1), warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 4200; warm.Q.value = 0.5;
    mix.connect(warm).connect(bus); bus.connect(out);
    const send = gn(0.1), dl = ctx.createDelay(1), fb = gn(0.22), dark = ctx.createBiquadFilter();
    dl.delayTime.value = 0.21; dark.type = "lowpass"; dark.frequency.value = 2200;
    mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    let noise = null;
    const noiseBuf = () => {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      return noise;
    };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const pluckEnv = (g, t, v, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); };
    const holdEnv = (g, t, v, a, dur, rel) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * 0.75, t + Math.max(a + 0.01, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel); };

    // a tin whistle: a pure tone that scoops up into the note, with a little breath and a late vibrato
    function whistle(m, t, dur, v) {
      const f = hz(m), g = ctx.createGain(), end = t + dur + 0.12;
      holdEnv(g, t, v, 0.02, dur, 0.09); g.connect(mix);
      const o = osc("sine", f * 0.97, t, end, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.035);
      const h = gn(0.12); h.connect(g); const o2 = osc("sine", f * 2, t, end, h); o2.frequency.setValueAtTime(f * 1.94, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.035);
      if (dur > 0.25) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 5.6; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.007, t + 0.3); lfo.connect(d); d.connect(o.frequency); lfo.start(t); lfo.stop(end); }
      const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s.buffer = noiseBuf();
      bf.type = "bandpass"; bf.frequency.value = Math.min(3800, f * 2); bf.Q.value = 2; pluckEnv(bg, t, v * 0.25, 0.07);
      s.connect(bf).connect(bg).connect(mix); s.start(t, (t * 0.31) % 0.8); s.stop(t + 0.1);
    }
    // an accordion: two reeds a hair apart (the musette wobble), through a soft filter
    function accordion(notes, t, dur, v, bright) {
      const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = bright || 1700; lp.Q.value = 0.7;
      holdEnv(g, t, v, 0.014, dur, 0.06); lp.connect(g).connect(mix);
      notes.forEach((m) => { const f = hz(m); osc("sawtooth", f * 0.9965, t, t + dur + 0.08, lp); osc("sawtooth", f * 1.0035, t, t + dur + 0.08, lp); });
    }
    // a ukulele strum: short bright plucks a few milliseconds apart
    function uke(notes, t, v, up) {
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200; lp.connect(mix);
      (up ? notes.slice().reverse() : notes).forEach((m, i) => {
        const f = hz(m), st = t + i * 0.011, g = ctx.createGain(), k = ctx.createGain();
        pluckEnv(g, st, v, 0.42); g.connect(lp); osc("triangle", f, st, st + 0.45, g);
        pluckEnv(k, st, v * 0.35, 0.09); k.connect(lp); osc("square", f, st, st + 0.1, k);
      });
    }
    function bass(m, t, dur, v) {
      const f = hz(m), g = ctx.createGain(), h = ctx.createGain(), end = t + dur;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(mix); osc("triangle", f, t, end, g);
      h.gain.setValueAtTime(0.0001, t); h.gain.exponentialRampToValueAtTime(v * 0.3, t + 0.012); h.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.7); h.connect(mix); osc("sine", f * 2, t, end, h);   // an octave so phones can hear it
    }
    function glock(m, t, v) {
      const f = hz(m), g = ctx.createGain(), k = ctx.createGain();
      pluckEnv(g, t, v, 0.9); g.connect(mix); osc("sine", f, t, t + 0.95, g);
      pluckEnv(k, t, v * 0.3, 0.2); k.connect(mix); osc("sine", f * 2.76, t, t + 0.25, k);
    }
    // a little brass section for the final-lap sting: detuned saws with the filter opening up
    function brass(notes, t, dur, v) {
      const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.Q.value = 1.2;
      lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(3000, t + 0.08); lp.frequency.exponentialRampToValueAtTime(1600, t + dur);
      holdEnv(g, t, v, 0.03, dur, 0.12); lp.connect(g).connect(mix);
      notes.forEach((m) => { const f = hz(m); osc("sawtooth", f * 0.997, t, t + dur + 0.15, lp); osc("sawtooth", f * 1.003, t, t + dur + 0.15, lp); });
    }
    // a fiddle: a bowed saw, warmed by a filter, with a little bow scratch and a vibrato that blooms
    function fiddle(m, t, dur, v) {
      const f = hz(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + dur + 0.1;
      lp.type = "lowpass"; lp.frequency.value = Math.min(3400, f * 4); lp.Q.value = 0.9;
      holdEnv(g, t, v, 0.035, dur, 0.08); lp.connect(g).connect(mix);
      const o = osc("sawtooth", f, t, end, lp), o2 = osc("triangle", f * 1.002, t, end, lp);
      if (dur > 0.2) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 5.8; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.009, t + 0.25); lfo.connect(d); d.connect(o.frequency); d.connect(o2.frequency); lfo.start(t); lfo.stop(end); }
      const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s.buffer = noiseBuf();
      bf.type = "bandpass"; bf.frequency.value = Math.min(4200, f * 3); bf.Q.value = 1.5; pluckEnv(bg, t, v * 0.18, 0.05);
      s.connect(bf).connect(bg).connect(mix); s.start(t, (t * 0.23) % 0.8); s.stop(t + 0.08);
    }
    // a banjo: a bright, quick pluck with a little twang (the pitch settles a hair as the string rings)
    function banjo(m, t, v) {
      const f = hz(m), g = ctx.createGain(), k = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 3600; lp.connect(mix);
      pluckEnv(g, t, v, 0.26); g.connect(lp); const o = osc("triangle", f * 1.006, t, t + 0.3, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      pluckEnv(k, t, v * 0.5, 0.07); k.connect(lp); osc("square", f, t, t + 0.08, k);
      const h = ctx.createGain(); pluckEnv(h, t, v * 0.22, 0.12); h.connect(lp); osc("sine", f * 2, t, t + 0.14, h);
    }
    // a harmonica: two reedy squares through a soft band, a scoop up into the note and a quick warble
    function harmonica(m, t, dur, v) {
      const f = hz(m), g = ctx.createGain(), bp = ctx.createBiquadFilter(), end = t + dur + 0.1;
      bp.type = "bandpass"; bp.frequency.value = Math.min(2600, f * 2.2); bp.Q.value = 0.8;
      holdEnv(g, t, v, 0.03, dur, 0.07); bp.connect(g).connect(mix);
      const o1 = osc("square", f * 0.96, t, end, bp), o2 = osc("square", f * 1.004, t, end, bp);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.06); o2.frequency.exponentialRampToValueAtTime(f * 1.004, t + 0.06);
      if (dur > 0.2) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 6.4; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.012, t + 0.2); lfo.connect(d); d.connect(o1.frequency); d.connect(o2.frequency); lfo.start(t); lfo.stop(end); }
    }
    // the sea: a slow soft swell of filtered noise
    function swell(t, dur, v) {
      const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(); s.loop = true;
      lp.type = "lowpass"; lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.45); lp.frequency.linearRampToValueAtTime(260, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      s.connect(lp).connect(g).connect(mix); s.start(t); s.stop(t + dur + 0.05);
    }
    function hit(t, v, dec, type, f, q) {
      const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf();
      bf.type = type; bf.frequency.value = f; bf.Q.value = q || 0.7; pluckEnv(g, t, v, dec);
      s.connect(bf).connect(g).connect(mix); s.start(t, (t * 0.37) % 0.85); s.stop(t + dec + 0.05);
    }
    const drum = {
      kick(t, v) { const g = ctx.createGain(); pluckEnv(g, t, v, 0.2); g.connect(mix); const o = osc("sine", 140, t, t + 0.22, g); o.frequency.exponentialRampToValueAtTime(48, t + 0.12); },
      snare(t, v) { hit(t, v, 0.13, "bandpass", 2100, 0.6); const g = ctx.createGain(); pluckEnv(g, t, v * 0.5, 0.08); g.connect(mix); const o = osc("triangle", 210, t, t + 0.1, g); o.frequency.exponentialRampToValueAtTime(160, t + 0.08); },
      hat(t, v) { hit(t, v, 0.035, "highpass", 7500); },
      tamb(t, v) { hit(t, v, 0.07, "bandpass", 8200, 1.5); },
      shaker(t, v) { hit(t, v, 0.05, "highpass", 5200); },
      rim(t, v) { hit(t, v, 0.03, "bandpass", 1700, 3); },
      crash(t, v) { hit(t, v, 1.4, "highpass", 4500); },
      clop(t, v, hi) { const g = ctx.createGain(); pluckEnv(g, t, v, 0.045); g.connect(mix); const o = osc("sine", hi ? 1250 : 880, t, t + 0.06, g); o.frequency.exponentialRampToValueAtTime(hi ? 900 : 640, t + 0.04); hit(t, v * 0.5, 0.025, "bandpass", hi ? 2400 : 1700, 4); },
      scrape(t, v) { hit(t, v, 0.06, "bandpass", 3600, 2.2); },
      clap(t, v) { hit(t, v * 0.8, 0.02, "bandpass", 1400, 0.9); hit(t + 0.012, v * 0.7, 0.02, "bandpass", 1500, 0.9); hit(t + 0.024, v, 0.11, "bandpass", 1300, 0.8); },
    };
    function close(t) {
      bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0, t + 0.2);
      if (!(window.OfflineAudioContext && ctx instanceof OfflineAudioContext)) setTimeout(() => { try { bus.disconnect(); } catch (e) { /* gone */ } }, 1500);
    }
    return { whistle, accordion, uke, bass, glock, brass, fiddle, banjo, harmonica, swell, drum, close, ctx, mix, osc, holdEnv, pluckEnv, noiseBuf };   // the raw parts too, for songs in their own files
  }

  // chord helpers: the triad in a range, the bass root low
  const triad = (c, lo) => { const ns = [0, c.minor ? 3 : 4, 7].map((i) => c.pc + i); let s = 0; while (ns[0] + s < lo) s += 12; while (ns[0] + s >= lo + 12) s -= 12; return ns.map((m) => m + s); };
  const low = (pc) => { let m = 36 + pc; if (m < 40) m += 12; return m; };   // E2 to D#3

  // ---------- what each tune plays on one sixteenth (s = 0..15 of the bar) ----------
  function playRace(B, bar, s, t, sx, lift, crash) {
    const nb = RACE.chords.length, b = bar % nb, half = s < 8 ? 0 : 1, cs = RACE.chords[b], c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor }, ST = sx;
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    // oom-pah: the bass on beats 1 and 3, the accordion on 2 and 4, ukulele chops on every "and"
    if (s === 0) bass(low(ch.pc), 0.2);
    if (s === 8) bass(low(ch.pc) + 7, 0.2);
    if (lift && (s === 6 || s === 14)) bass(low(ch.pc) + 12, 0.1);
    if (s === 4 || s === 12) B.accordion(triad(ch, 57), t, ST * 1.6, bridge ? 0.022 : 0.03);
    if (s % 4 === 2) B.uke(triad(ch, 62), t, bridge ? 0.05 : 0.035, s % 8 === 6);
    // drums
    if (s === 0 || s === 8 || (lift && s === 10)) B.drum.kick(t, 0.32);
    if (fill && s >= 10) { if (s === 10 || s === 12 || s === 14 || s === 15) B.drum.snare(t, 0.1 + (s - 10) * 0.015); }
    else if (s === 4 || s === 12) B.drum.snare(t, 0.12);
    if (s % 4 === 2) B.drum.hat(t, 0.05); else if (s % 4 === 0) B.drum.hat(t, 0.025);
    if (lift && s % 2) B.drum.tamb(t, 0.022);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the whistle, the accordion in the middle part; the glockenspiel joins it on the final lap
    if (s % 2 === 0) {
      const n = RACE.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * ST * 2 * 0.92;
      if (bridge) B.accordion([m], t, dur, 0.05, 2400); else B.whistle(m, t, dur, 0.085);
      if (lift) B.glock(m + 12, t, 0.03);
    }
    function bass(m, d) { B.bass(m, t, d, 0.2); }
  }
  function playHarbour(B, bar, s, t, sx, lift, crash) {
    const nb = HARBOUR.chords.length, b = bar % nb, cs = HARBOUR.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    // oom-pah bass, the concertina chopping on the off-beats, a banjo-ish uke on the "and"s
    if (s === 0) B.bass(low(ch.pc), t, 0.22, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.22, 0.19);
    if (s === 14 && !fill) B.bass(low(ch.pc) + (lift ? 12 : 4 + (ch.minor ? -1 : 0)), t, 0.12, 0.13);
    if (s === 4 || s === 12) B.accordion(triad(ch, 57), t, sx * 1.3, bridge ? 0.026 : 0.034);
    if (s === 6 || s === 14) B.accordion(triad(ch, 57), t, sx * 0.8, 0.018);
    if (s % 4 === 2) B.uke(triad(ch, 64), t, bridge ? 0.045 : 0.032, s % 8 === 6);
    // stomps on 1 and 3, claps on 2 and 4, a tambourine on the lilt
    if (s === 0 || s === 8) B.drum.kick(t, 0.34);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.16 : 0.12);
    if (fill && (s === 13 || s === 14 || s === 15)) B.drum.snare(t, 0.06 + (s - 13) * 0.02);
    if (s % 4 === 2) B.drum.tamb(t, lift ? 0.04 : 0.03); else if (s % 2 === 0) B.drum.shaker(t, 0.018);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (s === 0 && b % 4 === 0) B.swell(t, sx * 30, 0.03);   // the sea breathing under the band
    if (s % 2 === 0) {
      const n = HARBOUR.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (bridge) { B.whistle(m, t, dur, 0.08); B.accordion([m - 12], t, dur, 0.022, 1800); }
      else B.fiddle(m, t, dur, 0.06);
      if (lift) B.glock(m + 12, t, 0.03);
    }
  }
  function playWest(B, bar, s, t, sx, lift, crash) {
    const nb = WEST.chords.length, b = bar % nb, cs = WEST.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    // boom-chick: the bass on 1 and 3 (root, then the fifth), a guitar chop on 2 and 4
    if (s === 0) B.bass(low(ch.pc), t, 0.2, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.2);
    if (s === 14 && !fill) B.bass(low(ch.pc) + (lift ? 12 : 5), t, 0.1, 0.12);
    if (s === 4 || s === 12) B.uke(triad(ch, 59).concat([triad(ch, 59)[0] + 12]), t, bridge ? 0.04 : 0.034, false);
    // the banjo rolls on every eighth: root, third, fifth, octave... (softer under the harmonica)
    if (s % 2 === 0) { const tr = triad(ch, 62), roll = [tr[0], tr[1], tr[2], tr[0] + 12, tr[2], tr[1], tr[0] + 12, tr[2]]; B.banjo(roll[s / 2], t, bridge ? 0.022 : 0.034); }
    // clip-clop hooves, a stomp on 1 and 3, a washboard scrape on the off-beats
    if (s === 0 || s === 8) B.drum.kick(t, 0.3);
    if (s % 4 === 0) B.drum.clop(t, 0.05, true); else if (s % 4 === 3) B.drum.clop(t, 0.04, false);
    if (s === 4 || s === 12) B.drum.snare(t, fill && s === 12 ? 0.11 : 0.08);
    if (s % 4 === 2) B.drum.scrape(t, 0.035);
    if (fill && s >= 13) B.drum.snare(t, 0.05 + (s - 13) * 0.02);
    if (lift && s % 2) B.drum.tamb(t, 0.022);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (s % 2 === 0) {
      const n = WEST.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (bridge) B.harmonica(m, t, dur, 0.056); else B.fiddle(m, t, dur, 0.066);
      if (lift) B.glock(m + 12, t, 0.03);
    }
  }
  function playMenu(B, bar, s, t, sx) {
    const b = bar % MENU.chords.length, cs = MENU.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    if (s === 0) B.bass(low(c.pc), t, 0.5, 0.15);
    if (s === 8) B.bass(low(c.pc) + 7, t, 0.5, 0.13);
    // strum: down, down-up, up-down-up
    if ([0, 4, 6, 10, 12, 14].includes(s)) B.uke(triad(c, 60).concat([triad(c, 60)[0] + 12]), t, s === 0 ? 0.045 : 0.032, s === 6 || s === 10 || s === 14);
    if (s === 0) B.drum.kick(t, 0.16);
    if (s === 4 || s === 12) B.drum.rim(t, 0.05);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 === 2 ? 0.03 : 0.018);
    if (s % 2 === 0) { const n = MENU.lead[b][s / 2]; if (n) B.whistle(n.m, t, n.len * sx * 2 * 0.9, 0.07); }
  }
  function playResults(B, bar, s, t, sx) {
    const cs = RESULTS.chords[bar], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    if (bar < 2) {
      if (s === 0) B.bass(low(c.pc), t, 0.2, 0.2);
      if (s === 8) B.bass(low(c.pc) + 7, t, 0.2, 0.2);
      if (s === 4 || s === 12) B.accordion(triad(c, 57), t, sx * 1.6, 0.03);
      if (s === 0 || s === 8) B.drum.kick(t, 0.3);
      if (s === 4 || s === 12 || (bar === 1 && s >= 12)) B.drum.snare(t, 0.11);
      if (s % 4 === 2) B.drum.hat(t, 0.045);
    }
    if (bar === 2 && s === 0) {   // the big last chord
      B.drum.kick(t, 0.34); B.drum.crash(t, 0.1); B.bass(low(c.pc), t, sx * 14, 0.2);
      B.accordion(triad(c, 57).concat([triad(c, 57)[0] + 12]), t, sx * 15, 0.035); B.uke(triad(c, 62), t, 0.06, false);
    }
    if (s % 2 === 0) {
      const n = RESULTS.lead[bar][s / 2]; if (!n) return;
      const dur = n.len * sx * 2 * 0.92;
      B.whistle(n.m, t, dur, 0.085); B.glock(n.m + 12, t, 0.035);
      if (bar < 2) B.accordion([n.m - 12], t, dur, 0.03, 2000);
    }
  }
  // the final-lap sting: one bar of a brass "da-da-da-daaa" over a drum roll, in the new key
  function playSting(B, s, t, sx, home) {
    const k = 2, root = (home || 60) + k, pc = (root + 7) % 12;
    if (s === 0) { B.drum.kick(t, 0.3); B.bass(low(pc), t, sx * 5, 0.2); }
    if (s === 6) B.bass(low(pc), t, sx * 9, 0.2);
    B.drum.snare(t, 0.035 + s * 0.006);
    if (s === 0) B.brass([root - 5], t, sx * 1.6, 0.04);
    if (s === 2) B.brass([root], t, sx * 1.6, 0.04);
    if (s === 4) B.brass([root + 4], t, sx * 1.6, 0.042);
    if (s === 6) { B.brass([root + 7, root + 4, root], t, sx * 9.5, 0.04); B.whistle(root + 19, t, sx * 9.5, 0.06); }
  }

  // ---------- the deck: keeps time and plays the current tune (live, or into an offline render) ----------
  function Deck(ctx, out) {
    let song = null, band = null, n = 0, next = 0, lift = false, sting = 0, crash = false, rate = 1, rateTo = 1;
    const bpm = () => (song.race && lift ? song.liftBpm : song.bpm) * rate;
    // the Sleepy Cloud: the band slows to a drowsy tempo (and back), with a little music-box lullaby over the top
    function slow(on, t) {
      rateTo = on ? 0.8 : 1;
      if (on && band && song) { const r = (song.root || 60) + 12; [[12, 0], [7, 0.22], [4, 0.44], [0, 0.66], [7, 1.0], [0, 1.25]].forEach(([d, at]) => band.glock(r + d, t + at, 0.05)); band.whistle(r + 7, t + 0.05, 0.6, 0.03); }
    }
    function set(id, t) {
      if (band) band.close(t);
      song = SONGS[id] || null; band = song ? Band(ctx, out, t) : null; n = 0; next = t; lift = false; sting = 0; crash = false; rate = rateTo = 1;
    }
    function finalLap(t) {
      if (!song || !song.race || lift) return;
      lift = true; sting = 16; crash = true; next = Math.max(next, t);
    }
    function play(until) {
      while (song && next < until) {
        rate += (rateTo - rate) * 0.22;   // eases over about a beat
        const sx = 60 / bpm() / 4, s = n % 16, bar = Math.floor(n / 16);
        const t = next + (s % 4 === 2 ? (song.swing - 0.5) * sx * 4 : 0);
        if (sting) { playSting(band, 16 - sting, t, sx, song.root); sting--; next += sx; if (!sting) n = 0; continue; }
        if (song.race) { (song.play || (song === HARBOUR ? playHarbour : song === WEST ? playWest : playRace))(band, bar, s, t, sx, lift, crash); if (s === 0) crash = false; }   // song.play: a tune from its own file (MUSIC.add)
        else if (song === MENU) playMenu(band, bar, s, t, sx);
        else playResults(band, bar, s, t, sx);
        next += sx; n++;
        const len = song.chords.length * 16;
        if (n >= len) { if (song.once) { set(song.then, next); continue; } n = 0; }
      }
    }
    // after a rest, carry on from the top of the bar the tune stopped in
    function rewind(t) { if (!sting) n -= n % 16; next = t; if (band) { band.close(t); band = Band(ctx, out, t); } }
    function close(t) { if (band) band.close(t); band = null; song = null; }
    return { set, finalLap, play, rewind, close, slow, get song() { return song; }, get id() { for (const k in SONGS) if (SONGS[k] === song) return k; return null; } };
  }

  // the house output chain: a gentle compressor, then a safety limiter (the style guide's outChain)
  function chain(ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const g = ctx.createGain(); g.gain.value = 0;
    // the tunnel muffle (MUSIC.muffle): a low-pass that closes down, and a short echo that opens up; both off normally
    const mf = ctx.createBiquadFilter(); mf.type = "lowpass"; mf.frequency.value = 18000; mf.Q.value = 0.7;
    const es = ctx.createGain(), ed = ctx.createDelay(1), efb = ctx.createGain(); es.gain.value = 0; ed.delayTime.value = 0.17; efb.gain.value = 0.38;
    g.connect(mf).connect(comp).connect(lim).connect(ctx.destination);
    mf.connect(es).connect(ed).connect(efb).connect(ed); efb.connect(comp);
    g.muffle = (on, t) => {
      mf.frequency.cancelScheduledValues(t); mf.frequency.setValueAtTime(mf.frequency.value, t); mf.frequency.exponentialRampToValueAtTime(on ? 900 : 18000, t + (on ? 0.5 : 0.35));
      es.gain.cancelScheduledValues(t); es.gain.setValueAtTime(es.gain.value, t); es.gain.linearRampToValueAtTime(on ? 0.5 : 0, t + 0.4);
    };
    return g;
  }

  // ---------- live playback ----------
  let ac = null, gain = null, deck = null, timer = null, want = null, paused = false, woken = false, muffled = false;
  const soundOn = () => !window.SND || SND.on !== false;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  const allowed = () => isOn() && soundOn() && !document.hidden && !paused;
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      ac.__born = performance.now(); gain = null; deck = null; if (timer) { clearInterval(timer); timer = null; }   // a closed context's band (and its timer) went with it
      ac.onstatechange = () => { if (ac && ac.state === "running") start(); };
    }
    return ac;
  }
  function tick() { if (deck && ac) deck.play(ac.currentTime + 0.35); }
  // starts once the audio is really running; inside a real tap (force) it is set going even while the phone is still
  // waking its speaker, so the first note and the fade wait with the clock and sound the moment audio runs
  function start(force) {
    if (timer || !want || !ac || !allowed() || (ac.state !== "running" && !(force && ac.state === "suspended"))) return;
    if (!gain) { gain = chain(ac); deck = Deck(ac, gain); if (muffled) gain.muffle(true, ac.currentTime); }
    const t = ac.currentTime + 0.03;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(LEVEL, t);
    if (deck.id !== want) deck.set(want, t); else deck.rewind(t);
    tick(); timer = setInterval(tick, 80);
  }
  function run(force) {
    if (!want || !allowed()) return;
    const c = ctx(); if (!c) return;
    if (c.state !== "running") { try { const p = c.resume(); if (p && p.then) p.then(() => start(), () => {}); } catch (e) { /* the next tap tries again */ } }
    start(force);
  }
  function stop() {
    if (!timer) return;
    clearInterval(timer); timer = null;
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
  }
  // switch tunes: straight over if it's playing, otherwise it waits for the next chance to play
  function go(id) {
    want = id; paused = false;   // a new screen is never paused (Menu from the pause card)
    if (timer && deck && ac) { if (deck.id !== id) deck.set(id, ac.currentTime + 0.05); return; }
    if (deck && ac && deck.id !== id) deck.close(ac.currentTime);
    run(false);
  }
  // every tap or key wakes the audio where the browser needs one (and after a phone has put it to sleep).
  // Older iPhones also want a sound begun inside the tap itself, so a silent one is.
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
    if (timer) { clearInterval(timer); timer = null; }
    ac = null; gain = null; deck = null; woken = false;
    stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
    return true;
  }
  const wake = (e) => {
    if (!want || !allowed()) return;
    renew(e);
    run(true);
    if (!woken && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); woken = ac.state === "running"; } catch (e) { /* no matter */ } }
  };
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else run(false); });

  // the switches: Music in the pause menu (and the menu), and the game's own Sound switch turns it off too
  function syncBoxes() { ["mus", "mus2"].forEach((id) => { const b = document.getElementById(id); if (b) b.checked = isOn(); }); }
  function setOn(v) {
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { /* private mode: just for now */ }
    syncBoxes(); if (v) run(true); else stop();
  }
  ["mus", "mus2"].forEach((id) => { const b = document.getElementById(id); if (b) b.addEventListener("change", (e) => setOn(e.target.checked)); });
  ["snd", "snd2"].forEach((id) => { const b = document.getElementById(id); if (b) b.addEventListener("change", (e) => { if (e.target.checked) setTimeout(() => run(true), 0); else stop(); }); });
  syncBoxes();

  return {
    KEY, isOn, setOn,
    menu() { go("menu"); },
    race(id) { go(SONGS[id] && SONGS[id].race ? id : "race"); },   // each track has its own tune (track.song)
    results() { go("results"); },
    finalLap() { if (SONGS[want] && SONGS[want].race && deck && ac) deck.finalLap(timer ? ac.currentTime + 0.05 : 0); },
    hush() { want = null; paused = false; stop(); if (muffled) { muffled = false; if (gain && ac) gain.muffle(false, ac.currentTime); } if (deck && ac) deck.close(ac.currentTime + 0.3); },
    pause(on) { paused = !!on; if (paused) stop(); else run(true); },
    playing: () => !!timer,
    // a tune kept in its own file (js/music-mountain.js...): MUSIC.add(id, song), where song has bpm, liftBpm, swing,
    // root, chords, race: true and play(B, bar, s, t, sx, lift, crash) like the tunes here. MUSIC.util has the helpers.
    add(id, song) { SONGS[id] = song; },
    util: { tune, chords, triad, low },
    // inside a tunnel: the band sounds muffled and a little echoey (eased in and out)
    // the Sleepy Cloud on you: true slows the music and plays the lullaby (returns false if no music is playing)
    doze(on) { if (!timer || !deck || !ac) return false; deck.slow(!!on, ac.currentTime + 0.05); return true; },
    muffle(on) { on = !!on; if (on === muffled) return; muffled = on; if (gain && ac) gain.muffle(on, ac.currentTime); },
    get tune() { return timer && deck ? deck.id : null; },
    // for the sample: plays a list of [tune, seconds] into an OfflineAudioContext through the same house chain;
    // "lift" as a tune name means the final-lap sting and key change. Measured on the sample: the race tune is about
    // -41 average and -34 at its loudest 100 ms, under the drift fizz and boost whoosh (see racer-music notes).
    render(offline, plan) {
      const g = chain(offline); g.gain.value = LEVEL; const d = Deck(offline, g);
      let t = 0.05;
      plan.forEach(([id, secs]) => { if (id === "lift") d.finalLap(t); else if (id === "muffle" || id === "open") g.muffle(id === "muffle", t); else d.set(id, t); d.play(t + secs); t += secs; });   // "muffle"/"open": the tunnel
      return offline.startRendering();
    },
  };
})();
