/* Marble Machine: the background music. The game plays the "clock" voices (a music box, then a marimba). An original light workshop tune played live by the browser's synthesizer (no
 * audio files), made the same way as Trail Ride's and Four's Company's bands.
 *
 * The band: a round plucked bass on 1 and 3, soft marimba chords on 2 and 4, a clockwork tick-tock woodblock on every
 * beat, a quiet shaker, and a lead that bobs along. 100 beats a minute with a light shuffle, in C. The tune is 16 bars
 * (C Am F G | C Am Dm G | F G Em Am | Dm G C C). The first time round one voice plays it, the second time another
 * (its first four bars left to the rhythm alone), so the loop is 32 bars (77 s) before anything repeats.
 * Each chapter's room has its own voices: the Workshop a marimba, then a soft celesta; the Clock Tower a music box,
 * then the marimba; the Saloon a twangy guitar, then a harmonica.
 *
 * Music has its own switch (in the settings), saved as localStorage "marblerun.music" ("off" = off). The Sound switch
 * turns it off too. It starts on the first tap or key, fades in, stops while the page is hidden and comes back on return.
 * It fades right out under the win show and comes back gently after.
 *
 * Hooks for game.js: MR_MUSIC.room(id), .duck(), .win(), .back(), .setOn(v), .soundChanged(on), .render(offline, secs).
 */
