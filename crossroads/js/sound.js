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

  // loudness of each sound, matched to the house loudness target (volume-standard.md)
  const LAB_LEVEL = { vroom: 1.1, horn: 0.9, beep: 2.07, squeak: 2.29, through: 0.8, crash: 1.25, road: 1.12, tap: 1.8, win: 1.38 };

  // the new-best fanfare playing now (a WinFX handle), and its loudness match
  let fanfare = null;
  const NEW_BEST_GAIN = 1.1;

  // ---------- the engine hum: one soft, low, continuous rumble that follows the traffic ----------
  let hum = null;
  function humNodes() {
    const c = ensure(); if (!c || !master) return null;
    if (hum && hum.c === c && hum.master === master) return hum;
    const g = c.createGain(); g.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260; lp.Q.value = 0.7;
    const a = c.createOscillator(), b = c.createOscillator(), wob = c.createOscillator(), wg = c.createGain();
    a.type = "sawtooth"; b.type = "triangle"; a.frequency.value = 52; b.frequency.value = 78;
    wob.frequency.value = 7; wg.gain.value = 3;                // a gentle engine putter
    wob.connect(wg); wg.connect(a.frequency); wg.connect(b.frequency);
    a.connect(lp); b.connect(lp); lp.connect(g).connect(master);
    a.start(); b.start(); wob.start();
    hum = { c, master, g, a, b, lp };
    return hum;
  }

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: lab() notes start at currentTime + 0.01 + at. Buzzes follow their own
  // switch, not the sound switch, so they sit before any early return.
  const OFFSET = 0.01;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) {
      on = !!v;
      if (!on && fanfare) { fanfare.stop(); fanfare = null; }
      if (!on && hum) { try { hum.g.gain.setTargetAtTime(0, hum.c.currentTime, 0.05); } catch (e) { /* ignore */ } }
    },
    unlock() { ensure(); },

    // engine hum: amount 0..1 (how much traffic is moving), pace 0..1 (how fast it's going)
    hum(amount, pace) {
      if (!on) return;
      const h = (amount > 0.001 || hum) ? humNodes() : null; if (!h) return;
      const t = h.c.currentTime;
      h.g.gain.setTargetAtTime(Math.min(1, amount) * 0.045, t, 0.25);
      h.a.frequency.setTargetAtTime(48 + pace * 34, t, 0.3);
      h.b.frequency.setTargetAtTime(72 + pace * 50, t, 0.3);
      h.lp.frequency.setTargetAtTime(220 + pace * 260, t, 0.3);
    },

    // a vehicle is rushed: a soft toy-car "beep beep", two short honks. Little cars toot high,
    // vans a bit lower, buses and monster trucks give a deeper honk.
    beep(kind) {
      const set = kind === "monster" ? { f: [233, 294], len: 0.14, gap: 0.2, lp: 900, vol: 0.05 }
        : kind === "bus" ? { f: [311, 392], len: 0.13, gap: 0.19, lp: 1200, vol: 0.045 }
        : kind === "van" ? { f: [523, 659], len: 0.1, gap: 0.15, lp: 1900, vol: 0.036 }
        : kind === "taxi" ? { f: [740, 932], len: 0.085, gap: 0.13, lp: 2400, vol: 0.032 }
        : { f: [698, 880], len: 0.085, gap: 0.13, lp: 2400, vol: 0.032 };
      lab(LAB_LEVEL.beep, (v) => {
        for (const at of [0, set.gap]) for (const f of set.f) {
          // a round toy tone with a hint of buzz, and a tiny upward "bip" at the start of each honk
          v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: set.len, vol: set.vol, type: "triangle", lp: set.lp, attack: 0.006 });
          v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: set.len * 0.9, vol: set.vol * 0.35, type: "square", lp: set.lp * 0.7, attack: 0.006 });
        }
      });
    },
    // let go after a stop: a small, quieter rev
    go(heavy) {
      lab(LAB_LEVEL.vroom * 2.1, (v) => {
        v.tone({ f: heavy ? 55 : 80, to: heavy ? 95 : 150, glide: 0.22, dur: 0.3, vol: 0.09, type: "sawtooth", lp: 800, attack: 0.02, vib: [22, 6] });
      });
    },
    // tap to stop: a little brake squeak
    squeak() {
      lab(LAB_LEVEL.squeak, (v) => {
        v.tone({ f: 2300, to: 1750, glide: 0.2, dur: 0.24, vol: 0.035, type: "sine", attack: 0.01, vib: [32, 45] });
        v.tone({ f: 3450, to: 2600, glide: 0.2, dur: 0.18, vol: 0.012, type: "sine", attack: 0.01 });
        v.noise({ filter: "bandpass", f: 2800, dur: 0.16, vol: 0.025, q: 6, attack: 0.01 });
      });
    },
    // horns: "beep beep" for cars and vans, a deeper "honk honk" for buses, a big low one for monster trucks
    horn(kind) {
      const set = kind === "monster" ? { f: [131, 165], len: 0.26, gap: 0.33, lp: 700, vol: 0.075 }
        : kind === "bus" ? { f: [220, 277], len: 0.2, gap: 0.27, lp: 1100, vol: 0.07 }
        : kind === "van" ? { f: [330, 415], len: 0.12, gap: 0.17, lp: 1600, vol: 0.06 }
        : { f: [415, 523], len: 0.1, gap: 0.15, lp: 1900, vol: 0.055 };
      lab(LAB_LEVEL.horn, (v) => {
        for (const at of [0, set.gap]) for (const f of set.f) v.tone({ at, f, dur: set.len, vol: set.vol, type: "square", lp: set.lp, attack: 0.008 });
      });
    },
    // a new best: "Horn Orchestra", Jaime's Sound Lab pick (js/winsound.js), every vehicle in town honking
    // along. It plays into the master volume, so the sound switch and the limiter apply; stopNewBest() fades it.
    newBest() {
      // the town's horns strike up, the fanfare's kick, its long TAAA, and everyone together with the cymbal
      // (js/winsound.js: s = 0.8, s + 0.4, top = s + 0.95)
      [["medium", 0], ["medium", 0.8], ["light", 1.2], ["heavy", 1.75]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master || !window.WinSound) return;
      if (fanfare) fanfare.stop();
      fanfare = WinSound.play(c, master, NEW_BEST_GAIN);
    },
    stopNewBest() { if (fanfare) { fanfare.stop(); fanfare = null; } },
    // a vehicle leaves town: the faintest whoosh as it goes by
    through() { lab(LAB_LEVEL.through, (v) => v.noise({ filter: "bandpass", f: 1400, to: 500, dur: 0.22, vol: 0.02, q: 1.2, attack: 0.03 })); },
    // the cartoon crash: a soft crunch, a clang, little bits tinkling down and a dizzy wobble
    crash() {
      lab(LAB_LEVEL.crash, (v) => {
        v.noise({ filter: "lowpass", f: 3000, to: 280, dur: 0.38, vol: 0.15, attack: 0.004 });
        v.tone({ f: 330, dur: 0.5, vol: 0.05, type: "triangle", attack: 0.003, wet: 0.3 });
        v.tone({ f: 466, dur: 0.4, vol: 0.035, type: "triangle", attack: 0.003, wet: 0.3 });
        [[2093, 0.16], [2637, 0.24], [1760, 0.31], [2349, 0.4]].forEach(([f, at]) => v.bell({ at, f, vol: 0.03, parts: LINST.glock, len: 0.25, wet: 0.3 }));
        v.tone({ at: 0.3, f: LN.G4, to: LN.C4, glide: 0.55, dur: 0.65, vol: 0.055, type: "triangle", lp: 1600, attack: 0.02, vib: [7, 12] });
      });
    },
    // new lanes or roads open: "Glock Pair" from the Sound Lab's house sounds
    road() {
      lab(LAB_LEVEL.road, (v) => {
        v.bell({ f: LN.G5, vol: 0.07, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.1, f: LN.C6, vol: 0.07, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.2, f: LN.E6, vol: 0.07, parts: LINST.glock, wet: 0.3 });
      });
    },
    // a button with no sound of its own: the house Soft Tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a new best score: "Music-Box Sky" from the Sound Lab
    win(t = 0) {
      // the music-box tune's strong beats: first note, the middle downbeat, the second phrase, the last note
      [["medium", 0.04], ["light", 0.3], ["medium", 0.65], ["medium", 1.0]].forEach(([k, at]) => buzz(k, t + at));
      lab(LAB_LEVEL.win, (v) => [[LN.E6, 0], [LN.D6, 0.15], [LN.C6, 0.3], [LN.G5, 0.45], [LN.C6, 0.65], [LN.E6, 0.8], [LN.G6, 1.0]]
        .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: LINST.musicBox, wet: 0.35 })), t);
    },
  };
})();
