// Toot Toot Rally: soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain, a gentle low-pass, then the house compressor and limiter
// (the shared loudness standard, the same chain as Mole Pop).
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noiseBuf = null;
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
      ctx = new AC();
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
    if (ctx && !(stale || ctx.state !== "running") ) return;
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
    osc.connect(g).connect(master); osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noise(dur, o) {
    o = o || {}; const c = ensure(); if (!c) return;
    const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = o.ft || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t); f.Q.value = o.q || 1;
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + dur);
    const v = o.vol == null ? 0.4 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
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
    whistle() {
      [0, 0.24].forEach((at, n) => {
        const d = n ? 0.34 : 0.18;
        [587, 740, 880].forEach((f, i) => tone(f, d, { type: i ? "sine" : "triangle", vol: [0.12, 0.09, 0.07][i], att: 0.03, at }));
        noise(d, { f: 1500, q: 2.2, vol: 0.05, att: 0.03, at });
      });
      noise(0.5, { f: 700, fto: 2600, q: 0.9, vol: 0.1, at: 0.5, ft: "bandpass" });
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
    sweet(p) { p = p || 1; tone(1320 * p, 0.09, { vol: 0.22, type: "sine" }); tone(1760 * p, 0.14, { vol: 0.2, type: "sine", at: 0.05 }); },   // a treasure: each world chimes at its own pitch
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
  };
  return api;
})();
