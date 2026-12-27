// Pinball prototype: soft, cozy sounds made with the Web Audio API (no sound files).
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
  let hush = false;      // set while a show's crowd of balls plays its sounds, so only the beat buzzes are felt
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic || hush) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // loudness of each sound (placeholders: to be matched with the sound-lab volume-check before any release)
  const LV = { tap: 1.8, flip: 3.1, wall: 2.2, bumper: 1.29, sling: 1.8, launch: 2.0, star: 1.6, drain: 1.6, ready: 1.6, win: 0.998, card: 1.5 };
  const BUMP_NOTES = [LN.C6, LN.E6, LN.G6];     // each bumper rings its own note, so a rally plays a chord
  const STAR_NOTES = [LN.G5, LN.B5, LN.D6];

  const api = {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    LN, LINST, lab, buzz,
    hush(v) { hush = !!v; },

    tap() { lab(LV.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    // a flipper snaps up: a small wooden clack (its buzz is at the call site, one per press)
    flip(side) {
      lab(LV.flip, (v) => {
        v.tone({ f: side < 0 ? 520 : 580, to: 300, glide: 0.04, dur: 0.06, vol: 0.08, type: 'triangle', lp: 2200 });
        v.noise({ filter: 'bandpass', f: 1500, dur: 0.025, vol: 0.04, q: 1.5 });
      });
    },
    // the ball knocks a rail: soft, quieter for a gentle touch
    wall(imp) {
      const k = Math.max(0.25, Math.min(1, imp / 700));
      lab(LV.wall, (v) => {
        v.tone({ f: 300, to: 190, glide: 0.05, dur: 0.07, vol: 0.09 * k, type: 'triangle', lp: 1500 });
        v.noise({ filter: 'lowpass', f: 1200, dur: 0.04, vol: 0.03 * k });
      });
    },
    // a pop bumper: a bright glockenspiel clink plus a little thump
    bumper(id = 0) {
      buzz('medium');
      lab(LV.bumper, (v) => {
        v.bell({ f: BUMP_NOTES[id % 3], vol: 0.08, parts: LINST.glock, len: 0.4, wet: 0.2 });
        v.tone({ f: 420, to: 300, dur: 0.05, vol: 0.05, type: 'triangle', lp: 2000 });
      });
    },
    // a kicker: a rubbery boing
    sling() { buzz('light'); lab(LV.sling, (v) => v.tone({ f: 330, to: 520, glide: 0.1, dur: 0.14, vol: 0.07, type: 'sine', lp: 1800 })); },
    // the plunger lets go: a spring and a tock, fuller for a big pull
    launch(p) {
      buzz(p > 0.7 ? 'medium' : 'light');
      lab(LV.launch, (v) => {
        v.tone({ f: 200 + 120 * p, to: 620 + 300 * p, glide: 0.16, dur: 0.2, vol: 0.06 + 0.03 * p, type: 'triangle', lp: 2400 });
        v.noise({ filter: 'bandpass', f: 1800, dur: 0.03, vol: 0.04 + 0.03 * p, q: 1.5 });
      });
    },
    // the plunger creaks as it is pulled (one tick per quarter)
    tick(k) { buzz('select'); lab(LV.tap, (v) => v.tone({ f: 700 - k * 90, dur: 0.03, vol: 0.05, type: 'triangle', lp: 2600, attack: 0.002 })); },
    // a star lights up
    star(id = 0) { buzz('light'); lab(LV.star, (v) => v.bell({ f: STAR_NOTES[id % 3], vol: 0.07, parts: LINST.celesta, len: 0.9, wet: 0.4 })); },
    // all three stars: a short music-box run (strong beats only for the buzzes)
    stars() {
      [['medium', 0.04], ['light', 0.36], ['medium', 0.6]].forEach(([k, t]) => buzz(k, t));
      lab(LV.win, (v) => [[LN.G5, 0], [LN.B5, 0.12], [LN.D6, 0.24], [LN.G6, 0.36], [LN.D6, 0.48], [LN.G6, 0.6]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.musicBox, wet: 0.3 })));
    },
    // the ball rolls away down the middle: a soft falling "ooh", never a buzzer (and no buzz: nothing punishes)
    drain() { lab(LV.drain, (v) => { v.tone({ f: LN.E5, to: LN.C5, glide: 0.22, dur: 0.3, vol: 0.06, type: 'sine', lp: 1800, attack: 0.02, wet: 0.3 }); v.tone({ at: 0.3, f: LN.G4, dur: 0.3, vol: 0.05, type: 'sine', lp: 1500, attack: 0.02, wet: 0.3 }); }); },
    // a new ball arrives on the plunger
    ready() { buzz('select'); lab(LV.ready, (v) => v.bell({ f: LN.E6, vol: 0.05, parts: LINST.glock, len: 0.4, wet: 0.25 })); },
    // the end card arrives
    card(at = 0) { buzz('success', at); lab(LV.card, (v) => v.bell({ f: LN.G5, vol: 0.06, parts: LINST.chime, len: 0.8, wet: 0.35 }), at); },
    // "So close!": three warm notes that end up, not down
    close(at = 0) { buzz('light', at); lab(LV.card, (v) => [[LN.E5, 0], [LN.G5, 0.16], [LN.C6, 0.32]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.06, parts: LINST.musicBox, wet: 0.35 })), at); },
    // "New high score!": a music-box tune over warm chords
    fanfare(at = 0) {
      [['medium', 0.02], ['light', 0.62], ['medium', 1.22], ['medium', 1.86]].forEach(([k, t]) => buzz(k, at + t));
      lab(LV.win, (v) => {
        const tune = [[LN.C5, 0], [LN.E5, 0.15], [LN.G5, 0.3], [LN.C6, 0.45], [LN.B5, 0.62], [LN.G5, 0.77], [LN.A5, 0.92], [LN.F5, 1.07],
          [LN.E5, 1.22], [LN.G5, 1.37], [LN.C6, 1.52], [LN.E6, 1.67], [LN.C6, 1.86]];
        tune.forEach(([f, t]) => v.bell({ at: t, f, vol: 0.075, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [0.62, [LN.G3, LN.D4]], [1.22, [LN.C4, LN.E4]], [1.86, [LN.C4, LN.G4]]].forEach(([t, ch]) =>
          ch.forEach((f) => v.tone({ at: t, f, dur: 0.55, vol: 0.035, type: 'triangle', lp: 900, attack: 0.03 })));
        [LN.C6, LN.G6].forEach((f) => v.bell({ at: 1.86, f, vol: 0.06, parts: LINST.chime, len: 1.6, wet: 0.4 }));
      }, at);
    },
    // a stand-up target drops: a woody knock and a note
    target(id = 0) { buzz('medium'); lab(LV.star, (v) => { v.tone({ f: 260, to: 180, dur: 0.06, vol: 0.08, type: 'triangle', lp: 1600 }); v.bell({ f: [LN.E5, LN.G5, LN.B5][id % 3], vol: 0.06, parts: LINST.celesta, len: 0.7, wet: 0.3 }); }); },
    // the end of a show: the balls left on the table pop into confetti. A quick little run of soft, round pops going
    // up (one per ball, six at most), no buzz
    pops(n = 1) {
      const S = [LN.C5, LN.E5, LN.G5, LN.A5, LN.C6, LN.E6], m = Math.max(1, Math.min(S.length, n));
      lab(LV.star * 1.63, (v) => { for (let i = 0; i < m; i++) { v.tone({ at: i * 0.045, f: S[i] * 0.8, to: S[i] * 1.5, glide: 0.035, dur: 0.07, vol: 0.05, attack: 0.002, wet: 0.3 }); v.noise({ at: i * 0.045, f: 2800, q: 1, dur: 0.02, vol: 0.015, attack: 0.001 }); } });
    },
    // an arrow lights after a trip up a side lane: a quick rising pair
    orbit(n = 0) { buzz('light'); lab(LV.star, (v) => [0, 1].forEach((i) => v.bell({ at: i * 0.08, f: [LN.C5, LN.D5, LN.E5, LN.G5, LN.A5][Math.min(4, n + i)], vol: 0.065, parts: LINST.glock, len: 0.5, wet: 0.3 }))); },
    // the spinner ticks round (no buzz: it would chatter)
    spin() { lab(LV.tap, (v) => v.tone({ f: 1500, dur: 0.022, vol: 0.035, type: 'triangle', lp: 3600, attack: 0.002 })); },
    // the ball drops into the dish, and pops back out
    dish() { buzz('medium'); lab(LV.star, (v) => { v.tone({ f: 240, to: 150, glide: 0.08, dur: 0.12, vol: 0.08, type: 'sine', lp: 1200 }); v.bell({ at: 0.1, f: LN.A5, vol: 0.06, parts: LINST.chime, len: 0.8, wet: 0.4 }); }); },
    eject() { buzz('light'); lab(LV.launch, (v) => v.tone({ f: 260, to: 700, glide: 0.1, dur: 0.14, vol: 0.06, type: 'triangle', lp: 2400 })); },
    // one of the three goals is done: a short happy run
    goal() {
      [['medium', 0.02], ['light', 0.26], ['medium', 0.5]].forEach(([k, t]) => buzz(k, t));
      lab(LV.win, (v) => [[LN.C5, 0], [LN.E5, 0.12], [LN.G5, 0.24], [LN.C6, 0.36], [LN.E6, 0.5]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.musicBox, wet: 0.3 })));
    },
    // the big show: a long music-box tune, with a buzz on its strong beats only
    show() {
      const tune = [[LN.G5, 0], [LN.C6, 0.25], [LN.E6, 0.5], [LN.G6, 0.75], [LN.E6, 1.0], [LN.C6, 1.25], [LN.D6, 1.5], [LN.B5, 1.75],
        [LN.A5, 2.0], [LN.C6, 2.25], [LN.F6, 2.5], [LN.A6, 2.75], [LN.G6, 3.0], [LN.E6, 3.25], [LN.D6, 3.5], [LN.G6, 3.75],
        [LN.E6, 4.0], [LN.G6, 4.25], [LN.C7, 4.5], [LN.G6, 4.75], [LN.A6, 5.0], [LN.F6, 5.25], [LN.D6, 5.5], [LN.B5, 5.75], [LN.C6, 6.0]];
      // (its buzzes are sent on the beat by the game, so a skipped show stops buzzing at once)
      lab(LV.win, (v) => {
        tune.forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [1, [LN.C4, LN.E4]], [1.5, [LN.G3, LN.D4]], [2, [LN.F3, LN.C4]], [3, [LN.C4, LN.G4]], [3.5, [LN.G3, LN.D4]], [4, [LN.C4, LN.E4]], [5, [LN.F3, LN.A3]], [5.5, [LN.G3, LN.D4]], [6, [LN.C4, LN.G4]]]
          .forEach(([t, ch]) => ch.forEach((f) => v.tone({ at: t, f, dur: 0.6, vol: 0.035, type: 'triangle', lp: 900, attack: 0.03 })));
        [LN.C6, LN.E6, LN.G6].forEach((f) => v.bell({ at: 6.0, f, vol: 0.055, parts: LINST.chime, len: 1.8, wet: 0.4 }));
      });
    },
    music: null,
  };

  // ---- the quiet tune: an eight-bar chiptune loop that sits well under the ball sounds ----
  api.music = (() => {
    const BEAT = 0.625, BAR = BEAT * 4;
    const bars = [
      [LN.C3, [[LN.E5, 0], [LN.G5, 1], [LN.C6, 2], [LN.G5, 3]]],
      [LN.A2, [[LN.E5, 0], [LN.A5, 1], [LN.C6, 2], [LN.A5, 3]]],
      [LN.F2, [[LN.F5, 0], [LN.A5, 1], [LN.C6, 2], [LN.A5, 3]]],
      [LN.G2, [[LN.D5, 0], [LN.G5, 1], [LN.B5, 2], [LN.D6, 3]]],
      [LN.C3, [[LN.E5, 0], [LN.C6, 1.5], [LN.G5, 2], [LN.E5, 3]]],
      [LN.E3, [[LN.G5, 0], [LN.B5, 1], [LN.E6, 2], [LN.B5, 3]]],
      [LN.F2, [[LN.A5, 0], [LN.C6, 1], [LN.F5, 2], [LN.A5, 3]]],
      [LN.G2, [[LN.B5, 0], [LN.G5, 1], [LN.D5, 2]]],
    ];
    let want = true, rest = false, next = 0, bar = 0, timer = null;
    function pump() {
      if (!want || rest || !on || !ctx || ctx.state !== 'running' || document.hidden) { next = 0; return; }
      const now = ctx.currentTime;
      // next far ahead: a time kept from an older context, whose clock was further on (a rebuilt one starts at 0)
      if (!next || next < now - 0.5 || next > now + BAR + 2) next = now + 0.15;
      while (next < now + 0.6) {
        const [bass, mel] = bars[bar % bars.length], at = next - now;
        lab(3.35, (v) => {
          [0, 2].forEach((b) => v.tone({ at: at + b * BEAT, f: bass * 2, dur: BEAT * 1.6, vol: 0.02, type: 'triangle', lp: 700, attack: 0.02 }));
          mel.forEach(([f, b]) => v.tone({ at: at + b * BEAT, f, dur: 0.26, vol: 0.011, type: 'square', lp: 1900, attack: 0.008, wet: 0.25 }));
        });
        bar++; next += BAR;
      }
    }
    return {
      get on() { return want; },
      set(v) { want = !!v; if (want && !timer) timer = setInterval(pump, 200); },
      rest(v) { rest = !!v; },
      start() { if (!timer) timer = setInterval(pump, 200); },
    };
  })();
  return api;
})();
