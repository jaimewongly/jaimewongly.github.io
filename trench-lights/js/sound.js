// Trench Lights: soft sounds made with the Web Audio API (no sound files), through the house chain (one master
// gain, a gentle compressor, a safety limiter). Every sound has its buzz, called before the "sound is off" check.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, noiseBuf = null, on = true;
  const VOLUME = 0.30;   // the master volume (tune by measuring: sound-and-music.md)
  try { on = localStorage.getItem("trench-lights.sound") !== "off"; } catch (e) { /* private mode */ }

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
    ctx = new AC(); ctx.__born = performance.now();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    master = ctx.createGain(); master.gain.value = VOLUME;
    master.connect(lp); outChain(ctx, lp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function ensure() {
    if (!on) return null;
    if (!ctx) build();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // Phones pause audio when you leave; the next real tap (a click, a key, or a touch that barely moved: a swipe can't
  // start sound on an iPhone) builds a fresh context with the whole chain. A swipe only resumes.
  let stale = false, tx = 0, ty = 0;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  const stuck = (c) => !!c && (stale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function revive() {
    if (!on) return;
    if (ctx && !stuck(ctx)) { stale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (!c) return;
    stale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  document.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) { tx = t.clientX; ty = t.clientY; } }, { capture: true, passive: true });
  document.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (t && Math.hypot(t.clientX - tx, t.clientY - ty) < 12) revive();
    else if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
  }, { capture: true, passive: true });
  ["click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;   // the website: nothing happens
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // ---------- voices ----------
  function tone(f, at, dur, vol, type = "sine", to = null, attack = 0.005) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(at, dur, vol, f, to, q = 1, type = "bandpass", attack = 0.01) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; bp.type = type; bp.Q.value = q; bp.frequency.setValueAtTime(f, t); if (to) bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  // a bubble: a short sine that glides up fast (the way a real bubble rings as it closes), through a gentle low-pass,
  // with a tiny soft click of water at the start. No mallet harmonics, so a chain sounds like a cluster of bubbles.
  function bloop(at, f, vol, len = 0.11) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.3, t + len * 0.6);
    lp.type = "lowpass"; lp.frequency.value = 1900; lp.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
    noise(at, 0.022, vol * 0.22, 1500, null, 0.7, "lowpass", 0.002);
  }
  const wobble = () => Math.pow(2, Math.random() * 0.75 - 0.35);   // each bubble its own size, never a scale
  const bell = (f, at, vol, len = 1) => { tone(f, at, 0.9 * len, vol, "sine"); tone(f * 2.76, at, 0.25 * len, vol * 0.3, "sine"); tone(f * 5.4, at, 0.08, vol * 0.12, "sine"); };

  const pent = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];
  return {
    get on() { return on; },
    set(v) { on = !!v; try { localStorage.setItem("trench-lights.sound", on ? "on" : "off"); } catch (e) { /* ignore */ } if (on) { revive(); if (ctx) ctx.resume().catch(() => {}); } else if (ctx) ctx.suspend().catch(() => {}); },
    ctx: () => ensure(), out: () => master, buzz,
    tap() { buzz("select"); if (!on) return; tone(660, 0, 0.08, 0.16, "triangle"); },
    swap() { buzz("select"); if (!on) return; tone(587, 0, 0.07, 0.12, "triangle"); tone(880, 0.06, 0.08, 0.1, "triangle"); },
    aim() { if (!on) return; tone(1200, 0, 0.03, 0.03, "sine"); },
    shoot() { buzz("select"); if (!on) return; noise(0, 0.22, 0.22, 600, 1800, 1.2, "bandpass", 0.01); tone(392, 0, 0.18, 0.06, "sine", 587); },
    bank() { if (!on) return; noise(0, 0.06, 0.16, 1400, 900, 1.6); tone(330, 0, 0.08, 0.06, "triangle"); },
    land() { buzz("select"); if (!on) return; tone(220, 0, 0.14, 0.12, "sine", 180); noise(0, 0.05, 0.12, 900, 500, 1.2); },
    pop(n, i) { if (i === 0) buzz("light"); if (!on) return; bloop(Math.random() * 0.012, 440 * wobble(), 0.047); },
    drop(n) { buzz("light"); if (!on) return; for (let i = 0; i < Math.min(n, 9); i++) bloop(i * 0.06 + Math.random() * 0.03, 300 * wobble(), 0.04, 0.14); tone(130.8, 0, 0.6, 0.033, "sine", 110); },
    big() { buzz("medium"); if (!on) return; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * 0.06, 0.1, 1.2)); },
    special() { buzz("light"); if (!on) return; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(f, i * 0.05, 0.08, 0.7)); },
    boom() { buzz("medium"); if (!on) return; noise(0, 0.5, 0.32, 700, 160, 0.8, "lowpass", 0.005); tone(110, 0, 0.5, 0.18, "sine", 70); [784, 988, 1175].forEach((f, i) => bell(f, 0.08 + i * 0.05, 0.07, 0.9)); },
    shimmer() { buzz("light"); if (!on) return; [659.25, 783.99, 987.77, 1174.66, 1318.5].forEach((f, i) => bell(f, i * 0.045, 0.08, 0.7)); },
    warn() { if (!on) return; tone(196, 0, 0.35, 0.08, "triangle"); },
    push() { buzz("medium"); if (!on) return; noise(0, 0.6, 0.26, 260, 120, 0.8, "lowpass", 0.04); tone(98, 0, 0.7, 0.14, "sine", 82); },
    gulp(i) { buzz(i % 3 === 0 ? "light" : "select"); if (!on) return; const f = pent[Math.min(pent.length - 1, i)]; tone(180, 0, 0.12, 0.056, "sine", 110); bloop(0.05, f * 0.5 * wobble(), 0.056, 0.13); },
    settle() { if (!on) return; [196, 246.94, 293.66].forEach((f, i) => tone(f, i * 0.18, 1.6, 0.08, "triangle")); bell(392, 0.6, 0.08, 1.6); },
    soft() { if (!on) return; tone(520, 0, 0.1, 0.12, "triangle"); },
  };
})();
