// Snug Lunch: soft, cozy sounds made with the Web Audio API (no sound files). Copied from Ducks Ahoy! with its
// measured loudness levels; the water sounds are left in, unused, so the levels stay as measured.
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

  // loudness of each sound, matched by measuring (sound-lab tools/volume-check): the most-heard ones, splash and
  // plink, at the house -32; fanfares no more than about 11 dB above
  const LAB_LEVEL = { splash: 2.6, plink: 0.86, tap: 1.8, place: 2.5, pick: 3.0, turn: 7.0, shuffle: 2.0, rise: 1.6, plop: 1.7,
    squeak: 2.7, toot: 1.6, win: 1.4, winHorns: 1.4, winBubbles: 1.68, lose: 1.2, chime: 1.9, think: 3.4, mistake: 1.76 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its sound starts (lab() starts notes 0.01 s in). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // ---------------- the win tunes ----------------
  const WINS = {
    // A. "Music-Box Sky" from the Sound Lab: a little music box that tumbles down and climbs back up
    musicbox(at = 0) {
      lab(LAB_LEVEL.win, (v) => [[LN.E6, 0], [LN.D6, 0.15], [LN.C6, 0.3], [LN.G5, 0.45], [LN.C6, 0.65], [LN.E6, 0.8], [LN.G6, 1.0]]
        .forEach(([f, at2]) => v.bell({ at: at2, f, vol: 0.1, parts: LINST.musicBox, wet: 0.35 })), at);
    },
    // B. "Harbour horns": two toy-boat toots, then a bright glockenspiel run and a ringing chime
    horns(at = 0) {
      lab(LAB_LEVEL.winHorns, (v) => {
        [[0, LN.G3, LN.D4], [0.42, LN.C4, LN.G4]].forEach(([t, f1, f2]) => [f1, f2].forEach((f) =>
          v.tone({ at: t, f, dur: 0.32, vol: 0.05, type: "triangle", lp: 1000, attack: 0.03, vib: [5, 2] })));
        [[LN.C5, 0.9], [LN.E5, 1.02], [LN.G5, 1.14], [LN.C6, 1.26], [LN.E6, 1.38]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.08, parts: LINST.glock, wet: 0.3 }));
        [LN.C6, LN.G6].forEach((f) => v.bell({ at: 1.58, f, vol: 0.07, parts: LINST.chime, len: 1.4, wet: 0.4 }));
      }, at);
    },
    // C. "Bubble pops": a run of soft bubble pops climbing up, a celesta chord, and one happy duck squeak
    bubbles(at = 0) {
      lab(LAB_LEVEL.winBubbles, (v) => {
        [LN.C5, LN.D5, LN.E5, LN.G5, LN.A5, LN.C6, LN.D6, LN.E6].forEach((f, i) =>
          v.tone({ at: i * 0.09, f: f * 0.8, to: f * 1.25, glide: 0.05, dur: 0.07, vol: 0.07, type: "sine", lp: 3200, attack: 0.003 }));
        [LN.C6, LN.E6, LN.G6].forEach((f, i) => v.bell({ at: 0.85 + i * 0.03, f, vol: 0.07, parts: LINST.celesta, len: 1.1, wet: 0.4 }));
        v.tone({ at: 1.35, f: 1150, to: 1650, glide: 0.07, dur: 0.14, vol: 0.05, type: "triangle", lp: 3000, vib: [24, 30] });
      }, at);
    },
  };
  const WIN_TUNE = "musicbox";   // my pick until Jaime chooses by ear

  const api = {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    get out() { return master; },
    LN, LINST, lab,

    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // picking a friend or a chip: a soft wooden tock
    pick() { lab(LAB_LEVEL.pick, (v) => { v.tone({ f: 640, to: 520, dur: 0.08, vol: 0.1, type: "triangle", lp: 2400 }); }); },
    // a toy set down in your harbour while hiding them: a little wooden "tock" with a drop of water
    place() { lab(LAB_LEVEL.place, (v) => { v.tone({ f: 420, to: 340, dur: 0.09, vol: 0.12, type: "triangle", lp: 1800 }); v.noise({ at: 0.02, filter: "lowpass", f: 1800, to: 500, dur: 0.12, vol: 0.05 }); }); },
    // a toy turned round
    turn() { lab(LAB_LEVEL.turn, (v) => v.noise({ filter: "bandpass", f: 900, to: 2600, glide: 0.12, dur: 0.14, vol: 0.09, q: 1.2 })); },
    // shuffle: a quick run of bubbles
    shuffle() { lab(LAB_LEVEL.shuffle, (v) => [0, 0.06, 0.12, 0.18].forEach((at, i) => v.tone({ at, f: 520 + i * 160, to: 900 + i * 200, glide: 0.06, dur: 0.08, vol: 0.07, lp: 2600 }))); },
    // nothing there: a soft watery splash, lower when it lands in your own harbour
    splash(mine = false) {
      const k = mine ? 0.8 : 1;
      lab(LAB_LEVEL.splash, (v) => {
        v.noise({ filter: "lowpass", f: 2600 * k, to: 500 * k, glide: 0.25, dur: 0.3, vol: 0.13, attack: 0.01, wet: 0.2 });
        v.tone({ at: 0.03, f: 300 * k, to: 760 * k, glide: 0.09, dur: 0.12, vol: 0.06, lp: 1600 });
      });
    },
    // found something: a bright glockenspiel "plink" (the same for a duck or a boat: hits stay secret)
    plink(mine = false) {
      lab(LAB_LEVEL.plink, (v) => {
        v.bell({ f: mine ? LN.D5 : LN.A5, vol: 0.12, parts: LINST.glock, len: 0.5, wet: 0.3 });
        v.noise({ filter: "lowpass", f: 1800, to: 600, dur: 0.16, vol: 0.05 });
      });
    },
    // the friend is thinking: a tiny two-note hum
    think() { lab(LAB_LEVEL.think, (v) => { v.tone({ f: LN.E5, dur: 0.1, vol: 0.05, type: "triangle", lp: 1800 }); v.tone({ at: 0.12, f: LN.G5, dur: 0.1, vol: 0.05, type: "triangle", lp: 1800 }); }); },
    // a boat rising out of the water at the end: a slow bubbly glide up
    rise(at = 0) { lab(LAB_LEVEL.rise, (v) => { v.tone({ f: 260, to: 620, glide: 0.5, dur: 0.55, vol: 0.07, lp: 1400, vib: [9, 10] }); v.noise({ at: 0.05, filter: "bandpass", f: 700, to: 1600, dur: 0.45, vol: 0.05, q: 2 }); }, at); },
    // a rubber duck plopping down: a little "bloop" and a ripple
    plop(at = 0) { lab(LAB_LEVEL.plop, (v) => { v.tone({ f: 880, to: 280, glide: 0.12, dur: 0.16, vol: 0.1, lp: 2200 }); v.noise({ at: 0.06, filter: "lowpass", f: 1500, to: 400, dur: 0.18, vol: 0.06 }); }, at); },
    // a rubber duck squeak
    // a soft crunchy bite for the eating win: a little low thump and two quick crumbly bursts
    chomp(at = 0) { buzz("light", at); lab(LAB_LEVEL.plop, (v) => { v.tone({ f: 300, to: 180, glide: 0.06, dur: 0.08, vol: 0.09, type: "triangle", lp: 1200 }); v.noise({ at: 0.01, filter: "bandpass", f: 1800, dur: 0.06, vol: 0.07, q: 1.4 }); v.noise({ at: 0.09, filter: "bandpass", f: 2300, dur: 0.05, vol: 0.05, q: 1.4 }); }, at); },
    squeak(at = 0) { lab(LAB_LEVEL.squeak, (v) => { v.tone({ f: 1100, to: 1600, glide: 0.07, dur: 0.14, vol: 0.06, type: "triangle", lp: 3000, vib: [24, 30] }); }, at); },
    // a soft boat horn: two warm notes together
    toot(at = 0) { lab(LAB_LEVEL.toot, (v) => { [LN.G3, LN.D4].forEach((f) => v.tone({ f, dur: 0.42, vol: 0.06, type: "triangle", lp: 900, attack: 0.04, vib: [5, 2] })); }, at); },
    // a little two-bell chime
    chime(at = 0.05) {
      lab(LAB_LEVEL.chime, (v) => {
        v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 });
      }, at);
    },
    // a sleepy "oops": you tapped a square you already tried
    boop() { lab(LAB_LEVEL.mistake, (v) => v.tone({ f: LN.B4, to: LN.F5, glide: 0.12, dur: 0.24, vol: 0.12, type: "triangle", lp: 1600, attack: 0.03, vib: [6, 8] }), 0.06); },
    // you found every toy. Three win tunes for Jaime to pick by ear (tools/win-sounds.html plays them side by side);
    // WIN_TUNE is the one the game plays until she picks.
    win(at = 0) { (WINS[WIN_TUNE] || WINS.musicbox)(at); },
    buzz,
    winTune(name, at = 0) { (WINS[name] || WINS.musicbox)(at); },
    winTunes: () => Object.keys(WINS),
    // the friend found all of yours first: a gentle, warm little "good game" (never a sad trombone)
    lose(at = 0) {
      lab(LAB_LEVEL.lose, (v) => [[LN.C5, 0], [LN.E5, 0.16], [LN.G5, 0.32], [LN.E5, 0.5]].forEach(([f, at2]) =>
        v.bell({ at: at2, f, vol: 0.08, parts: LINST.celesta, len: 0.9, wet: 0.35 })), at);
    },
  };
  return api;
})();
