// Roly Poly Lanes: soft, cozy sounds made with the Web Audio API (no sound files). The voice is Teeny Golf's.
// Everything runs through one quiet master gain, a gentle low-pass filter, then the house compressor and limiter.
window.SND = (() => {
  let ctx = null, master = null, on = true;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.0988;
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
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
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
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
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

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (OFFSET = lab()'s own lead-in). Buzzes follow their own switch, not the sound
  // switch, so a muted game still buzzes. Every buzz call sits before any sound early-return.
  const OFFSET = 0.01;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // the rumble of a rolling ball: one looping noise through a low filter; the game sets how loud as the ball rolls
  let rum = null;
  function rumble(level) {
    if (level <= 0 || !on) { if (rum) { try { rum.g.gain.setTargetAtTime(0.0001, rum.c.currentTime, 0.05); rum.src.stop(rum.c.currentTime + 0.3); } catch (e) { /* ignore */ } rum = null; } return; }
    const c = ensure(); if (!c || !master) return;
    if (!rum || rum.c !== c) {
      const K = labKit(c), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = K.noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = 240; f.Q.value = 0.8; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(master); src.start();
      rum = { c, src, f, g };
    }
    rum.g.gain.setTargetAtTime(0.5 * level, c.currentTime, 0.06);
    rum.f.frequency.setTargetAtTime(170 + 160 * level, c.currentTime, 0.1);
  }

  const LEVEL = { tap: 1.8, roll: 2.0, pin: 2.2, crash: 1.5, gutter: 2.0, sweep: 1.6, spare: 1.5, strike: 1.3, win: 1.07, card: 1.5, friend: 1.6, ret: 1.8 };
  const pinKnock = (v, at, k, f) => {
    v.tone({ at, f, to: f * 0.62, glide: 0.04, dur: 0.07, vol: 0.085 * k, type: 'triangle', lp: 2600 });
    v.noise({ at, filter: 'bandpass', f: 2100, dur: 0.035, vol: 0.035 * k, q: 1.2 });
  };

  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on) rumble(0); },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    LN, LINST, lab, buzz, rumble,

    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    // letting go of the ball: a soft low "thud" on the boards
    roll(p) {
      buzz(p > 0.7 ? 'medium' : 'light');
      lab(LEVEL.roll, (v) => {
        v.tone({ f: 150 + 40 * p, to: 80, glide: 0.09, dur: 0.14, vol: 0.11, type: 'sine', lp: 700 });
        v.noise({ filter: 'lowpass', f: 700, dur: 0.06, vol: 0.04 });
      });
    },
    // one pin knocked: a hollow wooden tock (the game throttles these)
    pin(k = 1) { lab(LEVEL.pin, (v) => pinKnock(v, 0, Math.max(0.3, Math.min(1, k)), 520 + Math.random() * 260)); },
    // the ball meets the rack: a burst of tocks
    crash(n) {
      buzz(n >= 7 ? 'heavy' : 'medium');
      lab(LEVEL.crash, (v) => {
        v.tone({ f: 190, to: 90, glide: 0.08, dur: 0.14, vol: 0.1, type: 'sine', lp: 800 });
        for (let i = 0; i < Math.min(8, 2 + n); i++) pinKnock(v, i * 0.028 + Math.random() * 0.02, 1 - i * 0.07, 480 + Math.random() * 380);
      });
    },
    // the gutter: a soft hollow roll-away, nothing sad
    gutter() { lab(LEVEL.gutter, (v) => { v.tone({ f: 210, to: 150, glide: 0.2, dur: 0.24, vol: 0.07, type: 'sine', lp: 800 }); v.noise({ filter: 'lowpass', f: 500, dur: 0.2, vol: 0.03, attack: 0.03 }); }); },
    // the sweep bar comes down and tidies the deck
    sweep() { lab(LEVEL.sweep, (v) => { v.noise({ filter: 'bandpass', f: 500, to: 900, glide: 0.5, dur: 0.55, vol: 0.035, q: 1, attack: 0.1 }); v.tone({ at: 0.5, f: 200, to: 150, dur: 0.08, vol: 0.06, type: 'triangle', lp: 900 }); }); },
    // the ball pops back up the return
    ret() { lab(LEVEL.ret, (v) => v.tone({ f: 260, to: 390, glide: 0.1, dur: 0.14, vol: 0.06, type: 'sine', lp: 1500 })); },
    friend() { lab(LEVEL.friend, (v) => [LN.E5, LN.G5].forEach((f, i) => v.tone({ at: i * 0.1, f, dur: 0.12, vol: 0.05, type: 'triangle', lp: 2200, attack: 0.015, wet: 0.2 }))); },
    // a spare: three rising bells
    spare(at = 0) {
      [['medium', 0.04], ['light', 0.36]].forEach(([k, t]) => buzz(k, at + t));
      lab(LEVEL.spare, (v) => [[LN.G5, 0], [LN.B5, 0.12], [LN.D6, 0.24], [LN.G6, 0.36]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.glock, len: 0.8, wet: 0.3 })), at);
    },
    // a strike: a music-box run up, a held chord, then a twinkle on top (about 2.4 s)
    strike(at = 0) {
      // strong beats only: the first note, the top of the run, the chord, the last twinkle
      [['heavy', 0.04], ['medium', 0.3], ['light', 0.6], ['medium', 1.2], ['medium', 2.0]].forEach(([k, t]) => buzz(k, at + t));
      lab(LEVEL.strike, (v) => {
        [[LN.C5, 0], [LN.E5, 0.1], [LN.G5, 0.2], [LN.C6, 0.3], [LN.E6, 0.45], [LN.G6, 0.6], [LN.E6, 0.9], [LN.G6, 1.05], [LN.C7, 1.2]]
          .forEach(([f, t]) => v.bell({ at: t, f, vol: 0.075, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [0.6, [LN.F3, LN.C4]], [1.2, [LN.C4, LN.E4, LN.G4]]].forEach(([t, ch]) =>
          ch.forEach((f) => v.tone({ at: t, f, dur: 0.6, vol: 0.035, type: 'triangle', lp: 900, attack: 0.03 })));
        [LN.G6, LN.C7, LN.E7].forEach((f, i) => v.bell({ at: 1.7 + i * 0.15, f, vol: 0.05, parts: LINST.chime, len: 1.2, wet: 0.4 }));
      }, at);
    },
    // the score counting up at the end: a soft tick (first and last only get a buzz, from the game)
    // a confetti cannon going off in a win show: a soft "pfup" of air with a tiny pop on top (no buzz)
    cannon() { lab(LEVEL.tap * 2.22, (v) => { v.noise({ filter: 'lowpass', f: 1800, to: 500, dur: 0.16, vol: 0.07, attack: 0.008 }); v.tone({ f: 300, to: 560, glide: 0.05, dur: 0.07, vol: 0.05, type: 'sine', lp: 2000, attack: 0.003 }); }); },
    count(k) { lab(LEVEL.tap, (v) => v.tone({ f: 700 + k * 60, dur: 0.03, vol: 0.05, type: 'triangle', lp: 3000, attack: 0.002 })); },
    card(at = 0) { buzz('success', at); lab(LEVEL.card, (v) => v.bell({ f: LN.G5, vol: 0.06, parts: LINST.chime, len: 0.8, wet: 0.35 }), at); },
    // the game's end: the house music-box fanfare over warm chords
    fanfare(at = 0) {
      [['medium', 0.02], ['light', 0.62], ['medium', 1.22], ['medium', 1.86]].forEach(([k, t]) => buzz(k, at + t));
      lab(LEVEL.win, (v) => {
        const tune = [[LN.C5, 0], [LN.E5, 0.15], [LN.G5, 0.3], [LN.C6, 0.45], [LN.B5, 0.62], [LN.G5, 0.77], [LN.A5, 0.92], [LN.F5, 1.07],
          [LN.E5, 1.22], [LN.G5, 1.37], [LN.C6, 1.52], [LN.E6, 1.67], [LN.C6, 1.86]];
        tune.forEach(([f, t]) => v.bell({ at: t, f, vol: 0.075, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [0.62, [LN.G3, LN.D4]], [1.22, [LN.C4, LN.E4]], [1.86, [LN.C4, LN.G4]]].forEach(([t, ch]) =>
          ch.forEach((f) => v.tone({ at: t, f, dur: 0.55, vol: 0.035, type: 'triangle', lp: 900, attack: 0.03 })));
        [LN.C6, LN.G6].forEach((f) => v.bell({ at: 1.86, f, vol: 0.06, parts: LINST.chime, len: 1.6, wet: 0.4 }));
      }, at);
    },
  };
  return api;
})();
