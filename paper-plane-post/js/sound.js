// Paper Plane Post: soft sounds made with the Web Audio API (no sound files), through the house chain (one master
// gain, a gentle compressor, a safety limiter). Every sound has its buzz, called before the "sound is off" check.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, noiseBuf = null, on = true;
  const VOLUME = 0.30;   // the master volume (tune by measuring: sound-and-music.md)
  try { on = localStorage.getItem("paperplane.sound") !== "off"; } catch (e) { /* private mode */ }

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
  const bell = (f, at, vol, len = 1) => { tone(f, at, 0.9 * len, vol, "sine"); tone(f * 2.76, at, 0.25 * len, vol * 0.3, "sine"); tone(f * 5.4, at, 0.08, vol * 0.12, "sine"); };

  return {
    get on() { return on; },
    set(v) { on = !!v; try { localStorage.setItem("paperplane.sound", on ? "on" : "off"); } catch (e) { /* ignore */ } if (on) { revive(); if (ctx) ctx.resume().catch(() => {}); } else if (ctx) ctx.suspend().catch(() => {}); },
    ctx: () => ensure(), out: () => master, buzz,
    tap() { buzz("select"); if (!on) return; tone(660, 0, 0.08, 0.16, "triangle"); },
    pick() { buzz("select"); if (!on) return; noise(0, 0.12, 0.25, 1800, 3200, 1.4); tone(880, 0.02, 0.1, 0.12, "triangle"); },
    tick(n) { if (!on) return; tone(420 + n * 70, 0, 0.05, 0.11, "triangle"); },
    fling(p) { buzz("light"); if (!on) return; noise(0, 0.32 + p * 0.2, 0.35 + p * 0.25, 700 + p * 600, 2600 + p * 1600, 1.1); },
    loop() { buzz("light"); if (!on) return; noise(0, 0.8, 0.3, 500, 2400, 1.6); tone(392, 0, 0.5, 0.1, "triangle", 784); },
    hoop() { buzz("light"); if (!on) return; bell(1318.5, 0, 0.16); bell(1760, 0.07, 0.12); },
    wind() { if (!on) return; noise(0, 0.7, 0.18, 400, 900, 0.9, "bandpass", 0.2); },
    land() { buzz("select"); if (!on) return; noise(0, 0.09, 0.3, 2200, 1200, 1.2); },
    bonk() { if (!on) return; noise(0, 0.11, 0.35, 900, 500, 1.4); tone(220, 0, 0.12, 0.12, "triangle", 160); },
    splash() { if (!on) return; noise(0, 0.45, 0.34, 1400, 400, 0.8, "lowpass", 0.01); tone(523, 0.12, 0.25, 0.06, "sine", 392); },
    back() { if (!on) return; tone(587, 0, 0.12, 0.1, "triangle"); tone(784, 0.08, 0.14, 0.1, "triangle"); },
    delivered() { buzz("medium"); if (!on) return; bell(1046.5, 0, 0.2, 1.2); bell(1318.5, 0.16, 0.18, 1.2); bell(1568, 0.32, 0.18, 1.4); noise(0.02, 0.18, 0.18, 2600, 1800, 1.5); },
    star(i) { buzz("light", 0); if (!on) return; bell(1568 * Math.pow(2, i / 6), 0, 0.14, 0.8); },
    soft() { if (!on) return; tone(520, 0, 0.1, 0.12, "triangle"); },
  };
})();
