// Soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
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

  // Haptics (the iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: lab() starts notes 10 ms after the call, plus their "at".
  // Buzzes follow their own switch (the app's), not the sound switch, so they don't check "on".
  let tootAt = -1e9;   // the chug buzzes keep out of the way of the whistle's CHOO-choo
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { sun: 1.02, moon: 1.23, win: 1.33, clear: 0.97, mistake: 1.76, line: 1.12, tap: 1.8 };

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    buzz,

    // a sun: "Sunbeam" from the Sound Lab, a bright little glockenspiel note
    sun() { lab(LAB_LEVEL.sun, (v) => v.bell({ f: LN.A5, vol: 0.12, parts: LINST.glock, len: 0.4, wet: 0.25 })); },
    // a moon: "Moonbeam" from the Sound Lab, a soft, dreamy celesta note
    moon() { lab(LAB_LEVEL.moon, (v) => v.bell({ f: LN.E5, vol: 0.14, parts: LINST.celesta, len: 0.6, wet: 0.35 })); },
    // clearing a square, undo: "Puff" from the Sound Lab's house sounds, a little puff of air
    tick() { lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 })); },
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a rule break just appeared: "Sleepy Yawn" from the Sound Lab, a little wobbly yawn from the moon
    boop() { lab(LAB_LEVEL.mistake, (v) => v.tone({ f: LN.B4, to: LN.F5, glide: 0.12, dur: 0.24, vol: 0.12, type: "triangle", lp: 1600, attack: 0.03, vib: [6, 8] }), 0.06); },
    // a row or column is full and follows every rule: "Glock Pair" from the Sound Lab's house sounds
    chime(t = 0.05) {
      lab(LAB_LEVEL.line, (v) => {
        v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 });
      }, t);
    },
    // the engine sets off on its lap: a soft little toy whistle, toot-toot
    toot() {
      buzz("heavy", 0); buzz("medium", 0.26); tootAt = performance.now();   // CHOO-choo
      lab(0.9, (v) => [0, 0.26].forEach((at, i) => [LN.A5, LN.Db6].forEach((f) =>
        v.tone({ at, f, dur: i ? 0.3 : 0.16, vol: 0.045, type: "triangle", lp: 2200, attack: 0.03, vib: [5.5, 5], wet: 0.2 }))));
    },
    // the big engine pulling up on the win card. brake(): a soft hiss as its wheels spark; park(): it stops with a
    // low, round thunk and lets out a long sigh of steam. No buzz of their own (the game sends the last one).
    brake() { lab(5.61, (v) => v.noise({ filter: "bandpass", f: 3400, to: 1700, glide: 0.3, q: 1.6, dur: 0.36, vol: 0.035, attack: 0.06 })); },
    park() {
      lab(1.3, (v) => {
        v.tone({ f: 170, to: 95, glide: 0.08, dur: 0.18, vol: 0.12, attack: 0.004 });
        v.noise({ filter: "lowpass", f: 520, dur: 0.07, vol: 0.08, attack: 0.003 });
        v.noise({ at: 0.03, filter: "bandpass", f: 1500, to: 700, glide: 0.9, q: 0.7, dur: 1.1, vol: 0.05, attack: 0.1, wet: 0.2 });
      });
    },
    // one soft puff of the engine's chugga-chugga; strong puffs are a touch louder and lower
    chug(strong) {
      if (strong && performance.now() - tootAt > 450) buzz("light");   // strong puffs only, after the whistle
      lab(9.11, (v) => v.noise({ filter: "bandpass", f: strong ? 520 : 680, to: strong ? 260 : 340, q: 0.8, dur: 0.11, vol: strong ? 0.11 : 0.075, attack: 0.012 }));
    },
    // the win: "Music-Box Sky" from the Sound Lab, a sweet little music-box melody while night
    // sweeps the board and the morning comes back
    win(t = 0) {
      // the strong beats of the tune: E6 (the solve), C6, C6 (second phrase), the last G6. The first
      // one is 40 ms late so the 40 ms buzz limit doesn't swallow it after the "select" of the last piece
      [["medium", 0.04], ["light", 0.3], ["medium", 0.65], ["medium", 1.0]].forEach(([k, at]) => buzz(k, t + at));
      lab(LAB_LEVEL.win, (v) => [[LN.E6, 0], [LN.D6, 0.15], [LN.C6, 0.3], [LN.G5, 0.45], [LN.C6, 0.65], [LN.E6, 0.8], [LN.G6, 1.0]]
        .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: LINST.musicBox, wet: 0.35 })), t);
    },
  };
})();
