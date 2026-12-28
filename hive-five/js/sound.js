/* Hive Five sounds, made live with the Web Audio API (no sound files), on the house loudness chain:
 * one master volume, then a gentle compressor and a safety limiter (the arcade's volume standard).
 * Every sound moment has a matching little buzz in the iPhone app (window.cozyHaptic), sent before any
 * "sound is off" return, so a muted game still buzzes; a word that isn't in the list never buzzes.
 *   SND.key()  SND.pick()  SND.del()  SND.reveal(state, i)  SND.bad()  SND.pop(i, n)  SND.honey(i)  SND.win()  SND.lose()
 *   SND.tap()  SND.set(on)  SND.stopWin() */
window.SND = (function () {
  "use strict";
  let ctx = null, master = null, enabled = true, winH = null;
  const VOLUME = 0.12;   // tuned with sound-lab's volume check so the letter key (the sound heard most) sits at about -32

  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC();
      const soften = ctx.createBiquadFilter(); soften.type = "lowpass"; soften.frequency.value = 6000; soften.Q.value = 0.3;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(soften); outChain(ctx, soften);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // phones: after the page was away, the next real tap builds a fresh context (the house pattern, see house-kit.js)
  let stale = false;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  const stuck = (c) => !!c && (stale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function revive() {
    if (!enabled) return;
    if (ctx && !stuck(ctx)) { stale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (!c) return;
    c.__born = performance.now(); stale = false;
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // ---------- the Sound Lab voice (the same small synth as the other games) ----------
  const N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => { for (let o = 2; o <= 8; o++) N[n + o] = 440 * Math.pow(2, (i - 9) / 12 + (o - 4)); });
  const MARIMBA = [[1, 1, 0.5], [4, 0.18, 0.08], [10, 0.04, 0.03]];
  const CELESTA = [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]];
  const CHIME = [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]];
  const kits = new WeakMap();
  function kit(c) {
    let k = kits.get(c);
    if (k && k.master === master) return k;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const verb = c.createConvolver(), soft = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
    room.connect(soft).connect(verb).connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    k = { master, room, noise: nb }; kits.set(c, k);
    return k;
  }
  const envl = (g, t, a, dur, vol) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.01)); };
  function lab(level, draw, at = 0) {
    const c = ensure(); if (!c || !master) return;
    const K = kit(c), t0 = c.currentTime + 0.01 + at;
    const dry = c.createGain(), wet = c.createGain(); dry.gain.value = wet.gain.value = level;
    dry.connect(master); wet.connect(K.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        envl(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        let last = osc;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = 0.5; last.connect(f); last = f; }
        last.connect(g); out(g, o.wet); osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K.noise; f.type = o.filter || "bandpass"; f.frequency.value = o.f || 1000; f.Q.value = o.q || 1;
        envl(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) { for (const [r, a, d] of o.parts) { if (o.f * r > 16000) continue; v.tone({ at: o.at, f: o.f * r, dur: d * (o.len || 1), vol: (o.vol || 0.1) * a, attack: o.attack || 0.003, wet: o.wet, lp: o.lp }); } },
    };
    draw(v);
  }

  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    try { if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms); } catch (e) { /* fine */ }
  }

  // honey notes: a pentatonic run in F, so any run of pops or cells sounds sweet
  const RUN = [N.F5, N.G5, N.A5, N.C6, N.D6, N.F6, N.G6, N.A6, N.C7];
  const LEVEL = { key: 3.2, pick: 3.0, del: 2.6, hit: 1.35, near: 1.7, miss: 2.2, bad: 2.6, pop: 1.05, honey: 1.25, lose: 2.0, tap: 6.5 };
  const WIN_GAIN = 1.0;

  return {
    N, buzz,
    set(on) { enabled = !!on; if (on) ensure(); else { if (winH) { winH.stop(); winH = null; } if (ctx && ctx.state === "running") ctx.suspend(); } },
    get on() { return enabled; },
    // a letter: a soft wooden tap, a touch higher across the row
    key(i = 0) { buzz("select"); lab(LEVEL.key, (v) => { v.tone({ f: 880 + i * 40, dur: 0.07, vol: 0.12, type: "triangle", lp: 2600, attack: 0.002 }); v.noise({ f: 2400, q: 1.2, dur: 0.025, vol: 0.03, attack: 0.001 }); }); },
    // a tap on a cell of the row being typed (the typing spot moves there): a tiny high wooden tick
    pick() { buzz("select"); lab(LEVEL.pick, (v) => v.tone({ f: 1320, dur: 0.04, vol: 0.1, type: "triangle", lp: 3400, attack: 0.002 })); },
    // backspace: the same tap, lower and shorter
    del() { buzz("select"); lab(LEVEL.del, (v) => v.tone({ f: 620, to: 520, glide: 0.05, dur: 0.07, vol: 0.12, type: "triangle", lp: 2000, attack: 0.002 })); },
    // each tile of a guess as it shows its colour: honey marimba (right spot), a soft bell (wrong spot), a muted wood (not in it)
    reveal(state, i = 0) {
      if (state === "hit") lab(LEVEL.hit, (v) => v.bell({ f: RUN[Math.min(i, 5)], vol: 0.08, parts: MARIMBA, wet: 0.12 }));
      else if (state === "near") lab(LEVEL.near, (v) => v.bell({ f: RUN[Math.min(i, 5)] * 1.5, vol: 0.055, parts: CELESTA, len: 0.7, wet: 0.3 }));
      else lab(LEVEL.miss, (v) => v.tone({ f: 330, dur: 0.09, vol: 0.09, type: "triangle", lp: 900, attack: 0.004 }));
    },
    rowDone() { buzz("light"); },
    // not a word in the list: a quiet wooden "tok tok", and no buzz
    bad() { lab(LEVEL.bad, (v) => [0, 0.11].forEach((at) => v.tone({ at, f: 300, dur: 0.06, vol: 0.12, type: "triangle", lp: 900, attack: 0.003 }))); },
    // the win show: the bee taps a tile and it pops honey-gold
    pop(i, n) { buzz("light"); const k = Math.round(i * 5 / Math.max(1, n - 1)); lab(LEVEL.pop, (v) => { v.bell({ f: RUN[k + 2], vol: 0.07, parts: CHIME, wet: 0.35 }); }); },
    // a honeycomb cell fills: a tiny round drop
    honey(i) { lab(LEVEL.honey, (v) => v.tone({ f: RUN[i % RUN.length] * 0.5, to: RUN[i % RUN.length] * 0.62, glide: 0.06, dur: 0.12, vol: 0.06, type: "sine", attack: 0.004, wet: 0.2 })); },
    // the win tune ("hum and chime", winsound.js): buzzes on its strong beats, then success once at the end
    win() {
      [["medium", 0.02], ["light", 0.9], ["light", 1.8]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master || !window.WinSound) return;
      if (winH) winH.stop();
      winH = window.WinSound.play(c, master, WIN_GAIN);
    },
    done() { buzz("success"); },
    stopWin() { if (winH) { winH.stop(); winH = null; } },
    // out of tries: no sad sound, just three soft rising notes, like "here it is"
    lose() { lab(LEVEL.lose, (v) => [[N.F5, 0], [N.A5, 0.16], [N.C6, 0.32]].forEach(([f, at]) => v.bell({ at, f, vol: 0.055, parts: CELESTA, len: 1.2, wet: 0.35 }))); },
    // a button with no sound of its own (house kit): the house Soft Tick
    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
  };
})();
