// The tea counter's sounds: soft and cozy, made with the Web Audio API (no sound files). The engine, its master volume
// and its measured levels are Snug Lunch's, so the two games sit at the same loudness. Every sound here was measured with
// the Sound Lab's volume-check harness (2026-12-24): the tin's tock, the sound heard most, is at -31.7.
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
    const bus = { dry, wet }; live.add(bus); setTimeout(() => live.delete(bus), (at + 5) * 1000);   // so a skipped show can hush what is still ringing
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
  const live = new Set();
  // hush every sound still ringing (tap-to-skip): a quick fade, never a click
  function hush() {
    if (!ctx) return;
    const t = ctx.currentTime;
    for (const b of live) for (const g of [b.dry, b.wet]) { try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.08); } catch (e) { /* already gone */ } }
    live.clear();
  }

  // loudness of each sound, matched by measuring (sound-lab tools/volume-check). The sound heard most, the tin's
  // wooden tock, sits at the house -32; the chimes and closing-time tunes are no more than about 8 dB above it.
  const LV = { tap: 1.8, tock: 2.5, pick: 3.0, chime: 1.9, plink: 0.86, hmm: 1.76, scoop: 3.6, slide: 5.0, pour: 1.5, plop: 1.7, toot: 3.0, win: 1.4, think: 3.4, bong: 1.35, puff: 3.0 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its sound starts (lab() starts notes 0.01 s in). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const SCALE = [LN.C5, LN.D5, LN.E5, LN.G5, LN.A5, LN.C6, LN.D6, LN.E6, LN.G6, LN.A6, LN.C7, LN.D7];

  const api = {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    get ctx() { return ctx; },
    LN, hush, buzz,

    // a button with no sound of its own: the house Soft Tick
    tap() { lab(LV.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a menu pick: a soft wooden tock
    pick() { lab(LV.pick, (v) => { v.tone({ f: 640, to: 520, dur: 0.08, vol: 0.1, type: "triangle", lp: 2400 }); }); },
    // a tin lifted off the shelf (the sound heard most): a little tinny wooden tock
    tin() { buzz("select"); lab(LV.tock, (v) => { v.tone({ f: 460, to: 370, dur: 0.09, vol: 0.12, type: "triangle", lp: 1900 }); v.tone({ at: 0.005, f: 1840, dur: 0.05, vol: 0.02, type: "sine" }); }); },
    // the right tin lands on the tray: a bright two-bell chime
    right(at = 0.16) { buzz("light", at); lab(LV.chime, (v) => { v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 }); }, at); },
    // not that one: a sleepy little "hmm?" (never a buzzer, and no buzz in the hand)
    hmm(at = 0.12) { lab(LV.hmm, (v) => v.tone({ f: LN.A4, to: LN.E5, glide: 0.14, dur: 0.24, vol: 0.1, type: "triangle", lp: 1500, attack: 0.03, vib: [6, 7] }), at); },
    // the lid pops and the scoop rustles through the leaves
    scoop(at = 0) {
      buzz("select", at);
      lab(LV.scoop, (v) => { v.tone({ f: 700, to: 980, glide: 0.04, dur: 0.06, vol: 0.07, type: "triangle", lp: 2600 });
        v.noise({ at: 0.1, filter: "bandpass", f: 2400, to: 3600, glide: 0.16, dur: 0.2, vol: 0.06, q: 1.1 }); v.noise({ at: 0.36, filter: "bandpass", f: 3000, to: 1800, glide: 0.1, dur: 0.12, vol: 0.05, q: 1.2 }); }, at);
    },
    // water from the kettle: a soft pouring hush that rises as the cup fills
    pour(at = 0, len = 0.6) {
      buzz("select", at);
      lab(LV.pour, (v) => { v.noise({ filter: "lowpass", f: 900, to: 2600, glide: len, dur: len + 0.1, vol: 0.1, attack: 0.05, wet: 0.15 }); v.tone({ at: 0.04, f: 300, to: 620, glide: len, dur: len, vol: 0.05, lp: 1500, vib: [11, 12] }); }, at);
    },
    // steeped: a glockenspiel plink and a puff of steam
    done(at = 0) { buzz("light", at); lab(LV.plink, (v) => { v.bell({ f: LN.A5, vol: 0.12, parts: LINST.glock, len: 0.5, wet: 0.3 }); v.noise({ at: 0.02, filter: "highpass", f: 3200, dur: 0.22, vol: 0.035, attack: 0.04 }); }, at); },
    // the cup slides over the counter
    slide(at = 0) { lab(LV.slide, (v) => v.noise({ filter: "bandpass", f: 700, to: 1500, glide: 0.2, dur: 0.24, vol: 0.06, q: 0.9, attack: 0.03 }), at); },
    // a happy sip and "ahh": two warm notes up
    sip(at = 0) { buzz("light", at); lab(LV.think, (v) => { v.tone({ f: LN.E5, dur: 0.1, vol: 0.05, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: LN.A5, dur: 0.16, vol: 0.05, type: "triangle", lp: 1800 }); }, at); },
    // a friend comes in: a soft step
    step(at = 0) { lab(LV.plop, (v) => v.tone({ f: 300, to: 200, glide: 0.06, dur: 0.08, vol: 0.08, type: "triangle", lp: 1100 }), at); },
    // the hint: a tiny two-note hum
    think() { lab(LV.think, (v) => { v.tone({ f: LN.E5, dur: 0.1, vol: 0.05, type: "triangle", lp: 1800 }); v.tone({ at: 0.12, f: LN.G5, dur: 0.1, vol: 0.05, type: "triangle", lp: 1800 }); }); },

    // ---- closing time ----
    // the door sign flips: a shop-door bell
    bell(at = 0) { buzz("medium", at); lab(LV.chime, (v) => { v.bell({ f: LN.E6, vol: 0.07, parts: LINST.chime, len: 1.2, wet: 0.4 }); v.bell({ at: 0.16, f: LN.C6, vol: 0.06, parts: LINST.chime, len: 1.4, wet: 0.4 }); }, at); },
    // a friend sits down with their cup: one celesta note of a rising scale
    seat(i, at = 0) { lab(LV.plink, (v) => { v.bell({ f: SCALE[i % SCALE.length], vol: 0.11, parts: LINST.celesta, len: 1, wet: 0.3 }); v.tone({ f: 300, to: 200, glide: 0.06, dur: 0.08, vol: 0.05, type: "triangle", lp: 1100 }); }, at); },
    // the kettle whistles a little tune
    whistle(at = 0) {
      buzz("heavy", at); buzz("medium", at + 0.9);
      lab(LV.toot, (v) => [[LN.G5, 0, 0.26], [LN.C6, 0.3, 0.26], [LN.E6, 0.6, 0.26], [LN.D6, 0.9, 0.2], [LN.E6, 1.12, 0.2], [LN.G6, 1.36, 0.6]].forEach(([f, t, d]) => {
        v.tone({ at: t, f: f * 0.985, to: f, glide: 0.06, dur: d, vol: 0.05, type: "sine", attack: 0.03, vib: [6, 7], wet: 0.25 });
        v.noise({ at: t, filter: "bandpass", f, dur: d, vol: 0.02, q: 9, attack: 0.03 });
      }), at);
    },
    // the grandfather clock chimes: two soft, low bongs
    bong(at = 0) { buzz("medium", at); buzz("medium", at + 0.62); lab(LV.bong, (v) => [[LN.G4, 0], [LN.C4, 0.62]].forEach(([f, t]) => { v.bell({ at: t, f, vol: 0.1, parts: LINST.celesta, len: 1.5, wet: 0.4 }); v.tone({ at: t, f: f / 2, dur: 0.5, vol: 0.05, type: "sine", attack: 0.01 }); }), at); },
    // the dragon kettle puffs a steam ring: a tiny breathy toot
    puff(i = 0, at = 0) { buzz("light", at); lab(LV.puff, (v) => { v.tone({ f: [LN.E5, LN.G5, LN.C6][i % 3], dur: 0.14, vol: 0.06, type: "sine", attack: 0.02, vib: [9, 8] }); v.noise({ filter: "bandpass", f: 2200, dur: 0.16, vol: 0.03, q: 1, attack: 0.02 }); }, at); },
    // the toast: cups clink
    clink(at = 0) { buzz("light", at); lab(LV.plink, (v) => [[LN.E6, 0], [LN.G6, 0.07], [LN.C7, 0.15]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.09, parts: LINST.glock, len: 0.6, wet: 0.35 })), at); },
    // a tin's lid pops in the wave: the shelf plays like a little keyboard
    lid(i, at = 0) { lab(LV.plink, (v) => v.bell({ f: SCALE[i % SCALE.length], vol: 0.1, parts: LINST.musicBox, len: 0.7, wet: 0.3 }), at); },
    // the last flourish: Snug Lunch's music-box tune, then one soft chord
    win(at = 0) {
      buzz("success", at);
      lab(LV.win, (v) => { [[LN.E6, 0], [LN.D6, 0.15], [LN.C6, 0.3], [LN.G5, 0.45], [LN.C6, 0.65], [LN.E6, 0.8], [LN.G6, 1.0]].forEach(([f, at2]) => v.bell({ at: at2, f, vol: 0.1, parts: LINST.musicBox, wet: 0.35 }));
        [LN.C5, LN.E5, LN.G5].forEach((f) => v.bell({ at: 1.3, f, vol: 0.04, parts: LINST.celesta, len: 1.6, wet: 0.4 })); }, at);
    },
  };
  return api;
})();
