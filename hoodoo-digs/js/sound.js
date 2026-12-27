// Hoodoo Digs: soft sounds made with the Web Audio API (no sound files). The engine (the Sound Lab voice,
// the house compressor and limiter, the wake-up after switching apps) is Snug Lunch's, with its measured master volume.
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


  // loudness of each sound. The one heard most is the hammer tap; levels start from Beetle Match's measured ones for
  // similar recipes (its flip is the house -32). Measured with sound-lab's volume check (2026-12-27, launch kit): hammer
  // -33/-30, pick -32, the win tune (the dinosaur and Brachiosaurus shows) -22.3 (+9.7), every other sound under it.
  const LAB_LEVEL = { tap: 1.8, pick: 3.0, hammer: 2.7, chip: 3.6, clunk: 2.7, dud: 3.0, found: 1.2, wobble: 3.4, tumble: 2.6, brush: 4.0, clean: 1.6, crack: 2.4, already: 3.2, done: 1.6, win: 1.99, chime: 1.9, drop: 2.6, clack: 3.4 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens). Every sound below calls
  // its buzz before any sound check, so a muted game still buzzes. Plain menu buttons (the house tap) make no buzz.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const tri = (v, o) => v.tone(Object.assign({ type: "triangle", lp: 2400, attack: 0.004 }, o));
  const sq = (v, o) => v.tone(Object.assign({ type: "square", lp: 2000, attack: 0.004 }, o));

  // the win tune: a little trotting Western tune (clip-clop woodblocks, a twangy melody), then a ringing finish.
  // About 11 s, on its own bus so a skip hushes it at once.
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
  const BEAT = 60 / 120;
  function tune(at = 0) {
    hush();
    const c = ensure(); if (!c || !master) return;
    musicBus = c.createGain(); musicBus.connect(master);
    musicBus.wet = c.createGain(); musicBus.wet.connect(labKit(c).room);
    const L = LN, bus = musicBus;
    const mel = [[L.G4, 0, .5], [L.C5, .5, .5], [L.E5, 1, 1], [L.D5, 2, .5], [L.C5, 2.5, .5], [L.D5, 3, 1],
      [L.E5, 4, .5], [L.G5, 4.5, .5], [L.A5, 5, 1], [L.G5, 6, .5], [L.E5, 6.5, .5], [L.G5, 7, 1],
      [L.A5, 8, .5], [L.G5, 8.5, .5], [L.E5, 9, .5], [L.C5, 9.5, .5], [L.D5, 10, .5], [L.E5, 10.5, .5], [L.D5, 11, 1],
      [L.G4, 12, .5], [L.C5, 12.5, .5], [L.E5, 13, .5], [L.D5, 13.5, .5], [L.C5, 14, 2]];
    lab(LAB_LEVEL.win, (v) => {
      mel.forEach(([f, b, d]) => { v.tone({ at: b * BEAT, f, dur: d * BEAT * 0.85, vol: 0.05, type: "sawtooth", lp: 1600, attack: 0.003, wet: 0.15 }); });
      for (let b = 0; b < 16; b++) {   // the trot: a bass on the beat, a woodblock clip-clop between
        tri(v, { at: b * BEAT, f: [L.C3, L.G3, L.F3, L.G3][Math.floor(b / 4) % 4] * (b % 2 ? 1.5 : 1), dur: BEAT * 0.4, vol: 0.11 });
        v.tone({ at: b * BEAT + BEAT / 2, f: b % 2 ? 1250 : 1050, dur: 0.05, vol: 0.06, type: "sine", lp: 3000, attack: 0.001 });
        v.tone({ at: b * BEAT + BEAT * 0.75, f: b % 2 ? 1250 : 1050, dur: 0.04, vol: 0.04, type: "sine", lp: 3000, attack: 0.001 });
      }
      [L.C6, L.E6, L.G6, L.C7].forEach((f, i) => v.bell({ at: 16 * BEAT + i * 0.12, f, vol: 0.06, parts: LINST.chime, len: 1.6, wet: 0.45 }));
      tri(v, { at: 16 * BEAT, f: L.C3, dur: BEAT * 3, vol: 0.12 });
    }, at, bus);
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on) hush(); },
    unlock() { ensure(); },
    LN, LINST, lab, buzz, hush, BEAT,
    // a menu button with no sound of its own: the house Soft Tick (no buzz: plain menu buttons don't buzz)
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // picking a tool, a site or a wall size: a soft wooden tock
    pick() { buzz("select"); lab(LAB_LEVEL.pick, (v) => { v.tone({ f: 640, to: 520, dur: 0.08, vol: 0.1, type: "triangle", lp: 2400 }); }); },
    // the hammer: a soft wooden thock and a sandy crumble (the sound heard most)
    hammer(cleared) {
      buzz("light");
      lab(LAB_LEVEL.hammer, (v) => {
        tri(v, { f: 220, to: 120, glide: 0.08, dur: 0.12, vol: 0.12, lp: 900 });
        v.noise({ at: 0.01, filter: "lowpass", f: 1800, to: 500, dur: cleared ? 0.22 : 0.14, vol: cleared ? 0.07 : 0.05 });
      });
    },
    // the pick: a little tink of steel on stone
    chip(cleared) {
      buzz("select");
      lab(LAB_LEVEL.chip, (v) => {
        v.tone({ f: 2400, to: 2100, dur: 0.06, vol: 0.05, type: "triangle", lp: 4200, attack: 0.001 });
        v.noise({ at: 0.005, filter: "bandpass", f: 3200, to: 1400, dur: cleared ? 0.14 : 0.08, vol: 0.05, q: 1.2 });
      });
    },
    // the hammer on hard stone: a dull clunk (the pick is the way through)
    clunk() { buzz("select"); lab(LAB_LEVEL.clunk, (v) => { tri(v, { f: 160, to: 130, dur: 0.1, vol: 0.12, lp: 700 }); v.noise({ filter: "lowpass", f: 600, dur: 0.06, vol: 0.04 }); }); },
    // the win's skull snapping its jaw: a hollow wooden clack (a woodblock), a tiny buzz with it
    clack(hi) { buzz("select"); lab(LAB_LEVEL.clack, (v) => { tri(v, { f: hi ? 980 : 820, to: hi ? 760 : 640, dur: 0.045, vol: 0.09, lp: 2600 }); v.noise({ filter: "bandpass", f: 2200, dur: 0.025, vol: 0.03 }); }); },
    // nothing left to dig there: a tiny soft tap
    dud() { buzz("select"); lab(LAB_LEVEL.dud, (v) => tri(v, { f: 520, to: 440, dur: 0.05, vol: 0.06, lp: 1600 })); },
    // a find fully uncovered: a bright little two-note ding
    found() {
      buzz("light", 0.05);
      lab(LAB_LEVEL.found, (v) => { v.bell({ f: LN.E6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: LN.B6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); });
    },
    // the wall gets wobbly (the meter passes three quarters): a low wooden creak
    wobble() { buzz("light"); lab(LAB_LEVEL.wobble, (v) => { tri(v, { f: 140, to: 110, dur: 0.4, vol: 0.09, lp: 600, vib: [9, 6] }); v.noise({ filter: "bandpass", f: 500, dur: 0.3, vol: 0.03, q: 3 }); }); },
    // the wall tumbles: a soft rolling rumble of falling rocks, never a crash
    tumble() {
      buzz("heavy"); buzz("medium", 0.35);
      lab(LAB_LEVEL.tumble, (v) => {
        v.noise({ filter: "lowpass", f: 700, to: 200, glide: 1.1, dur: 1.2, vol: 0.12, attack: 0.05 });
        for (let i = 0; i < 7; i++) tri(v, { at: 0.05 + i * 0.13, f: 150 - i * 8, to: 90, dur: 0.12, vol: 0.08, lp: 600 });
      });
    },
    // a brush stroke in the cleaning step: a soft swish
    brush() { buzz("select"); lab(LAB_LEVEL.brush, (v) => v.noise({ filter: "bandpass", f: 2600, to: 3600, dur: 0.16, vol: 0.05, q: 0.8, attack: 0.03 })); },
    // a find all clean: a sparkly three-note run
    clean() { buzz("light"); lab(LAB_LEVEL.clean, (v) => [LN.G5, LN.C6, LN.E6].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.06, parts: LINST.glock, wet: 0.35 }))); },
    // a geode cracks open: a crisp crack, then a crystal shimmer
    crack() {
      buzz("medium");
      lab(LAB_LEVEL.crack, (v) => {
        v.noise({ filter: "highpass", f: 1800, dur: 0.05, vol: 0.08 });
        [LN.E6, LN.G6, LN.B6, LN.E7].forEach((f, i) => v.bell({ at: 0.08 + i * 0.06, f, vol: 0.045, parts: LINST.celesta, wet: 0.4 }));
      });
    },
    // a find that's already in the collection: a friendly two-note hum
    already() { buzz("select"); lab(LAB_LEVEL.already, (v) => { tri(v, { f: LN.G5, dur: 0.08, vol: 0.05 }); tri(v, { at: 0.1, f: LN.D5, dur: 0.12, vol: 0.05 }); }); },
    // a dig done (every find, or the player stopped): a little rising fanfare
    done(at = 0.05) {
      buzz("success", at);
      lab(LAB_LEVEL.done, (v) => [LN.C5, LN.E5, LN.G5, LN.C6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.06, parts: LINST.glock, wet: 0.3 })), at);
    },
    chime(at = 0.05) { buzz("success", at); lab(LAB_LEVEL.chime, (v) => { v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); }, at); },
    // a skeleton piece lands in the win show: a soft dusty thud
    drop(at = 0) { lab(LAB_LEVEL.drop, (v) => { tri(v, { f: 180, to: 110, dur: 0.12, vol: 0.12, lp: 800 }); v.noise({ at: 0.01, filter: "lowpass", f: 1200, to: 400, dur: 0.18, vol: 0.05 }); }, at, musicBus); },
    tune,
  };
  return api;
})();
