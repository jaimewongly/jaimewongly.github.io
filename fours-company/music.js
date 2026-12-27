/* Four's Company: the jazz club's background music. An original late-night lounge tune played live by the browser's
 * synthesizer, made the same way as the museum's jazz band (arcade/js/museum-music.js): no audio files at all.
 *
 * The band on the bandstand: an upright bass walking in quarter notes, a warm piano comping on ii-V-I changes, brushes
 * on the snare with a soft ride cymbal swinging over them and the hi-hat on 2 and 4, and now and then a vibraphone
 * phrase. 104 beats a minute, swung, in F. The song is 32 bars (A A B A, about 74 s): the A sections are ii-V-I in F,
 * the B section moves through D minor and B flat. The first time round the bass plays a slow two-feel in the opening
 * eight bars and the vibes stay out of the bridge; the second time round the piano comps differently, the vibes make
 * up their own answers and the bass walks all the way, so the whole loop is about two and a half minutes before
 * anything repeats exactly. It loops with no seam.
 *
 * Lenteja sings too (Jaime, 2026-12-27: "like an Animal Crossing sort of warbled voice"): a little scat babble, "doo-bee
 * ba-da", made by our own synth voice: a buzzy oscillator through three formant filters that glide between ah, oo, ee
 * and oh, each syllable with its own quick swell, a scoop into the note, a light vibrato and a wobble. She sings a
 * two-bar phrase on the chords four times in each 150 s loop and rests in between, so it never gets tiring. While she
 * sings she bobs in time and little notes float up from her.
 *
 * Music has its own switch (the note button by the sound button), saved as localStorage "fours-company-music"
 * ("off" = off); it covers Lenteja's singing too. The game's Sound switch turns it off as well. It starts on the first
 * tap or key wherever the browser needs one, fades in, stops while the page is hidden and comes back on return. It sits
 * well under the game's sounds: it dips for a moment when a group is found, and fades right out under the Jazz Club
 * Ta-Da win, coming back gently once the win has played. Lenteja's tapping and the drifting notes keep the band's
 * tempo, and rest while it's off.
 *
 * Hooks for game.js: FOURS_MUSIC.duck(), .win(), .setOn(v), .soundChanged(on), .render(offline, secs). */
