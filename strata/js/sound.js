// Strata: soft sounds made with the Web Audio API (no sound files). The engine (the Sound Lab voice, the house
// compressor and limiter, the wake-up after switching apps) is Hoodoo Digs' (and Snug Lunch's), with its measured master volume.
// Chiptune here means square and triangle voices, always through a soft low-pass so nothing is harsh.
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
  function lab(level, draw, at = 0, bus = null) {
    const c = ensure(); if (!c || !master) return;
    const K = labKit(c), t0 = c.currentTime + 0.01 + at;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    if (bus && bus.context === c && bus.wet) { dry.connect(bus); wet.connect(bus.wet); }   // music: a skip hushes both
    else { dry.connect(master); wet.connect(K.room); }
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


  // loudness of each sound. The crumble is the sound heard most; its recipe and level start from Hoodoo Digs' measured
  // hammer (-33/-30), the piece pop from its found ding, the win tune from its measured win level (-22).
  const LAB_LEVEL = { tap: 3.6, pick: 3.0, crumble: 2.27, pop: 1.2, nope: 6.3, gold: 1.5, fault: 2.2, fall: 2.6, thunder: 2.2, crystal: 1.6, set: 3.0, layer: 1.6, win: 1.99, drop: 2.6, clack: 3.4, chime: 1.9, run: 1.5, chain: 2.0, reveal: 1.5, tease: 1.6, perfect: 1.6, descend: 1.6 };
  const RUN = [LN.D5, LN.E5, LN.Gb5, LN.A5, LN.B5, LN.D6, LN.E6, LN.Gb6, LN.A6];
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const tri = (v, o) => v.tone(Object.assign({ type: "triangle", lp: 2400, attack: 0.004 }, o));

  // the win tune: a warm marimba-and-bass tune echoing round the cave (about 9 s), then a ringing finish; on its own
  // bus so a skip hushes it at once
  let musicBus = null;
  function hush() {
    if (!musicBus || !ctx) { musicBus = null; return; }
    try {
      const t = ctx.currentTime, b = musicBus;
      [b.gain, b.wet.gain].forEach((g) => { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.12); });
      setTimeout(() => { try { b.disconnect(); b.wet.disconnect(); } catch (e) { /* gone */ } }, 300);
    } catch (e) { /* ignore */ }
    musicBus = null;
  }
  const BEAT = 60 / 112;
  const mar = (v, o) => { v.tone(Object.assign({ type: "sine", attack: 0.002, lp: 3000 }, o)); v.tone(Object.assign({}, o, { f: o.f * 4, vol: (o.vol || 0.1) * 0.12, dur: (o.dur || 0.3) * 0.3, type: "sine", attack: 0.001 })); };
  function tune(at = 0) {
    hush();
    const c = ensure(); if (!c || !master) return;
    musicBus = c.createGain(); musicBus.connect(master);
    musicBus.wet = c.createGain(); musicBus.wet.connect(labKit(c).room);
    const L = LN, bus = musicBus;
    const mel = [[L.D5, 0, .5], [L.F5, .5, .5], [L.A5, 1, 1], [L.G5, 2, .5], [L.F5, 2.5, .5], [L.E5, 3, 1],
      [L.F5, 4, .5], [L.A5, 4.5, .5], [L.C6, 5, 1], [L.Bb5, 6, .5], [L.A5, 6.5, .5], [L.G5, 7, 1],
      [L.A5, 8, .5], [L.Bb5, 8.5, .5], [L.C6, 9, .5], [L.A5, 9.5, .5], [L.G5, 10, .5], [L.E5, 10.5, .5], [L.F5, 11, 1],
      [L.D5, 12, .5], [L.F5, 12.5, .5], [L.A5, 13, .5], [L.E5, 13.5, .5], [L.D5, 14, 2]];
    const bass = [L.D3, L.D3, L.Bb2, L.Bb2, L.F3, L.F3, L.C3, L.C3, L.D3, L.Bb2, L.G2, L.A2, L.D3, L.A2, L.D3, L.D3];
    lab(LAB_LEVEL.win, (v) => {
      mel.forEach(([fq, b, d]) => mar(v, { at: b * BEAT, f: fq, dur: d * BEAT * 1.2, vol: 0.07, wet: 0.3 }));
      bass.forEach((fq, b) => { tri(v, { at: b * BEAT, f: fq, dur: BEAT * 0.7, vol: 0.12, lp: 900 }); if (b % 2) v.noise({ at: b * BEAT + BEAT / 2, filter: "lowpass", f: 900, dur: 0.06, vol: 0.05 }); });
      [L.D6, L.F6, L.A6, L.D7].forEach((fq, i) => v.bell({ at: 16 * BEAT + i * 0.12, f: fq, vol: 0.06, parts: LINST.chime, len: 1.6, wet: 0.45 }));
      tri(v, { at: 16 * BEAT, f: L.D3, dur: BEAT * 3, vol: 0.12 });
    }, at, bus);
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on) hush(); },
    unlock() { ensure(); },
    LN, LINST, lab, buzz, hush, BEAT,
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    pick() { buzz("select"); lab(LAB_LEVEL.pick, (v) => { v.tone({ f: 640, to: 520, dur: 0.08, vol: 0.1, type: "triangle", lp: 2400 }); }); },
    // rock crumbling: a soft stony thock and a sandy trickle, longer for a bigger group (the sound heard most)
    crumble(n, lift = 0) {
      buzz(n >= 10 || lift >= 4 ? "medium" : "light");
      const big = Math.min(1, (n - 2) / 10), k = Math.pow(2, Math.min(12, lift) / 12), kn = Math.sqrt(k);
      lab(LAB_LEVEL.crumble, (v) => {
        tri(v, { f: (230 - big * 60) * k, to: 110 * k, glide: 0.09, dur: 0.13, vol: 0.12, lp: 900 * kn });
        v.noise({ at: 0.01, filter: "lowpass", f: 1900 * kn, to: 420 * kn, dur: 0.18 + big * 0.22, vol: 0.06 + big * 0.02 });
        for (let i = 0; i < Math.min(4, Math.floor(n / 3)); i++) tri(v, { at: 0.06 + i * 0.05, f: (300 + i * 40) * k, to: 200 * k, dur: 0.04, vol: 0.04, lp: 1200 * kn });
      });
    },
    // a dig run (big taps one after another): a bell on top of the crumble that climbs a step each time
    run(step, at = 0.04) {
      const f = RUN[Math.min(RUN.length - 1, Math.max(0, step - 2))];
      lab(LAB_LEVEL.run, (v) => { v.bell({ f, vol: 0.06, parts: LINST.celesta, wet: 0.35 }); v.bell({ at: 0.06, f: f * 1.5, vol: 0.035, parts: LINST.glock, len: 0.6, wet: 0.4 }); }, at);
    },
    // a chain reaction's next wave: a low rumble and a crack, higher for each wave
    chain(wave, at = 0) {
      buzz("medium", at);
      const k = Math.pow(2, Math.min(7, wave) * 2 / 12);
      lab(LAB_LEVEL.chain, (v) => {
        v.noise({ filter: "lowpass", f: 700 * k, to: 160, glide: 0.4, dur: 0.45, vol: 0.09, attack: 0.008 });
        tri(v, { f: 140 * k, to: 70 * k, dur: 0.22, vol: 0.1, lp: 600 });
        v.bell({ at: 0.05, f: RUN[Math.min(RUN.length - 1, wave + 1)], vol: 0.05, parts: LINST.chime, wet: 0.4 });
      }, at);
    },
    // a fossil popping out of the rock: a quick bright shimmer running up
    reveal(at = 0) {
      lab(LAB_LEVEL.reveal, (v) => [LN.E6, LN.Ab6, LN.B6, LN.E7].forEach((fq, i) => v.bell({ at: i * 0.045, f: fq, vol: 0.045, parts: LINST.celesta, wet: 0.45 })), at);
    },
    // a creature with one piece left: a soft two-note "ooh"
    tease(at = 0) {
      lab(LAB_LEVEL.tease, (v) => { v.bell({ f: LN.A5, vol: 0.05, parts: LINST.musicBox, wet: 0.4 }); v.bell({ at: 0.16, f: LN.E6, vol: 0.05, parts: LINST.musicBox, wet: 0.4 }); }, at);
    },
    // every block cleared from a layer: a rising run and a sparkle on top
    perfect(at = 0) {
      buzz("success", at);
      lab(LAB_LEVEL.perfect, (v) => { [LN.D5, LN.Gb5, LN.A5, LN.D6, LN.Gb6, LN.A6].forEach((fq, i) => v.bell({ at: i * 0.07, f: fq, vol: 0.05, parts: LINST.glock, wet: 0.35 })); v.bell({ at: 0.5, f: LN.D7, vol: 0.04, parts: LINST.chime, len: 1.4, wet: 0.5 }); }, at);
    },
    // that rock has no partner: a tiny soft tap
    nope() { lab(LAB_LEVEL.nope, (v) => tri(v, { f: 520, to: 440, dur: 0.05, vol: 0.06, lp: 1600 })); },
    // a fossil freed and popping into the tray: a bright little two-note ding
    pop(at = 0) {
      buzz("light", at + 0.05);
      lab(LAB_LEVEL.pop, (v) => { v.bell({ f: LN.E6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: LN.B6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); }, at);
    },
    // the specials
    gold() { buzz("light"); lab(LAB_LEVEL.gold, (v) => [LN.A5, LN.C6, LN.E6].forEach((fq, i) => v.bell({ at: i * 0.06, f: fq, vol: 0.06, parts: LINST.celesta, wet: 0.35 }))); },
    fault() { buzz("medium"); lab(LAB_LEVEL.fault, (v) => { v.noise({ filter: "highpass", f: 1500, dur: 0.06, vol: 0.08 }); v.noise({ at: 0.05, filter: "lowpass", f: 900, to: 250, dur: 0.6, vol: 0.09 }); tri(v, { at: 0.04, f: 150, to: 80, dur: 0.3, vol: 0.1, lp: 600 }); }); },
    fall() { buzz("light"); lab(LAB_LEVEL.fall, (v) => { for (let i = 0; i < 6; i++) tri(v, { at: 0.12 + i * 0.07, f: 260 - i * 18, to: 160, dur: 0.07, vol: 0.07, lp: 1000 }); }); },
    thunder() { buzz("medium"); lab(LAB_LEVEL.thunder, (v) => { v.noise({ filter: "lowpass", f: 600, to: 120, glide: 0.7, dur: 0.8, vol: 0.13, attack: 0.01 }); tri(v, { f: 110, to: 55, dur: 0.4, vol: 0.14, lp: 400 }); }); },
    crystal() { lab(LAB_LEVEL.crystal, (v) => [LN.E6, LN.B6, LN.E7].forEach((fq, i) => v.bell({ at: i * 0.05, f: fq, vol: 0.04, parts: LINST.celesta, wet: 0.45 }))); },
    setStone() { lab(LAB_LEVEL.set, (v) => { tri(v, { f: 300, to: 180, dur: 0.18, vol: 0.09, lp: 900 }); v.noise({ filter: "bandpass", f: 700, dur: 0.12, vol: 0.04, q: 2 }); }); },
    // a layer dug through: a little rising run
    layer(at = 0.05) { buzz("success", at); lab(LAB_LEVEL.layer, (v) => [LN.D5, LN.F5, LN.A5, LN.D6].forEach((fq, i) => v.bell({ at: i * 0.1, f: fq, vol: 0.06, parts: LINST.glock, wet: 0.3 })), at); },
    // digging down to a new era: a soft low rumble of rock going by, and four notes stepping down (up for a fresh cliff)
    descend(up) {
      buzz("light");
      const notes = up ? [LN.D5, LN.F5, LN.A5, LN.D6] : [LN.A5, LN.F5, LN.D5, LN.A4];
      lab(LAB_LEVEL.descend, (v) => { v.noise({ filter: "lowpass", f: up ? 300 : 700, to: up ? 900 : 200, glide: 0.9, dur: 1.0, vol: 0.07, attack: 0.15 });
        tri(v, { f: up ? 70 : 110, to: up ? 120 : 60, dur: 0.9, vol: 0.06, lp: 400, attack: 0.1 });
        notes.forEach((fq, i) => v.bell({ at: 0.15 + i * 0.18, f: fq, vol: 0.045, parts: LINST.musicBox, wet: 0.4 })); });
    },
    chime(at = 0.05) { buzz("success", at); lab(LAB_LEVEL.chime, (v) => { v.bell({ f: LN.A5, vol: 0.06, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: LN.D6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); }, at); },
    // a bone landing in the win show, and the skull's clack
    drop(at = 0) { lab(LAB_LEVEL.drop, (v) => { tri(v, { f: 180, to: 110, dur: 0.12, vol: 0.12, lp: 800 }); v.noise({ at: 0.01, filter: "lowpass", f: 1200, to: 400, dur: 0.18, vol: 0.05 }); }, at, musicBus); },
    clack(hi) { buzz("select"); lab(LAB_LEVEL.clack, (v) => { tri(v, { f: hi ? 980 : 820, to: hi ? 760 : 640, dur: 0.045, vol: 0.09, lp: 2600 }); v.noise({ filter: "bandpass", f: 2200, dur: 0.025, vol: 0.03 }); }); },
    tune,
  };
  return api;
})();
