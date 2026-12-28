/* Trail Ride: the background music. An original easy-going trail tune played live by the browser's synthesizer (no
 * audio files), made the same way as Four's Company's jazz band (fours-company/music.js).
 *
 * The band: a plucked bass on a boom-chick (root on 1, the fifth on 3), a soft strummed guitar on 2 and 4, a woodblock
 * clip-clop and a quiet shaker, and a twangy plucked lead that bends up into its notes. 96 beats a minute with a lazy
 * shuffle, in G. The tune is 16 bars (A: G G C G | G D D G, B: C C G G | Em A D G). The first time round the twangy
 * guitar plays it; the second time a soft harmonica takes it, with the guitar answering, and its first four bars are
 * left to the rhythm alone. So the loop is 32 bars (80 s) before anything repeats, with no seam.
 *
 * Music has its own switch (in the settings), saved as localStorage "trailride.music" ("off" = off). The Sound switch
 * turns it off too. It starts on the first tap or key, fades in, stops while the page is hidden and comes back on return.
 * It dips for a moment when a word is made and fades right out under the win tune, coming back gently after.
 *
 * Hooks for game.js: TR_MUSIC.duck(), .win(), .setOn(v), .soundChanged(on), .render(offline, secs) (for the sample). */
window.TR_MUSIC = (function () {
  "use strict";
  const KEY = "trailride.music", SAVE = "trailride.v1";
  const BPM = 96, BEAT = 60 / BPM, SWING = 0.63;
  const LEVEL = 0.036;   // the band's level into the house chain: well under the game's sounds (see the README)

  // ---------- the song ----------
  // chords: [root midi, third, fifth] around the guitar's middle; the bass plays the root and fifth low
  const CH = { G: [55, 59, 62], C: [48, 52, 55], D: [50, 54, 57], Em: [52, 55, 59], A: [57, 61, 64] };
  const PROG = ["G", "G", "C", "G", "G", "D", "D", "G", "C", "C", "G", "G", "Em", "A", "D", "G"];
  // the tune: per bar, [eighth (0-7), midi, eighths long]
  const TUNE = [
    [[0, 71, 2], [2, 74, 2], [4, 74, 3], [7, 76, 1]],
    [[0, 74, 2], [2, 71, 2], [4, 67, 4]],
    [[0, 72, 2], [2, 76, 2], [4, 79, 3], [7, 76, 1]],
    [[0, 74, 6], [6, 71, 2]],
    [[0, 71, 2], [2, 74, 2], [4, 74, 2], [6, 76, 2]],
    [[0, 78, 2], [2, 76, 2], [4, 74, 4]],
    [[0, 72, 2], [2, 71, 2], [4, 69, 2], [6, 66, 2]],
    [[0, 67, 6]],
    [[0, 76, 3], [3, 76, 1], [4, 79, 4]],
    [[0, 76, 2], [2, 74, 2], [4, 72, 4]],
    [[0, 71, 3], [3, 72, 1], [4, 74, 4]],
    [[0, 71, 2], [2, 69, 2], [4, 67, 4]],
    [[0, 71, 2], [2, 71, 2], [4, 74, 2], [6, 76, 2]],
    [[0, 73, 4], [4, 76, 4]],
    [[0, 78, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2]],
    [[0, 71, 2], [2, 67, 6]],
  ];
  // the guitar's little answers in the second chorus, in the gaps the harmonica leaves
  const ANSWER = { 1: [[6, 74, 1], [7, 71, 1]], 3: [[6, 67, 1], [7, 71, 1]], 7: [[4, 62, 1], [5, 66, 1], [6, 69, 1], [7, 71, 1]], 9: [[6, 72, 1], [7, 74, 1]], 11: [[5, 62, 1], [6, 64, 1], [7, 66, 1]], 15: [[3, 62, 1], [4, 66, 1], [5, 69, 1], [6, 74, 2]] };
  const NB = PROG.length, CYCLE = NB * 4 * 2;   // two choruses, in beats
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };

  // ---------- the house chain ----------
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
  function Band(ctx, out) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const pan = (p) => { if (!ctx.createStereoPanner) return gainNode(1); const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
    const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    // mix -> warm low-pass -> out, with a short open-air slapback echo
    const mix = gainNode(1), warm = filt("lowpass", 5000, 0.5); mix.connect(warm).connect(out);
    const send = gainNode(0.12), dl = ctx.createDelay(1), fb = gainNode(0.22), dark = filt("lowpass", 2400);
    dl.delayTime.value = 0.16; mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    const busBass = pan(0), busGtr = pan(-0.25), busLead = pan(0.12), busPerc = pan(0.22), busHarp = pan(0.05);
    [busBass, busGtr, busLead, busPerc, busHarp].forEach((b) => b.connect(mix));
    let noise = null;
    const hiss = (t, len, to) => {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(t, (t * 0.41) % 0.9); s.stop(t + len + 0.05);
    };
    // the bass: a round pluck (triangle and sine), short so the boom-chick bounces
    function bass(m, t, dur) {
      const f = hz(m), g = ctx.createGain(), lp = filt("lowpass", 900, 0.8), sub = gainNode(0.8);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.07, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc("triangle", f, t, t + dur, lp); lp.connect(g); osc("sine", f, t, t + dur, sub); sub.connect(g);
      const o2 = gainNode(0.25); osc("sine", f * 2, t, t + dur, o2); o2.connect(g);   // an octave on top, for phone speakers
      g.connect(busBass);
    }
    // a plucked string (the twangy lead, and the guitar's answers): bright pluck, a bend up into the note, warming
    function pluck(m, t, dur, v, bus, bend) {
      const f = hz(m), end = t + Math.max(0.25, dur) + 0.15, g = ctx.createGain(), lp = filt("lowpass", 3200, 1.6);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, end);
      lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.35);
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.connect(lp); lp.connect(g); g.connect(bus);
      if (bend) { o.frequency.setValueAtTime(f * 0.944, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); } else o.frequency.setValueAtTime(f, t);
      if (dur > 0.5) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 5.2; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.008, t + 0.4); lfo.connect(d).connect(o.frequency); lfo.start(t); lfo.stop(end); }
      o.start(t); o.stop(end + 0.05);
    }
    // the guitar strum on 2 and 4: the chord's notes a hair apart, short and soft, with a little brush of the pick
    function strum(chord, t, v) {
      chord.forEach((m, k) => {
        const f = hz(m + 12), at = t + k * 0.012, g = ctx.createGain(), lp = filt("lowpass", 2600, 0.7);
        env(g, at, v, 0.004, 0.22); osc("triangle", f, at, at + 0.24, lp); lp.connect(g).connect(busGtr);
      });
      const p = ctx.createGain(), bp = filt("bandpass", 3000, 0.8); env(p, t, v * 0.25, 0.002, 0.05); hiss(t, 0.06, bp); bp.connect(p).connect(busGtr);
    }
    // a soft harmonica: a reedy square through two band-passes, with a breathy swell and a slow wobble
    function harp(m, t, dur) {
      const f = hz(m), end = t + dur, g = ctx.createGain(), b1 = filt("bandpass", 1100, 1.2), b2 = filt("bandpass", 2300, 2), mixh = gainNode(1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.06); g.gain.setValueAtTime(0.06, Math.max(t + 0.06, end - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
      const o = ctx.createOscillator(); o.type = "square"; o.frequency.value = f;
      const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 4.6; d.gain.value = f * 0.006; lfo.connect(d).connect(o.frequency); lfo.start(t); lfo.stop(end + 0.1);
      o.connect(b1); o.connect(b2); b1.connect(mixh); b2.connect(mixh); mixh.connect(g).connect(busHarp);
      o.start(t); o.stop(end + 0.1);
    }
    // the woodblock clip-clop and the shaker
    function block(t, hi, v) { const g = ctx.createGain(), lp = filt("lowpass", 2400); env(g, t, v, 0.001, 0.06); const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(hi ? 880 : 740, t); o.frequency.exponentialRampToValueAtTime(hi ? 700 : 590, t + 0.04); o.connect(lp).connect(g).connect(busPerc); o.start(t); o.stop(t + 0.08); }
    function shaker(t, v) { const g = ctx.createGain(), hp = filt("highpass", 6000); env(g, t, v, 0.01, 0.07); hiss(t, 0.08, hp); hp.connect(g).connect(busPerc); }

    const at = (barT, e) => barT + Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
    // play beat n (0 .. CYCLE-1) of the loop at time t
    function beat(n, t) {
      const bar = Math.floor(n / 4) % NB, chorus = Math.floor(n / (NB * 4)) % 2, b = n % 4, barT = t - b * BEAT;
      const name = PROG[bar], ch = CH[name], root = ch[0] % 12 + 36, mine = (e) => e >= b * 2 && e < b * 2 + 2;
      // boom-chick: the root on 1, the fifth on 3 (a walk-up into the next chord on the last bar of each half)
      if (b === 0) bass(root + 12 * (root < 40 ? 1 : 0), t, BEAT * 0.9);
      if (b === 2) bass(root + 7 + (root + 7 > 50 ? -12 : 0), t, BEAT * 0.9);
      if ((bar === 7 || bar === 15) && b === 3) { bass(root + 2, t, BEAT * 0.45); bass(root + 4, at(barT, 7), BEAT * 0.4); }
      if (b === 1 || b === 3) strum(ch, t, 0.03);
      // the clip-clop on the off-beats, a shaker on every eighth, softer
      block(at(barT, b * 2 + 1), b % 2, 0.05);
      if (b === 0 || dice(bar * 4 + b + chorus * 97) < 0.35) block(t, 1, 0.032);
      shaker(t, 0.012); shaker(at(barT, b * 2 + 1), 0.02);
      // the tune: the twangy guitar the first time; the harmonica the second (not in bars 0-3), the guitar answering
      TUNE[bar].forEach(([e, m, len]) => {
        if (!mine(e)) return;
        const st = at(barT, e), d = Math.max(BEAT * 0.4, (at(barT, e + len) - st) * 0.92);
        if (chorus === 0) pluck(m, st, d, 0.07, busLead, len >= 2);
        else if (bar >= 4) harp(m, st, d);
      });
      if (chorus === 1 && ANSWER[bar]) ANSWER[bar].forEach(([e, m, len]) => { if (mine(e)) pluck(m, at(barT, e), BEAT * 0.5 * len, 0.05, busGtr, false); });
    }
    function close() { try { mix.disconnect(); } catch (e) { /* gone */ } }
    return { beat, close };
  }

  // ---------- live playback ----------
  let ac = null, gain = null, band = null, timer = null, next = 0, n = 0, woken = false;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } };
  const soundOn = () => { try { const s = JSON.parse(localStorage.getItem(SAVE) || "{}"); return !s || s.sound !== false; } catch (e) { return true; } };
  const allowed = () => isOn() && soundOn() && !document.hidden;
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      ac.__born = performance.now(); gain = null; band = null; if (timer) { clearInterval(timer); timer = null; }
      ac.onstatechange = () => { if (ac && ac.state === "running" && !timer) start(); };
    }
    return ac;
  }
  function tick() {
    if (!band || !ac) return;
    while (next < ac.currentTime + 0.35) { band.beat(n % CYCLE, next); n++; next += BEAT; }
  }
  function start(force) {
    if (timer || !ac || !allowed() || (ac.state !== "running" && !(force && ac.state === "suspended"))) return;
    if (!gain) { gain = chain(ac); band = Band(ac, gain); }
    const t = ac.currentTime + 0.05;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(LEVEL, t + 1.4);
    n = 0; next = t; timer = setInterval(tick, 80); tick();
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
  }
  // a context "running" with its clock stopped is silent: between two taps half a second apart its clock should move
  function frozen(c) {
    const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
    return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
  }
  // after the page was away, a real tap swaps in a fresh context if the old one is stuck (as Four's Company does)
  let stale = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) stale = true; });
  addEventListener("pageshow", (e) => { if (e.persisted) stale = true; });
  function renew(e) {
    if (!ac || ac.state === "closed" || (e && e.type === "pointerdown")) return false;
    const stuck = frozen(ac) || stale || ac.__houseStuck || (ac.state !== "running" && ac.__tapped);
    if (e && e.isTrusted) ac.__tapped = true;
    if (!stuck || performance.now() - (ac.__born || 0) < 1000) return false;
    const old = ac;
    if (timer) { clearInterval(timer); timer = null; }
    ac = null; gain = null; band = null; woken = false; stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
    return true;
  }
  const wake = (e) => {
    if (!allowed()) return;
    renew(e); run(true);
    if (!woken && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); woken = ac.state === "running"; } catch (x) { /* no matter */ } }
  };
  ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else run(false); });

  // a word made: the band dips for a moment under the chime
  function duck() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.4, t + 0.06); d.setValueAtTime(0.4, t + 0.5); d.linearRampToValueAtTime(1, t + 1.4);
  }
  // the win: the band fades right out under the win show and comes back gently after
  function win() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.0001, t + 0.6);
    d.setValueAtTime(0.0001, t + 8); d.linearRampToValueAtTime(1, t + 12);
  }
  // the win was skipped: bring the band back sooner
  function back() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(1, t + 3);
  }
  function setOn(v) {
    try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) { /* private mode */ }
    if (v) run(true); else stop();
  }
  function soundChanged(on) { if (on) setTimeout(() => run(true), 0); else stop(); }

  return {
    KEY, isOn, setOn, soundChanged, duck, win, back, playing: () => !!timer,
    // for the sample: `secs` seconds of the band into an OfflineAudioContext through the same chain
    render(offline, secs, from = 0) {
      const g = chain(offline), b = Band(offline, g);
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(LEVEL, 1.4);
      let t = 0.05, k = from; while (t < secs) { b.beat(k % CYCLE, t); k++; t += BEAT; }
      return offline.startRendering();
    },
  };
})();
