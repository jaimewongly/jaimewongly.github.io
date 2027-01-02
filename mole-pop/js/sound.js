// Tide Peekers: soft, cozy sounds made with the Web Audio API (no sound files). The voice is the arcade's shared one.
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
  const hush = false;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic || hush) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // loudness of each sound (matched by ear to Bonk-a-Clown's levelled set; the bonk is the one heard most)
  const LV = { tap: 1.8, bonk: 2.6, pot: 2.4, gold: 1.5, daisy: 2.2, thanks: 1.5, dirt: 2.4, combo: 1.4, tick: 1.6, bell: 1.5, ready: 1.5, win: 1.07, card: 1.5, rise: 1.2 };
  // the bonks climb a happy scale as the combo grows
  const SCALE = [LN.C5, LN.D5, LN.E5, LN.G5, LN.A5, LN.C6, LN.D6, LN.E6];

  const api = {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    LN, LINST, lab, buzz,

    tap() { lab(LV.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a creature is tapped: a soft round thump, a rubbery "pop" and one little bell up the scale
    bonk(step = 0) {
      buzz("light");
      const f = SCALE[Math.min(SCALE.length - 1, step)];
      lab(LV.bonk, (v) => {
        v.tone({ f: 240, to: 130, glide: 0.05, dur: 0.07, vol: 0.09, type: "triangle", lp: 1200 });
        v.tone({ at: 0.01, f: 600, to: 1050, glide: 0.045, dur: 0.07, vol: 0.06, type: "sine", lp: 3200, attack: 0.006 });
        v.bell({ at: 0.04, f, vol: 0.045, parts: LINST.glock, len: 0.45, wet: 0.25 });
      });
    },
    // the hermit crab tucks into its shell: a hollow little "tok"
    pot() {
      buzz("select");
      lab(LV.pot, (v) => {
        v.tone({ f: 520, to: 330, glide: 0.04, dur: 0.06, vol: 0.08, type: "triangle", lp: 2000 });
        v.noise({ filter: "bandpass", f: 2200, dur: 0.03, vol: 0.035, q: 1.4 });
        v.tone({ at: 0.02, f: 980, dur: 0.05, vol: 0.025, type: "sine", lp: 3000 });
      });
    },
    // the gold garibaldi: the pop, then a twinkly run
    gold() {
      buzz("medium");
      lab(LV.gold, (v) => {
        v.tone({ f: 240, to: 130, glide: 0.05, dur: 0.07, vol: 0.08, type: "triangle", lp: 1200 });
        [[LN.E6, 0.02], [LN.G6, 0.09], [LN.C7, 0.16], [LN.E7, 0.23]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.05, parts: LINST.celesta, len: 0.7, wet: 0.35 }));
      });
    },
    // the gold garibaldi peeks up: one soft twinkle, so the ear can find it
    goldUp() { lab(LV.rise, (v) => v.bell({ f: LN.A6, vol: 0.035, parts: LINST.celesta, len: 0.5, wet: 0.4 })); },
    // the clam was tapped by mistake: a gentle "boing" giggle (no buzz: a mistake never buzzes)
    daisy() {
      lab(LV.daisy, (v) => {
        v.tone({ f: 420, to: 700, glide: 0.09, dur: 0.12, vol: 0.06, type: "sine", lp: 2400, vib: [18, 30] });
        v.tone({ at: 0.13, f: 640, to: 480, glide: 0.08, dur: 0.11, vol: 0.05, type: "sine", lp: 2400 });
      });
    },
    // the clam was left alone: a little two-note "thanks"
    thanks() { lab(LV.thanks, (v) => [[LN.G5, 0], [LN.C6, 0.08]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.04, parts: LINST.musicBox, wet: 0.3 }))); },
    // a tap on an empty pool: a little splash
    dirt() { lab(LV.dirt, (v) => { v.noise({ filter: "bandpass", f: 1500, to: 600, q: 0.8, dur: 0.1, vol: 0.05, attack: 0.004 }); v.tone({ f: 420, to: 760, glide: 0.05, dur: 0.07, vol: 0.03, type: "sine", lp: 2400 }); }); },
    // the combo goes up a step: two bright notes
    combo(k) {
      buzz("light", 0.12);
      lab(LV.combo, (v) => [[k > 2 ? LN.E6 : LN.C6, 0.06], [k > 2 ? LN.A6 : LN.G6, 0.15]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.05, parts: LINST.glock, len: 0.6, wet: 0.3 })));
    },
    tick() { lab(LV.tick, (v) => v.tone({ f: 880, dur: 0.04, vol: 0.05, type: "triangle", lp: 2600, attack: 0.002 })); },
    // "Ready... pop!"
    ready(go) { if (go) buzz("light"); lab(LV.ready, (v) => v.bell({ f: go ? LN.C6 : LN.G5, vol: 0.06, parts: LINST.glock, len: go ? 0.8 : 0.4, wet: 0.3 })); },
    // time is up: one warm bell (no buzzer)
    bell() { buzz("medium"); lab(LV.bell, (v) => { v.bell({ f: LN.G5, vol: 0.08, parts: LINST.chime, len: 1.2, wet: 0.4 }); v.bell({ at: 0.02, f: LN.D6, vol: 0.04, parts: LINST.chime, len: 1.0, wet: 0.4 }); }); },
    // one creature of the show's wave sings its note
    sing(i) { lab(LV.tap * 1.3, (v) => v.bell({ f: SCALE[i % SCALE.length], vol: 0.05, parts: LINST.musicBox, len: 0.6, wet: 0.35 })); },
    // a petal cannon in the show: a soft "pfup" (no buzz)
    cannon() { lab(LV.tap * 2.24, (v) => { v.noise({ filter: "lowpass", f: 1800, to: 500, dur: 0.16, vol: 0.07, attack: 0.008 }); v.tone({ f: 300, to: 560, glide: 0.05, dur: 0.07, vol: 0.05, type: "sine", lp: 2000, attack: 0.003 }); }); },
    count(k) { lab(LV.tap, (v) => v.tone({ f: 700 + k * 60, dur: 0.03, vol: 0.05, type: "triangle", lp: 3000, attack: 0.002 })); },
    card(at = 0) { buzz("success", at); lab(LV.card, (v) => v.bell({ f: LN.G5, vol: 0.06, parts: LINST.chime, len: 0.8, wet: 0.35 }), at); },
    // the end of an ordinary round: a bouncy little music-box phrase that ends up, not down
    done() {
      lab(LV.win, (v) => {
        [[LN.C5, 0], [LN.E5, 0.16], [LN.G5, 0.32], [LN.A5, 0.48], [LN.G5, 0.64], [LN.C6, 0.82]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.07, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [0.82, [LN.C4, LN.E4]]].forEach(([t, ch]) => ch.forEach((f) => v.tone({ at: t, f, dur: 0.6, vol: 0.035, type: "triangle", lp: 900, attack: 0.03 })));
      });
    },
    // "New best!": a long, skippy music-box tune. Its buzzes are sent on the beat by the game, so a skipped show stops at once.
    show() {
      const B = 0.24, tune = [LN.G5, LN.C6, LN.E6, LN.C6, LN.G5, LN.E6, LN.G6, LN.E6, LN.A5, LN.D6, LN.F6, LN.D6, LN.B5, LN.D6, LN.G6, LN.F6,
        LN.E6, LN.G6, LN.C7, LN.G6, LN.A6, LN.F6, LN.D6, LN.B5, LN.C6, LN.E6, LN.G6, LN.E6, LN.C6];
      lab(LV.win, (v) => {
        tune.forEach((f, i) => v.bell({ at: i * B, f, vol: 0.065, parts: LINST.musicBox, wet: 0.3 }));
        [[0, [LN.C4, LN.G4]], [4, [LN.C4, LN.E4]], [8, [LN.F3, LN.C4]], [12, [LN.G3, LN.D4]], [16, [LN.C4, LN.G4]], [20, [LN.F3, LN.A3]], [24, [LN.G3, LN.D4]], [28, [LN.C4, LN.G4]]]
          .forEach(([b, ch]) => ch.forEach((f) => v.tone({ at: b * B, f, dur: 0.7, vol: 0.035, type: "triangle", lp: 900, attack: 0.03 })));
        [LN.C6, LN.E6, LN.G6].forEach((f) => v.bell({ at: 28 * B, f, vol: 0.055, parts: LINST.chime, len: 1.8, wet: 0.4 }));
      });
    },
    music: null,
  };

  // ---- the tide pool tune: a bouncy little two-step on a soft wooden marimba, well under the pops ----
  api.music = (() => {
    const BEAT = 0.3, BAR = BEAT * 4;
    const bars = [
      [LN.C3, [[LN.E5, 0], [LN.G5, 1], [LN.A5, 2], [LN.G5, 3]]],
      [LN.F2, [[LN.F5, 0], [LN.A5, 1], [LN.C6, 2.5]]],
      [LN.G2, [[LN.D5, 0], [LN.G5, 1], [LN.B5, 2], [LN.G5, 3]]],
      [LN.C3, [[LN.C6, 0], [LN.G5, 1.5], [LN.E5, 2.5]]],
      [LN.A2, [[LN.C5, 0], [LN.E5, 1], [LN.A5, 2], [LN.E5, 3]]],
      [LN.F2, [[LN.F5, 0], [LN.A5, 1], [LN.F5, 2], [LN.D5, 3]]],
      [LN.G2, [[LN.D5, 0], [LN.F5, 1], [LN.G5, 2], [LN.B5, 3]]],
      [LN.C3, [[LN.C6, 0], [LN.G5, 2]]],
    ];
    let want = true, rest = false, next = 0, bar = 0, timer = null;
    function pump() {
      if (!want || rest || !on || !ctx || ctx.state !== "running" || document.hidden) { next = 0; return; }
      const now = ctx.currentTime;
      if (!next || next < now - 0.5 || next > now + BAR + 2) next = now + 0.15;
      while (next < now + 0.6) {
        const [bass, mel] = bars[bar % bars.length], at = next - now;
        lab(3.55, (v) => {
          [0, 2].forEach((b) => v.tone({ at: at + b * BEAT, f: bass * 2, dur: BEAT * 0.9, vol: 0.018, type: "triangle", lp: 700, attack: 0.01 }));
          [1, 3].forEach((b) => v.tone({ at: at + b * BEAT, f: bass * 4, dur: 0.12, vol: 0.008, type: "triangle", lp: 1400, attack: 0.005 }));
          mel.forEach(([f, b]) => v.bell({ at: at + b * BEAT, f, vol: 0.018, parts: LINST.celesta, len: 0.6, wet: 0.2 }));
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
