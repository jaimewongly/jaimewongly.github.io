// Trail Ride: soft sounds made with the Web Audio API (no sound files). The engine (the Sound Lab voice, the house
// compressor and limiter, the wake-up after switching apps) is the same as Hoodoo Digs' sound.js, with its measured
// master volume. Every sound calls its haptic (cozyHaptic, iPhone app only) before the sound check, so a muted game
// still buzzes; plain menu buttons (the house tap) make no buzz.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0988;
  // The loudness standard shared by all the games: one master volume, a gentle compressor, then a safety limiter.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent. Once the page has
  // been hidden or reshown, the next real tap builds a fresh context and plays a silent blip to unlock it. A context
  // made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // ---------- the Sound Lab voice ----------
  const LN = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => { for (let oct = 2; oct <= 8; oct++) LN[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4)); });
  const LINST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
  };
  const kits = new WeakMap();
  function kit(c) {
    let k = kits.get(c);
    if (k && k.master === master) return k;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const verb = c.createConvolver(), soft = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000; room.connect(soft).connect(verb).connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    k = { master, room, noise: nb }; kits.set(c, k);
    return k;
  }
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // play one recipe: draw(v) uses v.tone / v.noise / v.bell; level = its loudness; bus = the win tune's own bus
  function lab(level, draw, at = 0, bus = null) {
    const c = ensure(); if (!c || !master) return;
    const K = kit(c), t0 = c.currentTime + 0.01 + at, dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    if (bus && bus.context === c && bus.wet) { dry.connect(bus); wet.connect(bus.wet); } else { dry.connect(master); wet.connect(K.room); }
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
        osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t);
        if (o.from) { osc.frequency.setValueAtTime(o.from, t); osc.frequency.exponentialRampToValueAtTime(o.f, t + (o.bend || 0.05)); }
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = o.vib[0]; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib[1], t + Math.min(0.25, dur * 0.5)); lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05); }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filt(osc, o).connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K.noise; f.type = o.filter || "bandpass"; f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1; env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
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

  // loudness of each sound (starting from Hoodoo Digs' measured levels for similar recipes; the clip-clop is the one
  // heard most, so it sits lowest)
  const LEVEL = { tap: 1.8, pick: 3.0, unpick: 3.0, place: 1.5, tok: 3.0, clop: 2.2, hint: 1.9, undo: 3.0, restart: 3.0, nudge: 3.0, flag: 1.6, stamp: 2.2, tin: 2.0, win: 1.99, sparkle: 1.6, shine: 1.6 };

  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const tri = (v, o) => v.tone(Object.assign({ type: "triangle", lp: 2400, attack: 0.004 }, o));
  // a woodblock "clop": a short hollow knock with a little click of dust
  const clopV = (v, at, hi, vol = 0.1) => { tri(v, { at, f: hi ? 900 : 760, to: hi ? 700 : 600, glide: 0.04, dur: 0.05, vol, lp: 2600, attack: 0.001 }); v.noise({ at, filter: "bandpass", f: 2400, dur: 0.02, vol: vol * 0.3, q: 1.4, attack: 0.001 }); };
  // a fiddle note: a bowed sawtooth, soft at the front, with a vibrato that grows in
  const fiddle = (v, at, f, dur, vol = 0.045) => v.tone({ at, f, dur, vol, type: "sawtooth", lp: 2200, lpq: 0.8, attack: 0.03, vib: [5.6, f * 0.012], wet: 0.25 });

  // the win tune: a short fiddle "yee-haw" over a trotting clip-clop, about 4.5 s, on its own bus so a skip hushes it
  let tuneBus = null;
  function hush() {
    if (!tuneBus || !ctx) { tuneBus = null; return; }
    try {
      const t = ctx.currentTime, b = tuneBus;
      [b.gain, b.wet.gain].forEach((g) => { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.12); });
      setTimeout(() => { try { b.disconnect(); b.wet.disconnect(); } catch (e) { /* gone */ } }, 300);
    } catch (e) { /* ignore */ }
    tuneBus = null;
  }
  function winTune(gold, at = 0) {
    [["light", 0], ["light", 0.75], ["medium", 1.5], ["success", 2.6]].forEach(([k, a]) => buzz(k, at + a));
    hush();
    const c = ensure(); if (!c || !master) return;
    tuneBus = c.createGain(); tuneBus.connect(master); tuneBus.wet = c.createGain(); tuneBus.wet.connect(kit(c).room);
    const B = 60 / 132, L = LN;
    lab(LEVEL.win, (v) => {
      // the trot underneath: a plucked bass on the beat and a clip-clop between
      [L.D3, L.A2, L.D3, L.A2, L.G2, L.D3, L.A2, L.A2].forEach((f, i) => { tri(v, { at: i * B, f, dur: B * 0.5, vol: 0.11, lp: 900 }); clopV(v, i * B + B / 2, i % 2, 0.06); });
      // the fiddle: a little run up, a bow-shake, and a long landing note with a double stop
      const run = [[0, L.D5, 0.5], [0.5, L.E5, 0.5], [1, L.Gb5, 1], [2, L.A5, 0.5], [2.5, L.Gb5, 0.5], [3, L.A5, 1], [4, L.B5, 0.33], [4.33, L.A5, 0.33], [4.66, L.Gb5, 0.34], [5, L.E5, 1], [6, L.D5, 2.2]];
      run.forEach(([b, f, d]) => fiddle(v, b * B, f, d * B * 0.95));
      fiddle(v, 6 * B, L.A4, 2.2 * B, 0.03);
      if (gold) [L.D6, L.Gb6, L.A6, L.D7].forEach((f, i) => v.bell({ at: 6 * B + i * 0.1, f, vol: 0.05, parts: LINST.glock, wet: 0.4 }));
      tri(v, { at: 6 * B, f: L.D3, dur: B * 2.4, vol: 0.12, lp: 900 });
    }, at, tuneBus);
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on) hush(); },
    LN, buzz, hush,
    // a plain menu button: the house Soft Tick (no buzz)
    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // picking a letter on the trail: a soft wooden tick, and a lower one to let it go
    pick() { buzz("select"); lab(LEVEL.pick, (v) => tri(v, { f: 700, to: 600, dur: 0.07, vol: 0.1 })); },
    unpick() { buzz("select"); lab(LEVEL.unpick, (v) => tri(v, { f: 520, to: 450, dur: 0.07, vol: 0.09 })); },
    // a real word: a two-note marimba "ding-dong" up, warm and quick
    place() { buzz("light"); lab(LEVEL.place, (v) => { v.bell({ f: LN.D5, vol: 0.07, parts: LINST.marimba, wet: 0.2 }); v.bell({ at: 0.08, f: LN.A5, vol: 0.07, parts: LINST.marimba, wet: 0.25 }); }); },
    // not a word: a quiet wooden "tok", never a buzz
    tok() { buzz("select"); lab(LEVEL.tok, (v) => { tri(v, { f: 300, to: 240, dur: 0.08, vol: 0.11, lp: 1200 }); v.noise({ filter: "lowpass", f: 900, dur: 0.04, vol: 0.03 }); }); },
    // a hoof on the trail (two make one clip-clop); the buzz comes with the first of each pair
    clop(hi) { if (!hi) buzz("select"); lab(LEVEL.clop, (v) => clopV(v, 0, hi, 0.09)); },
    // the hint arrow drops in: a soft rising two-note glock
    hint() { buzz("light"); lab(LEVEL.hint, (v) => { v.bell({ f: LN.A5, vol: 0.05, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.09, f: LN.D6, vol: 0.05, parts: LINST.glock, wet: 0.3 }); }); },
    // undo: a soft step back down (a falling woodblock pair)
    undo() { buzz("select"); lab(LEVEL.undo, (v) => { tri(v, { f: 640, to: 520, dur: 0.06, vol: 0.09 }); tri(v, { at: 0.08, f: 480, to: 400, dur: 0.07, vol: 0.08 }); }); },
    // restart: the whole way back down, a quick falling run of woodblock steps
    restart() { buzz("medium"); lab(LEVEL.restart, (v) => [[0, 720, 600], [0.07, 600, 500], [0.14, 500, 420], [0.21, 420, 340]].forEach(([at, f, to], i) => tri(v, { at, f, to, dur: 0.06, vol: 0.09 - i * 0.008 }))); },
    // a key pressed with no letter picked: a tiny soft tap
    nudge() { buzz("select"); lab(LEVEL.nudge, (v) => tri(v, { f: 520, to: 470, dur: 0.05, vol: 0.06, lp: 1600 })); },
    // the flag runs up the post and unrolls: a cloth swish and a fiddle flourish
    flag(at = 0) { buzz("light", at); lab(LEVEL.flag, (v) => { v.noise({ f: 1400, to: 3200, dur: 0.5, vol: 0.05, q: 0.7, attack: 0.08 }); fiddle(v, 0.25, LN.A5, 0.18, 0.04); fiddle(v, 0.43, LN.D6, 0.5, 0.04); }, at); },
    // the star stamps in: a round wooden thump and a little ring (gold) or a soft tin clink
    stamp(at = 0) { buzz("heavy", at); lab(LEVEL.stamp, (v) => { tri(v, { f: 150, to: 80, glide: 0.09, dur: 0.16, vol: 0.14, lp: 700 }); v.noise({ filter: "lowpass", f: 800, dur: 0.06, vol: 0.05 }); v.bell({ at: 0.06, f: LN.D6, vol: 0.05, parts: LINST.chime, wet: 0.4 }); }, at); },
    sparkle(at = 0) { buzz("light", at); lab(LEVEL.sparkle, (v) => [LN.A6, LN.D7, LN.Gb7].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.035, parts: LINST.glock, wet: 0.4 })), at); },
    // the gold star grows big in the middle of the screen: a bright glock shimmer up and a long chime ring on top
    shine(at = 0) { buzz("medium", at); lab(LEVEL.shine, (v) => { [LN.D6, LN.Gb6, LN.A6, LN.D7, LN.Gb7].forEach((f, i) => v.bell({ at: i * 0.055, f, vol: 0.04, parts: LINST.glock, wet: 0.45 })); v.bell({ at: 0.3, f: LN.A6, vol: 0.05, parts: LINST.chime, wet: 0.5 }); }, at); },
    winTune,
  };
  return api;
})();