window.MR_MUSIC = (function () {
  "use strict";
  const KEY = "marblerun.music", SAVE = "marblerun.v1";
  const BPM = 100, BEAT = 60 / BPM, SWING = 0.58;
  const LEVEL = 0.036;   // the band's level into the house chain (matched to Trail Ride's band: see the README)
  let ROOM = "workshop";

  // ---------- the song ----------
  const CH = { C: [60, 64, 67], Am: [57, 60, 64], F: [53, 57, 60], G: [55, 59, 62], Dm: [50, 53, 57], Em: [52, 55, 59] };
  const PROG = ["C", "Am", "F", "G", "C", "Am", "Dm", "G", "F", "G", "Em", "Am", "Dm", "G", "C", "C"];
  // the tune: per bar, [eighth (0-7), midi, eighths long]
  const TUNE = [
    [[0, 72, 2], [2, 76, 2], [4, 79, 3], [7, 77, 1]],
    [[0, 76, 2], [2, 72, 2], [4, 69, 4]],
    [[0, 77, 2], [2, 76, 1], [3, 74, 1], [4, 72, 2], [6, 69, 2]],
    [[0, 71, 2], [2, 74, 2], [4, 79, 4]],
    [[0, 72, 2], [2, 76, 2], [4, 79, 2], [6, 84, 2]],
    [[0, 81, 3], [3, 79, 1], [4, 76, 4]],
    [[0, 77, 2], [2, 74, 2], [4, 72, 2], [6, 71, 2]],
    [[0, 74, 6]],
    [[0, 81, 2], [2, 79, 2], [4, 77, 2], [6, 76, 2]],
    [[0, 74, 3], [3, 76, 1], [4, 79, 4]],
    [[0, 76, 2], [2, 79, 2], [4, 83, 2], [6, 79, 2]],
    [[0, 81, 6]],
    [[0, 77, 2], [2, 81, 2], [4, 77, 2], [6, 74, 2]],
    [[0, 79, 2], [2, 77, 2], [4, 74, 2], [6, 71, 2]],
    [[0, 72, 2], [2, 76, 2], [4, 79, 2], [6, 76, 2]],
    [[0, 72, 6]],
  ];
  const NB = PROG.length, CYCLE = NB * 4 * 2;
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
  function Band(ctx, out, room) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const pan = (p) => { if (!ctx.createStereoPanner) return gainNode(1); const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
    const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    const mix = gainNode(1), warm = filt("lowpass", 5200, 0.5); mix.connect(warm).connect(out);
    const send = gainNode(0.14), dl = ctx.createDelay(1), fb = gainNode(0.24), dark = filt("lowpass", 2600);
    dl.delayTime.value = BEAT * 0.75; mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    const busBass = pan(0), busKeys = pan(-0.22), busLead = pan(0.14), busPerc = pan(0.25);
    [busBass, busKeys, busLead, busPerc].forEach((b) => b.connect(mix));
    let noise = null;
    const hiss = (t, len, to) => {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(t, (t * 0.41) % 0.9); s.stop(t + len + 0.05);
    };
    function bass(m, t, dur) {
      const f = hz(m), g = ctx.createGain(), lp = filt("lowpass", 900, 0.8), sub = gainNode(0.8);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.07, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc("triangle", f, t, t + dur, lp); lp.connect(g); osc("sine", f, t, t + dur, sub); sub.connect(g);
      const o2 = gainNode(0.25); osc("sine", f * 2, t, t + dur, o2); o2.connect(g);
      g.connect(busBass);
    }
    // a struck bar (marimba, celesta, music box): a sine and its bright overtones, each fading at its own speed
    function bar(m, t, v, bus, kind) {
      const f = hz(m), parts = kind === "box" ? [[1, 1, 1.1], [3, 0.3, 0.25], [6.2, 0.12, 0.1]] : kind === "celesta" ? [[1, 1, 0.9], [2, 0.3, 0.4], [4, 0.08, 0.15]] : [[1, 1, 0.5], [3.93, 0.25, 0.08], [9.2, 0.05, 0.03]];
      parts.forEach(([r, a, d]) => { if (f * r > 12000) return; const g = ctx.createGain(); env(g, t, v * a, 0.004, d * 1.2); osc("sine", f * r, t, t + d * 1.2 + 0.05, g); g.connect(bus); });
    }
    function pluck(m, t, dur, v, bus, bend) {
      const f = hz(m), end = t + Math.max(0.25, dur) + 0.15, g = ctx.createGain(), lp = filt("lowpass", 3200, 1.6);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, end);
      lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.35);
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.connect(lp); lp.connect(g); g.connect(bus);
      if (bend) { o.frequency.setValueAtTime(f * 0.944, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); } else o.frequency.setValueAtTime(f, t);
      o.start(t); o.stop(end + 0.05);
    }
    function harp(m, t, dur) {
      const f = hz(m), end = t + dur, g = ctx.createGain(), b1 = filt("bandpass", 1100, 1.2), b2 = filt("bandpass", 2300, 2), mixh = gainNode(1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.06); g.gain.setValueAtTime(0.06, Math.max(t + 0.06, end - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
      const o = ctx.createOscillator(); o.type = "square"; o.frequency.value = f;
      const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 4.6; d.gain.value = f * 0.006; lfo.connect(d).connect(o.frequency); lfo.start(t); lfo.stop(end + 0.1);
      o.connect(b1); o.connect(b2); b1.connect(mixh); b2.connect(mixh); mixh.connect(g).connect(busLead);
      o.start(t); o.stop(end + 0.1);
    }
    // soft marimba chords on 2 and 4
    function keys(chord, t, v) { chord.forEach((m, k) => bar(m + 12, t + k * 0.008, v, busKeys, "marimba")); }
    // the clockwork: a tick and a lower tock, a woodblock each
    function tick(t, hi, v) { const g = ctx.createGain(), lp = filt("lowpass", 3000); env(g, t, v, 0.001, 0.05); const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(hi ? 1500 : 1100, t); o.frequency.exponentialRampToValueAtTime(hi ? 1200 : 900, t + 0.03); o.connect(lp).connect(g).connect(busPerc); o.start(t); o.stop(t + 0.07); }
    function shaker(t, v) { const g = ctx.createGain(), hp = filt("highpass", 6000); env(g, t, v, 0.01, 0.07); hiss(t, 0.08, hp); hp.connect(g).connect(busPerc); }
    const voices = { workshop: ["marimba", "celesta"], clock: ["box", "marimba"], saloon: ["twang", "harp"] }[room] || ["marimba", "celesta"];
    function lead(kind, m, t, d) {
      if (kind === "twang") pluck(m, t, d, 0.07, busLead, d > BEAT * 0.9);
      else if (kind === "harp") harp(m, t, d);
      else bar(m, t, kind === "box" ? 0.09 : kind === "celesta" ? 0.07 : 0.1, busLead, kind);
    }

    const at = (barT, e) => barT + Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
    function beat(n, t) {
      const barI = Math.floor(n / 4) % NB, chorus = Math.floor(n / (NB * 4)) % 2, b = n % 4, barT = t - b * BEAT;
      const name = PROG[barI], ch = CH[name], root = ch[0] % 12 + 36, mine = (e) => e >= b * 2 && e < b * 2 + 2;
      if (b === 0) bass(root + 12 * (root < 40 ? 1 : 0), t, BEAT * 0.9);
      if (b === 2) bass(root + 7 + (root + 7 > 50 ? -12 : 0), t, BEAT * 0.9);
      if ((barI === 7 || barI === 15) && b === 3) { bass(root + 2, t, BEAT * 0.45); bass(root + 4, at(barT, 7), BEAT * 0.4); }
      if (b === 1 || b === 3) keys(ch, t, 0.022);
      tick(t, b % 2 === 0, 0.035);
      if (dice(barI * 4 + b + chorus * 97) < 0.3) tick(at(barT, b * 2 + 1), 1, 0.02);
      shaker(at(barT, b * 2 + 1), 0.014);
      TUNE[barI].forEach(([e, m, len]) => {
        if (!mine(e)) return;
        const st = at(barT, e), d = Math.max(BEAT * 0.4, (at(barT, e + len) - st) * 0.92);
        if (chorus === 0) lead(voices[0], m, st, d);
        else if (barI >= 4) lead(voices[1], voices[1] === "harp" || voices[1] === "celesta" ? m : m, st, d);
      });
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
    if (!gain) { gain = chain(ac); band = Band(ac, gain, ROOM); }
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
  // a new room: the band changes voices at the next start (now, if it is playing)
  function room(id) {
    if (id === ROOM) return;
    ROOM = id;
    if (timer) { stop(); setTimeout(() => run(false), 650); }
  }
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
    KEY, isOn, setOn, soundChanged, duck, win, back, room, playing: () => !!timer,
    // for the sample: `secs` seconds of the band into an OfflineAudioContext through the same chain
    render(offline, secs, from = 0, rm = "workshop") {
      const g = chain(offline), b = Band(offline, g, rm);
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(LEVEL, 1.4);
      let t = 0.05, k = from; while (t < secs) { b.beat(k % CYCLE, t); k++; t += BEAT; }
      return offline.startRendering();
    },
  };
})();
