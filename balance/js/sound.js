// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0292;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
      master.connect(lp); lp.connect(comp).connect(lim).connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    startSea();                                   // the sea starts with the first sound the player makes (a tap)
    return ctx;
  }

  // The sea: a low, constant bed of soft water noise. Brown noise (deep, smooth) through a gentle band,
  // looped from an 8 second buffer whose end is cross-faded into its start, so the loop has no seam; two very
  // slow, small swells (at unrelated rates) keep it alive without any repeating whoosh.
  let sea = null;
  function startSea() {
    if (sea || !ctx || !on) return;
    const rate = ctx.sampleRate, n = Math.floor(rate * 8), fade = Math.floor(rate * 0.5), raw = new Float32Array(n + fade);
    let b = 0, peak = 0;
    for (let i = 0; i < raw.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; raw[i] = b; }
    const buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = i < fade ? raw[i] * (i / fade) + raw[n + i] * (1 - i / fade) : raw[i];
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < n; i++) d[i] /= peak || 1;
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; src.loop = true;
    hp.type = "highpass"; hp.frequency.value = 70; lp.type = "lowpass"; lp.frequency.value = 600; lp.Q.value = 0.4;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26, t + 2.5);       // fade in softly on the first tap
    for (const [f, depth] of [[0.071, 0.05], [0.113, 0.04]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f; og.gain.value = depth; o.connect(og).connect(g.gain); o.start(t); }
    src.connect(hp).connect(lp).connect(g).connect(master); src.start(t);
    sea = src;
  }
  // a hidden page goes quiet; it comes back when shown (if sound is on)
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });
  // Phones can leave audio asleep after the page was away (or "running" but silent), and a resume may never
  // bring it back. The house pattern (as in Teeny Golf): once the page has been hidden or reshown, or the house
  // kit saw the sound clock stuck, the next real tap builds a fresh context, and the sea starts again on it.
  // A context made in the last second is only resumed, so touchend + click don't build two. (2026-12-27)
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; sea = null;
    const c = ensure(); if (!c) return;
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // one soft note: a sine with a quick rise and a gentle fall
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  // a short burst of soft noise, for wooden knocks and splashes
  function noise(at, len, vol, freq, q = 1, type = "bandpass") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, n = Math.ceil(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + len + 0.02);
  }
  // A little voice: a buzzy tone gliding from f0 to f1, shaped by two vowel formants (band filters), with a
  // touch of wobble. Short and low, so it reads as a grunt from a big stone, not as singing.
  function voiced(f0, f1, at, len, formants, vol, type = "sawtooth") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    lfo.frequency.value = 7; lg.gain.value = f0 * 0.025; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const [fc, q, amp] of formants) {
      const f = c.createBiquadFilter(), a = c.createGain(); f.type = "bandpass"; f.frequency.value = fc; f.Q.value = q; a.gain.value = amp;
      o.connect(f).connect(a).connect(g);
    }
    g.connect(master); o.start(t); o.stop(t + len + 0.03); lfo.start(t); lfo.stop(t + len + 0.03);
  }
  // The heads' voice: "Happy Hoo" (Sound Lab round 3, Jaime's pick). Made like a real voice: a vocal-fold
  // pulse (a Rosenberg glottal pulse, so no hard buzz) through three mouth resonances in a row that move
  // through the vowel; the pitch and loudness wander at random (jitter and shimmer); each word scoops up into
  // its note; a breathy "h" before it. A bigger head (lower p) has a bigger mouth too.
  const VOWEL = { uh: [600, 1120, 2350], o: [470, 800, 2350], u: [330, 740, 2250], p: [260, 700, 2150] };
  const BW = [100, 130, 210];
  const GIANT = 0.44;   // level: measured through this chain to match the old grunt
  let pulse = null;
  function glottal(c) {   // one period of the pulse's slope, as a wave an oscillator can play (made once)
    if (pulse) return pulse;
    const tp = 0.42, tn = 0.22, N = 2048, g = new Float32Array(N), d = new Float32Array(N);
    for (let i = 0; i < N; i++) { const t = i / N; g[i] = t < tp ? 0.5 * (1 - Math.cos(Math.PI * t / tp)) : t < tp + tn ? Math.cos(Math.PI * (t - tp) / (2 * tn)) : 0; }
    for (let i = 0; i < N; i++) d[i] = g[(i + 1) % N] - g[i];
    const H = 64, re = new Float32Array(H + 1), im = new Float32Array(H + 1);
    for (let k = 1; k <= H; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const w = 2 * Math.PI * k * i / N; a += d[i] * Math.cos(w); b += d[i] * Math.sin(w); } re[k] = a; im[k] = b; }
    return (pulse = c.createPeriodicWave(re, im));
  }
  function wander(c, t, len, rate) {   // a smooth random line between -1 and 1, rate new points a second
    const sr = c.sampleRate, n = Math.ceil(sr * len), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), step = Math.round(sr / rate);
    let a = Math.random() * 2 - 1, z = Math.random() * 2 - 1;
    for (let i = 0; i < n; i++) { const k = i % step; if (k === 0 && i) { a = z; z = Math.random() * 2 - 1; } d[i] = a + (z - a) * (1 - Math.cos(Math.PI * k / step)) / 2; }
    const src = c.createBufferSource(); src.buffer = b; src.start(t); src.stop(t + len); return src;
  }
  function say(sy, p, at) {
    const c = ensure(); if (!c) return;
    const size = 0.94 / Math.pow(p, 0.3), t0 = c.currentTime + at, tv = t0 + (sy.h || 0), end = tv + sy.dur;
    const mouth = c.createGain(), res = [0, 1, 2].map(() => c.createBiquadFilter()), top = c.createBiquadFilter(), sh = c.createGain(), amp = c.createGain();
    res.forEach((r, k) => {
      r.type = "lowpass";
      sy.fm.forEach(([t, vw], j) => { const hz = VOWEL[vw][k] * size; if (j === 0) r.frequency.setValueAtTime(hz, t0); else r.frequency.linearRampToValueAtTime(hz, tv + t); });
      r.Q.value = 20 * Math.log10(VOWEL[sy.fm[0][1]][k] / BW[k]);
    });
    top.type = "lowpass"; top.frequency.value = 2600; top.Q.value = -3;
    mouth.connect(res[0]).connect(res[1]).connect(res[2]).connect(top).connect(sh).connect(amp);
    sh.gain.value = 1; const shg = c.createGain(); shg.gain.value = 0.06; wander(c, t0, end - t0 + 0.1, 18).connect(shg).connect(sh.gain);   // shimmer
    amp.gain.value = GIANT * (sy.vol || 1); amp.connect(master);
    const f0 = sy.f[0][1] * p, o = c.createOscillator(), vg = c.createGain();
    o.setPeriodicWave(glottal(c));
    o.frequency.setValueAtTime(f0 * 0.93, tv); o.frequency.exponentialRampToValueAtTime(f0, tv + 0.05);   // scoop up into the note
    sy.f.forEach(([t, hz], j) => { if (j) o.frequency.exponentialRampToValueAtTime(hz * p, tv + t); });
    for (const [rate, depth] of [[16, 0.012], [3.5, 0.01]]) { const wg = c.createGain(); wg.gain.value = f0 * depth; wander(c, tv, sy.dur + 0.1, rate).connect(wg).connect(o.frequency); }   // jitter
    vg.gain.setValueAtTime(0.0001, tv); vg.gain.exponentialRampToValueAtTime(1, tv + 0.045);
    if (sy.close) { vg.gain.setValueAtTime(1, end - 0.03); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
    else { vg.gain.setValueAtTime(1, tv + sy.dur * 0.4); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
    o.connect(vg).connect(mouth); o.start(tv); o.stop(end + 0.05);
    const n = c.createBufferSource(), nh = c.createBiquadFilter(), ng = c.createGain(), br = sy.breath == null ? 0.25 : sy.breath;
    const len = sy.dur + (sy.h || 0) + 0.1, buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf; nh.type = "highpass"; nh.frequency.value = 300;
    ng.gain.setValueAtTime(0.0001, t0);
    if (sy.h) { ng.gain.exponentialRampToValueAtTime(0.35, t0 + sy.h * 0.5); ng.gain.setValueAtTime(0.35, tv - 0.01); }
    ng.gain.exponentialRampToValueAtTime(Math.max(br * 0.35, 0.0002), tv + 0.04);
    ng.gain.setValueAtTime(Math.max(br * 0.35, 0.0002), end - sy.dur * 0.4);
    ng.gain.exponentialRampToValueAtTime(0.0001, end);
    n.connect(nh).connect(ng).connect(mouth); n.start(t0); n.stop(end + 0.05);
  }
  const GIANT_SAYS = {
    hup: { h: 0.06, dur: 0.17, f: [[0, 82], [0.17, 92]], fm: [[0, "u"], [0.13, "u"], [0.17, "p"]], close: true, breath: 0.3 },              // "hoop!"
    hoh: { h: 0.06, dur: 0.6, f: [[0, 86], [0.18, 96], [0.6, 64]], fm: [[0, "u"], [0.2, "u"], [0.4, "o"], [0.6, "u"]], breath: 0.3 },     // "hoo-ooh", lifts then falls
    oof: { h: 0.02, dur: 0.22, f: [[0, 76], [0.22, 58]], fm: [[0, "uh"], [0.12, "uh"], [0.22, "u"]], breath: 0.3, vol: 1.4 },              // a falling tower: a short, low "uhf", a bit louder so it is heard
  };
  // The heads' voices when a level is won: each head has its own pitch (p, about 0.85 to 1.3), first a short
  // rising "hup" as it hops, then a falling "hoh" as it lands its second hop. Other styles to try (Sound Lab):
  //   giant (default, Happy Hoo), grunt, boop (round and soft), hum (closed-mouth "mm"), oof (a low thump of a voice)
  const VOICES = {
    giant: [(p, at) => say(GIANT_SAYS.hup, p, at), (p, at) => say(GIANT_SAYS.hoh, p, at)],
    "giant-oof": [(p, at) => say(GIANT_SAYS.oof, p, at), (p, at) => say(GIANT_SAYS.oof, p, at)],
    grunt: [(p, at) => { noise(at, 0.05, 0.22, 1400, 0.8); voiced(105 * p, 135 * p, at + 0.03, 0.13, [[340, 4, 2.6], [860, 6, 1.3]], 1); },
            (p, at) => { noise(at, 0.06, 0.22, 1100, 0.8); voiced(120 * p, 88 * p, at + 0.04, 0.24, [[480, 4, 2.6], [880, 6, 1.2]], 1); }],
    boop:  [(p, at) => { note(220 * p, at, 0.12, 0.6, "sine"); note(330 * p, at + 0.02, 0.08, 0.2, "sine"); },
            (p, at) => { voiced(260 * p, 170 * p, at, 0.2, [[400, 2, 2.2]], 0.8, "triangle"); }],
    hum:   [(p, at) => { voiced(140 * p, 150 * p, at, 0.12, [[250, 3, 3]], 1, "triangle"); },
            (p, at) => { voiced(150 * p, 120 * p, at, 0.22, [[250, 3, 3], [600, 5, 0.6]], 1, "triangle"); }],
    oof:   [(p, at) => { noise(at, 0.07, 0.4, 500, 1, "lowpass"); voiced(82 * p, 58 * p, at, 0.15, [[400, 4, 2.8], [820, 6, 1]], 1); },   // (also the lose "oof")
            (p, at) => { noise(at, 0.05, 0.3, 900, 0.8); voiced(85 * p, 62 * p, at + 0.03, 0.26, [[380, 4, 2.6], [760, 6, 1.2]], 1); }],
  };
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (notes start at currentTime + at, so the lead-in is 0).
  // Buzzes follow their own switch, not the sound switch, so they sit before any early return.
  const OFFSET = 0;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  return {
    buzz,
    voice(p = 1, which = 0, at = 0, style = "giant") { (VOICES[style] || VOICES.giant)[which ? 1 : 0](p, at); },
    VOICE_STYLES: Object.keys(VOICES),
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) { ctx.resume().catch(() => {}); startSea(); } },
    unlock() { if (ensure()) startSea(); },
    pick() { buzz("select"); note(523, 0, 0.1, 0.4, "triangle"); },
    // a stone landing on another stone: a soft, solid thunk
    knock(v = 1) { note(165, 0, 0.12, 0.7 * v, "sine"); note(247, 0, 0.06, 0.28 * v, "triangle"); noise(0, 0.06, 0.5 * v, 700, 1, "lowpass"); },
    // a piece landing on a stone head: deeper and duller
    tock(v = 1) { note(110, 0, 0.18, 0.8 * v, "sine"); note(82, 0.005, 0.22, 0.45 * v, "triangle"); noise(0, 0.08, 0.5 * v, 420, 1.2, "lowpass"); },
    // a coconut bumping anything: a hollow, woody clonk
    clonk(v = 1) { note(392, 0, 0.14, 0.6 * v, "sine"); note(588, 0, 0.06, 0.28 * v, "triangle"); noise(0, 0.03, 0.3 * v, 950, 3); },
    turn() { note(740, 0, 0.05, 0.25); },
    splash(v = 1) { noise(0, 0.45, 0.8 * v, 700, 0.6, "lowpass"); note(330, 0.02, 0.25, 0.3 * v); note(262, 0.12, 0.3, 0.25 * v); },
    tick() { note(880, 0, 0.08, 0.35); },
    flip() { buzz("medium"); [392, 523, 659].forEach((f, i) => note(f, i * 0.07, 0.2, 0.5, "triangle")); [659, 523, 392].forEach((f, i) => note(f, 0.25 + i * 0.07, 0.2, 0.45, "triangle")); },
    poof() { buzz("light"); noise(0, 0.25, 0.4, 2400, 1.2); },
    tap() { note(660, 0, 0.06, 0.23); },
    // the first note (40 ms late, after the last drop's tick), the third, and the high last note
    win() { [["medium", 0.04], ["light", 0.22], ["medium", 0.48]].forEach(([k, at]) => buzz(k, at)); [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, 1.14, "triangle")); note(1319, 0.48, 0.5, 0.655); }
  };
})();
