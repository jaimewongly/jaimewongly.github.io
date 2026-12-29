/* Shunting Yard sounds, made with the Web Audio API (no sound files). Built on Orbit Cipher's sound file
   (same volume chain, Sound Lab voice and loudness levels); the toot and the chuff are Choo-Choo Circuit's.
   Everything goes through one quiet master volume and a soft low-pass filter
   so nothing is sharp. The audio starts on the first tap or key press,
   because browsers only allow sound after the player does something. */
(function () {
  'use strict';
  let ctx = null, master = null, enabled = true, winH = null;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.027;
  // The loudness standard shared by all the games (hub notes: volume-standard.md): one master
  // volume, a gentle compressor so fanfares never get harsh, then a safety limiter for the peaks.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass'; soften.frequency.value = 6000; soften.Q.value = 0.3;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(soften); outChain(ctx, soften);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});   // a context closed by revive() rejects quietly
    return ctx;
  }

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // One soft note: sine (plus optional bell partial), quick attack, smooth fade.
  function note(freq, { at = 0, dur = 0.6, gain = 0.5, type = 'sine', partial = 0, attack = 0.006, slideTo = 0 } = {}) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    const o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur * 0.9);
    o.connect(g); o.start(t); o.stop(t + dur + 0.05);
    if (partial) {   // a faint higher overtone makes it sound glassy / bell-like
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(gain * partial, t + attack);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
      g2.connect(master);
      const o2 = c.createOscillator();
      o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.76, t);
      o2.connect(g2); o2.start(t); o2.stop(t + dur);
    }
  }

  // ---------- Sound Lab voice ----------
  // A tiny copy of the Sound Lab's voice (sound-lab/js/synth.js), so the sounds Jaime picked there
  // play just as she heard them. They go into the same master volume (and limiter) as every other
  // sound. The soft "room" echo and the noise are made once per audio context, so a fresh context
  // after the phone wakes up gets its own.
  const LN = {};   // note names, e.g. LN.A5 = 880
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) LN[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  // bell recipes: [frequency ratio, loudness, seconds to fade]
  const LINST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
  };
  const labKits = new WeakMap();
  function labKit(c) {
    let k = labKits.get(c);
    if (k && k.master === master) return k;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver(), soft = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
    room.connect(soft).connect(verb).connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    k = { master, room, noise: nb };
    labKits.set(c, k);
    return k;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // play one Sound Lab recipe: draw(v) uses v.tone / v.noise / v.bell; level = its loudness match
  function lab(level, draw, at = 0) {
    const c = ensure(); if (!c || !master) return;
    const K = labKit(c), t0 = c.currentTime + 0.01 + at;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(master); wet.connect(K.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const filt = (node, o) => {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        labEnv(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filt(osc, o).connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K.noise;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of o.parts) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    draw(v);
  }

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { remove: 3.85, chime: 1.51, starDone: 1.46, boop: 4.84, tap: 6.5 };

  // the win (js/winsound.js) goes through js/winfx.js into the master volume, so the sound switch and limiter apply
  const WIN_GAIN = 3.84;

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {            // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return 0;
    const ms = Math.round(at * 1000);
    if (ms <= 0) { window.cozyHaptic(kind); return 0; }
    return setTimeout(() => window.cozyHaptic(kind), ms);
  }
  let winBuzz = [];   // the win show's buzzes, cancelled with its sound

  const Sfx = {
    buzz,
    setEnabled(on) { enabled = !!on; if (on) ensure(); else if (ctx && ctx.state === 'running') ctx.suspend(); },
    get enabled() { return enabled; },

    // the engine moves: a soft chuff about every quarter second for as long as it drives (Choo-Choo Circuit's puff)
    chuff(secs) {
      Sfx.stopChuff();
      const n = Math.max(1, Math.round(secs / 0.24));
      for (let k = 0; k < n; k++) chuffT.push(setTimeout(() => {
        lab(9.11, (v) => v.noise({ filter: 'bandpass', f: k % 2 ? 680 : 540, to: k % 2 ? 340 : 270, q: 0.8, dur: 0.11, vol: k % 2 ? 0.07 : 0.095, attack: 0.012 }));
      }, k * 240));
    },
    stopChuff() { chuffT.forEach(clearTimeout); chuffT = []; },
    // the cars meet: a coupling clank, metal on metal, with a small thump
    clank() {
      buzz('light');
      lab(LAB_LEVEL.boop, (v) => {
        v.tone({ f: 1320, dur: 0.07, vol: 0.05, type: 'triangle', lp: 4200, attack: 0.001 });
        v.tone({ at: 0.012, f: 1870, dur: 0.05, vol: 0.035, type: 'triangle', lp: 4200, attack: 0.001 });
        v.noise({ f: 2600, dur: 0.04, vol: 0.06, q: 2.2, attack: 0.001 });
        v.tone({ f: 160, to: 110, glide: 0.05, dur: 0.1, vol: 0.1, type: 'triangle', lp: 700, attack: 0.002 });
      });
    },
    // the coupling lets go: a lighter clink
    uncouple() { lab(LAB_LEVEL.tap, (v) => { v.tone({ f: 1500, dur: 0.05, vol: 0.06, type: 'triangle', lp: 4000, attack: 0.001 }); v.noise({ at: 0.03, f: 3000, dur: 0.03, vol: 0.04, q: 3 }); }); },
    // the switches change over: two quick clicks
    points() {
      buzz('select');
      lab(LAB_LEVEL.tap, (v) => [0, 0.07].forEach((at, i) => { v.tone({ at, f: i ? 1900 : 2300, dur: 0.03, vol: 0.075, type: 'triangle', lp: 4200, attack: 0.001 }); v.noise({ at, f: 3600, dur: 0.02, vol: 0.05, q: 3, attack: 0.001 }); }));
    },
    // the turntable turns: a low wooden rumble and a few ticks
    turn() {
      buzz('medium');
      lab(LAB_LEVEL.boop, (v) => {
        v.noise({ f: 220, to: 160, dur: 1.3, vol: 0.06, q: 0.7, attack: 0.15, filter: 'lowpass' });
        for (let k = 0; k < 6; k++) v.tone({ at: 0.1 + k * 0.2, f: 1700 + (k % 2) * 200, dur: 0.03, vol: 0.05, type: 'triangle', lp: 4000, attack: 0.001 });
      });
    },
    // it locks into place
    clunk() { buzz('light'); lab(LAB_LEVEL.boop, (v) => { v.tone({ f: 170, to: 100, glide: 0.06, dur: 0.14, vol: 0.12, type: 'triangle', lp: 800, attack: 0.003 }); v.noise({ f: 900, dur: 0.05, vol: 0.05, q: 1.4, attack: 0.002 }); }); },
    // cars on the train picked to drop: a soft wooden tock
    pick() { buzz('select'); lab(LAB_LEVEL.boop, (v) => v.tone({ f: 520, to: 600, glide: 0.04, dur: 0.08, vol: 0.09, type: 'triangle', lp: 2400, attack: 0.002 })); },
    // can't do that: a soft low boop, no buzz
    nope() { lab(LAB_LEVEL.boop, (v) => v.tone({ f: 240, to: 200, glide: 0.08, dur: 0.14, vol: 0.08, type: 'sine', lp: 1200, attack: 0.01 })); },
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick (every sound has its buzz here)
    tap() { buzz('select'); lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    // undo: a soft step down
    undo() { buzz('light'); lab(LAB_LEVEL.boop, (v) => v.tone({ f: 150, to: 100, glide: 0.06, dur: 0.12, vol: 0.12, type: 'triangle', lp: 800, attack: 0.003 })); },
    // a hint: two soft, low bells, like a quiet "here"
    hint() {
      buzz('light');
      lab(LAB_LEVEL.chime, (v) => [[LN.E6, 0], [LN.A5, 0.13]].forEach(([f, at]) => v.bell({ at, f, vol: 0.08, parts: LINST.celesta, len: 1.2, wet: 0.45 })));
    },

    // the win sound, timed to the show (js/winsound.js); a skip or a new puzzle stops it (a quick fade)
    win(plan) {
      // haptics on the show's strong beats: the first lamp, the whistle, setting off, the second whistle, the stop
      winBuzz.forEach(clearTimeout);
      winBuzz = [['medium', 0.04], ['medium', plan.whistle], ['light', plan.depart + 0.5], ['medium', plan.whistle2], ['light', plan.stop]].map(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master || !window.WinSound) return;
      if (winH) { winH.stop(); winH = null; }
      winH = window.WinSound.play(c, master, WIN_GAIN, plan);
    },
    stopWin() { winBuzz.forEach(clearTimeout); winBuzz = []; if (winH) { winH.stop(); winH = null; } },
    // the win card: three soft bells
    chime() {
      lab(LAB_LEVEL.chime, (v) => [[LN.G5, 0], [LN.D6, 0.1], [LN.G6, 0.2]].forEach(([f, at]) => v.bell({ at, f, vol: 0.12, parts: LINST.chime, wet: 0.4 })));
    },
  };
  let chuffT = [];
  window.Sfx = Sfx;
})();
