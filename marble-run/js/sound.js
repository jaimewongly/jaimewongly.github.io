// Marble Run: soft sounds made with the Web Audio API (no sound files). The engine (the Sound Lab voice, the house
// compressor and limiter, the wake-up after switching apps) is Trail Ride's (and Hoodoo Digs'), with the same measured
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

  // loudness of each sound (the wooden place-clack is the sound heard most: it sits at Trail Ride's place level)
  const LEVEL = { tap: 1.8, pick: 3.0, place: 1.5, turn: 2.6, remove: 2.6, go: 2.0, stop: 2.4, knock: 2.2, peg: 1.8, bell: 1.5, spring: 1.6, funnel: 1.5, drop: 2.2, fan: 1.6, seesaw: 2.0, fling: 1.5, lift: 1.6, tip: 2.2, lantern: 1.6, bench: 2.4, miss: 2.4, win: 1.99, sparkle: 1.6, star: 1.8, unlock: 1.8, nope: 3.0, bounce: 1.8 };

  let tuneTimers = [];   // the win tune's delayed buzzes and bell swings, cleared by hush() when the show is skipped
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else { const id = setTimeout(() => window.cozyHaptic(kind), ms); if (at > 0.05) tuneTimers.push(id); }
  }
  const tri = (v, o) => v.tone(Object.assign({ type: "triangle", lp: 2400, attack: 0.004 }, o));
  // a wooden knock: a short hollow block with a click
  const knockV = (v, at, f, vol) => { tri(v, { at, f, to: f * 0.8, glide: 0.05, dur: 0.06, vol, lp: 2200, attack: 0.001 }); v.noise({ at, filter: "bandpass", f: f * 3, dur: 0.02, vol: vol * 0.3, q: 1.4, attack: 0.001 }); };
  // each bell has its own note (a pentatonic set, so any order sounds sweet); the win tune plays on the same bells
  const BELL_NOTES = [LN.G5, LN.C6, LN.E6, LN.A5, LN.D6, LN.G6];
  const bellV = (v, at, f, vol = 0.06) => { v.bell({ at, f, vol, parts: LINST.chime, wet: 0.45, len: 1.3 }); v.bell({ at, f: f * 2, vol: vol * 0.25, parts: LINST.glock, wet: 0.4 }); };

  // the win tune: the bells chime a little tune, a soft marimba underneath; about 2.6 s, on its own bus so a skip hushes it
  let tuneBus = null;
  function hush() {
    tuneTimers.forEach(clearTimeout); tuneTimers = [];
    if (!tuneBus || !ctx) { tuneBus = null; return; }
    try {
      const t = ctx.currentTime, b = tuneBus;
      [b.gain, b.wet.gain].forEach((g) => { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.12); });
      setTimeout(() => { try { b.disconnect(); b.wet.disconnect(); } catch (e) { /* gone */ } }, 300);
    } catch (e) { /* ignore */ }
    tuneBus = null;
  }
  // the tune's notes, as [beat, bell index] (bell i plays BELL_NOTES[i % 6]); 8 notes over 2.4 s
  const TUNE = [[0, 0], [0.5, 1], [1, 2], [1.5, 1], [2, 3], [2.5, 4], [3, 2], [4, 1]];
  const TUNE_BEAT = 0.4;
  function winTune(nBells, at = 0, onNote) {
    hush();
    TUNE.forEach(([b], i) => { buzz(i === TUNE.length - 1 ? "success" : "light", at + b * TUNE_BEAT); });
    const c = ensure();
    if (c && master) {
      tuneBus = c.createGain(); tuneBus.connect(master); tuneBus.wet = c.createGain(); tuneBus.wet.connect(kit(c).room);
      lab(LEVEL.win, (v) => {
        TUNE.forEach(([b, k]) => bellV(v, b * TUNE_BEAT, [LN.C6, LN.E6, LN.G6, LN.A6, LN.D6][k] , 0.055));
        [[0, LN.C4], [1, LN.A3], [2, LN.F3], [3, LN.G3], [4, LN.C4]].forEach(([b, f]) => v.bell({ at: b * TUNE_BEAT, f, vol: 0.09, parts: LINST.marimba, wet: 0.2, len: b === 4 ? 2 : 1 }));
        v.bell({ at: 4 * TUNE_BEAT, f: LN.E5, vol: 0.05, parts: LINST.marimba, wet: 0.3, len: 2 });
      }, at, tuneBus);
    }
    if (onNote) TUNE.forEach(([b, k], i) => tuneTimers.push(setTimeout(() => onNote(i, k % Math.max(1, nBells)), (at + b * TUNE_BEAT) * 1000)));
  }

  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on) hush(); },
    LN, buzz, hush, BELL_NOTES, TUNE, TUNE_BEAT,
    // a plain menu button: the house Soft Tick
    tap() { buzz("select"); lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // lifting a piece out of the tray or off the board: a soft wooden tick up
    pick() { buzz("select"); lab(LEVEL.pick, (v) => tri(v, { f: 620, to: 760, glide: 0.05, dur: 0.07, vol: 0.09 })); },
    // a piece set down on the board: a round wooden clack (the most-heard sound)
    place() { buzz("light"); lab(LEVEL.place, (v) => { knockV(v, 0, 520, 0.12); v.bell({ at: 0.01, f: LN.G5, vol: 0.03, parts: LINST.marimba, wet: 0.15 }); }); },
    // a turn: a little ratchet click-click
    turn(dir) { buzz("select"); lab(LEVEL.turn, (v) => { knockV(v, 0, dir > 0 ? 980 : 900, 0.06); knockV(v, 0.05, dir > 0 ? 1100 : 820, 0.05); }); },
    // back into the tray: a soft pop down
    remove() { buzz("select"); lab(LEVEL.remove, (v) => tri(v, { f: 700, to: 420, glide: 0.09, dur: 0.11, vol: 0.09 })); },
    // a spot that can't take the piece: a quiet wooden tok
    nope() { buzz("select"); lab(LEVEL.nope, (v) => { tri(v, { f: 300, to: 240, dur: 0.08, vol: 0.1, lp: 1200 }); v.noise({ filter: "lowpass", f: 900, dur: 0.04, vol: 0.03 }); }); },
    // Go: a lever clunk and the dispenser's gate
    go() { buzz("medium"); lab(LEVEL.go, (v) => { knockV(v, 0, 260, 0.13); v.noise({ at: 0.05, filter: "bandpass", f: 1800, to: 900, dur: 0.12, vol: 0.04, q: 1 }); v.bell({ at: 0.1, f: LN.C5, vol: 0.04, parts: LINST.marimba, wet: 0.2 }); }); },
    stop() { buzz("light"); lab(LEVEL.stop, (v) => { knockV(v, 0, 420, 0.1); knockV(v, 0.07, 330, 0.08); }); },
    // the marble knocks wood (louder for a harder hit) or ticks off a peg
    knock(strength) { const s = Math.max(0.35, Math.min(1, strength)); buzz("select"); lab(LEVEL.knock, (v) => knockV(v, 0, 380 + s * 200, 0.05 + s * 0.06)); },
    peg() { buzz("select"); lab(LEVEL.peg, (v) => { tri(v, { f: 1300, to: 1100, dur: 0.05, vol: 0.07, lp: 3600, attack: 0.001 }); }); },
    // a bell: its own note
    bell(i, at = 0) { buzz("light", at); lab(LEVEL.bell, (v) => bellV(v, 0, BELL_NOTES[i % BELL_NOTES.length]), at); },
    // a spring: a boing (a sine that wobbles up)
    spring(at = 0) { buzz("medium", at); lab(LEVEL.spring, (v) => { v.tone({ f: 180, to: 520, glide: 0.18, dur: 0.3, vol: 0.12, type: "sine", vib: [22, 40] }); knockV(v, 0, 300, 0.06); }, at); },
    // the funnel: the marble whirring round and round
    funnel() { buzz("light"); lab(LEVEL.funnel, (v) => { for (let i = 0; i < 6; i++) tri(v, { at: i * 0.13, f: 900 - i * 70, dur: 0.05, vol: 0.04 + i * 0.005, lp: 3000 }); v.noise({ filter: "bandpass", f: 2600, to: 1400, dur: 0.8, vol: 0.025, q: 2 }); }); },
    drop() { buzz("select"); lab(LEVEL.drop, (v) => knockV(v, 0, 700, 0.07)); },
    // a fan: a soft whoosh
    fan(at = 0) { buzz("light", at); lab(LEVEL.fan, (v) => v.noise({ filter: "bandpass", f: 700, to: 1600, dur: 0.45, vol: 0.07, q: 0.7, attack: 0.08 }), at); },
    // a seesaw slams over: a deep clunk, and the green marble zips up
    seesaw(at = 0) { buzz("medium", at); lab(LEVEL.seesaw, (v) => { knockV(v, 0, 200, 0.14); tri(v, { f: 140, to: 90, dur: 0.14, vol: 0.1, lp: 700 }); }, at); },
    fling() { buzz("light"); lab(LEVEL.fling, (v) => v.tone({ f: 500, to: 1500, glide: 0.2, dur: 0.24, vol: 0.06, type: "triangle", lp: 3000 })); },
    // the lift: the rope ratchets up, then the boot tips out
    lift(at = 0) { buzz("light", at); lab(LEVEL.lift, (v) => { for (let i = 0; i < 8; i++) knockV(v, i * 0.13, 600 + i * 40, 0.035); }, at); },
    tip() { buzz("light"); lab(LEVEL.tip, (v) => { knockV(v, 0, 360, 0.09); v.tone({ at: 0.04, f: 400, to: 650, glide: 0.1, dur: 0.14, vol: 0.05, type: "triangle", lp: 2400 }); }); },
    // a lantern lights: a little glass ting
    lantern(at = 0) { buzz("light", at); lab(LEVEL.lantern, (v) => { v.bell({ f: LN.E7, vol: 0.035, parts: LINST.glock, wet: 0.5 }); v.bell({ at: 0.06, f: LN.B6, vol: 0.03, parts: LINST.glock, wet: 0.5 }); }, at); },
    // the marble reaches the workbench: a soft thud
    bench() { buzz("light"); lab(LEVEL.bench, (v) => { tri(v, { f: 180, to: 120, dur: 0.1, vol: 0.1, lp: 800 }); v.noise({ filter: "lowpass", f: 700, dur: 0.05, vol: 0.04 }); }); },
    // a run that didn't ring every bell: two soft falling marimba notes, never a buzzer
    miss() { buzz("light"); lab(LEVEL.miss, (v) => { v.bell({ f: LN.E5, vol: 0.05, parts: LINST.marimba, wet: 0.25 }); v.bell({ at: 0.16, f: LN.C5, vol: 0.05, parts: LINST.marimba, wet: 0.25 }); }); },
    // the win show: each placed piece bounces with its own voice
    bounce(kind, at = 0) {
      buzz("light", at);
      lab(LEVEL.bounce, (v) => {
        if (kind === "spring") v.tone({ f: 220, to: 600, glide: 0.15, dur: 0.24, vol: 0.09, type: "sine", vib: [22, 40] });
        else if (kind === "fan") v.noise({ filter: "bandpass", f: 900, to: 1800, dur: 0.3, vol: 0.06, q: 0.8, attack: 0.05 });
        else if (kind === "seesaw" || kind === "lift") { knockV(v, 0, 240, 0.11); knockV(v, 0.08, 320, 0.08); }
        else if (kind === "funnel") [0, 1, 2].forEach((i) => tri(v, { at: i * 0.06, f: 900 - i * 120, dur: 0.05, vol: 0.05 }));
        else { knockV(v, 0, kind === "chute" ? 640 : 520, 0.1); v.bell({ at: 0.02, f: kind === "chute" ? LN.A5 : LN.G5, vol: 0.035, parts: LINST.marimba, wet: 0.2 }); }
      }, at);
    },
    sparkle(at = 0) { buzz("light", at); lab(LEVEL.sparkle, (v) => [LN.A6, LN.D7, LN.Gb7].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.035, parts: LINST.glock, wet: 0.4 })), at); },
    // a star lands: a warm two-note glock
    star(at = 0) { buzz("success", at); lab(LEVEL.star, (v) => { v.bell({ f: LN.C6, vol: 0.05, parts: LINST.glock, wet: 0.4 }); v.bell({ at: 0.09, f: LN.G6, vol: 0.05, parts: LINST.glock, wet: 0.4 }); }, at); },
    // a new marble for the jar: a glassy roll and a chime
    unlock(at = 0) { buzz("success", at); lab(LEVEL.unlock, (v) => { for (let i = 0; i < 5; i++) v.tone({ at: i * 0.05, f: 1400 + i * 180, dur: 0.04, vol: 0.03, type: "triangle", lp: 4000 }); v.bell({ at: 0.28, f: LN.E6, vol: 0.05, parts: LINST.chime, wet: 0.5 }); v.bell({ at: 0.36, f: LN.B6, vol: 0.04, parts: LINST.glock, wet: 0.5 }); }, at); },
    winTune,
  };
  return api;
})();
