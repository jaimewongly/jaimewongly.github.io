// Teeny Golf: soft, cozy sounds made with the Web Audio API (no sound files).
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
  const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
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

  // loudness of each sound (to be matched with sound-lab tools/volume-check: the putt and the wall knock,
  // heard most, at the house -32; the wins no more than about 11 dB above)
  const LAB_LEVEL = { tap: 1.8, putt: 2.2, wall: 2.4, cog: 1.5, cone: 2.6, bob: 1.8, door: 2.2, sink: 1.6, cuckoo: 1.6,
    bong: 1.2, win: 1.3, card: 1.5, cancel: 2.0, tick: 2.4, hit: 2.0, note: 1.6, whoosh: 2.2, splash: 2.0, voice: 1.6 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (OFFSET = lab()'s own lead-in). Buzzes follow their own switch, not the sound
  // switch, so a muted game still buzzes. Every buzz call sits before any sound early-return.
  const OFFSET = 0.01;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // the cuckoo's two-note call, a falling third on a soft flute
  function cuckooCall(v, at, f = LN.E5) {
    v.tone({ at, f, dur: 0.2, vol: 0.07, type: 'triangle', lp: 2200, attack: 0.02, wet: 0.25 });
    v.tone({ at: at + 0.24, f: f * 0.8, dur: 0.3, vol: 0.07, type: 'triangle', lp: 2000, attack: 0.02, wet: 0.25 });
  }

  // each world's sign-off after the plunk: cuckoo, train whistle, a tea-cup clink...
  function tail(v, voice, at) {
    switch (voice) {
      case 'whistle': [[LN.A5, 0], [LN.C6, 0.02]].forEach(([f, d]) => v.tone({ at: at + d, f, dur: 0.42, vol: 0.045, type: 'triangle', lp: 2600, attack: 0.04, wet: 0.25 })); v.noise({ at, filter: 'bandpass', f: 2600, dur: 0.4, vol: 0.02, q: 4 }); break;
      case 'clink': [LN.E6, LN.B6].forEach((f, i) => v.bell({ at: at + i * 0.12, f, vol: 0.06, parts: LINST.glock, len: 0.6, wet: 0.3 })); break;
      case 'fanfare': [LN.G5, LN.C6].forEach((f, i) => v.tone({ at: at + i * 0.14, f, dur: 0.2, vol: 0.05, type: 'triangle', lp: 2200, attack: 0.015, wet: 0.25 })); break;
      case 'leaf': [LN.D6, LN.A5, LN.F6].forEach((f, i) => v.bell({ at: at + i * 0.09, f, vol: 0.05, parts: LINST.celesta, len: 0.6, wet: 0.35 })); break;
      case 'beep': [LN.E6, LN.G6, LN.C7].forEach((f, i) => v.tone({ at: at + i * 0.1, f, dur: 0.09, vol: 0.035, type: 'sine', lp: 5000, wet: 0.35 })); break;
      case 'bell': v.bell({ at, f: LN.G5, vol: 0.07, parts: LINST.chime, len: 1.2, wet: 0.4 }); v.bell({ at: at + 0.3, f: LN.D5, vol: 0.05, parts: LINST.chime, len: 1.2, wet: 0.4 }); break;
      case 'organ': [[LN.C5, 0], [LN.E5, 0.12], [LN.G5, 0.24]].forEach(([f, d]) => v.tone({ at: at + d, f, dur: 0.3, vol: 0.04, type: 'square', lp: 1500, attack: 0.02, wet: 0.25 })); break;
      default: cuckooCall(v, at);
    }
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    LN, LINST, lab, buzz,

    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    // a soft tick as the power ring passes each quarter
    tick(k) { lab(LAB_LEVEL.tick, (v) => v.tone({ f: 900 + k * 160, dur: 0.03, vol: 0.05, type: 'triangle', lp: 3000, attack: 0.002 })); },
    cancel() { lab(LAB_LEVEL.cancel, (v) => v.tone({ f: 520, to: 420, dur: 0.09, vol: 0.06, type: 'triangle', lp: 1800 })); },
    // the putt: a wooden "tock", fuller for a big putt
    putt(p) {
      buzz(p > 0.7 ? 'medium' : 'light');
      lab(LAB_LEVEL.putt, (v) => {
        v.tone({ f: 760 + 260 * p, to: 420, glide: 0.05, dur: 0.08, vol: 0.09 + 0.05 * p, type: 'triangle', lp: 2600 });
        v.noise({ filter: 'bandpass', f: 1800, dur: 0.03, vol: 0.04 + 0.03 * p, q: 1.5 });
      });
    },
    // the ball knocks a rail: soft, quieter for a gentle touch. Each world's rail has its own material.
    wall(imp, rail = 'wood') {
      const k = Math.max(0.25, Math.min(1, imp / 600));
      const R = { wood: [300, 190, 1500], soft: [220, 150, 900], stone: [380, 240, 1900], metal: [520, 360, 2600], cushion: [180, 130, 700] }[rail] || [300, 190, 1500];
      lab(LAB_LEVEL.wall, (v) => {
        v.tone({ f: R[0], to: R[1], glide: 0.05, dur: 0.07, vol: 0.09 * k, type: 'triangle', lp: R[2] });
        v.noise({ filter: 'lowpass', f: R[2] * 0.8, dur: 0.04, vol: 0.03 * k });
        if (rail === 'metal') v.bell({ f: LN.E6, vol: 0.02 * k, parts: LINST.glock, len: 0.2, wet: 0.1 });
      });
    },
    // the kit's bump voices, named by each world (world.sounds)
    hit(style, imp = 300) {
      const k = Math.max(0.35, Math.min(1, imp / 500));
      lab(LAB_LEVEL.hit, (v) => {
        switch (style) {
          case 'clink': v.bell({ f: LN.A5, vol: 0.08 * k, parts: LINST.glock, len: 0.35, wet: 0.2 }); v.tone({ f: 420, to: 300, dur: 0.05, vol: 0.05 * k, type: 'triangle', lp: 2000 }); break;
          case 'thup': v.tone({ f: 240, to: 150, glide: 0.06, dur: 0.09, vol: 0.1 * k, type: 'triangle', lp: 900 }); v.noise({ filter: 'lowpass', f: 900, dur: 0.06, vol: 0.05 * k }); break;
          case 'squish': v.tone({ f: 180, to: 120, glide: 0.1, dur: 0.12, vol: 0.1 * k, type: 'sine', lp: 700 }); v.noise({ filter: 'lowpass', f: 600, dur: 0.08, vol: 0.04 * k }); break;
          case 'boing': v.tone({ f: 330, to: 520, glide: 0.12, dur: 0.16, vol: 0.07 * k, type: 'sine', lp: 1800 }); break;
          case 'bonk': v.bell({ f: LN.D5, vol: 0.08 * k, parts: LINST.chime, len: 0.4, wet: 0.25 }); break;
          case 'knock': v.tone({ f: 340, to: 220, dur: 0.08, vol: 0.08 * k, type: 'triangle', lp: 1400 }); break;
          case 'ting': v.bell({ f: LN.E6, vol: 0.06 * k, parts: LINST.celesta, len: 0.5, wet: 0.3 }); break;
          case 'toot': v.tone({ f: LN.G4, dur: 0.16, vol: 0.06 * k, type: 'triangle', lp: 1600, attack: 0.02 }); v.tone({ at: 0.02, f: LN.B4, dur: 0.14, vol: 0.04 * k, type: 'triangle', lp: 1600, attack: 0.02 }); break;
          case 'whoosh': v.noise({ filter: 'bandpass', f: 700, to: 2400, glide: 0.25, dur: 0.28, vol: 0.06 * k, q: 1.2, attack: 0.05 }); break;
          case 'splash': v.noise({ filter: 'lowpass', f: 2400, to: 500, glide: 0.3, dur: 0.34, vol: 0.08, attack: 0.01 }); v.tone({ f: 500, to: 900, glide: 0.08, dur: 0.1, vol: 0.04, type: 'sine', lp: 2000 }); break;
          case 'paper': v.noise({ filter: 'highpass', f: 2600, dur: 0.06, vol: 0.05 * k }); v.tone({ f: 600, to: 420, dur: 0.05, vol: 0.04 * k, type: 'triangle', lp: 2400 }); break;
          default: v.tone({ f: 260, to: 170, glide: 0.06, dur: 0.08, vol: 0.09 * k, type: 'triangle', lp: 1100 });
        }
      });
    },
    // a chime tile: notes climb a gentle scale so a run of tiles plays a little tune
    note(n = 0) {
      const sc = [LN.C5, LN.D5, LN.E5, LN.G5, LN.A5, LN.C6, LN.D6, LN.E6];
      lab(LAB_LEVEL.note, (v) => v.bell({ f: sc[((n % sc.length) + sc.length) % sc.length], vol: 0.07, parts: LINST.celesta, len: 0.9, wet: 0.4 }));
    },
    // a brass cog: a bright little clink
    cog() { lab(LAB_LEVEL.cog, (v) => { v.bell({ f: LN.A5, vol: 0.08, parts: LINST.glock, len: 0.35, wet: 0.2 }); v.tone({ f: 420, to: 300, dur: 0.05, vol: 0.05, type: 'triangle', lp: 2000 }); }); },
    // a pine cone: a soft, woody thup
    cone() { lab(LAB_LEVEL.cone, (v) => { v.tone({ f: 240, to: 150, glide: 0.06, dur: 0.09, vol: 0.1, type: 'triangle', lp: 900 }); v.noise({ filter: 'lowpass', f: 900, dur: 0.06, vol: 0.05 }); }); },
    // the pendulum bob or a clock hand: a deep brass bonk
    bob() { lab(LAB_LEVEL.bob, (v) => v.bell({ f: LN.D5, vol: 0.08, parts: LINST.chime, len: 0.4, wet: 0.25 })); },
    door() { lab(LAB_LEVEL.door, (v) => v.tone({ f: 340, to: 220, dur: 0.08, vol: 0.08, type: 'triangle', lp: 1400 })); },
    // the cuckoo opens its door (soft, so a door that opens every few seconds never nags)
    peep() { lab(LAB_LEVEL.cuckoo * 0.45, (v) => cuckooCall(v, 0, LN.G5)); },
    // the ball drops in: a "plunk", then a little music-box run and the cuckoo
    sink(at = 0, voice = 'cuckoo') {
      // strong beats only: the drop, the top of the run, the cuckoo
      [['medium', 0.04], ['light', 0.42], ['medium', 0.7]].forEach(([k, t]) => buzz(k, at + t));
      lab(LAB_LEVEL.sink, (v) => {
        v.tone({ f: 620, to: 200, glide: 0.14, dur: 0.18, vol: 0.12, lp: 2000 });
        [[LN.C5, 0.16], [LN.E5, 0.26], [LN.G5, 0.36], [LN.C6, 0.46]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.musicBox, wet: 0.3 }));
      }, at);
      lab(LAB_LEVEL.voice, (v) => tail(v, voice, 0.7), at);
    },
    voice(at = 0, voice = 'cuckoo') { buzz('medium', at); lab(LAB_LEVEL.voice, (v) => tail(v, voice, 0), at); },
    // the hole card arrives
    card(at = 0) { buzz('success', at); lab(LAB_LEVEL.card, (v) => v.bell({ f: LN.G5, vol: 0.06, parts: LINST.chime, len: 0.8, wet: 0.35 }), at); },
    // one strike of the big clock (the world win strikes nine)
    bong(at = 0, last = false) {
      buzz(last ? 'heavy' : 'light', at);
      lab(LAB_LEVEL.bong, (v) => { v.bell({ f: LN.C4, vol: 0.12, parts: LINST.chime, len: 1.6, wet: 0.45 }); v.bell({ f: LN.G4, vol: 0.04, parts: LINST.chime, len: 1.2, wet: 0.45 }); }, at);
    },
    cuckoo(at = 0) { buzz('medium', at); lab(LAB_LEVEL.cuckoo, (v) => cuckooCall(v, 0), at); },
    // the world fanfare: a music-box tune over warm chords
    fanfare(at = 0) {
      [['medium', 0.02], ['light', 0.62], ['medium', 1.22], ['medium', 1.86]].forEach(([k, t]) => buzz(k, at + t));
      lab(LAB_LEVEL.win, (v) => {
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
