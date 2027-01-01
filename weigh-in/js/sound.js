/* Best in Show sounds, made with the Web Audio API (no sound files). Built on Seating Plan's sound file (same volume
   chain, Sound Lab voice and loudness levels): wooden scale clicks, a soft tip thunk, felt-piano notes. Everything goes through one quiet master volume and a soft low-pass
   filter so nothing is sharp. The audio starts on the first tap or key press. */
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

  // A soft felt-piano note: a round sine with two faint harmonics, a muffled hammer, a gentle fade.
  function felt(v, f, at, vol, len = 1, lp = 2400) {
    v.tone({ at, f, dur: 1.5 * len, vol, attack: 0.007, lp, wet: 0.1 });
    v.tone({ at, f: f * 2.002, dur: 0.7 * len, vol: vol * 0.25, attack: 0.006, lp, wet: 0.1 });
    v.tone({ at, f: f * 3.004, dur: 0.3 * len, vol: vol * 0.07, attack: 0.005, lp });
    v.noise({ at, f: Math.min(f * 2, 1400), filter: 'lowpass', dur: 0.025, vol: vol * 0.2, q: 0.7, attack: 0.002 });
  }
  // A wooden click: a short knock on a hardwood block (a bright tap plus a low body), no ring.
  function wood(v, at, vol, f = 1900) {
    v.noise({ at, f, dur: 0.03, vol, q: 2.2, attack: 0.001 });
    v.noise({ at, f: 420, filter: 'lowpass', dur: 0.05, vol: vol * 1.1, q: 0.7, attack: 0.002 });
    v.tone({ at, f: f * 0.42, dur: 0.06, vol: vol * 0.5, type: 'triangle', attack: 0.002, lp: 2600 });
  }
  // the scale tips and settles: a soft low thunk with a little wooden rattle after it
  function thunk(v, at, vol) {
    v.tone({ at, f: 150, to: 78, glide: 0.16, dur: 0.22, vol, attack: 0.004, lp: 700 });
    v.noise({ at, f: 260, filter: 'lowpass', dur: 0.09, vol: vol * 0.7, q: 0.6, attack: 0.002 });
    wood(v, at + 0.07, vol * 0.28, 2300);
  }
  // A tiny crystal-glass tink: a high sine, a twin a few hertz off for shimmer, a faint upper partial, a quick decay.
  function tink(v, f, at, vol) {
    v.tone({ at, f, dur: 0.5, vol, attack: 0.002, wet: 0.08 });
    v.tone({ at, f: f + 5, dur: 0.45, vol: vol * 0.7, attack: 0.002, wet: 0.08 });
    v.tone({ at, f: f * 2.32, dur: 0.12, vol: vol * 0.25, attack: 0.002 });
  }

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

    // a spot on the card is picked: a light wooden tick
    pick() { buzz('select'); lab(LAB_LEVEL.remove, (v) => wood(v, 0, 0.035, 2600)); },
    // a weight is written in: a wooden scale click, a touch lower for heavier numbers
    set(n = 3) { buzz('select'); lab(LAB_LEVEL.remove, (v) => wood(v, 0, 0.06, 2300 - n * 120)); },
    // a weight is rubbed out: a soft slide
    clear() { buzz('light'); lab(LAB_LEVEL.remove, (v) => v.noise({ f: 1500, to: 900, glide: 0.12, dur: 0.14, vol: 0.035, q: 0.8, attack: 0.012 })); },
    // a scale tips and settles (a new puzzle, a tap on a scale): the soft tip thunk
    tip(at = 0) { buzz('light', at); lab(LAB_LEVEL.boop, (v) => thunk(v, at, 0.05)); },
    // a scale agrees with your numbers: one soft felt-piano note, rising with how many agree
    agree(i = 0, at = 0) {
      buzz('light', at);
      const f = [LN.C5, LN.E5, LN.G5, LN.A5, LN.C6, LN.D6][i % 6];
      lab(LAB_LEVEL.chime, (v) => felt(v, f, at, 0.07, 1));
    },
    // the swipe row turns a page of scales: a light tick
    page() { buzz('select'); lab(LAB_LEVEL.remove, (v) => wood(v, 0, 0.025, 2800)); },
    // a button with no sound of its own: the house Soft Tick
    tap() { buzz('select'); lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    undo() { buzz('light'); lab(LAB_LEVEL.boop, (v) => felt(v, LN.A3, 0, 0.05, 0.7, 1000)); },
    // a weight that doesn't fit, taken off by a hint: a soft low note (no buzz for a mistake)
    oops() { lab(LAB_LEVEL.boop, (v) => felt(v, LN.D3, 0, 0.05, 0.8, 1000)); },
    hint() {
      buzz('light');
      lab(LAB_LEVEL.chime, (v) => { felt(v, LN.E5, 0, 0.06, 1); felt(v, LN.A5, 0.14, 0.06, 1.2); tink(v, LN.E7, 0.14, 0.012); });
    },
    // the win sound, timed to the show (js/winsound.js); a skip or a new puzzle stops it (a quick fade)
    win(plan) {
      winBuzz.forEach(clearTimeout);
      const strong = [['medium', 0.02]];
      if (plan.beats.length > 2) strong.push(['light', plan.beats[Math.floor(plan.beats.length / 2)]]);
      strong.push(['light', plan.champAt + 0.4], ['medium', plan.prizeAt + 0.05]);
      winBuzz = strong.map(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master || !window.WinSound) return;
      if (winH) { winH.stop(); winH = null; }
      winH = window.WinSound.play(c, master, WIN_GAIN, plan);
    },
    stopWin() { winBuzz.forEach(clearTimeout); winBuzz = []; if (winH) { winH.stop(); winH = null; } },
    // the win card: a small fair ta-da with a burst of applause, and the last buzz of the show
    chime() {
      buzz('success');
      const c = ensure();
      if (c && master && window.WinSound && window.WinSound.chime) { if (winH) winH.stop(); winH = window.WinSound.chime(c, master, WIN_GAIN); }
      else       lab(LAB_LEVEL.chime, (v) => [[LN.G4, 0], [LN.D5, 0.11], [LN.G5, 0.22]].forEach(([f, at]) => felt(v, f, at, 0.08, 1.3)));
    },
  };
  window.Sfx = Sfx;
})();
