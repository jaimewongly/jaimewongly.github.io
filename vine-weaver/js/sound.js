/* Vine Weaver sounds, made in code with the Web Audio API (no sound files), through the house output chain
 * (master gain -> gentle compressor -> safety limiter). Every sound has its buzz, called before the mute check.
 *   SND.pluck(k)    the vine wraps a peg: a soft plucked twine note, climbing a garden scale as the vine grows
 *   SND.rustle()    the vine pulls back (undo, drag back, restart): a small leaf rustle
 *   SND.hint()      a soft two-note chime
 *   SND.ctx(), SND.out()  for the win tune (js/winsound.js through house/js/winfx.js) */
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = localStorage.getItem("vine-weaver.sound") !== "off";
  const VOLUME = 0.068;   // measured (sound-lab volume-check): the peg pluck, the sound heard most, at the house target of about -31

  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; return null; }
    ctx.__born = performance.now();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    master = ctx.createGain(); master.gain.value = VOLUME;
    master.connect(lp); outChain(ctx, lp);
    return ctx;
  }
  function ensure() {
    if (!on) return null;
    if (!ctx || ctx.state === "closed") build();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // After the page was hidden, or when a context is stuck, the next REAL tap (not a swipe) builds a fresh one.
  let stale = false, downAt = null;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  function revive() {
    if (!on) return;
    if (ctx && !stale && !ctx.__houseStuck && ctx.state === "running") return;
    if (ctx && performance.now() - (ctx.__born || 0) < 1000) { ctx.resume().catch(() => {}); return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; stale = false;
    const c = ensure(); if (!c) return;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  document.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  document.addEventListener("pointerup", (e) => {
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 12) revive();
    else if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});   // a swipe only resumes
    downAt = null;
  }, { capture: true, passive: true });
  ["click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  function tone(f, dur, vol, o = {}) {
    const c = ensure(); if (!c || !master) return;
    const t = c.currentTime + 0.01 + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || "triangle";
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur * .7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let last = osc;
    if (o.lp) { const f2 = c.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = o.lp; osc.connect(f2); last = f2; }
    last.connect(g).connect(master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  let nbuf = null;
  function noise(dur, vol, f, q, o = {}) {
    const c = ensure(); if (!c || !master) return;
    if (!nbuf || nbuf.sampleRate !== c.sampleRate) {
      nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = c.currentTime + 0.01 + (o.at || 0), src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = nbuf; bp.type = "bandpass"; bp.frequency.setValueAtTime(f, t); bp.Q.value = q;
    if (o.to) bp.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(master);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }

  // a garden scale (D major pentatonic), climbing as the vine grows and wrapping round
  const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
  function pluck(k) {
    buzz("select");
    if (!on) return;
    const f = SCALE[((k % SCALE.length) + SCALE.length) % SCALE.length];
    tone(f, 0.32, 0.28, { type: "triangle", lp: 2600, attack: 0.003 });
    tone(f * 2, 0.12, 0.06, { type: "sine", attack: 0.002 });
    noise(0.05, 0.05, 2400, 1.4, { attack: 0.002 });   // the little scuff of the twine on the peg
  }
  function rustle() {
    buzz("light");
    if (!on) return;
    noise(0.16, 0.32, 3200, 0.9, { to: 1800, attack: 0.02 });
    noise(0.12, 0.18, 5200, 1.2, { at: 0.05, attack: 0.015 });
  }
  function hint() {
    buzz("light");
    if (!on) return;
    tone(659.25, 0.5, 0.12, { type: "sine" });
    tone(987.77, 0.6, 0.09, { type: "sine", at: 0.12 });
  }
  function setOn(v) {
    on = !!v; localStorage.setItem("vine-weaver.sound", on ? "on" : "off");
    if (!on && ctx) { try { ctx.suspend().catch(() => {}); } catch (e) { /* ignore */ } }
    if (on) ensure();
  }
  const WIN_GAIN = 2.2;   // the win tune's loudness match (about -24 measured)
  return { WIN_GAIN, pluck, rustle, hint, buzz, setOn, isOn: () => on, ctx: () => ensure(), out: () => master };
})();