window.FOURS_MUSIC = (function () {
  "use strict";
  const KEY = "fours-company-music", SOUND_KEY = "fours-company-sound";
  const BPM = 104, BEAT = 60 / BPM, SWING = 0.64;   // the off-beat eighth lands at 64% of the beat
  const LEVEL = 0.03;   // the band's level into the house chain (measured on fours-jazz.wav, see the report): well under the game's sounds

  // ---------- the song ----------
  const PC = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const Q = {
    maj9: { v: [4, 7, 11, 14], t: [0, 4, 7, 11] },
    6: { v: [4, 7, 9, 14], t: [0, 4, 7, 9] },
    m9: { v: [3, 7, 10, 14], t: [0, 3, 7, 10] },
    13: { v: [10, 14, 16, 21], t: [0, 4, 7, 10] },
    "7b9": { v: [4, 10, 13, 19], t: [0, 4, 7, 10] },
    m7b5: { v: [3, 6, 10, 15], t: [0, 3, 6, 10] },
  };
  const bars = (list) => list.map((s) => s.split("|").map((c) => { const [r, q] = c.split(" "); return { pc: PC[r], q: Q[q] }; }));
  // A: ii-V-I in F with a turnaround; B: over to D minor, then B flat and back round to C
  const A1 = ["G m9", "C 13", "F maj9", "D 7b9", "G m9", "C 13", "F 6|D 7b9", "G m9|C 13"];
  const A2 = ["G m9", "C 13", "F maj9", "D 7b9", "G m9", "C 13", "F 6", "E m7b5|A 7b9"];
  const B = ["D m9", "G 13", "C m9", "F 13", "Bb maj9", "Eb 13", "A m9|D 7b9", "G m9|C 13"];
  const SONG = bars([...A1, ...A2, ...B, ...A1]);
  const NB = SONG.length, CYCLE = NB * 4 * 2;   // two choruses, in beats

  // a small steady dice, so the made-up parts are the same every time round (the loop stays seamless)
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };
  const chordAt = (bar, beat) => { const b = SONG[bar % NB]; return b[b.length > 1 && beat >= 2 ? 1 : 0]; };
  const near = (pc, to, lo = 33, hi = 50) => { let m = pc + 12 * Math.round((to - pc) / 12); while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
  const voicing = (c) => { const n = c.q.v.map((i) => c.pc + i); let s = 0; while (n[0] + s < 52) s += 12; while (n[0] + s > 62) s -= 12; return n.map((m) => m + s); };

  // the bass for one bar: [beat, note, beats long]; a two-feel, or a walk that leans into the next chord by a half step
  function bassBar(bar, chorus, two) {
    const c1 = chordAt(bar, 0), c2 = chordAt(bar, 2), nx = chordAt(bar + 1, 0), seed = bar * 7 + chorus * 131;
    const r1 = near(c1.pc, 41);
    if (two) return [[0, r1, 2], [2, c2 === c1 ? r1 + 7 : near(c2.pc, r1), 2]];
    const T = c1.q.t, b1 = r1 + (dice(seed) < 0.5 ? T[1] : T[2]);
    let b2 = c2 !== c1 ? near(c2.pc, b1) : r1 + (dice(seed + 1) < 0.5 ? T[2] : T[3]);
    if (b2 === b1) b2 = r1 + T[3];
    const target = near(nx.pc, b2), app = target + (dice(seed + 2) < 0.65 ? -1 : 1);
    return [[0, r1, 1], [1, b1, 1], [2, b2, 1], [3, app, 1]];
  }
  // the piano's rhythm for one bar: [eighth, length in eighths, which chord]
  function compBar(bar, chorus) {
    const b = SONG[bar]; if (b.length > 1) return [[0, 3, 0], [4, 3, 1]];
    const d = dice(bar * 3 + chorus * 17);
    if (d < 0.3) return [[0, 3, 0], [3, 4, 0]];          // the Charleston: 1, and-of-2
    if (d < 0.55) return [[1, 2, 0], [5, 3, 0]];         // pushed: and-of-1, and-of-3
    if (d < 0.8) return [[0, 6, 0]];                     // one long chord
    return [[3, 2, 0], [6, 2, 0]];                       // late: and-of-2, 4
  }

  // Lenteja's phrases: two bars each, starting on these bars of each chorus (chorus 0 and 1); she rests otherwise
  const SING = [[8, 24], [0, 16]];
  const sings = (bar, chorus) => SING[chorus].some((s) => bar === s || bar === s + 1);
  // her two-bar phrase: [eighth (0-15), note, eighths long, syllable], on the chord tones, a few rhythms to pick from
  const RHY = [
    [[0, 2], [2, 1], [3, 1], [4, 3], [8, 1], [9, 1], [10, 2], [12, 4]],
    [[1, 1], [2, 1], [3, 2], [5, 3], [8, 2], [10, 1], [11, 1], [12, 4]],
    [[0, 1], [1, 1], [2, 2], [4, 1], [5, 3], [9, 1], [10, 1], [11, 1], [12, 3]],
    [[0, 3], [3, 1], [4, 2], [6, 2], [8, 1], [9, 1], [10, 1], [11, 1], [12, 4]],
  ];
  const SYL = [["d", "oo"], ["b", "ee"], ["b", "a"], ["d", "a"], ["d", "oh"], ["w", "ah"], ["d", "ee"], ["b", "oo"]];
  function singPhrase(start, chorus) {
    const seed = start * 13 + chorus * 71, r = RHY[Math.floor(dice(seed) * RHY.length)], out = [];
    let last = 72 + Math.floor(dice(seed + 1) * 5), dir = dice(seed + 2) < 0.5 ? 1 : -1;
    r.forEach(([e, len], i) => {
      const bar = start + (e >> 3), c = chordAt(bar, (e % 8) >> 1);
      const pool = []; for (let m = 67; m <= 81; m++) if (c.q.t.indexOf(((m - c.pc) % 12 + 12) % 12) >= 0 || (e % 2 && [2, 9].indexOf(((m - c.pc) % 12 + 12) % 12) >= 0)) pool.push(m);
      if (dice(seed + 5 + i) < 0.25) dir = -dir;
      let best = pool[0], bd = 1e9; pool.forEach((m) => { const d = Math.abs(m - (last + dir * 2)); if (m !== last && d < bd) { bd = d; best = m; } });
      if (best >= 79) dir = -1; else if (best <= 69) dir = 1;
      const s = i === r.length - 1 ? ["d", "ah"] : SYL[Math.floor(dice(seed + 20 + i) * SYL.length)];
      out.push([e, best, len, s]); last = best;
    });
    return out;
  }
  // the vibes: a little figure at the start of some A phrases; the second chorus makes up an answer too.
  // They stay out of Lenteja's way.
  const PHR = [[[1, 74, 1], [2, 77, 1], [3, 81, 3], [6, 79, 2]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]], [[1, 72, 1], [2, 74, 1], [3, 76, 1], [4, 79, 4]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]]];
  function vibesBar(bar, chorus) {
    if (sings(bar, chorus)) return [];
    const inB = bar >= 16 && bar < 24, k = bar % 8;
    if (!chorus && inB) return [];
    if (k === 1) return PHR[(bar >> 3) % 2 ? 2 : 0];
    if (k === 2) return PHR[(bar >> 3) % 2 ? 3 : 1];
    if (!chorus || (k !== 5 && k !== 6)) return [];
    // made up: chord tones, stepping up or down
    const c = chordAt(bar, 0), pool = c.q.v.map((i) => c.pc + i).concat([c.pc + 12]).map((m) => { while (m < 69) m += 12; while (m > 84) m -= 12; return m; }).sort((p, q) => p - q);
    const seed = bar * 11 + 5, n = 2 + Math.floor(dice(seed) * 3), out = [];
    let e = dice(seed + 1) < 0.5 ? 0 : 1, j = Math.floor(dice(seed + 2) * pool.length);
    for (let i = 0; i < n && e < 8; i++) {
      const len = i === n - 1 ? 8 - e : 1 + Math.floor(dice(seed + 3 + i) * 2);
      out.push([e, pool[j], Math.max(1, Math.min(len, 8 - e))]);
      e += len; j = Math.max(0, Math.min(pool.length - 1, j + (dice(seed + 9 + i) < 0.5 ? -1 : 1)));
    }
    return out;
  }

  // ---------- the house chain: a gentle compressor and a limiter, like the game's own output ----------
  function chain(c) {
    const g = c.createGain(); g.gain.value = 0;
    const duck = c.createGain(); duck.gain.value = 1;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    g.connect(duck).connect(comp).connect(lim).connect(c.destination);
    g.duck = duck;
    return g;
  }

  // ---------- the band ----------
  function Band(ctx, out, onSing) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const pan = (p) => { if (!ctx.createStereoPanner) return gainNode(1); const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
    const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    // mix -> warm low-pass -> out, with a short, dark club echo
    const mix = gainNode(1), warm = filt("lowpass", 5200, 0.5); mix.connect(warm).connect(out);
    const send = gainNode(0.14), dl = ctx.createDelay(1), fb = gainNode(0.26), dark = filt("lowpass", 2000);
    dl.delayTime.value = 0.21; mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    const busBass = pan(0), busPiano = pan(-0.22), busDrums = pan(0.16), busVoice = pan(0.05);
    [busBass, busPiano, busDrums, busVoice].forEach((b) => b.connect(mix));
    // the vibraphone's motor: a slow wobble on its own bus
    const vib = gainNode(0.72), lfo = ctx.createOscillator(), amt = gainNode(0.28); lfo.frequency.value = 4.4; lfo.connect(amt).connect(vib.gain); lfo.start();
    const vibPan = pan(0.28); vib.connect(vibPan).connect(mix);
    let noise = null;
    const hiss = (t, len, to) => {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 11; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(t, (t * 0.37) % 0.9); s.stop(t + len + 0.05);
    };

    // the upright bass: a plucked string, bright at the pluck and warming as it rings, an octave on top for phones
    function bassNote(m, t, dur) {
      const f = hz(m), v = 0.17, end = t + dur + 0.12, g = ctx.createGain(), lp = filt("lowpass", 1500, 1.2), sub = gainNode(0.75), oct = gainNode(0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.16);
      g.gain.exponentialRampToValueAtTime(v * 0.25, t + Math.max(0.17, dur)); g.gain.exponentialRampToValueAtTime(0.0001, end);
      lp.frequency.setValueAtTime(1700, t); lp.frequency.exponentialRampToValueAtTime(560, t + 0.22);
      osc("sawtooth", f, t, end, lp); lp.connect(g); osc("sine", f, t, end, sub); sub.connect(g); osc("sine", f * 2, t, end, oct); oct.connect(g); g.connect(busBass);
      const th = ctx.createGain(), c = filt("bandpass", 1000, 1.5); env(th, t, v * 0.25, 0.002, 0.05); hiss(t, 0.06, c); c.connect(th).connect(busBass);   // the finger
    }
    // the piano: a few ringing partials, bright first and mellowing
    function pianoNote(m, t, dur, v) {
      const f = hz(m), ring = Math.min(2.2, dur + 0.4);
      [[1, 1], [2, 0.4], [3, 0.14], [4, 0.06]].forEach(([k, a]) => {
        const g = ctx.createGain(), len = Math.min(ring, 1.8 / k + 0.15);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(v * a * 0.3, t + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc(k === 1 ? "triangle" : "sine", f * k * (k > 1 ? 1.0015 : 1), t, t + len, g); g.connect(busPiano);
      });
    }
    // the vibraphone: a soft mallet with a long ring
    function vibesNote(m, t, dur) {
      const f = hz(m), ring = Math.max(1.3, dur + 0.9), g = ctx.createGain(), k = ctx.createGain();
      env(g, t, 0.07, 0.004, ring); g.connect(vib); osc("sine", f, t, t + ring, g);
      env(k, t, 0.016, 0.003, 0.22); k.connect(vib); osc("sine", f * 4, t, t + 0.28, k);
    }
    // the drums: a soft ride cymbal, the hi-hat's foot, the brushes
    const metal = [2047, 2963, 3891, 5340];
    function ride(t, v) {
      const g = ctx.createGain(), bp = filt("bandpass", 7000, 0.6), hp = filt("highpass", 3800);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(v * 0.25, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      metal.forEach((f) => osc("square", f, t, t + 0.85, bp)); bp.connect(hp).connect(g).connect(busDrums);
    }
    function hat(t, v) { const g = ctx.createGain(), hp = filt("highpass", 7000); env(g, t, v, 0.002, 0.05); hiss(t, 0.07, hp); hp.connect(g).connect(busDrums); }
    function brush(t, v, len, tap) { const g = ctx.createGain(), bp = filt("bandpass", 3600, 0.6); env(g, t, v, tap ? 0.003 : 0.08, len); hiss(t, len, bp); bp.connect(g).connect(busDrums); }

    // Lenteja's voice: a buzzy source (a sawtooth and a soft square a hair apart) through three formant band-passes
    // that glide to each syllable's vowel; each syllable swells in and out, scoops up into its note, has a light
    // vibrato and a little wobble; the consonant is a tiny dip and a soft puff
    const VOWEL = { ah: [880, 1300, 2900], a: [820, 1400, 2800], oo: [380, 900, 2600], oh: [540, 940, 2700], ee: [360, 2400, 3200] };
    function phrase(notes, t0) {
      const first = t0 + notes[0][0], lastN = notes[notes.length - 1], end = t0 + lastN[0] + lastN[1] + 0.25;
      const src = ctx.createOscillator(), src2 = ctx.createOscillator(), mix2 = gainNode(0.4); src.type = "sawtooth"; src2.type = "square";
      const vibr = ctx.createOscillator(), vdep = ctx.createGain(); vibr.frequency.value = 6.2; vibr.connect(vdep); vdep.connect(src.frequency); vdep.connect(src2.frequency);
      const wob = ctx.createOscillator(), wdep = ctx.createGain(); wob.frequency.value = 2.3; wob.connect(wdep); wdep.connect(src.detune); wdep.connect(src2.detune); wdep.gain.value = 14;
      const amp = ctx.createGain(); amp.gain.setValueAtTime(0.0001, t0);
      const F = [0, 1, 2].map((i) => { const b = filt("bandpass", VOWEL.oo[i], [7, 9, 10][i]); const g = gainNode([1, 0.6, 0.25][i]); src.connect(b); src2.connect(mix2); mix2.connect(b); b.connect(g).connect(amp); return b; });
      const air = filt("highshelf", 3000); air.gain.value = -6; amp.connect(air).connect(busVoice);
      const V = 0.36;
      notes.forEach(([at, dur, m, syl]) => {
        const t = t0 + at, f = hz(m), vow = VOWEL[syl[1]] || VOWEL.ah, hold = Math.max(0.09, dur * 0.82);
        [src, src2].forEach((o, k) => { const ff = f * (k ? 1.004 : 1); o.frequency.setValueAtTime(ff * 0.94, t); o.frequency.exponentialRampToValueAtTime(ff, t + 0.045); });
        vdep.gain.setValueAtTime(0, t); vdep.gain.linearRampToValueAtTime(f * (dur > 0.3 ? 0.022 : 0.01), t + Math.min(0.25, dur * 0.6));
        F.forEach((b, i) => { b.frequency.setTargetAtTime(vow[i] * (syl[0] === "b" ? 0.8 : 1), t, 0.012); b.frequency.setTargetAtTime(vow[i], t + 0.03, 0.02); });
        amp.gain.setValueAtTime(0.0001, t); amp.gain.exponentialRampToValueAtTime(V, t + 0.025); amp.gain.setValueAtTime(V, t + hold * 0.6);
        amp.gain.exponentialRampToValueAtTime(V * 0.55, t + hold); amp.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.05);
        const p = ctx.createGain(), pf = filt("bandpass", syl[0] === "b" ? 900 : syl[0] === "w" ? 600 : 2600, 1.2); env(p, t, 0.012, 0.002, 0.03); hiss(t, 0.04, pf); pf.connect(p).connect(busVoice);
      });
      [src, src2, vibr, wob].forEach((o) => { o.start(first - 0.01); o.stop(end + 0.1); });
      if (onSing) onSing(first, end - first);
    }

    const at = (barT, e) => barT + Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
    // play beat n (0 .. CYCLE-1) of the loop, starting at time t
    function beat(n, t) {
      const bar = Math.floor(n / 4) % NB, chorus = Math.floor(n / (NB * 4)) % 2, b = n % 4, barT = t - b * BEAT;
      const two = chorus === 0 && bar < 8, mine = (e) => e >= b * 2 && e < b * 2 + 2;
      bassBar(bar, chorus, two).forEach(([q, m, len]) => { if (q === b) bassNote(m, t, len * BEAT * 0.9); });
      compBar(bar, chorus).forEach(([e, len, w]) => { if (!mine(e)) return;
        const c = SONG[bar][w], st = at(barT, e), soft = e % 2 ? 0.8 : 1;
        voicing(c).forEach((m, k) => pianoNote(m, st + k * 0.012, len * BEAT / 2 * 0.95, (sings(bar, chorus) ? 0.022 : 0.03) * soft));
      });
      vibesBar(bar, chorus).forEach(([e, m, len]) => { if (mine(e)) vibesNote(m, at(barT, e), len * BEAT / 2); });
      // Lenteja: her whole two-bar phrase is set going on its first beat
      if (b === 0 && SING[chorus].indexOf(bar) >= 0) {
        const swung = (e) => Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
        phrase(singPhrase(bar, chorus).map(([e, m, len, s]) => [swung(e), swung(e + len) - swung(e), m, s]), t);
      }
      // the ride's swing: ding, ding-a, ding, ding-a; the hi-hat foot on 2 and 4; a brush swish on every beat
      ride(t, b % 2 ? 0.016 : 0.02);
      if (b % 2) { ride(at(barT, b * 2 + 1), 0.011); hat(t, 0.02); }
      brush(t, two ? 0.016 : 0.024, BEAT * 0.85, false);
      if (b === 3 && dice(bar * 5 + chorus) < 0.4) brush(at(barT, 7), 0.016, 0.05, true);
    }
    function close() { try { lfo.stop(); mix.disconnect(); } catch (e) { /* gone */ } }
    return { beat, close };
  }

  // ---------- live playback ----------
  let ac = null, gain = null, band = null, timer = null, next = 0, n = 0, woken = false;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } };
  const soundOn = () => { try { return localStorage.getItem(SOUND_KEY) !== "off"; } catch (e) { return true; } };
  const allowed = () => isOn() && soundOn() && !document.hidden;
  const root = document.documentElement;
  const singTimers = [];
  // while Lenteja sings: she bobs to the eighths and little notes float up from her (the class comes and goes with the phrase)
  function onSing(t, dur) {
    if (!ac) return;
    const wait = Math.max(0, (t - ac.currentTime) * 1000);
    singTimers.push(setTimeout(() => { if (timer) root.classList.add("jazz-sing"); }, wait));
    singTimers.push(setTimeout(() => root.classList.remove("jazz-sing"), wait + dur * 1000));
  }
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      ac.__born = performance.now(); gain = null; band = null; if (timer) { clearInterval(timer); timer = null; }   // a closed context's band (and its timer) went with it
      ac.onstatechange = () => { if (ac && ac.state === "running") { if (timer) sync(ac.currentTime); else start(); } };
    }
    return ac;
  }
  function tick() {
    if (!band || !ac) return;
    while (next < ac.currentTime + 0.35) { band.beat(n % CYCLE, next); n++; next += BEAT; }
  }
  function start(force) {
    if (timer || !ac || !allowed() || (ac.state !== "running" && !(force && ac.state === "suspended"))) return;
    if (!gain) { gain = chain(ac); band = Band(ac, gain, onSing); }
    const t = ac.currentTime + 0.05;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(LEVEL, t + 1.2);
    n = 0; next = t; timer = setInterval(tick, 80); tick();
    sync(t);
  }
  function run(force) {
    if (!allowed()) return;
    const c = ctx(); if (!c) return;
    if (c.state !== "running") { try { const p = c.resume(); if (p && p.then) p.then(() => start(), () => {}); } catch (e) { /* the next tap tries again */ } }
    start(force);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
    if (band) { const b = band; band = null; gain = null; setTimeout(() => b.close(), 600); }
    singTimers.splice(0).forEach(clearTimeout);
    sync();
  }
  // every tap or key wakes the audio where the browser needs one; older iPhones also want a silent sound inside the tap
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
    singTimers.splice(0).forEach(clearTimeout);
    ac = null; gain = null; band = null; woken = false;
    stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
    return true;
  }
  const wake = (e) => {
    if (!allowed()) return;
    renew(e);
    run(true);
    if (!woken && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); woken = ac.state === "running"; } catch (e) { /* no matter */ } }
  };
  ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else run(false); });

  // the bandstand keeps the band's tempo: Lenteja taps on every beat and a note drifts up every two bars, starting on
  // the band's first beat; while the music is off (or hasn't started yet) they rest
  function sync(t0) {
    root.style.setProperty("--jazz-beat", BEAT.toFixed(4) + "s");
    root.classList.remove("jazz-on", "jazz-sing");
    if (!timer || !ac || ac.state !== "running" || t0 === undefined) return;   // a phone still waking its speaker: they wait for the sound
    setTimeout(() => { if (timer) { void root.offsetWidth; root.classList.add("jazz-on"); } }, Math.max(0, (t0 - ac.currentTime) * 1000));
  }

  // a group found: the band dips for a moment under the chime
  function duck() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.35, t + 0.06); d.setValueAtTime(0.35, t + 0.7); d.linearRampToValueAtTime(1, t + 1.6);
  }
  // the win: the band fades right out under the Jazz Club Ta-Da and comes back gently once it has played
  function win() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.0001, t + 0.5);
    d.setValueAtTime(0.0001, t + 3.6); d.linearRampToValueAtTime(1, t + 7.5);
  }

  function setOn(v) {
    try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) { /* private mode: just for now */ }
    if (v) run(true); else stop();
  }
  // the game's sound switch: off stops the music too; on lets it play again (if its own switch is on)
  function soundChanged(on) { if (on) setTimeout(() => run(true), 0); else stop(); }
  sync();

  return {
    KEY, isOn, setOn, soundChanged, duck, win, playing: () => !!timer,
    // for the sample: plays `secs` seconds of the band from beat `from` into an OfflineAudioContext through the same chain
    render(offline, secs, from = 0) {
      const g = chain(offline), b = Band(offline, g, null);
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(LEVEL, 1.2);
      let t = 0.05, k = from; while (t < secs) { b.beat(k % CYCLE, t); k++; t += BEAT; }
      return offline.startRendering();
    },
  };
})();
