// Toot Toot Rally: soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain, a gentle low-pass, then the house compressor and limiter
// (the shared loudness standard, the same chain as Mole Pop).
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noiseBuf = null;
  // voices: one-shot sounds playing now. A friend's item sound is left out while many are already playing (a busy
  // pile-up down the road), so a phone never has to build and mix dozens of little sounds at once
  let voices = 0;
  const FRIEND_VOICES = 20;
  const ended = () => { voices = Math.max(0, voices - 1); };
  const VOLUME = 0.0988;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); voices = 0;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
      master = ctx.createGain(); master.gain.value = VOLUME; master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      engine = null; hiss = null; deck = null; pinkBuf = null;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // phones pause audio when you leave; the next real tap builds a fresh context (the house pattern)
  let stale = false;
  document.addEventListener("visibilitychange", () => { stale = true; if (document.hidden) engineOff(); });
  window.addEventListener("pageshow", () => { stale = true; });
  function revive() {
    if (ctx && !(stale || ctx.__houseStuck || ctx.state !== "running")) return;
    if (ctx && performance.now() - (ctx.__born || 0) < 1000) return;
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; stale = false;
    const c = ensure(); if (!c) return;
    c.__born = performance.now();
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function tone(freq, dur, o) {
    o = o || {}; const c = ensure(); if (!c) return;
    const t = c.currentTime + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || "triangle"; osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = o.vol == null ? 0.5 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master); osc.start(t); osc.stop(t + dur + 0.05); voices++; osc.onended = ended;
  }
  function noise(dur, o) {
    o = o || {}; const c = ensure(); if (!c) return;
    const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = o.ft || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t); f.Q.value = o.q || 1;
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + dur);
    const v = o.vol == null ? 0.4 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); voices++; s.onended = ended;
  }

  // the engine: a soft putt-putt whose pitch follows the speed, kept quiet so it never drones
  let engine = null;
  function engineSet(pct, boost) {
    const c = ensure(); if (!c) return;
    if (!engine) {
      const o1 = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o1.type = "triangle"; o2.type = "square"; lp.type = "lowpass"; lp.frequency.value = 520; g.gain.value = 0;
      lfo.frequency.value = 18; lg.gain.value = 0.35; lfo.connect(lg);
      const amp = c.createGain(); amp.gain.value = 0.65; lg.connect(amp.gain);
      const o2g = c.createGain(); o2g.gain.value = 0.18;
      o1.connect(amp); o2.connect(o2g).connect(amp); amp.connect(lp).connect(g).connect(master);
      o1.start(); o2.start(); lfo.start();
      engine = { o1, o2, lfo, g, lp };
    }
    const t = c.currentTime, p = Math.max(0, Math.min(1.5, pct));
    engine.o1.frequency.setTargetAtTime(62 + p * 70 + (boost ? 18 : 0), t, 0.08);
    engine.o2.frequency.setTargetAtTime(31 + p * 35, t, 0.08);
    engine.lfo.frequency.setTargetAtTime(9 + p * 22, t, 0.1);
    engine.lp.frequency.setTargetAtTime(380 + p * 520, t, 0.1);
    engine.g.gain.setTargetAtTime(0.16 + p * 0.1, t, 0.1);
  }
  function engineOff() { if (engine && ctx) { engine.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } }

  // the drift swish: a soft tyre swish under the music while you slide (Jaime: the old bright hiss was "a little abrasive").
  // Pink noise (warmer than white), a gentle low-pass at about 1.4 kHz and a high-pass to keep out rumble, kept low and
  // eased in, with a slow lazy sway so it breathes instead of scraping. The charge dings and the boost stay as they were.
  let hiss = null, pinkBuf = null;
  function pink(c) {   // two seconds of pink noise (Paul Kellet's filter), looped
    if (pinkBuf && pinkBuf.sampleRate === c.sampleRate) return pinkBuf;
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    const f = Math.floor(c.sampleRate * 0.02);   // a short cross-fade at the loop point, so the loop never clicks
    for (let i = 0; i < f; i++) { const a = i / f; d[n - f + i] = d[n - f + i] * (1 - a) + d[i] * a; }
    return (pinkBuf = b);
  }
  function driftOn(level) {
    const c = ensure(); if (!c) return;
    if (!hiss) {
      const s = c.createBufferSource(), hp = c.createBiquadFilter(), f = c.createBiquadFilter(), g = c.createGain(), sway = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      s.buffer = pink(c); s.loop = true;
      hp.type = "highpass"; hp.frequency.value = 220; hp.Q.value = 0.5;
      f.type = "lowpass"; f.frequency.value = 1400; f.Q.value = 0.4;
      lfo.frequency.value = 3.2; lg.gain.value = 0.18; sway.gain.value = 0.82; lfo.connect(lg).connect(sway.gain);
      g.gain.value = 0;
      s.connect(hp).connect(f).connect(sway).connect(g).connect(master); s.start(); lfo.start(); hiss = { s, f, g };
    }
    hiss.g.gain.setTargetAtTime(0.11 + level * 0.025, c.currentTime, 0.16);   // a soft swell in, never a sudden scrape
    hiss.f.frequency.setTargetAtTime(1300 + level * 150, c.currentTime, 0.2);
  }
  function driftOff() { if (hiss && ctx) hiss.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); }

  // the boardwalk: a soft wooden clatter under the wheels (low filtered noise, pulsed plank by plank with the speed)
  let deck = null;
  function deckSet(onDeck, pct) {
    const c = ctx; if (!c || !on) return;
    if (!onDeck && !deck) return;
    if (!deck) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(), pulse = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = 300; f.Q.value = 1.4; f2.type = "lowpass"; f2.frequency.value = 900;
      lfo.type = "square"; lfo.frequency.value = 12; lg.gain.value = 0.5; pulse.gain.value = 0.5; lfo.connect(lg).connect(pulse.gain);
      g.gain.value = 0; s.connect(f).connect(f2).connect(pulse).connect(g).connect(master); s.start(); lfo.start();
      deck = { g, lfo, f };
    }
    const t = c.currentTime, p = Math.max(0, Math.min(1.4, pct));
    deck.g.gain.setTargetAtTime(onDeck ? 0.22 + p * 0.12 : 0, t, onDeck ? 0.05 : 0.08);
    deck.lfo.frequency.setTargetAtTime(6 + p * 18, t, 0.1);
    deck.f.frequency.setTargetAtTime(240 + p * 140, t, 0.1);
  }

  const api = {
    get on() { return on; },
    set on(v) { on = !!v; if (!on) { engineOff(); driftOff(); if (ctx) ctx.suspend().catch(() => {}); } else if (ctx) ctx.resume().catch(() => {}); },
    unlock() { ensure(); },
    engine: engineSet, engineOff: () => { engineOff(); deckSet(false, 0); }, driftOn, driftOff, deck: deckSet,
    // a drift charge level: a little rising ding (each level higher); the third is a bright "MAX" sparkle run on top
    star(n) {
      const i = Math.max(0, Math.min(2, n - 1)), f = [880, 1175, 1568][i];
      tone(f * 0.84, 0.16, { to: f, vol: 0.3, type: "sine" }); tone(f * 1.5, 0.3, { vol: 0.18, at: 0.06, type: "sine" });
      if (n >= 3) [2093, 2637, 3136].forEach((h, j) => tone(h, 0.22, { vol: 0.13, type: "sine", at: 0.12 + j * 0.06 }));
    },
    // the drift boost: a little race-car "vroom" (a quick engine rev up), a short bright whoosh and a tiny turbo chirp.
    // Kept level with the other effects (it used to be the loudest thing in the game)
    boost(n) {
      const top = 380 + n * 60, d = 0.26 + n * 0.04;
      tone(120, d, { to: top, type: "square", vol: 0.07, att: 0.02 });
      tone(240, d, { to: top * 2, type: "triangle", vol: 0.16, att: 0.02 });
      noise(0.2 + n * 0.04, { f: 1800, fto: 5200, q: 1.1, vol: 0.14 + n * 0.02, at: 0.06 });
      tone(1500, 0.14, { to: 2700, type: "sine", vol: 0.06, at: 0.12 });
    },
    // a boost pad: a bright rising zip with a sparkly chime on top (a little quieter than a 3-star drift boost)
    pad() {
      tone(330, 0.24, { to: 990, type: "triangle", vol: 0.14, att: 0.01 });
      noise(0.22, { f: 2400, fto: 6000, q: 1.2, vol: 0.1, at: 0.02 });
      tone(1568, 0.12, { vol: 0.1, type: "sine", at: 0.08 }); tone(2093, 0.16, { vol: 0.08, type: "sine", at: 0.14 });
    },
    // the Toot Toot Whistle: a cheerful two-toot train-whistle chord (soft sines with a breathy puff), then a steamy whoosh
    whistle(q) { q = q == null ? 1 : q;
      [0, 0.24].forEach((at, n) => {
        const d = n ? 0.34 : 0.18;
        [587, 740, 880].forEach((f, i) => tone(f, d, { type: i ? "sine" : "triangle", vol: [0.12, 0.09, 0.07][i] * q, att: 0.03, at }));
        noise(d, { f: 1500, q: 2.2, vol: 0.05 * q, att: 0.03, at });
      });
      noise(0.5, { f: 700, fto: 2600, q: 0.9, vol: 0.1 * q, at: 0.5, ft: "bandpass" });
    },
    // treasures popping out of your kart after a hit: soft little falling "plinks", one per treasure
    plink(n, p) { p = p || 1; for (let i = 0; i < n; i++) tone((1568 - i * 180) * p, 0.12, { type: "sine", vol: 0.11, at: i * 0.08 }); },
    hop() { tone(420, 0.1, { to: 620, vol: 0.15 }); },
    // a jump (js/jumps.js): a slide-whistle "wheee" up (longer for a big one, with a little twinkle), a soft thump to land
    whee(big) {
      const d = big ? 0.9 : 0.4;
      tone(520, d * 0.45, { to: big ? 1560 : 1180, type: "sine", vol: 0.2, att: 0.03 });
      tone(big ? 1560 : 1180, d * 0.55, { to: big ? 1250 : 980, type: "sine", vol: 0.16, at: d * 0.45 });
      noise(d * 0.6, { f: 1400, fto: 3600, q: 1.2, vol: 0.08 });
      if (big) [1760, 2093, 2637].forEach((f, i) => tone(f, 0.18, { vol: 0.08, type: "sine", at: 0.3 + i * 0.08 }));
    },
    // a beetle zooming up to say hello (Beetle Jungle Climb): a soft wing-whirr that swells, then a cheery "boop!"
    beetle() {
      for (let i = 0; i < 5; i++) tone(180 + i * 12, 0.07, { type: "triangle", vol: 0.05 + i * 0.012, at: i * 0.06 });
      tone(660, 0.12, { to: 990, type: "sine", vol: 0.2, at: 0.32 }); tone(990, 0.16, { type: "sine", vol: 0.13, at: 0.42 });
    },
    land(hard) {
      tone(150, 0.2, { to: 70, vol: 0.22 + hard * 0.2 }); noise(0.22, { f: 500, fto: 200, q: 0.7, vol: 0.12 + hard * 0.14, ft: "lowpass" });
      tone(330, 0.22, { to: 520, type: "sine", vol: 0.1, at: 0.08 });   // and a happy little boing
    },
    parcel() { tone(660, 0.1, { vol: 0.3 }); tone(990, 0.16, { vol: 0.3, at: 0.07 }); noise(0.12, { f: 3000, vol: 0.15 }); },
    parcelTaken() { tone(520, 0.08, { vol: 0.16, type: "sine" }); noise(0.16, { f: 1800, fto: 700, vol: 0.12 }); },   // a soft "taken" puff: you popped it, but you've already got an item
    sweet(p) { p = p || 1; tone(1320 * p, 0.09, { vol: 0.167, type: "sine" }); tone(1760 * p, 0.14, { vol: 0.152, type: "sine", at: 0.05 }); },   // a treasure: each world chimes at its own pitch (about -31.5, the house main sound; tune-up: -2.4 dB, was 0.22/0.2)
    throwIt() { noise(0.25, { f: 900, fto: 2400, vol: 0.25 }); },
    splat() { noise(0.3, { f: 500, fto: 180, q: 0.7, vol: 0.55, ft: "lowpass" }); tone(240, 0.22, { to: 110, vol: 0.25 }); },
    boing() { tone(200, 0.45, { to: 520, vol: 0.32, type: "sine" }); tone(260, 0.35, { to: 600, vol: 0.2, type: "sine", at: 0.18 }); },
    fizzLaunch() { noise(0.5, { f: 1500, fto: 5000, q: 1.4, vol: 0.32 }); },
    pop() { tone(700, 0.08, { vol: 0.4, type: "square" }); noise(0.2, { f: 2500, vol: 0.3 }); tone(500, 0.4, { to: 1200, vol: 0.18, at: 0.05 }); },
    squeak() { tone(1400, 0.07, { to: 1900, vol: 0.14, type: "square", at: 0 }); tone(1700, 0.08, { to: 1200, vol: 0.12, type: "square", at: 0.08 }); },   // the rubber duck
    yawn() { tone(560, 0.55, { to: 330, vol: 0.2, type: "sine" }); tone(840, 0.4, { to: 500, vol: 0.06, type: "sine", at: 0.05 }); },   // the Sleepy Cloud, when the music is off
    wake() { [659, 880, 1175].forEach((f, i) => tone(f, 0.14, { vol: 0.18, type: "triangle", at: i * 0.07 })); },   // "Wake up!"
    giggle() { [0, 0.09, 0.18].forEach((a, i) => tone(820 - i * 60, 0.08, { vol: 0.16, type: "sine", at: a })); },
    bump() { tone(160, 0.18, { to: 90, vol: 0.4 }); noise(0.12, { f: 400, vol: 0.2 }); },
    beep() { tone(1000, 0.08, { vol: 0.18, type: "square" }); tone(1000, 0.08, { vol: 0.18, type: "square", at: 0.16 }); },
    count(n) { tone(n ? 660 : 990, n ? 0.18 : 0.5, { vol: 0.3, type: "square" }); },
    ding(v) { const q = v == null ? 1 : v; tone(1245, 0.26, { vol: 0.16 * q, type: "triangle" }); tone(2490, 0.14, { vol: 0.05 * q, type: "sine" }); },   // the level crossing's bell (Tumbleweed Gulch)
    horn() { tone(392, 0.35, { vol: 0.22, type: "square" }); tone(523, 0.5, { vol: 0.22, type: "square", at: 0.3 }); },
    lap() { [784, 988, 1175].forEach((f, i) => tone(f, 0.18, { vol: 0.22, at: i * 0.09 })); },
    fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.6 : 0.2, { vol: 0.24, at: i * 0.13 })); },
    tick() { tone(1200, 0.04, { vol: 0.12, type: "sine" }); },

    // ---------- items (2026-12-26): every item has its own launch, every hit its own impact ----------
    // q: how near it is to you (1 = yours or right beside you; a friend's far down the road is quieter, or silent)
    // the roulette: a soft wooden tick per turn (quiet, a touch higher every other one), then a gentle ding when it lands
    rollTick(n) { tone(n % 2 ? 1180 : 1040, 0.035, { vol: 0.07, type: "sine", att: 0.004 }); noise(0.025, { f: 3200, q: 2, vol: 0.025, att: 0.003 }); },
    itemGet() { tone(1319, 0.24, { vol: 0.15, type: "sine" }); tone(1976, 0.32, { vol: 0.09, type: "sine", at: 0.07 }); tone(2637, 0.2, { vol: 0.04, type: "sine", at: 0.12 }); },
    // a boost's whoosh: air rushing past (a low swell, then a bright rush); s: how big, 0..1
    whoosh(s) { s = s == null ? 0.7 : s;
      noise(0.5 + s * 0.2, { ft: "lowpass", f: 380, fto: 1600, q: 0.6, vol: 0.12 + s * 0.08, att: 0.06 });
      noise(0.32, { f: 2600, fto: 800, q: 0.9, vol: 0.05 + s * 0.04, att: 0.03, at: 0.05 }); },
    launch(kind, q) { q = q == null ? 1 : q; const v = (x) => x * q;
      if (kind === "pie") {   // a wind-up and a soft "fwump" as it's lobbed
        tone(260, 0.16, { to: 520, type: "triangle", vol: v(0.16), att: 0.02 });
        noise(0.26, { ft: "lowpass", f: 500, fto: 1500, q: 0.8, vol: v(0.22), att: 0.03 });
        tone(780, 0.1, { to: 1180, type: "sine", vol: v(0.07), at: 0.12 });
      } else if (kind === "fizz") {   // the cork pops, then it fizzes off like a little rocket
        tone(950, 0.05, { vol: v(0.22), type: "square" }); noise(0.06, { f: 3000, q: 1.2, vol: v(0.2) });
        noise(0.55, { f: 1500, fto: 5200, q: 1.4, vol: v(0.26), at: 0.04 });
        tone(600, 0.45, { to: 1500, type: "sine", vol: v(0.06), at: 0.05 });
      } else if (kind === "jelly") {   // a wobbly "blorp" as it plops out the back
        tone(300, 0.2, { to: 150, type: "sine", vol: v(0.3) }); tone(420, 0.14, { to: 640, type: "sine", vol: v(0.12), at: 0.13 });
        noise(0.12, { ft: "lowpass", f: 600, vol: v(0.12), at: 0.1 });
      } else if (kind === "sleepy") {   // a soft, dreamy rising chime as the cloud drifts off
        [784, 988, 1319].forEach((f, i) => tone(f, 0.34, { vol: v(0.09), type: "sine", att: 0.04, at: i * 0.09 }));
        noise(0.5, { f: 900, fto: 1800, q: 0.7, vol: v(0.05), att: 0.1 });
      } else if (kind === "popper") {   // a bang, a crackle of paper and a little party toot
        noise(0.12, { f: 1600, q: 0.6, vol: v(0.42), att: 0.003 }); tone(190, 0.14, { to: 80, vol: v(0.26) });
        for (let i = 0; i < 7; i++) noise(0.03, { f: 3000 + Math.random() * 2500, q: 2, vol: v(0.07), att: 0.003, at: 0.08 + Math.random() * 0.4 });
        tone(660, 0.12, { vol: v(0.1), type: "square", at: 0.12 }); tone(880, 0.18, { vol: v(0.08), type: "square", at: 0.22 });
      } else if (kind === "duck") {   // a squeak and a soft plop as it hops on the bonnet
        tone(1400, 0.07, { to: 1900, vol: v(0.14), type: "square" }); tone(1700, 0.08, { to: 1200, vol: v(0.12), type: "square", at: 0.08 });
        tone(520, 0.12, { to: 260, type: "sine", vol: v(0.14), at: 0.18 });
      } else if (kind === "whistle") { api.whistle(q); api.whoosh(0.9 * q); }
      else if (kind === "tailwind") {   // a gust: a long rising and falling rush of air, with leaves rustling in it
        noise(1.1, { f: 420, fto: 1500, q: 0.8, vol: v(0.15), att: 0.25 });
        noise(0.7, { ft: "lowpass", f: 300, fto: 900, q: 0.5, vol: v(0.12), att: 0.15, at: 0.2 });
        for (let i = 0; i < 6; i++) noise(0.05, { f: 4200 + Math.random() * 1500, q: 1.5, vol: v(0.035), att: 0.01, at: 0.15 + Math.random() * 0.7 });
      }
    },
    hit(kind, q) { q = q == null ? 1 : q; const v = (x) => x * q;
      if (kind === "pie") {   // SPLAT: a wet slap, a squelch, and cream flecks pattering down
        noise(0.08, { f: 1200, q: 0.5, vol: v(0.4), att: 0.003 });
        noise(0.32, { ft: "lowpass", f: 700, fto: 160, q: 0.7, vol: v(0.5), at: 0.02 }); tone(230, 0.24, { to: 95, vol: v(0.25), at: 0.01 });
        for (let i = 0; i < 4; i++) tone(1500 + Math.random() * 900, 0.05, { vol: v(0.05), type: "sine", at: 0.16 + i * 0.06 });
      } else if (kind === "fizz") {   // POP: a bright pop and a fizzy spray
        tone(700, 0.08, { vol: v(0.4), type: "square" }); noise(0.08, { f: 2000, q: 0.6, vol: v(0.35), att: 0.003 });
        noise(0.4, { f: 3000, fto: 6000, q: 1, vol: v(0.16), at: 0.05 }); tone(500, 0.4, { to: 1200, vol: v(0.18), at: 0.05 });
      } else if (kind === "jelly" || kind === "weed") {   // BOING: a springy wobble
        tone(200, 0.45, { to: 520, vol: v(0.32), type: "sine" }); tone(260, 0.35, { to: 600, vol: v(0.2), type: "sine", at: 0.18 });
        tone(330, 0.18, { to: 260, vol: v(0.1), type: "triangle", at: 0.42 });
      }
    },
    gotcha() { [1175, 1568].forEach((f, i) => tone(f, 0.14, { vol: 0.12, type: "triangle", at: 0.05 + i * 0.08 })); },   // yours landed on a friend
    duckBlock(q) { q = q == null ? 1 : q;   // the duck takes the hit: a big squeak and a rubbery bounce
      tone(1300, 0.09, { to: 2100, vol: 0.18 * q, type: "square" }); tone(1900, 0.1, { to: 1100, vol: 0.15 * q, type: "square", at: 0.09 });
      tone(300, 0.3, { to: 700, vol: 0.18 * q, type: "sine", at: 0.05 }); },
    // [hamster] the seed splash (Hamster Hideaway): a dry, soft rattle of sunflower seeds landing, thinning out
    seedRattle() {
      noise(0.32, { f: 1500, fto: 800, q: 0.6, vol: 0.045, att: 0.012 });
      for (let i = 0; i < 24; i++) { const a = Math.pow(i / 24, 1.7) * 0.6; noise(0.022, { f: 2300 + Math.random() * 2400, q: 3.2, vol: 0.075 * (1 - a) + 0.012, att: 0.002, at: a + Math.random() * 0.02 }); }
    },
    confettiHit() { noise(0.6, { f: 3800, fto: 2000, q: 0.8, vol: 0.09, att: 0.02 }); for (let i = 0; i < 8; i++) noise(0.03, { f: 3500 + Math.random() * 2500, q: 2, vol: 0.05, att: 0.003, at: Math.random() * 0.6 }); },
  };
  // a friend's (q under 1) launch, hit or duck sound: whole or not at all, and not at all while many are playing
  for (const k of ["launch", "hit", "duckBlock"]) {
    const f = api[k];
    api[k] = function () { const q = k === "duckBlock" ? arguments[0] : arguments[1]; if (q != null && q < 1 && voices > FRIEND_VOICES) return; return f.apply(api, arguments); };
  }
  return api;
})();
